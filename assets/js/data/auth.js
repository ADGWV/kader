/* KADER / data/auth.js
   sign in, sign up, reset, the session, and the private account document

   Split out of the single assets/js/app-37.js in build 38. The code is the
   same code: the split added the import and export lines, the setters at the end,
   and turned a write from another module into a setter call. */
import { FIREBASE } from '../core/config.js';
import { T, name } from '../core/i18n.js';
import { L, go, route } from '../core/router.js';
import { AUTH, DOC, FB_SDK, FB_VER, IDP, ME, PRIV, SESS, SETX, TOKURL, isObj, lsJSON, setDOC, setFB_SDK, setME, state } from '../core/state.js';
import { $, readForm, toast } from '../ui/dom.js';
import { displayName, updateAuthUI, viewAccount } from '../views/account.js';
import { render } from '../views/home.js';
import { migratePhoto, setPhoto, setProvider, viewSettings } from '../views/settings.js';
import { fieldVal, fsDocs, fsGet, fsWrite, fstr, loadDoc, mergeLocal, syncDoc } from './firestore.js';
import { pruneStale, recountMine } from './moderation.js';
import { loadNotifs } from './notifications.js';


export function idp(path, body) {
  return fetch(IDP + path + '?key=' + encodeURIComponent(FIREBASE.apiKey), {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body)
  }).then(function (r) {
    return r.json().then(function (j) {
      if (!r.ok) throw new Error((j && j.error && j.error.message) || ('HTTP ' + r.status));
      return j;
    });
  });
}
function loadFb() {
  if (FB_SDK) return FB_SDK;
  var base = 'https://www.gstatic.com/firebasejs/' + FB_VER + '/';
  setFB_SDK(Promise.all([import(base + 'firebase-app.js'), import(base + 'firebase-auth.js')])
    .then(function (m) {
      var app = m[0].initializeApp({
        apiKey: FIREBASE.apiKey,
        authDomain: FIREBASE.authDomain,
        projectId: FIREBASE.projectId
      });
      return { auth: m[1].getAuth(app), m: m[1] };
    }));
  return FB_SDK;
}
function gErr(code) {
  var t = T();
  if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') return t.errGClosed;
  if (code === 'auth/popup-blocked') return t.errGBlocked;
  if (code === 'auth/operation-not-allowed' || code === 'auth/admin-restricted-operation') return t.errGNotEnabled;
  if (code === 'auth/unauthorized-domain') return t.errGDomain;
  if (code === 'auth/network-request-failed') return t.errGNetwork;
  if (code === 'auth/account-exists-with-different-credential') return t.errGExists;
  return '';
}
export function doGoogle() {
  if (AUTH.busy) return;
  var t = T();
  AUTH.busy = true; AUTH.gBusy = true; AUTH.msg = t.gWorking; AUTH.ok = true; AUTH.code = ''; viewAccount();
  loadFb().then(function (f) {
    var prov = new f.m.GoogleAuthProvider();
    prov.setCustomParameters({ prompt: 'select_account' });
    return f.m.signInWithPopup(f.auth, prov);
  }).then(function (res) {
    var u = res.user;
    return u.getIdToken().then(function (tk) {
      return onAuth({
        localId: u.uid, email: u.email || '', idToken: tk,
        refreshToken: u.refreshToken || '', expiresIn: '3600',
        displayName: u.displayName || '', photoURL: u.photoURL || ''
      });
    });
  }).then(function () {
    AUTH.busy = false; AUTH.gBusy = false; AUTH.msg = ''; AUTH.ok = false; AUTH.code = '';
    setProvider('google');
    updateAuthUI(); render(); route();
  }).catch(function (e) {
    AUTH.busy = false; AUTH.gBusy = false; AUTH.ok = false;
    var code = (e && e.code) || '';
    AUTH.msg = gErr(code) || (code ? t.errGOther : t.errGNetwork);
    AUTH.code = code;
    viewAccount();
  });
}
export function authErr(code) {
  var t = T(), map = {
    EMAIL_EXISTS: t.errEmailExists, EMAIL_NOT_FOUND: t.errNoUser, INVALID_PASSWORD: t.errBadPass,
    INVALID_LOGIN_CREDENTIALS: t.errBadPass, INVALID_EMAIL: t.errBadEmail, WEAK_PASSWORD: t.errWeak,
    MISSING_PASSWORD: t.errWeak, TOO_MANY_ATTEMPTS_TRY_LATER: t.errMany, USER_DISABLED: t.errDisabled
  };
  return map[code] || t.errGeneric;
}
export function loadSession() {
  var s = lsJSON(SESS, null, isObj);
  if (!s || typeof s.refresh !== 'string' || !s.refresh) return;
  ME.uid = typeof s.uid === 'string' ? s.uid : '';
  ME.email = typeof s.email === 'string' ? s.email : '';
  ME.name = typeof s.name === 'string' ? s.name : '';
  ME.idToken = typeof s.idToken === 'string' ? s.idToken : '';
  ME.refresh = s.refresh;
  ME.exp = typeof s.exp === 'number' ? s.exp : 0;
}
export function saveSession() {
  try { localStorage.setItem(SESS, JSON.stringify(ME)); } catch (e) {}
}
export function clearSession() {
  try { localStorage.removeItem(SESS); } catch (e) {}
  setME({ uid: '', email: '', name: '', idToken: '', refresh: '', exp: 0 });
  setDOC(null);
}
export function token() {
  if (!ME.refresh) return Promise.resolve('');
  if (ME.idToken && ME.exp - 60000 > Date.now()) return Promise.resolve(ME.idToken);
  return fetch(TOKURL + encodeURIComponent(FIREBASE.apiKey), {
    method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: 'grant_type=refresh_token&refresh_token=' + encodeURIComponent(ME.refresh)
  }).then(function (r) { return r.json(); }).then(function (j) {
    if (!j.id_token) throw new Error('refresh');
    ME.idToken = j.id_token; ME.refresh = j.refresh_token; ME.uid = j.user_id || ME.uid;
    ME.exp = Date.now() + (parseInt(j.expires_in, 10) || 3600) * 1000;
    saveSession();
    return ME.idToken;
  });
}
export function loadPrivateAccount(uid) {
  return fsGet(fsDocs('users/' + encodeURIComponent(uid) + '/private/account') + '?key=' + encodeURIComponent(FIREBASE.apiKey))
    .then(function (j) {
      var e = j && j.fields && j.fields.email ? fieldVal(j.fields.email) : '';
      return e || '';
    }, function () { return ''; });
}
function savePrivateAccount() {
  if (!ME.uid || !ME.email) return Promise.resolve(false);
  return fsWrite('users/' + encodeURIComponent(ME.uid) + '/private/account',
    { email: fstr(ME.email) }, ['email']).then(function () {
      PRIV.email = ME.email; PRIV.loaded = true;
      return true;
    }, function () { return false; });
}
/* added (build 35): a sign-in repairs a missing private copy. The signup write is
   the only thing that ever put the address there, and it fails silently, so a
   member whose signup write did not land had no copy anywhere and the panel could
   not show an address for them. One read per sign-in fixes that by itself. */
