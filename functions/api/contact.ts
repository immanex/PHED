/**
 * POST /api/contact — Cloudflare Pages Function backing the contact form.
 *
 * Flow:
 *   1. Parse the submission (form-encoded or multipart).
 *   2. Validate required fields server-side (never trust the client).
 *   3. Verify the Cloudflare Turnstile token (spam protection — replaces the
 *      dead reCAPTCHA the old site had, audit 4.6 / D16).
 *   4. Forward the message by email via Resend to FORM_TO_EMAIL.
 *
 * Environment (set in the Cloudflare Pages dashboard, see .env.example + README):
 *   TURNSTILE_SECRET_KEY, RESEND_API_KEY, FORM_TO_EMAIL
 *
 * Demo mode: when RESEND_API_KEY / FORM_TO_EMAIL are unset the function skips
 * the outbound email and returns success, so the form is demonstrable before
 * PHED wires their own delivery. Turnstile is likewise skipped if no secret is
 * set. Both facts are logged so it's obvious in the deploy logs.
 */

interface Env {
  TURNSTILE_SECRET_KEY?: string;
  RESEND_API_KEY?: string;
  FORM_TO_EMAIL?: string;
}

interface ContactSubmission {
  name: string;
  email: string;
  phone: string;
  account: string;
  category: string;
  message: string;
  mailing: boolean;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const CATEGORIES = ['Commercial issues', 'Network issues', 'General complaints & enquiries'];
const MAX_MESSAGE_LEN = 5000;

function wantsJson(request: Request): boolean {
  return (request.headers.get('accept') ?? '').includes('application/json');
}

function respond(request: Request, status: number, ok: boolean, message: string): Response {
  if (wantsJson(request)) {
    return new Response(JSON.stringify({ ok, message }), {
      status,
      headers: { 'content-type': 'application/json; charset=utf-8' },
    });
  }
  // No-JS fallback: a minimal self-contained HTML confirmation page.
  const heading = ok ? 'Message sent' : 'Something went wrong';
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${heading} — PHED</title></head>
<body style="font-family:system-ui,sans-serif;max-width:40rem;margin:4rem auto;padding:0 1rem;line-height:1.6">
<h1>${heading}</h1><p>${message}</p><p><a href="/contact">Back to Contact</a> · <a href="/">Home</a></p>
</body></html>`;
  return new Response(html, {
    status,
    headers: { 'content-type': 'text/html; charset=utf-8' },
  });
}

async function verifyTurnstile(
  secret: string,
  token: string | null,
  ip: string | null,
): Promise<boolean> {
  if (!token) return false;
  const body = new FormData();
  body.append('secret', secret);
  body.append('response', token);
  if (ip) body.append('remoteip', ip);

  try {
    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body,
    });
    const data = (await res.json()) as { success: boolean };
    return data.success === true;
  } catch {
    return false;
  }
}

function validate(form: FormData): { data?: ContactSubmission; error?: string } {
  const get = (k: string) => (form.get(k) ?? '').toString().trim();

  const data: ContactSubmission = {
    name: get('name'),
    email: get('email'),
    phone: get('phone'),
    account: get('account'),
    category: get('category'),
    message: get('message'),
    mailing: get('mailing') === 'yes',
  };

  if (!data.name || !data.email || !data.phone || !data.account || !data.category || !data.message)
    return { error: 'Please complete all required fields.' };
  if (!EMAIL_RE.test(data.email)) return { error: 'Please enter a valid email address.' };
  if (!CATEGORIES.includes(data.category))
    return { error: 'Please choose a valid enquiry category.' };
  if (data.message.length > MAX_MESSAGE_LEN)
    return { error: 'Your message is too long. Please shorten it.' };

  return { data };
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

async function sendEmail(env: Env, data: ContactSubmission): Promise<boolean> {
  if (!env.RESEND_API_KEY || !env.FORM_TO_EMAIL) {
    console.log('[contact] Demo mode: email delivery skipped (no RESEND_API_KEY/FORM_TO_EMAIL).');
    return true;
  }

  const rows: [string, string][] = [
    ['Name', data.name],
    ['Email', data.email],
    ['Phone', data.phone],
    ['Account / meter', data.account],
    ['Category', data.category],
    ['Mailing list', data.mailing ? 'Yes' : 'No'],
  ];
  const html = `<h2>New contact form submission</h2>
<table>${rows.map(([k, v]) => `<tr><td><strong>${escapeHtml(k)}</strong></td><td>${escapeHtml(v)}</td></tr>`).join('')}</table>
<h3>Message</h3><p>${escapeHtml(data.message).replace(/\n/g, '<br>')}</p>`;

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      authorization: `Bearer ${env.RESEND_API_KEY}`,
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      // Uses Resend's shared onboarding sender until PHED verifies their domain.
      from: 'PHED Contact Form <onboarding@resend.dev>',
      to: [env.FORM_TO_EMAIL],
      reply_to: data.email,
      subject: `[Contact] ${data.category} — ${data.name}`,
      html,
    }),
  });

  if (!res.ok) {
    console.error('[contact] Resend error', res.status, await res.text().catch(() => ''));
    return false;
  }
  return true;
}

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return respond(request, 400, false, 'We could not read your submission. Please try again.');
  }

  const { data, error } = validate(form);
  if (error || !data) return respond(request, 400, false, error ?? 'Invalid submission.');

  // Turnstile: enforced when a secret is configured; skipped in demo otherwise.
  if (env.TURNSTILE_SECRET_KEY) {
    const token = (form.get('cf-turnstile-response') ?? '').toString();
    const ip = request.headers.get('cf-connecting-ip');
    const ok = await verifyTurnstile(env.TURNSTILE_SECRET_KEY, token, ip);
    if (!ok)
      return respond(
        request,
        403,
        false,
        'Spam check failed. Please reload the page and try again.',
      );
  } else {
    console.log('[contact] Demo mode: Turnstile verification skipped (no TURNSTILE_SECRET_KEY).');
  }

  const sent = await sendEmail(env, data);
  if (!sent)
    return respond(
      request,
      502,
      false,
      'We could not send your message right now. Please try again later or call us.',
    );

  return respond(
    request,
    200,
    true,
    'Thank you — your message has been sent. Our team will be in touch.',
  );
};
