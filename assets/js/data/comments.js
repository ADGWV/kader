/* KADER / data/comments.js
   comments: the collection read, the mapping, and the per-title load

   Split out of the single assets/js/app-37.js in build 38. The code is the
   same code: the split added the import and export lines, the setters at the end,
   and turned a write from another module into a setter call. */
import { FIREBASE } from '../core/config.js';
import { T, name } from '../core/i18n.js';
import { CMT, PROF, isArr, setCMT, state } from '../core/state.js';
import { esc } from '../ui/dom.js';
import { renderComments } from '../views/title.js';
import { token } from './auth.js';
import { fieldVal, fsDocs, fsGet } from './firestore.js';
import { fmtDate } from './reader.js';
import { titleHref } from './slugs.js';

function fetchCommentsFor(id) {
  return token().then(function (tk) {
    if (!tk) return [];
    return fetch(commentsUrl(id), { headers: { Authorization: 'Bearer ' + tk } })
      .then(function (r) { return r.ok ? r.json() : { documents: [] }; })
      .then(function (j) { return (j.documents || []).map(mapComment); });
  }).catch(function () { return []; });
}
/* the newest few titles only: a profile shows a handful of recent comments,
   it does not page the whole catalogue */
export function loadProfileComments(uid) {
  var hit = PROF.cache[uid];
  if (hit) { PROF.cmts = hit; PROF.busy = false; paintProfileComments(); return Promise.resolve(hit); }
  PROF.cmts = null; PROF.busy = true;
  paintProfileComments();
  var titles = (state.list || []).slice().sort(function (a, b) {
    return String(b.updated || '').localeCompare(String(a.updated || ''));
  }).slice(0, 6);
  return Promise.all(titles.map(function (t) {
    return fetchCommentsFor(t.id).then(function (cs) {
      return cs.map(function (c) { c._t = t; return c; });
    });
  })).then(function (groups) {
    var all = [];
    groups.forEach(function (g) { all = all.concat(g); });
    PROF.cmts = all.filter(function (c) { return c.uid === uid; })
      .sort(function (a, b) { return String(b.at || '').localeCompare(String(a.at || '')); })
      .slice(0, 5);
    PROF.cache[uid] = PROF.cmts;
    PROF.busy = false;
    paintProfileComments();
    return PROF.cmts;
  }, function () { PROF.busy = false; paintProfileComments(); return []; });
}
export function paintProfileComments() {
  var t = T(), boxes = document.querySelectorAll('[data-pcmts]');
  if (!boxes.length) return;
  var html;
  if (PROF.busy) {
    html = '<div class="skelgrid">' + [0, 1].map(function () { return '<div class="urow skel"><i></i></div>'; }).join('') + '</div>';
  } else if (!PROF.cmts || !PROF.cmts.length) {
    html = '<div class="frame state sm"><b>' + esc(t.profNone) + '</b></div>';
  } else {
    html = PROF.cmts.map(function (c) {
    var id = c._t ? c._t.id : '', ttl = c._t ? name(c._t) : '';
    return '<a class="pcmt" href="' + titleHref(id) + '">' +
      '<b class="pcmt-t">' + esc(ttl) + '</b>' +
      '<p>' + esc(String(c.text || '').slice(0, 140)) + '</p>' +
      '<small class="n">' + esc(fmtDate(c.at) || '') + '</small></a>';
    }).join('');
  }
  for (var i = 0; i < boxes.length; i++) boxes[i].innerHTML = html;
}
export function mapComment(doc) {
  var f = doc.fields || {}, o = {}, k;
  for (k in f) o[k] = fieldVal(f[k]);
  o.id = String(doc.name || '').split('/').pop();
  o.likes = isArr(o.likes) ? o.likes : [];
  return o;
}
function commentsUrl(id) {
  return fsDocs('titles/' + encodeURIComponent(id) + '/comments') + '?pageSize=50&key=' + encodeURIComponent(FIREBASE.apiKey);
}
export function loadComments(id) {
  setCMT({ id: id, list: [], busy: true, fail: false, draft: CMT.id === id ? CMT.draft : '', editing: '', reply: CMT.id === id ? CMT.reply : null, open: CMT.id === id ? CMT.open : {} });
  renderComments();
  fsGet(commentsUrl(id)).then(function (j) {
    if (CMT.id !== id) return;
    CMT.list = (j.documents || []).map(mapComment).sort(function (a, b) {
      return String(b.at || '').localeCompare(String(a.at || ''));
    });
    CMT.busy = false;
    renderComments();
  }, function () {
    if (CMT.id !== id) return;
    CMT.busy = false; CMT.fail = true;
    renderComments();
  });
}