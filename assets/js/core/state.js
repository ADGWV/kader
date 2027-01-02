/* KADER / core/state.js
   the one place the mutable values live: session, account document, caches, reader set, panel state

   Split out of the single assets/js/app-37.js in build 38. The code is the
   same code: the split added the import and export lines, the setters at the end,
   and turned a write from another module into a setter call. */
import { resolveTitleKey } from '../data/slugs.js';
import { $, byId } from '../ui/dom.js';
import { FIREBASE } from './config.js';
import { T, desc, name } from './i18n.js';


/* ---------- state ---------- */
/* true when this document is one of the generated title pages, not the app root */
export var STATIC_DOC = false;
export var state = {
  lang: 'ar',
  theme: 'dark',
  titles: [],
  heroId: null,
  loaded: false,
  failed: false,
  query: '',
  ex: { genre: '', status: '', sort: '' },
  sq: '',
  genre: null,
  list: []
};
/* A shell from another build can be missing an element this script expects.
   Returning a detached stand-in keeps every lookup safe: nothing throws, and a
   missing piece simply draws nowhere. */
export var PHANTOM = null;
/* ---------- build 34: a deep link waits for the data it needs ----------
   A cold open of a shared link runs the route before the title list has arrived.
   The lookups below decided "this does not exist" from an empty list and painted
   the 404 card, and a later success then fought with it: the card stayed under a
   correct header. Two things fix it for every route that reads the list. The view
   waits for the first load before it calls a key missing, and each view carries a
   sequence number so an older answer can never overwrite a newer view. */
export var VIEW_SEQ = 0, LOAD_P = null, LOAD_RES = null;
export function loadWait() {
  if (state.loaded || state.failed) return Promise.resolve();
  if (!LOAD_P) LOAD_P = new Promise(function (res) { LOAD_RES = res; });
  return LOAD_P;
}
export function loadDone() { if (LOAD_RES) { var r = LOAD_RES; LOAD_RES = null; r(); } }
/* the key behind an address, or '' when the list is loaded and it is really gone */
export function titleKeyReady(k) {
  return resolveTitleKey(k).then(function (id) {
    if (id !== k) return id;
    if (byId(k) || TCACHE[k]) return k;
    /* the list was already in when the lookup answered, so the key is really gone */
    if (state.loaded || state.failed) return '';
    return loadWait().then(function () { return resolveTitleKey(k); }).then(function (id2) {
      if (id2 !== k) return id2;
      return (byId(k) || TCACHE[k]) ? k : '';
    });
  });
}
/* the shell and the script ship together, but a browser can hold an old copy of
   one and a new copy of the other. Every lookup goes through here, so a missing
   element can never abort the boot and leave the page on skeletons. */

/* every stored value is read through here: a key written by an older build, or
   one edited by hand, must never be able to stop the page */
export function lsGet(k, dflt) { try { var v = localStorage.getItem(k); return v === null ? dflt : v; } catch (e) { return dflt; } }
export function lsSet(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }
export function lsDel(k) { try { localStorage.removeItem(k); } catch (e) {} }
export function isArr(v) { return Object.prototype.toString.call(v) === '[object Array]'; }
export function isObj(v) { return !!v && typeof v === 'object' && !isArr(v); }
export function lsJSON(k, dflt, ok) {
  var raw = lsGet(k, null);
  if (raw === null) return dflt;
  var v;
  try { v = JSON.parse(raw); } catch (e) { return dflt; }
  if (v === null || v === undefined) return dflt;
  return (ok && !ok(v)) ? dflt : v;
}

/* ---------- theme + language ---------- */
export function applyTheme() {
  document.documentElement.setAttribute('data-theme', state.theme);
  var m = document.querySelector('meta[name=theme-color]');
  if (m) m.setAttribute('content', state.theme === 'light' ? '#F2E9D8' : '#0A0A0A');
  var use = $('theme-ico');
  if (use) use.setAttribute('href', state.theme === 'dark' ? '#i-moon' : '#i-sun');
  var b = $('theme-btn');
  if (b) b.setAttribute('aria-label', T().themeBtn);
  try { localStorage.setItem('kader.theme', state.theme); } catch (e) {}
}
var SORTS = ['update', 'rank', 'new', 'alpha'];
export var sqT = null;

/* ---------- toast ---------- */
export var toastTimer = null;

/* ============================================================
   stage 1: title page + reader, hash routed
   #/                 home
   #/title/<id>       title page  (id = the Firestore document id)
   #/read/<id>/<n>    reader      (n = the chapter number)
   #/genre/<key>      home, filtered by one genre
   ============================================================ */
export var TCACHE = {}, CCACHE = {}, RD = null;


/* ============================================================
   accounts + lists (stage 2): Firebase Auth over REST, no SDK
   ============================================================ */
