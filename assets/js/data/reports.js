/* KADER / data/reports.js
   reports: submitting one, the queue, and resolving it

   Split out of the single assets/js/app-37.js in build 38. The code is the
   same code: the split added the import and export lines, the setters at the end,
   and turned a write from another module into a setter call. */
import { T, name } from '../core/i18n.js';
import { L } from '../core/router.js';
import { CMT, ME, REP, REPORTED, REPORTS, state } from '../core/state.js';
import { $, byId, esc, formBox, num, toast } from '../ui/dom.js';
import { adminGateHtml } from '../views/admin.js';
import { photoUrl } from '../views/settings.js';
import { fStr, fsCreate, fsDelete, fsPatch, fstr } from './firestore.js';
import { blockedNote, blockedNow, listDocs } from './moderation.js';
import { getUser, isAdmin } from './roles.js';

function reportFormHtml() {
  var t = T();
  var reasons = [['insult', t.repInsult], ['rights', t.repRights], ['data', t.repData], ['other', t.repOther]];
  return '<div class="repform">' +
    '<span class="setlbl">' + esc(t.repReason) + '</span>' +
    '<div class="rep-opts">' + reasons.map(function (r, i) {
      return '<label class="rep-opt"><input type="radio" name="rep" value="' + r[0] + '"' + (i === 0 ? ' checked' : '') + '>' +
        '<span>' + esc(r[1]) + '</span></label>';
    }).join('') + '</div>' +
    '<div class="field" style="margin-top:12px"><label for="rep-note">' + esc(t.repNote) + '</label>' +
      '<textarea id="rep-note" rows="3" maxlength="300"></textarea></div>' +
  '</div>';
}
export function openCommentReport(cid) {
  var t = T();
  if (!ME.uid) { toast(t.repSignIn); location.hash = '#/' + state.lang + '/account'; return; }
  if (blockedNow()) { toast(blockedNote()); return; }
  if (REPORTED['c:' + cid]) { toast(t.repAlreadyC); return; }
  var c = null;
  for (var i = 0; i < CMT.list.length; i++) if (CMT.list[i].id === cid) c = CMT.list[i];
  if (!c) return;
  formBox(reportFormHtml(), t.repSend, t.adminCancel, function () {
    var picked = document.querySelector('input[name="rep"]:checked');
    var note = document.getElementById('rep-note');
    var tt = byId(CMT.id) || {};
    fsCreate(REPORTS, {
      uid: fstr(ME.uid),
      titleId: fstr(CMT.id),
      titleName: fstr(state.lang === 'en' ? (tt.en || tt.ar || '') : (tt.ar || tt.en || '')),
      commentId: fstr(cid),
      commentText: fstr(String(c.text || '').slice(0, 240)),
      commentUid: fstr(c.uid || ''),
      reason: fstr(picked ? picked.value : 'other'),
      note: fstr(note ? String(note.value || '').slice(0, 300) : ''),
      at: fstr(new Date().toISOString()),
      status: fstr('open')
    }).then(function () {
      REPORTED['c:' + cid] = true;
      try { localStorage.setItem('kader.reported', JSON.stringify(REPORTED)); } catch (e) {}
      toast(t.repDone);
    }).catch(function (e) { toast(t.repFail + ' ' + String((e && e.message) || e)); });
  });
}
export function openReport(titleId) {
  var t = T();
  if (!ME.uid) { toast(t.repSignIn); location.hash = '#/' + state.lang + '/account'; return; }
  if (blockedNow()) { toast(blockedNote()); return; }
  if (REPORTED[titleId]) { toast(t.repAlready); return; }
  formBox(reportFormHtml(), t.repSend, t.adminCancel, function () { submitReport(titleId); });
}
function submitReport(titleId) {
  var t = T();
  var picked = document.querySelector('input[name="rep"]:checked');
  var note = document.getElementById('rep-note');
  var tt = byId(titleId) || {};
  var fields = {
    uid: fstr(ME.uid),
    titleId: fstr(titleId),
    titleName: fstr(state.lang === 'en' ? (tt.en || tt.ar || '') : (tt.ar || tt.en || '')),
    reason: fstr(picked ? picked.value : 'other'),
    note: fstr(note ? String(note.value || '').slice(0, 300) : ''),
    at: fstr(new Date().toISOString()),
    status: fstr('open')
  };
  fsCreate(REPORTS, fields).then(function () {
    REPORTED[titleId] = true;
    try { localStorage.setItem('kader.reported', JSON.stringify(REPORTED)); } catch (e) {}
    toast(t.repDone);
  }).catch(function (e) {
    toast(t.repFail + ' ' + String((e && e.message) || e));
  });
}
function reasonLabel(r) {
  var t = T();
  return r === 'insult' ? t.repInsult : r === 'rights' ? t.repRights : r === 'data' ? t.repData : t.repOther;
}
export function loadReports() {
  REP.busy = true;
  return listDocs(REPORTS).then(function (rows) {
    REP.list = rows.map(function (r) {
      var f = r.data.fields || {}, o = { id: r.id };
      Object.keys(f).forEach(function (k) { o[k] = f[k].stringValue || (f[k].booleanValue ? true : ''); });
      return o;
    }).sort(function (a, b) { return String(b.at || '').localeCompare(String(a.at || '')); });
    REP.busy = false; REP.fail = false;
    return REP.list;
  }).catch(function () { REP.busy = false; REP.fail = true; return []; });
}
function openReports() { return REP.list.filter(function (r) { return r.status !== 'resolved'; }).length; }
function repRowsHtml() {
  var t = T();
  if (REP.busy) return '<div class="skelgrid">' + [0, 1].map(function () { return '<div class="urow skel"><i></i></div>'; }).join('') + '</div>';
  if (REP.fail) return '<div class="frame state" style="margin-top:12px"><span class="kick">ERR</span><b>' + esc(t.reportsFail) + '</b></div>';
  if (!REP.list.length) return '<div class="frame state" style="margin-top:12px"><span class="kick">EMPTY</span><b>' + esc(t.reportsEmpty) + '</b><p>' + esc(t.reportsEmptyLine) + '</p></div>';
  return '<div class="replist">' + REP.list.map(function (r) {
    var person = (REP.people && REP.people[r.uid]) || null;
    var who = (person && person.name) || t.repUnknown;
    var ini = String(who).trim().charAt(0).toUpperCase() || '?';
    var photo = person && person.photoUrl ? person.photoUrl : '';
    var known = r.titleId && state.loaded && !state.failed ? byId(r.titleId) : null;
    var titleName = r.titleName || (known ? name(known) : '');
    var gone = !!(r.titleId && state.loaded && !state.failed && !known);
    return '<div class="rep-row' + (r.status === 'resolved' ? ' done' : '') + '">' +
      '<div class="rep-who">' +
        '<span class="av' + (photo ? ' has' : '') + '"' + (r.uid ? ' title="' + esc(r.uid) + '"' : '') + '>' +
          (photo ? '<img src="' + esc(photo) + '" alt="">' : esc(ini)) + '</span>' +
        '<span class="rep-wn"><b>' + esc(who) + (person && person.handle ? '<span class="hnd" dir="ltr">@' + esc(person.handle) + '</span>' : '') + '</b>' +
          '<small>' + esc(reasonLabel(r.reason)) + ' · <span class="n">' + esc(String(r.at || '').slice(0, 10)) + '</span></small></span>' +
        (r.status === 'resolved' ? '<span class="rl">' + esc(t.reportsResolved) + '</span>' : '') +
      '</div>' +
      (titleName || gone
        ? '<div class="rep-t">' + (titleName ? esc(titleName) : '') +
          (gone ? (titleName ? ' ' : '') + '<span class="rl rl-ban">' + esc(t.notifTitleGone) + '</span>' : (titleName ? '' : esc('—'))) + '</div>'
        : '') +
      (r.commentText ? '<p class="rep-quote">' + esc(r.commentText) + '</p>' : '') +
      (r.note ? '<p class="rep-note">' + esc(r.note) + '</p>' : '') +
      '<div class="rep-acts">' +
        (r.status === 'resolved' ? '' : '<button class="btn ghost sm" type="button" data-repres="' + esc(r.id) + '">' + esc(t.reportsResolve) + '</button>') +
        '<button class="btn ghost sm danger" type="button" data-repdel="' + esc(r.id) + '">' + esc(t.reportsDelete) + '</button>' +
      '</div></div>';
  }).join('') + '</div>';
}
function loadReportPeople() {
  REP.people = REP.people || {};
  var uids = {};
  REP.list.forEach(function (r) { if (r.uid && !REP.people[r.uid]) uids[r.uid] = true; });
  var list = Object.keys(uids);
  if (!list.length) return Promise.resolve(REP.people);
  return Promise.all(list.map(function (u) {
    return getUser(u).then(function (p) { REP.people[u] = p || { name: '', photoUrl: '' }; },
                           function () { REP.people[u] = { name: '', photoUrl: '' }; });
  })).then(function () { return REP.people; });
}
export function viewAdminReports() {
  var box = $('view-admin'), t = T();
  if (!box) return;
  if (!isAdmin()) { box.innerHTML = adminGateHtml(); return; }
  box.innerHTML = '<a class="back" href="' + L('/admin') + '">' +
      '<svg class="ico flip" aria-hidden="true"><use href="#i-chev"/></svg>' + esc(t.adminTitle) + '</a>' +
    '<div class="lbl" style="margin-top:16px"><b>' + esc(t.reportsTitle) + '</b>' +
      '<span class="chip" style="pointer-events:none">' + esc(num(openReports())) + '</span></div>' +
    '<div id="rep-rows" style="margin-top:12px">' + repRowsHtml() + '</div>';
  loadReports().then(function () {
    return loadReportPeople();
  }).then(function () {
    var rows = $('rep-rows');
    if (rows) rows.innerHTML = repRowsHtml();
    var chip = box.querySelector('.lbl .chip');
    if (chip) chip.textContent = num(openReports());
    paintReportsLink();
  });
}
export function resolveReport(id) {
  fsPatch(REPORTS + '/' + encodeURIComponent(id), { status: fStr('resolved') }, ['status']).then(function () {
    for (var i = 0; i < REP.list.length; i++) if (REP.list[i].id === id) REP.list[i].status = 'resolved';
    var rows = $('rep-rows'); if (rows) rows.innerHTML = repRowsHtml();
    paintReportsLink();
    toast(T().reportsDone);
  }).catch(function (e) { toast(String((e && e.message) || e)); });
}
export function deleteReport(id) {
  fsDelete(REPORTS + '/' + encodeURIComponent(id)).then(function () {
    REP.list = REP.list.filter(function (r) { return r.id !== id; });
    var rows = $('rep-rows'); if (rows) rows.innerHTML = repRowsHtml();
    paintReportsLink();
    toast(T().reportsDeleted);
  }).catch(function (e) { toast(String((e && e.message) || e)); });
}
export function paintReportsLink() {
  var n = openReports();
  var el = $('rep-n-chip');
  if (el) {
    if (n > 0) { el.removeAttribute('hidden'); el.textContent = String(n); } else el.setAttribute('hidden', '');
  }
  var head = document.querySelector('#view-admin .lbl .chip');
  if (head && document.body.getAttribute('data-view') === 'admin') head.textContent = num(n);
}