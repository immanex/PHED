# PHED Website Redesign — Agent Brief

## Context

PHED (Port Harcourt Electricity Distribution Plc) is a Nigerian electricity distribution utility serving Rivers, Bayelsa, Cross River, and Akwa Ibom states. Their current site (phed.com.ng) is a dated WordPress build with real structural and content problems. I'm redesigning it and need you to plan the build before any code gets written.

**Attached:** `PHED_Content_Audit.docx` — a full page-by-page content audit of the live site, captured directly from the source. It contains the exact copy, tables (feeder/zone contacts, tariff bands, meter types), form field structures, footer/nav content, and a running list of content-quality issues found on each page (in italics throughout).

**Treat the audit doc as ground truth for what currently exists.** Don't invent facts, numbers, staff names, or copy that isn't in it or explicitly marked as a placeholder to replace. Where the audit flags something as broken, inconsistent, duplicated, or placeholder content, that's a known defect to fix — not something to faithfully reproduce.

## Objective

Rebuild phed.com.ng as a modern, fast, trustworthy utility-company website: mobile-first, accessible, and easy for PHED staff to maintain going forward. This is a redesign, not a reskin — you have latitude to restructure the information architecture where the audit shows it's broken or confusing, as long as every legitimate function of the current site is preserved or improved.

## Priority fixes (from the content audit — don't ship these as-is)

- **Blog/Media section** is 100% unedited WordPress theme placeholder text ("hipster ipsum") — needs either real PHED content or to be left out of the initial build with a clear content gap noted.
- **Broken nav items**: "Customer Service" and "MAP Vendors" both 404 on the live site.
- **Duplicate/bad data**: Bayelsa Zone 2's feeder table is an exact copy-paste of a Rivers table; a "testing" row is left in the live Rivers feeder data.
- **Conflicting tariff info**: Service Information page cites 2008–2013 tariffs; FAQ on MYTO cites 2020 tariffs. Reconcile to current, correct figures (flag for PHED to confirm actual current numbers — don't guess).
- **Broken/malformed links**: several PDF document links use malformed URL-encoding; two contractor forms are hosted on a third-party domain (phedcrm.jboano.com) instead of PHED's own; the "Audited Statements" links on Our Company all point to the same placeholder file.
- **Broken contact form infrastructure**: reCAPTCHA points to a dead archive.org snapshot; the map widget injects a third-party tracking script; several unrelated spam links are injected into the contact form copy.
- **PII exposure**: individual staff members' full names and personal mobile numbers are published openly on all four zone pages with no access control — replace with role-based/department contact lines unless PHED explicitly wants this kept.
- **Stray artifacts**: an unrelated affiliate link embedded under the homepage "Employees" tile; several dead `#` anchor links ("Read More," "read more testimonials").

## Scope

**In scope (rebuild):** Home, About Us, Our Company, Leadership, Board of Directors, Contact, Privacy Policy, Service Information, FAQ, FAQ on MYTO, Safety, Customer Forms, the four Zone pages (Rivers/Bayelsa/Akwa Ibom/Cross River), Careers, Media/Blog (structure only if no content yet), NSC Customer Application form, Customer Service, MAP Vendors.

**Out of scope (link out, don't rebuild):** KYC portal, Customer Portal, Payment, WhistleBlower, Register for Meter (MAP), TID Token, Permit to Construct — these are separate subdomains/applications. Preserve outbound links to them.

## Design direction

- Professional utility/infrastructure tone — trustworthy, not flashy. Think reliability and civic infrastructure, not a startup landing page.
- Mobile-first: a large share of PHED's customers will hit this from a phone on a mobile connection — keep pages light.
- WCAG AA accessibility minimum (this is a utility company; outage/safety info must be usable by everyone).
- Real information hierarchy for the four states/zones — customers should be able to find their zone's contact info in one or two taps, not by scanning six near-identical tables.

## What I need from you before any implementation

Before writing code, produce your standard planning artifact covering:

1. **Proposed sitemap** — mapped old page → new page, with any consolidations/renames explained.
2. **Content gaps** — anything you need real input from PHED for (blog content, current tariff figures, job listings, photography) flagged explicitly, not filled with placeholder text.
3. **Tech stack recommendation** with rationale (framework, hosting/deploy target, CMS approach for pages like Careers/Blog that need non-dev editing).
4. **Design system starting point** — color palette, typography, and core component list (nav, footer, feeder/zone contact card, FAQ accordion, multi-step form).
5. **Phased build plan** — logical milestones, not one giant task.
6. **Open questions for me** — anything ambiguous in the audit or brief that you need a decision on before proceeding.

Wait for my go-ahead on the plan before starting implementation.

## Success criteria

- Every issue flagged in the content audit is either fixed or explicitly deferred with a reason.
- No lorem-ipsum, placeholder, or invented content ships without a visible TODO marker.
- Site is responsive, passes basic accessibility checks, and loads fast on mobile.
- Contact form and NSC application form are fully functional (or clearly wired to a working backend/service).
