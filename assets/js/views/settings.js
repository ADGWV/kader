/* KADER / views/settings.js
   settings: name, password, photo, bio, birth date, handle, email

   Split out of the single assets/js/app-37.js in build 38. The code is the
   same code: the split added the import and export lines, the setters at the end,
   and turned a write from another module into a setter call. */
import { step } from '../core/boot.js';
import { FIREBASE } from '../core/config.js';
import { T, name } from '../core/i18n.js';
import { L } from '../core/router.js';
import { ADU, DOC, DOC_EXISTS, ME, MIGREP, PHOTO_MIGRATED, PROF, RDS, SETX, SOC, lsGet, setDOC, setMIGREP, setPHOTO_MIGRATED, state } from '../core/state.js';
import { addEmail, authErr, idp, loadPrivateAccount, saveSession, signOutHere, token } from '../data/auth.js';
import { BIRTH, birthAge, birthFieldsHtml, checkBirth, loadBirth, setBIRTH } from '../data/birth.js';
import { fInt, fieldVal, fmap, fsDocs, fsErr, fsGet, fsWrite, fstr, fts, nowIso, putDoc, syncDoc } from '../data/firestore.js';
import { ghHas, uploadFile } from '../data/github.js';
import { handleQuota, quotaLine, saveHandle, suggestHandle } from '../data/handles.js';
import { isAdmin, roleChip, selfUser } from '../data/roles.js';
import { segHtml, setOption } from '../ui/components.js';
import { $, esc, toast } from '../ui/dom.js';
import { displayName, updateAuthUI, viewAccount } from './account.js';
import { viewAdmin } from './admin.js';
import { paintOwnViews, viewUser } from './profile.js';

export function setProvider(p) { try { localStorage.setItem('kader.provider', p); } catch (e) {} }
function provider() { return lsGet('kader.provider', ''); }
export function photoUrl() { return lsGet('kader.photo', ''); }
/* the account document owns the avatar; localStorage is only a fast first paint,
   so the same photo follows the member to every device and shows on the profile,
   the members screen and the comments they write */
