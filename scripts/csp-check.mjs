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

import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { resolve } from 'node:path';

const DIST_HTML = resolve('dist', 'index.html');
const HEADERS_FILE = resolve('public', '_headers');

// Extra hosts allowed in script-src beyond 'self' and the inline-script hashes.
// Cloudflare Turnstile (contact/NSC form anti-spam) loads its widget script
// from challenges.cloudflare.com. Kept here so csp:update regenerates the
// script-src directive without dropping it. frame-src/connect-src for Turnstile
// live directly in public/_headers (this script only manages script-src).
const EXTRA_SCRIPT_SRC = ['https://challenges.cloudflare.com'];

// Extract inline <script> content from the built HTML.
function extractInlineScripts(html) {
  const re = /<script>([\s\S]*?)<\/script>/g;
  const scripts = [];
  let m;
  while ((m = re.exec(html)) !== null) {
    scripts.push(m[1]);
  }
  return scripts;
}

function sha256(content) {
  return createHash('sha256').update(content, 'utf8').digest('base64');
}

function run() {
  const update = process.argv.includes('--update');

  let html;
  try {
    html = readFileSync(DIST_HTML, 'utf8');
  } catch {
    console.error(`❌  Cannot read ${DIST_HTML} — run 'npm run build' first.`);
    process.exit(1);
  }

  const scripts = extractInlineScripts(html);
  if (scripts.length === 0) {
    console.log('ℹ️  No inline <script> found in built HTML — nothing to hash.');
    process.exit(0);
  }

  const hashes = scripts.map((s) => `'sha256-${sha256(s)}'`);
  console.log(`Found ${hashes.length} inline script(s):`);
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