export var IDP = 'https://identitytoolkit.googleapis.com/v1/accounts:';
export var TOKURL = 'https://securetoken.googleapis.com/v1/token?key=';
export var SESS = 'kader.session';
export var DOC_EXISTS = false;
export var ME = { uid: '', email: '', name: '', idToken: '', refresh: '', exp: 0 };
export var DOC = null;
export var AUTH = { mode: 'in', busy: false, msg: '', ok: false, gBusy: false, code: '' };
/* ---------- Google sign-in ----------
   The Firebase JS SDK is fetched only when the Google button is tapped, so a
   visitor who signs in with a password downloads nothing extra. Email and
   password keep using the REST calls above; this only replaces the popup. */
export var FB_SDK = null, FB_VER = '11.6.0';
export var DENIED_SAID = false;
/* The email is nobody else's business: it lives in users/{uid}/private/account,
   which the rules open to the owner and the panel identity only. The public
   document no longer carries it, so a member listing cannot leak every address. */
export var PRIV = { email: '', loaded: false };

/* ============================================================
   members: a profile page, follow and unfollow, who I follow
   Follow is two documents plus a counter, matching the live rules:
   the follower writes users/<me>/following/<them> and
   users/<them>/followers/<me>, and only the follower counts on the
   target document are touched, one at a time.
   ============================================================ */
export var SOC = { uid: '', user: null, busy: true, fail: false, err: '' };
export var FLW = { busy: true };
export var FOLLOWING = {};
export var FOLB = {};
export var RECOUNTING = false;
export var NOTIF = { list: [], busy: true, fail: false, unread: 0 };
export var PROF = { uid: '', cmts: null, busy: false, bioEdit: false, cache: {} };

/* ============================================================
   settings: the visitor's own page
   Account details, the reader's three preferences, and the two
   things that used to sit in the header. Language lives here now.
   ============================================================ */
export var SETX = { msg: '', bad: false };
/* an avatar that only ever lived on this device gets pushed up once, so a member
   who picked a photo before this build sees it on their profile */
export var PHOTO_MIGRATED = false;
/* one read per typed pause: the answer is the usernames document itself */
export var HCHK = { t: 0, v: '' };

/* ---------- page title + share card ---------- */
export var META0 = { title: 'كادر / KADER', desc: 'كادر: منصة مانجا عربية. KADER: an Arabic manga library.' };

/* ---------- stage 19: reports ----------
   The collection is reports/, the one the SRS already names, so nothing is
   forked. Any signed-in member files one; only مسئول reads them back, which is
   also what keeps the reporter's identity private. */
export var REPORTED = {};
try { REPORTED = JSON.parse(localStorage.getItem('kader.reported') || '{}') || {}; } catch (e) { REPORTED = {}; }
export var REP = { list: [], busy: true, fail: false };
/* the collection the project already has, not a parallel one */
export var REPORTS = 'bug_reports';

/* ---------- likes and comments ---------- */
export var CMT = { id: '', list: [], busy: false, fail: false, draft: '', editing: '', reply: null, open: {} };

/* ---------- the reader's preferences ----------
   Three settings, kept on this device, and the reader really honours them:
   the page box (width / height / medium), one page at a time with scroll
   snapping, and which side of a page moves the story forward. */
/* build 30: three ways to read, and the choice is kept per title. webtoon is one
   long strip, vertical is one page per screen scrolling down, rtl is the horizontal
   manga order where the first page sits on the right. */
export var RD_MODES = ['webtoon', 'vertical', 'rtl'];
export var RDS = { dir: 'rtl', size: 'width', mode: 'vertical' };
export var RDS_OK = { dir: ['rtl', 'ltr'], size: ['width', 'height', 'medium'], mode: RD_MODES };
export var OLD_MODES = { scroll: 'vertical', page: 'rtl' };
/* build 30: auto-scroll, for the two vertical modes only. It stops the moment a
   finger touches the page or the wheel moves, and picks up from wherever it stopped. */
export var AUTO = { on: false, speed: 45, raf: 0, last: 0 };

/* ============================================================
   native surfaces
   Nothing here may look like the browser's own UI: no system
   context menu on the app's controls, one confirm dialog in the
   site's frame, custom checkboxes and switches, a stepper instead
   of a number spinner, styled focus rings and scrollbars.
   ============================================================ */
export var MODAL = null, MODAL_BACK = null;

/* ============================================================
   the dropdown: one control for every list of choices
   A native <select> opens the system picker, which is a grey dialog
   outside the site's design. This draws the list in the site's own
   frame instead, and keeps the closed control looking the same.
   ============================================================ */
export var DDS = {}, DDOPENAT = 0;

/* ============================================================
   stage 4: the admin panel
   create / edit / delete a title, and its chapters, with the two
   images uploaded separately and the pages uploaded in order.
   The gate is the account's email, never a uid: the new Firebase
   account has a different uid from the old site's admin.
   ============================================================ */
export var ADMIN_EMAIL = 'remysan102030@gmail.com';
export var FS_DOCS = 'https://firestore.googleapis.com/v1/projects/' + FIREBASE.projectId +
              '/databases/(default)/documents';

