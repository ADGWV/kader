/* KADER / ui/pull-refresh.js
   pull to refresh on touch

   Split out of the single assets/js/app-37.js in build 38. The code is the
   same code: the split added the import and export lines, the setters at the end,
   and turned a write from another module into a setter call. */
import { T } from '../core/i18n.js';
import { parseRoute } from '../core/router.js';
import { AD, ME, PTR } from '../core/state.js';
import { loadDoc } from '../data/firestore.js';
import { imgFallback } from '../data/github.js';
import { refreshTitles } from '../views/admin-upload.js';
import { $ } from './dom.js';


function ptrMount() {
  if (document.getElementById('ptr')) return;
  var el = document.createElement('div');
  el.id = 'ptr';
  el.className = 'ptr';
  el.setAttribute('aria-hidden', 'true');
  /* one line, in the member's language: the old strip put an English REFRESH label
     next to a calque of "release to refresh", which read as broken Arabic */
  el.innerHTML =
    '<span class="ptr-a"><svg class="ico" aria-hidden="true"><use href="#i-down"/></svg></span>' +
    '<span class="ptr-t" id="ptr-t"></span>' +
    '<i class="ptr-bar"><b></b></i>';
  document.body.appendChild(el);
  ptrMeasure();
  window.addEventListener('resize', ptrMeasure);
  window.addEventListener('load', ptrMeasure);
}
/* the strip hangs just under the header. A pull only starts at the very top of
   the page, where the status strip above the brand is still on screen, so the
   brand's bottom edge in viewport coordinates is the right number to use. */
function ptrMeasure() {
  var b = document.querySelector('.brand');
  if (!b) return;
  var top = Math.round(b.getBoundingClientRect().bottom);
  if (top > 0) document.documentElement.style.setProperty('--hdr-h', top + 'px');
}
function ptrBar(pct) {
  var el = $('ptr');
  var b = el && el.querySelector('.ptr-bar b');
  if (b) b.style.width = Math.round(pct * 100) + '%';
}
function ptrSet(d) {
  var el = $('ptr');
  if (!el) return;
  var h = el.offsetHeight || 40;
  var pct = Math.min(1, d / PTR.th);
  el.style.transform = 'translateY(' + (Math.min(d, h) - h) + 'px)';
  el.setAttribute('data-on', d > 0 ? '1' : '0');
  el.setAttribute('data-ready', pct >= 1 ? '1' : '0');
  ptrBar(pct);
  var t = $('ptr-t');
  if (t && !PTR.busy) t.textContent = pct >= 1 ? T().ptrRelease : T().ptrPull;
}
function ptrHide() {
  var el = $('ptr');
  if (!el) return;
  el.style.transform = '';
  el.setAttribute('data-on', '0');
  el.setAttribute('data-ready', '0');
  el.setAttribute('data-busy', '0');
  ptrBar(0);
}
/* what a pull actually reloads: the catalogue, and the document behind the
   account and the lists. The reader is left alone and an open form is never
   rebuilt under the person typing in it. */
function pullRefresh() {
  var r = parseRoute();
  if (r.view === 'read') return Promise.resolve(false);
  if (r.view === 'admin' && AD) return Promise.resolve(false);
  var first = (ME.refresh && (r.view === 'account' || r.view === 'lists'))
    ? loadDoc().catch(function () { return null; })
    : Promise.resolve(null);
  return first.then(function () { return refreshTitles(); }).then(function () { return true; });
}
function ptrRun() {
  var el = $('ptr'), t = $('ptr-t');
  var seq = ++PTR.seq;
  PTR.busy = true;
  if (el) { el.setAttribute('data-busy', '1'); el.setAttribute('data-on', '1'); el.style.transform = 'translateY(0)'; }
  if (t) t.textContent = T().ptrBusy;
  ptrBar(1);
  pullRefresh().then(function () {
    PTR.busy = false;
    if (seq !== PTR.seq) return;
    if (t) t.textContent = T().ptrDone;
    if (el) el.setAttribute('data-busy', '0');
    setTimeout(function () { if (seq === PTR.seq && !PTR.busy) ptrHide(); }, 900);
  });
}
function ptrNoTouch(t) {
  if (!t || !t.closest) return false;
  return !!t.closest('.fchips,.dd-menu,.sheet,#modal,.tabbar,.chsheet,.ptr,input,textarea,select,[contenteditable]');
}
function ptrStart(e) {
  PTR.on = false; PTR.d = 0; PTR.axis = '';
  if (PTR.busy || e.touches.length !== 1) return;
  if (document.body.getAttribute('data-view') === 'read') return;
  /* a form on screen: the gesture does not even start, so nobody sees a
     "refresh" that deliberately does nothing */
  if (document.body.getAttribute('data-view') === 'admin' && AD && AD.mode) return;
  if ((window.pageYOffset || document.documentElement.scrollTop || 0) > 0) return;
  if (ptrNoTouch(e.target)) return;
  ptrMeasure();
  PTR.on = true;
  PTR.y0 = e.touches[0].clientY;
  PTR.x0 = e.touches[0].clientX;
}
function ptrMove(e) {
  if (!PTR.on || PTR.busy || e.touches.length !== 1) return;
  var dy = e.touches[0].clientY - PTR.y0;
  var dx = e.touches[0].clientX - PTR.x0;
  if (!PTR.axis) {
    if (Math.abs(dy) < 8 && Math.abs(dx) < 8) return;
    /* a sideways drag belongs to whatever strip is under the finger */
    PTR.axis = Math.abs(dy) > Math.abs(dx) * 1.4 ? 'y' : 'x';
  }
  if (PTR.axis !== 'y') { PTR.on = false; return; }
  if (dy <= 0) { if (PTR.d) { PTR.d = 0; ptrHide(); } return; }
  if ((window.pageYOffset || 0) > 0) { PTR.on = false; ptrHide(); return; }
  PTR.d = Math.min(PTR.max, dy * 0.55);
  if (e.cancelable) e.preventDefault();
  ptrSet(PTR.d);
}
function ptrEnd() {
  if (!PTR.on) return;
  PTR.on = false;
  if (PTR.d >= PTR.th) ptrRun(); else ptrHide();
  PTR.d = 0;
}
export function bindPtr() {
  ptrMount();
  document.addEventListener('touchstart', ptrStart, { passive: true });
  document.addEventListener('touchmove', ptrMove, { passive: false });
  document.addEventListener('touchend', ptrEnd, { passive: true });
  document.addEventListener('touchcancel', ptrEnd, { passive: true });
  document.addEventListener('error', imgFallback, true);
}