/* KADER / views/explore.js
   explore: the genre strip, the grouped panel, and the filter

   Split out of the single assets/js/app-37.js in build 38. The code is the
   same code: the split added the import and export lines, the setters at the end,
   and turned a write from another module into a setter call. */
import { GENRES, GENRE_GROUPS, GKEYS } from '../core/genres.js';
import { T } from '../core/i18n.js';
import { exQuery } from '../core/router.js';
import { state } from '../core/state.js';
import { ddHtml, ddOn, fchipHtml, gridHtml, offlineCard } from '../ui/components.js';
import { $, esc, num, skelHtml } from '../ui/dom.js';
import { gLabel, genreCounts, sortTitles, stKey } from './home.js';

/* the strip stays short: the genres in use, and the one being filtered on */
export function exStripHtml() {
  var t = T(), counts = genreCounts(), ex = state.ex;
  var used = Object.keys(counts).sort(function (a, b) { return counts[b] - counts[a]; });
  var top = used.slice(0, 8);
  if (ex.genre && top.indexOf(ex.genre) < 0) top.push(ex.genre);
  return '<button class="fchip' + (ex.genre ? '' : ' on') + '" type="button" data-fgenre="">' + esc(t.allGenres) + '</button>' +
    top.map(function (k) { return fchipHtml(k, counts); }).join('') +
    '<button class="fchip more" type="button" data-gmore="1" aria-expanded="' + (ex.more ? 'true' : 'false') + '">' +
      '<svg class="ico" aria-hidden="true"><use href="#i-plus"/></svg>' +
      esc(ex.more ? t.exLess : t.exMore) + ' <em>' + esc(num(GKEYS.length)) + '</em></button>';
}
export function exPanelHtml() {
  var counts = genreCounts();
  return GENRE_GROUPS.map(function (g) {
    return '<div class="gsec"><div class="gsec-h"><b>' + esc(gLabel(g)) + '</b>' +
        '<span class="n">' + esc(num(g.keys.length)) + '</span></div>' +
      '<div class="gsec-b">' + g.keys.map(function (k) { return fchipHtml(k, counts); }).join('') + '</div></div>';
  }).join('');
}
function exploreHtml() {
  var t = T(), ex = state.ex;
  var chips = exStripHtml();
  return '<div class="lbl" style="margin-top:16px"><b>' + esc(t.exploreTitle) + '</b>' +
      '<span class="chip" id="ex-count" style="pointer-events:none">' + esc(num(exCount())) + '</span></div>' +
    '<div class="fbar">' +
      '<div class="fchips" id="ex-genres">' + chips + '</div>' +
      '<div class="frow">' +
        ddHtml('ex-status', t.fStatus, [
          { v: '', t: t.allStatus },
          { v: 'ongoing', t: t.statusOngoing },
          { v: 'completed', t: t.statusCompleted }
        ], ex.status, 'grow') +
        ddHtml('ex-sort', t.fSort, [
          { v: 'update', t: t.sortUpdate },
          { v: 'rank', t: t.sortRank },
          { v: 'new', t: t.sortNew },
          { v: 'alpha', t: t.sortAlpha }
        ], ex.sort || 'update', 'grow') +
        '<button class="fclear" type="button" id="ex-clear" title="' + esc(t.clearFilters) + '" aria-label="' + esc(t.clearFilters) + '"' +
          (ex.genre || ex.status || ex.sort !== 'update' ? '' : ' hidden') + '>' +
          '<svg class="ico" aria-hidden="true"><use href="#i-x"/></svg></button>' +
      '</div>' +
    '</div>' +
    '<div class="gpanel" id="ex-gpanel"' + (ex.more ? '' : ' hidden') + '>' + exPanelHtml() + '</div>' +
    '<div id="ex-body"></div>';
}
function exList() {
  var ex = state.ex;
  return sortTitles(state.titles.filter(function (t) {
    if (ex.genre && (t.genres || []).indexOf(ex.genre) === -1) return false;
    if (ex.status && stKey(t) !== ex.status) return false;
    return true;
  }), ex.sort);
}
function exCount() { return exList().length; }
function renderExploreBody() {
  var box = $('ex-body');
  if (!box) return;
  var t = T(), ex = state.ex;
  if (!state.loaded && !state.failed) { box.innerHTML = skelHtml(6); return; }
  if (state.failed && !state.titles.length) { box.innerHTML = offlineCard(); return; }
  var list = exList();
  if (!list.length) {
    /* a genre we know, with nothing in it yet, says so instead of blaming the filters */
    var known = ex.genre && GENRES[ex.genre];
    box.innerHTML = '<div class="frame state" style="margin-top:12px"><span class="kick">EMPTY</span><b>' +
      esc(known ? t.noGenreHits : t.noHits) + '</b><p>' + esc(known ? t.noGenreLine : t.noHitsLine) + '</p>' +
      '<button class="btn ghost" type="button" id="ex-clear2">' + esc(t.clearFilters) + '</button></div>';
    return;
  }
  box.innerHTML = gridHtml(list, true);
}
export function viewExplore() {
  $('view-explore').innerHTML = exploreHtml();
  ddOn('ex-status', function (v) { setExplore('status', v); });
  ddOn('ex-sort', function (v) { setExplore('sort', v || 'update'); });
  renderExploreBody();
  var c = $('ex-count'); if (c) c.textContent = num(exCount());
}
export function setExplore(key, val) {
  state.ex[key] = val;
  var p = '#/' + state.lang + '/explore' + exQuery(state.ex);
  try { history.replaceState(null, '', p); } catch (e) { location.hash = p; }
  var box = $('view-explore');
  if (!box) return;
  var head = box.querySelector('.lbl .chip');
  if (head) head.textContent = num(exCount());
  var chips = box.querySelectorAll('[data-fgenre]');
  for (var i = 0; i < chips.length; i++) {
    var k = chips[i].getAttribute('data-fgenre');
    chips[i].classList.toggle('on', k === state.ex.genre);
  }
  var clr = $('ex-clear');
  if (clr) clr.hidden = !(state.ex.genre || state.ex.status || state.ex.sort !== 'update');
  renderExploreBody();
}
export function clearFilters() {
  state.ex = { genre: '', status: '', sort: 'update' };
  try { history.replaceState(null, '', '#/' + state.lang + '/explore'); } catch (e) {}
  viewExplore();
}