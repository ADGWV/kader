/* KADER / views/admin.js
   the panel: dashboard, title form, chapter form, members, settings

   Split out of the single assets/js/app-37.js in build 38. The code is the
   same code: the split added the import and export lines, the setters at the end,
   and turned a write from another module into a setter call. */
import { FIREBASE } from '../core/config.js';
import { GENRES, GENRE_GROUPS, normStr } from '../core/genres.js';
import { T, gname, name } from '../core/i18n.js';
import { L, U, parseRoute } from '../core/router.js';
import { AD, ADU, ADX, GH, ME, TCACHE, UPKEY, setAD, setUPKEY, state } from '../core/state.js';
import { token } from '../data/auth.js';
import { birthAge } from '../data/birth.js';
import { fInt, findChapter, fsDocs, fsErr, fsWrite, getChapters, getTitle, getTitleLikes, mapUser } from '../data/firestore.js';
import { fileSize, ghHas, pctText, uploadFile } from '../data/github.js';
import { quotaOf } from '../data/handles.js';
import { chLabel, chName } from '../data/reader.js';
import { loadReports, paintReportsLink, viewAdminReports } from '../data/reports.js';
import { ROLES, canPanel, effRole, isAdmin, roleChip, roleName, roleWhat } from '../data/roles.js';
import { slugifyTitle } from '../data/slugs.js';
import { ddHtml, ddOn, offlineCard } from '../ui/components.js';
import { $, byId, esc, num } from '../ui/dom.js';
import { gLabel, normAr, sortTitles } from './home.js';
import { mailCell, migRepHtml, probePrivate } from './settings.js';

/* ---------- drafts ---------- */
function newDraft() {
  return { mode: 'new', id: '', ar: '', en: '', dAr: '', dEn: '', author: '', authorUid: '',
    genres: [], status: 'جاري', cover: '', wide: '', chs: [], feat: false };
}
function editDraft(t, chs) {
  return { mode: 'edit', id: t.id, ar: t.ar, en: t.en, dAr: t.dAr, dEn: t.dEn, author: t.author, authorUid: t.authorUid || '',
    genres: (t.genres || []).slice(),
    status: normStr(t.status) === 'مكتمل' ? 'مكتمل' : 'جاري',
    cover: t.cover, wide: t.wide, chs: chs || [], feat: !!t.feat };
}
export function snapForm() {
  if (!AD || (AD.mode !== 'new' && AD.mode !== 'edit')) return;
  var g = function (id) { var el = $(id); return el ? el.value : null; };
  if (document.getElementById('ad-ar')) AD.ar = g('ad-ar');
  if (document.getElementById('ad-en')) AD.en = g('ad-en');
  if (document.getElementById('ad-author')) AD.author = g('ad-author');
  if (document.getElementById('ad-author-uid')) AD.authorUid = g('ad-author-uid');
  if (document.getElementById('ad-desc')) AD.dAr = g('ad-desc');
  if (document.getElementById('ad-descen')) AD.dEn = g('ad-descen');
}
export function snapChapter() {
  if (!AD || AD.mode !== 'chapter') return;
  if (document.getElementById('ch-num')) AD.num = document.getElementById('ch-num').value;
  if (document.getElementById('ch-name')) AD.name = document.getElementById('ch-name').value;
}

/* ---------- the panel ---------- */
export function adminGateHtml() {
  var t = T();
  var head = '<div class="lbl" style="margin-top:16px"><b>' + esc(t.adminTitle) + '</b></div>';
  if (!ME.uid) {
    return '<div class="adm">' + head +
      '<div class="frame state" style="margin-top:12px"><span class="kick">AUTH</span><b>' + esc(t.adminGate) +
      '</b><p>' + esc(t.adminGateLine) + '</p>' +
      '<a class="btn solid" href="' + L('/account') + '">' + esc(t.adminSignInBtn) + '</a></div></div>';
  }
  return '<div class="adm">' + head +
    '<div class="frame state" style="margin-top:12px"><span class="kick">403</span><b>' + esc(t.adminNo) +
    '</b><p>' + esc(t.adminNoLine) + '</p>' +
    '<a class="btn ghost" href="' + L('/account') + '">' + esc(t.accountLabel) + '</a></div></div>';
}
function adminDash() {
  var t = T();
  var head = '<div class="lbl" style="margin-top:16px"><b>' + esc(t.adminTitle) + '</b>' +
    '<span class="chip" style="pointer-events:none">' + esc(num(state.titles.length)) + '</span></div>';
  if (!state.loaded && !state.failed) {
    return '<div class="adm">' + head + '<p class="loadline">' + esc(t.loading) + '</p></div>';
  }
  if (state.failed && !state.titles.length) {
    return '<div class="adm">' + head + '<div style="margin-top:12px">' + offlineCard() + '</div></div>';
  }
  var list = sortTitles(state.titles.slice(), 'update');
  var rows = list.map(function (x) {
    return '<div class="adm-row">' +
      '<span class="aart">' + (x.cover ? '<img src="' + esc(x.cover) + '" alt="">' : '') + '</span>' +
      '<span class="atx"><b>' + esc(x.ar || x.en || x.id) + '</b>' +
        '<small>' + esc(x.en || '') + '</small>' +
        '<small class="n"><span class="mn">' + esc(num(x.ch)) + '</span> ' + esc(t.chapters) + '</small></span>' +
      '<span class="aact">' +
        '<a class="btn ghost sm" href="' + L('/admin/title/' + encodeURIComponent(x.id)) + '">' + esc(t.adminEdit) + '</a>' +
        (isAdmin() ? '<button class="btn ghost sm danger" type="button" data-admdel="' + esc(x.id) + '">' + esc(t.adminDelete) + '</button>' : '') +
      '</span></div>';
  }).join('');
  return '<div class="adm">' + head +
    '<a class="btn solid" style="margin-top:12px" href="' + L('/admin/title/new') + '">' +
      '<svg class="ico" aria-hidden="true"><use href="#i-plus"/></svg>' + esc(t.adminNew) + '</a>' +
    '<div class="admbar">' +
      (isAdmin() ? '<a class="btn ghost sm" href="' + L('/admin/users') + '">' + esc(t.adminUsers) + '</a>' : '') +
      (isAdmin() ? '<a class="btn ghost sm" href="' + L('/admin/reports') + '">' + esc(t.reportsTitle) +
        ' <span class="chip" id="rep-n-chip" style="pointer-events:none" hidden>0</span></a>' : '') +
      (isAdmin() ? '<a class="btn ghost sm" href="' + L('/admin/settings') + '">' + esc(t.setTitle) + '</a>' : '') +
      '<span class="ghstat' + (ghHas() ? ' ok' : '') + '">' + esc(t.upStatusLbl) + ' · ' +
        esc(ghHas() ? t.upStatusOk : t.upStatusNo) + '</span>' +
    '</div>' +
    (list.length
      ? '<div class="rows admrows" style="margin-top:14px">' + rows + '</div>'
      : '<div class="frame state" style="margin-top:12px"><span class="kick">EMPTY</span><b>' + esc(t.emptyTitle) +
        '</b><p>' + esc(t.emptyLine) + '</p></div>') +
    '</div>';
}

