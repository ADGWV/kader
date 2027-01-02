/* KADER / data/reader.js
   reading state: what was read, where it stopped, and the bookmarks

   Split out of the single assets/js/app-37.js in build 38. The code is the
   same code: the split added the import and export lines, the setters at the end,
   and turned a write from another module into a setter call. */
import { step } from '../core/boot.js';
import { T, name } from '../core/i18n.js';
import { DOC, ME, OLD_MODES, RD, RDS, RDS_OK, RD_MODES, isObj, lsJSON, setDOC, state } from '../core/state.js';
import { $, num, toast } from '../ui/dom.js';
import { lastRead } from '../views/home.js';
import { autoStop, rdSheet } from '../views/reader.js';
import { syncDoc } from './firestore.js';


/* ---------- reading state (no accounts yet: it lives in this browser) ---------- */
export function readState() { return lsJSON('kader.read', {}, isObj); }
export function isRead(id, num) { var m = readState(); return !!(m[id] && m[id][num]); }
export function setRead(id, num, page) {
  var m = readState();
  m[id] = m[id] || {};
  if (!m[id][num] || page > m[id][num]) m[id][num] = page || 1;
  try { localStorage.setItem('kader.read', JSON.stringify(m)); } catch (e) {}
}
export function lastFor(id) {
  var l = lastRead();
  return l && l.id === id ? l : null;
}
export function chName(c) {
  return state.lang === 'ar' ? (c.name || c.nameEn || '') : (c.nameEn || c.name || '');
}
export function chLabel(c) { return T().chWord + ' ' + c.num; }
export function fmtDate(v) {
  if (!v) return '';
  var m = String(v).match(/^(\d{4})-(\d{2})-(\d{2})/);
  return m ? m[1] + '-' + m[2] + '-' + m[3] : '';
}
export function loadReaderSet() {
  var j = lsJSON('kader.rd', {}, isObj), k;
  for (k in RDS) {
    var v = j[k];
    if (k === 'mode' && OLD_MODES[v]) v = OLD_MODES[v];
    if (typeof v === 'string' && RDS_OK[k].indexOf(v) > -1) RDS[k] = v;
  }
}
function rdTitleMap() { return lsJSON('kader.rdt', {}, isObj); }
export function rdModeFor(id) {
  var m = rdTitleMap()[id];
  return RD_MODES.indexOf(m) > -1 ? m : RDS.mode;
}
export function applyReaderSet() {
  var d = document.documentElement;
  d.setAttribute('data-rd-dir', RDS.dir);
  d.setAttribute('data-rd-size', RDS.size);
  d.setAttribute('data-rd-mode', (RD && RD.mode) || RDS.mode);
  try { localStorage.setItem('kader.rd', JSON.stringify(RDS)); } catch (e) {}
}
/* the mode belongs to the title: switch it in one title and the others keep theirs */
export function setRdMode(mode) {
  if (RD_MODES.indexOf(mode) < 0 || !RD) return;
  document.documentElement.removeAttribute('data-rd-auto');
  RD.mode = mode;
  var m = rdTitleMap(); m[RD.id] = mode;
  try { localStorage.setItem('kader.rdt', JSON.stringify(m)); } catch (e) {}
  applyReaderSet();
  autoStop();
  restorePage(RD.page || 1);
  rdSheet();
}
/* the page that fills most of the screen right now */
export function rdPageAt() {
  var box = $('rd-pages'), imgs = box.children, i;
  /* manga order scrolls sideways, so the page that fills the screen is the one
     nearest the middle of the strip, not the one above the middle of the window */
  if (RD && RD.mode === 'rtl') {
    var mid = box.getBoundingClientRect().left + box.clientWidth / 2, best = 1, bestD = Infinity;
    for (i = 0; i < imgs.length; i++) {
      var r = imgs[i].getBoundingClientRect();
      var d = Math.abs((r.left + r.width / 2) - mid);
      if (d < bestD) { bestD = d; best = i + 1; }
    }
    return best;
  }
  var line = window.innerHeight * 0.45, idx = 1;
  for (i = 0; i < imgs.length; i++) if (imgs[i].getBoundingClientRect().top <= line) idx = i + 1;
  return idx;
}
export function rdTurn(step) {
  if (!RD) return;
  var imgs = $('rd-pages').children;
  if (!imgs.length) return;
  var cur = Math.max(1, Math.min(imgs.length, rdPageAt()));
  var to = Math.max(1, Math.min(imgs.length, cur + step));
  if (to === cur) return;
  if (RD.mode === 'rtl') {
    var box = $('rd-pages'), r = imgs[to - 1].getBoundingClientRect(), br = box.getBoundingClientRect();
    box.scrollLeft += (r.left - br.left) - (br.width - r.width) / 2;
  } else {
    imgs[to - 1].scrollIntoView({ block: 'start', inline: 'start' });
  }
  RD.page = to;
  $('rd-count').textContent = to + ' / ' + RD.total;
  saveProgress();
}
/* build 30: a bookmark inside the chapter. Kept on this device, per title and
   chapter, so it works signed out too. */
function bmMap() { return lsJSON('kader.bm', {}, isObj); }
function bmKey() { return RD ? RD.id + '/' + RD.ch.num : ''; }
export function bmGet() { var m = bmMap(); return (RD && m[bmKey()]) || null; }
export function bmSet() {
  if (!RD) return;
  var m = bmMap();
  m[bmKey()] = { page: Math.max(1, RD.page || 1), at: Date.now() };
  try { localStorage.setItem('kader.bm', JSON.stringify(m)); } catch (e) {}
  toast(T().bmSaved);
  rdSheet();
}
export function bmClear() {
  if (!RD) return;
  var m = bmMap();
  delete m[bmKey()];
  try { localStorage.setItem('kader.bm', JSON.stringify(m)); } catch (e) {}
  rdSheet();
}
export function bmGo() {
  var b = bmGet();
  if (!b || !RD) return;
  restorePage(b.page);
  toast(T().bmAt.replace('{p}', String(b.page)));
}
export function saveProgress() {
  if (!RD || !RD.ch) return;
  clearTimeout(RD.saveT);
  RD.saveT = setTimeout(function () {
    if (!RD || !RD.ch) return;
    var rec = { id: RD.id, title: name(RD.t), cover: RD.t.cover || '', chapter: RD.ch.num, page: RD.page || 1, total: RD.total || 0, at: Date.now() };
    try { localStorage.setItem('kader.last', JSON.stringify(rec)); } catch (e) {}
    setRead(RD.id, RD.ch.num, RD.page || 1);
    if (ME.uid) {
      setDOC(DOC || {}); DOC.progress = DOC.progress || {};
      DOC.progress[RD.id] = { chapter: RD.ch.num, page: RD.page || 1, total: RD.total || 0, at: rec.at };
      syncDoc();
    }
  }, 300);
}
export function restorePage(n) {
  var pages = $('rd-pages').children;
  if (!pages.length || n < 2 || n > pages.length) return;
  var tries = 0;
  var tick = function () {
    var el = pages[n - 1];
    if (!el) return;
    var top = el.getBoundingClientRect().top + (window.pageYOffset || 0);
    window.scrollTo(0, Math.max(0, top - 8));
    if (++tries < 12) setTimeout(tick, 140);
  };
  tick();
}