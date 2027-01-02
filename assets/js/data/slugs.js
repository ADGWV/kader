/* KADER / data/slugs.js
   the readable address of a title: slug, lookup, claim, and the move to the new address

   Split out of the single assets/js/app-37.js in build 38. The code is the
   same code: the split added the import and export lines, the setters at the end,
   and turned a write from another module into a setter call. */
import { BASE, FIREBASE } from '../core/config.js';
import { name } from '../core/i18n.js';
import { L, parseRoute } from '../core/router.js';
import { TCACHE, state } from '../core/state.js';
import { byId } from '../ui/dom.js';
import { fieldVal, fsDocs, fsGet, fstr } from './firestore.js';
import { fsCreateId } from './handles.js';

/* the readable part of a title address: Arabic letters kept, spaces become dashes.
   One function so switching to latin later is a single change. */
export function slugifyTitle(x) {
  var v = String(x || '');
  try { v = v.normalize('NFKC'); } catch (e) {}
  return v
    .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
    .replace(/[\u0623\u0625\u0622]/g, '\u0627')
    .replace(/\u0649/g, '\u064A')
    .replace(/\u0629/g, '\u0647')
    .replace(/\u0624/g, '\u0648')
    .replace(/\u0626/g, '\u064A')
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}
export function titleSlug(t) {
  if (!t) return '';
  return t.slug || slugifyTitle(name(t) || t.ar || t.en || '') || '';
}
function titleKeyOf(x) {
  var t = (x && typeof x === 'object') ? x : (byId(x) || TCACHE[x] || null);
  return (t && (titleSlug(t) || t.id)) || String(x || '');
}
export function titleHref(x) { return L('/title/' + encodeURI(titleKeyOf(x))); }
/* an address segment may be the old id or the slug; both land on the title */
export function resolveTitleKey(k) {
  var key = String(k || '');
  if (byId(key) || TCACHE[key]) return Promise.resolve(key);
  /* a Firestore document id is 20 characters of letters and digits, and a title id
     is never a slug. Asking Firestore for slugs/<id> on every static title page
     load produced a 4xx that had no answer to give: skip the round trip. */
  if (/^[A-Za-z0-9]{15,}$/.test(key)) return Promise.resolve(key);
  return fsGet(fsDocs('slugs/' + encodeURIComponent(key)) + '?key=' + encodeURIComponent(FIREBASE.apiKey))
    .then(function (j) {
      var id = j && j.fields && j.fields.titleId ? fieldVal(j.fields.titleId) : '';
      if (id) return id;
      return slugFallback(key);
    }, function () { return slugFallback(key); });
}
/* a title saved before slugs existed has no mapping document yet; its
   address is worked out from the catalogue without writing anything */
function allTitles() {
  var out = [], seen = {};
  function add(t) { if (t && t.id && !seen[t.id]) { seen[t.id] = 1; out.push(t); } }
  (state.titles || []).forEach(add);
  (state.list || []).forEach(function (x) { add(typeof x === 'string' ? (byId(x) || TCACHE[x]) : x); });
  for (var k in TCACHE) add(TCACHE[k]);
  return out;
}
function slugFallback(key) {
  var want = String(key || '').toLowerCase(), hit = '';
  allTitles().forEach(function (t) {
    if (hit) return;
    if (String(titleSlug(t) || '').toLowerCase() === want) hit = t.id;
  });
  return Promise.resolve(hit || key);
}
/* one document per slug, additive: nothing is moved or deleted */
export function claimSlug(base, titleId) {
  var clean = String(base || '').slice(0, 80) || ('title-' + String(titleId || '').slice(0, 6));
  var tries = 0;
  function attempt(name) {
    return fsCreateId('slugs', name, {
      titleId: fstr(String(titleId || '')), slug: fstr(name), at: fstr(new Date().toISOString())
    }).then(function () { return name; }, function (e) {
      var m = String((e && e.message) || e);
      if (!/409|ALREADY_EXISTS|already exists/i.test(m)) throw e;
      /* the same title keeping its own slug is not a collision */
      return fsGet(fsDocs('slugs/' + encodeURIComponent(name)) + '?key=' + encodeURIComponent(FIREBASE.apiKey))
        .then(function (j) {
          var owner = j && j.fields && j.fields.titleId ? fieldVal(j.fields.titleId) : '';
          if (owner && String(owner) === String(titleId)) return name;
          if (tries >= 24) throw new Error('slug');
          tries++;
          return attempt(clean + '-' + (tries + 1));
        }, function () {
          if (tries >= 24) throw new Error('slug');
          tries++;
          return attempt(clean + '-' + (tries + 1));
        });
    });
  }
  return attempt(clean);
}
/* keep the address bar on the slug once the title is known */
export function moveToSlug(t) {
  if (!t || !t.slug) return;
  var r = parseRoute();
  if (r.view !== 'title' && r.view !== 'read') return;
  var cur = decodeURIComponent(String(r.id || ''));
  var base = BASE + (r.lang || state.lang) + '/title/' + encodeURI(t.slug) + '/' +
    (r.view === 'read' ? encodeURI(String(r.ch || '')) + '/' : '');
  /* the slug is known only now, which is exactly when a legacy hash route from the
     link that was opened has to go: the path moves to the slug and the hash is
     dropped in the same replace, so the two never disagree. */
  var have = String(location.pathname) + String(location.search);
  var hash = String(location.hash || '');
  if (cur === t.slug && have === base && !hash) return;
  if (have !== base || hash) { try { history.replaceState(null, '', base); } catch (e) {} }
}