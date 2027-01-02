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
  doc, getDoc, setDoc, updateDoc, deleteDoc, writeBatch, increment,
  arrayUnion, arrayRemove, deleteField, Timestamp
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
/* kind is 'allow' or 'refuse': every build-32 attack case is paired with the
   legitimate write it must not block, and the counts are reported separately. */
async function check(name, fn, kind) {
  try { await fn(); results.push(['PASS', name, kind]); }
  catch (e) { results.push(['FAIL', name + ' :: ' + String(e && e.message).slice(0, 160), kind]); }
}
/* a behaviour the rules still allow, recorded here so a later build can see it
   change. It is not a pass and not a failure: the note says why it is open. */
async function known(name, note, fn) {
  try { await fn(); results.push(['KNOWN', name + ' :: ' + note]); }
  catch (e) { results.push(['FAIL', name + ' (expected the current permissive behaviour) :: ' + String(e && e.message).slice(0, 120)]); }
}

const ADMIN_UID = 'bvcUlBbNDKbNQ7QGC72LGoqAxpy2';
const ADMIN_EMAIL = 'remysan102030@gmail.com';
const U = { ali: 'uid-ali', sara: 'uid-sara', banned: 'uid-banned', publisher: 'uid-pub', ned: 'uid-ned' };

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
    await setDoc(doc(db, 'users', U.ned), userDoc({ uid: U.ned, name: 'Ned', handle: 'ned_1', followersCount: 3 }));
    await setDoc(doc(db, 'titles', 'T1'), { nameAr: 'همس', likedBy: [], likesCount: 0, chaptersCount: 1 });
    await setDoc(doc(db, 'titles', 'T1', 'chapters', 'CH1'),
      { number: 1, nameAr: 'أول', pages: ['p1.jpg'], publishedAt: '2026-01-01T00:00:00Z' });
    await setDoc(doc(db, 'titles', 'T1', 'comments', 'C1'),
      { uid: U.sara, name: 'Sara', text: 'hello', at: '2026-01-01T00:00:00Z', likes: [] });
    // build 33: a real reply by Ali to Ned, a comment of Ned's that Ali likes, and a
    // comment and a title whose like arrays carry three entries, so the duplicate
    // attack has the state it needs
    await setDoc(doc(db, 'titles', 'T1', 'comments', 'C2'),
      { uid: U.ali, name: 'Ali', text: 'a reply', at: '2026-01-02T00:00:00Z',
        likes: [], replyTo: 'C1', replyToUid: U.ned, replyToName: 'Ned' });
    await setDoc(doc(db, 'titles', 'T1', 'comments', 'C3'),
      { uid: U.ned, name: 'Ned', text: 'nice', at: '2026-01-02T00:00:00Z', likes: [U.ali] });
    await setDoc(doc(db, 'titles', 'T1', 'comments', 'C4'),
      { uid: U.sara, name: 'Sara', text: 'three likes', at: '2026-01-02T00:00:00Z',
        likes: [U.sara, U.publisher, U.ali] });
    await setDoc(doc(db, 'titles', 'T2'),
      { nameAr: 'تاني', likedBy: [U.sara, U.publisher, U.ali], likesCount: 3, chaptersCount: 1 });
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
  // changed (build 32): the bare counter write this case used to accept is now the
  // attack. The follow, unfollow and counter cases live together below.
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
  // changed (build 32): this was recorded as a known open behaviour, but the
  // build-31 like rule (likeMovedOnce) already refuses it - the counter may only
  // move by the one like that caused it. It is a refused case now, with the
  // legitimate like directly below it.
  await check('a member cannot send a likes count that does not match their like', () =>
    assertFails(updateDoc(doc(c.ali, 'titles', 'T1'), { likedBy: [U.ali], likesCount: 55 })), 'refuse');
  await check('a member can add their own like', () =>
    assertSucceeds(updateDoc(doc(c.ali, 'titles', 'T1'), { likedBy: [U.ali], likesCount: 1 })), 'allow');
  await check('a member cannot change any other title field through the like path', () =>
    assertFails(updateDoc(doc(c.ali, 'titles', 'T1'), { likedBy: [U.ali], likesCount: 2, nameAr: 'x' })));

  /* build 36: the panel's recount writes the counter alone, to the array length.
     No rules change was needed for it: the panel identity is isAdmin(), and that
     branch already accepts any field on a title. These two cases prove both halves. */
  await check('a member cannot set a like counter without a like', () =>
    assertFails(updateDoc(doc(c.ali, 'titles', 'T1'), { likesCount: 0 })), 'refuse');
  await check('the panel identity can recount a title like counter on its own', () =>
    assertSucceeds(updateDoc(doc(c.admin, 'titles', 'T1'), { likesCount: 1 })), 'allow');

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

  /* ======================================================================
     build 32: the four writes the security review named.
     Each attack case sits next to the legitimate write it must not block.
     ====================================================================== */

  /* ---- followersCount: the counter moves only with the link ---- */
  const follow = (db, from, to) => {
    const b = writeBatch(db);
    b.set(doc(db, 'users', from, 'following', to), { uid: to, at: '2026-01-01T00:00:00Z' });
    b.set(doc(db, 'users', to, 'followers', from), { uid: from, at: '2026-01-01T00:00:00Z' });
    b.update(doc(db, 'users', to), { followersCount: increment(1) });
    return b.commit();
  };
  const unfollow = (db, from, to) => {
    const b = writeBatch(db);
    b.delete(doc(db, 'users', from, 'following', to));
    b.delete(doc(db, 'users', to, 'followers', from));
    b.update(doc(db, 'users', to), { followersCount: increment(-1) });
    return b.commit();
  };

  await check('a member cannot bump a counter without the follow link', () =>
    assertFails(updateDoc(doc(c.ali, 'users', U.sara), { followersCount: increment(1) })), 'refuse');
  await check('a member cannot take a follower away without following', () =>
    assertFails(updateDoc(doc(c.ali, 'users', U.ned), { followersCount: increment(-1) })), 'refuse');
  await check('a member cannot create a follow link without the counter', () =>
    assertFails(setDoc(doc(c.ali, 'users', U.sara, 'followers', U.ali),
      { uid: U.ali, at: '2026-01-01T00:00:00Z' })), 'refuse');
  await check('a member follows: both links and the counter in one commit', () =>
    assertSucceeds(follow(c.ali, U.ali, U.sara)), 'allow');
  await check('a member who already follows cannot bump the counter again', () =>
    assertFails(follow(c.ali, U.ali, U.sara)), 'refuse');
  await check('a member cannot decrement while the link stays', () =>
    assertFails(updateDoc(doc(c.ali, 'users', U.sara), { followersCount: increment(-1) })), 'refuse');
  await check('a member cannot delete the follow link without the counter', () =>
    assertFails(deleteDoc(doc(c.ali, 'users', U.sara, 'followers', U.ali))), 'refuse');
  await check('a member cannot jump the counter by two', () =>
    assertFails(updateDoc(doc(c.ali, 'users', U.sara), { followersCount: increment(2) })), 'refuse');
  await check('a member unfollows: both links and the counter in one commit', () =>
    assertSucceeds(unfollow(c.ali, U.ali, U.sara)), 'allow');
  await check('a banned member cannot follow', () =>
    assertFails(follow(c.banned, U.banned, U.sara)), 'refuse');

  /* ---- chaptersCount: the publisher and the panel only ---- */
  await check('a member cannot write the chapter count', () =>
    assertFails(updateDoc(doc(c.ali, 'titles', 'T1'), { chaptersCount: 9 })), 'refuse');
  await check('a member cannot write the chapter count beside another field', () =>
    assertFails(updateDoc(doc(c.ali, 'titles', 'T1'), { chaptersCount: 9, nameAr: 'x' })), 'refuse');
  await check('a signed-out visitor cannot write the chapter count', () =>
    assertFails(updateDoc(doc(c.out, 'titles', 'T1'), { chaptersCount: 9 })), 'refuse');
  await check('the publisher publishes a chapter', () =>
    assertSucceeds(setDoc(doc(c.pub, 'titles', 'T1', 'chapters', 'CH2'),
      { number: 2, nameAr: 'تاني', pages: ['p1.jpg'], publishedAt: '2026-01-02T00:00:00Z' })), 'allow');
  await check('the publisher writes the chapter count when it publishes', () =>
    assertSucceeds(updateDoc(doc(c.pub, 'titles', 'T1'), { chaptersCount: 2 })), 'allow');
  await check('a member cannot delete a chapter', () =>
    assertFails(deleteDoc(doc(c.ali, 'titles', 'T1', 'chapters', 'CH2'))), 'refuse');
  await check('the publisher deletes a chapter', () =>
    assertSucceeds(deleteDoc(doc(c.pub, 'titles', 'T1', 'chapters', 'CH2'))), 'allow');
  await check('the publisher writes the chapter count when it deletes', () =>
    assertSucceeds(updateDoc(doc(c.pub, 'titles', 'T1'), { chaptersCount: 1 })), 'allow');

  /* ---- likes on a comment ---- */
  await check('a member likes a comment (their own entry only)', () =>
    assertSucceeds(updateDoc(doc(c.ali, 'titles', 'T1', 'comments', 'C1'), { likes: arrayUnion(U.ali) })), 'allow');
  await check('a member cannot like the same comment twice', () =>
    assertFails(updateDoc(doc(c.ali, 'titles', 'T1', 'comments', 'C1'), { likes: arrayUnion(U.ali) })), 'refuse');
  await check('a member cannot add a like for someone else', () =>
    assertFails(updateDoc(doc(c.ali, 'titles', 'T1', 'comments', 'C1'), { likes: arrayUnion(U.sara) })), 'refuse');
  await check('a member cannot add a second entry beside their own', () =>
    assertFails(updateDoc(doc(c.ali, 'titles', 'T1', 'comments', 'C1'), { likes: [U.ali, U.sara] })), 'refuse');
  await check('a member cannot rewrite the likes beside the comment text', () =>
    assertFails(updateDoc(doc(c.sara, 'titles', 'T1', 'comments', 'C1'), { likes: arrayUnion(U.sara), text: 'x' })), 'refuse');
  await check('a member removes their own like', () =>
    assertSucceeds(updateDoc(doc(c.ali, 'titles', 'T1', 'comments', 'C1'), { likes: arrayRemove(U.ali) })), 'allow');
  await check('a member cannot remove a like they do not have', () =>
    assertFails(updateDoc(doc(c.ali, 'titles', 'T1', 'comments', 'C1'), { likes: arrayRemove(U.ali) })), 'refuse');
  await check('a blocked member cannot like a comment', () =>
    assertFails(updateDoc(doc(c.banned, 'titles', 'T1', 'comments', 'C1'), { likes: arrayUnion(U.banned) })), 'refuse');
  // build 33: the array was compared by size and hasAll, so [a, b, me] -> [a, a]
  // dropped b's like and passed. The comparison is exact now.
  await check('a member cannot drop another like with a duplicate entry', () =>
    assertFails(updateDoc(doc(c.ali, 'titles', 'T1', 'comments', 'C4'), { likes: [U.sara, U.sara] })), 'refuse');
  await check('a member removes their own like from a full array', () =>
    assertSucceeds(updateDoc(doc(c.ali, 'titles', 'T1', 'comments', 'C4'), { likes: [U.sara, U.publisher] })), 'allow');
  await check('a member cannot drop another like on a title with a duplicate entry', () =>
    assertFails(updateDoc(doc(c.ali, 'titles', 'T2'), { likedBy: [U.sara, U.sara], likesCount: 2 })), 'refuse');
  await check('a member removes their own like from a full title array', () =>
    assertSucceeds(updateDoc(doc(c.ali, 'titles', 'T2'), { likedBy: [U.sara, U.publisher], likesCount: 2 })), 'allow');

  /* ---- notifications: closed shape, bounded text, id is the event ---- */
  const notif = (over = {}) => ({
    type: 'follow', from: U.ali, fromName: 'Ali', fromPhoto: '', at: '2026-01-01T00:00:00Z', read: false, ...over
  });
  await check('a follow notice is accepted under its event id', () =>
    assertSucceeds(setDoc(doc(c.ali, 'users', U.sara, 'notifications', 'follow_' + U.ali), notif())), 'allow');
  await check('the same follow notice cannot be written twice', () =>
    assertFails(setDoc(doc(c.ali, 'users', U.sara, 'notifications', 'follow_' + U.ali), notif())), 'refuse');
  await check('a notice with an invented id is refused', () =>
    assertFails(setDoc(doc(c.ali, 'users', U.ned, 'notifications', 'n_1'), notif())), 'refuse');
  await check('a notice cannot name someone else as the sender', () =>
    assertFails(setDoc(doc(c.ali, 'users', U.ned, 'notifications', 'follow_' + U.sara), notif({ from: U.sara }))), 'refuse');
  await check('a notice cannot carry an extra field', () =>
    assertFails(setDoc(doc(c.ali, 'users', U.ned, 'notifications', 'follow_' + U.ali), notif({ extra: 1 }))), 'refuse');
  await check('a notice cannot carry an over-long sender name', () =>
    assertFails(setDoc(doc(c.ali, 'users', U.ned, 'notifications', 'follow_' + U.ali), notif({ fromName: 'x'.repeat(121) }))), 'refuse');
  await check('a reply notice is accepted under its event id', () =>
    assertSucceeds(setDoc(doc(c.ali, 'users', U.ned, 'notifications', 'reply_C2_' + U.ali),
      notif({ type: 'reply', titleId: 'T1', titleName: 'همس', commentId: 'C2', commentText: 'hi' }))), 'allow');
  await check('a reply notice cannot point at someone else reply', () =>
    assertFails(setDoc(doc(c.ali, 'users', U.ned, 'notifications', 'reply_C1_' + U.ali),
      notif({ type: 'reply', titleId: 'T1', titleName: 'همس', commentId: 'C1', commentText: 'hi' }))), 'refuse');
  await check('a notice cannot point at a comment that does not exist', () =>
    assertFails(setDoc(doc(c.ali, 'users', U.ned, 'notifications', 'reply_CZZ_' + U.ali),
      notif({ type: 'reply', titleId: 'T1', titleName: 'همس', commentId: 'CZZ', commentText: 'hi' }))), 'refuse');
  await check('a reply notice cannot carry an over-long text', () =>
    assertFails(setDoc(doc(c.ali, 'users', U.ned, 'notifications', 'reply_C2_' + U.ali),
      notif({ type: 'reply', titleId: 'T1', titleName: 'همس', commentId: 'C2', commentText: 'x'.repeat(201) }))), 'refuse');
  await check('a reply notice whose id does not match its comment is refused', () =>
    assertFails(setDoc(doc(c.ali, 'users', U.ned, 'notifications', 'reply_C9_' + U.ali),
      notif({ type: 'reply', titleId: 'T1', titleName: 'همس', commentId: 'C2', commentText: 'hi' }))), 'refuse');
  await check('a comment-like notice is accepted under its event id', () =>
    assertSucceeds(setDoc(doc(c.ali, 'users', U.ned, 'notifications', 'like_C3_' + U.ali),
      notif({ type: 'comment_like', titleId: 'T1', titleName: 'همس', commentId: 'C3', commentText: 'hi' }))), 'allow');
  await check('a like notice cannot point at a comment the sender did not like', () =>
    assertFails(setDoc(doc(c.ali, 'users', U.ned, 'notifications', 'like_C1_' + U.ali),
      notif({ type: 'comment_like', titleId: 'T1', titleName: 'همس', commentId: 'C1', commentText: 'hi' }))), 'refuse');
  await check('a publisher chapter notice is accepted under its event id', () =>
    assertSucceeds(setDoc(doc(c.pub, 'users', U.sara, 'notifications', 'chapter_T1_CH1'),
      notif({ type: 'chapter', from: U.publisher, fromName: 'Pub', titleId: 'T1', titleName: 'همس',
        chapterId: 'CH1', chapterName: 'أول' }))), 'allow');
  await check('a member cannot send a chapter notice', () =>
    assertFails(setDoc(doc(c.ali, 'users', U.sara, 'notifications', 'chapter_T1_CH3'),
      notif({ type: 'chapter', titleId: 'T1', titleName: 'همس', chapterId: 'CH3', chapterName: 'x' }))), 'refuse');

  /* ---- build 36 audit: one open hole in the rules, recorded not fixed ----
     The owner branch of the user update rule guards uid, role, handle,
     handleChanges and email - but not banned. A blocked member can clear their own
     ban with one write, and every "a banned member cannot ..." case above then
     flips. This case is last on purpose: it changes that member's state, so it runs
     after everything that depends on the ban, and the panel puts the ban back. */
  await known('a banned member can clear their own ban through the owner branch',
    'the owner branch does not guard the banned field; needs a rule change in a later build',
    () => assertSucceeds(updateDoc(doc(c.banned, 'users', U.banned), { banned: false })));
  await check('the panel puts the ban back after that test', () =>
    assertSucceeds(updateDoc(doc(c.admin, 'users', U.banned), { banned: true })), 'allow');

  await env.cleanup();
  if (emu) emu.kill();

  const failed = results.filter((r) => r[0] === 'FAIL');
  results.forEach((r) => console.log(r[0] + '  ' + r[1]));
  console.log('');
  const knownCount = results.filter((r) => r[0] === 'KNOWN').length;
  const passed = (k) => results.filter((r) => r[0] === 'PASS' && r[2] === k).length;
  const failedKind = (k) => failed.filter((r) => r[2] === k).length;
  console.log(`${results.length - failed.length - knownCount}/${results.length - knownCount} rules cases passed` +
    (knownCount ? `, ${knownCount} known open behaviour(s) recorded` : ''));
  console.log(`tagged pairs: ${passed('allow')} legitimate write(s) proven allowed, ` +
    `${passed('refuse')} attack(s) proven refused` +
    (failedKind('allow') + failedKind('refuse') ? ` — FAILED: ${failedKind('allow')} allowed-case, ${failedKind('refuse')} refused-case` : ''));
  process.exit(failed.length ? 1 : 0);
}

main().catch((e) => { console.error('rules tests failed to run: ' + (e && e.message)); if (emu) emu.kill(); process.exit(2); });
