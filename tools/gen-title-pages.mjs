#!/usr/bin/env node
/* Build one real, static HTML document per title per language, so a shared link
   previews with that manga's name and banner instead of the generic site card.
   Crawlers (WhatsApp, Telegram, X, Facebook) never read past a # and never run JS,
   so the card has to exist in the served HTML.

   Run it after adding or editing a title:
     node tools/gen-title-pages.mjs
   Writes  ar/title/<id>/index.html and en/title/<id>/index.html next to index.html. */

import { readFile, writeFile, mkdir, readdir, rm } from 'node:fs/promises';
import { check as checkStamp } from './build-stamp.mjs';
import { sha256, withHash, bootHash } from './csp-hash.mjs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SITE = process.env.KADER_SITE_URL || 'https://adgwv.github.io/kader/';
const PROJECT = process.env.KADER_PROJECT || 'vanitas-manga';
const KEY = process.env.KADER_API_KEY || 'AIzaSyBsUgAqgBRuSdggBq706jXlJ_EM451B8hI';
const COLLECTION = `${SITE.replace(/\/$/, '')}/titles`;
const LANGS = ['ar', 'en'];
const OG_DEFAULT = SITE + 'assets/og.png';
const SITE_DESC = 'كادر: منصة مانجا عربية. KADER: an Arabic manga library.';

