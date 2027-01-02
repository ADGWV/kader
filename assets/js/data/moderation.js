/* KADER / data/moderation.js
   ban, unban, permanent delete, and the counter recount

   Split out of the single assets/js/app-37.js in build 38. The code is the
   same code: the split added the import and export lines, the setters at the end,
   and turned a write from another module into a setter call. */
import { FIREBASE } from '../core/config.js';
import { T } from '../core/i18n.js';
import { ADU, DOC, ME, RECOUNTING, SOC, isArr, isObj, lsDel, lsJSON, lsSet, setDOC, setRECOUNTING, state } from '../core/state.js';
import { confirmBox } from '../ui/components.js';
import { num, toast } from '../ui/dom.js';
import { renderAdminUsers } from '../views/admin.js';
import { viewFollowing, viewUser } from '../views/profile.js';
import { token } from './auth.js';
import { fBool, farr, fnum, fsDelete, fsDocs, fsErr, fsWrite, fstr, syncDoc } from './firestore.js';
import { isAdmin } from './roles.js';

/* ---------- stage 17: blocking and permanent delete ----------
   A block is one boolean on the account document: the member can still sign in
   and read, but the app refuses to comment, like or follow, and says so.
   A permanent delete is a cascade the panel runs step by step and reports on:
   comments across every title, both sides of every follow link, then the account
   document, then a tombstone so the app never quietly rebuilds a profile for it. */
function iAmBanned() { return !!(DOC && DOC.banned); }
function iAmDeleted() { return !!(DOC && DOC.deleted); }
export function blockedNow() { return iAmBanned() || iAmDeleted(); }
export function blockedNote() { return iAmDeleted() ? T().deletedNote : T().bannedNote; }
export function listDocs(path) {
  return token().then(function (tk) {
    if (!tk) throw new Error('NO_AUTH');
    return fetch(fsDocs(path) + '?pageSize=300&key=' + encodeURIComponent(FIREBASE.apiKey),
      { headers: { Authorization: 'Bearer ' + tk } });
  }).then(function (r) {
    if (r.status === 404) return { documents: [] };
    if (!r.ok) return r.text().then(function (b) { throw new Error(fsErr(r.status, b)); });
    return r.json();
  }).then(function (j) {
    return (j.documents || []).map(function (d) {
      return { id: String(d.name || '').split('/').pop(), data: d };
    });
  });
}
export function setBanned(uid, on) {
  if (!isAdmin() || !uid || uid === ME.uid) return;
  fsWrite('users/' + encodeURIComponent(uid), { banned: fBool(!!on) }, ['banned']).then(function () {
    for (var i = 0; i < ADU.list.length; i++) if (ADU.list[i].id === uid) ADU.list[i].banned = !!on;
    ADU.open = '';
    renderAdminUsers();
    toast(on ? T().banSaved : T().unbanSaved);
  }).catch(function (e) {
    toast(T().banFail + ' ' + String((e && e.message) || e));
  });
}
function purgeMember(uid) {
  var rep = { comments: 0, following: 0, followers: 0, doc: false, tomb: false, fails: [] };
  var fail = function (what, e) { rep.fails.push(what + ': ' + String((e && e.message) || e)); };
  var me = 'users/' + encodeURIComponent(uid);
  var chain = Promise.resolve();
  (state.titles || []).forEach(function (x) {
    var tid = x.id;
    chain = chain.then(function () {
      return listDocs('titles/' + encodeURIComponent(tid) + '/comments').then(function (list) {
        var mine = list.filter(function (c) {
          var f = (c.data.fields || {}).uid;
          return f && f.stringValue === uid;
        });
        return mine.reduce(function (p, c) {
          return p.then(function () {
            return fsDelete('titles/' + encodeURIComponent(tid) + '/comments/' + encodeURIComponent(c.id))
              .then(function () { rep.comments++; }, function (e) { fail('comment ' + c.id, e); });
          });
        }, Promise.resolve());
      }, function (e) { fail('comments of ' + tid, e); });
    });
  });
  chain = chain.then(function () {
    return listDocs(me + '/following').then(function (list) {
      return list.reduce(function (p, d) {
        return p.then(function () {
          return fsDelete('users/' + encodeURIComponent(d.id) + '/followers/' + encodeURIComponent(uid))
            .then(function () { rep.followers++; }, function (e) { fail('their followers entry ' + d.id, e); })
            .then(function () { return fsDelete(me + '/following/' + encodeURIComponent(d.id)); })
            .then(function () { rep.following++; }, function (e) { fail('following ' + d.id, e); });
        });
      }, Promise.resolve());
    }, function (e) { fail('following list', e); });
  });
  chain = chain.then(function () {
    return listDocs(me + '/followers').then(function (list) {
      return list.reduce(function (p, d) {
        return p.then(function () {
          return fsDelete(me + '/followers/' + encodeURIComponent(d.id))
            .then(function () { rep.followers++; }, function (e) { fail('follower ' + d.id, e); });
        });
      }, Promise.resolve());
    }, function (e) { fail('followers list', e); });
  });
  chain = chain.then(function () {
    return fsDelete(me).then(function () { rep.doc = true; }, function (e) { fail('account document', e); });
  }).then(function () {
    return fsWrite(me, {
      uid: fstr(uid), deleted: fBool(true), banned: fBool(true), deletedAt: fstr(new Date().toISOString())
    }, ['uid', 'deleted', 'banned', 'deletedAt']).then(function () { rep.tomb = true; }, function (e) { fail('tombstone', e); });
  }).then(function () {
    ADU.list = ADU.list.filter(function (u) { return u.id !== uid; });
    ADU.open = '';
    renderAdminUsers();
    return rep;
  });
  return chain;
}
export function confirmPurge(uid) {
  if (!isAdmin() || !uid || uid === ME.uid) return;
  confirmBox({
    title: T().purgeTitle, body: T().purgeBody, ok: T().purgeOk, danger: true,
    done: function () {
      toast(T().purgeWorking);
      purgeMember(uid).then(function (rep) {
        var line = T().purgeDone.replace('{c}', num(rep.comments)).replace('{f}', num(rep.following)).replace('{r}', num(rep.followers));
        toast(rep.fails.length ? line + ' ' + T().purgeFail + ' ' + rep.fails.slice(0, 2).join(' | ') : line);
      });
    }
  });
}

