/* KADER / views/home.js
   the home screen: hero, continue reading, latest, library, ranked, genres, empty state

   Split out of the single assets/js/app-37.js in build 38. The code is the
   same code: the split added the import and export lines, the setters at the end,
   and turned a write from another module into a setter call. */
import { T, applyLang, desc, gname, name, statusLabel, typeLabel } from '../core/i18n.js';
import { L, renderActive } from '../core/router.js';
import { DOC, TCACHE, isObj, lsJSON, state } from '../core/state.js';
import { newestProgress } from '../data/firestore.js';
import { chLabel, fmtDate } from '../data/reader.js';
import { titleHref } from '../data/slugs.js';
import { renderNav, rowHtml } from '../ui/components.js';
import { $, byId, chapterHtml, esc, nnum, num, show, skelHtml } from '../ui/dom.js';


export function renderHero() {
  var t = T(), item = byId(state.heroId);
  if (!item) { show('hero', false); return; }
  show('hero', true);
  var inList = state.list.indexOf(item.id) > -1;
  var d = desc(item);
  var hasDesc = d && d.trim().length > 4;
  var cover = item.cover || '', wide = item.wide || '';
  var img = '';
  if (cover || wide) {
    /* desktop shows the portrait cover, the phone slot is landscape and takes the wide banner */
    img = '<picture>' +
      (cover ? '<source media="(min-width:1000px)" srcset="' + esc(cover) + '">' : '') +
      '<img src="' + esc(wide || cover) + '" alt="' + esc(name(item)) + '" width="1200" height="600" fetchpriority="high" decoding="async">' +
      '</picture>';
  }
  var href = titleHref(item);
  $('hero-in').innerHTML =
    '<div class="txt">' +
      '<span class="tag">' + esc(t.featured) + ' //</span>' +
      '<h2 id="hero-title"><a href="' + href + '">' + esc(name(item)) + '</a></h2>' +
      '<div class="meta">' +
        '<span>' + esc(typeLabel(item)) + '</span>' +
        (item.ch ? '<span>' + chapterHtml(item) + '</span>' : '') +
        (item.rating ? '<span dir="ltr"><span class="n">★ ' + num(item.rating) + '</span></span>' : '') +
        '<span>' + esc(statusLabel(item)) + '</span>' +
        (item.year ? '<span dir="ltr"><span class="n">' + num(item.year) + '</span></span>' : '') +
      '</div>' +
      (hasDesc ? '<p>' + esc(d) + '</p>' : '') +
      '<div class="acts">' +
        (item.ch
          ? '<button class="btn solid" type="button" data-act="read" data-id="' + esc(item.id) + '">' +
              '<svg class="ico" aria-hidden="true"><use href="#i-play"/></svg>' + esc(t.readNow) + '</button>'
          : '<span class="quiet">' + esc(t.noChapters) + '</span>') +
        '<button class="btn ghost" type="button" data-act="list" data-id="' + esc(item.id) + '" aria-pressed="' + (inList ? 'true' : 'false') + '">' +
          (inList ? esc(t.inList) : esc(t.addList)) + '</button>' +
      '</div>' +
    '</div>' +
    '<div class="cover">' + (img ? '<a class="coverlink" href="' + href + '" tabindex="-1" aria-hidden="true">' + img + '</a>' : img) + '</div>';
}

export function lastRead() {
  var last = lsJSON('kader.last', null, isObj);
  var srv = DOC && DOC.progress ? newestProgress(DOC.progress) : null;
  if (srv && (!last || (srv.p.at || 0) > (last.at || 0))) {
    var t = byId(srv.id) || TCACHE[srv.id];
    if (t) return { id: srv.id, title: name(t), cover: t.cover, chapter: srv.p.chapter, page: srv.p.page, total: srv.p.total, at: srv.p.at };
  }
  if (!last || !last.title) return null;
  return last;
}
function renderContinue() {
  var t = T(), last = lastRead(), item = last && byId(last.id);
  if (!item) { show('continue', false); return; }
  show('continue', true);
  last = { id: item.id, title: name(item), cover: item.cover || item.wide, chapter: last.chapter, page: last.page, total: last.total };
  var total = last.total || 0, page = last.page || 0;
  var pct = total ? Math.max(0, Math.min(100, Math.round((page / total) * 100))) : 0;
  var segs = 20, filled = Math.round((pct / 100) * segs), html = '';
  for (var i = 0; i < segs; i++) html += '<i class="' + (i < filled - 1 ? 'f' : (i === filled - 1 ? 'c' : '')) + '"></i>';
  $('cont-in').innerHTML =
    '<a class="in" href="' + titleHref(last.id) + '">' +
      '<span class="tile">' + (last.cover ? '<img src="' + esc(last.cover) + '" alt="" loading="lazy" width="92" height="138">' : '') + '</span>' +
      '<span class="t">' +
        '<b>' + esc(last.title) + '</b>' +
        '<small>' + esc(t.chapter) + ' ' + nnum(last.chapter) + '، ' + esc(t.page) + ' ' + nnum(page) + ' ' + esc(t.of) + ' ' + nnum(total) + '</small>' +
        '<span class="blocks" aria-hidden="true">' + html + '</span>' +
      '</span>' +
      '<span class="sq" aria-hidden="true" style="width:40px;height:40px">' +
        '<svg class="ico" aria-hidden="true"><use href="#i-play"/></svg></span>' +
    '</a>';
}