/* ---------- title form ---------- */
function upBoxHtml(slot) {
  var t = T(), url = AD[slot] || '', isCover = slot === 'cover', has = ghHas();
  return '<div class="frame upbox" data-slot="' + slot + '">' +
    '<div class="uplbl"><b>' + esc(isCover ? t.upCover : t.upWide) + '</b>' +
      '<small class="n">' + (isCover ? '2:3 · 600×900' : '16:9 · 1600×900') + '</small></div>' +
    '<div class="upprev ' + (isCover ? 'p23' : 'p169') + '" id="upv-' + slot + '">' +
      (url ? '<img src="' + esc(url) + '" alt="">' : '<span class="quiet">' + esc(t.upNone) + '</span>') +
    '</div>' +
    (has
      ? '<div class="upctl">' +
          '<input type="file" id="upf-' + slot + '" accept="image/*" hidden>' +
          '<label class="btn ghost sm" for="upf-' + slot + '">' + esc(url ? t.upReplace : t.upPick) + '</label>' +
          '<button class="btn ghost sm" type="button" data-updel="' + slot + '"' + (url ? '' : ' hidden') + '>' +
            esc(t.upClear) + '</button>' +
        '</div>' +
        '<div class="upbar" id="upb-' + slot + '" hidden><i></i></div>' +
        '<p class="upmsg" id="upm-' + slot + '"></p>' +
        '<p class="upmsg dim">' + esc(t.upDelay) + '</p>'
      : '<div class="upnote" id="upn-' + slot + '">' + esc(t.upNeedToken) + ' ' +
          '<a href="' + L('/admin/settings') + '">' + esc(t.setTitle) + '</a></div>' +
        '<button class="btn ghost sm" type="button" data-updel="' + slot + '"' + (url ? '' : ' hidden') + '>' +
          esc(t.upClear) + '</button>' +
        '<p class="upmsg" id="upm-' + slot + '"></p>') +
    '<div class="uplink">' +
      '<label class="uplink-l" for="upl-' + slot + '">' + esc(t.upLinkLbl) + '</label>' +
      '<div class="uplink-r">' +
        '<input id="upl-' + slot + '" type="url" dir="ltr" inputmode="url" autocomplete="off" spellcheck="false"' +
          ' placeholder="' + esc(t.upLinkPh) + '" value="' + esc(url) + '">' +
        '<button class="btn ghost sm" type="button" data-uplink="' + slot + '">' + esc(t.upLinkUse) + '</button>' +
      '</div>' +
      '<p class="upmsg" id="uplm-' + slot + '"></p>' +
    '</div>' +
  '</div>';
}
export function paintPrev(slot) {
  var box = $('upv-' + slot);
  if (box) {
    var url = AD[slot] || '';
    box.innerHTML = url ? '<img src="' + esc(url) + '" alt="">'
      : '<span class="quiet">' + esc(T().upNone) + '</span>';
  }
  var del = document.querySelector('[data-updel="' + slot + '"]');
  if (del) del.hidden = !AD[slot];
  var lbl = document.querySelector('label[for="upf-' + slot + '"]');
  if (lbl) lbl.textContent = AD[slot] ? T().upReplace : T().upPick;
  var lk = $('upl-' + slot);
  if (lk) lk.value = AD[slot] || '';
}
function chaptersSectionHtml() {
  var t = T(), chs = AD.chs || [];
  var rows = chs.slice().reverse().map(function (c) {
    return '<div class="adm-row chrow">' +
      '<span class="arn n">' + esc(c.num) + '</span>' +
      '<span class="atx"><b>' + esc(chName(c) || chLabel(c)) + '</b>' +
        '<small class="n"><span class="mn">' + esc(num(c.pages.length)) + '</span> ' + esc(t.pageWord) + '</small></span>' +
      '<span class="aact">' +
        '<a class="btn ghost sm" href="' + L('/admin/title/' + encodeURIComponent(AD.id) + '/chapter/' + encodeURIComponent(c.id)) + '">' + esc(t.adminEdit) + '</a>' +
        '<button class="btn ghost sm danger" type="button" data-admchdel="' + esc(c.id) + '">' + esc(t.adminDelete) + '</button>' +
      '</span></div>';
  }).join('');
  return '<div class="lbl" style="margin-top:26px"><b>' + esc(t.chSec) + '</b>' +
      '<span class="chip" style="pointer-events:none">' + esc(num(chs.length)) + '</span></div>' +
    (chs.length
      ? '<div class="rows admrows">' + rows + '</div>'
      : '<div class="frame state" style="margin-top:10px"><span class="kick">EMPTY</span><b>' + esc(t.chEmpty) +
        '</b><p>' + esc(t.chEmptyLine) + '</p></div>') +
    '<a class="btn solid" style="margin-top:12px" href="' +
      L('/admin/title/' + encodeURIComponent(AD.id) + '/chapter/new') + '">' +
      '<svg class="ico" aria-hidden="true"><use href="#i-plus"/></svg>' + esc(t.chNew) + '</a>';
}
function titleFormHtml() {
  var t = T(), isNew = AD.mode === 'new';
  var ck = function (k) {
    return '<label class="ck"><input class="ck-in" type="checkbox" data-adg="' + esc(k) + '"' +
      (AD.genres.indexOf(k) > -1 ? ' checked' : '') + '>' +
      '<span class="ck-box" aria-hidden="true"></span>' +
      '<span class="ck-t">' + esc(gname(k)) + '</span></label>';
  };
  var chips = GENRE_GROUPS.map(function (g) {
    return '<div class="cksec"><div class="cksec-h"><b>' + esc(gLabel(g)) + '</b></div>' +
      '<div class="ckgrid">' + g.keys.map(ck).join('') + '</div></div>';
  }).join('');
  var stDd = ddHtml('ad-status', t.fStatus, [
    { v: 'جاري', t: t.statusOngoing },
    { v: 'مكتمل', t: t.statusCompleted }
  ], AD.status);
  ddOn('ad-status', function (v) { AD.status = v; });
  return '<div class="adm">' +
    '<a class="back" href="' + L('/admin') + '"><svg class="ico flip" aria-hidden="true"><use href="#i-chev"/></svg>' +
      esc(t.back) + '</a>' +
    '<div class="lbl" style="margin-top:10px"><b>' + esc(isNew ? t.adminNew : t.adminEdit) + '</b></div>' +
    '<div class="frame admpane">' +
      '<div class="field"><label for="ad-ar">' + esc(t.fAr) + '</label>' +
        '<input id="ad-ar" type="text" value="' + esc(AD.ar) + '" maxlength="120"></div>' +
      '<div class="field"><label for="ad-en">' + esc(t.fEn) + '</label>' +
        '<input id="ad-en" type="text" dir="ltr" value="' + esc(AD.en) + '" maxlength="120"></div>' +
      '<p class="hint ad-slug" id="ad-slug">' + esc(t.adSlug) + ' <span dir="ltr">' +
        esc('#/' + state.lang + '/title/' + encodeURI(slugifyTitle(AD.ar || AD.en) || (AD.id || '...'))) + '</span>' +
        (AD.slug ? ' <span class="dim">(' + esc(AD.slug) + ')</span>' : '') + '</p>' +
      '<p class="hint">' + esc(t.adSlugNote) + '</p>' +
      '<div class="field"><label for="ad-author">' + esc(t.fAuthor) + '</label>' +
        '<input id="ad-author" type="text" value="' + esc(AD.author) + '" maxlength="80"></div>' +
      '<div class="field"><label for="ad-author-uid">' + esc(t.fAuthorUid) + '</label>' +
        '<input id="ad-author-uid" type="text" dir="ltr" value="' + esc(AD.authorUid || '') + '" maxlength="120">' +
        '<p class="hint">' + esc(t.fAuthorUidHint) + '</p></div>' +
      '<div class="field"><label for="ad-desc">' + esc(t.fDesc) + '</label>' +
        '<textarea id="ad-desc" rows="3" maxlength="900">' + esc(AD.dAr) + '</textarea></div>' +
      '<div class="field"><label for="ad-descen">' + esc(t.fDescEn) + '</label>' +
        '<textarea id="ad-descen" rows="2" dir="ltr" maxlength="900">' + esc(AD.dEn) + '</textarea></div>' +
      '<div class="field"><label for="ad-gq">' + esc(t.fGenres) + '</label>' +
        '<div class="adgbar">' +
          '<svg class="ico" aria-hidden="true"><use href="#i-search"/></svg>' +
          '<input id="ad-gq" type="text" autocomplete="off" enterkeyhint="search" placeholder="' + esc(t.genSearch) + '">' +
          '<span class="adgn"><em id="ad-gn">' + esc(num(AD.genres.length)) + '</em></span>' +
        '</div>' +
        '<div class="adg" id="ad-genres">' + chips + '</div>' +
        '<p class="adgempty" id="ad-gempty" hidden>' + esc(t.genNone) + '</p></div>' +
      '<div class="field">' + stDd + '</div>' +
      '<div class="field"><label class="sw"><input class="sw-in" type="checkbox" id="ad-feat"' +
        (AD.feat ? ' checked' : '') + '><span class="sw-tr" aria-hidden="true"><i></i></span>' +
        '<span class="sw-t">' + esc(t.fFeat) + '</span></label></div>' +
    '</div>' +
    '<div class="lbl" style="margin-top:20px"><b>' + esc(t.admImages) + '</b></div>' +
    '<div class="ups">' + upBoxHtml('cover') + upBoxHtml('wide') + '</div>' +
    '<p class="msg' + (ADX.bad ? ' bad' : '') + '" id="ad-msg">' + esc(ADX.msg) + '</p>' +
    '<button class="btn solid admwide" type="button" id="ad-save">' + esc(t.adminSave) + '</button>' +
    (isNew ? '' : '<div class="frame" style="margin-top:14px">' +
      '<div class="lbl"><b>' + esc(t.lkFix) + '</b></div>' +
      '<p class="setnote">' + esc(t.lkFixNote) + '</p>' +
      '<button class="btn ghost sm" type="button" id="ad-likes-fix">' + esc(t.lkFixBtn) + '</button>' +
      '<p class="msg" id="ad-likes-msg"></p></div>') +
    (isNew ? '' : chaptersSectionHtml()) +
    '</div>';
}
function bindTitleForm() { /* inputs are read on save; nothing to wire */ }

