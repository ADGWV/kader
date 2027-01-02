/* KADER / data/firestore.js
   the REST layer: reads, writes, commits, the field codec, and the refusal messages

   Split out of the single assets/js/app-37.js in build 38. The code is the
   same code: the split added the import and export lines, the setters at the end,
   and turned a write from another module into a setter call. */
import { FIREBASE, FS_TITLES } from '../core/config.js';
import { normGenre } from '../core/genres.js';
import { T, name } from '../core/i18n.js';
import { CCACHE, DENIED_SAID, DOC, DOC_EXISTS, FS_DOCS, ME, TCACHE, isArr, setDENIED_SAID, setDOC, setDOC_EXISTS, state } from '../core/state.js';
import { byId, num, toast } from '../ui/dom.js';
import { viewAccount } from '../views/account.js';
import { photoUrl } from '../views/settings.js';
import { token } from './auth.js';
import { isAdmin } from './roles.js';


/* ---------- Firestore ---------- */
export function fieldVal(f) {
  if (!f) return null;
  if ('stringValue' in f) return f.stringValue;
  if ('integerValue' in f) return parseInt(f.integerValue, 10);
  if ('doubleValue' in f) return f.doubleValue;
  if ('booleanValue' in f) return f.booleanValue;
  if ('timestampValue' in f) return f.timestampValue;
  if ('arrayValue' in f) return ((f.arrayValue && f.arrayValue.values) || []).map(fieldVal);
  if ('mapValue' in f) {
    var out = {}, m = (f.mapValue && f.mapValue.fields) || {};
    for (var k in m) out[k] = fieldVal(m[k]);
    return out;
  }
  return null;
}
export function mapDoc(doc) {
  var f = doc.fields || {}, o = {};
  for (var k in f) o[k] = fieldVal(f[k]);
  var g = o.genres;
  if (typeof g === 'string') g = [g];
  g = (g || []).reduce(function (acc, x) {
    return acc.concat(String(x == null ? '' : x).split(/[,،/]/));
  }, []).map(normGenre).filter(Boolean);
  return {
    id: (doc.name || '').split('/').pop(),
    ar: o.nameAr || '',
    en: o.nameEn || '',
    dAr: o.desc || o.descAr || o.description || '',
    dEn: o.descEn || o.descriptionEn || '',
    cover: o.coverUrl || '',                                   /* portrait cover */
    wide: o.coverWideUrl || o.bannerUrl || o.coverWide || o.banner || '',   /* wide banner */
    ch: o.chaptersCount || 0,
    rating: typeof o.rating === 'number' ? Math.round(o.rating * 10) / 10 : (o.rating ? Number(o.rating) : null),
    status: o.status || '',
    year: o.year || '',
    type: o.type || 'manga',
    author: o.author || '',
    authorUid: o.authorUid || '',
    genres: g,
    updated: o.updatedAt || '',
    latestNum: Number(o.latestNum) || 0,
    latestName: o.latestName || '',
    latestAt: o.latestAt || '',
    slug: o.slug || '',
    feat: o.featured === true
  };
}

export function fsGet(url, ms) {
  var ctl = ('AbortController' in window) ? new AbortController() : null;
  var timer = setTimeout(function () { if (ctl) ctl.abort(); }, ms || 8000);
  return fetch(url, ctl ? { signal: ctl.signal } : {}).then(function (r) {
    clearTimeout(timer);
    if (!r.ok) throw new Error('http ' + r.status);
    return r.json();
  }, function (e) { clearTimeout(timer); throw e; });
}
function docUrl(id) { return FS_TITLES + '/' + encodeURIComponent(id) + '?key=' + encodeURIComponent(FIREBASE.apiKey); }
function chsUrl(id) { return FS_TITLES + '/' + encodeURIComponent(id) + '/chapters?pageSize=300&key=' + encodeURIComponent(FIREBASE.apiKey); }

/* added (build 35): the list mapping drops likedBy on purpose - it can carry
   thousands of ids - but the title page still needs the reader's own like. It asks
   for those two fields alone. Without this the like was written correctly and then
   lost on the next load: the page never read it back. */
