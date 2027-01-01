#!/usr/bin/env node
/* Daily snapshot of the public Firestore data.

   Runs from GitHub Actions with no credentials: it reads the same public
   REST endpoints the site reads with the project's web API key.
     - titles                (allow read: if true)
     - titles/<id>/chapters  (allow read: if true)
     - titles/<id>/comments  (allow read: if true)
     - slugs                 (allow read: if true)
     - design_overrides      (allow read: if true)

   Deliberately NOT included, because they need a signed-in member and this
   job has no credential of its own: users, usernames, notifications,
   followers, following, friendRequests, bug_reports. Inventing a service
   account for those is not this job's call.

   Writes backups/<YYYY-MM-DD>.json, keeps the newest KEEP files, and is
   meant to be committed to the `backup` branch only — never main. */

import { readFile, writeFile, mkdir, readdir, unlink } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const PROJECT = process.env.KADER_PROJECT || 'vanitas-manga';
const KEY = process.env.KADER_API_KEY || 'AIzaSyBsUgAqgBRuSdggBq706jXlJ_EM451B8hI';
const KEEP = Number(process.env.KADER_BACKUP_KEEP || 30);
/* the snapshots are written somewhere other than this checkout: the workflow
   runs this script from the main checkout and commits into the backup branch's
   own working tree, so the two never mix. --out wins over the env var. */
const argOut = (() => {
  const i = process.argv.indexOf('--out');
  return i > -1 ? process.argv[i + 1] : '';
})();
const OUT_DIR = argOut || process.env.KADER_BACKUP_DIR || join(ROOT, 'backups');
const API = `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents`;

async function listAll(path) {
  const out = [];
  let token = '';
  for (let page = 0; page < 50; page++) {
    const url = `${API}/${path}?pageSize=300&key=${encodeURIComponent(KEY)}` + (token ? `&pageToken=${encodeURIComponent(token)}` : '');
    const r = await fetch(url);
    if (r.status === 404) return out;
    if (!r.ok) throw new Error(`${path}: HTTP ${r.status} ${(await r.text()).slice(0, 160)}`);
    const j = await r.json();
    (j.documents || []).forEach((d) => out.push(d));
    token = j.nextPageToken || '';
    if (!token) break;
  }
  return out;
}

function idOf(doc) {
  return String(doc.name || '').split('/').pop();
}

async function snapshot() {
  const data = { takenAt: new Date().toISOString(), project: PROJECT, collections: {} };
  const titles = await listAll('titles');
  data.collections.titles = titles;
  data.collections.chapters = {};
  data.collections.comments = {};
  for (const t of titles) {
    const id = idOf(t);
    data.collections.chapters[id] = await listAll(`titles/${encodeURIComponent(id)}/chapters`);
    data.collections.comments[id] = await listAll(`titles/${encodeURIComponent(id)}/comments`);
  }
  data.collections.slugs = await listAll('slugs');
  data.collections.design_overrides = await listAll('design_overrides');
  data.counts = {
    titles: data.collections.titles.length,
    chapters: Object.values(data.collections.chapters).reduce((n, a) => n + a.length, 0),
    comments: Object.values(data.collections.comments).reduce((n, a) => n + a.length, 0),
    slugs: data.collections.slugs.length,
    design_overrides: data.collections.design_overrides.length
  };
  data.skipped = ['users', 'usernames', 'notifications', 'followers', 'following', 'friendRequests', 'bug_reports'];
  return data;
}

async function main() {
  const dir = OUT_DIR;
  await mkdir(dir, { recursive: true });
  const data = await snapshot();
  const day = new Date().toISOString().slice(0, 10);
  const file = join(dir, `${day}.json`);
  await writeFile(file, JSON.stringify(data, null, 1) + '\n', 'utf8');
  console.log(`wrote ${file} — ${JSON.stringify(data.counts)}`);

  /* keep the newest KEEP snapshots, delete the rest */
  const files = (await readdir(dir)).filter((f) => /^\d{4}-\d{2}-\d{2}\.json$/.test(f)).sort();
  const extra = files.slice(0, Math.max(0, files.length - KEEP));
  for (const f of extra) {
    await unlink(join(dir, f));
    console.log('pruned ' + join(dir, f));
  }
  console.log(`${files.length - extra.length} snapshot(s) kept (limit ${KEEP})`);
}

main().catch((e) => { console.error('backup failed: ' + (e && e.message)); process.exit(1); });
