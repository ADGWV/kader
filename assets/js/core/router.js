/* KADER / core/router.js
   addresses: the hash routes, the real paths, the canonical URL, and which view is on screen

   Split out of the single assets/js/app-37.js in build 38. The code is the
   same code: the split added the import and export lines, the setters at the end,
   and turned a write from another module into a setter call. */
import { findChapter, getChapters } from '../data/firestore.js';
import { HANDLE_RE } from '../data/handles.js';
import { load } from '../data/library.js';
import { lastFor } from '../data/reader.js';
import { titleHref, titleSlug } from '../data/slugs.js';
import { renderNav } from '../ui/components.js';
import { $, byId, num, show, toast } from '../ui/dom.js';
import { viewAccount, viewLists } from '../views/account.js';
import { viewAdmin } from '../views/admin.js';
import { viewExplore } from '../views/explore.js';
import { render } from '../views/home.js';
import { viewNotifications } from '../views/notifications.js';
import { viewFollowers, viewFollowing, viewUser } from '../views/profile.js';
import { viewReader } from '../views/reader.js';
import { viewSearch } from '../views/search.js';
import { viewSettings } from '../views/settings.js';
import { closeChSheet, viewTitle } from '../views/title.js';
import { BASE } from './config.js';
import { T, applyLang, desc, name } from './i18n.js';
import { META0, RD, STATIC_DOC, TCACHE, setRD, state } from './state.js';

