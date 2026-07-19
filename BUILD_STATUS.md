# PHED Website Redesign — Build Status & Handoff

**Purpose:** a single place to see what has been built, what remains, and exactly how to
pick up the work. Written so any developer (or a fresh AI agent) can continue without
re-reading the whole history.

**Last updated:** July 2026

**Read these first (in order):**

1. `PHED_Redesign_Agent_Brief.md` — the client requirements and hard constraints.
2. `PHED_Redesign_Plan.md` — the approved build plan: sitemap, phases, defect register
   (Appendix A), and per-phase decision logs (Appendices B–E).
3. `PHED_Content_Audit_extracted.txt` — **ground truth** for all existing content
   (copy, tables, form fields). Never invent facts, figures, or staff names not in here.
4. `README.md` — how to run/build the site locally.
5. `HANDOVER_contact-form.md` — the non-developer guide for switching the contact form live.
6. `HANDOVER_cms.md` — the non-developer guide for taking the `/admin` git-based CMS live.

---

## The golden rules (do not break these)

- **The audit doc is ground truth.** Don't invent facts, numbers, staff names, or copy.
  Where the audit flags something broken/duplicated/placeholder, that's a defect to fix,
  not to reproduce.
- **No placeholder/invented content ships without a visible marker.** Use the
  `PendingChip` component (and/or the `_sample` flag on content collections) so nothing
  false or unverified reaches a user silently.
- **External portals are linked, never rebuilt** (KYC, Customer Portal, Payments,
  WhistleBlower, MAP, TID, Permit to Construct). See `PORTALS` in `src/lib/site.ts`.
- **Verify rendered output, not just a green build.** This project is on **Astro 7**;
  content collections use the `glob()` loader in `src/content.config.ts`. An empty
  collection is only a _warning_ — always check the built HTML actually has rows.
- **Run the CI gates before calling anything done** (see below).

## CI gates — run before every handoff / "done"

```bash
npm run lint         # eslint
npm run check        # astro type-check
npm run build        # must succeed AND render real content
npm run format:check # prettier
npm run csp:check    # Content-Security-Policy hash check
# npm run lhci       # Lighthouse — NOT yet run locally; part of Phase 7
```

All of the above currently pass. `lhci` (Lighthouse budgets) has **not** been run locally
yet and is a Phase 7 task.

---

## Status at a glance

| Phase | Scope                                                                      | Status                                         |
| ----- | -------------------------------------------------------------------------- | ---------------------------------------------- |
| 1     | Foundation (scaffold, design system, layouts, components, CI)              | ✅ Done                                        |
| 2     | Core pages (Home, About, Leadership, Reports, Contact, Privacy)            | ✅ Done · contact form live-switch pending G10 |
| 3     | Support Centre (hub, connection, tariffs, FAQ, safety, forms, MAP vendors) | ✅ Done                                        |
| 4     | Zones (finder + 4 state pages, structured data)                            | ✅ Done · real contact numbers pending G2      |
| 5     | NSC online application form                                                | ✅ Done · form live-switch pending G10         |
| 6     | CMS + Media + Careers                                                      | ✅ Done · CMS live-switch pending repo+OAuth   |
| 7     | Hardening & launch                                                         | ⛔ Not started                                 |

Legend: ✅ done · ⏳ in progress · ⛔ not started · 🔒 blocked on PHED-supplied data (a "Gap", G-number)

---

## ✅ What has been done

### Phase 1 — Foundation

- Astro + Tailwind project scaffolded; Cloudflare Pages target.
- Design tokens (colour, type, spacing) as CSS custom properties + Tailwind theme.
- Global layout: `BaseLayout.astro`, header with primary nav + Pay Bill CTA, mobile
  drawer with the four quick actions, footer.
- Shared components: `Button`, `Icon`, `Breadcrumbs`, `PendingChip`, `NoticeBanner`,
  `PageStub` (placeholder for unbuilt routes), and the single source of truth for
  site-wide facts/nav/portals at `src/lib/site.ts`.
