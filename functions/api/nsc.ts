/**
 * POST /api/nsc — Cloudflare Pages Function backing the NSC (New Service
 * Connection) online application form (audit §7.4).
 *
 * Mirrors functions/api/contact.ts:
 *   1. Parse the multipart submission (the form carries a passport photo).
 *   2. Validate the 3-step field structure server-side (never trust the client).
 *   3. Verify the Cloudflare Turnstile token (anti-spam).
 *   4. Forward the application by email via Resend to FORM_TO_EMAIL.
 *
 * Environment (set in the Cloudflare Pages dashboard, see .env.example + README):
 *   TURNSTILE_SECRET_KEY, RESEND_API_KEY, FORM_TO_EMAIL
 *
 * Demo mode: when RESEND_API_KEY / FORM_TO_EMAIL are unset the function skips the
 * outbound email and returns success, so the form is demonstrable before PHED
 * wires their own delivery. Turnstile is likewise skipped if no secret is set.
 *
 * G10 (deferred by design): the final submission destination (email vs PHED CRM/
 * API), SMS confirmation, and durable passport-photo storage (R2/D1/PHED API) are
 * PHED decisions. This endpoint email-forwards as the interim and records the
 * photo's filename/size only — it does not persist the binary.
 */

interface Env {
  TURNSTILE_SECRET_KEY?: string;
  RESEND_API_KEY?: string;
  FORM_TO_EMAIL?: string;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Enumerations from audit §7.4 — used for server-side value checks.
const TITLES = ['Mrs', 'Miss', 'Mr', 'Other'];
const STATES = ['Rivers', 'Bayelsa', 'Cross River', 'Akwa Ibom'];
const PREMISES_TYPES = ['Duplex', '3 Bedroom Flat', 'Single Room', 'Block of Flats', 'Other'];
const PREMISES_USE = ['Residential', 'Commercial', 'Industrial', 'Special'];
const METER_TYPES = ['Three Phase', 'Single Phase', 'Maximum Demand'];
const ID_TYPES = ['International Passport', 'National ID', "Driver's License", 'PVC'];
const PROPERTY_TYPES = ['Single House', 'Apartment', 'Pump House'];
const METER_AT_PROPERTY = ['Pre-paid', 'Post-paid', 'Maximum Demand'];

const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5MB (audit §7.4)
const PHOTO_TYPES = ['image/jpeg', 'image/png'];
const MAX_FIELD_LEN = 500;
const MAX_ADDRESS_LEN = 1000;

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
  const heading = ok ? 'Application submitted' : 'Something went wrong';
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${heading} — PHED</title></head>
<body style="font-family:system-ui,sans-serif;max-width:40rem;margin:4rem auto;padding:0 1rem;line-height:1.6">
<h1>${heading}</h1><p>${message}</p>
<p><a href="/support/new-connection">Back to Get Connected</a> · <a href="/">Home</a></p>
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

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

interface LoadRow {
  appliance: string;
  wattage: string;
  qty: string;
  total: string;
}

interface NscSubmission {
  // Step 1 — Personal Data
  title: string;
  surname: string;
  otherNames: string;
  houseNo: string;
  street: string;
  state: string;
  lga: string;
  landmark: string;
  premisesType: string;
  premisesUse: string;
  meterType: string;
  employer: string;
  contactPhone: string;
  email: string;
  idType: string;
  idNumber: string;
  photoNote: string;
  // Step 2 — Declaration & Payment
  loadRows: LoadRow[];
  propertyType: string;
  hasMeter: string;
  existingMeterNumber: string;
  meterAtProperty: string;
  estimatedLoad: string;
  requestedSupply: string;
  contractorLicense: string;
  contractorDate: string;
  contractorName: string;
  contractorAddress: string;
  contractorCategory: string;
  changeClassMeter: string;
  changeClassAccount: string;
  // Step 3 — Landlord Details
  landlordSurname: string;
  landlordOtherNames: string;
  landlordDob: string;
  landlordMobile: string;
  landlordEmail: string;
  landlordEmployerAddress: string;
  landlordAccount: string;
  landlordMeter: string;
  landlordIdType: string;
  landlordIdNumber: string;
}

/**
 * Parse the load-profiling rows. The client submits them as parallel arrays
 * (appliance[], wattage[], qty[]); rows with no appliance name are dropped.
 */
function parseLoadRows(form: FormData): LoadRow[] {
  const appliances = form.getAll('appliance').map((v) => v.toString().trim());
  const wattages = form.getAll('wattage').map((v) => v.toString().trim());
  const qtys = form.getAll('qty').map((v) => v.toString().trim());

  const rows: LoadRow[] = [];
  for (let i = 0; i < appliances.length; i++) {
    const appliance = appliances[i] ?? '';
    if (!appliance) continue;
    const w = Number(wattages[i] ?? '');
    const q = Number(qtys[i] ?? '');
    const totalKw = Number.isFinite(w) && Number.isFinite(q) ? (w * q) / 1000 : 0;
    rows.push({
      appliance: appliance.slice(0, MAX_FIELD_LEN),
      wattage: wattages[i] ?? '',
      qty: qtys[i] ?? '',
      total: totalKw ? totalKw.toFixed(3) : '',
    });
  }
  return rows;
}

function validate(form: FormData): { data?: NscSubmission; error?: string } {
  const get = (k: string) => (form.get(k) ?? '').toString().trim();

  // Passport photo: optional in demo, but if present it must be a valid image
  // within the size limit (server re-checks what the client already guards).
  let photoNote = '';
  const photo = form.get('passport');
  if (photo && typeof photo !== 'string') {
    const file = photo as File;
    if (file.size > 0) {
      if (file.size > MAX_FILE_BYTES)
        return { error: 'Passport photo is too large. Maximum size is 5MB.' };
      if (!PHOTO_TYPES.includes(file.type))
        return { error: 'Passport photo must be a JPG or PNG image.' };
      photoNote = `${file.name || 'passport'} (${(file.size / 1024).toFixed(0)} KB, ${file.type})`;
    }
  }

  const data: NscSubmission = {
    title: get('title'),
    surname: get('surname'),
    otherNames: get('otherNames'),
    houseNo: get('houseNo'),
    street: get('street'),
    state: get('state'),
    lga: get('lga'),
    landmark: get('landmark'),
    premisesType: get('premisesType'),
    premisesUse: get('premisesUse'),
    meterType: get('meterType'),
    employer: get('employer'),
    contactPhone: get('contactPhone'),
    email: get('email'),
    idType: get('idType'),
    idNumber: get('idNumber'),
    photoNote,
    loadRows: parseLoadRows(form),
    propertyType: get('propertyType'),
    hasMeter: get('hasMeter'),
    existingMeterNumber: get('existingMeterNumber'),
    meterAtProperty: get('meterAtProperty'),
    estimatedLoad: get('estimatedLoad'),
    requestedSupply: get('requestedSupply'),
    contractorLicense: get('contractorLicense'),
    contractorDate: get('contractorDate'),
    contractorName: get('contractorName'),
    contractorAddress: get('contractorAddress'),
    contractorCategory: get('contractorCategory'),
    changeClassMeter: get('changeClassMeter'),
    changeClassAccount: get('changeClassAccount'),
    landlordSurname: get('landlordSurname'),
    landlordOtherNames: get('landlordOtherNames'),
    landlordDob: get('landlordDob'),
    landlordMobile: get('landlordMobile'),
    landlordEmail: get('landlordEmail'),
    landlordEmployerAddress: get('landlordEmployerAddress'),
    landlordAccount: get('landlordAccount'),
    landlordMeter: get('landlordMeter'),
    landlordIdType: get('landlordIdType'),
    landlordIdNumber: get('landlordIdNumber'),
  };

  // Required fields (audit §7.4). Landmark, employer, change-of-class and some
  // landlord fields are treated as optional, matching the source form.
  const required: [string, string][] = [
    ['title', data.title],
    ['surname', data.surname],
    ['otherNames', data.otherNames],
    ['houseNo', data.houseNo],
    ['street', data.street],
    ['state', data.state],
    ['lga', data.lga],
    ['premisesType', data.premisesType],
    ['premisesUse', data.premisesUse],
    ['meterType', data.meterType],
    ['contactPhone', data.contactPhone],
    ['email', data.email],
    ['idType', data.idType],
    ['idNumber', data.idNumber],
    ['propertyType', data.propertyType],
    ['hasMeter', data.hasMeter],
    ['meterAtProperty', data.meterAtProperty],
    ['landlordSurname', data.landlordSurname],
    ['landlordMobile', data.landlordMobile],
  ];
  if (required.some(([, v]) => !v)) return { error: 'Please complete all required fields.' };

  // Enum checks.
  if (!TITLES.includes(data.title)) return { error: 'Please choose a valid title.' };
  if (!STATES.includes(data.state)) return { error: 'Please choose a valid state.' };
  if (!PREMISES_TYPES.includes(data.premisesType))
    return { error: 'Please choose a valid premises type.' };
  if (!PREMISES_USE.includes(data.premisesUse))
    return { error: 'Please choose a valid use of premises.' };
  if (!METER_TYPES.includes(data.meterType)) return { error: 'Please choose a valid meter type.' };
  if (!ID_TYPES.includes(data.idType)) return { error: 'Please choose a valid means of ID.' };
  if (!PROPERTY_TYPES.includes(data.propertyType))
    return { error: 'Please choose a valid type of property.' };
  if (!['Yes', 'No'].includes(data.hasMeter))
    return { error: 'Please indicate whether the property has a functional meter.' };
  if (!METER_AT_PROPERTY.includes(data.meterAtProperty))
    return { error: 'Please choose a valid meter type at the property.' };
  if (data.landlordIdType && !ID_TYPES.includes(data.landlordIdType))
    return { error: 'Please choose a valid landlord means of ID.' };

  // Format checks.
  if (!EMAIL_RE.test(data.email)) return { error: 'Please enter a valid email address.' };
  if (data.landlordEmail && !EMAIL_RE.test(data.landlordEmail))
    return { error: 'Please enter a valid landlord email address.' };
  if (data.hasMeter === 'Yes' && !data.existingMeterNumber)
    return { error: 'Please enter the existing meter number.' };

  // Length caps (defence-in-depth against oversized payloads).
  const tooLong = [data.employer, data.contractorAddress, data.landlordEmployerAddress].some(
    (v) => v.length > MAX_ADDRESS_LEN,
  );
  if (tooLong) return { error: 'One of the address fields is too long.' };

  return { data };
}

async function sendEmail(env: Env, data: NscSubmission): Promise<boolean> {
  if (!env.RESEND_API_KEY || !env.FORM_TO_EMAIL) {
    console.log('[nsc] Demo mode: email delivery skipped (no RESEND_API_KEY/FORM_TO_EMAIL).');
    return true;
  }

  const section = (title: string, rows: [string, string][]) =>
    `<h3>${escapeHtml(title)}</h3><table>${rows
      .filter(([, v]) => v)
      .map(
        ([k, v]) => `<tr><td><strong>${escapeHtml(k)}</strong></td><td>${escapeHtml(v)}</td></tr>`,
      )
      .join('')}</table>`;

  const loadTable = data.loadRows.length
    ? `<h3>Load profiling</h3><table><tr><th>Appliance</th><th>Wattage (W)</th><th>Qty</th><th>Total (kW)</th></tr>${data.loadRows
        .map(
          (r) =>
            `<tr><td>${escapeHtml(r.appliance)}</td><td>${escapeHtml(r.wattage)}</td><td>${escapeHtml(
              r.qty,
            )}</td><td>${escapeHtml(r.total)}</td></tr>`,
        )
        .join('')}</table>`
    : '';

  const html = `<h2>New Service Connection application</h2>
${section('Personal data', [
  ['Title', data.title],
  ['Surname', data.surname],
  ['Other names', data.otherNames],
  [
    'Address',
    [data.houseNo, data.street, data.lga, data.state, data.landmark].filter(Boolean).join(', '),
  ],
  ['Premises type', data.premisesType],
  ['Use of premises', data.premisesUse],
  ['Type of meter', data.meterType],
  ['Employer / business', data.employer],
  ['Contact phone', data.contactPhone],
  ['Email', data.email],
  ['ID', `${data.idType} — ${data.idNumber}`],
  ['Passport photo', data.photoNote || '(not attached in demo)'],
])}
${loadTable}
${section('Declaration & payment', [
  ['Type of property', data.propertyType],
  ['Functional meter?', data.hasMeter],
  ['Existing meter number', data.existingMeterNumber],
  ['Meter type at property', data.meterAtProperty],
  ['Estimated maximum load', data.estimatedLoad],
  ['Requested voltage / supply', data.requestedSupply],
  ['Contractor licence no.', data.contractorLicense],
  ['Contractor date', data.contractorDate],
  ['Contractor name', data.contractorName],
  ['Contractor address', data.contractorAddress],
  ['Contractor category', data.contractorCategory],
  ['Change of class — meter no.', data.changeClassMeter],
  ['Change of class — account no.', data.changeClassAccount],
])}
${section('Landlord details', [
  ['Surname', data.landlordSurname],
  ['Other names', data.landlordOtherNames],
  ['Date of birth', data.landlordDob],
  ['Mobile', data.landlordMobile],
  ['Email', data.landlordEmail],
  ['Employer / business address', data.landlordEmployerAddress],
  ['Account number', data.landlordAccount],
  ['Meter number', data.landlordMeter],
  ['ID', data.landlordIdType ? `${data.landlordIdType} — ${data.landlordIdNumber}` : ''],
])}
<p><em>Note: the passport photo is not attached in this build — durable file storage
is a pending PHED integration (G10).</em></p>`;

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      authorization: `Bearer ${env.RESEND_API_KEY}`,
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      // Uses Resend's shared onboarding sender until PHED verifies their domain.
      from: 'PHED NSC Application <onboarding@resend.dev>',
      to: [env.FORM_TO_EMAIL],
      reply_to: data.email,
      subject: `[NSC] New connection — ${data.surname} ${data.otherNames} (${data.state})`,
      html,
    }),
  });

  if (!res.ok) {
    console.error('[nsc] Resend error', res.status, await res.text().catch(() => ''));
    return false;
  }
  return true;
}

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return respond(request, 400, false, 'We could not read your application. Please try again.');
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
    console.log('[nsc] Demo mode: Turnstile verification skipped (no TURNSTILE_SECRET_KEY).');
  }

  const sent = await sendEmail(env, data);
  if (!sent)
    return respond(
      request,
      502,
      false,
      'We could not submit your application right now. Please try again later or call us.',
    );

  return respond(
    request,
    200,
    true,
    'Application Submitted Successfully! Your PHED service connection application has been received. You will receive a confirmation via email/SMS shortly.',
  );
};
