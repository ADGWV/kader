/* KADER / ui/dom.js
   small DOM helpers: get, escape, number formatting, toast, clipboard, forms

   Split out of the single assets/js/app-37.js in build 38. The code is the
   same code: the split added the import and export lines, the setters at the end,
   and turned a write from another module into a setter call. */
import { T, name } from '../core/i18n.js';
import { ADX, MODAL, MODAL_BACK, PHANTOM, setMODAL, setMODAL_BACK, setPHANTOM, setToastTimer, state, toastTimer } from '../core/state.js';

export var $ = function (id) {
  var el = document.getElementById(id);
  if (el) return el;
  if (!PHANTOM) setPHANTOM(document.createElement('div'));
  return PHANTOM;
};

/* ---------- helpers ---------- */
export function num(n) { return n === null || n === undefined || n === '' ? '—' : String(n); }
export function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}
/* the number always carries the mono face and Latin figures */
export function nnum(n) { return '<span class="n">' + esc(num(n)) + '</span>'; }
export function chapterHtml(t) {
  if (!t.ch) return '';
  return nnum(t.ch) + ' ' + esc(T().chapters);
}
export function byId(id) { for (var i = 0; i < state.titles.length; i++) if (state.titles[i].id === id) return state.titles[i]; return null; }
export function show(id, on) { var el = $(id); if (el) { if (on) el.removeAttribute('hidden'); else el.setAttribute('hidden', ''); } }
export function toast(msg) {
  var el = $('toast');
  el.textContent = msg;
  el.setAttribute('data-show', '1');
  clearTimeout(toastTimer);
  setToastTimer(setTimeout(function () { el.removeAttribute('data-show'); }, 2200));
}
function copyText(txt) {
  if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(txt);
  return new Promise(function (res, rej) {
    try {
      var ta = document.createElement('textarea');
      ta.value = txt; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.top = '-1000px'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      var ok = document.execCommand('copy');
      document.body.removeChild(ta);
      ok ? res() : rej(new Error('copy'));
    } catch (e) { rej(e); }
  });
}
export function copyLink(path, absolute) {
  var p = String(path || ''), url;
  if (/^(https?|file):/.test(p) || absolute) url = p;
  else {
    p = p.replace(/^#/, '');
    if (p.charAt(0) !== '/') p = '/' + p;
    url = location.href.split('#')[0] + '#' + p;
  }
  copyText(url).then(function () { toast(T().copied); }, function () { toast(T().copyFail); });
}
export function readForm() {
  var e = $('f-email'), p = $('f-pass'), n = $('f-name'), p2 = $('f-pass2');
  return { email: e ? e.value.trim() : '', pass: p ? p.value : '', name: n ? n.value.trim() : '', pass2: p2 ? p2.value : '' };
}
export function formBox(html, okLabel, cancelLabel, done) {
  setMODAL({ done: done, ok: okLabel, cancel: cancelLabel });
  setMODAL_BACK(document.activeElement);
  var t = T();
  $('modal-title').textContent = t.repTitle;
  $('modal-body').innerHTML = html;
  $('modal-acts').innerHTML =
    '<button class="btn ghost" type="button" id="modal-no">' + esc(cancelLabel || t.adminCancel) + '</button>' +
    '<button class="btn solid" type="button" id="modal-yes">' + esc(okLabel) + '</button>';
  $('modal').setAttribute('data-open', '1');
}

/* ---------- skeletons ---------- */
export function skelHtml(n) {
  var out = '';
  for (var i = 0; i < n; i++) out += '<div class="skel"><i></i></div>';
  return '<div class="grid3 skelgrid">' + out + '</div>';
}
export function adMsg(msg, bad) {
  ADX.msg = msg || ''; ADX.bad = !!bad;
  var el = $('ad-msg');
  if (el) { el.className = 'msg' + (bad ? ' bad' : ''); el.textContent = ADX.msg; }
}
export function chMsg(msg, bad) {
  var el = $('ch-msg');
  if (el) { el.className = 'msg' + (bad ? ' bad' : ''); el.textContent = msg || ''; }
}