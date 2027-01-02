/* KADER / ui/events.js
   the global binder: one place that listens for clicks, input and keys

   Split out of the single assets/js/app-37.js in build 38. The code is the
   same code: the split added the import and export lines, the setters at the end,
   and turned a write from another module into a setter call. */
import { T, name } from '../core/i18n.js';
import { L, canon, go, openReader, renderActive, route } from '../core/router.js';
import { AD, ADU, ADX, AUTH, AUTO, CMT, DOC, FOLLOWING, ME, RD, RDS, applyTheme, setDOC, sqT, state } from '../core/state.js';
import { doGoogle, doSignOut, submitAuth, submitReset } from '../data/auth.js';
import { syncDoc } from '../data/firestore.js';
import { followUser } from '../data/follow.js';
import { ghClearTok, ghSaveTok, ghTestTok } from '../data/github.js';
import { load } from '../data/library.js';
import { confirmPurge, setBanned } from '../data/moderation.js';
import { bmClear, bmGo, bmSet, rdTurn, setRdMode } from '../data/reader.js';
import { deleteReport, openCommentReport, openReport, resolveReport } from '../data/reports.js';
import { setRole } from '../data/roles.js';
import { updateAuthUI, viewAccount } from '../views/account.js';
import { adDeleteChapter, adDeleteTitle, adSaveChapter, adSaveTitle, addPageLink, addPicked, applyImageLink, dropPage, movePage } from '../views/admin-upload.js';
import { adUpload, paintPrev, recountTitleLikes, renderAdminUsers, viewAdminUsers } from '../views/admin.js';
import { clearFilters, exPanelHtml, exStripHtml, setExplore } from '../views/explore.js';
import { render, renderGenres, renderHero, renderLibrary } from '../views/home.js';
import { bindProfile } from '../views/profile.js';
import { autoSpeed, autoStart, autoStop, closeRdSheet, openRdSheet, rdScroll, setChrome } from '../views/reader.js';
import { goSearch, onSearchInput } from '../views/search.js';
import { bindSettings, viewSettings } from '../views/settings.js';
import { closeChSheet, deleteComment, openChSheet, postComment, postReply, renderComments, saveCommentEdit, toggleCommentLike, toggleTitleLike } from '../views/title.js';
import { bindDd, bindModal, bindNative, bindStepper, confirmBox, renderNav } from './components.js';
import { $, copyLink, esc, toast } from './dom.js';
import { bindPtr } from './pull-refresh.js';