/* the picker holds fifty genres, so it is searchable; a search never changes
   what is ticked, it only hides the rows that do not match */
export function filterGenres(v) {
  var box = $('ad-genres');
  if (!box) return;
  var q = normStr(v), secs = box.querySelectorAll('.cksec'), shown = 0, i, j;
  for (i = 0; i < secs.length; i++) {
    var cks = secs[i].querySelectorAll('.ck'), any = 0;
    for (j = 0; j < cks.length; j++) {
      var k = cks[j].querySelector('input').getAttribute('data-adg');
      var g = GENRES[k] || { ar: k, en: k };
      var hit = !q || normStr(g.ar).indexOf(q) > -1 || normStr(g.en).indexOf(q) > -1 || normStr(k).indexOf(q) > -1;
      cks[j].hidden = !hit;
      if (hit) any++;
    }
    secs[i].hidden = any === 0;
    shown += any;
  }
  var em = $('ad-gempty');
  if (em) em.hidden = shown > 0;
}

/* added (build 36): the like counter can drift away from the array - his title read
   4 while one name was in it, left over from the years when any member could write
   the number. This recounts it from the array itself and writes that one field and
   nothing else. Re-runnable: a second press reports that it was already right. */
export function recountTitleLikes(id) {
  var t = T();
  var say = function (msg, bad) {
    var el = $('ad-likes-msg');
    if (!el) return;
    el.className = 'msg' + (bad ? ' bad' : '');
    el.textContent = msg || '';
  };
  if (!canPanel() || !id) return Promise.resolve(false);
  say(t.working, false);
  return getTitleLikes(id).then(function (l) {
    if (!l) throw new Error(t.admSaveFail);
    var want = l.likedBy.length, was = l.likesCount;
    if (was === want) { say(t.lkFixSame.replace('{n}', String(want)), false); return false; }
    return fsWrite('titles/' + encodeURIComponent(id), { likesCount: fInt(want) }, ['likesCount'])
      .then(function () {
        var tt = byId(id) || TCACHE[id];
        if (tt) tt.likesCount = want;
        say(t.lkFixDone.replace('{a}', String(was)).replace('{b}', String(want)), false);
        return true;
      });
  }).catch(function (e) {
    say(t.lkFixFail + ' ' + String((e && e.message) || e), true);
    return false;
  });
}
function viewAdminTitle(id) {
  var box = $('view-admin');
  if (id === 'new') {
    if (!AD || AD.mode !== 'new') { setAD(newDraft()); ADX.msg = ''; ADX.bad = false; ADX.dirty = false; }
    box.innerHTML = titleFormHtml();
    return;
  }
  if (!AD || AD.mode !== 'edit' || AD.id !== id) {
    box.innerHTML = '<p class="loadline" style="margin-top:16px">' + esc(T().loading) + '</p>';
    Promise.all([getTitle(id), getChapters(id).catch(function () { return []; })]).then(function (res) {
      if (document.body.getAttribute('data-view') !== 'admin') return;
      setAD(editDraft(res[0], res[1]));
      ADX.msg = ''; ADX.bad = false; ADX.dirty = false;
      box.innerHTML = titleFormHtml();
    }).catch(function () {
      box.innerHTML = '<div class="frame state" style="margin-top:16px"><span class="kick">404</span><b>' +
        esc(T().notFound) + '</b><p>' + esc(T().notFoundLine) + '</p><a class="btn ghost" href="' +
        L('/admin') + '">' + esc(T().adminTitle) + '</a></div>';
    });
    return;
  }
  box.innerHTML = titleFormHtml();
}