export function getTitleLikes(id) {
  var url = docUrl(id) + '&mask.fieldPaths=likedBy&mask.fieldPaths=likesCount';
  return fsGet(url).then(function (j) {
    var f = (j && j.fields) || {};
    var by = f.likedBy ? fieldVal(f.likedBy) : [];
    var n = f.likesCount ? fieldVal(f.likesCount) : 0;
    return { likedBy: isArr(by) ? by : [], likesCount: Number(n) || 0 };
  }, function () { return null; });
}
export function getTitle(id) {
  if (TCACHE[id]) return Promise.resolve(TCACHE[id]);
  var mem = byId(id);
  if (mem) { TCACHE[id] = mem; return Promise.resolve(mem); }
  return fsGet(docUrl(id)).then(function (j) { var t = mapDoc(j); TCACHE[id] = t; return t; });
}
function mapChapter(doc) {
  var f = doc.fields || {}, o = {}, k;
  for (k in f) o[k] = fieldVal(f[k]);
  var id = String(doc.name || '').split('/').pop();
  var raw = o.number !== undefined ? o.number : (o.chapterNumber !== undefined ? o.chapterNumber : (o.index !== undefined ? o.index : null));
  var num = (raw === null || raw === '') ? id : String(raw);
  var v = parseFloat(num); if (isNaN(v)) v = 0;
  var pages = o.pages || o.images || o.pageUrls || o.urls || [];
  if (typeof pages === 'string') pages = [pages];
  pages = pages.map(function (p) { return typeof p === 'string' ? p : ((p && (p.url || p.src)) || ''); }).filter(Boolean);
  return {
    id: id, num: num, v: v,
    name: o.nameAr || o.name || o.title || '',
    nameEn: o.nameEn || '',
    pages: pages,
    at: o.publishedAt || o.createdAt || ''
  };
}
export function getChapters(id) {
  if (CCACHE[id]) return Promise.resolve(CCACHE[id]);
  return fsGet(chsUrl(id)).then(function (j) {
    var list = (j.documents || []).map(mapChapter).sort(function (a, b) {
      return a.v === b.v ? String(a.id).localeCompare(String(b.id)) : a.v - b.v;
    });
    CCACHE[id] = list;
    return list;
  });
}
export function findChapter(list, key) {
  var k = String(key);
  for (var i = 0; i < list.length; i++) if (list[i].num === k || list[i].id === k) return list[i];
  return null;
}
/* ---------- writes ----------
   Every write is field-scoped: the live rules allow a member to touch the two
   like keys on a title, and the single `likes` key on a comment, and nothing
   else. Anything wider is refused, so the masks here are exact. */
export function fsDocs(path) {
  return 'https://firestore.googleapis.com/v1/projects/' + FIREBASE.projectId +
    '/databases/(default)/documents/' + path;
}
export function fstr(v) { return { stringValue: String(v == null ? '' : v) }; }
export function fts(iso) { return { timestampValue: String(iso) }; }
export function fmap(o) {
  var f = {}, k;
  for (k in (o || {})) f[k] = o[k];
  return { mapValue: { fields: f } };
}
export function fnum(v) { return { integerValue: String(Math.max(0, Math.round(Number(v) || 0))) }; }
export function farr(a) { return { arrayValue: { values: (a || []).map(function (x) { return { stringValue: String(x) }; }) } }; }
export function fsWrite(path, fields, mask) {
  return token().then(function (tk) {
    if (!tk) throw new Error('NO_AUTH');
    var url = fsDocs(path) + '?key=' + encodeURIComponent(FIREBASE.apiKey) +
      (mask ? mask.map(function (k) { return '&updateMask.fieldPaths=' + encodeURIComponent(k); }).join('') : '');
    return fetch(url, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tk },
      body: JSON.stringify({ fields: fields })
    }).then(function (r) {
      if (!r.ok) return fsFail(r);
      return r.json();
    });
  });
}
/* added (build 29): a like is one atomic commit. appendMissingElements or
   removeAllFromArray on likedBy plus increment on likesCount in the same write, so
   two people liking at the same moment both count, and the number can only move by
   the one like that caused it. */
export function fsCommit(path, transforms) {
  return token().then(function (tk) {
    if (!tk) throw new Error('NO_AUTH');
    var name = 'projects/' + FIREBASE.projectId + '/databases/(default)/documents/' +
      path.split('/').map(encodeURIComponent).join('/');
    return fetch('https://firestore.googleapis.com/v1/projects/' + FIREBASE.projectId +
      '/databases/(default)/documents:commit?key=' + encodeURIComponent(FIREBASE.apiKey), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tk },
      body: JSON.stringify({ writes: [{ transform: { document: name, fieldTransforms: transforms } }] })
    }).then(function (r) { if (!r.ok) return fsFail(r); return r.json(); });
  });
}
/* added (build 32): several documents in one atomic commit. A follow link and its
   counter have to land together, because the rules ask whether the follower's
   document exists after the write; a counter written on its own is refused. */
