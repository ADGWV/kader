#!/usr/bin/env node
/* Rules tests for firestore.rules, against the real Firestore emulator.

   The point is to prove the rules, not the UI: every case below is a write or a
   read that the rules must refuse (or must allow), made as a real signed-in
   identity. A case that passes here is a claim the site can rely on.

   Run it:
     cd tools/rules-tests && npm install
     node run.mjs --jar /path/to/firestore-emulator.jar
   or, with an emulator already up:
     FIRESTORE_EMULATOR_HOST=127.0.0.1:8899 node run.mjs

   Exit code 0 only when every case passes. */

import { readFile } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  initializeTestEnvironment, assertSucceeds, assertFails
} from '@firebase/rules-unit-testing';
import {
  doc, getDoc, setDoc, updateDoc, deleteField, Timestamp
} from 'firebase/firestore';

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = resolve(HERE, '../..');
const RULES = join(REPO, 'firestore.rules');
const PROJECT = 'demo-kader';

const argJar = (() => {
  const i = process.argv.indexOf('--jar');
  return i > -1 ? process.argv[i + 1] : process.env.KADER_EMU_JAR || '';
})();
const PORT = Number(process.env.KADER_EMU_PORT || 8899);

let emu = null;
async function startEmulator() {
  if (process.env.FIRESTORE_EMULATOR_HOST) return;
  if (!argJar) {
    console.error('no emulator: pass --jar <firestore-emulator.jar> or set FIRESTORE_EMULATOR_HOST');
    process.exit(2);
  }
  emu = spawn('java', ['-jar', argJar, `--port=${PORT}`], { stdio: ['ignore', 'pipe', 'pipe'] });
  const ready = new Promise((res, rej) => {
    const t = setTimeout(() => rej(new Error('emulator did not start')), 60000);
    emu.stdout.on('data', (b) => {
      if (String(b).includes('Dev App Server is now running')) { clearTimeout(t); res(); }
    });
    emu.stderr.on('data', (b) => process.stderr.write(b));
  });
  await ready;
  process.env.FIRESTORE_EMULATOR_HOST = `127.0.0.1:${PORT}`;
}

/* load the rules into the emulator the way the console does, so a broken file
   fails here before any case runs */
async function pushRules() {
  const content = await readFile(RULES, 'utf8');
  const r = await fetch(`http://127.0.0.1:${PORT}/emulator/v1/projects/${PROJECT}:securityRules`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ rules: { files: [{ name: 'firestore.rules', content }] } })
  });
  if (!r.ok) throw new Error('rules do not compile: ' + (await r.text()).slice(0, 400));
}

const results = [];
async function check(name, fn) {
  try { await fn(); results.push(['PASS', name]); }
  catch (e) { results.push(['FAIL', name + ' :: ' + String(e && e.message).slice(0, 160)]); }
}
/* a behaviour the rules still allow, recorded here so a later build can see it
   change. It is not a pass and not a failure: the note says why it is open. */
async function known(name, note, fn) {
  try { await fn(); results.push(['KNOWN', name + ' :: ' + note]); }
  catch (e) { results.push(['FAIL', name + ' (expected the current permissive behaviour) :: ' + String(e && e.message).slice(0, 120)]); }
}

const ADMIN_UID = 'bvcUlBbNDKbNQ7QGC72LGoqAxpy2';
const ADMIN_EMAIL = 'remysan102030@gmail.com';
const U = { ali: 'uid-ali', sara: 'uid-sara', banned: 'uid-banned', publisher: 'uid-pub' };

function ctx(env) {
  return {
    out: env.unauthenticatedContext().firestore(),
    ali: env.authenticatedContext(U.ali, { email: 'ali@example.com' }).firestore(),
    sara: env.authenticatedContext(U.sara, { email: 'sara@example.com' }).firestore(),
    banned: env.authenticatedContext(U.banned, { email: 'banned@example.com' }).firestore(),
    pub: env.authenticatedContext(U.publisher, { email: 'pub@example.com' }).firestore(),
    admin: env.authenticatedContext(ADMIN_UID, { email: ADMIN_EMAIL }).firestore()
  };
}