- CI gates wired: lint, type-check, build, prettier, CSP hash pinning.
- Fixes applied during the Phase-1 audit: Icon build break, eslint errors, prettier,
  CSP placeholder hash, and 4 self-referential 301 redirect loops.

### Phase 2 — Core pages

Routes built: `/`, `/about`, `/about/leadership`, `/about/reports`, `/contact`,
`/privacy-policy`.

- Home: static hero + action cards (no carousel), quick actions, portal links.
- About: merges old About Us + Our Company. Founding-date/statute carries a
  `PendingChip` pending PHED legal review (D28/G8).
- Leadership: merges Leadership + Board, Pinnick profile deduped (D24). Adesina bio
  TODO-marked pending PHED (D23).
- Reports: honest "available on request" instead of the old dead `not_available.pdf`
  links (D13/G5).
- **Contact form pipeline is fully implemented** (this is the important one):
  - `functions/api/contact.ts` — serverless endpoint: server-side validation +
    Cloudflare Turnstile verification + Resend email delivery.
  - `src/scripts/contact-form.ts` — progressive-enhancement client submit, with a
    no-JS HTML fallback.
  - Runs in **demo mode** (validates, skips real email/Turnstile) until env vars are
    set. **This is the only outstanding item and it's PHED-supplied config, not code.**
    See "Blocked on PHED" (G10) and `HANDOVER_contact-form.md`.
- Phase-2 defect sweep closed: D14–D20, D24–D26, D28, D31 (see Appendix A of the plan).

### Phase 3 — Support Centre

Routes built: `/support`, `/support/new-connection`, `/support/tariffs`,
`/support/faq`, `/support/safety`, `/support/forms`, `/support/map-vendors`.

- Both previously-404 nav items now resolve (`/support` and `/support/map-vendors`) —
  fixes D2/D3.
- Tariffs page ships band definitions only; **naira figures held** pending G1 (D10).
- FAQ merged from audit §5.2 + §5.3, categorised, typos fixed.
- No `jboano.com` or malformed `%`-encoded URLs in the built output. Documents on
  `/support/forms` and the Policies Brochure on `/support/safety` render as non-link
  pending rows until re-hosted first-party (D11/D12/G11).

### Phase 4 — Zones

Routes built: `/zones` (finder) + `/zones/rivers`, `/zones/bayelsa`,
`/zones/akwa-ibom`, `/zones/cross-river`.

- `/zones` is a state selector — Home → pick state → zone cards (the ≤2-tap goal).
- All four state pages render from a typed content collection (`src/content/zones/`,
  14 JSON files) via one shared template `src/components/ZoneStatePage.astro`. Because
  there's a single renderer instead of six hand-kept tables, the copy-paste defect
  class (D4/D6) is structurally impossible to reintroduce.
- **Role-based contact lines** (Commercial Desk / Feeder Desk → call centre) instead of
  personal staff names + mobiles — closes the PII defect (D9/G3).
- Every zone is flagged `_sample: true` → visible "contacts pending PHED confirmation"
  banner. The two known-bad zones (Bayelsa Zone 2 = D4, Akwa-Ibom Eket = D6) ship with
  **empty feeder tables + an explicit `dataNote`** rather than the copied data.
- "Ogbonna testing" row dropped (D5).

### Phase 5 — NSC online application form

Route: `/support/new-connection/apply` — the `PageStub` is **replaced with the real
3-step form** reproducing the exact field structure from audit §7.4.

- **Reuses the Phase-2 pipeline:** new endpoint `functions/api/nsc.ts` mirrors
  `functions/api/contact.ts` (server-side validation + Turnstile + Resend + demo-mode
  fallback + no-JS HTML confirmation). Multipart parsing handles the passport photo.
- **Client island** `src/scripts/nsc-form.ts` (external bundle, no CSP-hash impact):
  step wizard with per-step validation + focus management, load-profiling table with
  add/remove rows and a live kW total, passport photo size/type guard (≤5MB, JPG/PNG),
  async submit that swaps in the "Application Submitted Successfully…" panel. Without
  JS all steps show and the form posts normally.
