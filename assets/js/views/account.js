/* KADER / views/account.js
   the account screen and the signed-out forms

   Split out of the single assets/js/app-37.js in build 38. The code is the
   same code: the split added the import and export lines, the setters at the end,
   and turned a write from another module into a setter call. */
import { T, name } from '../core/i18n.js';
import { L } from '../core/router.js';
import { AUTH, DOC, ME, TCACHE, state } from '../core/state.js';
import { BIRTH, birthAge, loadBirth } from '../data/birth.js';
import { loadProfileComments } from '../data/comments.js';
import { suggestHandle } from '../data/handles.js';
import { pruneStale } from '../data/moderation.js';
import { paintBell } from '../data/notifications.js';
import { isAdmin, roleChip, selfUser } from '../data/roles.js';
import { titleHref } from '../data/slugs.js';
import { $, byId, esc, num } from '../ui/dom.js';
import { bioBlockHtml, profileContinueHtml, profileListsHtml } from './profile.js';
import { photoShown } from './settings.js';


/* ---------- account view ---------- */
export function authFormHtml() {
  var t = T(), m = AUTH.mode;
  return '<div class="auth"><div class="frame">' +
      '<div class="authtabs">' +
        '<button type="button" data-auth-tab="in" class="' + (m === 'in' ? 'on' : '') + '">' + esc(t.signIn) + '</button>' +
        '<button type="button" data-auth-tab="up" class="' + (m === 'up' ? 'on' : '') + '">' + esc(t.signUp) + '</button>' +
      '</div>' +
      '<div class="in">' +
        (m === 'up'
          ? '<div class="field"><label for="f-name">' + esc(t.nameField) + '</label><input id="f-name" type="text" autocomplete="name" maxlength="40"></div>'
          : '') +
        '<div class="field"><label for="f-email">' + esc(t.emailField) + '</label>' +
          '<input id="f-email" type="email" autocomplete="email" inputmode="email" dir="ltr"></div>' +
        '<div class="field"><label for="f-pass">' + esc(t.passField) + '</label>' +
          '<input id="f-pass" type="password" autocomplete="' + (m === 'up' ? 'new-password' : 'current-password') + '" dir="ltr"></div>' +
        (m === 'up'
          ? '<div class="field"><label for="f-pass2">' + esc(t.pass2Field) + '</label>' +
            '<input id="f-pass2" type="password" autocomplete="new-password" dir="ltr"></div>'
          : '') +
        '<button class="btn solid" type="button" id="auth-go">' + esc(m === 'up' ? t.signUp : t.signIn) + '</button>' +
        (AUTH.msg ? '<p class="msg ' + (AUTH.ok ? 'ok' : 'bad') + '">' + esc(AUTH.msg) + '</p>' : '') +
        (AUTH.code ? '<p class="sync-err" dir="ltr">' + esc(AUTH.code) + '</p>' : '') +
        '<div class="orsep"><span>' + esc(t.orLine) + '</span></div>' +
        '<button class="btn ghost gbtn" type="button" id="auth-google"' + (AUTH.busy ? ' disabled' : '') + '>' +
          '<span class="gbadge" aria-hidden="true">G</span>' +
          '<span>' + esc(AUTH.gBusy ? t.gWorking : t.googleBtn) + '</span></button>' +
        '<div class="alt">' + (m === 'in'
          ? '<button type="button" id="auth-reset">' + esc(t.resetPass) + '</button>'
          : esc(t.authNote)) + '</div>' +
      '</div></div></div>';
}
export function displayName() {
  if (DOC && DOC.name) return DOC.name;
  if (ME.email) return ME.email.split('@')[0];
  return T().noName;
}
function accountHtml() {
  var t = T();
  if (!ME.uid) return '<div class="lbl" style="margin-top:16px"><b>' + esc(t.accountLabel) + '</b></div>' + authFormHtml() +
    '<a class="btn ghost" href="' + L('/settings') + '" style="margin-top:12px">' + esc(t.usOpen) + '</a>';
  var ini = displayName().trim().charAt(0).toUpperCase();
  var ph = photoShown();
  var since = DOC && DOC.createdAt ? String(DOC.createdAt).slice(0, 10) : '';
  var n = ((DOC && DOC.lists) ? DOC.lists : (state.list || [])).length;
  return '<div class="lbl" style="margin-top:16px"><b>' + esc(t.accountLabel) + '</b></div>' +
    '<div class="frame" style="margin-top:12px"><div class="who">' +
      '<span class="av' + (ph ? ' has' : '') + '">' + (ph ? '<img src="' + esc(ph) + '" alt="">' : esc(ini)) + '</span>' +
      '<span><b>' + esc(displayName()) + roleChip(selfUser()) + '</b>' +
        ((DOC && DOC.handle) ? '<small class="hnd" dir="ltr">@' + esc(DOC.handle) + '</small>' : '') +
        '<small>' + esc(ME.email) + '</small>' +
        (since ? '<small>' + esc(t.memberSince) + ' ' + esc(since) + '</small>' : '') + '</span>' +
      '<span class="acts"><button class="btn ghost" type="button" id="auth-out">' + esc(t.signOut) + '</button></span>' +
    '</div></div>' +
    ((DOC && DOC.handle)
      ? '<div class="prof-c acc-c">' +
          '<a class="prof-cn" href="' + L('/followers') + '"><b class="n" dir="ltr">' + esc(num((DOC && DOC.followersCount) || 0)) + '</b>' + esc(t.followers) + '</a>' +
          '<a class="prof-cn" href="' + L('/following') + '"><b class="n" dir="ltr">' + esc(num((DOC && DOC.followingCount) || 0)) + '</b>' + esc(t.followingCount) + '</a>' +
        '</div>'
      : '<div class="frame state sm hprompt"><b>' + esc(t.handleChoose) + '</b><p>' + esc(t.handleChooseLine) + '</p>' +
        (suggestHandle(displayName())
          ? '<button class="btn solid sm" type="button" data-claim="' + esc(suggestHandle(displayName())) + '">' +
            '<span dir="ltr">@' + esc(suggestHandle(displayName())) + '</span></button>'
          : '') +
        '<a class="btn ghost sm" href="' + L('/settings') + '">' + esc(t.usOpen) + '</a></div>') +
    bioBlockHtml({ bio: (DOC && DOC.bio) || '' }, true) +
    (BIRTH.date
      ? '<p class="acc-bd">' + esc(t.birth) + ' <span class="n" dir="ltr">' + esc(BIRTH.date) + '</span> · ' +
        esc(String(birthAge(BIRTH.date))) + ' ' + esc(t.birthYears) + ' · ' + esc(BIRTH.pub ? t.birthPublic : t.birthHidden) + '</p>'
      : '<div class="frame state sm hprompt"><b>' + esc(t.birthChoose) + '</b><p>' + esc(t.birthChooseLine) + '</p>' +
        '<a class="btn ghost sm" href="' + L('/settings') + '">' + esc(t.birthChoose) + '</a></div>') +
    profileContinueHtml() +
    '<div class="lbl" style="margin-top:22px"><b>' + esc(t.listsLabel) + '</b>' +
      (n ? ' <span class="chip" style="pointer-events:none">' + esc(num(n)) + '</span>' : '') + '</div>' +
    '<p style="color:var(--dim);font-size:12.5px;margin-top:8px">' + esc(t.listsHint) + '</p>' +
    '<a class="btn ghost" href="' + L('/settings') + '" style="margin-top:12px">' + esc(t.usOpen) + '</a>' +
    '<a class="btn ghost" href="' + L('/lists') + '" style="margin-top:12px">' + esc(t.openLists) + '</a>' +
    '<a class="btn ghost" href="' + L('/following') + '" style="margin-top:12px">' + esc(t.followTitle) + '</a>' +
    (isAdmin() ? '<a class="btn solid" href="' + L('/admin') + '" style="margin-top:12px">' + esc(t.adminTitle) + '</a>' : '') +
    profileListsHtml({ lists: (DOC && DOC.lists) || [] }, true) +
    '<div class="lbl sec"><b>' + esc(t.profComments) + '</b></div>' +
    '<div data-pcmts="1"></div>' +
    (state.syncErr
      ? '<p class="msg bad" style="margin-top:14px">' + esc(t.syncFail) + '</p>' +
        '<p class="sync-err" dir="ltr">' + esc(state.syncErr) + '</p>' +
        '<button class="btn solid sm" type="button" data-reload="1" style="margin-top:10px">' + esc(t.reloadBtn) + '</button>'
      : (state.noSync ? '<p class="msg bad" style="margin-top:14px">' + esc(t.syncLocal) + '</p>' : ''));
}
export function viewAccount() {
  $('view-account').innerHTML = accountHtml();
  if (ME.uid) {
    loadProfileComments(ME.uid);
    if (!BIRTH.loaded) loadBirth().then(function () { viewAccount(); }, function () {});
  }
}

