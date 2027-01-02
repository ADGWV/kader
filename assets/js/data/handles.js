/* KADER / data/handles.js
   the @handle: suggestion, validation, claim, and the monthly quota

   Split out of the single assets/js/app-37.js in build 38. The code is the
   same code: the split added the import and export lines, the setters at the end,
   and turned a write from another module into a setter call. */
import { FIREBASE } from '../core/config.js';
import { T } from '../core/i18n.js';
import { DOC, HCHK, ME, SETX, setDOC } from '../core/state.js';
import { $, toast } from '../ui/dom.js';
import { paintOwnViews } from '../views/profile.js';
import { viewSettings } from '../views/settings.js';
import { token } from './auth.js';
import { fmtDay } from './birth.js';
import { fInt, fmap, fsDocs, fsErr, fsWrite, fstr, fts } from './firestore.js';
import { selfUser } from './roles.js';

export var HANDLE_RE = /^[A-Za-z][A-Za-z0-9_]{2,19}$/;
function handleKey(h) { return String(h || '').replace(/^@/, '').toLowerCase(); }
/* a first suggestion from the display name: Omar Shadow -> Omar_Shadow */
export function suggestHandle(nm) {
  var v = String(nm || '').trim().split(/\s+/).filter(Boolean)
    .map(function (w) { return w.charAt(0).toUpperCase() + w.slice(1).toLowerCase(); })
    .join('_').replace(/[^A-Za-z0-9_]/g, '');
  if (!v) return '';
  if (!/^[A-Za-z]/.test(v)) v = 'u' + v;
  if (v.length < 3) v = v + '_kader';
  return v.slice(0, 20);
}
var HANDLE_RESERVED = { admin: 1, kader: 1, support: 1, root: 1, api: 1, www: 1, help: 1, system: 1,
  mod: 1, owner: 1, staff: 1, official: 1, me: 1, settings: 1, account: 1, profile: 1, login: 1, signup: 1 };
function validHandle(h) {
  var v = String(h || '').replace(/^@/, '');
  return HANDLE_RE.test(v) && !HANDLE_RESERVED[handleKey(v)];
}
export function fsCreateId(coll, id, fields) {
  return token().then(function (tk) {
    if (!tk) throw new Error('NO_AUTH');
    return fetch(fsDocs(coll) + '?documentId=' + encodeURIComponent(id) + '&key=' + encodeURIComponent(FIREBASE.apiKey), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tk },
      body: JSON.stringify({ fields: fields })
    });
  }).then(function (r) {
    if (!r.ok) return r.text().then(function (b) { throw new Error(fsErr(r.status, b)); });
    return r.json();
  });
}
function getUsername(h) {
  return token().then(function (tk) {
    if (!tk) return null;
    return fetch(fsDocs('usernames/' + encodeURIComponent(handleKey(h))) + '?key=' + encodeURIComponent(FIREBASE.apiKey),
      { headers: { Authorization: 'Bearer ' + tk } });
  }).then(function (r) {
    if (!r || r.status === 404) return null;
    if (!r.ok) return null;
    return r.json();
  }).then(function (j) {
    if (!j) return null;
    var f = j.fields || {};
    return { uid: f.uid ? f.uid.stringValue : '', handle: f.handle ? f.handle.stringValue : '' };
  });
}
/* one document per handle, created with a document id, so the database itself
   refuses a second person taking the same one */