function ensurePrivateAccount() {
  if (!ME.uid || !ME.email) return Promise.resolve(false);
  return loadPrivateAccount(ME.uid).then(function (e) {
    if (e) { PRIV.email = e; PRIV.loaded = true; return true; }
    return savePrivateAccount();
  });
}
function onAuth(j) {
  ME.uid = j.localId; ME.email = j.email; ME.idToken = j.idToken; ME.refresh = j.refreshToken;
  ME.exp = Date.now() + (parseInt(j.expiresIn, 10) || 3600) * 1000;
  ME.name = j.displayName || '';
  saveSession();
  return loadDoc().then(function (d) {
    setDOC(d || { name: ME.name, email: ME.email, createdAt: new Date().toISOString(), lists: [], progress: {} });
    if (DOC.deleted) { saveSession(); return false; }
    if (!DOC.name) DOC.name = ME.name || (ME.email ? ME.email.split('@')[0] : '');
    /* a Google account arrives with a photo; the account document adopts it once,
       so the avatar shows on the profile, the members screen and the comments */
    if (j.photoURL && !DOC.photoUrl) { DOC.photoUrl = j.photoURL; setPhoto(j.photoURL); }
    mergeLocal();
    return syncDoc().then(function () {
      ensurePrivateAccount();
      pruneStale();
      migratePhoto(); recountMine(); loadNotifs();
    });
  }).then(function () { saveSession(); });
}
function doSignIn(email, pass) { return idp('signInWithPassword', { email: email, password: pass, returnSecureToken: true }).then(onAuth); }
function doSignUp(email, pass, nm) {
  return idp('signUp', { email: email, password: pass, returnSecureToken: true }).then(function (j) {
    if (!nm) return j;
    return idp('update', { idToken: j.idToken, displayName: nm }).then(function () { j.displayName = nm; return j; }, function () { return j; });
  }).then(onAuth);
}
function doReset(email) { return idp('sendOobCode', { requestType: 'PASSWORD_RESET', email: email }); }

/* added (build 35): an account that arrived without an email - a phone or anonymous
   signup, or a provider that supplied none - can add one from Settings. This is an
   Auth operation, not a stored field: accounts:update sets the email and the
   password on the account itself, so the same person can sign in from another
   device. The address is then copied into users/{uid}/private/account, where the
   panel reads it, exactly where the migration put everyone else's. */
