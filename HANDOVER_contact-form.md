# Handover — Turn on the Contact Form

**For:** PHED web administrator
**Applies to:** the "Send us a message" form at `/contact`
**Time needed:** ~15 minutes
**Prerequisite:** access to the Cloudflare Pages project for this site

---

## What's already done

The contact form is fully built and live on the site. Right now it runs in
**demo mode**: a visitor can fill it in and gets a "message sent" confirmation,
but nothing is emailed to PHED and the anti-spam check is off. Turning it on is a
configuration step — no code change, no new deploy of logic.

To go live you set **four values** in the Cloudflare dashboard. This note walks
through getting each one and where to paste it.

---

## Step 1 — Decide the destination inbox

Pick the email address that should receive contact-form submissions, e.g.
`customercare@phed.com.ng`. This is the only decision to make up front. Every
submission arrives there, with the sender's own address set as reply-to, so staff
can reply directly.

> This is content gap **G10** in the build plan. If PHED would rather submissions
> go into an existing CRM/API (the audit referenced `api1uat.phed.com.ng`) instead
> of email, say so — that's a small, contained code change in `functions/api/contact.ts`
> and doesn't affect anything else on the form.

---

## Step 2 — Create the anti-spam keys (Cloudflare Turnstile)

Turnstile is Cloudflare's free, privacy-friendly replacement for the old site's
broken reCAPTCHA. It's invisible to most visitors.

1. Go to the Cloudflare dashboard → **Turnstile** → **Add widget**.
2. Name it "PHED contact form" and add your site domain (e.g. `phed.com.ng`, and
   the `*.pages.dev` preview domain if you want it working there too).
3. Widget type: **Managed** (recommended).
4. Click **Create**. Cloudflare shows two keys — copy both:
   - **Site Key** (public) → you'll use it as `TURNSTILE_SITE_KEY`
   - **Secret Key** (private) → you'll use it as `TURNSTILE_SECRET_KEY`

---

## Step 3 — Create the email-sending key (Resend)

Resend is the transactional email provider that delivers the submissions.

1. Sign up / sign in at [resend.com](https://resend.com).
2. **API Keys** → **Create API Key**, name it "PHED contact form", permission
   **Sending access**. Copy the key → you'll use it as `RESEND_API_KEY`.
3. _(Recommended, can be done later)_ **Domains** → add and verify `phed.com.ng`
   so mail is sent from a PHED address. Until that's verified, the form sends from
   Resend's shared `onboarding@resend.dev` sender — deliverable, but not branded.

---

## Step 4 — Paste the four values into Cloudflare Pages

1. Cloudflare dashboard → **Workers & Pages** → this project → **Settings** →
   **Environment variables**.
2. Add each of these to the **Production** environment (use **Encrypt** for the
   two secret values):

   | Variable name          | Value                                  | Encrypt? |
   | ---------------------- | -------------------------------------- | -------- |
   | `FORM_TO_EMAIL`        | the inbox from Step 1                  | no       |
   | `RESEND_API_KEY`       | the Resend key from Step 3             | **yes**  |
   | `TURNSTILE_SITE_KEY`   | the Turnstile _site_ key from Step 2   | no       |
   | `TURNSTILE_SECRET_KEY` | the Turnstile _secret_ key from Step 2 | **yes**  |

3. **Save**, then **redeploy** the project (Deployments → ⋯ → Retry deployment,
   or push any commit). The redeploy is needed only so the build picks up
   `TURNSTILE_SITE_KEY`, which renders the widget on the page.

---

## Step 5 — Verify end-to-end

1. Open `/contact` on the live site. You should now see the Turnstile widget
   above the **Send message** button (it wasn't there in demo mode).
2. Submit a real test message.
3. Confirm it arrives at the Step 1 inbox within a minute or two (check spam the
   first time). The subject looks like `[Contact] <category> — <name>`; hit reply
   and it goes back to the submitter.
4. Done — the form is live.

---

## How to tell which mode it's in

| Signal                         | Demo mode                      | Live                   |
| ------------------------------ | ------------------------------ | ---------------------- |
| Turnstile widget on `/contact` | absent                         | visible                |
| Email to the destination inbox | none                           | arrives per submission |
| Cloudflare deploy logs         | `[contact] Demo mode: …` lines | no demo-mode lines     |

---

## Notes

- **The four values are the only outstanding item for the contact form.** Nothing
  else in the code needs to change to go live.
- Losing or rotating a key: repeat the relevant step and update the variable in
  Cloudflare, then redeploy.
- The same pattern will back the NSC application form in Phase 5 — once this is
  working, that one reuses the same Resend key and destination approach.
- Reference: `.env.example` (variable list) and README → **Connecting Your
  Backend** (technical detail). This note is the non-technical companion to those.