function claimHandle(h) {
  var v = String(h || '').replace(/^@/, '').trim();
  var t = T();
  if (!validHandle(v)) return Promise.reject(new Error(t.handleBad));
  var q = handleQuota();
  if (!q.unlimited && q.left <= 0) return Promise.reject(new Error(t.hqNone));
  var now = new Date(), key = monthKey(now), count = q.used + 1;
  var endIso = nextMonthStart(now).toISOString();
  return fsCreateId('usernames', handleKey(v), { uid: fstr(ME.uid), handle: fstr(v), at: fstr(now.toISOString()) })
    .then(function () {
      return fsWrite('users/' + encodeURIComponent(ME.uid), {
        handle: fstr(v),
        handleChanges: fmap({ period: fstr(key), count: fInt(count), periodEnd: fts(endIso) })
      }, ['handle', 'handleChanges']);
    })
    .then(function () {
      setDOC(DOC || {});
      DOC.handle = v;
      DOC.handleChanges = { period: key, count: count, periodEnd: endIso };
      return v;
    });
}
/* ---- monthly handle changes, counted by role ---- */
var HANDLE_LIMITS = { admin: 0, mod: 6, publisher: 4, member: 2 };
function roleLimit(role) {
  var r = String(role || '');
  return HANDLE_LIMITS.hasOwnProperty(r) ? HANDLE_LIMITS[r] : 2;
}
function monthKey(d) {
  var x = d || new Date();
  return x.getFullYear() + '-' + (x.getMonth() < 9 ? '0' : '') + (x.getMonth() + 1);
}
function nextMonthStart(d) {
  var x = d || new Date();
  return new Date(x.getFullYear(), x.getMonth() + 1, 1, 0, 0, 0, 0);
}
export function handleQuota() {
  var me = selfUser() || {};
  var role = (me && me.role) || (DOC && DOC.role) || '';
  var lim = roleLimit(role), unlimited = lim === 0;
  var now = new Date(), key = monthKey(now);
  var hc = (DOC && DOC.handleChanges) || {};
  var same = String(hc.period || '') === key;
  var used = same ? Number(hc.count || 0) || 0 : 0;
  var end = (same && hc.periodEnd) ? new Date(hc.periodEnd) : nextMonthStart(now);
  if (isNaN(end.getTime())) end = nextMonthStart(now);
  return { role: role, limit: lim, unlimited: unlimited, used: used,
    left: unlimited ? Infinity : Math.max(0, lim - used), period: key, periodEnd: end };
}
export function quotaOf(u) {
  var lim = roleLimit(u && u.role), hc = (u && u.handleChanges) || {}, key = monthKey(new Date());
  var used = String(hc.period || '') === key ? (Number(hc.count || 0) || 0) : 0;
  return { limit: lim, unlimited: lim === 0, used: used, left: lim === 0 ? Infinity : Math.max(0, lim - used) };
}
export function quotaLine(q) {
  var t = T();
  if (q.unlimited) return t.hqUnlimited;
  if (q.left <= 0) return t.hqNone + ' ' + t.hqBack.replace('{d}', fmtDay(q.periodEnd));
  if (q.left === 1) return t.hqOne;
  if (q.left === 2) return t.hqTwo;
  return t.hqMany.replace('{n}', String(q.left));
}
/* a handle in the address resolves to its owner; anything else is a uid */
export function resolveProfile(x) {
  var v = String(x || ''), bare = v.replace(/^@/, '');
  if (!HANDLE_RE.test(bare)) return Promise.resolve(v);
  return getUsername(bare).then(function (r) { return (r && r.uid) ? r.uid : v; }, function () { return v; });
}
export function saveHandle() {
  var el = $('s-handle');
  if (!el || !ME.uid) return;
  var v = String(el.value || '').replace(/^@/, '').trim(), t = T();
  if (!validHandle(v)) { SETX.msg = t.handleBad; SETX.bad = true; viewSettings(); return; }
  if (DOC && DOC.handle && handleKey(DOC.handle) === handleKey(v)) { SETX.msg = t.handleSaved; SETX.bad = false; viewSettings(); return; }
  var btn = $('set-handle');
  if (btn) { btn.disabled = true; btn.textContent = t.working; }
  claimHandle(v).then(function () {
    SETX.msg = t.handleSaved; SETX.bad = false;
    viewSettings();
  }, function (e) {
    var m = String((e && e.message) || e);
    SETX.msg = /409|ALREADY_EXISTS|already exists/i.test(m) ? t.handleTaken
      : (/403|PERMISSION_DENIED/i.test(m) ? t.handleNeedsRules : t.handleFail + ' ' + m);
    SETX.bad = true;
    viewSettings();
  });
}
export function checkHandle(v) {
  var msg = $('s-hmsg'), t = T();
  if (!msg) return;
  v = String(v || '').replace(/^@/, '').trim();
  HCHK.v = v;
  if (!v) { msg.textContent = t.handleHint; msg.className = 'setnote'; return; }
  if (!validHandle(v)) { msg.textContent = t.handleBad; msg.className = 'setnote bad'; return; }
  if (DOC && DOC.handle && handleKey(DOC.handle) === handleKey(v)) { msg.textContent = '@' + DOC.handle; msg.className = 'setnote'; return; }
  msg.textContent = t.working; msg.className = 'setnote';
  clearTimeout(HCHK.t);
  HCHK.t = setTimeout(function () {
    getUsername(v).then(function (r) {
      if (HCHK.v !== v) return;
      var cur = $('s-hmsg');
      if (!cur) return;
      if (r) { cur.textContent = t.handleTaken; cur.className = 'setnote bad'; }
      else { cur.textContent = t.handleFree; cur.className = 'setnote ok'; }
    }, function () {
      var cur = $('s-hmsg');
      if (cur && HCHK.v === v) { cur.textContent = t.handleHint; cur.className = 'setnote'; }
    });
  }, 450);
}
export function claimFromCard(h) {
  var t = T();
  if (!ME.uid) return;
  var btn = document.querySelector('[data-claim]');
  if (btn) { btn.disabled = true; btn.textContent = t.working; }
  claimHandle(h).then(function () {
    toast(t.handleSaved);
    paintOwnViews();
  }, function (e) {
    var m = String((e && e.message) || e);
    var why = /409|ALREADY_EXISTS|already exists/i.test(m) ? t.handleTaken
      : (/403|PERMISSION_DENIED/i.test(m) ? t.handleNeedsRules : t.handleFail + ' ' + m);
    if (btn) { btn.disabled = false; btn.textContent = '@' + h; }
    toast(why);
    var box = document.querySelector('.hprompt');
    if (box) {
      var p = box.querySelector('.hmsg');
      if (!p) { p = document.createElement('p'); p.className = 'hmsg bad'; box.appendChild(p); }
      p.textContent = why;
    }
  });
}