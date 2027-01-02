/* KADER / views/profile.js
   a member profile: who they are, their lists, their comments, followers and following

   Split out of the single assets/js/app-37.js in build 38. The code is the
   same code: the split added the import and export lines, the setters at the end,
   and turned a write from another module into a setter call. */
import { FIREBASE } from '../core/config.js';
import { T, name } from '../core/i18n.js';
import { L, U, parseRoute } from '../core/router.js';
import { DOC, FOLLOWING, ME, PROF, SOC, VIEW_SEQ, loadWait, setVIEW_SEQ, state } from '../core/state.js';
import { BIRTH, birthLine, loadBirth } from '../data/birth.js';
import { loadProfileComments, paintProfileComments } from '../data/comments.js';
import { fsDocs, fsGet } from '../data/firestore.js';
import { loadFollowing } from '../data/follow.js';
import { HANDLE_RE, checkHandle, claimFromCard, resolveProfile } from '../data/handles.js';
import { getUser, roleChip } from '../data/roles.js';
import { titleHref } from '../data/slugs.js';
import { $, byId, esc, num } from '../ui/dom.js';
import { authFormHtml, viewAccount } from './account.js';
import { lastRead } from './home.js';
import { saveBio } from './settings.js';

export function paintOwnViews() {
  var v = document.body.getAttribute('data-view');
  if (v === 'account' && $('view-account')) viewAccount();
  if (v === 'user' && SOC.user && $('view-user')) $('view-user').innerHTML = userHtml(SOC.user, SOC.uid);
  paintProfileComments();
}
export function bioBlockHtml(u, self) {
  var t = T();
  if (PROF.bioEdit && self) {
    return '<div class="prof-bio edit"><textarea id="prof-bio" rows="3" maxlength="160">' + esc(u.bio || '') + '</textarea>' +
      '<p class="fcount" id="prof-bio-count" dir="ltr">' + esc(String(String(u.bio || '').length)) + '/160</p>' +
      '<div class="prof-bbar"><button class="btn solid sm" type="button" data-bio-save="1">' + esc(t.usSave) + '</button>' +
      '<button class="btn ghost sm" type="button" data-bio-cancel="1">' + esc(t.cCancel) + '</button></div>' +
      '<p class="setnote">' + esc(t.bioHint) + '</p></div>';
  }
  if (u.bio) {
    return '<p class="prof-bio">' + esc(u.bio) + '</p>' +
      (self ? '<button class="btn ghost sm prof-bio-edit" type="button" data-bio-edit="1">' + esc(t.bioEdit) + '</button>' : '');
  }
  return self
    ? '<button class="btn ghost sm prof-bio-add" type="button" data-bio-edit="1">' + esc(t.bioEdit) + '</button>'
    : '<p class="prof-bio dim">' + esc(t.bioEmpty) + '</p>';
}
export function profileListsHtml(u, self) {
  var t = T(), ids = (self ? (DOC && DOC.lists) : u.lists) || [], known = [];
  ids.forEach(function (id) { var x = byId(id); if (x) known.push(x); });
  var head = '<div class="lbl sec"><b>' + esc(t.profLists) + '</b>' +
    '<span class="chip">' + esc(num(ids.length)) + '</span></div>';
  if (!ids.length) return head + '<div class="frame state sm"><b>' + esc(t.profNone) + '</b></div>';
  if (!known.length) {
    return head + '<div class="frame state sm"><b>' + esc(num(ids.length)) + ' ' + esc(t.profLists) + '</b></div>';
  }
  return head + '<div class="plists">' + known.slice(0, 6).map(function (x) {
    var img = x.cover || x.wide || '';
    return '<a class="plist" href="' + titleHref(x) + '">' +
      '<span class="tile">' + (img ? '<img src="' + esc(img) + '" alt="" loading="lazy" width="46" height="69">' : '') + '</span>' +
      '<span class="plist-b"><b>' + esc(name(x)) + '</b>' +
        '<small>' + esc(x.type === 'novel' ? t.kindNovel : t.kindManga) + '</small></span></a>';
  }).join('') + '</div>';
}
export function profileContinueHtml() {
  var t = T(), last = lastRead(), item = last && byId(last.id);
  if (!item) return '';
  var ch = last.chapter || 1, pg = last.page || 1, total = last.total || 0;
  return '<div class="lbl sec"><b>' + esc(t.profContinue) + '</b></div>' +
    '<a class="pcont" href="' + L('/read/' + encodeURIComponent(item.id) + '/' + encodeURIComponent(ch)) + '">' +
      '<span class="tile">' + ((item.cover || item.wide) ? '<img src="' + esc(item.cover || item.wide) + '" alt="" loading="lazy" width="46" height="69">' : '') + '</span>' +
      '<span class="pcont-b"><b>' + esc(name(item)) + '</b>' +
        '<small>' + esc(t.chapter) + ' <span class="n">' + esc(String(ch)) + '</span>' +
          (total ? ' · <span class="n">' + esc(String(pg)) + '/' + esc(String(total)) + '</span>' : '') + '</small></span>' +
      '<svg class="ico flip" aria-hidden="true"><use href="#i-chev"/></svg></a>';
}
export function userHtml(u, uid) {
  var t = T(), self = !!ME.uid && uid === ME.uid;
  var back = '<a class="back" href="' + L('/') + '">' +
    '<svg class="ico flip" aria-hidden="true"><use href="#i-chev"/></svg>' + esc(t.back) + '</a>';
  if (!u) return back + '<div class="frame state" style="margin-top:12px"><span class="kick">404</span><b>' +
    esc(t.profGone) + '</b><p>' + esc(t.profGoneLine) + '</p></div>';
  var nm = u.name || t.member;
  var ini = String(nm).trim().charAt(0).toUpperCase() || '?';
  var since = u.createdAt ? String(u.createdAt).slice(0, 10) : '';
  var on = !!FOLLOWING[uid];
  var handleLine = u.handle
    ? '<a class="prof-h" dir="ltr" href="' + U(u.handle) + '">@' + esc(u.handle) + '</a>'
    : (self ? '<a class="prof-h none" href="' + L('/settings') + '">' + esc(t.handleChoose) + '</a>' : '');
  var bioHtml = bioBlockHtml(u, self);
  var fw = num(u.followersCount || 0), fg = num(u.followingCount || 0);
  return back +
    '<div class="prof">' +
      '<span class="av big' + (u.photoUrl ? ' has' : '') + '">' +
        (u.photoUrl ? '<img src="' + esc(u.photoUrl) + '" alt="">' : esc(ini)) + '</span>' +
      '<b class="prof-n">' + esc(nm) + roleChip(u) + (u.banned ? '<span class="rl rl-ban">' + esc(t.bannedChip) + '</span>' : '') + '</b>' +
      handleLine +
      (since ? '<small class="prof-s">' + esc(t.memberSince) + ' ' + esc(since) + '</small>' : '') +
      ((self || u.birthDate) ? '<small class="prof-bd">' + birthLine(u, self) + '</small>' : '') +
      '<div class="prof-c">' +
        (self
          ? '<a class="prof-cn" href="' + L('/followers') + '"><b class="n" dir="ltr">' + esc(fw) + '</b>' + esc(t.followers) + '</a>' +
            '<a class="prof-cn" href="' + L('/following') + '"><b class="n" dir="ltr">' + esc(fg) + '</b>' + esc(t.followingCount) + '</a>'
          : '<span class="prof-cn"><b class="n" dir="ltr">' + esc(fw) + '</b>' + esc(t.followers) + '</span>' +
            '<span class="prof-cn"><b class="n" dir="ltr">' + esc(fg) + '</b>' + esc(t.followingCount) + '</span>') +
      '</div>' +
      bioHtml +
      (self
        ? '<a class="btn ghost" href="' + L('/following') + '" style="margin-top:14px">' + esc(t.followTitle) + '</a>'
        : (!ME.uid
            ? '<a class="btn solid" href="' + L('/account') + '" style="margin-top:14px">' + esc(t.follow) + '</a>'
            : '<button class="btn ' + (on ? 'ghost' : 'solid') + '" type="button" id="prof-follow" data-follow="' + esc(uid) +
              '" aria-pressed="' + (on ? 'true' : 'false') + '" style="margin-top:14px">' + esc(on ? t.unfollow : t.follow) + '</button>')) +
    '</div>' +
    (self ? profileContinueHtml() : '') +
    profileListsHtml(u, self) +
    '<div class="lbl sec"><b>' + esc(t.profComments) + '</b></div>' +
    '<div data-pcmts="1"></div>';
}
export function viewUser(addr) {
  var box = $('view-user');
  if (!box) return;
  if (HANDLE_RE.test(String(addr || '').replace(/^@/, ''))) {
    /* changed (build 34): the same rule as the title routes. A handle that does not
       resolve while the first load is still running is not a missing member: wait,
       ask once more, and only then show the empty state. */
    var pseq = setVIEW_SEQ(VIEW_SEQ + 1);
    box.innerHTML = '<div class="prof"><span class="av big"></span><span class="skel-line"><i></i><i></i></span></div>';
    resolveProfile(addr).then(function (uid) {
      if (pseq !== VIEW_SEQ) return;
      if (!HANDLE_RE.test(String(uid || '').replace(/^@/, ''))) { viewUser(uid); return; }
      loadWait().then(function () {
        if (pseq !== VIEW_SEQ) return;
        resolveProfile(addr).then(function (uid2) {
          if (pseq !== VIEW_SEQ) return;
          if (HANDLE_RE.test(String(uid2 || '').replace(/^@/, ''))) { viewUser(''); return; }
          viewUser(uid2);
        }, function () { if (pseq === VIEW_SEQ) viewUser(''); });
      });
    }, function () { if (pseq === VIEW_SEQ) viewUser(''); });
    return;
  }
  var uid = addr;
  SOC.uid = uid; SOC.addr = String(addr || ''); SOC.user = null; SOC.busy = true; SOC.fail = false;
  box.innerHTML = '<div class="prof"><span class="av big"></span><span class="skel-line"><i></i><i></i></span></div>';
  if (!ME.uid) {
    /* a profile is members-only, so a visitor gets the invitation, not a dead page */
    box.innerHTML = '<div class="frame state" style="margin-top:12px"><span class="kick">MEMBERS</span><b>' +
      esc(T().followSignIn) + '</b><p>' + esc(T().cmtSignIn) + '</p>' +
      '<a class="btn solid" href="' + L('/account') + '">' + esc(T().accountLabel) + '</a></div>';
    return;
  }
  var need = ME.uid ? loadFollowing() : Promise.resolve({});
  need.then(function () { return getUser(uid); }).then(function (u) {
    SOC.user = u; SOC.busy = false;
    PROF.uid = uid;
    /* an old uid link lands on the handle address once the account has one */
    if (u && u.handle && !/^@/.test(String(SOC.addr || ''))) {
      var h = '#/' + (parseRoute().lang || state.lang) + '/u/@' + encodeURI(u.handle);
      if (location.hash !== h) { try { history.replaceState(null, '', h); } catch (e) { location.replace(h); } }
    }
    var r = parseRoute();
    if (r.view === 'user') {
      box.innerHTML = userHtml(u, uid);
      loadProfileComments(uid);
      if (uid === ME.uid && !BIRTH.loaded) loadBirth().then(function () { box.innerHTML = userHtml(u, uid); }, function () {});
    }
  }, function (e) {
    SOC.busy = false; SOC.fail = true; SOC.err = String((e && e.message) || e);
    box.innerHTML = '<div class="frame state" style="margin-top:12px"><span class="kick">ERR</span><b>' +
      esc(T().profFail) + '</b><p dir="ltr">' + esc(SOC.err) + '</p></div>';
  });
}
export function viewFollowers() {
  var box = $('view-followers'), t = T();
  if (!box) return;
  var lbl = '<div class="lbl" style="margin-top:16px"><b>' + esc(t.followersTitle) + '</b></div>';
  if (!ME.uid) { box.innerHTML = lbl + authFormHtml(); return; }
  box.innerHTML = lbl + '<div id="flwr-rows"><div class="skelgrid">' +
    [0, 1, 2].map(function () { return '<div class="urow skel"><i></i></div>'; }).join('') + '</div></div>';
  var rows = $('flwr-rows');
  fsGet(fsDocs('users/' + encodeURIComponent(ME.uid) + '/followers') + '?pageSize=100&key=' + encodeURIComponent(FIREBASE.apiKey))
    .then(function (j) {
      var ids = (j.documents || []).map(function (d) { return String(d.name || '').split('/').pop(); }).filter(Boolean);
      if (!ids.length) {
        rows.innerHTML = '<div class="frame state" style="margin-top:12px"><span class="kick">EMPTY</span><b>' +
          esc(t.followersEmpty) + '</b><p>' + esc(t.followersEmptyLine) + '</p></div>';
        return;
      }
      return Promise.all(ids.map(function (id) { return getUser(id).catch(function () { return null; }); }))
        .then(function (us) {
          rows.innerHTML = us.map(function (u, i) {
            if (!u) return '';
            var id = ids[i], ini = String(u.name || '?').trim().charAt(0).toUpperCase() || '?';
            return '<div class="urow">' +
              '<a class="ur-l" href="' + U(u.handle || id) + '">' +
                '<span class="av' + (u.photoUrl ? ' has' : '') + '">' +
                  (u.photoUrl ? '<img src="' + esc(u.photoUrl) + '" alt="">' : esc(ini)) + '</span>' +
                '<span><b>' + esc(u.name || t.member) + roleChip(u) + '</b><small>' +
                  (u.handle ? '<span class="hnd" dir="ltr">@' + esc(u.handle) + '</span> · ' : '') +
                  '<span dir="ltr">' + esc(num(u.followersCount || 0)) + '</span> ' + esc(t.followers) + '</small></span></a>' +
              '<button class="btn ghost sm" type="button" data-follow="' + esc(id) + '" aria-pressed="' +
                (FOLLOWING[id] ? 'true' : 'false') + '">' + esc(FOLLOWING[id] ? t.unfollow : t.follow) + '</button>' +
            '</div>';
          }).join('');
        });
    })
    .catch(function (e) {
      rows.innerHTML = '<div class="frame state" style="margin-top:12px"><span class="kick">ERR</span><b>' +
        esc(t.profFail) + '</b><p dir="ltr">' + esc(String((e && e.message) || e)) + '</p></div>';
    });
}
export function viewFollowing() {
  var box = $('view-following'), t = T();
  if (!box) return;
  if (!ME.uid) {
    box.innerHTML = '<div class="lbl" style="margin-top:16px"><b>' + esc(t.followTitle) + '</b></div>' + authFormHtml();
    return;
  }
  box.innerHTML = '<div class="lbl" style="margin-top:16px"><b>' + esc(t.followTitle) + '</b></div>' +
    '<div id="flw-rows"><div class="skelgrid">' + [0, 1, 2].map(function () {
      return '<div class="urow skel"><i></i></div>';
    }).join('') + '</div></div>';
  var rows = $('flw-rows');
  loadFollowing().then(function () {
    var ids = Object.keys(FOLLOWING).filter(function (k) { return FOLLOWING[k]; });
    if (!ids.length) {
      rows.innerHTML = '<div class="frame state" style="margin-top:12px"><span class="kick">EMPTY</span><b>' +
        esc(t.followEmpty) + '</b><p>' + esc(t.followEmptyLine) + '</p></div>';
      return;
    }
    return Promise.all(ids.map(function (id) { return getUser(id).catch(function () { return null; }); }))
      .then(function (us) {
        rows.innerHTML = us.map(function (u, i) {
          var id = ids[i];
          if (!u) return '';
          var ini = String(u.name || '?').trim().charAt(0).toUpperCase() || '?';
          return '<div class="urow">' +
            '<a class="ur-l" href="' + U(u.handle || id) + '">' +
              '<span class="av' + (u.photoUrl ? ' has' : '') + '">' +
                (u.photoUrl ? '<img src="' + esc(u.photoUrl) + '" alt="">' : esc(ini)) + '</span>' +
              '<span><b>' + esc(u.name || t.member) + roleChip(u) + '</b><small>' +
                (u.handle ? '<span class="hnd" dir="ltr">@' + esc(u.handle) + '</span> · ' : '') +
                '<span dir="ltr">' + esc(num(u.followersCount || 0)) + '</span> ' + esc(t.followers) + '</small></span>' +
            '</a>' +
            '<button class="btn ghost sm" type="button" data-follow="' + esc(id) + '" aria-pressed="true">' +
              esc(t.unfollow) + '</button></div>';
        }).join('');
      });
  });
}
export function bindProfile() {
  document.addEventListener('click', function (e) {
    var el = e.target.closest ? e.target.closest('[data-bio-edit],[data-bio-save],[data-bio-cancel],[data-claim]') : null;
    if (!el) return;
    e.preventDefault();
    if (el.hasAttribute('data-claim')) { claimFromCard(el.getAttribute('data-claim')); return; }
    if (el.hasAttribute('data-bio-edit')) {
      PROF.bioEdit = true;
      paintOwnViews();
      var ta = $('prof-bio');
      if (ta) ta.focus();
      return;
    }
    if (el.hasAttribute('data-bio-cancel')) {
      PROF.bioEdit = false;
      paintOwnViews();
      return;
    }
    if (el.hasAttribute('data-bio-save')) saveBio();
  });
  document.addEventListener('input', function (e) {
    var el = e.target;
    if (!el) return;
    if (el.id === 's-handle') checkHandle(el.value);
    /* a field with a limit shows how much of it is used */
    var counter = { 's-bio': 's-bio-count', 'prof-bio': 'prof-bio-count', 'cmt-text': 'cmt-count', 'cr-text': 'cr-count' }[el.id];
    if (counter) {
      var box = $(counter);
      if (box) {
        var max = Number(el.getAttribute('maxlength')) || 0;
        var n = String(el.value || '').length;
        box.textContent = max ? n + '/' + max : String(n);
        box.className = 'fcount' + (max && n >= max ? ' full' : '');
      }
    }
  });
}
