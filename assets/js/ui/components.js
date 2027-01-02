/* KADER / ui/components.js
   the pieces more than one screen draws: nav, rows, cards, chips, sheets, dropdown, modal, skeleton

   Split out of the single assets/js/app-37.js in build 38. The code is the
   same code: the split added the import and export lines, the setters at the end,
   and turned a write from another module into a setter call. */
import { normStr } from '../core/genres.js';
import { T, gname, name, statusLabel, switchLang } from '../core/i18n.js';
import { L, parseRoute } from '../core/router.js';
import { AD, ADX, DDOPENAT, DDS, MODAL, MODAL_BACK, RDS, RDS_OK, SETX, applyTheme, setDDOPENAT, setMODAL, setMODAL_BACK, state } from '../core/state.js';
import { applyReaderSet } from '../data/reader.js';
import { isAdmin } from '../data/roles.js';
import { titleHref } from '../data/slugs.js';
import { filterGenres } from '../views/admin.js';
import { viewSettings } from '../views/settings.js';
import { $, chapterHtml, esc, nnum, num } from './dom.js';

function missingCardHtml(margin) {
  return '<div class="frame state"' + (margin ? ' style="margin:70px 16px 0"' : '') + '>' +
    '<span class="kick">404</span><b>' + esc(T().notFound) + '</b>' +
    '<p>' + esc(T().notFoundLine) + '</p><a class="btn ghost" href="' + L('/') + '">' + esc(T().backHome) + '</a></div>';
}
/* a load that failed is not a missing title: say what happened and offer the retry */
export function failCardHtml(margin) {
  var t = T();
  return '<div class="frame state"' + (margin ? ' style="margin:70px 16px 0"' : '') + '>' +
    '<span class="kick">' + esc(t.errKicker) + '</span><b>' + esc(t.errTitle) + '</b>' +
    '<p>' + esc(t.errLine) + '</p>' +
    '<button class="btn ghost" type="button" data-retry="1">' + esc(t.retry) + '</button></div>';
}
export function goneCardHtml(margin) { return state.failed ? failCardHtml(margin) : missingCardHtml(margin); }

