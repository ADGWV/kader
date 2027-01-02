#!/usr/bin/env node
/* One build number, three places, no drift.

   The number lives in build.json. This script writes it into
   - <meta name="kader-build" content="N"> on every page shell,
   - the ?v=N query on the stylesheet and the script tag,
   - var BUILD = 'N' in the app script,
   and --check fails (exit 1) when any of those disagree, so a stage
   cannot ship with a shell from one build and an asset URL from another.

   The app script is NOT assumed to be called app.js. The deployed file has
   been uploaded under a fresh name (app-24.js and up) because the GitHub
   editor refuses a paste above 262,145 bytes, so the name is read out of
   index.html and whatever the shell names is what gets stamped and checked.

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
/* the app script tag, whatever the file is called, with or without ?v= */
const SCRIPT_TAG = /(<script\b[^>]*\bsrc=")((?:\.\.\/)*)assets\/js\/([^"?#]+?)(?:\?v=([0-9]+))?(")/;
/* the stylesheet tag, whatever the file is called, with or without ?v= */
const CSS_TAG = /(<link\b[^>]*\bhref=")((?:\.\.\/)*)assets\/css\/([^"?#]+?)(?:\?v=([0-9]+))?(")/;

const esc = (f) => f.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
function cssTag(html) {
  const m = html.match(CSS_TAG);
  return m ? { name: m[3], query: m[4] || null, dots: m[2] || '' } : null;
}
function setCssQuery(html, v) {
  return html.replace(CSS_TAG, (m, head, dots, name) => head + dots + 'assets/css/' + name + '?v=' + v + '"');
}
/* the script this shell actually loads: its file name and its ?v= number */
function scriptTag(html) {
  const m = html.match(SCRIPT_TAG);
  return m ? { name: m[3], query: m[4] || null, dots: m[2] || '' } : null;
}
function setScriptQuery(html, v) {
  return html.replace(SCRIPT_TAG, (m, head, dots, name) => head + dots + 'assets/js/' + name + '?v=' + v + '"');
}
function read1(text, re) {
  const m = text.match(re);
  return m ? m[2] : null;
}
/* from build 38 the app is a graph of modules and BUILD lives in one of them.
   Find it by scanning the modules the entry can reach: exactly one may declare it. */
async function buildConstFile(root = ROOT) {
  const entry = await appFile(root);
  const files = [entry];
  for (const dir of ['core', 'data', 'ui', 'views']) {
    const d = join(root, 'assets/js', dir);
    if (!existsSync(d)) continue;
    for (const name of await readdir(d)) {
      if (name.endsWith('.js')) files.push(join(d, name));
    }
  }
  const hits = [];
  for (const f of files) {
    const text = await readFile(f, 'utf8');
    if (BUILD_CONST.test(text)) hits.push(f);
  }
  if (hits.length !== 1) {
    throw new Error(`exactly one module must declare "var BUILD = 'N';" - found ${hits.length}` +
      (hits.length ? ': ' + hits.map((h) => h.slice(root.length + 1)).join(', ') : ''));
  }
  return hits[0];
}

/* the app file is the one index.html names; that is the single source of truth */
async function appFile(root = ROOT) {
  const html = await readFile(join(root, 'index.html'), 'utf8');
  const tag = scriptTag(html);
  if (!tag) throw new Error('index.html has no assets/js script tag to follow');
  return join(root, 'assets/js', tag.name);
}

export async function stamp(root = ROOT) {
  const n = await buildNumber(root);
  const v = String(n);
  const touched = [];
  for (const p of await shells(root)) {
    const before = await readFile(p, 'utf8');
    let html = before.replace(META, (m, a, _old, c) => a + v + c);
    html = setCssQuery(html, v);
    html = setScriptQuery(html, v);
    if (html !== before) { await writeFile(p, html, 'utf8'); touched.push(p); }
  }
  const appPath = await buildConstFile(root);
  const app = await readFile(appPath, 'utf8');
  const nextApp = app.replace(BUILD_CONST, (m, a, _old, c) => a + v + c);
  if (nextApp !== app) { await writeFile(appPath, nextApp, 'utf8'); touched.push(appPath); }
  return { build: n, touched, app: appPath };
}

export async function check(root = ROOT) {
  const n = await buildNumber(root);
  const v = String(n);
  const problems = [];
  const lines = [];
  let firstName = null;
  for (const p of await shells(root)) {
    const html = await readFile(p, 'utf8');
    const meta = read1(html, META);
    const cssTagged = cssTag(html);
    const css = cssTagged ? cssTagged.query : null;
    const cssName = cssTagged ? cssTagged.name : 'MISSING';
    const tag = scriptTag(html);
    const js = tag ? tag.query : null;
    const name = tag ? tag.name : 'MISSING';
    const rel = p.slice(root.length + 1);
    lines.push(`${rel}: meta=${meta === null ? 'MISSING' : meta} css=${cssName}@${css === null ? 'NO QUERY' : css} js=${name}@${js === null ? 'NO QUERY' : js}`);
    if (!tag) problems.push(`${rel}: no assets/js script tag`);
    if (firstName === null && tag) firstName = tag.name;
    if (tag && firstName && tag.name !== firstName) {
      problems.push(`${rel}: loads ${tag.name} but index.html loads ${firstName}`);
    }
    if (meta !== v) problems.push(`${rel}: meta build ${meta === null ? 'is missing' : meta} but build.json says ${v}`);
    if (css !== v) problems.push(`${rel}: stylesheet query ${css === null ? 'is missing' : css} but build.json says ${v}`);
    if (js !== v) problems.push(`${rel}: script query ${js === null ? 'is missing' : js} but build.json says ${v}`);
    if (tag && !existsSync(join(root, 'assets/js', tag.name))) {
      problems.push(`${rel}: names assets/js/${tag.name}, which does not exist`);
    }
    if (!cssTagged) problems.push(`${rel}: no assets/css stylesheet tag`);
    if (cssTagged && !existsSync(join(root, 'assets/css', cssTagged.name))) {
      problems.push(`${rel}: names assets/css/${cssTagged.name}, which does not exist`);
    }
  }
  const appPath = await buildConstFile(root);
  const app = await readFile(appPath, 'utf8');
  const constN = read1(app, BUILD_CONST);
  const appRel = appPath.slice(root.length + 1);
  lines.push(`${appRel}: BUILD=${constN === null ? 'MISSING' : constN}`);
  if (constN !== v) problems.push(`${appRel}: BUILD ${constN === null ? 'is missing' : constN} but build.json says ${v}`);
  /* the file name is a variable, but the code that derives the site root from
     it must not be: a hard-coded app.js there breaks every link on the site */
  const entryText = await readFile(await appFile(root), 'utf8');
  if (/replace\(\/assets\\\/js\\\/app\\\.js/.test(entryText)) {
    problems.push(`${appRel}: BASE still derives the site root from a hard-coded "app.js" file name`);
  }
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
