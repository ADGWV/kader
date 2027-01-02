/* KADER / views/reader.js
   the reader: three modes, paging, auto scroll, the sheet, and progress

   Split out of the single assets/js/app-37.js in build 38. The code is the
   same code: the split added the import and export lines, the setters at the end,
   and turned a write from another module into a setter call. */
import { T, name } from '../core/i18n.js';
import { L } from '../core/router.js';
import { AUTO, RD, RDS, TCACHE, VIEW_SEQ, setRD, setVIEW_SEQ, state, titleKeyReady } from '../core/state.js';
import { findChapter, getChapters, getTitle } from '../data/firestore.js';
import { applyReaderSet, bmGet, chLabel, rdModeFor, rdPageAt, readState, restorePage, saveProgress, setRead } from '../data/reader.js';
import { moveToSlug, titleHref } from '../data/slugs.js';
import { goneCardHtml } from '../ui/components.js';
import { $, byId, esc } from '../ui/dom.js';

function autoTick(ts) {
  if (!AUTO.on) return;
  var dt = AUTO.last ? Math.min(64, ts - AUTO.last) : 16;
  AUTO.last = ts;
  var before = window.pageYOffset;
  window.scrollBy(0, (AUTO.speed * dt) / 1000);
  if (window.pageYOffset === before) { autoStop(); return; }
  AUTO.raf = requestAnimationFrame(autoTick);
}
export function autoStart() {
  if (AUTO.on || !RD) return;
  /* snapping is what makes a page-by-page mode feel like a page, and it is also what
     turns a 0.7px scroll step into a full-page jump. While auto-scroll runs, the
     reader scrolls freely; the snap comes back when the mode or the chapter changes. */
  document.documentElement.setAttribute('data-rd-auto', '1');
  AUTO.on = true; AUTO.last = 0;
  AUTO.raf = requestAnimationFrame(autoTick);
  rdSheet();
}
export function autoStop() {
  if (!AUTO.on) return;
  AUTO.on = false;
  try { cancelAnimationFrame(AUTO.raf); } catch (e) {}
  var sh = $('rdsheet');
  if (sh && sh.getAttribute('data-open') === '1') rdSheet();
}
export function autoSpeed(d) {
  AUTO.speed = Math.max(10, Math.min(200, AUTO.speed + d));
  try { localStorage.setItem('kader.rdspeed', String(AUTO.speed)); } catch (e) {}
  rdSheet();
}
function rdSheetHtml() {
  var t = T(), mode = (RD && RD.mode) || RDS.mode, bm = bmGet();
  var modes = [['webtoon', t.rdmWebtoon], ['vertical', t.rdmVertical], ['rtl', t.rdmRtl]];
  var html = '<div class="lbl"><b>' + esc(t.rdModeTitle) + '</b></div>' +
    '<div class="seg">' + modes.map(function (m) {
      var on = mode === m[0];
      return '<button class="seg-b' + (on ? ' on' : '') + '" type="button" data-rdm="' + esc(m[0]) +
        '" aria-pressed="' + (on ? 'true' : 'false') + '">' + esc(m[1]) + '</button>';
    }).join('') + '</div>' +
    '<p class="upmsg dim">' + esc(t.rdModeNote) + '</p>';
  if (mode === 'webtoon' || mode === 'vertical') {
    html += '<div class="lbl sec"><b>' + esc(t.rdAutoTitle) + '</b></div>' +
      '<div class="rdauthor">' +
        '<button class="btn ' + (AUTO.on ? 'solid' : 'ghost') + ' sm" type="button" data-rdauto="' +
          (AUTO.on ? 'off' : 'on') + '">' + esc(AUTO.on ? t.rdAutoStop : t.rdAutoStart) + '</button>' +
        '<button class="btn ghost sm" type="button" data-rdspd="-10" aria-label="-">&minus;</button>' +
        '<span class="n" dir="ltr">' + esc(String(AUTO.speed)) + '</span>' +
        '<button class="btn ghost sm" type="button" data-rdspd="10" aria-label="+">+</button>' +
      '</div><p class="upmsg dim">' + esc(t.rdAutoNote) + '</p>';
  }
  html += '<div class="lbl sec"><b>' + esc(t.bmTitle) + '</b></div>' +
    (bm
      ? '<p class="upmsg">' + esc(t.bmAt.replace('{p}', String(bm.page))) + '</p>' +
        '<div class="rdauthor"><button class="btn solid sm" type="button" data-bmgo="1">' + esc(t.bmGo) + '</button>' +
        '<button class="btn ghost sm" type="button" data-bmclear="1">' + esc(t.bmClear) + '</button></div>'
      : '<p class="upmsg dim">' + esc(t.bmNone) + '</p>') +
    '<button class="btn ghost sm" type="button" data-bmset="1" style="margin-top:8px">' + esc(t.bmSet) + '</button>';
  return html;
}
export function rdSheet() {
  var body = $('rdsheet-body');
  if (!body) return;
  body.innerHTML = rdSheetHtml();
  var h = $('rdsheet-title');
  if (h) h.textContent = T().rdSheetTitle;
}
export function openRdSheet() {
  if (!RD) return;
  rdSheet();
  $('rdsheet').setAttribute('data-open', '1');
}
export function closeRdSheet() {
  var el = $('rdsheet');
  if (el) el.setAttribute('data-open', '0');
}
export function setChrome(on) {
  if (!RD) return;
  RD.chrome = on;
  $('rdtop').classList.toggle('off', !on);
  $('rd-count').classList.toggle('off', !on);
}
/* added (build 30): keep the pages just ahead and just behind already fetching, so
   turning a page does not wait on the network. Everything else stays lazy. */
