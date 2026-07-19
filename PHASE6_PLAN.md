# Phase 6 — CMS + Media + Careers

Build plan. Scope from `PHED_Redesign_Plan.md` §Phase 6 and the content-gap
register (G4 blog content, G6 job listings). Follows the house style set by
Phases 2/5: reuse existing patterns, ship placeholder/pending content behind a
visible marker, keep everything in demo mode until PHED supplies inputs, and
gate all work behind the five CI checks.

## Goal

Replace the `/media` and `/careers` `PageStub`s with real, content-driven pages
sourced from the existing `news` and `jobs` content collections, and stage a
git-based CMS at `/admin` so PHED staff can publish without touching code — wired
to go live once PHED provides a GitHub repo + OAuth app (the CMS equivalent of
the contact form's demo mode).

## What exists already (reuse, don't rebuild)

- **Collections** (`src/content.config.ts`): `news` (title, date, summary,
  author, image, `published`, `_sample`) and `jobs` (title, department,
  location, closingDate, `published`, `_sample`). One sample entry each, both
  `published: false`.
- **Patterns:** `ZoneStatePage.astro` (the only current `getCollection` consumer)
  for filter/sort/empty-state idiom; `PendingChip` for sample markers;
  `Breadcrumbs`, `Button`, `Icon`, `BaseLayout`. Design tokens only — **no
  `@tailwindcss/typography` plugin**, so article body styling is hand-rolled with
  semantic utilities.
- **House conventions:** strict CSP managed by `scripts/csp-check.mjs`; external
  links via `Button external`/`rel="noopener noreferrer"`; `_sample`/`published`
  flags drive visibility.

## Deliverables

### 1. Media (G4 — ships hidden if empty)

- `src/pages/media/index.astro` — listing of **published** news
  (`published === true`), newest first. Honest empty state when none are
  published (which is the case today: the only post is a `_sample`). Sample posts
  render with a `PendingChip` and are shown only in a non-production context; in
  the default build the list is empty → empty-state copy, matching G4's
  "launches hidden" intent. Each card links to the article.
- `src/pages/media/[slug].astro` — dynamic route via `getStaticPaths` over the
  `news` collection; renders the markdown body (`render()` → `<Content />`) inside
  a hand-styled `.article-body` block (defined in `global.css @layer components`,
  token-based, AA-safe). Shows title, date, author, optional hero `image`, and a
  `PendingChip` if `_sample`.
- **Nav gating (G4):** `/media` is hidden from primary nav + footer when there
  are zero published posts, so we never advertise an empty section. Implement via
  a small `hasPublishedNews` helper derived from the collection, consumed by
  `Header`/`Footer`/`MobileNav`. `/careers` stays visible (it has a useful empty
  state + the external trainee link).

### 2. Careers (G6)

- `src/pages/careers.astro` — replace `PageStub`. Intro, then a "Current
  openings" section listing **published** jobs (title, department, location,
  closing date). Honest empty state when none ("No open positions right now")
  plus the standing **external Cognito trainee-scheme link** (kept per plan §7.2;
  flagged as pending confirmation G6/G11 — link target is a placeholder until
  PHED confirms it's still live). Sample jobs get a `PendingChip`.
- No `[slug]` detail page for jobs this phase (listings are short; the plan only
  calls for an openings section). Application intake stays external (open Q8).

### 3. Git-based CMS — staged (decision: stage config + handover)

- `public/admin/index.html` — Sveltia CMS entry (loads the CMS bundle; static,
  no build step). Sveltia is a drop-in Decap replacement with the same
  `config.yml`.
- `public/admin/config.yml` — collections mapping the real folders: **News**
  (`src/content/news`), **Jobs** (`src/content/jobs`), **Zone contacts**
  (`src/content/zones`, incl. feeder list + `dataNote` + `_sample`), and a
  **Site notice** singleton for the `NoticeBanner`. Backend set to `github` but
  pointed at a placeholder repo — **inert until PHED supplies repo + OAuth**.
- **Scoped CSP:** the admin SPA needs `script-src`/`connect-src`/`img-src` that
  the strict site-wide policy forbids. Add an `/admin/*` block in `public/_headers`
  with a relaxed policy limited to that path; the site-wide `/*` policy is
  unchanged. `csp-check.mjs` only manages the `/*` script-src, so this is additive
  and won't break the gate.
- `HANDOVER_cms.md` — go-live steps: create GitHub OAuth app, set repo
  owner/name + `base_url`/`auth_endpoint` (or Cloudflare OAuth worker), add
  editors, first-publish walkthrough. Mirrors `HANDOVER_contact-form.md`.
- **Security note in handover:** `/admin` is an unauthenticated static page until
  the OAuth backend is wired; the GitHub OAuth flow is what gates writes. Until
  then it cannot commit anything (no backend), so staging it is safe.

## Out of scope (deferred, with reason)

- Live CMS auth/editor accounts — needs PHED GitHub repo + OAuth app (open Q5).
- Real news posts (G4) and real job listings (G6) — PHED-supplied content.
- Cognito trainee-form confirmation (G6/G11) and on-site careers application
  intake (open Q8).
- Zone-table editing UX polish in the CMS beyond the basic field mapping.

## Verification (all must pass, per golden rules)

1. `npm run lint`, `npm run check`, `npm run build`, `npm run csp:check`,
   `npm run format:check` — all green.
2. Inspect `dist/`: `careers/index.html` renders the real openings section (not
   `PageStub` text) with the empty state + trainee link; `/media` behaviour
   correct (empty state, hidden nav) with all-unpublished content; a published
   post (temporarily flip a sample to verify, then revert) produces
   `media/<slug>/index.html` with styled body.
3. Confirm the site-wide CSP hash is unchanged and the `/admin` scoped policy is
   present and does not leak into `/*`.
4. Update `BUILD_STATUS.md` (Phase 6 → done, CMS live-switch pending), memory.