export var AD = null;                                  /* the draft on screen */
export var ADX = { busy: false, msg: '', bad: false, del: '' };
export var UPQ = [], UPRUN = 0, UPMAX = 3, UPKEY = 0;

/* ---------- images: the repository, not Firebase Storage ----------
   Firebase Storage needs a billing account on this project, so the panel puts
   the files in the site's own repository through the GitHub Contents API and
   reads them back from the Pages domain. The token is a fine-grained one with
   Contents: read and write on this repository only, and it lives in this
   browser's localStorage: never in the repo, never in Firestore, never logged. */
export var GH = {
  owner: 'ADGWV',
  repo: 'kader',
  branch: 'main',
  dir: 'assets/uploads/',
  /* where a stored URL points: raw serves the file the moment the commit lands,
     where Pages only has it after a rebuild. Same repo path either way. */
  raw: 'https://raw.githubusercontent.com/ADGWV/kader/main/',
  pages: 'https://adgwv.github.io/kader/',
  max: 3 * 1024 * 1024,
  key: 'kader.gh'
};
export var GHX = { busy: false };
/* ============================================================
   stage 14: the members screen
   Every member with their name, photo, email, join date and counts,
   searchable over name and email and sortable three ways. Reading the
   users collection only needs a signed-in member, which the admin
   already is, so this needs no rules change.
   ============================================================ */
export var ADU = { list: [], busy: true, loading: false, fail: false, err: '', q: '', sort: 'joined', open: '', msg: '', msgBad: false };
/* added (build 29.1): what the last email migration actually did, member by member */
export var MIGREP = null;

/* ---------- pull to refresh ----------
   overscroll-behavior-y:none keeps the browser's own indicator away, so this is
   the site's: a mono strip under the header that fills as you pull and reloads
   the view you are on. It never runs in the reader, never while a horizontal
   strip or a sheet has the touch, and never while an admin form is on screen:
   a pull must not throw away typing. */
export var PTR = { on: false, y0: 0, x0: 0, d: 0, axis: '', busy: false, seq: 0, th: 64, max: 96 };
/* ---------- build handshake ----------
   The page and the script must come from the same build. A browser that keeps an
   old index.html and fetches a new app.js gets a shell with elements the script
   does not expect; that used to abort the boot and leave skeletons up forever.
   Now it reloads once from the network, and if the reload cannot help, it draws
   what it can and says what broke. */
export var BUILD = '39';
/* The entry file is the one URL that changes on every build: the shell loads it
   as app-<build>.js?v=<build>, so a new build always fetches a new entry. Its
   imports are stable URLs, which means a browser may hand it a module from the
   previous build for up to the cache lifetime. The entry records the build it
   was compiled with here; if any module reports a different BUILD, the boot
   knows it is running a mixed graph instead of guessing. */
export var ENTRY_BUILD = '';
export function setENTRY_BUILD(v) { ENTRY_BUILD = v; return v; }
export var SHELL_NEEDS = ['main', 'tabbar', 'view-account', 'view-settings'];
export var BOOTERR = null;
/* ---------- setters ----------
   An imported binding is read-only, so a module that changes one of these
   values calls the setter that owns it instead of assigning it directly.
   The setter returns the value it stored, so `var seq = ++VIEW_SEQ` became
   `var seq = setVIEW_SEQ(VIEW_SEQ + 1)` and keeps the same meaning. */
export function setAD(v) { AD = v; return v; }
export function setBOOTERR(v) { BOOTERR = v; return v; }
export function setCMT(v) { CMT = v; return v; }
export function setDDOPENAT(v) { DDOPENAT = v; return v; }
export function setDENIED_SAID(v) { DENIED_SAID = v; return v; }
export function setDOC(v) { DOC = v; return v; }
export function setDOC_EXISTS(v) { DOC_EXISTS = v; return v; }
export function setFB_SDK(v) { FB_SDK = v; return v; }
export function setFOLLOWING(v) { FOLLOWING = v; return v; }
export function setME(v) { ME = v; return v; }
export function setMIGREP(v) { MIGREP = v; return v; }
export function setMODAL(v) { MODAL = v; return v; }
export function setMODAL_BACK(v) { MODAL_BACK = v; return v; }
export function setNOTIF(v) { NOTIF = v; return v; }
export function setPHANTOM(v) { PHANTOM = v; return v; }
export function setPHOTO_MIGRATED(v) { PHOTO_MIGRATED = v; return v; }
export function setRD(v) { RD = v; return v; }
export function setRECOUNTING(v) { RECOUNTING = v; return v; }
export function setSTATIC_DOC(v) { STATIC_DOC = v; return v; }
export function setTCACHE(v) { TCACHE = v; return v; }
export function setUPKEY(v) { UPKEY = v; return v; }
export function setUPRUN(v) { UPRUN = v; return v; }
export function setVIEW_SEQ(v) { VIEW_SEQ = v; return v; }
export function setSqT(v) { sqT = v; return v; }
export function setToastTimer(v) { toastTimer = v; return v; }
