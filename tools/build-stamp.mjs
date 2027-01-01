#!/usr/bin/env node
/* One build number, three places, no drift.

   The number lives in build.json. This script writes it into
   - <meta name="kader-build" content="N"> on every page shell,
   - the ?v=N query on the stylesheet and the script tag,
   - var BUILD = 'N' in assets/js/app.js,
   and --check fails (exit 1) when any of those disagree, so a stage
   cannot ship with a shell from one build and an asset URL from another.

   Run after bumping build.json:
     node tools/build-stamp.mjs
   Verify before shipping (CI does this too):
     node tools/build-stamp.mjs --check */

import { readFile, writeFile, readdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const LANGS = ['ar', 'en'];

export async function buildNumber(root = ROOT) {
  const raw = JSON.parse(await readFile(join(root, 'build.json'), 'utf8'));
  const n = Number(raw.build);
  if (!Number.isInteger(n) || n <= 0) throw new Error('build.json has no usable "build" number');
  return n;
}

/* every page shell: the root one, plus one per title per language */
async function shells(root = ROOT) {
  const out = [join(root, 'index.html')];
  for (const lang of LANGS) {
    const dir = join(root, lang, 'title');
    if (!existsSync(dir)) continue;
    for (const name of await readdir(dir)) {
      const p = join(dir, name, 'index.html');
      if (existsSync(p)) out.push(p);
    }
  }
  return out;
}

const META = /(<meta\b[^>]*\bname="kader-build"[^>]*\bcontent=")([^"]*)(")/;
const BUILD_CONST = /(var BUILD = ')([^']*)(';)/;
const ASSETS = ['css/main.css', 'js/app.js'];

const esc = (f) => f.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
function assetRe(file, capture) {
  const q = capture ? '(?:\\?v=([0-9]+))?' : '(?:\\?v=[0-9]*)?';
  return new RegExp('((?:href|src)="((?:\\.\\.\\/)*)assets\\/' + esc(file) + ')' + q + '"');
}
/* the ?v= number on one asset URL, or null when the tag has no query at all */
function assetQuery(html, file) {
  const m = html.match(assetRe(file, true));
  return m ? (m[3] || null) : null;
}
function setAssetQuery(html, file, v) {
  return html.replace(assetRe(file, false), (m, head) => head + '?v=' + v + '"');
}
function read1(text, re) {
  const m = text.match(re);
  return m ? m[2] : null;
}

export async function stamp(root = ROOT) {
  const n = await buildNumber(root);
  const v = String(n);
  const touched = [];
  for (const p of await shells(root)) {
    const before = await readFile(p, 'utf8');
    let html = before.replace(META, (m, a, _old, c) => a + v + c);
    for (const f of ASSETS) html = setAssetQuery(html, f, v);
    if (html !== before) { await writeFile(p, html, 'utf8'); touched.push(p); }
  }
  const appPath = join(root, 'assets/js/app.js');
  const app = await readFile(appPath, 'utf8');
  if (!BUILD_CONST.test(app)) throw new Error('assets/js/app.js has no "var BUILD = \'N\';" line to stamp');
  const nextApp = app.replace(BUILD_CONST, (m, a, _old, c) => a + v + c);
  if (nextApp !== app) { await writeFile(appPath, nextApp, 'utf8'); touched.push(appPath); }
  return { build: n, touched };
}

export async function check(root = ROOT) {
  const n = await buildNumber(root);
  const v = String(n);
  const problems = [];
  const lines = [];
  for (const p of await shells(root)) {
    const html = await readFile(p, 'utf8');
    const meta = read1(html, META);
    const css = assetQuery(html, 'css/main.css');
    const js = assetQuery(html, 'js/app.js');
    const rel = p.slice(root.length + 1);
    lines.push(`${rel}: meta=${meta === null ? 'MISSING' : meta} css=${css === null ? 'NO QUERY' : css} js=${js === null ? 'NO QUERY' : js}`);
    if (meta !== v) problems.push(`${rel}: meta build ${meta === null ? 'is missing' : meta} but build.json says ${v}`);
    if (css !== v) problems.push(`${rel}: stylesheet query ${css === null ? 'is missing' : css} but build.json says ${v}`);
    if (js !== v) problems.push(`${rel}: script query ${js === null ? 'is missing' : js} but build.json says ${v}`);
  }
  const app = await readFile(join(root, 'assets/js/app.js'), 'utf8');
  const constN = read1(app, BUILD_CONST);
  lines.push(`assets/js/app.js: BUILD=${constN === null ? 'MISSING' : constN}`);
  if (constN !== v) problems.push(`assets/js/app.js: BUILD ${constN === null ? 'is missing' : constN} but build.json says ${v}`);
  return { build: n, ok: problems.length === 0, problems, lines };
}

const invoked = process.argv[1] && resolve(process.argv[1]) === resolve(fileURLToPath(import.meta.url));
if (invoked) {
  if (process.argv.includes('--check')) {
    const r = await check();
    r.lines.forEach((l) => console.log(l));
    if (!r.ok) {
      r.problems.forEach((p) => console.error('FAIL ' + p));
      console.error(`build stamp mismatch: every page and asset URL must carry build ${r.build}`);
      process.exit(1);
    }
    console.log(`build stamp ok: ${r.build}`);
  } else {
    const r = await stamp();
    console.log(`stamped build ${r.build} into ${r.touched.length} file(s)`);
    r.touched.forEach((p) => console.log('  ' + p.slice(ROOT.length + 1)));
  }
}