- **Demo mode** until PHED sets `FORM_TO_EMAIL`/`RESEND_API_KEY`/`TURNSTILE_*` (G10) —
  identical live-switch to the contact form.
- **Deferred by design (G10):** durable passport-photo storage (R2/D1/PHED API) and
  SMS confirmation. The endpoint records the photo's filename/size only; it does not
  persist the binary. Submission destination (email vs CRM/API) is a PHED decision.
- Build plan: `PHASE5_PLAN.md`. All CI gates pass.

### Phase 6 — CMS + Media + Careers

Routes `/media` and `/careers` are **replaced with real content-driven pages**; a
git-based CMS is **staged** at `/admin`.

- **`/media`** (`src/pages/media/index.astro` + `[slug].astro`): listing of published
  news, newest first, with an honest empty state, plus a per-post article template that
  renders markdown into a hand-styled `.article-body` block (no `@tailwindcss/typography`
  — token-based rules in `global.css`, AA-safe). **Only `published: true` posts get a
  route**; sample/unpublished entries never reach the site (G4).
- **Nav gating (G4):** `/media` is hidden from header, mobile drawer, and footer until at
  least one post is published. Single source of truth: `hasPublishedNews()` in
  `src/lib/content.ts`, consumed by `Header`/`MobileNav`/`Footer`. Verified: publishing a
  post makes the link + article route appear; reverting hides them again.
- **`/careers`** (`src/pages/careers.astro`): real "Current openings" section from the
  `jobs` collection (published only) with an honest "no open positions" empty state, plus
  the external graduate-trainee link. Link URL is a placeholder pending PHED confirmation
  (`CAREERS_TRAINEE_FORM` in `site.ts`, marked with a `PendingChip`, G6/G11).
- **`/admin` git-based CMS — STAGED, not live.** Sveltia CMS (`public/admin/index.html`
  - `config.yml`) with collections mapping news/jobs/zones + a notice singleton, mirroring
    the content schemas. A relaxed CSP **scoped to `/admin/*`** lives in `_headers` (the
    strict site-wide policy is untouched); `/admin` is `noindex`. It has **no backend until
    a GitHub repo + OAuth app are wired** — see `HANDOVER_cms.md` for the 4 go-live steps.
    Safe to ship because with no backend it cannot commit anything.
- Build plan: `PHASE6_PLAN.md`. All CI gates pass. Old `src/pages/media.astro` /
  `careers.astro` stubs removed.

---

## ⛔ What remains

### Phase 7 — Hardening & launch ⛔