function photoDoc() { return (DOC && DOC.photoUrl) || ''; }
export function photoShown() { return photoDoc() || photoUrl(); }
export function setPhoto(v) {
  try { if (v) localStorage.setItem('kader.photo', v); else localStorage.removeItem('kader.photo'); } catch (e) {}
  updateAuthUI();
}
function savePhoto(url) {
  var v = url || '';
  setDOC(DOC || {});
  var prev = DOC.photoUrl || '';
  DOC.photoUrl = v;
  if (!ME.uid) return Promise.resolve(true);
  var p = DOC_EXISTS
    ? fsWrite('users/' + encodeURIComponent(ME.uid), { photoUrl: fstr(v) }, ['photoUrl'])
    : putDoc();
  return p.then(function () {
    setPhoto(v);
    return true;
  }, function (e) {
    DOC.photoUrl = prev;
    throw e;
  });
}
export function migratePhoto() {
  if (PHOTO_MIGRATED || !ME.uid) return;
  var local = photoUrl();
  if (!local || (DOC && DOC.photoUrl)) return;
  setPHOTO_MIGRATED(true);
  savePhoto(local).then(function () {
    var v = document.body.getAttribute('data-view');
    if (v === 'settings') viewSettings();
    else if (v === 'account') viewAccount();
    else if (v === 'user' && SOC.uid === ME.uid) viewUser(ME.uid);
  }, function () { setPHOTO_MIGRATED(false); });
}
function saveName() {
  var el = $('s-name'), t = T();
  var v = el ? el.value.replace(/\s+/g, ' ').trim() : '';
  if (!v) { SETX.msg = t.usNameBad; SETX.bad = true; viewSettings(); return; }
  ME.name = v;
  setDOC(DOC || {});
  DOC.name = v;
  saveSession();
  updateAuthUI();
  SETX.msg = t.usNameOk; SETX.bad = false;
  if (ME.uid) syncDoc();
  viewSettings();
}
function savePass() {
  var t = T(), a = $('s-p1'), b = $('s-p2');
  var p1 = a ? a.value : '', p2 = b ? b.value : '';
  if (!p1 || p1.length < 6) { SETX.msg = t.errWeak; SETX.bad = true; viewSettings(); return; }
  if (p1 !== p2) { SETX.msg = t.errPassMatch; SETX.bad = true; viewSettings(); return; }
  SETX.msg = t.working; SETX.bad = false; viewSettings();
  token().then(function (tk) {
    if (!tk) throw new Error('NO_TOKEN');
    return idp('update', { idToken: tk, password: p1 });
  }).then(function () {
    SETX.msg = t.usPassOk; SETX.bad = false; viewSettings();
  }).catch(function (e) {
    var code = String((e && e.message) || e);
    SETX.bad = true;
    SETX.msg = code === 'CREDENTIAL_TOO_OLD_LOGIN_AGAIN' ? t.usPassRelogin
      : code === 'NO_TOKEN' ? t.usNeedSignIn : authErr(code);
    viewSettings();
  });
}
function settingsHtml() {
  var t = T(), out = '<div class="lbl" style="margin-top:16px"><b>' + esc(t.usTitle) + '</b></div>';
  /* ---- account ---- */
  out += '<div class="lbl sec"><b>' + esc(t.usAccount) + '</b></div>';
  if (!ME.uid) {
    out += '<div class="frame state" style="margin-top:12px"><span class="kick">AUTH</span><b>' + esc(t.usNeedSignIn) +
      '</b><a class="btn solid" href="' + L('/account') + '">' + esc(t.accountLabel) + '</a></div>';
  } else {
    var ph = photoShown(), ini = displayName().trim().charAt(0).toUpperCase(), google = provider() === 'google';
    var hq = handleQuota(), hqOut = !hq.unlimited && hq.left <= 0;
    out += '<div class="frame setpane">' +
      '<div class="who">' +
        '<span class="av' + (ph ? ' has' : '') + '">' + (ph ? '<img src="' + esc(ph) + '" alt="">' : esc(ini)) + '</span>' +
        '<span><b>' + esc(displayName()) + roleChip(selfUser()) + '</b><small>' + esc(ME.email) + '</small></span>' +
      '</div>' +
      (ghHas()
        ? '<div class="setfield"><span class="setlbl">' + esc(t.usPhoto) + '</span>' +
            '<div class="upctl">' +
              '<input type="file" id="set-pf" accept="image/*" hidden>' +
              '<label class="btn ghost sm" for="set-pf">' + esc(t.usPhotoPick) + '</label>' +
              '<button class="btn ghost sm" type="button" data-photo-clear="1"' + (ph ? '' : ' hidden') + '>' +
                esc(t.usPhotoClear) + '</button>' +
            '</div>' +
            '<div class="upbar" id="set-pbar" hidden><i></i></div>' +
            '<p class="upmsg" id="set-pmsg"></p>' +
            '<p class="setnote">' + esc(t.usPhotoNote) + '</p></div>'
        : '<p class="setnote">' + esc(t.usPhotoLocked) + '</p>') +
      '<div class="field"><label for="s-name">' + esc(t.usName) + '</label>' +
        '<input id="s-name" type="text" maxlength="40" value="' + esc(displayName()) + '"></div>' +
      '<button class="btn solid" type="button" id="set-name">' + esc(t.usSave) + '</button>' +
      /* added (build 35): only an account with no address sees this, and it goes away
         the moment the account has one */
      (!ME.email
        ? '<div class="lbl sec"><b>' + esc(t.usAddEmail) + '</b></div>' +
          '<div class="field"><label for="s-email">' + esc(t.usEmailField) + '</label>' +
            '<input id="s-email" type="email" dir="ltr" inputmode="email" autocomplete="email" spellcheck="false"></div>' +
          '<div class="field"><label for="s-ep1">' + esc(t.usPassNew) + '</label>' +
            '<input id="s-ep1" type="password" autocomplete="new-password"></div>' +
          '<div class="field"><label for="s-ep2">' + esc(t.usPassAgain) + '</label>' +
            '<input id="s-ep2" type="password" autocomplete="new-password"></div>' +
          '<button class="btn solid" type="button" id="set-email">' + esc(t.usAddEmailSave) + '</button>' +
          '<p class="setnote" id="s-emsg">' + esc(t.usAddEmailNote) + '</p>'
        : '') +
      '<div class="field hfield"><label for="s-handle">' + esc(t.handle) + '</label>' +
        '<div class="hwrap"><span class="hpre" dir="ltr">@</span>' +
          '<input id="s-handle" type="text" dir="ltr" maxlength="20" autocomplete="off" spellcheck="false"' + (hqOut ? ' disabled' : '') +
            ' value="' + esc((DOC && DOC.handle) || suggestHandle(displayName())) + '"></div>' +
        '<p class="setnote" id="s-hmsg">' + esc(hqOut ? quotaLine(hq) : t.handleHint) + '</p></div>' +
      '<button class="btn solid" type="button" id="set-handle"' + (hqOut ? ' disabled' : '') + '>' + esc(t.usSave) + '</button>' +
      '<p class="setnote quota">' + esc(quotaLine(hq)) + '</p>' +
      '<div class="field"><label for="s-bio">' + esc(t.bioLabel) + '</label>' +
        '<textarea id="s-bio" rows="3" maxlength="160">' + esc((DOC && DOC.bio) || '') + '</textarea>' +
        '<p class="fcount" id="s-bio-count" dir="ltr">' + esc(String(((DOC && DOC.bio) || '').length)) + '/160</p>' +
        '<p class="setnote">' + esc(t.bioHint) + '</p></div>' +
      '<button class="btn ghost" type="button" id="set-bio">' + esc(t.bioLabel) + '</button>' +
      '<div class="field"><label>' + esc(t.birth) + '</label>' + birthFieldsHtml() +
        '<p class="setnote" id="s-bmsg">' +
          (BIRTH.date ? esc(t.birth) + ' <span class="n" dir="ltr">' + esc(BIRTH.date) + '</span> · ' + esc(String(birthAge(BIRTH.date))) + ' ' + esc(t.birthYears)
            : esc(t.birthNone)) +
          ' · ' + esc(BIRTH.pub ? t.birthPublic : t.birthHidden) + '</p>' +
        '<p class="setnote">' + esc(BIRTH.pub ? t.birthHint : t.birthHideNote) + '</p></div>' +
      '<button class="btn ghost" type="button" id="set-birth">' + esc(t.usSave) + '</button>' +
      '<button class="btn ghost" type="button" id="set-birth-priv">' + esc(BIRTH.pub ? t.birthHide : t.birthShow) + '</button>' +
      (google
        ? '<p class="setnote">' + esc(t.usPassGoogle) + '</p>'
        : '<div class="field"><label for="s-p1">' + esc(t.usPassNew) + '</label>' +
            '<input id="s-p1" type="password" autocomplete="new-password"></div>' +
          '<div class="field"><label for="s-p2">' + esc(t.usPassAgain) + '</label>' +
            '<input id="s-p2" type="password" autocomplete="new-password"></div>' +
          '<button class="btn ghost" type="button" id="set-pass">' + esc(t.usPass) + '</button>') +
      '<button class="btn ghost" type="button" id="set-out">' + esc(t.signOut) + '</button>' +
    '</div>';
  }
  /* ---- reader ---- */
  out += '<div class="lbl sec"><b>' + esc(t.usReader) + '</b></div>' +
    '<div class="frame setpane">' +
      '<div class="setfield"><span class="setlbl">' + esc(t.usDir) + '</span>' +
        segHtml('rddir', RDS.dir, [{ v: 'rtl', t: t.usDirRtl }, { v: 'ltr', t: t.usDirLtr }]) + '</div>' +
      '<div class="setfield"><span class="setlbl">' + esc(t.usSize) + '</span>' +
        segHtml('rdsize', RDS.size, [{ v: 'width', t: t.usSizeWidth }, { v: 'height', t: t.usSizeHeight },
          { v: 'medium', t: t.usSizeMedium }]) + '</div>' +
      '<div class="setfield"><span class="setlbl">' + esc(t.usMode) + '</span>' +
        segHtml('rdmode', RDS.mode, [{ v: 'webtoon', t: t.rdmWebtoon }, { v: 'vertical', t: t.rdmVertical },
          { v: 'rtl', t: t.rdmRtl }]) + '</div>' +
      '<p class="setnote">' + esc(t.usReaderNote) + '</p>' +
      '<p class="setnote dim">' + esc(t.usPageHint) + '</p>' +
    '</div>';
  /* ---- look and language ---- */
  out += '<div class="lbl sec"><b>' + esc(t.usLook) + '</b></div>' +
    '<div class="frame setpane">' +
      '<div class="setfield"><span class="setlbl">' + esc(t.usTheme) + '</span>' +
        segHtml('theme', state.theme, [{ v: 'dark', t: t.usThemeDark }, { v: 'light', t: t.usThemeLight }]) + '</div>' +
      '<div class="setfield"><span class="setlbl">' + esc(t.usLang) + '</span>' +
        segHtml('lang', state.lang, [{ v: 'ar', t: t.usLangAr }, { v: 'en', t: t.usLangEn }]) + '</div>' +
    '</div>';
  if (SETX.msg) out += '<p class="msg' + (SETX.bad ? ' bad' : '') + '" style="margin-top:14px">' + esc(SETX.msg) + '</p>';
  return out;
}
export function viewSettings() {
  var box = $('view-settings');
  if (!box) return;
  if (ME.uid && !BIRTH.loaded) {
    box.innerHTML = settingsHtml();
    loadBirth().then(function () { viewSettings(); }, function () {});
    return;
  }
  box.innerHTML = settingsHtml();
  bindPhoto();
}
function bindPhoto() {
  var f = $('set-pf');
  if (!f) return;
  f.addEventListener('change', function () {
    var file = f.files && f.files[0];
    if (!file) return;
    var bar = $('set-pbar'), msg = $('set-pmsg'), fill = bar ? bar.querySelector('i') : null;
    if (bar) bar.hidden = false;
    if (msg) { msg.textContent = T().working; msg.classList.remove('bad'); }
    uploadFile(file, 'avatars', function (pct) { if (fill) fill.style.width = pct + '%'; })
      .then(function (url) {
        return savePhoto(url).then(function () {
          SETX.msg = T().usSaved; SETX.bad = false;
          viewSettings();
        }, function (e) {
          SETX.msg = T().usPhotoFail + ' ' + String((e && e.message) || e);
          SETX.bad = true;
          viewSettings();
        });
      })
      .catch(function (e) {
        if (bar) bar.hidden = true;
        if (msg) { msg.textContent = String((e && e.message) || e); msg.classList.add('bad'); }
      });
  });
}
export function saveBio() {
  var el = $('prof-bio');
  if (!el || !ME.uid) return;
  var v = String(el.value || '').replace(/\s+/g, ' ').trim().slice(0, 160);
  var t = T();
  fsWrite('users/' + encodeURIComponent(ME.uid), { bio: fstr(v) }, ['bio']).then(function () {
    setDOC(DOC || {}); DOC.bio = v;
    if (SOC.user) SOC.user.bio = v;
    PROF.bioEdit = false;
    PROF.cache = {};
    paintOwnViews();
    toast(t.bioSaved);
  }, function (e) {
    toast(t.bioFail + ' ' + String((e && e.message) || e));
  });
}
function saveBirth(makePublic) {
  var t = T(), y = $('s-bd-y'), m = $('s-bd-m'), d = $('s-bd-d');
  if (!y || !m || !d) return;
  var chk = checkBirth(y.value, m.value, d.value);
  if (!chk.ok) { SETX.msg = chk.msg; SETX.bad = true; viewSettings(); return; }
  var uid = encodeURIComponent(ME.uid), pub = (typeof makePublic === 'boolean') ? makePublic : BIRTH.pub;
  var step = pub
    ? fsWrite('users/' + uid, { birthDate: fstr(chk.date) }, ['birthDate'])
    : fsWrite('users/' + uid + '/private/birth', { date: fstr(chk.date) }, ['date'])
        .then(function () { return fsWrite('users/' + uid, {}, ['birthDate']); });
  step.then(function () {
    setDOC(DOC || {});
    if (pub) DOC.birthDate = chk.date; else delete DOC.birthDate;
    setBIRTH({ date: chk.date, pub: pub, loaded: true, busy: false });
    SETX.msg = t.birthSaved; SETX.bad = false;
    viewSettings();
  }, function (e) {
    SETX.msg = t.birthFail + ' ' + String((e && e.message) || e); SETX.bad = true;
    viewSettings();
  });
}
function resetQuota(uid) {
  var t = T();
  if (!isAdmin() || !uid) return;
  fsWrite('users/' + encodeURIComponent(uid), {
    handleChanges: fmap({ period: fstr(''), count: fInt(0), periodEnd: fts('1970-01-01T00:00:00Z') })
  }, ['handleChanges']).then(function () {
    toast(t.hqResetOk);
    if (ADU.list && ADU.list.length) { viewAdmin(); }
  }, function (e) { toast(t.hqResetFail + ' ' + String((e && e.message) || e)); });
}
/* build 31: the email button only appears when there really is a private copy.
   It used to show for every member, which read as a state that did not exist. */
