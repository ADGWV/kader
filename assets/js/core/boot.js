/* KADER / core/boot.js
   the boot chain and the shell/script handshake

   Split out of the single assets/js/app-37.js in build 38. The code is the
   same code: the split added the import and export lines, the setters at the end,
   and turned a write from another module into a setter call. */
import { clearSession, loadSession } from '../data/auth.js';
import { loadDoc } from '../data/firestore.js';
import { load } from '../data/library.js';
import { pruneStale, recountMine } from '../data/moderation.js';
import { loadNotifs } from '../data/notifications.js';
import { applyReaderSet, loadReaderSet } from '../data/reader.js';
import { esc } from '../ui/dom.js';
import { bind } from '../ui/events.js';
import { updateAuthUI } from '../views/account.js';
import { render } from '../views/home.js';
import { migratePhoto } from '../views/settings.js';
import { BASE } from './config.js';
import { T, name } from './i18n.js';
import { pathRoute, route } from './router.js';
import { AUTO, BOOTERR, BUILD, DOC, ENTRY_BUILD, ME, SHELL_NEEDS, STATIC_DOC, applyTheme, isArr, lsGet, lsJSON, lsSet, setBOOTERR, setDOC, setSTATIC_DOC, state } from './state.js';


/* ---------- boot ---------- */
/* A generated title page carries its own copy of the shell. If that copy came
   from an older build, this script would wire itself into markup that no longer
   matches. Send the visitor to the live app instead of a half-working page. */
function staleShell() {
  var pr = pathRoute();
  if (pr && !document.getElementById('view-explore')) {
    try { location.replace(BASE + '#/' + pr.lang + '/title/' + encodeURIComponent(pr.id)); return true; } catch (e) {}
  }
  return false;
}
function shellMismatch() {
  var m = document.querySelector('meta[name="kader-build"]');
  var v = m ? String(m.getAttribute('content') || '') : '';
  /* the entry is fetched by a per-build URL, so ENTRY_BUILD is always the newest
     number on the page; the modules are stable URLs and may come from cache */
  if (v && ENTRY_BUILD && v !== ENTRY_BUILD) return 'shell ' + v + ' / entry ' + ENTRY_BUILD;
  if (ENTRY_BUILD && BUILD !== ENTRY_BUILD) return 'cached module ' + BUILD + ' / entry ' + ENTRY_BUILD;
  if (v && v !== BUILD) return 'shell ' + v + ' / script ' + BUILD;
  for (var i = 0; i < SHELL_NEEDS.length; i++) {
    if (!document.getElementById(SHELL_NEEDS[i])) return 'shell missing #' + SHELL_NEEDS[i];
  }
  return '';
}
function selfHeal(why) {
  var last = 0;
  try { last = parseInt(sessionStorage.getItem('kader.heal') || '0', 10) || 0; } catch (e) {}
  /* one attempt a minute: a reload loop would be worse than the stale page */
  if (last && Date.now() - last < 60000) return false;
  try { sessionStorage.setItem('kader.heal', String(Date.now())); } catch (e) {}
  try {
    var u = location.href.split('#')[0];
    u += (u.indexOf('?') > -1 ? '&' : '?') + 'b=' + encodeURIComponent(BUILD) + location.hash;
    location.replace(u);
    return true;
  } catch (e) { return false; }
}
export function step(name, fn) {
  try { fn(); return true; }
  catch (e) {
    if (!BOOTERR) setBOOTERR({ at: name, msg: String((e && e.message) || e) });
    return false;
  }
}
/* the page never stays on skeletons: whatever broke, it says so here */
export function showBootError() {
  var t = {};
  try { t = T() || {}; } catch (e) {}
  var box = document.getElementById('empty') || document.getElementById('main');
  if (!box) return;
  box.innerHTML = '<div class="frame state"><span class="kick">BOOT</span><b>' +
    esc(t.errTitle || 'تعذّر تحميل الصفحة') + '</b><p>' + esc(t.errLine || '') + '</p>' +
    (BOOTERR ? '<p class="sync-err" dir="ltr">' + esc(BOOTERR.at + ': ' + BOOTERR.msg) + '</p>' : '') +
    '<button class="btn ghost" type="button" data-retry="1">' + esc(t.retry || 'إعادة المحاولة') + '</button></div>';
  box.removeAttribute('hidden');
}
export function boot() {
  if (staleShell()) return;
  var why = shellMismatch();
  if (why && selfHeal(why)) return;
  setSTATIC_DOC(!!pathRoute());
  step('storage', function () {
    var th = lsGet('kader.theme', '');
    if (th === 'light' || th === 'dark') state.theme = th;
    state.lang = lsGet('kader.lang', 'ar') === 'en' ? 'en' : 'ar';
    state.list = lsJSON('kader.list', [], isArr);
  });
  step('session', function () { loadSession(); loadReaderSet(); AUTO.speed = parseInt(lsGet('kader.rdspeed', '45'), 10) || 45; });
  step('theme', function () { applyTheme(); applyReaderSet(); });
  step('bind', function () { bind(); });
  step('auth', function () { updateAuthUI(); });
  step('render', function () { render(); });   /* the chrome first, then the data */
  step('route', function () { route(); });     /* and whatever URL this page opened on */
  step('load', function () { load(); });
  if (BOOTERR) showBootError();
  if (ME.refresh) {
    step('doc', function () {
      loadDoc().then(function (d) {
        if (!d) return;
        setDOC(d);
        ME.name = DOC.name || ME.name;
        state.list = isArr(DOC.lists) ? DOC.lists.slice() : [];
        lsSet('kader.list', JSON.stringify(state.list));
        updateAuthUI(); render(); route(); pruneStale(); migratePhoto();
        recountMine();
        loadNotifs();
      }).catch(function () { clearSession(); updateAuthUI(); });
    });
  }
}
