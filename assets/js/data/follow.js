/* KADER / data/follow.js
   following: the link pair, the counters, and the repaint

   Split out of the single assets/js/app-37.js in build 38. The code is the
   same code: the split added the import and export lines, the setters at the end,
   and turned a write from another module into a setter call. */
import { FIREBASE } from '../core/config.js';
import { T } from '../core/i18n.js';
import { FLW, FOLB, FOLLOWING, ME, SOC, setFOLLOWING } from '../core/state.js';
import { $, toast } from '../ui/dom.js';
import { userHtml, viewFollowing } from '../views/profile.js';
import { token } from './auth.js';
import { fBool, fsCommitAll, fsDocs, fsWDelete, fsWInc, fsWUpdate, fstr } from './firestore.js';
import { blockedNote, blockedNow, recountMine } from './moderation.js';
import { notifName, notifPhoto, notifyUser } from './notifications.js';
import { getUser } from './roles.js';

export function loadFollowing() {
  if (!ME.uid) { setFOLLOWING({}); FLW.busy = false; return Promise.resolve(FOLLOWING); }
  return token().then(function (tk) {
    if (!tk) return { documents: [] };
    return fetch(fsDocs('users/' + encodeURIComponent(ME.uid) + '/following') +
        '?pageSize=300&key=' + encodeURIComponent(FIREBASE.apiKey),
      { headers: { Authorization: 'Bearer ' + tk } })
      .then(function (r) { return r.ok ? r.json() : { documents: [] }; });
  }).then(function (j) {
    var m = {};
    (j.documents || []).forEach(function (d) {
      var id = String(d.name || '').split('/').pop();
      if (id) m[id] = true;
    });
    setFOLLOWING(m); FLW.busy = false;
    return m;
  }).catch(function () { FLW.busy = false; return FOLLOWING; });
}
function followCount() {
  return Object.keys(FOLLOWING).filter(function (k) { return FOLLOWING[k]; }).length;
}
export function followUser(uid, on) {
  var t = T();
  if (!ME.uid) { toast(t.followSignIn); return; }
  if (blockedNow()) { toast(blockedNote()); return; }
  if (!uid || uid === ME.uid || FOLB[uid]) return;
  FOLB[uid] = true;
  var was = !!FOLLOWING[uid];
  FOLLOWING[uid] = !!on;
  paintFollow();
  var me = 'users/' + encodeURIComponent(ME.uid);
  var them = 'users/' + encodeURIComponent(uid);
  /* changed (build 32): the link documents and the counter are ONE commit. The
     rules check that the caller's followers document is absent before the commit
     and present after it for the +1, and the reverse for the -1, so a counter
     written on its own is refused. Read the target first: a counter that already
     reads zero has nothing to take away, and sending -1 there would fail the
     whole commit and leave the follow link in place. */
  var chain = getUser(uid).then(function (u) {
    var cur = (u && typeof u.followersCount === 'number') ? u.followersCount : 0;
    var at = new Date().toISOString();
    var writes;
    if (on) {
      writes = [
        fsWUpdate(me + '/following/' + encodeURIComponent(uid), { uid: fstr(uid), at: fstr(at) }),
        fsWUpdate(them + '/followers/' + encodeURIComponent(ME.uid), { uid: fstr(ME.uid), at: fstr(at) }),
        fsWInc(them, 'followersCount', 1)
      ];
      if (u) { u.followersCount = cur + 1; if (SOC.uid === uid) SOC.user = u; }
    } else {
      writes = [
        fsWDelete(me + '/following/' + encodeURIComponent(uid)),
        fsWDelete(them + '/followers/' + encodeURIComponent(ME.uid))
      ];
      if (cur > 0) writes.push(fsWInc(them, 'followersCount', -1));
      if (u) { u.followersCount = Math.max(0, cur - 1); if (SOC.uid === uid) SOC.user = u; }
    }
    return fsCommitAll(writes);
  });
  return chain.then(function () {
    /* my own count is recounted from my following subcollection, not guessed */
    return recountMine();
  }).then(function () {
    if (on) {
      notifyUser(uid, 'follow_' + ME.uid, {
        type: fstr('follow'), from: fstr(ME.uid), fromName: notifName(), fromPhoto: notifPhoto(),
        at: fstr(new Date().toISOString()), read: fBool(false)
      });
    }
  }).then(function () {
    FOLB[uid] = false; paintFollow();
  }).catch(function () {
    FOLLOWING[uid] = was; FOLB[uid] = false;
    toast(t.followFail);
    paintFollow();
  });
}

/* repaint the follow controls that are on screen without rebuilding the page */
function paintFollow() {
  var t = T(), v = document.body.getAttribute('data-view');
  if (v === 'user' && SOC.uid) {
    var box = $('view-user');
    if (box && SOC.user) box.innerHTML = userHtml(SOC.user, SOC.uid);
  }
  if (v === 'following') viewFollowing();
  var chips = document.querySelectorAll('[data-follow]');
  for (var i = 0; i < chips.length; i++) {
    var b = chips[i], id = b.getAttribute('data-follow'), on = !!FOLLOWING[id];
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
    if (b.className.indexOf('cmt-f') > -1) {
      b.className = 'cmt-f' + (on ? ' on' : '');
      b.textContent = on ? t.following : t.follow;
    } else if (b.id === 'prof-follow') {
      b.className = 'btn ' + (on ? 'ghost' : 'solid');
      b.textContent = on ? t.unfollow : t.follow;
    } else if (b.className.indexOf('sm') > -1) {
      b.textContent = on ? t.unfollow : t.follow;
    }
  }
}