/* ---------- render ---------- */
export function renderNav() {
  var t = T();
  var has = function (id) { var el = $(id); return el && !el.hasAttribute('hidden'); };
  $('nav').innerHTML =
    '<a href="#top" class="on">' + esc(t.nav.home) + '</a>' +
    (has('library') ? '<a href="#library">' + esc(t.nav.library) + '</a>' : '') +
    (has('ranked') ? '<a href="#ranked">' + esc(t.nav.ranked) + '</a>' : '') +
    (has('genres') ? '<a href="#genres">' + esc(t.nav.genres) + '</a>' : '') +
    (isAdmin() ? '<a href="' + L('/admin') + '">' + esc(t.adminLabel) + '</a>' : '');
  var rt = parseRoute();
  var act = rt.view === 'lists' ? 'lists' : (rt.view === 'account' || rt.view === 'settings') ? 'account'
    : rt.view === 'admin' ? 'admin'
    : (rt.view === 'explore' || rt.view === 'search') ? 'explore' : 'home';
  var on = function (k) { return act === k ? ' on' : ''; };
  $('tabbar').innerHTML =
    '<a class="tab' + on('home') + '" href="#top"><svg class="ico" aria-hidden="true"><use href="#i-home"/></svg><span>' + esc(t.tabs.home) + '</span></a>' +
    '<a class="tab' + on('explore') + '" href="' + L('/explore') + '"><svg class="ico" aria-hidden="true"><use href="#i-grid"/></svg><span>' + esc(t.tabs.explore) + '</span></a>' +
    '<a class="tab' + on('lists') + '" href="' + L('/lists') + '"><svg class="ico" aria-hidden="true"><use href="#i-book"/></svg><span>' + esc(t.tabs.lists) + '</span></a>' +
    '<a class="tab' + on('account') + '" href="' + L('/account') + '"><svg class="ico" aria-hidden="true"><use href="#i-user"/></svg><span>' + esc(t.tabs.account) + '</span></a>' +
    (isAdmin() ? '<a class="tab' + on('admin') + '" href="' + L('/admin') + '"><svg class="ico" aria-hidden="true"><use href="#i-admin"/></svg><span>' + esc(t.adminLabel) + '</span></a>' : '');
  $('lbl-continue').innerHTML = '<b>' + esc(t.continueLabel) + '</b>';
  $('lbl-library').innerHTML = '<b>' + esc(t.libraryLabel) + '</b>' +
    (state.genre ? '<button type="button" class="chip" data-clear="1">' + esc(gname(state.genre)) +
      ' <span aria-hidden="true">×</span><span class="sr"> ' + esc(t.clear) + '</span></button>' : '');
  $('lbl-ranked').innerHTML = '<b>' + esc(t.rankedLabel) + '</b>';
  $('lbl-genres').innerHTML = '<b>' + esc(t.genresLabel) + '</b>';
  $('sys-state').textContent = state.failed ? t.sysLocal : t.sysOnline;
}
export function rowHtml(item) {
  var thumb = item.cover || item.wide || '';
  var meta = chapterHtml(item) + (item.ch ? ' · ' : '') + esc(statusLabel(item));
  return '<a class="r" href="' + titleHref(item) + '">' +
      '<span class="tile">' + (thumb ? '<img src="' + esc(thumb) + '" alt="" loading="lazy" decoding="async" width="92" height="138">' : '') + '</span>' +
      '<span class="t"><b>' + esc(name(item)) + '</b><small>' + meta + '</small></span>' +
      '<span class="go"><svg class="ico flip" aria-hidden="true"><use href="#i-chev"/></svg></span>' +
    '</a>';
}
function card3Html(t, withMeta) {
  var cover = t.cover || '';
  return '<div class="card3">' +
      '<a href="' + titleHref(t) + '">' +
        '<span class="art">' + (cover ? '<img src="' + esc(cover) + '" alt="' + esc(name(t)) + '" loading="lazy" decoding="async" width="300" height="450">' : '') + '</span>' +
        '<span class="nm">' + esc(name(t)) + '</span>' +
      '</a>' +
      (withMeta ? '<span class="cmeta">' + metaLine(t) + '</span>' : '') +
    '</div>';
}
function metaLine(t) {
  var bits = [];
  if (t.ch) bits.push(nnum(t.ch) + ' ' + esc(T().chapters));
  if (t.status) bits.push(esc(statusLabel(t)));
  return bits.join(' <span class="sep">\u00B7</span> ');
}
export function gridHtml(list, withMeta) {
  return '<div class="grid3">' + list.map(function (t) { return card3Html(t, withMeta); }).join('') + '</div>';
}
export function offlineCard() {
  return '<div class="frame state" style="margin-top:12px"><span class="kick">SYS:LOCAL</span><b>' + esc(T().errTitle) +
    '</b><p>' + esc(T().errLine) + '</p>' +
    '<button class="btn ghost" type="button" data-retry="1">' + esc(T().retry) + '</button></div>';
}
export function fchipHtml(k, counts) {
  var n = counts[k] || 0;
  return '<button class="fchip' + (state.ex.genre === k ? ' on' : '') + (n ? '' : ' zero') +
    '" type="button" data-fgenre="' + esc(k) + '">' + esc(gname(k)) +
    ' <em>' + esc(num(n)) + '</em></button>';
}
/* one control for a short list of choices: no native select, no picker sheet */
export function segHtml(key, cur, opts) {
  return '<div class="seg">' + opts.map(function (o) {
    var on = o.v === cur;
    return '<button class="seg-b' + (on ? ' on' : '') + '" type="button" data-set="' + esc(key) +
      '" data-val="' + esc(o.v) + '" aria-pressed="' + (on ? 'true' : 'false') + '">' + esc(o.t) + '</button>';
  }).join('') + '</div>';
}
export function setOption(k, v) {
  if (k === 'theme') { state.theme = v === 'light' ? 'light' : 'dark'; applyTheme(); }
  else if (k === 'lang') { switchLang(v === 'en' ? 'en' : 'ar'); }
  else if (k === 'rddir') { RDS.dir = v === 'ltr' ? 'ltr' : 'rtl'; applyReaderSet(); }
  else if (k === 'rdsize') { if (RDS_OK.size.indexOf(v) > -1) RDS.size = v; applyReaderSet(); }
  else if (k === 'rdmode') { if (RDS_OK.mode.indexOf(v) > -1) RDS.mode = v; applyReaderSet(); }
  SETX.msg = ''; SETX.bad = false;
  viewSettings();
}