/* ---------- chapter form ---------- */
function stripHtml() {
  var t = T();
  if (!AD.pages.length) return '<p class="quiet">' + esc(t.chEmptyPages) + '</p>';
  return AD.pages.map(function (p, i) {
    var st = p.err ? 'err' : (p.url ? 'ok' : 'up');
    return '<div class="ptile ' + st + '" data-pk="' + esc(p.key) + '">' +
      '<div class="tart">' + (p.url ? '<img src="' + esc(p.url) + '" alt="">' : '') +
        (st === 'up' ? '<span class="tpct n">' + esc(pctText(p.pct || 0)) + '</span>' : '') +
        (st === 'err' ? '<span class="tbad">!</span>' : '') + '</div>' +
      '<div class="tctl">' +
        '<button type="button" data-pmv="' + esc(p.key) + '" data-dir="-1" aria-label="' + esc(t.moveBack) + '"' +
          (i === 0 ? ' disabled' : '') + '>&#8249;</button>' +
        '<span class="tn n">' + esc(i + 1) + '</span>' +
        '<button type="button" data-pmv="' + esc(p.key) + '" data-dir="1" aria-label="' + esc(t.moveFwd) + '"' +
          (i === AD.pages.length - 1 ? ' disabled' : '') + '>&#8250;</button>' +
        '<button type="button" class="tdel" data-pdel="' + esc(p.key) + '" aria-label="' + esc(t.upClear) + '">&times;</button>' +
      '</div>' +
      (p.err ? '<p class="terr">' + esc(p.err) + '</p>' : '') +
      (p.sz ? '<p class="tsz n" dir="ltr">' + esc(p.sz) + '</p>' : '') +
    '</div>';
  }).join('');
}
export function repaintStrip() {
  var s = $('ch-strip');
  if (s) s.innerHTML = stripHtml();
  var c = $('ch-pcount');
  if (c) c.textContent = num(AD.pages.length);
}
function chapterFormHtml() {
  var t = T(), isNew = AD.cid === 'new';
  return '<div class="adm">' +
    '<a class="back" href="' + L('/admin/title/' + encodeURIComponent(AD.id)) + '">' +
      '<svg class="ico flip" aria-hidden="true"><use href="#i-chev"/></svg>' + esc(t.back) + '</a>' +
    '<div class="lbl" style="margin-top:10px"><b>' + esc(isNew ? t.chNew : t.chEdit) + '</b>' +
      (isNew ? '' : '<span class="chip" style="pointer-events:none">' + esc(AD.num) + '</span>') + '</div>' +
    '<div class="frame admpane">' +
      '<div class="frow2">' +
        '<div class="field"><label for="ch-num">' + esc(t.chNumF) + '</label>' +
          '<div class="num">' +
            '<button type="button" data-num="-1" aria-label="' + esc(t.numDown) + '">&minus;</button>' +
            '<input id="ch-num" type="text" inputmode="numeric" pattern="[0-9]*" autocomplete="off" value="' + esc(AD.num) + '">' +
            '<button type="button" data-num="1" aria-label="' + esc(t.numUp) + '">+</button>' +
          '</div></div>' +
        '<div class="field"><label for="ch-name">' + esc(t.chNameF) + '</label>' +
          '<input id="ch-name" type="text" value="' + esc(AD.name) + '" maxlength="120"></div>' +
      '</div>' +
      '<div class="field"><label>' + esc(t.chPagesF) + ' <em class="n" id="ch-pcount">' +
        esc(num(AD.pages.length)) + '</em></label>' +
        (ghHas()
          ? '<input type="file" id="ch-files" accept="image/*,.zip,.cbz" multiple hidden>' +
            '<label class="btn ghost sm" for="ch-files">' + esc(t.chAdd) + '</label>' +
            '<p class="upmsg dim">' + esc(t.upDelay) + ' ' + esc(t.upZipHint) + '</p>' +
            '<p class="upmsg" id="ch-zipmsg"></p>'
          : '<div class="upnote">' + esc(t.upNeedToken) + ' ' +
            '<a href="' + L('/admin/settings') + '">' + esc(t.setTitle) + '</a></div>') +
      '</div>' +
      '<div class="field"><label for="ch-link">' + esc(t.chLinkLbl) + '</label>' +
        '<div class="uplink-r">' +
          '<input id="ch-link" type="url" dir="ltr" inputmode="url" autocomplete="off" spellcheck="false"' +
            ' placeholder="' + esc(t.upLinkPh) + '">' +
          '<button class="btn ghost sm" type="button" data-chlink="1">' + esc(t.chLinkAdd) + '</button>' +
        '</div>' +
        '<p class="upmsg" id="ch-link-msg"></p>' +
      '</div>' +
      '<div class="strip" id="ch-strip">' + stripHtml() + '</div>' +
      '<p class="msg" id="ch-msg"></p>' +
      '<button class="btn solid admwide" type="button" id="ch-save">' + esc(t.chSave) + '</button>' +
    '</div></div>';
}
function viewAdminChapter(id, cid) {
  var box = $('view-admin');
  if (!AD || AD.mode !== 'chapter' || AD.id !== id || AD.cid !== cid) {
    box.innerHTML = '<p class="loadline" style="margin-top:16px">' + esc(T().loading) + '</p>';
    getChapters(id).then(function (chs) {
      if (document.body.getAttribute('data-view') !== 'admin') return;
      var found = cid === 'new' ? null : findChapter(chs, cid);
      if (cid !== 'new' && !found) {
        box.innerHTML = '<div class="frame state" style="margin-top:16px"><span class="kick">404</span><b>' +
          esc(T().chMissing) + '</b><p>' + esc(T().chMissingLine) + '</p><a class="btn ghost" href="' +
          L('/admin/title/' + encodeURIComponent(id)) + '">' + esc(T().chSec) + '</a></div>';
        return;
      }
      var next = 1;
      chs.forEach(function (c) { if (c.v >= next) next = Math.floor(c.v) + 1; });
      setAD({
        mode: 'chapter', id: id, cid: cid,
        num: found ? found.num : String(next),
        name: found ? (found.name || '') : '',
        at: found ? found.at : '',
        pages: found ? found.pages.map(function (u, i) {
          return { key: 'p' + (setUPKEY(UPKEY + 1)), name: 'p' + (i + 1), url: u, pct: 100, err: '' };
        }) : []
      });
      box.innerHTML = chapterFormHtml();
    }).catch(function () {
      box.innerHTML = '<div class="frame state" style="margin-top:16px"><span class="kick">OFFLINE</span><b>' +
        esc(T().errTitle) + '</b><p>' + esc(T().errLine) + '</p></div>';
    });
    return;
  }
  box.innerHTML = chapterFormHtml();
}
export function viewAdmin() {
  var box = $('view-admin');
  if (!box) return;
  if (!canPanel()) { box.innerHTML = adminGateHtml(); return; }
  var r = parseRoute();
  if (!isAdmin() && (r.aview === 'users' || r.aview === 'settings' || r.aview === 'reports')) {
    /* a publisher edits titles and chapters; roles and the upload token stay with مسئول */
    box.innerHTML = '<a class="back" href="' + L('/admin') + '">' +
      '<svg class="ico flip" aria-hidden="true"><use href="#i-chev"/></svg>' + esc(T().adminTitle) + '</a>' +
      '<div class="frame state" style="margin-top:12px"><span class="kick">ROLE</span><b>' +
      esc(T().rolePanelOnly) + '</b></div>';
    return;
  }
  if (r.aview === 'users') return viewAdminUsers();
  if (r.aview === 'reports') return viewAdminReports();
  if (r.aview === 'settings') return viewAdminSettings();
  if (r.aview === 'title') return viewAdminTitle(r.id);
  if (r.aview === 'chapter') return viewAdminChapter(r.id, r.cid);
  box.innerHTML = adminDash();
  if (isAdmin()) loadReports().then(paintReportsLink);
}

