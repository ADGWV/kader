/* KADER / data/github.js
   the repository as image storage: token, contents API, upload, and the fallback

   Split out of the single assets/js/app-37.js in build 38. The code is the
   same code: the split added the import and export lines, the setters at the end,
   and turned a write from another module into a setter call. */
import { T, name } from '../core/i18n.js';
import { GH, GHX, lsGet, state } from '../core/state.js';
import { confirmBox } from '../ui/components.js';
import { $ } from '../ui/dom.js';
import { viewAdminSettings } from '../views/admin.js';


function ghToken() { return lsGet(GH.key, ''); }
function ghSetToken(v) {
  try { if (v) localStorage.setItem(GH.key, v); else localStorage.removeItem(GH.key); } catch (e) {}
}
export function ghHas() { return !!ghToken(); }
function ghApi(path) {
  return 'https://api.github.com/repos/' + GH.owner + '/' + GH.repo + '/contents/' +
    String(path).split('/').map(encodeURIComponent).join('/');
}
/* path is the full repo path (assets/uploads/...), and GH.raw already ends at
   the branch, so the stored URL is the repo path on the raw host */
function ghRawUrl(path) {
  return GH.raw + String(path || '').replace(/^\/+/, '');
}
/* the same file on the Pages domain: the fallback for a raw URL that fails */
function ghTwin(url) {
  var u = String(url || '');
  return u.indexOf(GH.raw) === 0 ? GH.pages + u.slice(GH.raw.length) : '';
}
/* one listener for every <img> in the app: a raw URL that does not load swaps to
   the same path on the site's own domain instead of showing a broken icon.
   data-fb stops it from looping if that fails too. */
export function imgFallback(e) {
  var t = e.target;
  if (!t || t.tagName !== 'IMG' || t.getAttribute('data-fb')) return;
  var alt = ghTwin(t.getAttribute('src'));
  if (!alt) return;
  t.setAttribute('data-fb', '1');
  t.setAttribute('src', alt);
}
function upErrText(code, status, body) {
  var t = T();
  if (code === 'notoken') return t.upNoToken;
  if (code === 'big') return t.upTooBig;
  if (code === 'read') return t.upRead;
  if (code === 'deny') return t.upDeny + (status ? ' (' + status + ')' : '');
  if (code === 'net') return t.upNet;
  var m = '';
  try { var j = JSON.parse(body); m = (j && j.message) || ''; } catch (e) {}
  return t.upFail + (status ? ' ' + status : '') + (m ? ': ' + m : '');
}
/* the percent sign sits on the wrong side of the number in Arabic */
export function pctText(p) { return String(p) + (state.lang === 'ar' ? '٪' : '%'); }
function extOf(name) {
  var m = String(name || '').match(/\.([a-z0-9]+)$/i);
  return m ? m[1].toLowerCase() : 'jpg';
}
/* the file as base64, which is what the Contents API takes */
function fileB64(file) {
  return new Promise(function (resolve, reject) {
    var r = new FileReader();
    r.onload = function () {
      var s = String(r.result || ''), i = s.indexOf(',');
      resolve(i > -1 ? s.slice(i + 1) : '');
    };
    r.onerror = function () { reject(new Error(upErrText('read'))); };
    r.readAsDataURL(file);
  });
}
/* timestamp + random, so two photos taken in the same second never collide */
function ghName(file, n) {
  return Date.now() + '-' + Math.random().toString(36).slice(2, 7) + (n ? '-' + n : '') + '.' + extOf(file.name);
}
/* one PUT per file, straight to the Contents API, so the bar reports real progress */
function ghPut(path, b64, onp) {
  return new Promise(function (resolve, reject) {
    var x = new XMLHttpRequest();
    x.open('PUT', ghApi(path), true);
    x.setRequestHeader('Authorization', 'Bearer ' + ghToken());
    x.setRequestHeader('Accept', 'application/vnd.github+json');
    x.setRequestHeader('Content-Type', 'application/json');
    x.setRequestHeader('X-GitHub-Api-Version', '2022-11-28');
    x.upload.onprogress = function (e) {
      if (e.lengthComputable && onp) onp(Math.round(e.loaded / e.total * 100));
    };
    x.onload = function () {
      if (x.status >= 200 && x.status < 300) { resolve(path); return; }
      var code = (x.status === 401 || x.status === 403 || x.status === 404) ? 'deny' : 'fail';
      var err = new Error(upErrText(code, x.status, x.responseText));
      err.code = code; err.status = x.status;
      reject(err);
    };
    x.onerror = function () {
      var err = new Error(upErrText('net', 0, ''));
      err.code = 'net';
      reject(err);
    };
    x.send(JSON.stringify({
      message: 'kader: upload ' + path,
      content: b64,
      branch: GH.branch
    }));
  });
}
/* added (build 29): a readable size for the before/after line */
export function fileSize(n) {
  n = Number(n) || 0;
  if (n < 1024) return n + ' B';
  if (n < 1048576) return Math.round(n / 1024) + ' KB';
  return (Math.round(n / 104857.6) / 10) + ' MB';
}
/* added (build 29): every image is re-encoded as WebP in the browser before it is
   uploaded. Scans are the heaviest thing the site stores and WebP is usually a
   third of the same JPEG at a quality nobody sees on a phone. If the re-encode
   comes out bigger, the original is uploaded instead: the smaller file always
   wins. Nothing is resized, so the page the reader gets is the same art. */