export function mailCell(u) {
  var t = T();
  if (u.hasPriv === true) {
    return '<button class="btn ghost sm" type="button" data-mail-show="' + esc(u.id) + '">' +
      esc(t.mailShow) + '</button><span class="au-mailv n" dir="ltr"></span>';
  }
  if (u.hasPriv === false) return '<span class="au-mailv dim">' + esc(t.mailNone) + '</span>';
  return '<span class="au-mailv dim">\u2026</span>';
}
/* one cheap read per member, in order, filling each row as the answer arrives */
export function probePrivate() {
  var list = (ADU.list || []).slice(0, 80), i = 0;
  function next() {
    if (i >= list.length) return;
    var u = list[i++];
    if (u.hasPriv !== undefined) return next();
    privRead(u.id).then(function (r) { u.hasPriv = !!r.email; }, function () { u.hasPriv = false; })
      .then(function () {
        var row = document.querySelector('[data-mrow="' + u.id + '"]');
        if (row) {
          var cell = row.querySelector('.au-mailrow');
          if (cell) cell.innerHTML = mailCell(u);
        }
        next();
      });
  }
  next();
}
function showMemberMail(btn) {
  var uid = btn.getAttribute('data-mail-show');
  var row = btn.parentNode, cell = row ? row.querySelector('.au-mailv') : null;
  btn.disabled = true;
  loadPrivateAccount(uid).then(function (e) {
    if (cell) cell.textContent = e || '—';
    btn.hidden = true;
    btn.disabled = false;
  }, function () { btn.disabled = false; });
}
function showMemberBirth(btn) {
  var uid = btn.getAttribute('data-birth-show'), t = T();
  var cell = btn.parentNode.querySelector('.au-bday');
  btn.disabled = true;
  fsGet(fsDocs('users/' + encodeURIComponent(uid) + '/private/birth') + '?key=' + encodeURIComponent(FIREBASE.apiKey))
    .then(function (j) {
      var d = j && j.fields && j.fields.date ? fieldVal(j.fields.date) : '';
      if (cell) cell.textContent = d ? (d + ' · ' + birthAge(d) + ' ' + t.birthYears) : t.birthNone;
      btn.hidden = true;
    }, function () {
      if (cell) cell.textContent = t.birthNone;
      btn.disabled = false;
    });
}
/* Move every public email into the owner's private document, then drop the
   public field. Order is the whole point: write, read back, and only then
   delete. A member whose private write fails is left exactly as they were.
   Safe to run again: a member with no public email is skipped. */
