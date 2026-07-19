#!/usr/bin/env node
/**
 * csp-check.mjs — Compute the sha256 hash of the inline theme-init script in
 * the built HTML, and verify (or update) the Content-Security-Policy in
 * public/_headers.
 *
 * Usage:
 *   npm run csp:check          # verify hash matches _headers (CI gate)
 *   npm run csp:update         # compute + write hash into _headers
 *
 * Requires: a successful `npm run build` first (reads dist/index.html).
 */

import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { resolve, join } from 'node:path';

const DIST_DIR = resolve('dist');
const HEADERS_FILE = resolve('public', '_headers');

// Recursively collect every built .html file. The CSP applies site-wide, so a
// hash used on any page must be present in _headers — not just index.html
// (e.g. the contact page carries a form script the home page doesn't).
function findHtmlFiles(dir) {
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...findHtmlFiles(full));
    else if (entry.name.endsWith('.html')) out.push(full);
  }
  return out;
}

// Extra hosts allowed in script-src beyond 'self' and the inline-script hashes.
// Cloudflare Turnstile (contact/NSC form anti-spam) loads its widget script
// from challenges.cloudflare.com. Kept here so csp:update regenerates the
// script-src directive without dropping it. frame-src/connect-src for Turnstile
// live directly in public/_headers (this script only manages script-src).
const EXTRA_SCRIPT_SRC = ['https://challenges.cloudflare.com'];

// Extract inline <script> content from the built HTML. This must match *every*
// inline script the browser will execute under the CSP — both the bare
// `is:inline` theme script AND the `<script type="module">` blocks Astro emits
// when it inlines a small hoisted script (theme toggle, mobile nav, notice
// dismissal, hero slideshow). Any <script> WITHOUT a `src` is inline; external
// files (src=…) are covered by `script-src 'self'` and must be skipped, so we
// use a negative lookahead on `src=`.
function extractInlineScripts(html) {
  const re = /<script(?![^>]*\ssrc=)[^>]*>([\s\S]*?)<\/script>/g;
  const scripts = [];
  let m;
  while ((m = re.exec(html)) !== null) {
    const body = m[1];
    if (body.trim() !== '') scripts.push(body);
  }
  return scripts;
}

function sha256(content) {
  return createHash('sha256').update(content, 'utf8').digest('base64');
}

function run() {
  const update = process.argv.includes('--update');

  let htmlFiles;
  try {
    htmlFiles = findHtmlFiles(DIST_DIR);
  } catch {
    console.error(`❌  Cannot read ${DIST_DIR} — run 'npm run build' first.`);
    process.exit(1);
  }
  if (htmlFiles.length === 0) {
    console.error(`❌  No .html files under ${DIST_DIR} — run 'npm run build' first.`);
    process.exit(1);
  }

  // Collect the distinct set of inline scripts across every page.
  const uniqueScripts = new Set();
  for (const file of htmlFiles) {
    for (const s of extractInlineScripts(readFileSync(file, 'utf8'))) {
      uniqueScripts.add(s);
    }
  }
  if (uniqueScripts.size === 0) {
    console.log('ℹ️  No inline <script> found in built HTML — nothing to hash.');
    process.exit(0);
  }

  const hashes = [...uniqueScripts].map((s) => `'sha256-${sha256(s)}'`).sort();
  console.log(
    `Scanned ${htmlFiles.length} page(s); found ${hashes.length} distinct inline script(s):`,
  );
  hashes.forEach((h) => console.log(`  ${h}`));

  let headers;
  try {
    headers = readFileSync(HEADERS_FILE, 'utf8');
  } catch {
    console.error(`❌  Cannot read ${HEADERS_FILE}.`);
    process.exit(1);
  }

  // Build the expected script-src directive value.
  const extra = EXTRA_SCRIPT_SRC.length ? ` ${EXTRA_SCRIPT_SRC.join(' ')}` : '';
  const scriptSrc = `script-src 'self' ${hashes.join(' ')}${extra}`;

  if (update) {
    // Replace the script-src portion of the CSP line.
    const updated = headers.replace(/script-src\s+'self'[^;]*/, scriptSrc);
    writeFileSync(HEADERS_FILE, updated, 'utf8');
    console.log(`✅  Updated ${HEADERS_FILE} with: ${scriptSrc}`);
  } else {
    // Verify the existing CSP contains all hashes and the extra script hosts.
    const missing = [...hashes, ...EXTRA_SCRIPT_SRC].filter((h) => !headers.includes(h));
    if (missing.length > 0) {
      console.error(`❌  CSP in ${HEADERS_FILE} is missing entr(ies):`);
      missing.forEach((h) => console.error(`  ${h}`));
      console.error("Run 'npm run csp:update' to fix.");
      process.exit(1);
    }
    console.log('✅  CSP hashes in _headers match the built inline scripts.');
  }
}

run();
