# Handover — Git-based CMS (`/admin`)

The site ships with a **staged** content management system at `/admin`, built on
[Sveltia CMS](https://github.com/sveltia/sveltia-cms) (a drop-in replacement for
Decap CMS that reads the same `config.yml`). It lets PHED staff publish news
posts, job openings, zone contact tables and a site notice through a web UI —
every save is a versioned Git commit, so there is no database to maintain or get
hacked (relevant given the legacy site's injected-spam history).

**It is inert until the three go-live steps below are done.** As shipped, the
editor UI loads but has no backend to commit to, so it cannot change anything.

## What's already in place

- `public/admin/index.html` — the editor entry page (pinned Sveltia version).
- `public/admin/config.yml` — collection + field definitions that mirror the
  Astro content schemas (`src/content.config.ts`) exactly: **News**, **Job
  Openings**, **Zone Contacts**, and a **Site Notice** singleton.
- A relaxed Content-Security-Policy scoped to `/admin/*` in `public/_headers`
  (the strict site-wide policy is unchanged), plus `noindex` on `/admin/*`.

## Go-live steps

### 1. Point the backend at the real repository

In `public/admin/config.yml`, set:

```yaml
backend:
  name: github
  repo: OWNER/REPO # e.g. phed-ng/phed-website
  branch: main
```

### 2. Create a GitHub OAuth app + auth endpoint

Sveltia/Decap need an OAuth relay to complete GitHub login from the browser
(GitHub doesn't allow the token exchange client-side). Two common options:

- **Cloudflare Pages Function** (fits this project's existing `functions/`
  setup): deploy a small OAuth handler, then set in `config.yml`:
  ```yaml
  backend:
    base_url: https://<your-pages-domain>
    auth_endpoint: /api/auth
  ```
- **Sveltia's hosted/community OAuth** or a self-hosted
  [`decap-server`/`oauth`](https://decapcms.org/docs/external-oauth-clients/) —
  set `base_url` to that host.

Create the GitHub OAuth app at **Settings → Developer settings → OAuth Apps**:

- Homepage URL: the site URL.
- Authorization callback URL: the auth endpoint's callback (per the relay's
  docs).
- Copy the **Client ID** and **Client Secret** into the OAuth relay's
  environment (never commit the secret).

### 3. Update the scoped CSP host

In `public/_headers`, in the `/admin/*` block, replace
`REPLACE-WITH-OAUTH-HOST` (referenced in the comment) — i.e. add your real OAuth
host to `connect-src` so the login call isn't blocked. It must match
`backend.base_url`.

### 4. Add editors

Give PHED editors **write access** to the repo (Write role is enough). They log
in at `/admin` with their GitHub account; commits are attributed to them.

## Publishing workflow (for editors)

1. Go to `/admin`, sign in with GitHub.
2. **News → New News post.** Fill title, date, summary, body. Leave **Published**
   off to draft; turn it **on** to make it live. (`/media` and its nav link stay
   hidden until at least one post is published — see `src/lib/content.ts`.)
3. **Job Openings** work the same way; the Careers page shows an honest "no open
   positions" state when none are published.
4. **Zone Contacts** edit the feeder tables that drive the `/zones/*` pages. Use
   the role + phone fields; leave staff personal numbers out (privacy — G3).
5. Save. Sveltia commits to the repo; Cloudflare Pages rebuilds and deploys
   automatically.

## Security notes

- `/admin` is a static page. Until step 2 is done it has **no backend** and
  cannot write anything, so staging it is safe. Once wired, GitHub OAuth + repo
  permissions are what gate writes — there is no separate password to manage.
- Uploaded images go to `public/uploads/` in the repo (`media_folder` in
  `config.yml`) and are served as static assets.
- Consider enabling `publish_mode: editorial_workflow` in `config.yml` if PHED
  wants an approval step before content goes live.

## Related

- Content schemas: `src/content.config.ts`
- Nav gating for empty Media: `src/lib/content.ts`
- Contact/NSC form handover (same demo-mode philosophy):
  `HANDOVER_contact-form.md`
