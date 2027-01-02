#!/usr/bin/env node
/* check-module.mjs - the gate every build passes before it is called green.

   Why this exists: build 37 shipped a file a browser refused to parse
   ("Identifier 'fsCreate' has already been declared"). A classic script tolerates
   two top-level declarations of one name - the last wins - so the file ran for
   months. A module's top-level scope is lexical, so the duplicate became a syntax
   error and the whole site went blank. The harness at the time never parsed the
   artifact; it swapped one expression and ran the rest in a vm, so a file that
   cannot load still passed every assertion.

   From build 38 the app is a graph of modules, so the gate walks the graph from
   the entry:
     1. every import specifier resolves to a file that exists
     2. every file in the graph parses as a real ES module (node --check on .mjs)
     3. the graph boots in a browser context (jsdom, the real shell, stubbed
        network) and reaches first paint with no error

   Usage:
     node tools/check-module.mjs [assets/js/app-<N>.js] [--shell index.html]
   Exit codes: 0 pass, 1 fail, 2 bad usage.
   jsdom is a dev dependency: when it is missing the parse steps still run and the
   boot step is reported as SKIP, never as a pass. */
import { readFileSync, writeFileSync, mkdtempSync, mkdirSync, rmSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import os from 'node:os';
import path from 'node:path';

const repo = process.cwd();
const args = process.argv.slice(2);
let target = '';
let shellArg = 'index.html';
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--shell') shellArg = args[++i];
  else if (!target) target = args[i];
}
if (!target) {
  console.error('usage: node tools/check-module.mjs assets/js/app-<N>.js [--shell index.html]');
  process.exit(2);
}
const entryAbs = path.resolve(repo, target);
const shellAbs = path.resolve(repo, shellArg);
if (!existsSync(entryAbs)) { console.error('FAIL missing script ' + target); process.exit(1); }

const entrySrc = readFileSync(entryAbs, 'utf8');
let failed = 0;
const say = (good, name, extra) => {
  console.log((good ? 'ok   ' : 'FAIL ') + name + (extra ? ' :: ' + extra : ''));
  if (!good) failed++;
};

/* ---------- 1. the graph ---------- */
const IMPORT_RE = /^\s*import\s+(?:[^'"]*?\s+from\s+)?['"]([^'"]+)['"]/gm;
const order = [];
const seen = new Set();
const bad = [];
function walk(abs) {
  if (seen.has(abs)) return;
  seen.add(abs);
  let text;
  try { text = readFileSync(abs, 'utf8'); } catch (e) { bad.push(abs + ' unreadable'); return; }
  let m;
  IMPORT_RE.lastIndex = 0;
  while ((m = IMPORT_RE.exec(text))) {
    const spec = m[1];
    if (!spec.startsWith('.')) { bad.push(abs + ' imports ' + spec + ' (not a relative path)'); continue; }
    const to = path.resolve(path.dirname(abs), spec);
    if (!existsSync(to)) { bad.push(path.relative(repo, abs) + ' imports ' + spec + ' - no such file'); continue; }
    walk(to);
  }
  order.push(abs);            /* dependencies first */
}
walk(entryAbs);
say(bad.length === 0, 'every import in the graph resolves to a file', bad.slice(0, 4).join(' | '));
say(order.length > 1, 'the entry is a graph, not a single file', order.length + ' modules');

/* the build number lives in exactly one place in the graph */
let build = '', buildIn = [], buildCount = 0;
for (const abs of order) {
  const m = readFileSync(abs, 'utf8').match(/^(?:export\s+)?var BUILD = '([^']*)';/m);
  if (m) { buildCount++; build = m[1]; buildIn.push(path.relative(repo, abs)); }
}
say(buildCount === 1, 'the graph declares BUILD exactly once', buildCount + ' place(s): ' + buildIn.join(', '));

/* ---------- 2. every file parses as an ES module ---------- */
const tmp = mkdtempSync(path.join(os.tmpdir(), 'kader-gate-'));
const base = path.dirname(entryAbs);
const toTmp = (abs) => path.join(tmp, path.relative(base, abs)).replace(/\.js$/, '.mjs');
let parseErr = '';
for (const abs of order) {
  const out = toTmp(abs);
  mkdirSync(path.dirname(out), { recursive: true });
  const text = readFileSync(abs, 'utf8').replace(IMPORT_RE, (all, spec) =>
    all.replace(spec, spec.replace(/\.js$/, '.mjs')));
  writeFileSync(out, text);
  try {
    execFileSync(process.execPath, ['--check', out], { stdio: 'pipe' });
  } catch (e) {
    if (!parseErr) parseErr = path.relative(repo, abs) + ' :: ' +
      String((e.stderr && e.stderr.toString()) || e.message || '').trim().split('\n').slice(0, 4).join(' | ');
  }
}
say(!parseErr, 'every module parses as an ES module (node --check on .mjs copies)',
  parseErr || order.length + ' files');
