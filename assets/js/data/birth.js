/* KADER / data/birth.js
   the birth date: age and checks

   Split out of the single assets/js/app-37.js in build 38. The code is the
   same code: the split added the import and export lines, the setters at the end,
   and turned a write from another module into a setter call. */
import { FIREBASE } from '../core/config.js';
import { T } from '../core/i18n.js';
import { DOC, ME, state } from '../core/state.js';
import { esc, num } from '../ui/dom.js';
import { fieldVal, fsDocs, fsGet } from './firestore.js';

export var BIRTH = { date: '', pub: true, loaded: false, busy: false };
export function birthAge(str) {
  var m = String(str || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return 0;
  var b = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  if (isNaN(b.getTime())) return 0;
  var now = new Date(), a = now.getFullYear() - b.getFullYear();
  var md = now.getMonth() - b.getMonth();
  if (md < 0 || (md === 0 && now.getDate() < b.getDate())) a--;
  return a < 0 ? 0 : a;
}
export function checkBirth(y, m, d) {
  var t = T();
  y = parseInt(y, 10); m = parseInt(m, 10); d = parseInt(d, 10);
  if (!y || !m || !d || m < 1 || m > 12 || d < 1 || d > 31) return { ok: false, msg: t.birthBad };
  var dt = new Date(y, m - 1, d);
  if (dt.getFullYear() !== y || dt.getMonth() !== m - 1 || dt.getDate() !== d) return { ok: false, msg: t.birthBad };
  var now = new Date();
  if (dt.getTime() > now.getTime()) return { ok: false, msg: t.birthFuture };
  var age = birthAge(y + '-' + (m < 10 ? '0' : '') + m + '-' + (d < 10 ? '0' : '') + d);
  if (age < 13) return { ok: false, msg: t.birthYoung };
  if (age > 100) return { ok: false, msg: t.birthOld };
  return { ok: true, date: y + '-' + (m < 10 ? '0' : '') + m + '-' + (d < 10 ? '0' : '') + d, age: age };
}
/* the owner's own date, read from the private document when it is not public */
export function loadBirth() {
  if (!ME.uid) { BIRTH = { date: '', pub: true, loaded: true, busy: false }; return Promise.resolve(BIRTH); }
  if (DOC && DOC.birthDate) { BIRTH = { date: DOC.birthDate, pub: true, loaded: true, busy: false }; return Promise.resolve(BIRTH); }
  return fsGet(fsDocs('users/' + encodeURIComponent(ME.uid) + '/private/birth') + '?key=' + encodeURIComponent(FIREBASE.apiKey))
    .then(function (j) {
      var d = j && j.fields && j.fields.date ? fieldVal(j.fields.date) : '';
      BIRTH = { date: d || '', pub: false, loaded: true, busy: false };
      return BIRTH;
    }, function () { BIRTH = { date: '', pub: false, loaded: true, busy: false }; return BIRTH; });
}
export function birthLine(u, self) {
  var t = T(), d = self ? (BIRTH.date || (u && u.birthDate) || '') : ((u && u.birthDate) || '');
  if (!d) return self ? '<span class="bday none">' + esc(t.birthNone) + '</span>' : '';
  return '<span class="bday">' + esc(t.birth) + ' <span class="n" dir="ltr">' + esc(d) + '</span>' +
    ' · ' + esc(t.birthAge) + ' <span class="n" dir="ltr">' + esc(String(birthAge(d))) + '</span> ' + esc(t.birthYears) + '</span>';
}
export function birthFieldsHtml() {
  var t = T(), d = String(BIRTH.date || '').split('-');
  var y = d[0] || '', m = d[1] || '', dd = d[2] || '';
  function num(id, label, val, max) {
    return '<label class="bf"><span>' + esc(label) + '</span>' +
      '<input id="' + id + '" type="text" inputmode="numeric" maxlength="' + max + '" dir="ltr" value="' + esc(val) + '"></label>';
  }
  return '<div class="brow">' + num('s-bd-d', t.day, dd, 2) + num('s-bd-m', t.month, m, 2) + num('s-bd-y', t.year, y, 4) + '</div>';
}
export function fmtDay(d) {
  if (!d || isNaN(d.getTime())) return '';
  var t = T(), m = d.getMonth() + 1, day = d.getDate();
  return state.lang === 'ar'
    ? String(day) + '/' + String(m) + '/' + String(d.getFullYear())
    : String(day) + '/' + String(m) + '/' + String(d.getFullYear());
}
/* ---------- setters ----------
   An imported binding is read-only, so a module that changes one of these
   values calls the setter that owns it instead of assigning it directly.
   The setter returns the value it stored, so `var seq = ++VIEW_SEQ` became
   `var seq = setVIEW_SEQ(VIEW_SEQ + 1)` and keeps the same meaning. */
export function setBIRTH(v) { BIRTH = v; return v; }
