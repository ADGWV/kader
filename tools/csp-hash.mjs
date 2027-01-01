#!/usr/bin/env node
/* The page allows its one inline boot script with a sha256 in the Content-Security-Policy
   meta tag. If that script changes and the hash does not, the browser blocks it: no
   theme, no language, no direction until first paint, and nothing in the page says why.
   This recomputes the hash from index.html and reports a mismatch.

   Run it:
     node tools/csp-hash.mjs          check index.html (exit 1 on a stale hash)
     node tools/csp-hash.mjs --fix    rewrite the hash in index.html

   tools/gen-title-pages.mjs imports bootHash() to hash the small KADER_BOOT script it
   injects into every title page. */

import { readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

export function sha256(text) {
  return createHash('sha256').update(text, 'utf8').digest('base64');
}

/* every <script> element in the document that has no src attribute */
export function inlineScripts(html) {
  const out = [];
  const re = /<script(?![^>]*\bsrc=)([^>]*)>([\s\S]*?)<\/script>/g;
  let m;
  while ((m = re.exec(html))) out.push(m[2]);
  return out;
}

export function cspOf(html) {
  const m = /<meta http-equiv="Content-Security-Policy" content="([^"]*)">/.exec(html);
  return m ? m[1] : '';
}

/* the hashes the page's CSP allows, in order */
export function allowedHashes(csp) {
  return (csp.match(/'sha256-[A-Za-z0-9+/=]+'/g) || []).map((s) => s.slice(1, -1));
}

/* what the page actually needs: one hash per inline script, minus the boot script
   that gen-title-pages.mjs adds per title (this file only sees the shell) */
export function bootHash(html) {
  const scripts = inlineScripts(html);
  const need = scripts.map((s) => 'sha256-' + sha256(s));
  const have = allowedHashes(cspOf(html));
  const missing = need.filter((h) => have.indexOf(h) < 0);
  return { ok: have.length > 0 && missing.length === 0, need, have, missing };
}

/* add a hash to the page's script-src, right after 'self' */
export function withHash(html, hash) {
  return html.replace(/(<meta http-equiv="Content-Security-Policy" content="[^"]*script-src 'self')/,
    `$1 '${hash}'`);
}

async function main() {
  const file = join(ROOT, 'index.html');
  const html = await readFile(file, 'utf8');
  const r = bootHash(html);
  if (r.ok) { console.log('csp-hash: index.html allows its inline scripts (' + r.need.join(', ') + ')'); return; }
  if (process.argv.includes('--fix')) {
    let out = html.replace(/<meta http-equiv="Content-Security-Policy" content="([^"]*)">/, (m, csp) => {
      const stripped = csp.replace(/'sha256-[A-Za-z0-9+/=]+'\s*/g, '');
      const withHashes = stripped.replace(/script-src 'self'/, "script-src 'self' " + r.need.map((h) => `'${h}'`).join(' '));
      return `<meta http-equiv="Content-Security-Policy" content="${withHashes}">`;
    });
    await writeFile(file, out, 'utf8');
    console.log('csp-hash: rewrote index.html with ' + r.need.join(', '));
    return;
  }
  console.error('csp-hash: the CSP does not allow every inline script in index.html');
  console.error('  needs: ' + r.need.join(', '));
  console.error('  has:   ' + r.have.join(', '));
  process.exit(1);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((e) => { console.error('csp-hash failed: ' + (e && e.message)); process.exit(2); });
}