const userDoc = (extra = {}) => ({
  uid: U.ali, name: 'Ali', role: 'user', createdAt: '2026-01-01T00:00:00Z',
  lists: [], progress: {}, photoUrl: '', ...extra
});

async function main() {
  await startEmulator();
  await pushRules();
  const env = await initializeTestEnvironment({
    projectId: PROJECT,
    firestore: { host: '127.0.0.1', port: PORT, rules: await readFile(RULES, 'utf8') }
  });

  /* seed with the admin identity, then close the seed context */
  await env.withSecurityRulesDisabled(async (c) => {
    const db = c.firestore();
    await setDoc(doc(db, 'users', U.ali), userDoc({ handle: 'ali_1', followersCount: 0, followingCount: 0 }));
    await setDoc(doc(db, 'users', U.sara), userDoc({ uid: U.sara, name: 'Sara', handle: 'sara_1' }));
    await setDoc(doc(db, 'users', U.banned), userDoc({ uid: U.banned, name: 'Banned', banned: true }));
    await setDoc(doc(db, 'users', U.publisher), userDoc({ uid: U.publisher, name: 'Pub', role: 'publisher' }));
    await setDoc(doc(db, 'users', U.ali, 'private', 'account'), { email: 'ali@example.com' });
    await setDoc(doc(db, 'users', U.sara, 'private', 'account'), { email: 'sara@example.com' });
    await setDoc(doc(db, 'titles', 'T1'), { nameAr: 'همس', likedBy: [], likesCount: 0, chaptersCount: 1 });
    await setDoc(doc(db, 'usernames', 'ali_1'), { uid: U.ali, handle: 'ali_1' });
    await setDoc(doc(db, 'slugs', 'همس'), { titleId: 'T1', slug: 'همس' });
  });

  const c = ctx(env);

  /* ---- the email is private ---- */
  await check('signed-out visitor cannot read a member document', () =>
    assertFails(getDoc(doc(c.out, 'users', U.ali))));
  await check('a member reads another member public document', () =>
    assertSucceeds(getDoc(doc(c.ali, 'users', U.sara))));
  await check('a member cannot read another member private account (email)', () =>
    assertFails(getDoc(doc(c.ali, 'users', U.sara, 'private', 'account'))));
  await check('a member reads their own private account', () =>
    assertSucceeds(getDoc(doc(c.ali, 'users', U.ali, 'private', 'account'))));
  await check('the admin identity reads any private account', () =>
    assertSucceeds(getDoc(doc(c.admin, 'users', U.sara, 'private', 'account'))));
  await check('a member cannot put an email back on their public document', () =>
    assertFails(updateDoc(doc(c.ali, 'users', U.ali), { email: 'ali@example.com' })));
  await check('a member cannot create a document carrying an email', () =>
    assertFails(setDoc(doc(c.ali, 'users', 'uid-new'), {
      uid: 'uid-new', name: 'New', role: 'user', createdAt: '2026-01-01T00:00:00Z',
      lists: [], progress: {}, photoUrl: '', email: 'new@example.com'
    })));

  /* ---- roles, bans and counters ---- */
  await check('a member cannot change another member role', () =>
    assertFails(updateDoc(doc(c.ali, 'users', U.sara), { role: 'admin' })));
  await check('a member cannot ban another member', () =>
    assertFails(updateDoc(doc(c.ali, 'users', U.sara), { banned: true })));
  await check('a member cannot raise their own role', () =>
    assertFails(updateDoc(doc(c.ali, 'users', U.ali), { role: 'admin' })));
  await check('a member cannot set another member follower counter', () =>
    assertFails(updateDoc(doc(c.ali, 'users', U.sara), { followersCount: 99 })));
  await check('a follower may move another member counter by exactly one', () =>
    assertSucceeds(updateDoc(doc(c.ali, 'users', U.sara), { followersCount: 1 })));
  // the ban note the site shows a blocked member promises exactly this: no
  // comments, no likes, no follows. Writing their own profile document is still
  // allowed, because the page syncs that document on every sign-in.
  await check('a banned member cannot like a title', () =>
    assertFails(updateDoc(doc(c.banned, 'titles', 'T1'), { likedBy: [U.banned], likesCount: 1 })));
  await check('a banned member cannot follow another member', () =>
    assertFails(setDoc(doc(c.banned, 'users', U.sara, 'followers', U.banned), { uid: U.banned })));
  await check('a banned member still syncs their own document (the page writes it on sign-in)', () =>
    assertSucceeds(updateDoc(doc(c.banned, 'users', U.banned), { name: 'Banned' })));
  await check('the admin identity can set a role', () =>
    assertSucceeds(updateDoc(doc(c.admin, 'users', U.sara), { role: 'mod' })));
  await check('the admin identity can ban a member', () =>
    assertSucceeds(updateDoc(doc(c.admin, 'users', U.sara), { banned: true })));

  /* ---- likes on a title ---- */
  // open by decision: like counters are a later build (the owner asked for them
  // to wait). Until then the rule checks which fields move, not the arithmetic,
  // so a member can send a count that does not match their own like.
  await known('a member can still send a likes count that does not match their like',
    'like-counter arithmetic is deferred to a later build',
    () => assertSucceeds(updateDoc(doc(c.ali, 'titles', 'T1'), { likedBy: [U.ali], likesCount: 55 })));
  await check('a member can add their own like', () =>
    assertSucceeds(updateDoc(doc(c.ali, 'titles', 'T1'), { likedBy: [U.ali], likesCount: 1 })));
  await check('a member cannot change any other title field through the like path', () =>
    assertFails(updateDoc(doc(c.ali, 'titles', 'T1'), { likedBy: [U.ali], likesCount: 2, nameAr: 'x' })));

  /* ---- the handle allowance ---- */
  const month = (() => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); })();
  // periodEnd must be a Firestore timestamp, not an ISO string: the client SDK
  // only converts Date objects, and the rule checks `is timestamp`.
  const end = Timestamp.fromDate(new Date(new Date().getFullYear(), new Date().getMonth() + 1, 1));
  await check('a member can change their handle once, counted', () =>
    assertSucceeds(updateDoc(doc(c.ali, 'users', U.ali), {
      handle: 'ali_2', handleChanges: { period: month, count: 1, periodEnd: end }
    })));
  await check('a member cannot jump the counter by two', () =>
    assertFails(updateDoc(doc(c.ali, 'users', U.ali), {
      handle: 'ali_3', handleChanges: { period: month, count: 3, periodEnd: end }
    })));
  await check('a member cannot change the handle without touching the counter', () =>
    assertFails(updateDoc(doc(c.ali, 'users', U.ali), { handle: 'ali_4' })));
  await check('the admin identity can reset a member counter', () =>
    assertSucceeds(updateDoc(doc(c.admin, 'users', U.sara), {
      handleChanges: { period: '', count: 0, periodEnd: '1970-01-01T00:00:00Z' }
    })));

  /* ---- public reading ---- */
  await check('a signed-out visitor reads a title', () => assertSucceeds(getDoc(doc(c.out, 'titles', 'T1'))));
  await check('a signed-out visitor reads a slug', () => assertSucceeds(getDoc(doc(c.out, 'slugs', 'همس'))));
  await check('a signed-out visitor cannot read a username mapping', () =>
    assertFails(getDoc(doc(c.out, 'usernames', 'ali_1'))));
  await check('a member reads a username mapping', () => assertSucceeds(getDoc(doc(c.ali, 'usernames', 'ali_1'))));
  await check('a member cannot take a username for someone else', () =>
    assertFails(setDoc(doc(c.ali, 'usernames', 'sara_1'), { uid: U.sara, handle: 'sara_1' })));

  await env.cleanup();
  if (emu) emu.kill();

  const failed = results.filter((r) => r[0] === 'FAIL');
  results.forEach((r) => console.log(r[0] + '  ' + r[1]));
  console.log('');
  const knownCount = results.filter((r) => r[0] === 'KNOWN').length;
  console.log(`${results.length - failed.length - knownCount}/${results.length - knownCount} rules cases passed` +
    (knownCount ? `, ${knownCount} known open behaviour(s) recorded` : ''));
  process.exit(failed.length ? 1 : 0);
}

main().catch((e) => { console.error('rules tests failed to run: ' + (e && e.message)); if (emu) emu.kill(); process.exit(2); });