/* ---------- the context menu ----------
   Suppressed on every control, so a long press on a card, a row, a button, a
   tab or a reader page does nothing. Left alone on reading text and inside
   fields, where the system menu is the only way to copy, select all, paste or
   share. */
/* Is the thing under the finger text the visitor is meant to select? The
   stylesheet already answers that: reading text is user-select:text, every
   control is user-select:none. Ask the same question here instead of keeping a
   second list, so a long press on a description, a title, a genre label, the
   chapter name or an empty-state line opens the system menu with copy, select
   all and share, while a press on a card, a row, a button, a tab, a dropdown,
   an upload control or the reader's pages stays a press. */
function textAt(el) {
  if (!el || !el.closest) return false;
  if (el.closest('input,textarea,select,[contenteditable="true"],[contenteditable=""]')) return true;
  var n = el, hops = 0;
  while (n && n.nodeType === 1 && n !== document.documentElement && hops++ < 12) {
    var cs = window.getComputedStyle(n);
    var us = cs.userSelect || cs.webkitUserSelect || '';
    if (us === 'text') return true;
    if (us === 'none') return false;
    n = n.parentElement;
  }
  return false;
}
export function bindNative() {
  document.addEventListener('contextmenu', function (e) {
    /* touch only: on a fine pointer the browser menu stays, so a right-click
       can still open a card in a new tab */
    if (!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches)) return;
    if (textAt(e.target)) return;
    e.preventDefault();
  });
  document.addEventListener('selectstart', function (e) {
    /* a stray drag inside a control must not start a selection either */
    if (textAt(e.target)) return;
    e.preventDefault();
  });
}

/* ---------- one confirm dialog, in the site's frame ---------- */
export function confirmBox(o) {
  setMODAL(o || {});
  setMODAL_BACK(document.activeElement);
  var t = T();
  $('modal-title').textContent = MODAL.title || t.confirmTitle;
  $('modal-body').innerHTML = '<p class="mtext">' + esc(MODAL.body || '') + '</p>' +
    (MODAL.detail ? '<p class="mdetail" dir="ltr">' + esc(MODAL.detail) + '</p>' : '');
  $('modal-acts').innerHTML =
    '<button class="btn ghost" type="button" id="modal-no">' + esc(MODAL.cancel || t.adminCancel) + '</button>' +
    '<button class="btn solid' + (MODAL.danger ? ' danger' : '') + '" type="button" id="modal-yes">' +
      esc(MODAL.ok || t.adminConfirm) + '</button>';
  var el = $('modal');
  el.setAttribute('data-open', '1');
  var no = $('modal-no');
  if (no) setTimeout(function () { try { no.focus({ preventScroll: true }); } catch (e) { no.focus(); } }, 30);
}
function closeModal(ok) {
  var el = $('modal');
  if (!el || el.getAttribute('data-open') !== '1') return;
  el.setAttribute('data-open', '0');
  var cb = MODAL && MODAL.done;
  setMODAL(null);
  if (MODAL_BACK && MODAL_BACK.focus) { try { MODAL_BACK.focus({ preventScroll: true }); } catch (e) {} }
  setMODAL_BACK(null);
  if (ok && cb) cb();
}
export function bindModal() {
  var el = $('modal');
  if (!el) return;
  el.addEventListener('click', function (e) {
    if (e.target === el) { closeModal(false); return; }
    var b = e.target.closest ? e.target.closest('#modal-no,#modal-yes') : null;
    if (!b) return;
    e.preventDefault();
    closeModal(b.id === 'modal-yes');
  });
  document.addEventListener('keydown', function (e) {
    var open = el.getAttribute('data-open') === '1';
    if (!open) return;
    if (e.key === 'Escape') { e.preventDefault(); closeModal(false); return; }
    if (e.key !== 'Tab') return;
    var f = [].slice.call(el.querySelectorAll('button')).filter(function (b) { return !b.disabled; });
    if (!f.length) return;
    var i = f.indexOf(document.activeElement);
    e.preventDefault();
    if (e.shiftKey) f[i <= 0 ? f.length - 1 : i - 1].focus();
    else f[i === f.length - 1 || i < 0 ? 0 : i + 1].focus();
  });
}

