# Phase 5 — NSC Online Application Form (Build Plan)

**Status:** In progress
**Date:** 2026-07-19
**Scope owner:** continues the PHED redesign (Phases 1–4 done). See `BUILD_STATUS.md`.

Rebuild the old "New Customer Application & Service Connection Form"
(`/nsc-customer-form`, audit §7.4) as a real, validated 3-step online form at
`/support/new-connection/apply`, replacing the current `PageStub`. The 301 redirect
`/nsc-customer-form → /support/new-connection/apply` already exists.

## Golden rules that constrain this build

- **Audit §7.4 is the field spec.** Reproduce the exact field structure — do not add
  or invent fields. No placeholder/false content without a visible marker.
- **Reuse the Phase-2 form pipeline**, don't reinvent it: same serverless +
  Turnstile + Resend + demo-mode pattern as `functions/api/contact.ts`, same
  progressive-enhancement client pattern as `src/scripts/contact-form.ts`, same
  accessible `FormField.astro` component.
- **Verify rendered `dist/` output**, not just a green build (Astro 7).
- **Run all CI gates** (lint, check, build, format:check, csp:check) before "done".
- **Client JS ships as an Astro `<script>import</script>` island** — bundled to an
  external file, so it does _not_ affect the CSP inline-hash gate (only the
  `is:inline` theme script in `BaseLayout` is hashed). No new CSP hash needed.

## Field structure (from audit §7.4 — ground truth)

**Step 1 — Personal Data**

- Passport photograph upload (JPG/PNG, max 5MB)
- Title (Mrs / Miss / Mr / Other), Surname, Other Names
- Address: House/Plot No., Street/Road, State (Rivers/Bayelsa/Cross River/Akwa Ibom),
  LGA, Landmark/Bus Stop
- Premises Type (Duplex / 3 Bedroom Flat / Single Room / Block of Flats / Other)
- Use of Premises (Residential / Commercial / Industrial / Special)
- Type of Meter (Three Phase / Single Phase / Maximum Demand)
- Employer/Business name & address, Contact Telephone, Email
- Valid ID (Int'l Passport / National ID / Driver's License / PVC) + ID number

**Step 2 — Declaration & Payment**

- Load-profiling table: Appliance / Wattage (W) / Qty / Total (kW), with an "add row"
  control (total kW computed client-side)
- Type of Property (Single House / Apartment / Pump House)
- Functional meter? (Yes/No) + Meter Number if yes
- Meter Type at property (Pre-paid / Post-paid / Maximum Demand)
- Estimated Maximum Load, Requested Voltage / Type of Supply
- Registered Electrical Contractor: License No., Date, Name, Address, Category, Signature
- Change of Customer Class fields (Meter No., Account No.) — if applicable

**Step 3 — Landlord Details**

- Surname, Other Names, Date of Birth, Mobile, Email
- Employer/Business address, Account Number, Meter Number
- Valid ID + ID number

**Submission success message** (verbatim from audit):

> "Application Submitted Successfully! Your PHED service connection application has been
> received. You will receive a confirmation via email/SMS shortly."

## Architecture

```
src/pages/support/new-connection/apply.astro   3-step form (replaces PageStub)
src/scripts/nsc-form.ts                          client island: steps, validation,
                                                  load-profiling add-row, file check,
                                                  async submit + success state
functions/api/nsc.ts                             serverless: validate + Turnstile +
                                                  Resend + demo mode + no-JS fallback
```

### Page (`apply.astro`)

- One `<form method="post" action="/api/nsc" enctype="multipart/form-data" novalidate>`
  containing three `<fieldset>` step panels; only the active step is visible.
- Reuses `FormField.astro` for text/select/textarea fields; native `<input type="file">`
  for the passport photo (FormField has no file variant — use a plain accessible input
  with the same label/error markup).
- Progress indicator ("Step 1 of 3") + Back/Next buttons; Submit only on step 3.
- No-JS fallback: without JS all three fieldsets are visible and the form posts
  normally (the endpoint returns a plain HTML confirmation, mirroring contact).
- Turnstile widget rendered only when `TURNSTILE_SITE_KEY` is set (same guard as
  contact.astro), with `data-action="nsc"`.
- States list comes from `SITE.STATES` (already the four-state source of truth).

### Client island (`nsc-form.ts`)

- Step navigation with per-step validation before advancing; focus management +
  `aria-live` status for AT users (mirrors `contact-form.ts`).
- Load-profiling table: "add row" / "remove row", auto-computes Total (kW) per row and
  the grand total; rows serialise into the submitted form data.
- Client-side file guard: reject > 5MB or non-JPG/PNG before submit (server re-checks).
- Async submit with `Accept: application/json`; on success swap the form for the
  success panel; reset Turnstile.

### Endpoint (`functions/api/nsc.ts`)

- Mirror `contact.ts`: `wantsJson`/`respond` (JSON + no-JS HTML), `verifyTurnstile`,
  `escapeHtml`, `sendEmail` via Resend, **demo mode** when `RESEND_API_KEY`/
  `FORM_TO_EMAIL` unset (skips email, returns success) and Turnstile skipped when no
  `TURNSTILE_SECRET_KEY`. Same env interface.
- `request.formData()` parses multipart (handles the passport file). Server-side:
  required-field validation for each step, email regex, enum checks (title, state,
  meter type, ID type, etc.), file size ≤ 5MB and type ∈ {jpg, png} when present,
  message/field length caps.
- Email body: a structured table of the submitted fields + the load-profiling rows.
  Passport photo: in demo/email mode, note filename + size (full binary storage is a
  G10 decision — R2/D1/PHED API — deliberately not built now).

## Demo mode & the G10 gate (what's deferred, on purpose)

- **G10 (PHED-supplied):** where NSC submissions ultimately go (email inbox vs PHED
  CRM/API) and whether SMS confirmation is required at launch. Same unknowns as the
  contact form. Interim: email-forward via Resend, live-switched by setting the same
  env vars in Cloudflare (`FORM_TO_EMAIL`, `RESEND_API_KEY`, `TURNSTILE_SECRET_KEY`,
  `TURNSTILE_SITE_KEY`). No new secrets beyond the Phase-2 set.
- **Passport-photo storage** needs a durable destination (Cloudflare R2/D1 or PHED's
  API) — a G10 decision. Until then the endpoint validates the file and records its
  metadata; it does not persist the binary. Flagged in-code and in the handover.
- The success confirmation says "email/SMS" per the audit copy; SMS is not wired
  (no provider) — email is the interim channel, consistent with G10 being open.

## Verification checklist

1. `npm run lint` · `npm run check` · `npm run build` · `npm run format:check` ·
   `npm run csp:check` — all pass.
2. Inspect `dist/support/new-connection/apply/index.html`: real 3-step form present,
   **not** the PageStub text; all §7.4 fields rendered.
3. Confirm no new inline `<script>` broke the CSP hash (island is external).
4. Manual keyboard pass on step nav + add-row (WCAG AA intent; full a11y audit is
   Phase 7).
5. Update `BUILD_STATUS.md` (Phase 5 → done, form live-switch pending G10),
   `.env.example`/`HANDOVER` if wording needs it, and project memory.

## Out of scope for Phase 5 (unchanged)

Phase 6 (CMS + Media + Careers) and Phase 7 (hardening, lhci, a11y audit, redirect
verification). Passport-photo persistence and SMS confirmation remain G10 items.
