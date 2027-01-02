/* KADER / data/notifications.js
   notices: who to tell, what they say, and the bell

   Split out of the single assets/js/app-37.js in build 38. The code is the
   same code: the split added the import and export lines, the setters at the end,
   and turned a write from another module into a setter call. */
import { T } from '../core/i18n.js';
import { L, U } from '../core/router.js';
import { ME, NOTIF, setNOTIF, state } from '../core/state.js';
import { $, byId, esc } from '../ui/dom.js';
import { displayName } from '../views/account.js';
import { photoShown } from '../views/settings.js';
import { fBool, fsWrite, fstr } from './firestore.js';
import { fsCreateId } from './handles.js';
import { listDocs } from './moderation.js';
import { titleHref } from './slugs.js';

/* added (build 32): the notice carries a bounded snapshot of the sender. The rules
   refuse an oversized one, and an old account can still hold a data-URL photo, so
   both fields are cut to what the rules allow before they are sent. */
export function notifName() { return fstr(String(displayName() || '').slice(0, 120)); }
export function notifPhoto() { return fstr(String(photoShown() || '').slice(0, 300)); }
export function notifyUser(uid, id, fields) {
  if (!uid || !ME.uid || !id) return Promise.resolve(false);
  /* changed (build 32): the document id is the event, so the same event cannot be
     written twice. A repeat lands on a document that already exists and is
     refused; that refusal is swallowed on purpose, because the like or the follow
     that caused it must not fail over a notice that is already delivered. */
  return fsCreateId('users/' + encodeURIComponent(uid) + '/notifications', id, fields)
    .then(function () { return true; }, function () { return false; });
}
/* one collection read for the whole member list, then one write per list owner */
export function notifyListOwners(titleId, titleName, chapterName, chapterId) {
  if (!ME.uid) return Promise.resolve(0);
  return listDocs('users').then(function (users) {
    var owners = users.filter(function (u) {
      if (u.id === ME.uid) return false;
      var f = u.data.fields || {};
      var vals = f.lists && f.lists.arrayValue ? (f.lists.arrayValue.values || []) : [];
      var lists = vals.map(function (v) { return v.stringValue; });
      var gone = (f.deleted && f.deleted.booleanValue) || (f.banned && f.banned.booleanValue);
      return !gone && lists.indexOf(titleId) > -1;
    });
    var at = new Date().toISOString();
    return owners.reduce(function (p, u) {
      return p.then(function () {
        return notifyUser(u.id, 'chapter_' + titleId + '_' + chapterId, {
          type: fstr('chapter'), from: fstr(ME.uid), fromName: notifName(), fromPhoto: notifPhoto(),
          titleId: fstr(titleId), titleName: fstr(titleName || ''),
          chapterId: fstr(chapterId || ''), chapterName: fstr(chapterName || ''),
          at: fstr(at), read: fBool(false)
        });
      });
    }, Promise.resolve()).then(function () { return owners.length; });
  }).catch(function () { return 0; });
}
export function loadNotifs() {
  if (!ME.uid) { setNOTIF({ list: [], busy: false, fail: false, unread: 0 }); return Promise.resolve([]); }
  NOTIF.busy = true;
  return listDocs('users/' + encodeURIComponent(ME.uid) + '/notifications').then(function (rows) {
    NOTIF.list = rows.map(function (r) {
      var f = r.data.fields || {};
      var o = { id: r.id, read: false };
      Object.keys(f).forEach(function (k) {
        if (k === 'read') o.read = !!f[k].booleanValue;
        else o[k] = f[k].stringValue || '';
      });
      return o;
    }).sort(function (a, b) { return String(b.at || '').localeCompare(String(a.at || '')); });
    NOTIF.unread = NOTIF.list.filter(function (n) { return !n.read; }).length;
    NOTIF.busy = false; NOTIF.fail = false;
    paintBell();
    return NOTIF.list;
  }).catch(function () { NOTIF.busy = false; NOTIF.fail = true; paintBell(); return []; });
}
export function paintBell() {
  var btn = $('bell-btn'), n = $('bell-n');
  if (!btn) return;
  if (!ME.uid) { btn.setAttribute('hidden', ''); return; }
  btn.removeAttribute('hidden');
  btn.setAttribute('aria-label', T().notifBell);
  if (!n) return;
  if (NOTIF.unread > 0) { n.removeAttribute('hidden'); n.textContent = NOTIF.unread > 99 ? '99+' : String(NOTIF.unread); }
  else n.setAttribute('hidden', '');
}
export function markAllRead() {
  var unread = NOTIF.list.filter(function (n) { return !n.read; });
  if (!unread.length || !ME.uid) return Promise.resolve(0);
  unread.forEach(function (n) { n.read = true; });
  NOTIF.unread = 0; paintBell();
  var box = $('notif-rows');
  if (box) box.innerHTML = notifRows();
  return unread.reduce(function (p, n) {
    return p.then(function () {
      return fsWrite('users/' + encodeURIComponent(ME.uid) + '/notifications/' + encodeURIComponent(n.id),
        { read: fBool(true) }, ['read']).catch(function () {});
    });
  }, Promise.resolve()).then(function () { return unread.length; });
}
function notifText(n) {
  var t = T();
  if (n.type === 'follow') return (n.fromName || t.member) + ' ' + t.notifFollow;
  if (n.type === 'reply') return (n.fromName || t.member) + ' ' + t.notifReply + (n.titleName ? ' · ' + n.titleName : '');
  if (n.type === 'comment_like') return (n.fromName || t.member) + ' ' + t.notifCommentLike + (n.titleName ? ' · ' + n.titleName : '');
  return t.notifChapter + (n.titleName ? ' · ' + n.titleName : '') + (n.chapterName ? ' · ' + n.chapterName : '');
}
function notifHref(n) {
  if (n.type === 'follow' && n.from) return U(n.from);
  if ((n.type === 'reply' || n.type === 'comment_like') && n.titleId) return titleHref(n.titleId);
  if (n.type === 'chapter' && n.titleId) return L('/title/' + encodeURIComponent(n.titleId));
  return L('/notifications');
}
export function notifRows() {
  var t = T();
  if (NOTIF.busy) {
    return '<div class="skelgrid">' + [0, 1, 2].map(function () { return '<div class="urow skel"><i></i></div>'; }).join('') + '</div>';
  }
  if (NOTIF.fail) return '<div class="frame state" style="margin-top:12px"><span class="kick">ERR</span><b>' + esc(t.notifFail) + '</b></div>';
  if (!NOTIF.list.length) {
    return '<div class="frame state" style="margin-top:12px"><span class="kick">EMPTY</span><b>' + esc(t.notifEmpty) +
      '</b><p>' + esc(t.notifEmptyLine) + '</p></div>';
  }
  return '<div class="nlist">' + NOTIF.list.map(function (n) {
    var icon = n.type === 'follow' ? '#i-user' : (n.type === 'chapter' ? '#i-book' : '#i-heart');
    var gone = !!(n.titleId && state.loaded && !state.failed && !byId(n.titleId));
    return '<a class="nrow' + (n.read ? '' : ' unread') + (gone ? ' gone' : '') + '" href="' + (gone ? L('/') : notifHref(n)) + '">' +
      '<span class="n-ic"><svg class="ico" aria-hidden="true"><use href="' + icon + '"/></svg></span>' +
      '<span class="n-tx"><b>' + esc(notifText(n)) + '</b>' +
        '<small class="n">' + esc(String(n.at || '').slice(0, 10)) + (gone ? ' · ' + esc(t.notifTitleGone) : '') + '</small></span>' +
      (n.read ? '' : '<span class="n-dot" aria-hidden="true"></span>') +
    '</a>';
  }).join('') + '</div>';
}