function webpBlob(file) {
  var keep = { blob: file, before: (file && file.size) || 0, after: (file && file.size) || 0, webp: false };
  if (!file || !window.HTMLCanvasElement || !window.URL || !URL.createObjectURL) return Promise.resolve(keep);
  if (!/^image\//.test(file.type || '') || /svg|gif|webp/.test(file.type || '')) return Promise.resolve(keep);
  return new Promise(function (res) {
    var url = URL.createObjectURL(file), img = new Image();
    var done = function (v) { try { URL.revokeObjectURL(url); } catch (e) {} res(v); };
    img.onload = function () {
      try {
        var w = img.naturalWidth, h = img.naturalHeight;
        if (!w || !h) { done(keep); return; }
        var c = document.createElement('canvas');
        c.width = w; c.height = h;
        c.getContext('2d').drawImage(img, 0, 0, w, h);
        c.toBlob(function (b) {
          if (!b || b.size >= file.size) { done(keep); return; }
          var name = String(file.name || 'page').replace(/\.[^.\/]+$/, '') + '.webp';
          var out;
          try { out = new File([b], name, { type: 'image/webp' }); }
          catch (e) { out = b; out.name = name; }
          done({ blob: out, before: file.size, after: b.size, webp: true });
        }, 'image/webp', 0.86);
      } catch (e) { done(keep); }
    };
    img.onerror = function () { done(keep); };
    img.src = url;
  });
}
/* uploadFile(file, dir, onProgress) -> the absolute Pages URL that goes into Firestore */
export function uploadFile(file, dir, onp, oninfo) {
  if (!ghHas()) return Promise.reject(new Error(upErrText('notoken')));
  if (!file || !file.size) return Promise.reject(new Error(upErrText('read')));
  if (file.size > GH.max) return Promise.reject(new Error(upErrText('big')));
  var d = String(dir || 'misc').replace(/^\/+|\/+$/g, '');
  return webpBlob(file).then(function (w) {
    if (oninfo) { try { oninfo(w); } catch (e) {} }
    var out = w.blob;
    return fileB64(out).then(function (b64) {
      var put = function (n) {
        var path = GH.dir + d + '/' + ghName(out, n);
        return ghPut(path, b64, onp).then(function () {
          return ghRawUrl(path);
        }).catch(function (e) {
          /* a name collision, or the branch head moved while we were writing: one more go */
          if (!n && (e.status === 409 || e.status === 422 || e.status === 502 || e.status === 504)) return put(1);
          throw e;
        });
      };
      return put(0);
    });
  });
}

/* ---------- upload settings: the token ----------
   One field, one test, one clear. The token is read from localStorage and put
   straight into the request header; it is never rendered back into the page. */
function ghMsg(msg, bad) {
  var el = $('gh-msg');
  if (el) { el.className = 'msg' + (bad ? ' bad' : ''); el.textContent = msg || ''; }
}
export function ghSaveTok() {
  var t = T(), el = $('gh-tok');
  var v = el ? String(el.value || '').trim() : '';
  if (!v) { ghMsg(t.upNoToken, true); return; }
  ghSetToken(v);
  viewAdminSettings();          /* the field is rebuilt empty: the token stays out of the page */
  ghMsg(t.setSavedMsg, false);
}
export function ghTestTok() {
  var t = T(), tk = ghToken();
  if (!tk) { ghMsg(t.upNoToken, true); return; }
  if (GHX.busy) return;
  GHX.busy = true;
  ghMsg(t.setTesting, false);
  fetch('https://api.github.com/repos/' + GH.owner + '/' + GH.repo, {
    headers: { Authorization: 'Bearer ' + tk, Accept: 'application/vnd.github+json' }
  }).then(function (r) {
    if (r.status === 401) throw { kind: 'bad' };
    if (r.status === 404) throw { kind: 'repo' };
    if (!r.ok) throw { kind: 'net' };
    return r.json();
  }).then(function (j) {
    GHX.busy = false;
    var can = !!(j && j.permissions && j.permissions.push);
    ghMsg(can ? t.setOk : t.setNoPush, !can);
  }).catch(function (e) {
    GHX.busy = false;
    var k = e && e.kind;
    ghMsg(k === 'bad' ? t.setBad : k === 'repo' ? t.setNoRepo : t.setNet, true);
  });
}
export function ghClearTok() {
  var t = T();
  confirmBox({
    title: t.setClear, body: t.setClearQ, ok: t.setClear, danger: true,
    done: function () {
      ghSetToken('');
      viewAdminSettings();
      ghMsg(t.setClearedMsg, false);
    }
  });
}