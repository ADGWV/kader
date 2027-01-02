/* KADER / views/search.js
   search: the field, the results, and the Arabic normalisation

   Split out of the single assets/js/app-37.js in build 38. The code is the
   same code: the split added the import and export lines, the setters at the end,
   and turned a write from another module into a setter call. */
import { T } from '../core/i18n.js';
import { parseRoute, searchQuery } from '../core/router.js';
import { setSqT, sqT, state } from '../core/state.js';
import { gridHtml, offlineCard } from '../ui/components.js';
import { $, esc, num, skelHtml } from '../ui/dom.js';
import { searchTitles } from './home.js';


/* --- search --- */
function searchHtml() {
  var t = T();
  return '<div class="lbl" style="margin-top:16px"><b>' + esc(t.searchTitle) + '</b></div>' +
    '<div class="srchbar">' +
      '<svg class="ico" aria-hidden="true"><use href="#i-search"/></svg>' +
      '<input id="q-page" type="search" autocomplete="off" enterkeyhint="search" value="' + esc(state.sq) + '" placeholder="' + esc(t.searchPh) + '">' +
      '<button class="sq" id="q-clear" type="button" aria-label="' + esc(t.clear) + '"' + (state.sq ? '' : ' hidden') + '>' +
        '<svg class="ico" aria-hidden="true"><use href="#i-x"/></svg></button>' +
    '</div>' +
    '<div id="sr-body"></div>';
}
export function viewSearch() {
  $('view-search').innerHTML = searchHtml();
  var d = $('q-desk');
  if (d) d.value = state.sq;
  renderSearchBody();
}
function renderSearchBody() {
  var box = $('sr-body');
  if (!box) return;
  var t = T(), q = state.sq.trim(), clr = $('q-clear');
  if (clr) clr.hidden = !q;
  if (!state.loaded && !state.failed) { box.innerHTML = skelHtml(6); return; }
  if (state.failed && !state.titles.length) { box.innerHTML = offlineCard(); return; }
  if (!q) {
    box.innerHTML = '<div class="frame state" style="margin-top:12px"><span class="kick">SEARCH</span><b>' + esc(t.searchHint) +
      '</b><p>' + esc(t.searchHintLine) + '</p></div>';
    return;
  }
  var hits = searchTitles(q);
  if (!hits.length) {
    box.innerHTML = '<div class="frame state" style="margin-top:12px"><span class="kick">EMPTY</span><b>' +
      esc(t.searchNone) + '</b><p>' + esc(t.searchNoneLine) + '</p>' +
      '<button class="btn ghost" type="button" id="q-clear2">' + esc(t.clear) + '</button></div>';
    return;
  }
  box.innerHTML = '<div class="lbl" style="margin-top:14px"><b>' + esc(t.resultsLabel) + '</b>' +
    '<span class="chip" style="pointer-events:none">' + esc(num(hits.length)) + '</span></div>' + gridHtml(hits, true);
}
export function goSearch(q, src) {
  q = String(q == null ? '' : q).trim();
  state.sq = q;
  var p = '#/' + state.lang + '/search' + searchQuery(q);
  if (parseRoute().view === 'search') {
    try { history.replaceState(null, '', p); } catch (e) { location.hash = p; }
    var d = $('q-desk'), m = $('q-page');
    if (d && src !== 'desk') d.value = q;
    if (m && src !== 'page') m.value = q;
    renderSearchBody();
  } else {
    location.hash = p;
  }
}
export function onSearchInput(v, src) {
  clearTimeout(sqT);
  setSqT(setTimeout(function () { goSearch(v, src); }, 220));
}