function fsDocName(path) {
  return 'projects/' + FIREBASE.projectId + '/databases/(default)/documents/' +
    String(path).split('/').map(encodeURIComponent).join('/');
}
export function fsWUpdate(path, fields) {
  return { update: { name: fsDocName(path), fields: fields },
    updateMask: { fieldPaths: Object.keys(fields) } };
}
export function fsWDelete(path) { return { delete: fsDocName(path) }; }
export function fsWInc(path, field, n) {
  return { transform: { document: fsDocName(path),
    fieldTransforms: [{ fieldPath: field, increment: { integerValue: String(n) } }] } };
}
export function fsWArray(path, field, uid, add) {
  var t = { fieldPath: field };
  if (add) t.appendMissingElements = { values: [{ stringValue: uid }] };
  else t.removeAllFromArray = { values: [{ stringValue: uid }] };
  return { transform: { document: fsDocName(path), fieldTransforms: [t] } };
}
export function fsCommitAll(writes) {
  return token().then(function (tk) {
    if (!tk) throw new Error('NO_AUTH');
    return fetch('https://firestore.googleapis.com/v1/projects/' + FIREBASE.projectId +
      '/databases/(default)/documents:commit?key=' + encodeURIComponent(FIREBASE.apiKey), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tk },
      body: JSON.stringify({ writes: writes })
    }).then(function (r) { if (!r.ok) return fsFail(r); return r.json(); });
  });
}
export function fsLikeTransforms(uid, on) {
  return [
    (on ? { fieldPath: 'likedBy', appendMissingElements: { values: [{ stringValue: uid }] } }
        : { fieldPath: 'likedBy', removeAllFromArray: { values: [{ stringValue: uid }] } }),
    { fieldPath: 'likesCount', increment: { integerValue: on ? '1' : '-1' } }
  ];
}
export function userUrl(uid) {
  return 'https://firestore.googleapis.com/v1/projects/' + FIREBASE.projectId +
    '/databases/(default)/documents/users/' + encodeURIComponent(uid) + '?key=' + encodeURIComponent(FIREBASE.apiKey);
}
export function mapUser(j) {
  var f = j.fields || {}, o = {}, k;
  for (k in f) o[k] = fieldVal(f[k]);
  return { name: o.name || '', email: o.email || '', createdAt: o.createdAt || '',
    photoUrl: o.photoUrl || '', role: o.role || '', banned: !!o.banned, deleted: !!o.deleted,
    handle: o.handle || '', bio: o.bio || '', birthDate: o.birthDate || '',
    handleChanges: o.handleChanges || {}, followersCount: Number(o.followersCount || 0) || 0,
    followingCount: Number(o.followingCount || 0) || 0,
    lists: (o.lists || []).slice(), progress: o.progress || {} };
}
export function fsErr(status, body) {
  var code = '', msg = '';
  try { var j = JSON.parse(body); code = (j.error && j.error.status) || ''; msg = (j.error && j.error.message) || ''; } catch (e) {}
  return 'HTTP ' + status + (code ? ' ' + code : '') + (msg ? ': ' + msg : '');
}
/* added (build 28): a write the rules refused. A tab opened before this build can
   still send a field the rules now refuse (the account email is the case that
   matters), and a silent failure there looks like a dead button. Say plainly what
   to do, once, and let the caller carry on. */