/* added (build 29): the newest chapters across every title, newest first. The panel
   stamps latestNum / latestName / latestAt on the title when a chapter is saved, so
   this section costs no extra read: it is built from the titles already in memory. */
function renderLatest() {
  var t = T(), sec = $('latest'), box = $('latest-rows'), lbl = $('lbl-latest');
  if (!sec || !box) return;
  var rows = state.titles.filter(function (x) { return Number(x.latestNum) > 0; })
    .sort(function (a, b) {
      return String(b.latestAt || b.updated || '').localeCompare(String(a.latestAt || a.updated || ''));
    }).slice(0, 6);
  if (lbl) lbl.innerHTML = '<b>' + esc(t.latestTitle) + '</b>';
  show('latest', rows.length > 0);
  box.innerHTML = rows.map(function (x) {
    var nm = state.lang === 'en' ? (x.en || x.ar) : (x.ar || x.en);
    var when = x.latestAt ? fmtDate(x.latestAt) : '';
    var line = (x.latestName || chLabel({ num: x.latestNum })) + (when ? ' · ' + when : '');
    return '<a class="r" href="' + L('/read/' + encodeURIComponent(x.id) + '/' + encodeURIComponent(x.latestNum)) + '">' +
      '<span class="rn n">' + esc(x.latestNum) + '</span>' +
      '<span class="t"><b>' + esc(nm) + '</b><small>' + esc(line) + '</small></span>' +
      '<span class="mk" aria-hidden="true"></span></a>';
  }).join('');
}

function visibleTitles() {
  return state.titles.filter(function (t) {
    if (state.genre && (t.genres || []).indexOf(state.genre) === -1) return false;
    return true;
  });
}

export function renderLibrary() {
  var list = visibleTitles();
  var filtered = !!state.genre;
  /* the same loading grid the explore and search views use: the home library
     shows it too instead of standing empty while the read is in flight */
  if (!state.loaded && !state.failed) { show('library', true); $('lib-rows').innerHTML = skelHtml(6); return; }
  /* the featured title is in the list like any other, just not pinned to the first row */
  if (!filtered && list.length > 1) {
    list = list.filter(function (t) { return t.id !== state.heroId; })
               .concat(list.filter(function (t) { return t.id === state.heroId; }));
  }
  show('library', list.length > 0 || filtered);
  if (!list.length) {
    $('lib-rows').innerHTML = filtered
      ? '<div class="frame state" style="margin:0"><span class="kick">EMPTY</span><b>' + esc(T().noGenreHits) +
        '</b><p>' + esc(T().noGenreLine) + '</p>' +
        '<button class="btn ghost" type="button" data-clear="1">' + esc(T().clear) + '</button></div>'
      : '';
    return;
  }
  $('lib-rows').innerHTML = list.map(rowHtml).join('');
}

function renderRanked() {
  var top = state.titles.slice().sort(function (a, b) { return (b.rating || 0) - (a.rating || 0); }).slice(0, 5);
  show('ranked', top.length > 0);
  if (!top.length) { $('rank-rows').innerHTML = ''; return; }
  $('rank-rows').innerHTML = top.map(function (item, i) {
    var thumb = item.cover || item.wide || '';
    /* the same shape as a library row (cover, title, trailing mark) so the
       titles line up across both sections, and the rank sits at the far end
       as an index instead of taking the title's place */
    return '<a class="r" href="' + titleHref(item) + '">' +
        '<span class="tile">' + (thumb ? '<img src="' + esc(thumb) + '" alt="" loading="lazy" decoding="async" width="92" height="138">' : '') + '</span>' +
        '<span class="t"><b>' + esc(name(item)) + '</b><small>' + chapterHtml(item) + '</small></span>' +
        '<span class="rk" dir="ltr">' + esc(('0' + (i + 1)).slice(-2)) + '</span>' +
      '</a>';
  }).join('');
}