function emailErrText(e) {
  var t = T(), m = String((e && e.message) || e || '');
  if (m.indexOf('EMAIL_EXISTS') > -1) return t.usEmailTaken;
  if (m.indexOf('INVALID_EMAIL') > -1 || m.indexOf('INVALID_IDP') > -1) return t.usEmailBad;
  if (m.indexOf('WEAK_PASSWORD') > -1) return t.errWeak;
  if (m.indexOf('TOO_MANY_ATTEMPTS') > -1) return t.usEmailLater;
  if (m.indexOf('CREDENTIAL_ALREADY_IN_USE') > -1) return t.usEmailTaken;
  if (m === 'NO_AUTH') return t.usNeedSignIn;
  return t.usEmailFail + ' ' + m;
}
export function addEmail() {
  var t = T();
  var say = function (msg, bad) {
    var el = $('s-emsg');
    if (!el) return;
    el.className = 'setnote ' + (bad ? 'bad' : 'ok');
    el.textContent = msg || '';
  };
  if (!ME.uid) { say(t.usNeedSignIn, true); return Promise.resolve(false); }
  /* this path only ever fills an empty address; it never replaces one */
  if (ME.email) { say(t.usEmailHas, true); return Promise.resolve(false); }
  var em = String(($('s-email') || {}).value || '').replace(/\s+/g, '').toLowerCase();
  var p1 = String(($('s-ep1') || {}).value || ''), p2 = String(($('s-ep2') || {}).value || '');
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) { say(t.usEmailBad, true); return Promise.resolve(false); }
  if (p1.length < 6) { say(t.errWeak, true); return Promise.resolve(false); }
  if (p1 !== p2) { say(t.errPassMatch, true); return Promise.resolve(false); }
  say(t.working, false);
  return token().then(function (tk) {
    if (!tk) throw new Error('NO_AUTH');
    return fetch(IDP + 'update?key=' + encodeURIComponent(FIREBASE.apiKey), {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken: tk, email: em, password: p1, returnSecureToken: true })
    });
  }).then(function (r) {
    return r.json().then(function (j) {
      if (!r.ok) throw new Error(String((j && j.error && j.error.message) || ('HTTP ' + r.status)));
      return j;
    });
  }).then(function (j) {
    ME.email = j.email || em;
    if (j.idToken) { ME.idToken = j.idToken; ME.exp = Date.now() + (parseInt(j.expiresIn, 10) || 3600) * 1000; }
    if (j.refreshToken) ME.refresh = j.refreshToken;
    saveSession();
    return savePrivateAccount();
  }).then(function () {
    updateAuthUI();
    viewSettings();
    say(T().usEmailDone, false);
    return true;
  }).catch(function (e) {
    say(emailErrText(e), true);
    return false;
  });
}
export function doSignOut() { clearSession(); state.list = []; try { localStorage.removeItem('kader.list'); } catch (e) {} }
export function signOutHere() {
  doSignOut();
  SETX.msg = ''; SETX.bad = false;
  updateAuthUI(); render(); toast(T().signOut);
  go(L('/account'));
}
export function submitAuth() {
  if (AUTH.busy) return;
  var f = readForm(), t = T();
  if (!f.email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.email)) { AUTH.msg = t.errBadEmail; AUTH.ok = false; viewAccount(); return; }
  if (!f.pass || f.pass.length < 6) { AUTH.msg = t.errWeak; AUTH.ok = false; viewAccount(); return; }
  if (AUTH.mode === 'up' && f.pass2 !== f.pass) { AUTH.msg = t.errPassMatch; AUTH.ok = false; viewAccount(); return; }
  AUTH.busy = true; AUTH.msg = t.working; AUTH.ok = true; viewAccount();
  var p = AUTH.mode === 'up' ? doSignUp(f.email, f.pass, f.name) : doSignIn(f.email, f.pass);
  p.then(function () {
    AUTH.busy = false; AUTH.msg = ''; AUTH.ok = false;
    setProvider('password');
    updateAuthUI(); render(); route();
  }).catch(function (err) {
    AUTH.busy = false; AUTH.ok = false;
    AUTH.msg = authErr(String(err.message || err));
    viewAccount();
  });
}
export function submitReset() {
  var f = readForm(), t = T();
  if (!f.email) { AUTH.msg = t.errBadEmail; AUTH.ok = false; viewAccount(); return; }
  AUTH.busy = true; AUTH.msg = t.working; AUTH.ok = true; viewAccount();
  doReset(f.email).then(function () {
    AUTH.busy = false; AUTH.ok = true; AUTH.msg = t.resetSent; viewAccount();
  }).catch(function (err) {
    AUTH.busy = false; AUTH.ok = false; AUTH.msg = authErr(String(err.message || err)); viewAccount();
  });
}