- Custom `/404` page linking to hub pages + search. _(Note: a `404.astro` exists from
  Phase 1 — verify it meets the Phase-7 spec, don't assume.)_
- `sitemap.xml` / `robots.txt` / meta / Open Graph tags (D30). _(Sitemap integration and
  `robots.txt` are already present from earlier phases — verify completeness.)_
- Accessibility audit: axe + keyboard + screen-reader pass (target WCAG AA).
- Performance pass on throttled 3G; run `npm run lhci` and meet budgets
  (content pages ≤30KB JS; NSC form ≤80KB JS; Lighthouse mobile Perf ≥90, A11y ≥95).
- Analytics: Cloudflare Web Analytics (cookie-free).
- Defect-register sweep: confirm every item in plan Appendix A is ✅ or deferred-with-reason.
- Full 301 redirect verification (`public/_redirects`, 34 lines currently) + DNS
  cutover plan.

---

## 🔒 Blocked on PHED-supplied data (the "Gaps")

These aren't code problems — they need input from PHED. Full detail in plan §2. The ones
that gate remaining/finishing work:

| Gap     | What's needed                                                            | Blocks                              | Interim handling in place                                                                |
| ------- | ------------------------------------------------------------------------ | ----------------------------------- | ---------------------------------------------------------------------------------------- |
| **G10** | Form submission destination (email/CRM/API); SMS-vs-email for NSC        | Contact form go-live; **Phase 5**   | Contact form runs in demo mode; set env vars to go live (see `HANDOVER_contact-form.md`) |
| **G2**  | Verified zone/feeder phone numbers (several invalid/duplicated)          | Real contacts on all `/zones/*`     | Role-based placeholders behind a visible pending banner; real data is a JSON drop-in     |
| **G1**  | Current NERC-approved tariff figures                                     | `/support/tariffs` numbers          | Band definitions ship; figures marked "confirm with PHED"                                |
| **G4**  | 3–5 real news posts                                                      | `/media` visibility                 | Built; section + nav link stay hidden until a post is published                          |
| **G5**  | Real audited-statement PDFs                                              | `/about/reports`                    | "Available on request" honest state                                                      |
| **G6**  | Current job openings; confirm Cognito form live                          | `/careers`                          | Built; honest empty state + trainee link (URL pending, `PendingChip`)                    |
| **G11** | Source files for re-hosting (contractor forms, Policies Brochure, .xlsx) | `/support/forms`, `/support/safety` | Non-link pending rows, no dead links                                                     |
| **G7**  | Brand assets (logo SVG, palette, photography)                            | Design polish                       | Provisional palette in use                                                               |
| **G8**  | Canonical company history/founding date                                  | `/about`                            | `PendingChip`, legal-review TODO                                                         |
| **G9**  | Canonical phone numbers                                                  | Contact, FAQ, footer                | Using 0700/090 set from `site.ts`                                                        |
| **G3**  | Confirm role-based-contacts decision + supply numbers                    | `/zones/*`                          | Role-based approach implemented (brief default)                                          |
| **G12** | Footer "Investors"/"Customer Regulations" targets                        | Footer                              | Pending confirmation or drop                                                             |

To take the contact form live now (G10): set `FORM_TO_EMAIL`, `RESEND_API_KEY`,
`TURNSTILE_SECRET_KEY`, and `TURNSTILE_SITE_KEY` in the Cloudflare Pages dashboard, then
redeploy. Step-by-step in `HANDOVER_contact-form.md` and `.env.example`.

---

## Project map (where things live)

```
functions/api/contact.ts     Contact form serverless endpoint (Turnstile + Resend)
public/_redirects            301 map (old URL → new)  ·  public/_headers  ·  robots.txt
public/admin/                 Staged git-based CMS (Sveltia): index.html + config.yml
src/components/               Shared UI (Button, Icon, PendingChip, ZoneStatePage, …)
src/content.config.ts         Content collection schemas + glob() loaders (Astro 7)
src/content/zones/            14 zone JSON files (structured, role-based contacts)
src/content/news/             News posts (1 sample, unpublished — real ones per G4)
src/content/jobs/             Job listings (1 sample, unpublished — real ones per G6)
src/layouts/BaseLayout.astro  Page shell
src/lib/content.ts            Published-content queries + /media nav gating (G4)
src/lib/site.ts               Single source of truth: facts, nav, portals, states
src/pages/media/              /media listing (index) + /media/[slug] article template
src/pages/careers.astro       Careers: openings from `jobs` + trainee link (G6)
src/pages/                    Routes (.astro). PageStub = not yet built.
src/scripts/contact-form.ts   Contact form client (progressive enhancement)
```

**Still `PageStub` (i.e. not built):** none for Phases 1–6. Remaining stubs, if any,
belong to Phase 7 verification.

---

## Suggested next step

Start **Phase 7** (hardening & launch): verify the existing `404.astro` meets the spec,
confirm sitemap/`robots.txt`/meta/OG completeness, run the first local `lhci` and meet
the JS/Lighthouse budgets, do the WCAG AA audit (axe + keyboard + screen-reader), add
cookie-free Cloudflare Web Analytics, sweep the Appendix A defect register, and finalise
the 301 redirect verification + DNS cutover plan.