/* added (build 29.1): the private account read, with the error kept. The migration
   has to be able to say why it failed, not only that it did. */
function privRead(uid) {
  var url = fsDocs('users/' + encodeURIComponent(uid) + '/private/account') + '?key=' + encodeURIComponent(FIREBASE.apiKey);
  return token().then(function (tk) {
    if (!tk) throw new Error('NO_AUTH');
    return fetch(url, { headers: { Authorization: 'Bearer ' + tk } });
  }).then(function (r) {
    if (r.status === 404) return { email: '', missing: true };
    if (!r.ok) return r.text().then(function (b) { throw new Error(fsErr(r.status, b)); });
    return r.json().then(function (j) {
      return { email: (j && j.fields && j.fields.email) ? fieldVal(j.fields.email) : '' };
    });
  });
}
/* build 29.1: the same migration, but it names every member it touched and says
   exactly which step failed and what Firebase answered. Three counters told nobody
   anything when it failed twice in a row on the live site. */
function migrateEmails() {
  var t = T();
  if (!isAdmin() && !isOwner()) return;
  if (ADU.busy) return;
  ADU.busy = true;
  ADU.msg = t.working; ADU.msgBad = false;
  setMIGREP({
    at: nowIso(),
    me: { uid: ME.uid, email: ME.email || '', role: (DOC && DOC.role) || '' },
    rows: []
  });
  viewAdmin();
  var list = (ADU.list || []).slice(), i = 0, moved = 0, skipped = 0, failed = 0;
  function step() {
    if (i >= list.length) return Promise.resolve();
    var u = list[i++];
    var r = { id: u.id, name: u.name || '', handle: u.handle || '', pub: !!u.email, priv: '',
      outcome: '', step: '', err: '' };
    MIGREP.rows.push(r);
    var uid = encodeURIComponent(u.id);
    var fail = function (st, e) { failed++; r.outcome = t.migFailed; r.step = st; r.err = String((e && e.message) || e); };
    return privRead(u.id).then(function (pr) {
      r.priv = pr.email || '';
      if (!u.email) {
        skipped++; r.outcome = t.migSkipped; r.step = t.migWhySkip;
        return;
      }
      var w = pr.email === u.email ? Promise.resolve()
        : fsWrite('users/' + uid + '/private/account', { email: fstr(u.email) }, ['email']);
      return w.then(function () {
        r.step = t.migStepVerify;
        return privRead(u.id).then(function (back) {
          if (!back.email) { fail(t.migStepVerify, new Error(t.migEmptyBack)); return; }
          r.priv = back.email;
          r.step = t.migStepDelete;
          return fsWrite('users/' + uid, {}, ['email']).then(function () {
            moved++; r.outcome = t.migMoved; r.step = ''; r.pub = false;
          }, function (e) { fail(t.migStepDelete, e); });
        }, function (e) { fail(t.migStepVerify, e); });
      }, function (e) { fail(t.migStepWrite, e); });
    }, function (e) {
      fail(t.migStepRead, e);
    }).then(step, step);
  }
  return step().then(function () {
    ADU.busy = false;
    ADU.msg = t.mailMigrated.replace('{m}', String(moved)).replace('{s}', String(skipped)).replace('{f}', String(failed));
    ADU.msgBad = failed > 0;
    viewAdmin();
    return { moved: moved, skipped: skipped, failed: failed, rows: MIGREP.rows };
  }, function (e) {
    ADU.busy = false;
    ADU.msg = String((e && e.message) || e); ADU.msgBad = true;
    viewAdmin();
  });
}
/* the report block: plain text, one member per paragraph, selectable so a screenshot
   carries everything */
