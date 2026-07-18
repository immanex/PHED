# PHED Website Redesign

> Concept demonstration build — Port Harcourt Electricity Distribution Plc (phed.com.ng)

A ground-up redesign of PHED's public website built with **Astro**, **Tailwind CSS v4**, and **TypeScript**. Static-first architecture shipping zero JavaScript by default — interactive islands load only where needed (zone finder, forms).

## Tech Stack

| Layer     | Choice                                                                                             |
| --------- | -------------------------------------------------------------------------------------------------- |
| Framework | [Astro](https://astro.build/) (static output, islands architecture)                                |
| Styling   | [Tailwind CSS v4](https://tailwindcss.com/) over design tokens (CSS custom properties)             |
| Hosting   | [Cloudflare Pages](https://pages.cloudflare.com/) (free tier, Lagos PoP)                           |
| Forms     | Cloudflare Pages Functions + [Turnstile](https://www.cloudflare.com/products/turnstile/) (Phase 5) |
| CMS       | Git-based CMS at `/admin` (Phase 6)                                                                |
| Analytics | Cloudflare Web Analytics (cookie-free)                                                             |

## Getting Started

```bash
# Prerequisites: Node.js ≥ 22 (see .nvmrc)
nvm use            # or fnm use
npm install

# Development server (http://localhost:4321)
npm run dev

# Production build
npm run build
npm run preview    # preview the build locally
```

## Available Scripts

| Script                 | Purpose                                          |
| ---------------------- | ------------------------------------------------ |
| `npm run dev`          | Start Astro dev server                           |
| `npm run build`        | Production static build → `dist/`                |
| `npm run preview`      | Preview built site locally                       |
| `npm run check`        | TypeScript type checking (Astro)                 |
| `npm run lint`         | ESLint (includes Astro + a11y rules)             |
| `npm run format`       | Prettier — format all files                      |
| `npm run format:check` | Prettier — check formatting (CI)                 |
| `npm run csp:check`    | Verify CSP inline-script hash matches `_headers` |
| `npm run csp:update`   | Compute + write CSP hash into `_headers`         |
| `npm run lhci`         | Lighthouse CI audit (requires prior build)       |

## Project Structure

```
src/
├── components/      # Astro components (Button, Header, Footer, etc.)
├── content/         # Content collections (zones, news, jobs)
│   ├── zones/       # Zone contact data (JSON, typed schema)
│   ├── news/        # News posts (Markdown)
│   └── jobs/        # Job listings (Markdown)
├── content.config.ts # Collection schemas with validation
├── layouts/         # BaseLayout (theme init, SEO, shell)
├── lib/             # Shared data & utilities (site.ts, format.ts)
├── pages/           # File-based routing (all routes)
└── styles/          # global.css (design tokens + Tailwind config)
public/
├── _headers         # Cloudflare Pages security headers (CSP)
├── _redirects       # 301 redirect map (old URLs → new)
├── favicon.svg      # Placeholder favicon
└── robots.txt       # Crawler directives + sitemap pointer
scripts/
└── csp-check.mjs    # CSP hash verification/update tool
```

## Design System

- **Theming**: Light + dark via CSS custom properties on `:root` / `[data-theme='dark']`. No `dark:` Tailwind variants — theming is entirely token-level.
- **Palette**: Provisional (plan §4) — navy/amber civic-infrastructure tone. Re-derive when PHED supplies brand assets (G7).
- **Typography**: Public Sans (variable, self-hosted, SIL-licensed) with system-font fallback.
- **Accessibility**: WCAG 2.2 AA baseline — semantic landmarks, visible focus, 44px touch targets, contrast-checked tokens.

## Connecting Your Backend

This build is frontend-only. To connect to real services:

### Environment Variables

Copy `.env.example` and set the values:

```bash
cp .env.example .env
```

| Variable               | Purpose                                          | When needed       |
| ---------------------- | ------------------------------------------------ | ----------------- |
| `SITE_URL`             | Canonical site URL (e.g., `https://phed.com.ng`) | Production deploy |
| `TURNSTILE_SITE_KEY`   | Cloudflare Turnstile site key (public)           | Contact form      |
| `TURNSTILE_SECRET_KEY` | Cloudflare Turnstile secret key                  | Contact form      |
| `RESEND_API_KEY`       | Resend API key for outbound email                | Contact form      |
| `FORM_TO_EMAIL`        | Inbox that receives contact submissions          | Contact form      |
| `CMS_REPO`             | Git repo URL for CMS backend                     | Phase 6           |

### Contact form (built)

The contact form (`/contact`) posts to a Cloudflare Pages Function at
`functions/api/contact.ts`. On each submission it:

1. Validates the required fields server-side.
2. Verifies the Cloudflare Turnstile token (anti-spam — replaces the old site's
   dead reCAPTCHA).
3. Forwards the message by email via [Resend](https://resend.com) to
   `FORM_TO_EMAIL`.

**Demo mode:** with no keys set, the function skips Turnstile and email delivery
and returns success, so the form is demonstrable out of the box. Set the four
variables above (Turnstile + Resend) in the Cloudflare Pages dashboard to go
live. To hand off to PHED's own CRM (`api1uat.phed.com.ng`), replace the
`sendEmail` step in `functions/api/contact.ts` with a call to their endpoint —
the rest of the flow is unchanged (content gap G10).

The NSC application form (Phase 5) will follow the same pattern.

### CMS Setup (Phase 6)

The git-based CMS (Sveltia CMS or Decap CMS) at `/admin` lets non-developers edit news posts, job listings, and zone contact tables. Configuration is in `public/admin/config.yml` (created in Phase 6).

## Content Gaps

This build ships with honest placeholders for content that needs PHED input. See the full list in [`PHED_Redesign_Plan.md` §2](./PHED_Redesign_Plan.md) (gaps G1–G12). Sample content is always flagged with a visible amber "Sample content" chip — nothing placeholder ships silently.

## CI / Quality Gates

GitHub Actions runs on every push/PR to `main`:

1. **Lint** — ESLint with Astro + jsx-a11y plugins
2. **Type check** — `astro check` (strict TypeScript)
3. **Format** — Prettier consistency check
4. **Build** — full static build must succeed
5. **CSP** — inline-script sha256 hash must match `_headers`
6. **Lighthouse** — Performance ≥ 90, Accessibility ≥ 95 (hard gates)

Dependabot sends weekly PRs for dependency updates.

## License

Private — PHED internal project.