/* every URL is #/<lang>/... so a copied link carries the language it was read in */
export function L(p) { return BASE + '#/' + state.lang + (p || ''); }
function TP(id) { return titlePath(state.lang, id); }
/* a real path: <base><lang>/title/<id>/ (what the generated pages live at) */
export function pathRoute() {
  var p = String(location.pathname || '');
  if (BASE && p.indexOf(BASE.replace(/^https?:\/\/[^\/]+/, '')) === 0) {
    p = p.slice(BASE.replace(/^https?:\/\/[^\/]+/, '').length);
  }
  p = p.replace(/index\.html$/, '').replace(/^\/+|\/+$/g, '');
  var m = p.match(/^(ar|en)\/title\/([^\/]+)$/);
  if (m) return { view: 'title', lang: m[1], id: decodeURIComponent(m[2]), real: true };
  return null;
}
export function titlePath(lang, id) { return BASE + lang + '/title/' + encodeURIComponent(id) + '/'; }
function qsParse(str) {
  var out = {}, parts = String(str || '').split('&'), i, kv;
  for (i = 0; i < parts.length; i++) {
    if (!parts[i]) continue;
    kv = parts[i].split('=');
    try { out[decodeURIComponent(kv[0])] = decodeURIComponent((kv[1] || '').replace(/\+/g, ' ')); } catch (e) {}
  }
  return out;
}
/* only the values that differ from the default go into the address */
export function exQuery(ex) {
  var out = [];
  if (ex.genre) out.push('genre=' + encodeURIComponent(ex.genre));
  if (ex.status) out.push('status=' + encodeURIComponent(ex.status));
  if (ex.sort && ex.sort !== 'update') out.push('sort=' + encodeURIComponent(ex.sort));
  return out.length ? '?' + out.join('&') : '';
}
export function searchQuery(q) { return q ? '?q=' + encodeURIComponent(q) : ''; }
export function parseRoute() {
  var h = String(location.hash || '').replace(/^#/, '');
  var lang = null, m, qs = '', qi = h.indexOf('?');
  if (qi > -1) { qs = h.slice(qi + 1); h = h.slice(0, qi); }
  var Q = qsParse(qs);
  if ((m = h.match(/^\/(ar|en)(?=\/|$)/))) { lang = m[1]; h = h.slice(m[0].length); }
  if (!h) h = '/';
  if (h === '/' || h === 'top') return { view: 'home', lang: lang };
  if ((m = h.match(/^\/title\/([^\/]+)\/?$/))) return { view: 'title', id: decodeURIComponent(m[1]), lang: lang };
  if ((m = h.match(/^\/read\/([^\/]+)\/([^\/]+)\/?$/))) return { view: 'read', id: decodeURIComponent(m[1]), ch: decodeURIComponent(m[2]), lang: lang };
  if ((m = h.match(/^\/title\/([^\/]+)\/([^\/]+)\/?$/))) return { view: 'read', id: decodeURIComponent(m[1]), ch: decodeURIComponent(m[2]), lang: lang };
  if ((m = h.match(/^\/genre\/([^\/]+)\/?$/))) return { view: 'home', genre: decodeURIComponent(m[1]), lang: lang };
  if ((m = h.match(/^\/lists\/?$/))) return { view: 'lists', lang: lang };
  if ((m = h.match(/^\/explore\/?$/))) return { view: 'explore', lang: lang, ex: { genre: Q.genre || '', status: Q.status || '', sort: Q.sort || 'update' } };
  if ((m = h.match(/^\/search\/?$/))) return { view: 'search', lang: lang, sq: Q.q || '' };
  if ((m = h.match(/^\/account\/?$/))) return { view: 'account', lang: lang };
  if ((m = h.match(/^\/u\/([^\/]+)\/?$/))) return { view: 'user', id: decodeURIComponent(m[1]), lang: lang };
  if ((m = h.match(/^\/following\/?$/))) return { view: 'following', lang: lang };
  if ((m = h.match(/^\/notifications\/?$/))) return { view: 'notifications', lang: lang };
  if ((m = h.match(/^\/followers\/?$/))) return { view: 'followers', lang: lang };
  if ((m = h.match(/^\/settings\/?$/))) return { view: 'settings', lang: lang };
  if ((m = h.match(/^\/admin\/title\/([^\/]+)\/chapter\/([^\/]+)\/?$/))) {
    return { view: 'admin', aview: 'chapter', id: decodeURIComponent(m[1]), cid: decodeURIComponent(m[2]), lang: lang };
  }
  if ((m = h.match(/^\/admin\/title\/([^\/]+)\/?$/))) {
    return { view: 'admin', aview: 'title', id: decodeURIComponent(m[1]), lang: lang };
  }
  if ((m = h.match(/^\/admin\/users\/?$/))) return { view: 'admin', aview: 'users', lang: lang };
  if ((m = h.match(/^\/admin\/reports\/?$/))) return { view: 'admin', aview: 'reports', lang: lang };
  if ((m = h.match(/^\/admin\/settings\/?$/))) return { view: 'admin', aview: 'settings', lang: lang };
  if ((m = h.match(/^\/admin\/?$/))) return { view: 'admin', lang: lang };
  if (h === 'library' || h === 'ranked' || h === 'genres') return { view: 'home', anchor: h, lang: lang };
  return { view: 'home', lang: lang };
}
function pathFor(r) {
  var lg = r.lang || state.lang;
  if (r.view === 'title') return '#/' + lg + '/title/' + encodeURI(r.id);
  if (r.view === 'read') return '#/' + lg + '/read/' + encodeURI(r.id) + '/' + encodeURIComponent(r.ch);
  if (r.view === 'lists') return '#/' + lg + '/lists';
  if (r.view === 'account') return '#/' + lg + '/account';
  if (r.view === 'user') return '#/' + lg + '/u/' + encodeURI(r.id);
  if (r.view === 'following') return '#/' + lg + '/following';
  if (r.view === 'notifications') return '#/' + lg + '/notifications';
  if (r.view === 'followers') return '#/' + lg + '/followers';
  if (r.view === 'settings') return '#/' + lg + '/settings';
  if (r.view === 'explore') return '#/' + lg + '/explore' + exQuery(r.ex || state.ex);
  if (r.view === 'search') return '#/' + lg + '/search' + searchQuery(r.sq == null ? state.sq : r.sq);
  if (r.view === 'admin') {
    if (r.aview === 'settings') return '#/' + lg + '/admin/settings';
    if (r.aview === 'users') return '#/' + lg + '/admin/users';
    if (r.aview === 'reports') return '#/' + lg + '/admin/reports';
    if (r.aview === 'chapter') return '#/' + lg + '/admin/title/' + encodeURIComponent(r.id) + '/chapter/' + encodeURIComponent(r.cid);
    if (r.aview === 'title') return '#/' + lg + '/admin/title/' + encodeURIComponent(r.id);
    return '#/' + lg + '/admin';
  }
  if (r.view === 'home' && r.genre) return '#/' + lg + '/genre/' + encodeURIComponent(r.genre);
  return '#/' + lg;
}
/* write the canonical URL (language included) without adding a history entry */
export function canon(r) {
  if ((r.view === 'title' || r.view === 'read') && r.id) {
    /* the readable address is the canonical one now; the generated static page
       under /<lang>/title/<id>/ stays where it is and keeps serving share cards */
    var tt = byId(r.id) || TCACHE[r.id] || null;
    var key = (tt && titleSlug(tt)) || r.id;
    var want = '#/' + (r.lang || state.lang) + '/title/' + encodeURI(key) +
      (r.view === 'read' ? '/' + encodeURI(String(r.ch || '')) : '');
    if (location.hash !== want) { try { history.replaceState(null, '', want); } catch (e) {} }
    return;
  }
  var p = pathFor(r);
  if (STATIC_DOC) {
    /* we are standing on a generated title page. Its shell is the same app, so
       the address can move back to the root without reloading the document;
       only if that is refused do we navigate for real. */
    try { history.replaceState(null, '', BASE + p); return; } catch (e) {}
    try { location.replace(BASE + p); } catch (e2) { location.href = BASE + p; }
    return;
  }
  if (String(location.hash) === p) return;
  try { history.replaceState(null, '', p); } catch (e) { location.hash = p; }
}
function absLink(path) { return String(location.href).split('#')[0] + '#' + path; }
/* a profile is addressed by @handle when there is one, and the raw uid keeps
   working so nothing shared before handles existed breaks */
/* the address carries a literal @: #/ar/u/@Omar_Shadow */
export function U(x) {
  var v = String(x || '');
  return L('/u/' + encodeURI(v.charAt(0) === '@' ? v : (HANDLE_RE.test(v) ? '@' + v : v)));
}
function profilePath(u) { return U((u && u.handle) ? u.handle : (u && u.id) || ''); }
export function setMeta(title, desc) {
  document.title = title || META0.title;
  var put = function (sel, val) {
    var e = document.querySelector(sel);
    if (e) e.setAttribute('content', val);
  };
  put('meta[property="og:title"]', title || 'كادر — KADER');
  put('meta[name="twitter:title"]', title || 'كادر — KADER');
  put('meta[property="og:description"]', desc || META0.desc);
  put('meta[name="twitter:description"]', desc || META0.desc);
  put('meta[name="description"]', desc || META0.desc);
}

/* ---------- routing ---------- */
function setView(name) {
  document.body.setAttribute('data-view', name);
  show('main', name === 'home');
  show('view-title', name === 'title');
  show('view-lists', name === 'lists');
  show('view-account', name === 'account');
  show('view-user', name === 'user');
  show('view-following', name === 'following');
  show('view-notifs', name === 'notifications');
  show('view-followers', name === 'followers');
  show('view-settings', name === 'settings');
  show('view-explore', name === 'explore');
  show('view-search', name === 'search');
  show('view-admin', name === 'admin');
  if (name !== 'read' && RD) { setRD(null); $('rd-pages').innerHTML = ''; }
}
export function route() {
  /* a real title path wins only on a cold open; once there is a hash, the hash is the route */
  var hh = String(location.hash || '');
  var r = (!hh || hh === '#' || hh === '#/') ? (pathRoute() || parseRoute()) : parseRoute();
  if (r.lang) state.lang = r.lang;
  applyLang();
  renderNav();
  if (r.view === 'home') {
    if (r.genre) state.genre = r.genre;
    setMeta(null, null);
    setView('home');
    if (!state.loaded) load(); else render();
    if (r.anchor) {
      var el = $(r.anchor);
      if (el && !el.hasAttribute('hidden')) setTimeout(function () { el.scrollIntoView({ block: 'start' }); }, 30);
    }
  } else if (r.view === 'title') {
    setView('title');
    viewTitle(r.id);
  } else if (r.view === 'read') {
    setView('read');
    viewReader(r.id, r.ch);
  } else if (r.view === 'lists') {
    setView('lists');
    viewLists();
  } else if (r.view === 'account') {
    setView('account');
    viewAccount();
  } else if (r.view === 'user') {
    setMeta(T().profTitle, T().profTitle);
    setView('user');
    viewUser(r.id);
  } else if (r.view === 'followers') {
    setMeta(T().followersTitle, T().followersTitle);
    setView('followers');
    viewFollowers();
  } else if (r.view === 'notifications') {
    setMeta(T().notifTitle, T().notifTitle);
    setView('notifications');
    viewNotifications();
  } else if (r.view === 'following') {
    setMeta(T().followTitle, T().followTitle);
    setView('following');
    viewFollowing();
  } else if (r.view === 'settings') {
    setMeta(T().usTitle, T().usTitle);
    setView('settings');
    viewSettings();
  } else if (r.view === 'explore') {
    state.ex = r.ex || { genre: '', status: '', sort: 'update' };
    setMeta(T().exploreTitle, T().exploreDesc);
    setView('explore');
    if (!state.loaded && !state.failed) load(); else viewExplore();
  } else if (r.view === 'search') {
    state.sq = r.sq || '';
    setMeta(T().searchTitle, T().searchDesc);
    setView('search');
    if (!state.loaded && !state.failed) load(); else viewSearch();
  } else if (r.view === 'admin') {
    setMeta(T().adminTitle, T().adminTitle);
    setView('admin');
    if (!state.loaded && !state.failed) load(); else viewAdmin();
  }
  closeChSheet();
  canon(r);
}
export function renderActive() {
  var r = parseRoute();
  if (r.view === 'title') viewTitle(r.id, true);
  else if (r.view === 'read') viewReader(r.id, r.ch, true);
  else if (r.view === 'lists') viewLists();
  else if (r.view === 'account') viewAccount();
  else if (r.view === 'settings') viewSettings();
  else if (r.view === 'explore') viewExplore();
  else if (r.view === 'search') viewSearch();
  else if (r.view === 'admin') viewAdmin();
}
export function openReader(id) {
  getChapters(id).then(function (chs) {
    if (!chs.length) { toast(T().noChapters); go(titleHref(id)); return; }
    var last = lastFor(id), num = null;
    if (last && findChapter(chs, String(last.chapter))) num = String(last.chapter);
    if (!num) num = chs[0].num;
    go(L('/read/' + encodeURIComponent(id) + '/' + encodeURIComponent(num)));
  }).catch(function () { toast(T().noChapters); });
}
export function go(hash) {
  /* callers pass L('/...'), which is a full url: keep only the fragment */
  var h = String(hash || '');
  var i = h.indexOf('#');
  if (i > -1) h = h.slice(i);
  if (!h) return;
  if (String(location.hash) === h) route(); else location.hash = h;
}