/* ---------- my lists ---------- */
function listsHtml() {
  var t = T();
  var ids = (DOC && DOC.lists) ? DOC.lists : (state.list || []);
  var items = ids.map(function (id) { return byId(id) || TCACHE[id]; }).filter(Boolean);
  var head = '<div class="lbl" style="margin-top:16px"><b>' + esc(t.listsLabel) + '</b>' +
    (items.length ? ' <span class="chip" style="pointer-events:none">' + esc(num(items.length)) + '</span>' : '') + '</div>';
  if (!items.length) {
    return head + '<div class="frame state" style="margin-top:12px"><span class="kick">EMPTY</span><b>' + esc(t.listsEmpty) +
      '</b><p>' + esc(t.listsEmptyLine) + '</p><a class="btn ghost" href="' + L('/') + '">' + esc(t.backHome) + '</a></div>';
  }
  var cards = items.map(function (it) {
    return '<div class="card3">' +
        '<a href="' + titleHref(it) + '"><span class="art">' + (it.cover ? '<img src="' + esc(it.cover) + '" alt="' + esc(name(it)) + '" loading="lazy" width="300" height="450">' : '') + '</span>' +
          '<span class="nm">' + esc(name(it)) + '</span></a>' +
        '<button class="rm" type="button" data-act="list" data-id="' + esc(it.id) + '" aria-label="' + esc(t.remove + ' ' + name(it)) + '">' +
          '<svg class="ico" aria-hidden="true"><use href="#i-x"/></svg><span>' + esc(t.remove) + '</span></button>' +
      '</div>';
  }).join('');
  return head + '<div class="grid3" style="margin-top:12px">' + cards + '</div>';
}
export function viewLists() {
  pruneStale();
  $('view-lists').innerHTML = listsHtml();
}
export function updateAuthUI() {
  var b = $('user-btn');
  if (!b) return;
  var on = !!ME.uid;
  b.classList.toggle('on', on);
  b.setAttribute('aria-label', on ? displayName() : T().accountLabel);
  paintBell();
  var ph = on ? photoShown() : '';
  $('user-mark').innerHTML = !on
    ? '<svg class="ico" aria-hidden="true"><use href="#i-user"/></svg>'
    : ph ? '<img class="ini-img" src="' + esc(ph) + '" alt="">'
    : '<span class="ini">' + esc(displayName().trim().charAt(0).toUpperCase()) + '</span>';
}