export function migRepHtml() {
  var t = T();
  if (!MIGREP) return '';
  var head = 'signed in: ' + MIGREP.me.uid + (MIGREP.me.email ? ' · ' + MIGREP.me.email : '') +
    (MIGREP.me.role ? ' · role: ' + MIGREP.me.role : '') + '\n' + MIGREP.at;
  var rows = MIGREP.rows.map(function (r) {
    var who = (r.name || r.handle || r.id) + ' · ' + (r.handle ? '@' + r.handle + ' · ' : '') + r.id;
    var facts = 'public email: ' + (r.pub ? 'present' : 'none') + ' · private email: ' + (r.priv ? 'present' : 'none');
    var verdict = r.outcome + (r.step ? ' · ' + r.step : '') + (r.err ? '\n  error: ' + r.err : '');
    return who + '\n  ' + facts + '\n  ' + verdict;
  });
  return '<div class="frame state sm migrep"><b>' + esc(t.migRepTitle) + '</b>' +
    '<pre class="migrep-pre" dir="ltr">' + esc([head].concat(rows).join('\n\n')) + '</pre></div>';
}

function saveSettingsBio() {
  var el = $('s-bio');
  if (!el || !ME.uid) return;
  var v = String(el.value || '').replace(/\s+/g, ' ').trim().slice(0, 160), t = T();
  fsWrite('users/' + encodeURIComponent(ME.uid), { bio: fstr(v) }, ['bio']).then(function () {
    setDOC(DOC || {}); DOC.bio = v;
    if (SOC.user && SOC.uid === ME.uid) SOC.user.bio = v;
    SETX.msg = t.bioSaved; SETX.bad = false;
    viewSettings();
  }, function (e) {
    SETX.msg = t.bioFail + ' ' + String((e && e.message) || e); SETX.bad = true;
    viewSettings();
  });
}
export function bindSettings() {
  document.addEventListener('click', function (e) {
    var el = e.target.closest ? e.target.closest('[data-set],#set-name,#set-pass,#set-out,#set-handle,#set-bio,#set-birth,#set-birth-priv,#set-email,[data-photo-clear],[data-hreset],[data-birth-show],[data-mail-show],[data-mail-migrate],[data-reload]') : null;
    if (!el) return;
    e.preventDefault();
    if (el.hasAttribute('data-set')) { setOption(el.getAttribute('data-set'), el.getAttribute('data-val')); return; }
    if (el.id === 'set-name') { saveName(); return; }
    if (el.id === 'set-email') { addEmail(); return; }
    if (el.id === 'set-handle') { saveHandle(); return; }
    if (el.id === 'set-bio') { saveSettingsBio(); return; }
    if (el.id === 'set-birth') { saveBirth(); return; }
    if (el.id === 'set-birth-priv') { saveBirth(!BIRTH.pub); return; }
    if (el.hasAttribute('data-hreset')) { resetQuota(el.getAttribute('data-hreset')); return; }
    if (el.hasAttribute('data-mail-show')) { showMemberMail(el); return; }
    if (el.hasAttribute('data-mail-migrate')) { migrateEmails(); return; }
    if (el.hasAttribute('data-reload')) { location.reload(); return; }
    if (el.hasAttribute('data-birth-show')) { showMemberBirth(el); return; }
    if (el.id === 'set-pass') { savePass(); return; }
    if (el.id === 'set-out') { signOutHere(); return; }
    if (el.hasAttribute('data-photo-clear')) {
      savePhoto('').then(function () {
        SETX.msg = T().usSaved; SETX.bad = false; viewSettings();
      }, function (e) {
        SETX.msg = T().usPhotoFail + ' ' + String((e && e.message) || e);
        SETX.bad = true; viewSettings();
      });
      return;
    }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter') return;
    var id = e.target && e.target.id;
    if (id === 's-name') { e.preventDefault(); saveName(); }
    if (id === 's-p1' || id === 's-p2') { e.preventDefault(); savePass(); }
  });
}