/* ---------- events ---------- */
export function bind() {
  $('theme-btn').addEventListener('click', function () {
    state.theme = state.theme === 'dark' ? 'light' : 'dark';
    applyTheme();
    /* the settings page shows the same choice, so keep it in step */
    if (document.body.getAttribute('data-view') === 'settings') viewSettings();
  });
  /* the header keeps the theme toggle; language lives on the settings page */
  bindSettings();
  bindProfile();
  var sbtn = $('search-btn');
  if (sbtn) sbtn.addEventListener('click', function () { location.hash = '#/' + state.lang + '/search'; });
  $('user-btn').addEventListener('click', function () { go(L('/account')); });
  document.addEventListener('click', function (e) {
    var el = e.target.closest ? e.target.closest('#auth-go,#auth-google,#auth-reset,#auth-out,[data-auth-tab]') : null;
    if (!el) return;
    e.preventDefault();
    if (el.id === 'auth-go') { submitAuth(); return; }
    if (el.id === 'auth-google') { doGoogle(); return; }
    if (el.id === 'auth-reset') { submitReset(); return; }
    if (el.id === 'auth-out') {
      var out = function () {
        doSignOut(); AUTH.msg = ''; updateAuthUI(); render(); route(); toast(T().signOut);
      };
      if (ADX.dirty) {
        confirmBox({ title: T().unsavedQ, body: T().unsavedLine, ok: T().yesSignOut, danger: true, done: out });
        return;
      }
      out();
      return;
    }
    if (el.hasAttribute('data-auth-tab')) {
      AUTH.mode = el.getAttribute('data-auth-tab'); AUTH.msg = ''; AUTH.ok = false; viewAccount();
      var f = $('f-email'); if (f) f.focus();
    }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter') return;
    var id = e.target && e.target.id;
    if (id === 'f-email' || id === 'f-pass' || id === 'f-name') { e.preventDefault(); submitAuth(); }
  });
  document.addEventListener('click', function (e) {
    var bell = e.target && e.target.closest ? e.target.closest('#bell-btn') : null;
    if (bell) { e.preventDefault(); location.hash = '#/' + state.lang + '/notifications'; return; }
    var ban = e.target && e.target.closest ? e.target.closest('[data-ban]') : null;
    if (ban) {
      e.preventDefault();
      var bid = ban.getAttribute('data-ban'), on = true;
      for (var i = 0; i < ADU.list.length; i++) if (ADU.list[i].id === bid) on = !ADU.list[i].banned;
      setBanned(bid, on);
      return;
    }
    var purge = e.target && e.target.closest ? e.target.closest('[data-purge]') : null;
    if (purge) { e.preventDefault(); confirmPurge(purge.getAttribute('data-purge')); return; }
    var rq = e.target && e.target.closest ? e.target.closest('[data-creply]') : null;
    if (rq) {
      e.preventDefault();
      var rid = rq.getAttribute('data-creply'), rc = null;
      for (var qi = 0; qi < CMT.list.length; qi++) if (CMT.list[qi].id === rid) rc = CMT.list[qi];
      if (rc) {
        /* one level only: a reply to a reply stays in the same thread, and the
           notice still goes to the person being answered */
        var rootId = rc.replyTo || rc.id;
        CMT.reply = { onId: rc.id, rootId: rootId, uid: rc.uid || '', name: rc.name || '', isReply: !!rc.replyTo };
        if (rootId !== rc.id) CMT.open[rootId] = true;
        renderComments();
        var rbox = document.getElementById('cr-text');
        if (rbox) { try { rbox.focus({ preventScroll: true }); } catch (err) { rbox.focus(); } }
      }
      return;
    }
    var th = e.target && e.target.closest ? e.target.closest('[data-cthread]') : null;
    if (th) {
      e.preventDefault();
      var tid = th.getAttribute('data-cthread');
      var btnTop = th.getBoundingClientRect().top + window.pageYOffset;
      CMT.open[tid] = !CMT.open[tid];
      renderComments();
      var again = document.querySelector('[data-cthread="' + tid + '"]');
      if (again) {
        var afterTop = again.getBoundingClientRect().top + window.pageYOffset;
        if (Math.abs(afterTop - btnTop) > 1) window.scrollBy(0, afterTop - btnTop);
      }
      return;
    }
    var rqs = e.target && e.target.closest ? e.target.closest('[data-crq-send]') : null;
    if (rqs) { e.preventDefault(); postReply(); return; }
    var rqc = e.target && e.target.closest ? e.target.closest('[data-crq-cancel]') : null;
    if (rqc) { e.preventDefault(); CMT.reply = null; renderComments(); return; }
    var ced = e.target && e.target.closest ? e.target.closest('[data-cedit]') : null;
    if (ced) { e.preventDefault(); CMT.editing = ced.getAttribute('data-cedit'); renderComments(); return; }
    var ces = e.target && e.target.closest ? e.target.closest('[data-cesave]') : null;
    if (ces) { e.preventDefault(); saveCommentEdit(ces.getAttribute('data-cesave')); return; }
    var cec = e.target && e.target.closest ? e.target.closest('[data-cecancel]') : null;
    if (cec) { e.preventDefault(); CMT.editing = ''; renderComments(); return; }
    var crp = e.target && e.target.closest ? e.target.closest('[data-crep]') : null;
    if (crp) { e.preventDefault(); openCommentReport(crp.getAttribute('data-crep')); return; }
    var rres = e.target && e.target.closest ? e.target.closest('[data-repres]') : null;
    if (rres) { e.preventDefault(); resolveReport(rres.getAttribute('data-repres')); return; }
    var rdel = e.target && e.target.closest ? e.target.closest('[data-repdel]') : null;
    if (rdel) { e.preventDefault(); deleteReport(rdel.getAttribute('data-repdel')); return; }
    var ro = e.target && e.target.closest ? e.target.closest('[data-urole]') : null;
    if (ro) {
      e.preventDefault();
      var pair = String(ro.getAttribute('data-urole') || '').split(':');
      setRole(pair[0], pair[1]);
      return;
    }
    var open = e.target && e.target.closest ? e.target.closest('[data-urole-open]') : null;
    if (open) {
      e.preventDefault();
      var id = open.getAttribute('data-urole-open');
      ADU.open = ADU.open === id ? '' : id;
      renderAdminUsers();
      return;
    }
    var au = e.target && e.target.closest ? e.target.closest('[data-aus]') : null;
    if (au) {
      e.preventDefault();
      ADU.sort = au.getAttribute('data-aus') || 'joined';
      viewAdminUsers();
      return;
    }
    var el = e.target;
    while (el && el !== document && !(el.getAttribute && el.getAttribute('data-follow'))) el = el.parentNode;
    if (!el || el === document || !el.getAttribute) return;
    var uid = el.getAttribute('data-follow');
    if (!uid) return;
    e.preventDefault();
    followUser(uid, !FOLLOWING[uid]);
  });
  document.addEventListener('input', function (e) {
    if (e.target && e.target.id === 'au-q') { ADU.q = e.target.value; renderAdminUsers(); return; }
    if (e.target && e.target.id === 'cr-text') {
      var cn = document.getElementById('cr-count');
      if (cn) cn.textContent = e.target.value.length + ' / 500';
      return;
    }
    if (!e.target || e.target.id !== 'cmt-text') return;
    CMT.draft = e.target.value;
    var n = document.getElementById('cmt-count');
    if (n) n.textContent = e.target.value.length + ' / 500';
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && e.target && e.target.id === 'cmt-text') { e.preventDefault(); postComment(); }
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && e.target && e.target.id === 'cr-text') { e.preventDefault(); postReply(); }
    if (e.key !== 'Escape') return;
    if ($('chsheet').getAttribute('data-open') === '1') closeChSheet();
  });
  window.addEventListener('hashchange', route);
  window.addEventListener('scroll', rdScroll, { passive: true });
  window.addEventListener('resize', rdScroll);
  $('rd-pages').addEventListener('click', function (e) {
    if (!RD) return;
    /* one page at a time: the outer thirds turn the page the way the reader
       reads, and the middle keeps the bar toggle it has always had */
    if (RDS.mode === 'page' && e.target && e.target.tagName === 'IMG') {
      var w = document.documentElement.clientWidth, x = e.clientX;
      var third = w / 3;
      if (x < third) { rdTurn(RDS.dir === 'rtl' ? 1 : -1); return; }
      if (x > w - third) { rdTurn(RDS.dir === 'rtl' ? -1 : 1); return; }
    }
    setChrome(!RD.chrome);
  });
  $('rd-pages').addEventListener('scroll', rdScroll, { passive: true });
  $('rd-pages').addEventListener('load', function (e) {
    var img = e.target;
    if (img && img.tagName === 'IMG' && img.dataset.failed) {   /* a retry that worked */
      img.dataset.failed = '';
      var card = img.nextElementSibling;
      if (card && card.className === 'rdfail') card.parentNode.removeChild(card);
    }
    rdScroll();
  }, true);
  /* added (build 30): a page that did not load says so in the site's own frame and
     offers one more try, instead of leaving the browser's broken-image icon */
  $('rd-pages').addEventListener('error', function (e) {
    var img = e.target;
    if (!img || img.tagName !== 'IMG' || img.dataset.failed) return;
    img.dataset.failed = '1';
    img.style.display = 'none';
    var card = document.createElement('div');
    card.className = 'rdfail';
    card.innerHTML = '<b>' + esc(T().rdFailT) + '</b><p>' + esc(T().rdFailL) + '</p>' +
      '<button class="btn solid sm" type="button">' + esc(T().rdRetry) + '</button>';
    card.querySelector('button').addEventListener('click', function () {
      if (!img.dataset.src) img.dataset.src = img.getAttribute('src') || '';
      img.dataset.failed = '';
      img.style.display = '';
      card.parentNode.removeChild(card);
      var base = String(img.dataset.src || '').split('#')[0];
      img.src = base + (base.indexOf('?') > -1 ? '&' : '?') + 'r=' + Date.now();
    });
    img.parentNode.insertBefore(card, img.nextSibling);
    rdScroll();
  }, true);
  /* added (build 30): swipe to the next chapter from the last page, and back from
     the first, so the end card is not the only way on */
  (function () {
    var sy = 0, sx = 0, st = 0;
    var box = $('rd-pages');
    box.addEventListener('touchstart', function (e) {
      if (!e.touches || !e.touches.length) return;
      sy = e.touches[0].clientY; sx = e.touches[0].clientX; st = Date.now();
    }, { passive: true });
    box.addEventListener('touchend', function (e) {
      if (!RD || !e.changedTouches || !e.changedTouches.length) return;
      if (Date.now() - st > 700) return;
      var dy = sy - e.changedTouches[0].clientY, dx = sx - e.changedTouches[0].clientX;
      var atBottom = (window.pageYOffset + window.innerHeight) >= (document.documentElement.scrollHeight - 12);
      var atTop = (window.pageYOffset || 0) <= 12;
      var i = RD.chs ? RD.chs.indexOf(RD.ch) : -1;
      var next = i > -1 && i < RD.chs.length - 1 ? RD.chs[i + 1] : null;
      var prev = i > 0 ? RD.chs[i - 1] : null;
      var goNext = function () {
        toast(T().nextCh);
        go(L('/read/' + encodeURIComponent(RD.id) + '/' + encodeURIComponent(next.num)));
      };
      var goPrev = function () {
        toast(T().prevCh);
        go(L('/read/' + encodeURIComponent(RD.id) + '/' + encodeURIComponent(prev.num)));
      };
      if (atBottom && next && dy > 70 && Math.abs(dy) > Math.abs(dx)) { goNext(); return; }
      if (atBottom && next && dx > 90 && Math.abs(dx) > Math.abs(dy)) { goNext(); return; }
      if (atTop && prev && dy < -70 && Math.abs(dy) > Math.abs(dx)) { goPrev(); }
    }, { passive: true });
  })();
  $('rd-chbtn').addEventListener('click', openChSheet);
  $('rd-set').addEventListener('click', openRdSheet);
  $('rdsheet-close').addEventListener('click', closeRdSheet);
  $('rdsheet').addEventListener('click', function (e) { if (e.target === $('rdsheet')) closeRdSheet(); });
  $('rdsheet-body').addEventListener('click', function (e) {
    var el = e.target.closest ? e.target.closest('[data-rdm],[data-rdauto],[data-rdspd],[data-bmset],[data-bmgo],[data-bmclear]') : null;
    if (!el) return;
    e.preventDefault();
    if (el.hasAttribute('data-rdm')) { setRdMode(el.getAttribute('data-rdm')); return; }
    if (el.hasAttribute('data-rdauto')) { if (el.getAttribute('data-rdauto') === 'on') autoStart(); else autoStop(); return; }
    if (el.hasAttribute('data-rdspd')) { autoSpeed(parseInt(el.getAttribute('data-rdspd'), 10) || 0); return; }
    if (el.hasAttribute('data-bmset')) { bmSet(); return; }
    if (el.hasAttribute('data-bmgo')) { bmGo(); return; }
    if (el.hasAttribute('data-bmclear')) { bmClear(); return; }
  });
  /* any touch, wheel or key stops the auto-scroll where it is */
  ['touchstart', 'pointerdown', 'wheel'].forEach(function (ev) {
    document.addEventListener(ev, function () { if (AUTO.on) autoStop(); }, { passive: true });
  });
  $('rd-copy').addEventListener('click', function () {
    if (RD && RD.ch) copyLink('/read/' + encodeURIComponent(RD.id) + '/' + encodeURIComponent(RD.ch.num));
  });
  bindDd();
  bindPtr();
  bindAdmin();
  bindNative();
  bindModal();
  bindStepper();
  $('chsheet-close').addEventListener('click', closeChSheet);
  $('chsheet').addEventListener('click', function (e) { if (e.target === $('chsheet')) closeChSheet(); });

  /* one search path for the header box and the search page */
  $('q-desk').addEventListener('input', function (e) { onSearchInput(e.target.value, 'desk'); });
  $('q-desk').addEventListener('keydown', function (e) {
    if (e.key === 'Enter') { clearTimeout(sqT); goSearch(e.target.value, 'desk'); }
  });
  document.addEventListener('input', function (e) {
    if (e.target && e.target.id === 'q-page') onSearchInput(e.target.value, 'page');
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && e.target && e.target.id === 'q-page') { clearTimeout(sqT); goSearch(e.target.value, 'page'); }
  });
  document.addEventListener('change', function (e) {
    var id = e.target && e.target.id;
    if (id === 'ex-status') setExplore('status', e.target.value);
    else if (id === 'ex-sort') setExplore('sort', e.target.value || 'update');
  });
  document.addEventListener('click', function (e) {
    var el = e.target.closest ? e.target.closest('#q-clear,#q-clear2,#ex-clear,#ex-clear2') : null;
    if (!el) return;
    e.preventDefault();
    if (el.id === 'ex-clear' || el.id === 'ex-clear2') { clearFilters(); return; }
    goSearch('', 'clear');
    var m = $('q-page'); if (m) { m.value = ''; m.focus(); }
  });

  document.addEventListener('click', function (e) {
    var el = e.target.closest ? e.target.closest('[data-act],[data-genre],[data-fgenre],[data-gmore],[data-stub],[data-clear],[data-retry],[data-search],[data-clike],[data-cdel],#cmt-send') : null;
    if (!el) return;
    if (el.hasAttribute('data-retry')) { e.preventDefault(); load(); return; }
    if (el.hasAttribute('data-clear')) {
      state.genre = null; renderNav(); renderGenres(); renderLibrary();
      canon({ view: 'home', genre: null, lang: state.lang }); return;
    }
    if (el.hasAttribute('data-genre')) {
      var g = el.getAttribute('data-genre');
      state.genre = state.genre === g ? null : g;
      renderNav(); renderGenres(); renderLibrary();
      canon({ view: 'home', genre: state.genre, lang: state.lang });
      var lib = document.getElementById('library');
      if (state.genre && lib && !lib.hasAttribute('hidden')) lib.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    if (el.hasAttribute('data-search')) { e.preventDefault(); location.hash = '#/' + state.lang + '/search'; return; }
    if (el.id === 'cmt-send') { e.preventDefault(); postComment(); return; }
    if (el.hasAttribute('data-clike')) { e.preventDefault(); toggleCommentLike(el.getAttribute('data-clike')); return; }
    if (el.hasAttribute('data-cdel')) { e.preventDefault(); deleteComment(el.getAttribute('data-cdel')); return; }
    if (el.hasAttribute('data-gmore')) {
      e.preventDefault();
      state.ex.more = !state.ex.more;
      var strip = $('ex-genres'), panel = $('ex-gpanel');
      if (strip) strip.innerHTML = exStripHtml();
      if (panel) { panel.hidden = !state.ex.more; panel.innerHTML = state.ex.more ? exPanelHtml() : ''; }
      return;
    }
    if (el.hasAttribute('data-fgenre')) {
      e.preventDefault();
      var fg = el.getAttribute('data-fgenre');
      setExplore('genre', fg === state.ex.genre ? '' : fg);
      return;
    }
    if (el.hasAttribute('data-stub')) {
      e.preventDefault();
      toast(el.getAttribute('data-stub') === 'lists' ? T().toastLists : T().toastAccount);
      return;
    }
    var act = el.getAttribute('data-act');
    if (act === 'like') { e.preventDefault(); toggleTitleLike(el.getAttribute('data-id')); return; }
    if (act === 'report') { e.preventDefault(); openReport(el.getAttribute('data-id')); return; }
    if (act === 'list') {
      e.preventDefault();
      var id = el.getAttribute('data-id'), at = state.list.indexOf(id);
      if (at > -1) { state.list.splice(at, 1); toast(T().toastRemoved); }
      else { state.list.push(id); toast(T().toastAdded); }
      try { localStorage.setItem('kader.list', JSON.stringify(state.list)); } catch (err) {}
      if (ME.uid) {
        setDOC(DOC || {}); DOC.lists = state.list.slice();
        syncDoc();
      }
      renderHero();
      renderActive();
      return;
    }
    if (act === 'read') { e.preventDefault(); openReader(el.getAttribute('data-id')); return; }
    if (act === 'copy') {
      e.preventDefault();
      var du = el.getAttribute('data-url');
      copyLink(du || el.getAttribute('data-path'), !!du);
      return;
    }
  });
}