function rdPreload() {
  if (!RD) return;
  var imgs = $('rd-pages').children, cur = RD.page || 1, i;
  for (i = 0; i < imgs.length; i++) {
    var near = i >= cur - 3 && i <= cur + 2;
    if (near && imgs[i].getAttribute('loading') === 'lazy') imgs[i].removeAttribute('loading');
  }
}
export function rdScroll() {
  if (!RD || document.body.getAttribute('data-view') !== 'read') return;
  /* the manga strip scrolls inside its own box, so progress and the page number
     come from that box, not from the window */
  if (RD.mode === 'rtl') {
    var bx = $('rd-pages');
    if (bx) {
      var maxX = bx.scrollWidth - bx.clientWidth;
      var px = maxX > 0 ? Math.min(1, Math.max(0, Math.abs(bx.scrollLeft) / maxX)) : 0;
      $('rd-prog').style.width = (px * 100).toFixed(2) + '%';
      var ix = rdPageAt();
      if (ix && ix !== RD.page) {
        RD.page = ix;
        $('rd-count').textContent = ix + ' / ' + RD.total;
        saveProgress();
        rdPreload();
      }
    }
    return;
  }
  var y = window.pageYOffset || document.documentElement.scrollTop || 0;
  var max = document.documentElement.scrollHeight - window.innerHeight;
  var pct = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
  $('rd-prog').style.width = (pct * 100).toFixed(2) + '%';
  var imgs = $('rd-pages').children, line = window.innerHeight * 0.45, idx = 0;
  for (var i = 0; i < imgs.length; i++) {
    if (imgs[i].getBoundingClientRect().top <= line) idx = i + 1;
  }
  if (idx && idx !== RD.page) {
    RD.page = idx;
    $('rd-count').textContent = idx + ' / ' + RD.total;
    saveProgress();
    rdPreload();
  }
  var dy = y - RD.lastY;
  if (Math.abs(dy) > 8) {
    if (dy > 0 && y > 40) setChrome(false);
    else if (dy < 0) setChrome(true);
    RD.lastY = y;
  }
}
export function viewReader(addr, chKey, keepScroll) {
  var box = $('rd-pages');
  if (!byId(addr) && !TCACHE[addr]) {
    /* changed (build 34): this is the cold shared-link case. The key is resolved
       against the title list, which has not arrived yet on a fresh tab, so the view
       waits for it instead of painting the 404 card over data still on its way. */
    var seq = setVIEW_SEQ(VIEW_SEQ + 1);
    if (!keepScroll) box.innerHTML = '<div class="frame state" style="margin:70px 16px 0"><span class="kick">' + esc(T().loading) + '</span></div>';
    titleKeyReady(addr).then(function (id) {
      if (seq !== VIEW_SEQ) return;
      if (!id) { box.innerHTML = goneCardHtml(true); return; }
      viewReader(id, chKey, keepScroll);
    }, function () {});
    return;
  }
  var id = addr;
  var mine = setVIEW_SEQ(VIEW_SEQ + 1);
  if (!keepScroll) box.innerHTML = '';
  Promise.all([getTitle(id), getChapters(id)]).then(function (res) {
    if (mine !== VIEW_SEQ) return;
    var t = res[0], chs = res[1], ch = findChapter(chs, chKey);
    moveToSlug(t);
    if (!ch) {
      box.innerHTML = '<div class="frame state" style="margin:70px 16px 0"><span class="kick">404</span><b>' + esc(T().chMissing) +
        '</b><p>' + esc(T().chMissingLine) + '</p><a class="btn ghost" href="' + titleHref(id) + '">' + esc(T().chaptersLabel) + '</a></div>';
      $('rd-name').innerHTML = '<b>' + esc(name(t)) + '</b><span>' + esc(T().chMissing) + '</span>';
      $('rd-nav').innerHTML = '';
      return;
    }
    var idx = chs.indexOf(ch), prev = idx > 0 ? chs[idx - 1] : null, next = idx < chs.length - 1 ? chs[idx + 1] : null;
    var saved = readState()[id] && readState()[id][ch.num];
    document.documentElement.removeAttribute('data-rd-auto');
    setRD({ id: id, t: t, ch: ch, chs: chs, total: ch.pages.length, page: 0, lastY: 0, chrome: true, saveT: null,
      mode: rdModeFor(id) });
    applyReaderSet();
    $('rd-name').innerHTML = '<b>' + esc(name(t)) + '</b><span>' + esc(chLabel(ch)) + '</span>';
    $('rd-back').setAttribute('href', titleHref(id));
    $('rd-count').textContent = '1 / ' + (ch.pages.length || 0);
    $('rd-prog').style.width = '0%';
    setChrome(true);
    if (ch.pages.length) {
      box.innerHTML = ch.pages.map(function (u, i) {
        return '<img src="' + esc(u) + '" alt="" ' + (i < 2 ? '' : 'loading="lazy" ') + 'decoding="async">';
      }).join('');
      /* hold the page box at the first page's ratio so lazy pages do not jump the layout */
      var first = box.querySelector('img');
      var ratio = function () {
        if (first && first.naturalWidth && first.naturalHeight) {
          box.style.setProperty('--pgr', (first.naturalWidth / first.naturalHeight).toFixed(4));
          rdScroll();
        }
      };
      if (first) { if (first.complete) ratio(); else first.addEventListener('load', ratio); }
      RD.page = RD.page || 1;
      rdPreload();
    } else {
      box.innerHTML = '<div class="frame state" style="margin:70px 16px 0"><span class="kick">EMPTY</span><b>' + esc(T().noPages) +
        '</b><p>' + esc(T().noPagesLine) + '</p><a class="btn ghost" href="' + titleHref(id) + '">' + esc(T().chaptersLabel) + '</a></div>';
    }
    var nav = '';
    nav += prev ? '<a class="btn ghost" href="' + L('/read/' + encodeURIComponent(id) + '/' + encodeURIComponent(prev.num)) + '">' + esc(T().prevCh) + '</a>'
                 : '<span class="btn ghost off">' + esc(T().prevCh) + '</span>';
    nav += next ? '<a class="btn solid" href="' + L('/read/' + encodeURIComponent(id) + '/' + encodeURIComponent(next.num)) + '">' + esc(T().nextCh) + '</a>'
                : '<span class="btn ghost off">' + esc(T().nextCh) + '</span>';
    nav += '<button class="btn ghost" type="button" data-act="copy" data-path="/' + esc(state.lang) + '/read/' + esc(encodeURIComponent(id)) + '/' + esc(encodeURIComponent(ch.num)) + '">' +
      '<svg class="ico" aria-hidden="true"><use href="#i-copy"/></svg>' + esc(T().copyLink) + '</button>';
    nav += '<a class="btn ghost" href="' + titleHref(id) + '">' + esc(T().chaptersLabel) + '</a>';
    $('rd-nav').innerHTML = nav;
    setRead(id, ch.num, 1);
    if (!keepScroll) {
      window.scrollTo(0, 0);
      if (saved && saved > 1) restorePage(saved);
    }
    rdScroll();
  }).catch(function () {
    if (mine !== VIEW_SEQ) return;
    box.innerHTML = '<div class="frame state" style="margin:70px 16px 0"><span class="kick">OFFLINE</span><b>' + esc(T().errTitle) +
      '</b><p>' + esc(T().errLine) + '</p><a class="btn ghost" href="' + L('/') + '">' + esc(T().backHome) + '</a></div>';
  });
}