const esc = (s) => String(s == null ? '' : s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

function fieldVal(f) {
  if (!f) return null;
  if ('stringValue' in f) return f.stringValue;
  if ('integerValue' in f) return parseInt(f.integerValue, 10);
  if ('doubleValue' in f) return f.doubleValue;
  if ('booleanValue' in f) return f.booleanValue;
  if ('timestampValue' in f) return f.timestampValue;
  if ('arrayValue' in f) return ((f.arrayValue && f.arrayValue.values) || []).map(fieldVal);
  return null;
}

function mapTitle(doc) {
  const f = doc.fields || {}, o = {};
  for (const k in f) o[k] = fieldVal(f[k]);
  const id = String(doc.name || '').split('/').pop();
  const ar = o.nameAr || o.title || '';
  const en = o.nameEn || '';
  return {
    id,
    ar, en,
    descAr: o.desc || o.descAr || o.description || '',
    descEn: o.descEn || o.descriptionEn || '',
    cover: o.coverUrl || '',
    banner: o.coverWideUrl || o.bannerUrl || o.coverWide || o.banner || '',
    updated: o.updatedAt || ''
  };
}

async function fetchTitles() {
  const url = `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents/titles?pageSize=300&key=${encodeURIComponent(KEY)}`;
  const r = await fetch(url);
  if (!r.ok) throw new Error(`Firestore ${r.status}`);
  const j = await r.json();
  return (j.documents || []).map(mapTitle).filter((t) => t.ar || t.en);
}

function shareBlock(t, lang) {
  const name = lang === 'ar' ? (t.ar || t.en) : (t.en || t.ar);
  const other = lang === 'ar' ? t.en : t.ar;
  const title = other ? `${name} — ${other}` : name;
  let desc = (lang === 'ar' ? (t.descAr || t.descEn) : (t.descEn || t.descAr)) || '';
  if (desc.trim().length < 5) desc = SITE_DESC;
  const image = t.banner || t.cover || OG_DEFAULT;
  const sized = image === OG_DEFAULT ? ['<meta property="og:image:type" content="image/png">',
    '<meta property="og:image:width" content="1200">',
    '<meta property="og:image:height" content="630">'] : [];
  const url = `${SITE}${lang}/title/${encodeURIComponent(t.id)}/`;
  const alt = name;
  return [
    `<link rel="canonical" href="${esc(url)}">`,
    `<meta property="og:type" content="article">`,
    `<meta property="og:site_name" content="كادر — KADER">`,
    `<meta property="og:title" content="${esc(title)}">`,
    `<meta property="og:description" content="${esc(desc)}">`,
    `<meta property="og:url" content="${esc(url)}">`,
    `<meta property="og:locale" content="${lang === 'ar' ? 'ar_AR' : 'en_US'}">`,
    `<meta property="og:locale:alternate" content="${lang === 'ar' ? 'en_US' : 'ar_AR'}">`,
    `<meta property="og:image" content="${esc(image)}">`,
    `<meta property="og:image:secure_url" content="${esc(image)}">`,
    ...sized,
    `<meta property="og:image:alt" content="${esc(alt)}">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    `<meta name="twitter:title" content="${esc(title)}">`,
    `<meta name="twitter:description" content="${esc(desc)}">`,
    `<meta name="twitter:image" content="${esc(image)}">`,
    `<meta name="twitter:image:alt" content="${esc(alt)}">`
  ].join('\n');
}

function render(template, t, lang) {
  const name = lang === 'ar' ? (t.ar || t.en) : (t.en || t.ar);
  const other = lang === 'ar' ? t.en : t.ar;
  let desc = (lang === 'ar' ? (t.descAr || t.descEn) : (t.descEn || t.descAr)) || '';
  if (desc.trim().length < 5) desc = SITE_DESC;
  const depth = '../../../';
  let html = template;

  html = html.replace(/<html lang="[^"]*" dir="[^"]*"/,
    `<html lang="${lang}" dir="${lang === 'ar' ? 'rtl' : 'ltr'}"`);
  html = html.replace(/<title>[^<]*<\/title>/,
    `<title>${esc(other ? `${name} — ${other}` : name)}</title>`);
  html = html.replace(/<meta name="description" content="[^"]*">/,
    `<meta name="description" content="${esc(desc)}">`);
  html = html.replace(/<!--share-->[\s\S]*?<!--\/share-->/, `<!--share-->\n${shareBlock(t, lang)}\n<!--/share-->`);
  /* assets sit three levels up from <lang>/title/<id>/ */
  html = html.replace(/(href|src)="assets\//g, `$1="${depth}assets/`);
  /* the shell allows its own inline boot script by sha256; the small KADER_BOOT
     line added here is a second inline script, so its hash goes into the same
     policy or the browser blocks it and the page loses its language and theme */
  const boot = `window.KADER_BOOT={lang:'${lang}',id:${JSON.stringify(t.id)}};`;
  html = html.replace('<script>\n/* set language + theme before first paint so nothing flashes */',
    `<script>${boot}</script>\n<script>\n/* set language + theme before first paint so nothing flashes */`);
  html = withHash(html, 'sha256-' + sha256(boot));
  return html;
}

const template = await readFile(join(ROOT, 'index.html'), 'utf8');
if (!template.includes('<!--share-->')) throw new Error('index.html is missing the <!--share--> markers');
/* a title page copies the shell's CSP, so a stale hash there would break every
   one of them: refuse before writing anything */
const csp = bootHash(template);
if (!csp.ok) throw new Error('index.html CSP does not allow its inline boot script; run node tools/csp-hash.mjs --fix');
const titles = await fetchTitles();
let written = 0;
for (const t of titles) {
  for (const lang of LANGS) {
    const dir = join(ROOT, lang, 'title', t.id);
    await mkdir(dir, { recursive: true });
    await writeFile(join(dir, 'index.html'), render(template, t, lang), 'utf8');
    written++;
  }
}
/* a deleted title must not keep a page: prune every <lang>/title/<id>/ whose id
   is no longer in the collection, or a shared link keeps previewing a manga that
   is gone. */
const live = new Set(titles.map((t) => String(t.id)));
let pruned = 0;
for (const lang of LANGS) {
  const dir = join(ROOT, lang, 'title');
  let names = [];
  try { names = await readdir(dir); } catch (e) { continue; }
  for (const name of names) {
    if (live.has(name)) continue;
    await rm(join(dir, name), { recursive: true, force: true });
    pruned++;
  }
}
/* the pages are copied from index.html, so a stale shell would copy a stale
   build number into every one of them: refuse instead */
const stamp = await checkStamp(ROOT);
if (!stamp.ok) {
  stamp.problems.forEach((p) => console.error('FAIL ' + p));
  throw new Error('build stamp mismatch after generating title pages: run node tools/build-stamp.mjs');
}
console.log(`wrote ${written} page(s) for ${titles.length} title(s) into ${ROOT}/{ar,en}/title/<id>/index.html` +
  (pruned ? `, pruned ${pruned} stale page(s)` : ''));