export function renderGenres() {
  var counts = {};
  state.titles.forEach(function (t) { (t.genres || []).forEach(function (g) { counts[g] = (counts[g] || 0) + 1; }); });
  var keys = Object.keys(counts).sort(function (a, b) { return counts[b] - counts[a]; });
  show('genres', keys.length > 0);
  $('gen-list').innerHTML = keys.map(function (k) {
    return '<button class="g" type="button" data-genre="' + esc(k) + '" aria-pressed="' + (state.genre === k ? 'true' : 'false') + '">' +
      esc(gname(k)) + ' <em>' + esc(num(counts[k])) + '</em></button>';
  }).join('') +
    '<a class="g more" href="' + L('/explore') + '">' + esc(T().allGenres) + '</a>';
}

function renderEmpty() {
  var box = $('empty');
  /* an empty library is a fact about the server, not about the page: until the
     read settles, only the skeleton speaks. */
  if (state.titles.length || (!state.loaded && !state.failed)) { show('empty', false); return; }
  var t = T();
  var failed = state.failed;
  box.innerHTML =
    '<div class="frame state">' +
      '<span class="kick">' + esc(failed ? t.errKicker : t.emptyKicker) + '</span>' +
      '<b>' + esc(failed ? t.errTitle : t.emptyTitle) + '</b>' +
      '<p>' + esc(failed ? t.errLine : t.emptyLine) + '</p>' +
      (failed ? '<button class="btn ghost" type="button" data-retry="1">' + esc(t.retry) + '</button>' : '') +
    '</div>';
  show('empty', true);
}

export function render() {
  applyLang();
  renderHero();
  renderContinue();
  renderLatest();
  renderLibrary();
  renderRanked();
  renderGenres();
  renderEmpty();
  renderNav();
  /* one visible column when only one of the two lists is on the page */
  var one = ($('library').hasAttribute('hidden') ? 0 : 1) + ($('ranked').hasAttribute('hidden') ? 0 : 1);
  var cols = document.querySelector('.cols');
  if (cols) cols.className = 'cols' + (one < 2 ? ' single' : '');
  renderActive();
}

/* ---------- explore and search ---------- */
/* Arabic search has to ignore the things people do not type: harakat, and the
   alef / ya / ta marbuta shapes that vary from keyboard to keyboard. */
export function normAr(v) {
  return String(v == null ? '' : v).toLowerCase()
    .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
    .replace(/[\u0623\u0625\u0622\u0671]/g, '\u0627')
    .replace(/\u0649/g, '\u064A')
    .replace(/\u0629/g, '\u0647');
}
export function searchTitles(q) {
  var n = normAr(q).trim();
  if (!n) return [];
  return state.titles.filter(function (t) {
    var hay = normAr([t.ar, t.en, t.author].join(' '));
    return hay.indexOf(n) > -1;
  });
}
export function sortTitles(list, sort) {
  var arr = list.slice();
  if (sort === 'rank') {
    arr.sort(function (a, b) { return (b.rating || 0) - (a.rating || 0) || (b.ch || 0) - (a.ch || 0); });
  } else if (sort === 'new') {
    arr.sort(function (a, b) { return (parseInt(b.year, 10) || 0) - (parseInt(a.year, 10) || 0) || String(b.created || '').localeCompare(String(a.created || '')); });
  } else if (sort === 'alpha') {
    arr.sort(function (a, b) { return name(a).localeCompare(name(b), state.lang === 'ar' ? 'ar' : 'en'); });
  } else {
    arr.sort(function (a, b) { return String(b.updated || '').localeCompare(String(a.updated || '')) || (parseInt(b.year, 10) || 0) - (parseInt(a.year, 10) || 0); });
  }
  return arr;
}
export function stKey(t) {
  var s = String(t.status || '');
  if (s === '\u0645\u0643\u062A\u0645\u0644' || s.toLowerCase() === 'completed') return 'completed';
  if (s) return 'ongoing';
  return '';
}

/* --- explore --- */
/* one genre list, drawn three ways: a short strip, a grouped panel, and the
   admin grid. They all read GENRES, so a new genre appears everywhere at once. */
export function genreCounts() {
  var c = {};
  state.titles.forEach(function (x) { (x.genres || []).forEach(function (g) { c[g] = (c[g] || 0) + 1; }); });
  return c;
}
export function gLabel(g) { return state.lang === 'ar' ? g.ar : g.en; }