/* ---------- events ---------- */
function bindAdmin() {
  var box = $('view-admin');
  if (!box) return;
  box.addEventListener('click', function (e) {
    var el = e.target.closest ? e.target.closest(
      '[data-adg],[data-updel],[data-admdel],[data-admchdel],[data-admcancel],[data-pmv],[data-pdel],' +
      '[data-uplink],[data-chlink],#ad-save,#ad-likes-fix,#ch-save,#gh-save,#gh-test,#gh-clear'
    ) : null;
    if (!el) return;
    if (el.id === 'gh-save') { ghSaveTok(); return; }
    if (el.id === 'gh-test') { ghTestTok(); return; }
    if (el.id === 'gh-clear') { ghClearTok(); return; }
    if (el.hasAttribute('data-uplink')) { applyImageLink(el.getAttribute('data-uplink')); return; }
    if (el.hasAttribute('data-chlink')) { addPageLink(); return; }
    if (el.hasAttribute('data-updel')) {
      var slot = el.getAttribute('data-updel');
      AD[slot] = '';
      paintPrev(slot);
      var m = $('upm-' + slot);
      if (m) { m.className = 'upmsg'; m.textContent = ''; }
      return;
    }
    if (el.hasAttribute('data-admdel')) {
      var id = el.getAttribute('data-admdel');
      confirmBox({
        title: T().delTitleQ, body: T().delTitleLine, ok: T().yesDelete, danger: true,
        done: function () { adDeleteTitle(id); }
      });
      return;
    }
    if (el.hasAttribute('data-admchdel')) {
      var cid = el.getAttribute('data-admchdel'), tid = AD.id;
      confirmBox({
        title: T().delChQ, body: T().delChLine, ok: T().yesDelete, danger: true,
        done: function () { adDeleteChapter(tid, cid); }
      });
      return;
    }
    if (el.hasAttribute('data-pmv')) {
      movePage(el.getAttribute('data-pmv'), parseInt(el.getAttribute('data-dir'), 10));
      return;
    }
    if (el.hasAttribute('data-pdel')) { dropPage(el.getAttribute('data-pdel')); return; }
    if (el.id === 'ad-save') { adSaveTitle(); return; }
    if (el.id === 'ad-likes-fix') { recountTitleLikes(AD && AD.id); return; }
    if (el.id === 'ch-save') { adSaveChapter(); return; }
  });
  box.addEventListener('change', function (e) {
    var id = e.target && e.target.id;
    if (id === 'upf-cover' || id === 'upf-wide') {
      var f = e.target.files && e.target.files[0];
      e.target.value = '';
      if (f) adUpload(id === 'upf-cover' ? 'cover' : 'wide', f);
      return;
    }
    if (id === 'ch-files') {
      var picked = e.target.files ? [].slice.call(e.target.files) : [];
      e.target.value = '';          /* clearing the input empties the live FileList */
      if (picked.length) addPicked(picked);
    }
  });
}