function isDenied(e) { return !!(e && e.message === 'DENIED'); }
function deniedSay() {
  if (DENIED_SAID) return;
  setDENIED_SAID(true);
  try { toast(T().staleReload); } catch (e) {}
}
function fsFail(r) {
  return r.text().then(function (b) {
    if (r.status === 403) { deniedSay(); throw new Error('DENIED'); }
    throw new Error(fsErr(r.status, b));
  });
}
export function loadDoc() {
  return token().then(function (tk) {
    return fetch(userUrl(ME.uid), { headers: { Authorization: 'Bearer ' + tk } });
  }).then(function (r) {
    if (r.status === 404) { setDOC_EXISTS(false); return null; }
    if (!r.ok) return r.text().then(function (b) { setDOC_EXISTS(false); throw new Error(fsErr(r.status, b)); });
    setDOC_EXISTS(true);
    return r.json();
  }).then(function (j) { return j ? mapUser(j) : null; });
}
function progFields(prog) {
  var out = {}, k;
  for (k in prog) {
    var p = prog[k];
    out[k] = { mapValue: { fields: {
      chapter: { stringValue: String(p.chapter == null ? '' : p.chapter) },
      page: { integerValue: String(p.page || 0) },
      total: { integerValue: String(p.total || 0) },
      at: { integerValue: String(p.at || 0) }
    } } };
  }
  return out;
}
export function putDoc() {
  if (DOC && DOC.deleted) return Promise.resolve(false);
  var d = DOC || {}, create = !DOC_EXISTS;
  var f = {
    name: { stringValue: d.name || '' },
    createdAt: { stringValue: d.createdAt || new Date().toISOString() },
    photoUrl: { stringValue: d.photoUrl || '' },
    lists: { arrayValue: { values: (d.lists || []).map(function (x) { return { stringValue: x }; }) } },
    progress: { mapValue: { fields: progFields(d.progress || {}) } }
  };
  /* the live rule asks for uid and role on create, and forbids them in an
     update's affected keys, so they go in the mask only when the document is new */
  var mask = ['name', 'createdAt', 'lists', 'progress', 'photoUrl'];
  if (create) {
    f.uid = { stringValue: ME.uid };
    /* the live create rule wants 'admin' from the panel identity and 'user' from
       everyone else, so a first-time document is written with the matching value */
    f.role = { stringValue: isAdmin() ? 'admin' : 'user' };
    mask = ['uid', 'role'].concat(mask);
  }
  var url = userUrl(ME.uid) + mask.map(function (k) { return '&updateMask.fieldPaths=' + k; }).join('');
  return token().then(function (tk) {
    return fetch(url, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tk },
      body: JSON.stringify({ fields: f })
    });
  }).then(function (r) {
    if (!r.ok) return r.text().then(function (b) { throw new Error(fsErr(r.status, b)); });
    setDOC_EXISTS(true);
    return true;
  });
}
export function syncDoc() {
  return putDoc().then(function () {
    state.noSync = false; state.syncErr = '';
  }).catch(function (e) {
    state.noSync = true; state.syncErr = isDenied(e) ? T().staleReload : String((e && e.message) || e);
    if (document.body.getAttribute('data-view') === 'account') viewAccount();
  });
}
export function newestProgress(prog) {
  var best = null, k;
  for (k in (prog || {})) {
    var p = prog[k];
    if (!best || (p.at || 0) > (best.p.at || 0)) best = { id: k, p: p };
  }
  return best;
}
export function mergeLocal() {
  setDOC(DOC || {});
  DOC.lists = DOC.lists || [];
  DOC.progress = DOC.progress || {};
  (state.list || []).forEach(function (id) { if (DOC.lists.indexOf(id) < 0) DOC.lists.push(id); });
  var l = null;
  try { l = JSON.parse(localStorage.getItem('kader.last') || 'null'); } catch (e) {}
  if (l && l.id) {
    var p = DOC.progress[l.id] || {};
    if (!p.at || (l.at || 0) > p.at) DOC.progress[l.id] = { chapter: l.chapter, page: l.page || 1, total: l.total || 0, at: l.at || Date.now() };
  }
  state.list = DOC.lists.slice();
  try { localStorage.setItem('kader.list', JSON.stringify(state.list)); } catch (e) {}
}
export function fStr(v) { return { stringValue: String(v == null ? '' : v) }; }
export function fInt(v) { return { integerValue: String(Math.round(Number(v) || 0)) }; }
export function fBool(v) { return { booleanValue: !!v }; }
export function fArr(a) {
  return { arrayValue: { values: (a || []).map(function (x) { return { stringValue: String(x) }; }) } };
}
export function nowIso() { return new Date().toISOString(); }

/* ---------- Firestore writes ---------- */
function fsSend(method, url, body) {
  return token().then(function (tk) {
    var o = { method: method, headers: { 'Content-Type': 'application/json' } };
    if (tk) o.headers.Authorization = 'Bearer ' + tk;
    if (body) o.body = JSON.stringify(body);
    return fetch(url, o);
  }).then(function (r) {
    return r.text().then(function (b) {
      if (!r.ok) {
        /* added (build 32): a refused write must say so. This build tightens the
           rules, so a tab left open on an older build would otherwise fail
           silently; a refusal now shows the plain reload prompt. */
        if (r.status === 403) deniedSay();
        throw new Error(fsErr(r.status, b));
      }
      try { return JSON.parse(b || '{}'); } catch (e) { return {}; }
    });
  });
}
export function fsCreate(path, fields) {
  return fsSend('POST', FS_DOCS + '/' + path + '?key=' + encodeURIComponent(FIREBASE.apiKey), { fields: fields });
}
export function fsPatch(path, fields, mask) {
  var u = FS_DOCS + '/' + path + '?key=' + encodeURIComponent(FIREBASE.apiKey) +
    (mask && mask.length ? '&' + mask.map(function (k) {
      return 'updateMask.fieldPaths=' + encodeURIComponent(k);
    }).join('&') : '');
  return fsSend('PATCH', u, { fields: fields });
}
export function fsDelete(path) {
  return fsSend('DELETE', FS_DOCS + '/' + path + '?key=' + encodeURIComponent(FIREBASE.apiKey));
}