/* ---------- uploads on the title form ---------- */
export function adUpload(slot, file) {
  var t = T();
  var dir = 'titles/' + (AD.id || '_new');
  var bar = $('upb-' + slot), msg = $('upm-' + slot);
  if (bar) { bar.hidden = false; bar.firstChild.style.width = '0%'; }
  if (msg) { msg.className = 'upmsg'; msg.textContent = t.upWorking + ' ' + pctText(0); }
  var shrunk = null;
  uploadFile(file, dir, function (p) {
    if (bar) bar.firstChild.style.width = p + '%';
    if (msg) msg.textContent = t.upWorking + ' ' + pctText(p);
  }, function (info) { shrunk = info; }).then(function (url) {
    AD[slot] = url;
    if (bar) { bar.hidden = true; bar.firstChild.style.width = '0%'; }
    if (msg) {
      msg.className = 'upmsg ok';
      msg.textContent = t.upDone + ' · ' + (shrunk && shrunk.webp
        ? fileSize(shrunk.before) + ' \u2192 ' + fileSize(shrunk.after) + ' WEBP'
        : fileSize(shrunk ? shrunk.after : file.size));
    }
    paintPrev(slot);
  }).catch(function (e) {
    if (bar) bar.hidden = true;
    if (msg) { msg.className = 'upmsg bad'; msg.textContent = String((e && e.message) || e); }
  });
}
function adminSettingsHtml() {
  var t = T(), has = ghHas();
  var steps = [t.setStep1, t.setStep2, t.setStep3, t.setStep4].map(function (s) {
    return '<li>' + esc(s) + '</li>';
  }).join('');
  return '<div class="adm">' +
    '<a class="back" href="' + L('/admin') + '"><svg class="ico flip" aria-hidden="true"><use href="#i-chev"/></svg>' +
      esc(t.adminTitle) + '</a>' +
    '<div class="lbl" style="margin-top:10px"><b>' + esc(t.setTitle) + '</b></div>' +
    '<div class="frame admpane">' +
      '<p class="ghlead">' + esc(t.setLead) + '</p>' +
      '<div class="ghrow"><span class="kick">' + esc(t.setRepo) + '</span>' +
        '<b dir="ltr">' + esc(GH.owner + '/' + GH.repo) + '</b></div>' +
      '<div class="ghrow"><span class="kick">' + esc(t.setDir) + '</span>' +
        '<b dir="ltr">' + esc(GH.dir) + '</b></div>' +
      '<div class="ghrow wide"><span class="kick">' + esc(t.setHost) + '</span>' +
        '<b dir="ltr">' + esc(GH.raw.replace(/^https:\/\//, '')) + '</b></div>' +
      '<div class="ghrow"><span class="kick">' + esc(t.upStatusLbl) + '</span>' +
        '<b class="' + (has ? 'okline' : 'badline') + '">' + esc(has ? t.setTokSaved : t.setTokNone) + '</b></div>' +
      '<div class="field" style="margin-top:16px"><label for="gh-tok">' + esc(t.setTokLbl) + '</label>' +
        '<input id="gh-tok" type="password" dir="ltr" autocomplete="new-password" spellcheck="false"' +
          ' placeholder="' + esc(has ? t.setTokChange : t.setTokPh) + '"></div>' +
      '<div class="upctl">' +
        '<button class="btn solid sm" type="button" id="gh-save">' + esc(t.setSave) + '</button>' +
        '<button class="btn ghost sm" type="button" id="gh-test">' + esc(t.setTest) + '</button>' +
        '<button class="btn ghost sm danger" type="button" id="gh-clear"' + (has ? '' : ' hidden') + '>' +
          esc(t.setClear) + '</button>' +
      '</div>' +
      '<p class="msg" id="gh-msg"></p>' +
      '<div class="lbl" style="margin-top:24px"><b>' + esc(t.setSteps) + '</b></div>' +
      '<ol class="ghsteps">' + steps + '</ol>' +
      '<p class="ghwarn">' + esc(t.setWarn) + '</p>' +
      '<p class="ghdim">' + esc(t.setHostNote) + '</p>' +
    '</div></div>';
}
function loadUsers() {
  if (ADU.loading) return Promise.resolve(ADU.list);
  ADU.busy = true; ADU.loading = true; ADU.fail = false; ADU.err = '';
  return token().then(function (tk) {
    if (!tk) throw new Error('NO_AUTH');
    return fetch(fsDocs('users') + '?pageSize=300&key=' + encodeURIComponent(FIREBASE.apiKey),
      { headers: { Authorization: 'Bearer ' + tk } });
  }).then(function (r) {
    if (!r.ok) return r.text().then(function (b) { throw new Error(fsErr(r.status, b)); });
    return r.json();
  }).then(function (j) {
    ADU.list = (j.documents || []).map(function (d) {
      var u = mapUser(d);
      u.id = String(d.name || '').split('/').pop();
      return u;
    });
    ADU.busy = false; ADU.loading = false;
    return ADU.list;
  }).catch(function (e) {
    ADU.busy = false; ADU.loading = false; ADU.fail = true; ADU.err = String((e && e.message) || e);
    return ADU.list;
  });
}
function auList() {
  var q = normAr(ADU.q || '').trim();
  var out = ADU.list.filter(function (u) {
    if (!q) return true;
    return normAr([u.name, u.handle].join(' ')).indexOf(q) > -1;
  });
  out.sort(function (a, b) {
    if (ADU.sort === 'name') return String(a.name || a.email || '').localeCompare(String(b.name || b.email || ''));
    if (ADU.sort === 'followers') return (b.followersCount || 0) - (a.followersCount || 0);
    return String(b.createdAt || '').localeCompare(String(a.createdAt || ''));
  });
  return out;
}
function auRowsHtml() {
  var t = T(), list = auList();
  if (ADU.busy) {
    return '<div class="skelgrid">' + [0, 1, 2, 3].map(function () {
      return '<div class="urow skel"><i></i></div>';
    }).join('') + '</div>';
  }
  if (ADU.fail) {
    return '<div class="frame state" style="margin-top:12px"><span class="kick">ERR</span><b>' + esc(t.auFail) +
      '</b><p dir="ltr">' + esc(ADU.err) + '</p></div>';
  }
  if (!list.length) {
    return '<div class="frame state" style="margin-top:12px"><span class="kick">EMPTY</span><b>' + esc(t.auEmpty) +
      '</b><p>' + esc(t.auEmptyLine) + '</p></div>';
  }
  return '<div class="urows">' + list.map(function (u) {
    var nm = u.name || t.member;
    var ini = String(nm).trim().charAt(0).toUpperCase() || '?';
    var since = u.createdAt ? String(u.createdAt).slice(0, 10) : '';
    return '<div class="urow" data-mrow="' + esc(u.id) + '">' +
      '<a class="ur-l" href="' + U(u.handle || u.id) + '">' +
        '<span class="av' + (u.photoUrl ? ' has' : '') + '">' +
          (u.photoUrl ? '<img src="' + esc(u.photoUrl) + '" alt="">' : esc(ini)) + '</span>' +
        '<span class="au-tx"><b>' + esc(nm) + roleChip(u) + (u.banned ? '<span class="rl rl-ban">' + esc(t.bannedChip) + '</span>' : '') + '</b>' +
          '<small dir="ltr">' + (u.handle ? '@' + esc(u.handle) : esc(t.member)) + '</small>' +
          '<small class="au-m au-mailrow">' + mailCell(u) + '</small>' +
          '<small class="au-m">' +
            '<span class="n" dir="ltr">' + esc(num(u.followersCount || 0)) + '</span> ' + esc(t.followers) +
            ' · <span class="n" dir="ltr">' + esc(num(u.followingCount || 0)) + '</span> ' + esc(t.followingCount) +
            (since ? ' · ' + esc(t.memberSince) + ' <span class="n" dir="ltr">' + esc(since) + '</span>' : '') +
          '</small>' +
          '<small class="au-m au-bd">' + esc(t.birth) + ': <span class="au-bday n" dir="ltr">' +
            (u.birthDate ? esc(u.birthDate) + ' · ' + esc(String(birthAge(u.birthDate))) + ' ' + esc(t.birthYears) : esc(t.birthHidden)) +
            '</span>' +
            (!u.birthDate ? ' <button class="btn ghost sm" type="button" data-birth-show="' + esc(u.id) + '">' + esc(t.birthShowAdmin) + '</button>' : '') +
          '</small>' +
          '<small class="au-m au-hq">' + esc(t.handle) + ': <span class="n" dir="ltr">' +
            (quotaOf(u).unlimited ? '∞' : esc(String(quotaOf(u).left)) + '/' + esc(String(quotaOf(u).limit))) + '</span>' +
            (isAdmin() && u.id !== ME.uid
              ? ' <button class="btn ghost sm" type="button" data-hreset="' + esc(u.id) + '">' + esc(t.hqReset) + '</button>' : '') +
          '</small></span>' +
      '</a>' +
      (isAdmin() && u.id !== ME.uid
        ? '<button class="btn ghost sm rl-btn" type="button" data-urole-open="' + esc(u.id) + '" aria-expanded="' +
          (ADU.open === u.id ? 'true' : 'false') + '">' + esc(t.manage) + '</button>'
        : '') +
      '</div>' +
      (ADU.open === u.id && isAdmin()
        ? '<div class="rl-pick">' + ROLES.filter(function (r) { return r !== 'admin'; }).map(function (r) {
            var on = effRole(u) === r;
            return '<button class="rl-b' + (on ? ' on' : '') + '" type="button" data-urole="' + esc(u.id) + ':' + r +
              '" aria-pressed="' + (on ? 'true' : 'false') + '"><b>' + esc(roleName(r)) + '</b>' +
              '<small>' + esc(roleWhat(r)) + '</small></button>';
          }).join('') + '</div>' +
          '<div class="au-acts">' +
            '<button class="btn ghost sm" type="button" data-ban="' + esc(u.id) + '">' +
              esc(u.banned ? t.unban : t.ban) + '</button>' +
            '<button class="btn ghost sm danger" type="button" data-purge="' + esc(u.id) + '">' + esc(t.purge) + '</button>' +
          '</div>'
        : '');
  }).join('') + '</div>';
}
export function renderAdminUsers() {
  var box = $('au-rows');
  if (box) box.innerHTML = auRowsHtml();
  var n = $('au-n');
  if (n) n.textContent = String(auList().length);
}
export function viewAdminUsers() {
  var box = $('view-admin'), t = T();
  if (!box) return;
  var seg = [['joined', t.auSortJoined], ['name', t.auSortName], ['followers', t.auSortFollowers]].map(function (o) {
    var on = ADU.sort === o[0];
    return '<button class="seg-b' + (on ? ' on' : '') + '" type="button" data-aus="' + o[0] +
      '" aria-pressed="' + (on ? 'true' : 'false') + '">' + esc(o[1]) + '</button>';
  }).join('');
  box.innerHTML = '<a class="back" href="' + L('/admin') + '">' +
      '<svg class="ico flip" aria-hidden="true"><use href="#i-chev"/></svg>' + esc(t.adminTitle) + '</a>' +
    '<div class="lbl" style="margin-top:16px"><b>' + esc(t.adminUsers) + '</b>' +
      '<span class="chip" style="pointer-events:none" id="au-n">' + esc(num(ADU.list.length)) + '</span></div>' +
    '<div class="srchbar" style="margin-top:12px">' +
      '<svg class="ico" aria-hidden="true"><use href="#i-search"/></svg>' +
      '<input id="au-q" type="text" value="' + esc(ADU.q) + '" placeholder="' +
        esc(t.auSearch) + '" aria-label="' + esc(t.auSearch) + '" autocomplete="off"></div>' +
    '<div class="seg" style="margin-top:10px">' + seg + '</div>' +
    ((isAdmin() || isOwner())
      ? '<div class="frame state sm mailmove"><b>' + esc(t.mailMigrate) + '</b><p>' + esc(t.mailMigrateNote) + '</p>' +
        '<button class="btn ghost sm" type="button" data-mail-migrate="1">' + esc(t.mailMigrate) + '</button></div>'
      : '') +
    (ADU.msg ? '<p class="msg' + (ADU.msgBad ? ' bad' : '') + '" id="au-msg">' + esc(ADU.msg) + '</p>' : '') +
    migRepHtml() +
    '<div id="au-rows" style="margin-top:12px">' + auRowsHtml() + '</div>';
  probePrivate();
  if (!ADU.list.length && !ADU.loading && !ADU.fail) {
    loadUsers().then(function () { if (parseRoute().aview === 'users') renderAdminUsers(); });
  }
}

export function viewAdminSettings() {
  var box = $('view-admin');
  if (box) box.innerHTML = adminSettingsHtml();
}