if (parseErr) {
  try { rmSync(tmp, { recursive: true, force: true }); } catch (e) {}
  console.log('\nGATE FAILED: a module cannot be parsed. A browser would load nothing.');
  process.exit(1);
}

/* ---------- 3. boot the graph in a browser context ---------- */
async function loadJsdom() {
  const tries = [
    'jsdom',
    pathToFileURL(path.join(repo, 'node_modules/jsdom/lib/api.js')).href,
    pathToFileURL('/workspace/node_modules/jsdom/lib/api.js').href
  ];
  for (const t of tries) {
    try { return await import(t); } catch (e) {}
  }
  return null;
}

const jsdomMod = await loadJsdom();
if (!jsdomMod) {
  console.log('SKIP boot step: jsdom is not installed (npm i jsdom to enable it)');
  try { rmSync(tmp, { recursive: true, force: true }); } catch (e) {}
  console.log('\nGATE PASSED (parse only) for ' + target + ' build ' + build);
  process.exit(0);
}

const { JSDOM } = jsdomMod;
const html = readFileSync(shellAbs, 'utf8');
const dom = new JSDOM(html, { url: 'https://adgwv.github.io/kader/', pretendToBeVisual: true });
const win = dom.window;

const calls = [];
win.fetch = async (u) => {
  calls.push(String(u));
  return { ok: true, status: 200, json: async () => ({ documents: [] }), text: async () => '' };
};
const errs = [];
win.addEventListener('error', (e) => errs.push(String((e && (e.message || e.error)) || 'error')));
win.addEventListener('unhandledrejection', (e) => {
  const r = e && e.reason;
  errs.push('unhandledrejection: ' + String((r && r.message) || r || 'rejected'));
});
if (!win.matchMedia) {
  win.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
}
win.scrollTo = () => {};
win.requestAnimationFrame = win.requestAnimationFrame || ((fn) => setTimeout(fn, 0));

/* the module expects a browser global scope, not node's. Some of these exist on
   node's globalThis as getter-only (navigator), so define the property. */
const put = (k, v) => {
  try { Object.defineProperty(globalThis, k, { value: v, configurable: true, writable: true }); } catch (e) {}
};
put('window', win);
for (const k of Object.getOwnPropertyNames(win)) {
  if (k in globalThis) continue;
  put(k, win[k]);
}
put('document', win.document);
put('navigator', win.navigator);
put('location', win.location);
put('localStorage', win.localStorage);
put('sessionStorage', win.sessionStorage);
put('fetch', win.fetch);
put('matchMedia', win.matchMedia);
put('requestAnimationFrame', win.requestAnimationFrame);
put('getComputedStyle', win.getComputedStyle.bind(win));

let importErr = '';
try {
  await import(pathToFileURL(toTmp(entryAbs)).href);
} catch (e) {
  importErr = String((e && e.stack) || e);
}
say(!importErr, 'the graph evaluates without throwing', importErr ? importErr.split('\n').slice(0, 5).join(' | ') : '');

await new Promise((r) => setTimeout(r, 400));

const doc = win.document;
const meta = doc.querySelector('meta[name="kader-build"]');
const metaBuild = meta ? String(meta.getAttribute('content') || '') : '';
say(metaBuild === build, 'shell meta build matches the script BUILD (' + build + ')',
  metaBuild ? 'meta ' + metaBuild + ' / script ' + build : 'no meta kader-build in ' + shellArg);

const main = doc.getElementById('main');
const painted = main ? String(main.innerHTML || '').length : 0;
say(painted > 200, 'the app painted into #main', painted + ' chars');
say(!(painted && /class="kick">BOOT</.test(String(main.innerHTML))),
  'the boot chain finished without falling back to the BOOT error card', '');

const theme = doc.documentElement.getAttribute('data-theme');
say(theme === 'light' || theme === 'dark', 'theme applied to <html>', String(theme));
const lang = doc.documentElement.getAttribute('lang');
say(lang === 'ar' || lang === 'en', 'language applied to <html>', String(lang));
say(calls.length > 0, 'the data load reached the network stub', calls.length + ' request(s)');
say(errs.length === 0, 'no window error or unhandled rejection during boot', errs.slice(0, 3).join(' | '));

try { rmSync(tmp, { recursive: true, force: true }); } catch (e) {}
try { win.close(); } catch (e) {}

if (failed) {
  console.log('\nGATE FAILED: ' + failed + ' check(s) above. Do not publish this build.');
  process.exit(1);
}
console.log('\nGATE PASSED for ' + target + ' (build ' + build + '): the graph parses and boots to first paint.');
process.exit(0);