/* ---------- the chapter number: a stepper, not a number spinner ---------- */
function stepNum(d) {
  var el = $('ch-num');
  if (!el) return;
  var v = parseInt(el.value, 10);
  if (isNaN(v)) v = 1;
  v = Math.max(1, Math.min(9999, v + d));
  el.value = String(v);
  ADX.dirty = true;
}
export function bindStepper() {
  var box = $('view-admin');
  if (!box) return;
  box.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('[data-num]') : null;
    if (!b) return;
    e.preventDefault();
    stepNum(parseInt(b.getAttribute('data-num'), 10) || 0);
  });
  box.addEventListener('input', function (e) {
    var id = e.target && e.target.id;
    if (id === 'ch-num') {
      var v = String(e.target.value).replace(/[^\d]/g, '');
      if (v !== e.target.value) e.target.value = v;
    }
    if (id === 'ad-gq') filterGenres(e.target.value);
    ADX.dirty = true;
  });
  box.addEventListener('change', function (e) {
    var el = e.target;
    if (!el || !el.getAttribute) return;
    if (el.getAttribute('data-adg')) {
      var k = el.getAttribute('data-adg'), at = AD.genres.indexOf(k);
      if (el.checked && at < 0) AD.genres.push(k);
      if (!el.checked && at > -1) AD.genres.splice(at, 1);
      var gn = $('ad-gn'); if (gn) gn.textContent = String(AD.genres.length);
      ADX.dirty = true;
    }
    if (el.id === 'ad-feat') { AD.feat = !!el.checked; ADX.dirty = true; }
  });
}

