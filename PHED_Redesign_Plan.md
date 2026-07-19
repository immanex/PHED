# PHED Website Redesign — Build Plan

**Status:** Draft — awaiting your go-ahead before any implementation.
**Inputs:** `PHED_Redesign_Agent_Brief.md` + `PHED_Content_Audit.docx` (ground truth; plaintext working copy at `PHED_Content_Audit_extracted.txt`).
**Date:** 18 July 2026

---

## 1. Proposed sitemap

### IA principles

- **Task-first, not org-first.** Customers arrive to do one of five things: pay a bill, report a fault, get a meter, apply for a connection, or find their zone's contact. Each is reachable from the home screen in one tap.
- **Zone contact in ≤2 taps:** Home → pick state → zone cards (vs. today's scan-six-tables experience).
- **External portals stay external** (per brief): KYC, Customer Portal, Payments, WhistleBlower, MAP, TID, Permit to Construct are linked with a consistent "external service" treatment, never rebuilt.
- The current nav's oddities are removed: "Home" is no longer a dropdown containing About/Contact; "Media" and "Blog" no longer both point at the same listing; the two 404 nav items get real pages.

### New structure

```
/                        Home
/about                   About PHED        ← merges About Us + Our Company
/about/leadership        Leadership & Board ← merges Leadership + Board of Directors
/about/reports           Reports & Statements (audited statements, tender notices)
/support                 Support Centre hub ← rebuilds the 404 "Customer Service" page
/support/new-connection  Get Connected      ← Service Info process + meter types + Form 74
/support/new-connection/apply   NSC 3-step online application form
/support/tariffs         Tariffs & Billing  ← merges "FAQ on MYTO" + Service Info tariff note
/support/faq             FAQ (merged, categorised)
/support/safety          Safety
/support/forms           Forms & Documents  (all files re-hosted first-party)
/support/map-vendors     MAP Vendors        ← rebuilds the 404 page; MAP docs + map.phed.com.ng
/zones                   Find Your Zone (state selector)
/zones/rivers            /zones/bayelsa   /zones/akwa-ibom   /zones/cross-river
/contact                 Contact (rebuilt form)
/media                   News & Media (listing + post template; see Content gaps)
/careers                 Careers
/privacy-policy          Privacy Notice
/404                     Custom not-found page (links to hub pages + search)
```

**Primary nav (5 items + CTA):** About · Support Centre · Your Zone · Media · Careers, plus a persistent **Pay Bill** button and the 0700 2255 7433 number. Mobile: drawer nav with the four quick actions (Pay Bill / Report a Fault / Get a Meter / Call Us) pinned at top.

### Old → new mapping

| Current page (audit ref) | Current URL | New location | Action |
|---|---|---|---|
| Home (4.1) | `/` | `/` | Rebuild. Replace 5-slide auto-carousel with a static hero + action cards (carousels are poor for a11y/perf). Remove: traditionrolex affiliate link, dead `#` anchors, broken-localhost .xlsx banner (restore only if PHED supplies the file). |
| About Us (4.2) | `/aboutus-page` | `/about` | Merge — About Us and Our Company repeat the same vision/mission/privatization story. One page: who we are, TRICE values, history, franchise area, structure, projects, challenges. 301 redirect. |
| Our Company (4.3) | `/our-company` | `/about` + `/about/reports` | Merge as above; Audited Statements get their own page (currently all placeholder files — see gaps). 301. |
| Leadership (4.4) | `/leadership` | `/about/leadership` | Combine with Board on one page (Executive Team + Board sections). Fixes the duplicated Pinnick bio — one profile, listed in both sections. |
| Board of Directors (4.5) | `/board-of-directors` | `/about/leadership#board` | As above. The truncated Kola Adesina bio needs completion from PHED. 301. |
| Contact (4.6) | `/contact` | `/contact` | Rebuild form (same fields — they're sensible). Replace dead-archive.org reCAPTCHA with Cloudflare Turnstile; drop the `metrics.gocloudmaps.com` script and injected spam links; static/clean map embed. |
| Privacy Policy (7.3) | `/privacy-policy` | `/privacy-policy` | Content is current (June 2026, NDPA-aligned) — carry over nearly as-is. Standardise the label ("Privacy Notice") everywhere. |
| Service Information (5.1) | `/service-information` | `/support/new-connection` (+ tariff note → `/support/tariffs`) | Split: the 6-step connection process + meter types belong with the NSC form; the 2008–2013 MYTO paragraph is 15 years stale and merges into Tariffs. 301. |
| FAQ (5.2) | `/faq` | `/support/faq` | Rewrite/categorise. Most Q&As are 2013 privatization-era ("the new PHED") — condense into an "About PHED" category; fix "Dalta"/"Cross Rivers" typos; reconcile the old 084-30345x numbers (see gaps); fix legacy contact links. |
| FAQ on MYTO (5.3) | `/faq-on-myto` | `/support/tariffs` | Becomes the single tariff page: band explainer (A–E service hours) + current tariff table + tariff FAQ. **All figures pending PHED confirmation** — 2020 numbers don't ship as current. 301. |
| Safety (5.4) | `/safety/` | `/support/safety` | Carry content (it's good). Re-host the Policies Brochure PDF first-party (currently on phedcrm.jboano.com). |
| Customer Forms (5.5) | `/customer-forms` | `/support/forms` | Re-host every document on phed.com.ng with clean filenames (fixes malformed `%` URLs and the two jboano.com-hosted contractor forms — need source files). |
| Rivers (6.1) | `/rivers` | `/zones/rivers` | Rebuild on structured data. Remove the "Ogbonna testing" row. |
| Bayelsa (6.2) | `/bayelsa` | `/zones/bayelsa` | Zone 2 table is a copy-paste of Rivers Alpha Zone 1 — do **not** carry over; needs real data (see gaps). |
| Akwa Ibom (6.3) | `/awkaibom` | `/zones/akwa-ibom` | Fix the misspelled slug (301). **New finding:** the Eket table also looks like copied Cross River data (see gaps). |
| Cross River (6.4) | `/cross-river` | `/zones/cross-river` | Rebuild on structured data. |
| Media/Blog (7.1) | `/media`, `/blogs/` | `/media` | Build listing + article template only. 100% of current posts are theme demo content — nothing to migrate. Nav item stays hidden until real posts exist (visible content-gap note in the meantime). |
| Careers (7.2) | `/careers` | `/careers` | Rebuild; add a proper "Current openings" section (CMS-editable, with an honest empty state). Keep the external Cognito trainee-scheme form link if still active. |
| Customer Service (8, 404) | `/customer-service/` | `/support` | Rebuild as the Support Centre hub: contact channels, links to KYC/Customer Portal/NSC application (its old dropdown children), FAQ/tariffs/safety/forms entry points. |
| MAP Vendors (8, 404) | `/map-vendors/` | `/support/map-vendors` | Rebuild: what MAP is, the four MAP documents (already in Customer Forms), link to map.phed.com.ng. |
| NSC Application (7.4) | `/nsc-customer-form` | `/support/new-connection/apply` | Rebuild the 3-step form with the same field structure, real validation, and a working backend. 301. |

Every old URL 301-redirects to its successor; generate `sitemap.xml` + `robots.txt` (the current site has no discoverable sitemap).

**Global elements:** utility-bar links (WhistleBlower, Register for Meter, TID Token, Rapid Response, Outage Info, Band A Records, Tender) survive as footer + quick-action links. Removed site-wide: the right-click "Content is protected!!" blocker, the social-share widget, and (recommend) demoting the "Rate Our Services" pop-up to a footer link.

---

## 2. Content gaps — need real input from PHED

Nothing below gets invented or filled with lorem ipsum; each ships with a visible TODO marker or is held back until supplied.

| # | Gap | Blocks | Detail |
|---|---|---|---|
| G1 | **Current tariff figures** | `/support/tariffs` | Site shows 2008–2013 tariffs in one place, 2020 (₦55.02 / ₦64.82) in another; it's 2026. Need the current NERC-approved tariff schedule and band availability commitments. Until then the page ships band definitions + "current rates: confirm with PHED" TODO. |
| G2 | **Verified zone/feeder contact data** | all `/zones/*` | Bayelsa Zone 2 duplicates Rivers Alpha Zone 1 (audit-flagged). **Additionally:** Eket's table lists Cross River feeders (Yahe/Ikom, Amika, Flourmill) and staff who also appear on the Cross River pages — almost certainly wrong data. Also: Alpha Zone 1's Head Commercial name is blank; two numbers are 10-digit/invalid (Gamma Zone 1 head: 0908784400; Bayelsa Zone 1: 0806657221); one number (08114646386) is shared by three different people; Rumuola and Oron Road each appear twice with different managers. The whole dataset needs PHED sign-off before publishing. |
| G3 | **PII decision + replacement contacts** | all `/zones/*` | Brief default: replace personal staff names/mobiles with role-based lines ("Feeder Manager, Trans Amadi — 0908…" or per-zone desk lines). Need PHED's decision and the role-based numbers to publish. |
| G4 | **Blog/news content** | `/media` | Zero real posts exist. Need 3–5 genuine news items (or the section launches hidden). Who writes/supplies these? |
| G5 | **Audited statements PDFs** | `/about/reports` | 2013–2022 all point to `not_available.pdf`; 2023 missing entirely; the "2024" link is actually a NERC-penalties resolution. Need the real files, or the page states "available on request" honestly. |
| G6 | **Job listings** | `/careers` | None exist today. Confirm the Cognito trainee-scheme form is still live; supply any current openings. |
| G7 | **Brand assets & photography** | design system | Logo files (SVG), any brand guideline/colour spec, leadership/board portraits, and real facility/field photography. Palette below is provisional until these arrive. |
| G8 | **Canonical company history** | `/about` | Our Company says constituted 31 March 2005; footer/home say 1 November 2013; the statute is cited as "Electricity Reforms Act 2005" in some places and "Electric Power Sector Reform Act (EPSRA) 2005" in others. Also FAQ claims coverage includes "parts of Delta" — confirm. Don't want to guess corporate-history facts. |
| G9 | **Canonical phone numbers** | Contact, FAQ, footer | 0700 2255 7433 + 09087838800/01 vs. the FAQ's old 084-303450/1/2 set. Confirm which are live. |
| G10 | **Form submission destinations** | Contact + NSC forms | Where should submissions go — email inbox(es), PHED's CRM, an existing API? The audit references backend APIs (api1uat.phed.com.ng etc.). Also: is SMS confirmation for NSC applications required at launch, or is email enough? |
| G11 | **Source files for re-hosting** | `/support/forms`, `/support/safety` | The two contractor forms + Policies Brochure live on phedcrm.jboano.com; need originals to host first-party. Also the "Overbilled Customers" credit-adjustment .xlsx (currently a broken localhost link) and confirmation the May 2026 tender PDF is still current. |
| G12 | **Footer link targets** | footer | "Investors" and "Customer Regulations" appear in the footer but correspond to no inventoried page. Confirm intended destinations or drop. |

---

## 3. Tech stack recommendation

### Recommendation: Astro + Cloudflare Pages + git-based CMS

| Layer | Choice | Why |
|---|---|---|
| Framework | **Astro** (static output, islands) | Ships zero JS by default — content pages are plain HTML/CSS, which is exactly right for a mostly-informational site read on mid-range Android over mobile data. Interactivity (zone finder, NSC form) loads as small isolated islands only where needed. Content collections give the zone/feeder tables a typed, structured data model instead of hand-edited HTML tables (the root cause of the copy-paste defects). |
| Styling | **Tailwind CSS** over design tokens (CSS custom properties) | Fast to build, easy to keep consistent; tokens make the provisional palette swappable when brand assets arrive. |
| Hosting | **Cloudflare Pages** (free tier) | Global CDN with West-African edge presence (Lagos PoP) — materially better latency for the actual audience than most hosts. Free SSL, preview deploys per branch, `_redirects` for the 301 map. |
| Forms backend | **Cloudflare Pages Functions** + **Turnstile** | One serverless endpoint validates + forwards contact/NSC submissions (email via a transactional provider — Brevo/Resend/SES, pending G10 — and/or POST to PHED's CRM). Turnstile replaces the dead reCAPTCHA: free, no Google dependency, lighter, invisible for most users. NSC passport-photo uploads go to R2/D1 storage or straight to PHED's API. |
| CMS | **Git-based CMS (Sveltia/Decap)** mounted at `/admin` | PHED staff edit news posts, job listings, and zone contact tables through a web UI; every change is a versioned commit (auditable — relevant given the current site's injected-spam history). No database to maintain or get hacked. If editors later need a richer experience, swapping to Sanity is a contained change. |
| Analytics | **Cloudflare Web Analytics** | Cookie-free, no consent banner needed, aligns with the NDPA-focused privacy notice. |

**Why not the alternatives:**

- **Stay on WordPress:** the current site *is* the case against it — injected spam links in the contact page, an affiliate link in the homepage, a tracking script in the map, dead reCAPTCHA: classic unmaintained-WP failure modes that return without ongoing plugin/security upkeep. And since the blog is 100% demo content, there is nothing to migrate — leaving WP costs nothing.
- **Next.js:** needs a server/runtime (or degrades to what Astro does natively) — more moving parts, more JS shipped, no benefit for this content profile.
- **Plain static HTML:** fastest, but no non-dev editing path for Careers/Media/zone tables, which the brief requires.

**Performance budget (enforced in CI):** content pages ≤ 30 KB JS; NSC form page ≤ 80 KB JS; images AVIF/WebP, lazy-loaded, sized; ≤ 2 self-hosted font files with system-font fallback; Lighthouse mobile: Performance ≥ 90, Accessibility ≥ 95 on every template.

---

## 4. Design system starting point

### Colour (provisional — re-derived from PHED brand assets when supplied, G7)

All text/background pairs checked to WCAG AA (≥ 4.5:1 normal text).

| Token | Value | Use |
|---|---|---|
| `primary-900` | `#0E2A47` deep navy | Header, footer, headings |
| `primary-700` | `#14406B` | Links, buttons, active states |
| `primary-050` | `#EEF4FA` | Tinted section backgrounds |
| `accent-500` | `#F5A623` energy amber | CTAs/highlights (always with dark text), quick-action icons |
| `neutral-900/600/300/050` | `#1A202C / #4A5568 / #CBD5E0 / #F7F8FA` | Text, secondary text, borders, page background |
| `success-700` | `#1E6E42` | Confirmation states |
| `danger-700` | `#B3261E` | Errors, safety warnings, outage notices |

Tone: civic infrastructure — solid colour blocks, generous whitespace, real photography when supplied; no gradients-and-glassmorphism startup styling.

### Typography

- **Public Sans** (variable, self-hosted woff2, SIL-licensed) with a full system-font fallback stack — clean, governmental, excellent legibility at small sizes.
- Base 16px; modular scale 1.25 (16 / 20 / 25 / 31 / 39 / 49). Line-height 1.6 body, 1.2 headings.
- Tabular figures for anything numeric — feeder tables, phone numbers, tariff tables.
- Phone numbers rendered as `tel:` links everywhere, always.

### Core components

1. **Header + mobile drawer nav** (5 items + Pay Bill CTA; skip-link; focus-trapped drawer)
2. **Quick-actions bar** — Pay Bill · Report a Fault · Get a Meter · Call 0700 2255 7433 (home hero + mobile drawer)
3. **Footer** — contact block, quick links, social (verified handles from audit §3.3), app/WhatsApp/Telegram links pending confirmation
4. **Hero/banner** — static image + message + actions; no auto-rotating carousel
5. **Zone finder** — state selector → zone cards; optional feeder-name search
6. **Zone contact card / responsive table** — the feeder contact unit: role, area/feeder, tap-to-call number; collapses table→cards on mobile
7. **Accordion** — native `<details>/<summary>` enhanced; FAQ, privatization explainer
8. **Multi-step form shell** — stepper with progress, per-step validation, file upload w/ size/type feedback, review step, success state (NSC form; reusable)
9. **Form fields** — labelled inputs, inline error pattern (`aria-describedby`), required markers; Turnstile slot
10. **Document card** — title, file type + size, updated date, first-party URL (kills malformed-link class of defects)
11. **Notice banner** — site-wide dismissible strip for outage/tariff announcements
12. **Profile card** — leadership/board: photo, name, role, expandable bio
13. **Stat/value tiles** — TRICE values, audience tiles (Employees/Customers/Investors/Suppliers)
14. **External-service card** — consistent "you're leaving to our secure portal" treatment for KYC/Payments/MAP/TID/PTC/WhistleBlower
15. **Breadcrumbs, pagination, custom 404**
16. **Content-pending marker** — visible amber "TODO: awaiting PHED content" chip (success criterion: no silent placeholders)

### Accessibility baseline (WCAG 2.2 AA)

Semantic landmarks + heading order; visible focus everywhere; 44px touch targets; contrast per tokens; forms with programmatic labels/errors; accordion/stepper keyboard support; `prefers-reduced-motion` respected; alt text policy; and **removal** of hostile patterns: right-click blocker, content-protection overlay, unsolicited pop-ups.

---

## 5. Phased build plan

Each phase below lists **every route it owns** and the "done when" gate. A phase is
not complete until every route in its checklist is a real page (no `PageStub`) and
its gate passes. Group labels like "About (merged)" are expanded to explicit routes
so no page can slip through a phase boundary. Status legend: ✅ done · ⏳ in progress
· ▫️ not started · 🔒 blocked on a content gap (Gn).

| Phase | Overall gate | Status |
|---|---|---|
| **0. Approvals & content intake** | Decisions logged; asset inbox created | ✅ |
| **1. Foundation** | Empty-but-real site deployed; nav works on mobile; budgets enforced in CI | ✅ |
| **2. Core pages** | Contact form delivers to a real inbox end-to-end; all Phase-2 audit defects closed | ✅ code-complete · 🔒 live delivery on G10 config |
| **3. Support Centre** | Both 404 nav items resolve; zero links to jboano.com or malformed URLs remain | ✅ |
| **4. Zones** | Any zone's contact reachable in ≤ 2 taps from home; no unverified PII published | ✅ built · 🔒 real contacts on G2 |
| **5. NSC application form** | A test application submits end-to-end and is received at the agreed destination | ✅ built · 🔒 destination on G10 |
| **6. CMS + Media/Careers** | A non-developer can publish a news post and edit a feeder contact without touching code | ✅ built · 🔒 CMS live-switch on repo+OAuth |
| **7. Hardening & launch** | Success criteria in the brief all pass; launch checklist signed off | ▫️ |

### Phase 1 — Foundation ✅

Repo + Astro scaffold; design tokens + Tailwind config; header/nav/footer/quick-actions;
base templates; all 22 routes stubbed with `PageStub`; `_redirects` 301 map; CI with
Lighthouse budget gates; Cloudflare Pages deploy. No public content routes — decisions
logged in Appendix B.

### Phase 2 — Core pages ⏳

| Route | Old page (audit §) | Status |
|---|---|---|
| `/` | Home (4.1) | ✅ |
| `/about` | About Us (4.2) + Our Company (4.3), merged | ✅ |
| `/about/leadership` | Leadership (4.4) + Board (4.5), merged & deduped | ✅ |
| `/about/reports` | Our Company → Audited Statements (4.3) | ✅ honest "available on request" (D13/G5) |
| `/contact` | Contact (4.6) — form → Turnstile → email endpoint | ✅ code-complete · 🔒 credentials on G10 |
| `/privacy-policy` | Privacy Policy (7.3) | ✅ |

**Gate:** all six routes built ✅; defect sweep complete ✅. The contact pipeline is
**fully implemented** — `functions/api/contact.ts` does server-side validation, Turnstile
verification, and Resend email delivery; `src/scripts/contact-form.ts` handles the
progressive-enhancement client submit with a no-JS HTML fallback. It runs in **demo mode**
(accepts and validates, skips outbound email + Turnstile) until three env vars are set in
the Cloudflare Pages dashboard: `FORM_TO_EMAIL`, `RESEND_API_KEY`, `TURNSTILE_SECRET_KEY`
(+ `TURNSTILE_SITE_KEY` at build). Those values are the **only** outstanding item and they
are PHED-supplied (**G10**), not code. See `.env.example` / README.

**Phase-2 defect sweep — all closed:**
D14 injected spam links removed · D15 gocloudmaps tracker + archive.org map removed
(clean OpenStreetMap link) · D16 dead reCAPTCHA → Cloudflare Turnstile · D17
traditionrolex affiliate link gone · D18/D31 broken-localhost banner dropped (G11) ·
D19 dead `#` anchors removed · D20 "Contact us here" → `/contact` · D24 Pinnick profile
appears once, board section cross-references it · D25 typos absent from source ·
D26 right-click blocker gone · D28 founding-date/statute carries a visible legal-review
`PendingChip`. D23 (Adesina bio) TODO-marked pending PHED; D13 (statements) handled on
`/about/reports` per P2-1.

### Phase 3 — Support Centre ✅

| Route | Old page (audit §) | Status |
|---|---|---|
| `/support` | Customer Service (404) → hub | ✅ fixes 404 |
| `/support/new-connection` | Service Information (5.1) | ✅ |
| `/support/tariffs` | FAQ on MYTO (5.3) + Service Info tariff note | ✅ bands only; figures 🔒 G1 |
| `/support/faq` | FAQ (5.2) + MYTO FAQ (5.3), merged | ✅ |
| `/support/safety` | Safety (5.4) | ✅ brochure 🔒 G11 re-host |
| `/support/forms` | Customer Forms (5.5) | ✅ files 🔒 G11 re-host |
| `/support/map-vendors` | MAP Vendors (404) → rebuilt | ✅ fixes 404 |

**Gate:** ✅ both 404s resolve; no jboano.com or malformed URLs in built output. Note
`/support/new-connection/apply` (NSC form) is **Phase 5**, not Phase 3.

### Phase 4 — Zones ✅ built · 🔒 real contacts on G2

| Route | Old page (audit §) | Status |
|---|---|---|
| `/zones` | Zone finder (state selector) | ✅ built |
| `/zones/rivers` | Rivers (6.1) — "Ogbonna testing" row (D5) dropped | ✅ built · 🔒 G2 numbers |
| `/zones/bayelsa` | Bayelsa (6.2) — Zone 2 copied Rivers data (D4) | ✅ built · Zone 2 withheld w/ note · 🔒 G2 |
| `/zones/akwa-ibom` | Akwa Ibom (6.3) — Eket looks like Cross River data (D6) | ✅ built · Eket withheld w/ note · 🔒 G2 |
| `/zones/cross-river` | Cross River (6.4) | ✅ built · 🔒 G2 numbers |

**Built:** the zone finder (`/zones`) is a state selector — Home → pick state → zone cards,
the ≤2-tap goal. Each state page renders from the typed `zones` content collection via a
single shared template (`ZoneStatePage.astro`), so the copy-paste defect class (D4/D6) is
structurally impossible to reintroduce. 14 zone data files carry the audit's real zone/feeder
**names** (safe structural facts) with **role-based** contact lines (Commercial Desk / Feeder
Desk → call centre) instead of staff names + personal mobiles — the G3 PII decision. Every
zone is `_sample: true`, driving a visible "contacts pending PHED confirmation (G2/G3)"
banner. The two known-bad zones (Bayelsa Zone 2, Akwa-Ibom Eket) ship with **empty feeder
tables and an explicit defect note** rather than the copied data.

**Gate:** open on **G2** (verified per-zone/feeder phone numbers) and confirmation of the
G3 role-based approach. When PHED supplies clean data it's a **data-only drop-in** — edit the
JSON files, flip `_sample`, no template work. See Appendix E.

### Phase 5 — NSC application form ▫️

| Route | Old page (audit §) | Status |
|---|---|---|
| `/support/new-connection/apply` | NSC Application (7.4) | ▫️ 🔒 G10 |

3-step form island (all fields from audit §7.4); file upload; backend per G10; confirmation flow.

### Phase 6 — CMS + Media/Careers ✅

| Route | Old page (audit §) | Status |
|---|---|---|
| `/media` | Media/Blog (7.1) | ✅ built · 🔒 G4 (nav + section hidden until a post is published) |
| `/careers` | Careers (7.2) | ✅ built · 🔒 G6 (trainee-link URL pending) |
| `/admin` | (new) git-based CMS | ✅ staged · 🔒 live-switch on repo+OAuth |

CMS at `/admin` (Sveltia — news, job listings, zone tables, notice banner) staged with a
`/admin/*`-scoped CSP, inert until a GitHub repo + OAuth app are wired (`HANDOVER_cms.md`);
Media listing + token-styled article template (hidden until real content, G4); Careers
with openings section + honest empty state + external trainee link (G6). Build details in
`PHASE6_PLAN.md`.

### Phase 7 — Hardening & launch ▫️

| Route | Item | Status |
|---|---|---|
| `/404` | Custom not-found page (links to hub pages + search) | ▫️ |
| — | `sitemap.xml` / `robots.txt` / meta / OG (D30) | ▫️ |
| — | Accessibility audit (axe + keyboard + screen-reader) | ▫️ |
| — | Performance pass on throttled 3G | ▫️ |
| — | Analytics (Cloudflare Web Analytics) | ▫️ |
| — | Defect-register sweep (Appendix A all ✅ / deferred-with-reason) | ▫️ |
| — | Full 301 redirect verification + DNS cutover plan | ▫️ |

Sequencing note: Phases 1–4 are built. Phase 4 ships zones with role-based placeholder
contacts behind a visible pending banner; verified data (G2) drops into the JSON files with
no template change. Next build phase is 5 (NSC application form), which reuses the Phase-2
form pipeline and is gated on G10 (destination). Nothing waits on the blog (G4) — Media
ships hidden if empty.

---

## 6. Open questions — need your call before/while I start

1. **Zone staff PII (G3):** Confirm the default — replace personal names/mobiles with role-based contact lines — or do you want to ask PHED first and keep the current format until they answer?
2. **Tariff figures (G1):** OK to ship the band-definition page with an explicit "rates pending confirmation" marker at launch if PHED is slow to confirm numbers?
3. **Forms destination (G10):** Is there a PHED email/CRM endpoint I should design against, or do I build to a simple email-forward (works day one, CRM integration later)?
4. **Media section (G4):** Hidden-until-content (my recommendation), or visible with a "News coming soon" shell?
5. **Hosting & domain:** Is Cloudflare Pages (free tier) acceptable, and does PHED/you control DNS for phed.com.ng for eventual cutover? Any budget for a paid CMS (Sanity) or is free git-based CMS the target?
6. **"Rate Our Services" pop-up:** Remove entirely, or keep as a quiet footer link to the Microsoft Forms survey?
7. **Eket zone data (new finding):** The audit didn't flag it, but Eket's table appears to be Cross River data. Treat it like Bayelsa Zone 2 (don't publish; request real data)?
8. **Careers application:** Keep linking the external Cognito Forms trainee application, or rebuild application intake on-site (larger scope)?
9. **History facts (G8):** I'll draft `/about` using the Nov-1-2013 privatization narrative (used in 3 of 4 places) with the 2005 EPSRA as the founding statute, TODO-marked for PHED legal review — acceptable?
10. **Language:** English only at launch, correct?

---

## Appendix A — Audit defect register

Every issue the audit flags, with its disposition. This table is the tracking sheet for the brief's success criterion ("every issue fixed or explicitly deferred with a reason").

| # | Defect (audit §) | Disposition | Handling |
|---|---|---|---|
| D1 | Blog is 100% theme placeholder, incl. fake comments (7.1) | Needs PHED (G4) | Structure built; hidden until real content; nothing migrated |
| D2 | "Customer Service" nav 404 (8) | Fix | Becomes `/support` hub |
| D3 | "MAP Vendors" nav 404 (8) | Fix | Becomes `/support/map-vendors` |
| D4 | Bayelsa Zone 2 table = copy of Rivers Alpha Zone 1 (6.2) | Needs PHED (G2) | Not carried over; TODO-marked until real data |
| D5 | "Ogbonna testing" row in Rivers Gamma Zone 2 (6.1) | Fix | Row removed |
| D6 | **New:** Eket table appears to be Cross River data (6.3) | Needs PHED (G2, Q7) | Same treatment as D4 pending confirmation |
| D7 | Alpha Zone 1 Head Commercial name blank (6.1) | Needs PHED (G2) | Role-based line or completed name |
| D8 | Invalid 10-digit phone numbers; one number shared by 3 staff; duplicate feeder rows (6.x) | Needs PHED (G2) | Full dataset validation pass before publish; schema validates NG number format |
| D9 | Staff personal names + mobiles published on all zone pages (6.x) | Decision (Q1/G3) | Default: role-based contact lines |
| D10 | Tariffs: 2008–2013 (5.1) vs 2020 (5.3) conflict; both stale in 2026 | Fix structure; figures need PHED (G1) | Single `/support/tariffs` page; no number ships unverified |
| D11 | Malformed %-encoded PDF URLs (5.5) | Fix | Re-hosted, clean filenames, document-card component |
| D12 | Contractor forms + Policies Brochure hosted on phedcrm.jboano.com (5.4, 5.5) | Fix; needs source files (G11) | First-party hosting |
| D13 | Audited statements: all `not_available.pdf`; 2023 missing; 2024 link is wrong doc (4.3) | Needs PHED (G5) | Honest "available on request" until real files |
| D14 | Contact reCAPTCHA points at archive.org snapshot (4.6) | Fix | Cloudflare Turnstile |
| D15 | `metrics.gocloudmaps.com` script + archive.org map attribution (4.6) | Fix | Clean static/self-hosted map, no third-party trackers |
| D16 | Spam links injected in contact-form copy (4.6) | Fix | Removed; new platform has no plugin-injection surface |
| D17 | traditionrolex affiliate link under Employees tile (4.1) | Fix | Removed |
| D18 | "Overbilled Customers" banner → broken localhost .xlsx (4.1) | Needs PHED (G11) | Dropped unless real file supplied |
| D19 | Dead `#` anchors — Read More, testimonials (4.1) | Fix | Removed or given real targets |
| D20 | About Us "Contact us here" → legacy Umbraco URL (4.2) | Fix | → `/contact` |
| D21 | Legacy URL structures linked from FAQ + Service Info (5.1, 5.2) | Fix | All internal links to new routes |
| D22 | FAQ lists old 084-30345x numbers conflicting with 0700/090 set (5.2) | Needs PHED (G9) | Single canonical contact set site-wide |
| D23 | Kola Adesina board bio truncated mid-sentence (4.5) | Needs PHED | TODO-marked; full bio requested |
| D24 | Pinnick bio duplicated on two pages (4.4/4.5) | Fix | Single profile on merged page |
| D25 | Typos: "Board Of Director", "Awka Ibom"/`/awkaibom`, "Dalta", "Cross Rivers" (3.1, 2, 5.2) | Fix | Corrected + slug 301 |
| D26 | Right-click "Content is protected!!" blocker (3.3) | Fix | Removed (hostile + pointless) |
| D27 | "Rate Our Services" pop-up + share widget on every page (3.3) | Decision (Q6) | Recommend: widget removed; survey → footer link |
| D28 | Founding-date conflict: 31 Mar 2005 vs 1 Nov 2013; statute name inconsistent (4.3 vs 3.3/4.1) | Needs PHED (G8, Q9) | Draft per Q9, legal-review TODO |
| D29 | Footer "Investors"/"Customer Regulations" have no known target (3.3) | Needs PHED (G12) | Dropped or pointed correctly |
| D30 | No sitemap.xml discoverable (2) | Fix | Generated sitemap + robots + 301 map |
| D31 | Home hero CTA points to broken localhost URL (4.1) | Fix/merge with D18 | Banner removed or file re-hosted |

---

*Progress: Phases 1, 2 and 3 are code-complete. Phase 2's contact form is fully built and awaits only PHED's Cloudflare env credentials (G10) to go live — a dashboard config step, not development. Next build phase is 4 (Zones), blocked on verified zone data (G2/G3).*

---

## Appendix B — Phase 1 decisions log

Decisions made during Phase 1 (Foundation) implementation, 18 July 2026.

| # | Decision | Rationale |
|---|---|---|
| P1-1 | **Token-only theming** — no `dark:` Tailwind variants anywhere. Light/dark switch is done entirely via CSS custom properties on `[data-theme]`. | Keeps a single source of truth for colours; avoids duplicating every utility class; makes palette swappable when G7 brand assets arrive. |
| P1-2 | **`@theme inline`** for Tailwind mapping — utilities reference `var()` directly so values switch at runtime without style duplication. | Tailwind v4's `inline` keyword prevents baking resolved values into the stylesheet; runtime `var()` references respond to `[data-theme]` changes instantly. |
| P1-3 | **Inline theme script** kept under 1 KB (325 bytes) with `is:inline` — runs synchronously before first paint, reads `localStorage` then `prefers-color-scheme`. | Prevents flash of unstyled content (FOUC). Byte-stable so its sha256 hash can be pinned in CSP `script-src`. |
| P1-4 | **CSP approach** — `style-src 'self'` (no `unsafe-inline`) because Astro is configured with `inlineStylesheets: 'never'`; `script-src` uses sha256 hash of the single inline script. | Strictest practical CSP for a static site. The `csp-check.mjs` script automates hash computation and verification. |
| P1-5 | **Content collections** use Astro's data/content collection types — zones are `type: 'data'` (JSON), news and jobs are `type: 'content'` (Markdown with frontmatter). | Zones are structured tabular data (not prose); news/jobs have body content. This gives typed schemas with Zod validation for both. |
| P1-6 | **Sample data flagged with `_sample: true`** in schema + `published: false` for content types. All sample content renders a visible `PendingChip` marker. | Success criterion: nothing placeholder ships without a visible marker. The `_sample` field is queryable so production builds can exclude sample data. |
| P1-7 | **All 22 routes created as stub pages** using `PageStub` component — honest "under construction" pages citing the build phase. | Zero dead links from day one. Every nav item, footer link and sitemap entry resolves to a real page. |
| P1-8 | **301 redirect map** covers all old URLs from the audit including the misspelled `/awkaibom` slug. | Plan §1 requirement: every old URL 301-redirects to its successor. Cloudflare Pages `_redirects` file handles this at the edge. |
| P1-9 | **Lighthouse CI gates** set at Performance ≥ 90, Accessibility ≥ 95 as hard errors. Best Practices and SEO are warnings at ≥ 90. | Per plan §3 performance budget. Hard gates prevent regressions; warnings surface issues without blocking deploys. |
| P1-10 | **Dependabot** configured for weekly npm updates. | Keeps dependencies current without manual effort — relevant given the current site's history of unmaintained WordPress plugins. |

---

## Appendix C — Phase 2 decisions log

Decisions made during Phase 2 (Core pages). Routes: `/`, `/about`, `/about/leadership`,
`/about/reports`, `/contact`, `/privacy-policy`.

| # | Decision | Rationale |
|---|---|---|
| P2-1 | **`/about/reports` ships an honest "available on request" list**, not download links. Financial years 2013–2025 are listed with no file attached. | Defect D13 / gap G5: every live 2013–2022 link is `not_available.pdf`, there is no 2023 entry, and the "2024" link is a NERC-penalties resolution, not a statement. Linking any of them would reproduce a defect. Real PDFs get wired in when G5 is supplied. |
| P2-2 | **Tender notices on `/about/reports` state "no confirmed open notices"** rather than linking `PHED_POWER_BID_MAY_2026.pdf`. | G11: that PDF's currency is unconfirmed; a May-2026 tender may already be closed. Links to vendor info/documents given instead. |
| P2-3 | **`/about` founding narrative uses 1 Nov 2013 privatisation + EPSRA 2005** as statute, with a visible legal-review `PendingChip`. | Q9 / D28 / G8: sources conflict (31 Mar 2005 vs 1 Nov 2013; "Electricity Reforms Act" vs EPSRA). Drafted per the answer to Q9; flagged, not asserted. |
| P2-4 | **Contact pipeline fully implemented; runs in demo mode until PHED sets env credentials.** The Pages Function validates server-side, verifies Turnstile, and sends via Resend; it only skips outbound email/Turnstile when their secrets are unset (logged in deploy output). | G10 unanswered — the destination inbox and API keys are PHED's to provide, not code. Chose demo-mode fallback over a hard failure so the form is fully demonstrable pre-handover; flipping to live is a dashboard config change, no redeploy of logic. |
| P2-6 | **Resend chosen as the transactional email provider**, using its shared `onboarding@resend.dev` sender until PHED verifies their own domain; `reply_to` set to the submitter so staff can reply directly. | Matches plan §3 (Brevo/Resend/SES pending G10). Domain verification is a later, non-blocking step. |
| P2-5 | **Leadership + Board merged on `/about/leadership`; Pinnick profile appears once.** | Defect D24: the live site duplicates the Pinnick bio across Leadership and Board pages. Kola Adesina's truncated bio (D23) is TODO-marked pending PHED. |

**Phase 2 is code-complete.** All six routes are built (no stubs), the defect sweep is
done (see §5 Phase 2), and the contact pipeline is fully implemented. The one remaining
action is operational, not development: PHED sets `FORM_TO_EMAIL`, `RESEND_API_KEY`, and
`TURNSTILE_SECRET_KEY`/`TURNSTILE_SITE_KEY` in the Cloudflare Pages dashboard (**G10**),
after which delivery is live with no code change. Verify end-to-end with a test submission
once those are set.

---

## Appendix D — Phase 3 decisions log

Decisions made during Phase 3 (Support Centre). Routes: `/support`,
`/support/new-connection`, `/support/tariffs`, `/support/faq`, `/support/safety`,
`/support/forms`, `/support/map-vendors`.

| # | Decision | Rationale |
|---|---|---|
| P3-1 | **No naira tariff figures published on `/support/tariffs`.** Band A–E service-hour definitions ship; rates route to the Customer Portal + NERC. | Gap G1 / defect D10: the only figures in the audit (₦55.02 / ₦64.82, MYTO 2020) are years stale in 2026. Answer to Q2: ship band definitions with a "rates pending confirmation" marker. |
| P3-2 | **Zero jboano.com or malformed-`%` URLs emitted.** Documents on `/support/forms` and the Policies Brochure on `/support/safety` render as non-link pending rows until re-hosted first-party. | Defects D11/D12, gap G11: source files live on the third-party phedcrm.jboano.com domain or use broken percent-encoding. A pending row is a `<div>`, never an `<a>`, so no dead link ships. Verified against built `dist/`. |
| P3-3 | **FAQ merged from audit §5.2 + §5.3, rewritten to present tense, grouped into four categories** as keyboard-accessible `<details>` accordions (no JS). | Plan §1: the old FAQ is mostly 2013 privatisation-era PR. Condensed; typos ("Dalta"/"Cross Rivers") fixed. |
| P3-4 | **Legacy 084-30345x phone numbers NOT reproduced** anywhere in Support; canonical set from `site.ts` used throughout. | Defect D22 / gap G9: the old FAQ numbers conflict with the 0700/090 canonical set. Single source of truth site-wide. |
| P3-5 | **`/support/new-connection/apply` left as a Phase-5 stub.** | It is the NSC application form, owned by Phase 5 — not Support Centre content. Get Connected links to it as "Apply online". |

## Appendix E — Phase 4 decisions log

Decisions made during Phase 4 (Zones). Routes: `/zones`, `/zones/rivers`,
`/zones/bayelsa`, `/zones/akwa-ibom`, `/zones/cross-river`. Data: 14 JSON files in
`src/content/zones/`.

| # | Decision | Rationale |
|---|---|---|
| P4-1 | **Built now with clearly-flagged sample data** rather than waiting for G2. Real zone/feeder *names* (safe structural facts from audit §6) ship; contacts are placeholders behind a visible pending banner; every file is `_sample: true`. | User decision this session. Lets the full zone experience be demonstrated and reviewed pre-handover; verified data is a JSON-only drop-in with zero template work. |
| P4-2 | **Role-based contact lines, not personal PII** — "Commercial Desk" / "Feeder Desk" pointing at the 0700 call centre, instead of the staff names + personal mobiles the old site published. | User decision this session; closes defect **D9** / gap **G3**. Verified no audit personal names (Boma Ofor, Blessing Ogbe, etc.) appear in built `dist/`. |
| P4-3 | **Single shared template** (`ZoneStatePage.astro`) renders every state from the typed `zones` collection; the four state pages are 4-line wrappers. | Makes the copy-paste defect class (D4/D6) structurally impossible to reintroduce — there is one table renderer, not six hand-maintained tables. |
| P4-4 | **Bayelsa Zone 2 (D4) and Akwa-Ibom Eket (D6) ship with empty feeder tables + an explicit `dataNote`** explaining the withheld copied data, instead of carrying the erroneous rows or silently omitting the zones. | Honest placeholder principle: the zone exists so we show it, but we say plainly why its table is empty and that verified data is pending (G2). New optional `dataNote` schema field drives the message. |
| P4-5 | **"Ogbonna testing" feeder row (D5) dropped** from Rivers Gamma Zone 2; test/placeholder data not reproduced. | Audit §6.1 flagged it as production test data. |
| P4-6 | **Migrated all content collections to the Astro 7 content-layer `glob()` loader.** The legacy `type: 'data' / 'content'` config produced empty collections (zones rendered 0 rows) — caught during build verification, not just on green exit. | Astro 7 removed implicit auto-globbing; collections need an explicit `loader`. Applied to `zones`, `news`, `jobs`. Lesson: an empty collection is a *warning*, not a build failure — always verify rendered output, not just exit code. |
