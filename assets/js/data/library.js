/* KADER / data/library.js
   loading the title list from Firestore and keeping the cache honest

   Split out of the single assets/js/app-37.js in build 38. The code is the
   same code: the split added the import and export lines, the setters at the end,
   and turned a write from another module into a setter call. */
import { showBootError } from '../core/boot.js';
import { FIREBASE, FS_TITLES } from '../core/config.js';
import { BOOTERR, loadDone, setBOOTERR, state } from '../core/state.js';
import { render } from '../views/home.js';
import { mapDoc } from './firestore.js';
import { pruneStale } from './moderation.js';

export function pickHero(list) {
  for (var i = 0; i < list.length; i++) if (list[i].feat) return list[i].id;
  return list.length ? list[0].id : null;
}
export function loadLive() {
  var url = FS_TITLES + '?pageSize=100&key=' + encodeURIComponent(FIREBASE.apiKey);
  var ctl = ('AbortController' in window) ? new AbortController() : null;
  var timer = setTimeout(function () { if (ctl) ctl.abort(); }, 6000);
  return fetch(url, ctl ? { signal: ctl.signal } : {})
    .then(function (r) { clearTimeout(timer); if (!r.ok) throw new Error('http ' + r.status); return r.json(); })
    .then(function (j) {
      return (j.documents || []).map(mapDoc).filter(function (t) { return t.ar || t.en; })
        .sort(function (a, b) { return String(b.updated).localeCompare(String(a.updated)); });
    });
}
export function load() {
  state.failed = false;
  var done = false, watch = null;
  /* whatever happens, the page stops being skeletons: a read that never settles
     turns into the offline card instead of a permanent loading state */
  var finish = function (list, failed) {
    if (done) return;
    done = true;
    if (watch) clearTimeout(watch);
    state.titles = list || [];
    state.heroId = list ? pickHero(list) : null;
    state.failed = !!failed;
    state.loaded = true;
    loadDone();
    try { pruneStale(); } catch (e) {}
    try { render(); } catch (e) {
      if (!BOOTERR) setBOOTERR({ at: 'render', msg: String((e && e.message) || e) });
      showBootError();
    }
  };
  watch = setTimeout(function () { finish(null, true); }, 12000);
  loadLive().then(function (list) { finish(list, false); }, function () { finish(null, true); });
}