/* opts: [{v, t}]; label is the small kicker above the control (may be '') */
export function ddHtml(id, label, opts, val, extra) {
  var cur = null, i;
  for (i = 0; i < opts.length; i++) if (String(opts[i].v) === String(val)) cur = opts[i];
  if (!cur) cur = opts[0];
  DDS[id] = { opts: opts, val: String(val == null ? '' : val), cb: DDS[id] ? DDS[id].cb : null };
  return '<div class="dd' + (extra ? ' ' + extra : '') + '" data-dd="' + esc(id) + '">' +
    (label ? '<span class="dd-lab">' + esc(label) + '</span>' : '') +
    '<button class="dd-btn" type="button" id="ddb-' + esc(id) + '" aria-haspopup="listbox" aria-expanded="false" aria-controls="ddm-' + esc(id) + '">' +
      '<span class="dd-val">' + esc(cur ? cur.t : '') + '</span>' +
      '<svg class="ico" aria-hidden="true"><use href="#i-down"/></svg>' +
    '</button>' +
    '<div class="dd-menu" id="ddm-' + esc(id) + '" role="listbox" tabindex="-1" hidden>' +
      opts.map(function (o) {
        var on = String(o.v) === String(val);
        return '<div class="dd-opt' + (on ? ' on' : '') + '" role="option" data-ddopt="' + esc(o.v) + '"' +
          ' aria-selected="' + (on ? 'true' : 'false') + '" tabindex="-1">' +
          '<span class="dd-mk" aria-hidden="true"></span><span class="dd-t">' + esc(o.t) + '</span></div>';
      }).join('') +
    '</div></div>';
}
export function ddOn(id, cb) { if (DDS[id]) DDS[id].cb = cb; }
function ddSet(id, val) {
  var s = DDS[id];
  if (!s) return;
  s.val = String(val);
  var box = document.querySelector('[data-dd="' + id + '"]');
  if (!box) return;
  var opts = box.querySelectorAll('.dd-opt'), i, o, on;
  for (i = 0; i < opts.length; i++) {
    o = opts[i];
    on = String(o.getAttribute('data-ddopt')) === s.val;
    o.classList.toggle('on', on);
    o.setAttribute('aria-selected', on ? 'true' : 'false');
    if (on) {
      var v = box.querySelector('.dd-val');
      if (v) v.textContent = o.querySelector('.dd-t').textContent;
    }
  }
}
function ddIsOpen(id) { var m = $('ddm-' + id); return !!(m && !m.hidden); }
function ddOpen(id) {
  ddCloseAll();
  var m = $('ddm-' + id), b = $('ddb-' + id);
  if (!m || !b) return;
  m.hidden = false;
  b.setAttribute('aria-expanded', 'true');
  var box = b.parentNode;
  if (box) box.classList.add('open');
  setDDOPENAT(Date.now());
  var sel = m.querySelector('.dd-opt.on') || m.querySelector('.dd-opt');
  if (sel) { try { sel.focus({ preventScroll: true }); } catch (e) { sel.focus(); } }
  /* no room below: open upward instead of running off the screen */
  var r = m.getBoundingClientRect();
  if (r.bottom > window.innerHeight - 8 && r.top > window.innerHeight / 2) m.classList.add('up');
}
function ddClose(id) {
  var m = $('ddm-' + id), b = $('ddb-' + id);
  if (!m || m.hidden) return;
  m.hidden = true;
  m.classList.remove('up');
  if (b) {
    b.setAttribute('aria-expanded', 'false');
    if (b.parentNode) b.parentNode.classList.remove('open');
  }
}
function ddCloseAll() { for (var id in DDS) ddClose(id); }
function ddScrollClose() {
  if (Date.now() - DDOPENAT < 320) return;
  ddCloseAll();
}
function ddPick(id, val) {
  var s = DDS[id];
  if (!s) return;
  ddSet(id, val);
  ddClose(id);
  var b = $('ddb-' + id);
  if (b) b.focus();
  if (s.cb) s.cb(String(val));
}
function ddMove(id, dir) {
  var m = $('ddm-' + id);
  if (!m) return;
  var opts = [].slice.call(m.querySelectorAll('.dd-opt'));
  if (!opts.length) return;
  var at = opts.indexOf(document.activeElement);
  var to = at < 0 ? (dir > 0 ? 0 : opts.length - 1)
    : Math.min(opts.length - 1, Math.max(0, at + dir));
  opts[to].focus();
}
function ddType(id, ch) {
  var m = $('ddm-' + id);
  if (!m) return false;
  var want = normStr(ch);
  if (!want) return false;
  var opts = [].slice.call(m.querySelectorAll('.dd-opt'));
  var at = opts.indexOf(document.activeElement);
  for (var k = 1; k <= opts.length; k++) {
    var o = opts[(at + k) % opts.length];
    if (normStr(o.querySelector('.dd-t').textContent).charAt(0) === want.charAt(0)) {
      o.focus();
      return true;
    }
  }
  return false;
}
export function bindDd() {
  document.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('.dd-btn') : null;
    if (b) {
      e.preventDefault();
      var id = b.parentNode.getAttribute('data-dd');
      if (ddIsOpen(id)) ddClose(id); else ddOpen(id);
      return;
    }
    var o = e.target.closest ? e.target.closest('.dd-opt') : null;
    if (o) {
      e.preventDefault();
      ddPick(o.closest('.dd').getAttribute('data-dd'), o.getAttribute('data-ddopt'));
      return;
    }
    ddCloseAll();
  });
  document.addEventListener('keydown', function (e) {
    var b = e.target.closest ? e.target.closest('.dd-btn') : null;
    if (b) {
      var id = b.parentNode.getAttribute('data-dd');
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        ddOpen(id);
        if (e.key === 'ArrowUp') ddMove(id, -1);
      }
      return;
    }
    var o = e.target.closest ? e.target.closest('.dd-opt') : null;
    if (!o) return;
    var did = o.closest('.dd').getAttribute('data-dd');
    if (e.key === 'ArrowDown') { e.preventDefault(); ddMove(did, 1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); ddMove(did, -1); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); ddPick(did, o.getAttribute('data-ddopt')); }
    else if (e.key === 'Escape') {
      e.preventDefault();
      ddClose(did);
      var bb = $('ddb-' + did);
      if (bb) bb.focus();
    } else if (e.key === 'Tab') { ddClose(did); }
    else if (e.key.length === 1) { if (ddType(did, e.key)) e.preventDefault(); }
  });
  window.addEventListener('scroll', ddScrollClose, { passive: true, capture: true });
}