/* ---------- stage 18: honest counters, and two kinds of notification ----------
   The follower counter is the one number a non-owner may touch, and only by one
   at a time, so it drifts: a target with no followersCount field, or a write the
   rules refuse, leaves it at zero while the follow link is real. The followers
   subcollection is the truth, and only its owner may read it, so the owner's own
   client recounts it on every load and writes the real number. */
function countAll(path) {
  var total = 0;
  var page = function (next) {
    return token().then(function (tk) {
      if (!tk) throw new Error('NO_AUTH');
      return fetch(fsDocs(path) + '?pageSize=300&key=' + encodeURIComponent(FIREBASE.apiKey) +
        (next ? '&pageToken=' + encodeURIComponent(next) : ''),
        { headers: { Authorization: 'Bearer ' + tk } });
    }).then(function (r) {
      if (r.status === 404) return { documents: [] };
      if (!r.ok) return r.text().then(function (b) { throw new Error(fsErr(r.status, b)); });
      return r.json();
    }).then(function (j) {
      total += (j.documents || []).length;
      if (j.nextPageToken && total < 3000) return page(j.nextPageToken);
      return total;
    });
  };
  return page('');
}
export function recountMine() {
  if (!ME.uid || RECOUNTING || (DOC && DOC.deleted)) return Promise.resolve(false);
  setRECOUNTING(true);
  return Promise.all([countAll('users/' + encodeURIComponent(ME.uid) + '/followers'),
                      countAll('users/' + encodeURIComponent(ME.uid) + '/following')])
    .then(function (n) {
      setRECOUNTING(false);
      setDOC(DOC || {});
      var f = n[0], g = n[1];
      var wasF = Number(DOC.followersCount || 0), wasG = Number(DOC.followingCount || 0);
      DOC.followersCount = f; DOC.followingCount = g;
      if (f === wasF && g === wasG) return false;
      return fsWrite('users/' + encodeURIComponent(ME.uid),
        { followersCount: fnum(f), followingCount: fnum(g) }, ['followersCount', 'followingCount'])
        .then(function () {
          var v = document.body.getAttribute('data-view');
          if (v === 'user' && SOC.uid === ME.uid) viewUser(ME.uid);
          else if (v === 'following') viewFollowing();
          return true;
        }, function () { return false; });
    }, function () { setRECOUNTING(false); return false; });
}
/* a deleted title must not stay in anyone's list: the same fan-out shape the
   chapter notice uses, one write per member whose array still holds the id */
export function sweepTitleFromLists(id) {
  var rep = { lists: 0, fails: [] };
  return listDocs('users').then(function (users) {
    var owners = users.filter(function (u) {
      var f = u.data.fields || {};
      var vals = f.lists && f.lists.arrayValue ? (f.lists.arrayValue.values || []) : [];
      return vals.some(function (v) { return v.stringValue === id; });
    });
    return owners.reduce(function (p, u) {
      return p.then(function () {
        var f = u.data.fields || {};
        var vals = f.lists && f.lists.arrayValue ? (f.lists.arrayValue.values || []) : [];
        var kept = vals.map(function (v) { return v.stringValue; }).filter(function (x) { return x !== id; });
        return fsWrite('users/' + encodeURIComponent(u.id), { lists: farr(kept) }, ['lists'])
          .then(function () { rep.lists++; },
                function (e) { rep.fails.push(u.id + ': ' + String((e && e.message) || e)); });
      });
    }, Promise.resolve()).then(function () { return rep; });
  }, function (e) {
    rep.fails.push('users: ' + String((e && e.message) || e));
    return rep;
  });
}

/* Anything keyed by a title id is checked against the titles that actually came
   back. A stale entry disappears on the next open even if no fan-out ever
   reached this member, which is what makes a delete feel immediate. */
export function pruneStale() {
  /* only against a catalogue that actually came back: an empty or failed read is
     not evidence that a title was deleted, and must never wipe saved data */
  if (!state.loaded || state.failed || !(state.titles || []).length) return false;
  var ids = {}, changed = false;
  (state.titles || []).forEach(function (t) { ids[t.id] = true; });
  var keep = function (id) { return !!ids[id]; };
  if (isArr(state.list)) {
    var kept = state.list.filter(keep);
    if (kept.length !== state.list.length) { state.list = kept; changed = true; lsSet('kader.list', JSON.stringify(kept)); }
  }
  if (DOC && isArr(DOC.lists)) {
    var dl = DOC.lists.filter(keep);
    if (dl.length !== DOC.lists.length) { DOC.lists = dl; changed = true; }
  }
  if (DOC && DOC.progress) {
    Object.keys(DOC.progress).forEach(function (k) { if (!ids[k]) { delete DOC.progress[k]; changed = true; } });
  }
  var last = lsJSON('kader.last', null, isObj);
  if (last && last.id && !ids[last.id]) { lsDel('kader.last'); changed = true; }
  if (changed && ME.uid) syncDoc();
  return changed;
}