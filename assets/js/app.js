'use strict';
/* ============================================================
   KADER / كادر - home page
   one file: the i18n dictionary, the Firestore read, all rendering.
   Nothing on this page is invented: every title comes from Firestore.
   ============================================================ */

/* ---------- Firebase (the project the current site uses) ---------- */
var FIREBASE = {
  projectId: 'vanitas-manga',
  apiKey: 'AIzaSyBsUgAqgBRuSdggBq706jXlJ_EM451B8hI',
  authDomain: 'vanitas-manga.firebaseapp.com'
};
var FS_TITLES = 'https://firestore.googleapis.com/v1/projects/' + FIREBASE.projectId +
                '/databases/(default)/documents/titles';

/* the site root, worked out from where this script was loaded from.
   A generated title page loads ../../../assets/js/app.js, so BASE is still the root. */
var BASE = (function () {
  var src = (document.currentScript && document.currentScript.src) || '';
  if (src) return src.replace(/assets\/js\/app\.js.*$/, '');
  var u = String(location.href).split('#')[0];
  return u.replace(/[^\/]*$/, '');
})();

/* ---------- all UI strings ---------- */
var I18N = {
  ar: {
    nav: { home: 'الرئيسية', library: 'المكتبة', ranked: 'الأعلى تقييمًا', genres: 'التصنيفات' },
    tabs: { home: 'الرئيسية', explore: 'استكشف', lists: 'قوائمي', account: 'حسابي' },
    sysOnline: 'SYS:ONLINE', sysLocal: 'SYS:LOCAL',
    featured: 'مميز',
    readNow: 'اقرأ الآن',
    addList: 'أضف لقوائمي',
    inList: 'في قوائمي',
    continueLabel: 'أكمل القراءة',
    libraryLabel: 'المكتبة',
    rankedLabel: 'الأعلى تقييمًا',
    genresLabel: 'التصنيفات',
    chapters: 'شابتر',
    chapter: 'شابتر',
    page: 'صفحة',
    of: 'من',
    statusOngoing: 'مستمر',
    statusCompleted: 'مكتمل',
    typeManga: 'مانجا',
    typeAnime: 'أنمي',
    searchPh: 'ابحث عن عنوان أو تصنيف',
    searchEmpty: 'لا نتائج مطابقة.',
    searchHint: 'اكتب للبحث في المكتبة',
    searchBtn: 'بحث',
    langBtn: 'English',
    themeBtn: 'تبديل الوضع',
    toastSoon: 'القارئ في البناء القادم',
    toastAccount: 'الحساب في البناء القادم',
    toastLists: 'قوائمك في البناء القادم',
    toastAdded: 'تمت الإضافة إلى قوائمك',
    toastRemoved: 'تمت الإزالة من قوائمك',
    footL: 'كادر',
    footR: 'EOF // KADER',
    emptyKicker: 'EMPTY',
    emptyTitle: 'لا توجد عناوين بعد',
    emptyLine: 'أول عنوان يُضاف إلى المكتبة يظهر هنا مباشرة.',
    errKicker: 'OFFLINE',
    errTitle: 'تعذّر تحميل المكتبة',
    errLine: 'لم يستجب الاتصال بقاعدة البيانات. حاول مرة أخرى.',
    retry: 'حاول مرة أخرى',
    loading: 'بيحمّل',
    back: 'رجوع',
    chaptersLabel: 'الشابترات',
    authorLabel: 'المؤلف',
    chWord: 'شابتر',
    pageWord: 'صفحة',
    copyLink: 'انسخ الرابط',
    copied: 'تم نسخ الرابط',
    copyFail: 'تعذّر نسخ الرابط',
    chList: 'قائمة الشابترات',
    prevCh: 'الشابتر السابق',
    nextCh: 'الشابتر التالي',
    resumeCh: 'أكمل القراءة',
    readMark: 'مقروء',
    noChapters: 'لا شابترات بعد',
    noChaptersLine: 'أول شابتر يُضاف لهذا العنوان يظهر هنا.',
    noPages: 'هذا الشابتر بلا صفحات',
    noPagesLine: 'لم تُرفع صور هذا الشابتر بعد. جرّب شابتراً آخر.',
    notFound: 'هذا العنوان غير موجود',
    notFoundLine: 'الرابط قديم أو أن العنوان حُذف من المكتبة.',
    backHome: 'رجوع للرئيسية',
    chMissing: 'هذا الشابتر غير موجود',
    chMissingLine: 'ارجع لقائمة الشابترات واختر واحداً منها.',
    accountLabel: 'حسابي',
    listsLabel: 'قوائمي',
    listsHint: 'العناوين التي أضفتها لقائمتك، وهي محفوظة في حسابك.',
    openLists: 'افتح قوائمي',
    syncLocal: 'قوائمك محفوظة على هذا الجهاز فقط، ولم تُزامَن مع حسابك.',
    syncFail: 'تعذّر الحفظ في حسابك',
    orLine: 'أو',
    googleBtn: 'تابع بجوجل',
    gWorking: 'جارٍ فتح جوجل…',
    errGClosed: 'أُغلقت نافذة جوجل قبل إكمال الدخول.',
    errGBlocked: 'المتصفح منع النافذة. اسمح بالنوافذ المنبثقة لهذا الموقع ثم أعد المحاولة.',
    errGNotEnabled: 'تسجيل الدخول بجوجل غير مفعّل في المشروع.',
    errGDomain: 'هذا النطاق غير مسجّل في المشروع. أضِفه في النطاقات المسموحة.',
    errGNetwork: 'تعذّر الاتصال. تحقّق من الشبكة ثم أعد المحاولة.',
    errGExists: 'هذا البريد مسجّل بكلمة مرور. سجّل الدخول بالبريد وكلمة المرور.',
    errGOther: 'تعذّر الدخول بجوجل. حاول مرة أخرى.',
    listsCount: 'عنوان محفوظ',
    pass2Field: 'تأكيد كلمة المرور',
    signIn: 'تسجيل الدخول',
    signUp: 'حساب جديد',
    signOut: 'خروج',
    emailField: 'البريد الإلكتروني',
    passField: 'كلمة المرور',
    nameField: 'الاسم',
    resetPass: 'نسيت كلمة المرور؟',
    resetSent: 'أرسلنا رابط إعادة التعيين إلى بريدك.',
    memberSince: 'عضو منذ',
    noName: 'بلا اسم',
    authNote: 'ستة أحرف على الأقل لكلمة المرور.',
    working: 'لحظة…',
    remove: 'إزالة',
    listsEmpty: 'قائمتك فاضية',
    listsEmptyLine: 'افتح أي عنوان واضغط «أضف لقوائمي» ليظهر هنا.',
    errEmailExists: 'البريد مستخدم بالفعل. جرّب تسجيل الدخول.',
    errNoUser: 'لا يوجد حساب بهذا البريد.',
    errBadPass: 'كلمة المرور غير صحيحة.',
    errBadEmail: 'اكتب بريداً صحيحاً.',
    errWeak: 'كلمة المرور قصيرة، ستة أحرف على الأقل.',
    errPassMatch: 'كلمتا المرور غير متطابقتين.',
    errMany: 'محاولات كثيرة. جرّب بعد قليل.',
    errDisabled: 'هذا الحساب موقوف.',
    errGeneric: 'تعذّر إتمام الطلب. حاول مرة أخرى.',
    exploreTitle: 'استكشف',
    exploreDesc: 'كل العناوين، مع تصفية بالتصنيف والحالة والترتيب.',
    searchTitle: 'بحث',
    searchDesc: 'ابحث عن عنوان بالعربية أو الإنجليزية أو باسم المؤلف.',
    resultsLabel: 'النتائج',
    allGenres: 'كل التصنيفات',
    allStatus: 'كل الحالات',
    fStatus: 'الحالة',
    fSort: 'الترتيب',
    sortUpdate: 'الأحدث تحديثًا',
    sortRank: 'الأعلى تقييمًا',
    sortNew: 'الأحدث إصدارًا',
    sortAlpha: 'أبجديًا',
    clearFilters: 'مسح التصفية',
    noHits: 'لا عنوان بهذه التصفية',
    noHitsLine: 'جرّب تصنيفًا آخر، أو امسح التصفية.',
    searchNone: 'لا نتائج مطابقة',
    searchNoneLine: 'جرّب كلمة أقصر، أو اسم المؤلف.',
    searchHintLine: 'اكتب اسم عنوان بالعربية أو الإنجليزية، أو اسم المؤلف.',
    loading: 'جارٍ التحميل…',
    noGenreHits: 'لا عناوين في هذا التصنيف',
    noGenreLine: 'التصنيف موجود لكن لا يوجد عنوان منشور فيه بعد.',
    clear: 'إزالة التصفية'
  },
  en: {
    nav: { home: 'Home', library: 'Library', ranked: 'Top ranked', genres: 'Genres' },
    tabs: { home: 'Home', explore: 'Explore', lists: 'My lists', account: 'Account' },
    sysOnline: 'SYS:ONLINE', sysLocal: 'SYS:LOCAL',
    featured: 'FEATURED',
    readNow: 'Read now',
    addList: 'Add to my list',
    inList: 'In my list',
    continueLabel: 'CONTINUE READING',
    libraryLabel: 'LIBRARY',
    rankedLabel: 'TOP RANKED',
    genresLabel: 'GENRES',
    chapters: 'chapters',
    chapter: 'ch.',
    page: 'page',
    of: 'of',
    statusOngoing: 'Ongoing',
    statusCompleted: 'Completed',
    typeManga: 'Manga',
    typeAnime: 'Anime',
    searchPh: 'Search a title or a genre',
    searchEmpty: 'No matches.',
    searchHint: 'Type to search the library',
    searchBtn: 'Search',
    langBtn: 'العربية',
    themeBtn: 'Switch theme',
    toastSoon: 'The reader lands in the next build',
    toastAccount: 'Account lands in the next build',
    toastLists: 'Your lists land in the next build',
    toastAdded: 'Added to your list',
    toastRemoved: 'Removed from your list',
    footL: 'KADER',
    footR: 'EOF // KADER',
    emptyKicker: 'EMPTY',
    emptyTitle: 'The library is empty',
    emptyLine: 'The first title you add shows up here.',
    errKicker: 'OFFLINE',
    errTitle: 'Could not load the library',
    errLine: 'The database did not answer. Try again.',
    retry: 'Try again',
    loading: 'Loading',
    back: 'Back',
    chaptersLabel: 'CHAPTERS',
    authorLabel: 'Author',
    chWord: 'Ch.',
    pageWord: 'pages',
    copyLink: 'Copy link',
    copied: 'Link copied',
    copyFail: 'Could not copy the link',
    chList: 'Chapter list',
    prevCh: 'Previous chapter',
    nextCh: 'Next chapter',
    resumeCh: 'Continue reading',
    readMark: 'Read',
    noChapters: 'No chapters yet',
    noChaptersLine: 'The first chapter added to this title shows up here.',
    noPages: 'This chapter has no pages',
    noPagesLine: 'Its images have not been uploaded yet. Try another chapter.',
    notFound: 'This title does not exist',
    notFoundLine: 'The link is old, or the title was removed from the library.',
    backHome: 'Back to home',
    chMissing: 'This chapter does not exist',
    chMissingLine: 'Go back to the chapter list and pick one.',
    accountLabel: 'Account',
    listsLabel: 'My lists',
    listsHint: 'The titles you saved, kept with your account.',
    openLists: 'Open my lists',
    syncLocal: 'Your lists are kept on this device only; they are not synced to your account yet.',
    syncFail: 'Saving to your account failed',
    orLine: 'or',
    googleBtn: 'Continue with Google',
    gWorking: 'Opening Google…',
    errGClosed: 'The Google window closed before signing in.',
    errGBlocked: 'The browser blocked the window. Allow pop-ups for this site, then try again.',
    errGNotEnabled: 'Google sign-in is not enabled on the project.',
    errGDomain: 'This domain is not registered in Firebase. Add it under Authorized domains.',
    errGNetwork: 'Could not connect. Check the network and try again.',
    errGExists: 'This email already signs in with a password. Use the email and password form.',
    errGOther: 'Google sign-in failed. Try again.',
    listsCount: 'saved',
    pass2Field: 'Confirm password',
    signIn: 'Sign in',
    signUp: 'Create account',
    signOut: 'Sign out',
    emailField: 'Email',
    passField: 'Password',
    nameField: 'Name',
    resetPass: 'Forgot your password?',
    resetSent: 'A reset link is on its way to your inbox.',
    memberSince: 'Member since',
    noName: 'No name',
    authNote: 'Six characters or more for the password.',
    working: 'One moment…',
    remove: 'Remove',
    listsEmpty: 'Your list is empty',
    listsEmptyLine: 'Open any title and tap "Add to my list" and it shows up here.',
    errEmailExists: 'That email already has an account. Try signing in.',
    errNoUser: 'No account with that email.',
    errBadPass: 'That password is not right.',
    errBadEmail: 'Enter a valid email address.',
    errWeak: 'Password is too short, six characters at least.',
    errPassMatch: 'The two passwords do not match.',
    errMany: 'Too many attempts. Try again shortly.',
    errDisabled: 'This account is disabled.',
    errGeneric: 'Could not complete that. Try again.',
    exploreTitle: 'Explore',
    exploreDesc: 'Every title, filtered by genre, status and order.',
    searchTitle: 'Search',
    searchDesc: 'Search by Arabic or English title, or by author.',
    resultsLabel: 'Results',
    allGenres: 'All genres',
    allStatus: 'Any status',
    fStatus: 'Status',
    fSort: 'Order',
    sortUpdate: 'Latest update',
    sortRank: 'Top ranked',
    sortNew: 'Newest',
    sortAlpha: 'A to Z',
    clearFilters: 'Clear filters',
    noHits: 'No title matches these filters',
    noHitsLine: 'Try another genre, or clear the filters.',
    searchNone: 'No matching titles',
    searchNoneLine: 'Try a shorter word, or the author name.',
    searchHintLine: 'Type a title in Arabic or English, or an author name.',
    loading: 'Loading…',
    noGenreHits: 'No titles in this genre',
    noGenreLine: 'The genre exists, but nothing is published in it yet.',
    clear: 'Clear filter'
  }
};

/* ---------- genres ---------- */
var GENRES = {
  fantasy:    { ar: 'خيالي', en: 'Fantasy' },
  action:     { ar: 'أكشن', en: 'Action' },
  adventure:  { ar: 'مغامرة', en: 'Adventure' },
  mystery:    { ar: 'غموض', en: 'Mystery' },
  drama:      { ar: 'دراما', en: 'Drama' },
  scifi:      { ar: 'خيال علمي', en: 'Sci-fi' },
  mecha:      { ar: 'ميكا', en: 'Mecha' },
  romance:    { ar: 'رومانسي', en: 'Romance' },
  comedy:     { ar: 'كوميدي', en: 'Comedy' },
  slice:      { ar: 'شريحة حياة', en: 'Slice of life' },
  historical: { ar: 'تاريخي', en: 'Historical' },
  shounen:    { ar: 'شونين', en: 'Shounen' },
  shoujo:     { ar: 'شوجو', en: 'Shoujo' },
  seinen:     { ar: 'سينين', en: 'Seinen' },
  josei:      { ar: 'جوسي', en: 'Josei' },
  isekai:     { ar: 'إيسيكاي', en: 'Isekai' },
  horror:     { ar: 'رعب', en: 'Horror' },
  sports:     { ar: 'رياضة', en: 'Sports' },
  school:     { ar: 'مدرسي', en: 'School' },
  supernatural:{ ar: 'خارق للطبيعة', en: 'Supernatural' },
  psychological:{ ar: 'نفسي', en: 'Psychological' }
};
var ALIAS = { 'فانتازيا': 'fantasy', 'خيال': 'fantasy', 'اثارة': 'action', 'تشويق': 'mystery',
  'بوليسي': 'mystery', 'رومنسي': 'romance', 'خيال علمى': 'scifi', 'شريحة من الحياة': 'slice',
  'حياة يومية': 'slice', 'مانهوا': '', 'مانجا': '' };

function normStr(x) {
  return String(x == null ? '' : x).trim().toLowerCase()
    .replace(/\u0640/g, '')
    .replace(/[\u0623\u0625\u0622]/g, '\u0627')
    .replace(/[\u0649]/g, '\u064a')
    .replace(/\s+/g, ' ');
}
function normGenre(x) {
  var v = normStr(x);
  if (!v) return '';
  if (GENRES[v]) return v;
  if (ALIAS[v] && GENRES[ALIAS[v]]) return ALIAS[v];
  for (var k in GENRES) if (normStr(GENRES[k].ar) === v || GENRES[k].en.toLowerCase() === v) return k;
  return v;
}

/* ---------- state ---------- */
/* true when this document is one of the generated title pages, not the app root */
var STATIC_DOC = false;
var state = {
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
var $ = function (id) { return document.getElementById(id); };
var T = function () { return I18N[state.lang]; };

/* ---------- helpers ---------- */
function num(n) { return n === null || n === undefined || n === '' ? '—' : String(n); }
function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}
/* a title with only one language still shows in both modes */
function name(t) { return state.lang === 'ar' ? (t.ar || t.en) : (t.en || t.ar); }
function desc(t) { return state.lang === 'ar' ? (t.dAr || t.dEn) : (t.dEn || t.dAr); }
function gname(k) { return GENRES[k] ? GENRES[k][state.lang] : k; }
function statusLabel(t) {
  var s = normStr(t.status);
  if (s === 'مكتمل' || s === 'completed') return T().statusCompleted;
  return T().statusOngoing;
}
function typeLabel(t) { return t.type === 'anime' ? T().typeAnime : T().typeManga; }
/* the number always carries the mono face and Latin figures */
function nnum(n) { return '<span class="n">' + esc(num(n)) + '</span>'; }
function chapterHtml(t) {
  if (!t.ch) return '';
  return nnum(t.ch) + ' ' + esc(T().chapters);
}
function byId(id) { for (var i = 0; i < state.titles.length; i++) if (state.titles[i].id === id) return state.titles[i]; return null; }
function show(id, on) { var el = $(id); if (el) { if (on) el.removeAttribute('hidden'); else el.setAttribute('hidden', ''); } }

/* ---------- theme + language ---------- */
function applyTheme() {
  document.documentElement.setAttribute('data-theme', state.theme);
  var m = document.querySelector('meta[name=theme-color]');
  if (m) m.setAttribute('content', state.theme === 'light' ? '#F2E9D8' : '#0A0A0A');
  var use = $('theme-ico');
  if (use) use.setAttribute('href', state.theme === 'dark' ? '#i-moon' : '#i-sun');
  var b = $('theme-btn');
  if (b) b.setAttribute('aria-label', T().themeBtn);
  try { localStorage.setItem('kader.theme', state.theme); } catch (e) {}
}
function applyLang() {
  var ar = state.lang === 'ar';
  document.documentElement.setAttribute('lang', ar ? 'ar' : 'en');
  document.documentElement.setAttribute('dir', ar ? 'rtl' : 'ltr');
  var lm = $('logo-main'), ls = $('logo-sub');
  if (lm) lm.textContent = ar ? 'كادر' : 'KADER';
  if (ls) { ls.textContent = ar ? 'KADER' : 'كادر'; ls.className = ar ? 'latin' : 'arabic'; }
  var lt = $('lang-txt');
  if (lt) lt.textContent = ar ? 'EN' : 'ع';
  var lb = $('lang-btn');
  if (lb) lb.setAttribute('aria-label', T().langBtn);
  var qd = $('q-desk');
  if (qd) qd.placeholder = T().searchPh;
  var sb = $('search-btn');
  if (sb) sb.setAttribute('aria-label', T().searchBtn);
  var fl = $('foot-l'), fr = $('foot-r');
  if (fl) fl.textContent = T().footL;
  if (fr) fr.textContent = T().footR;
  try { localStorage.setItem('kader.lang', ar ? 'ar' : 'en'); } catch (e) {}
}

/* ---------- render ---------- */
function renderNav() {
  var t = T();
  var has = function (id) { var el = $(id); return el && !el.hasAttribute('hidden'); };
  $('nav').innerHTML =
    '<a href="#top" class="on">' + esc(t.nav.home) + '</a>' +
    (has('library') ? '<a href="#library">' + esc(t.nav.library) + '</a>' : '') +
    (has('ranked') ? '<a href="#ranked">' + esc(t.nav.ranked) + '</a>' : '') +
    (has('genres') ? '<a href="#genres">' + esc(t.nav.genres) + '</a>' : '');
  var rt = parseRoute();
  var act = rt.view === 'lists' ? 'lists' : rt.view === 'account' ? 'account'
    : (rt.view === 'explore' || rt.view === 'search') ? 'explore' : 'home';
  var on = function (k) { return act === k ? ' on' : ''; };
  $('tabbar').innerHTML =
    '<a class="tab' + on('home') + '" href="#top"><svg class="ico" aria-hidden="true"><use href="#i-home"/></svg><span>' + esc(t.tabs.home) + '</span></a>' +
    '<a class="tab' + on('explore') + '" href="' + L('/explore') + '"><svg class="ico" aria-hidden="true"><use href="#i-grid"/></svg><span>' + esc(t.tabs.explore) + '</span></a>' +
    '<a class="tab' + on('lists') + '" href="' + L('/lists') + '"><svg class="ico" aria-hidden="true"><use href="#i-book"/></svg><span>' + esc(t.tabs.lists) + '</span></a>' +
    '<a class="tab' + on('account') + '" href="' + L('/account') + '"><svg class="ico" aria-hidden="true"><use href="#i-user"/></svg><span>' + esc(t.tabs.account) + '</span></a>';
  $('lbl-continue').innerHTML = '<b>' + esc(t.continueLabel) + '</b>';
  $('lbl-library').innerHTML = '<b>' + esc(t.libraryLabel) + '</b>' +
    (state.genre ? '<button type="button" class="chip" data-clear="1">' + esc(gname(state.genre)) +
      ' <span aria-hidden="true">×</span><span class="sr"> ' + esc(t.clear) + '</span></button>' : '');
  $('lbl-ranked').innerHTML = '<b>' + esc(t.rankedLabel) + '</b>';
  $('lbl-genres').innerHTML = '<b>' + esc(t.genresLabel) + '</b>';
  $('sys-state').textContent = state.failed ? t.sysLocal : t.sysOnline;
}

function renderHero() {
  var t = T(), item = byId(state.heroId);
  if (!item) { show('hero', false); return; }
  show('hero', true);
  var inList = state.list.indexOf(item.id) > -1;
  var d = desc(item);
  var hasDesc = d && d.trim().length > 4;
  var cover = item.cover || '', wide = item.wide || '';
  var img = '';
  if (cover || wide) {
    /* desktop shows the portrait cover, the phone slot is landscape and takes the wide banner */
    img = '<picture>' +
      (cover ? '<source media="(min-width:1000px)" srcset="' + esc(cover) + '">' : '') +
      '<img src="' + esc(wide || cover) + '" alt="' + esc(name(item)) + '" width="1200" height="600" fetchpriority="high" decoding="async">' +
      '</picture>';
  }
  var href = TP(item.id);
  $('hero-in').innerHTML =
    '<div class="txt">' +
      '<span class="tag">' + esc(t.featured) + ' //</span>' +
      '<h2 id="hero-title"><a href="' + href + '">' + esc(name(item)) + '</a></h2>' +
      '<div class="meta">' +
        '<span>' + esc(typeLabel(item)) + '</span>' +
        (item.ch ? '<span>' + chapterHtml(item) + '</span>' : '') +
        (item.rating ? '<span dir="ltr"><span class="n">★ ' + num(item.rating) + '</span></span>' : '') +
        '<span>' + esc(statusLabel(item)) + '</span>' +
        (item.year ? '<span dir="ltr"><span class="n">' + num(item.year) + '</span></span>' : '') +
      '</div>' +
      (hasDesc ? '<p>' + esc(d) + '</p>' : '') +
      '<div class="acts">' +
        (item.ch
          ? '<button class="btn solid" type="button" data-act="read" data-id="' + esc(item.id) + '">' +
              '<svg class="ico" aria-hidden="true"><use href="#i-play"/></svg>' + esc(t.readNow) + '</button>'
          : '<span class="quiet">' + esc(t.noChapters) + '</span>') +
        '<button class="btn ghost" type="button" data-act="list" data-id="' + esc(item.id) + '" aria-pressed="' + (inList ? 'true' : 'false') + '">' +
          (inList ? esc(t.inList) : esc(t.addList)) + '</button>' +
      '</div>' +
    '</div>' +
    '<div class="cover">' + (img ? '<a class="coverlink" href="' + href + '" tabindex="-1" aria-hidden="true">' + img + '</a>' : img) + '</div>';
}

function lastRead() {
  var last = null;
  try { last = JSON.parse(localStorage.getItem('kader.last') || 'null'); } catch (e) {}
  var srv = DOC && DOC.progress ? newestProgress(DOC.progress) : null;
  if (srv && (!last || (srv.p.at || 0) > (last.at || 0))) {
    var t = byId(srv.id) || TCACHE[srv.id];
    if (t) return { id: srv.id, title: name(t), cover: t.cover, chapter: srv.p.chapter, page: srv.p.page, total: srv.p.total, at: srv.p.at };
  }
  if (!last || !last.title) return null;
  return last;
}
function renderContinue() {
  var t = T(), last = lastRead(), item = last && byId(last.id);
  if (!item) { show('continue', false); return; }
  show('continue', true);
  last = { id: item.id, title: name(item), cover: item.cover || item.wide, chapter: last.chapter, page: last.page, total: last.total };
  var total = last.total || 0, page = last.page || 0;
  var pct = total ? Math.max(0, Math.min(100, Math.round((page / total) * 100))) : 0;
  var segs = 20, filled = Math.round((pct / 100) * segs), html = '';
  for (var i = 0; i < segs; i++) html += '<i class="' + (i < filled - 1 ? 'f' : (i === filled - 1 ? 'c' : '')) + '"></i>';
  $('cont-in').innerHTML =
    '<a class="in" href="' + L('/title/' + encodeURIComponent(last.id)) + '">' +
      '<span class="tile">' + (last.cover ? '<img src="' + esc(last.cover) + '" alt="" loading="lazy" width="92" height="138">' : '') + '</span>' +
      '<span class="t">' +
        '<b>' + esc(last.title) + '</b>' +
        '<small>' + esc(t.chapter) + ' ' + nnum(last.chapter) + '، ' + esc(t.page) + ' ' + nnum(page) + ' ' + esc(t.of) + ' ' + nnum(total) + '</small>' +
        '<span class="blocks" aria-hidden="true">' + html + '</span>' +
      '</span>' +
      '<span class="sq" aria-hidden="true" style="width:40px;height:40px">' +
        '<svg class="ico" aria-hidden="true"><use href="#i-play"/></svg></span>' +
    '</a>';
}

function rowHtml(item) {
  var thumb = item.cover || item.wide || '';
  var meta = chapterHtml(item) + (item.ch ? ' · ' : '') + esc(statusLabel(item));
  return '<a class="r" href="' + TP(item.id) + '">' +
      '<span class="tile">' + (thumb ? '<img src="' + esc(thumb) + '" alt="" loading="lazy" decoding="async" width="92" height="138">' : '') + '</span>' +
      '<span class="t"><b>' + esc(name(item)) + '</b><small>' + meta + '</small></span>' +
      '<span class="go"><svg class="ico flip" aria-hidden="true"><use href="#i-chev"/></svg></span>' +
    '</a>';
}

function visibleTitles() {
  return state.titles.filter(function (t) {
    if (state.genre && (t.genres || []).indexOf(state.genre) === -1) return false;
    return true;
  });
}

function renderLibrary() {
  var list = visibleTitles();
  var filtered = !!state.genre;
  /* the featured title is in the list like any other, just not pinned to the first row */
  if (!filtered && list.length > 1) {
    list = list.filter(function (t) { return t.id !== state.heroId; })
               .concat(list.filter(function (t) { return t.id === state.heroId; }));
  }
  show('library', list.length > 0 || filtered);
  if (!list.length) {
    $('lib-rows').innerHTML = filtered
      ? '<div class="frame state" style="margin:0"><span class="kick">EMPTY</span><b>' + esc(T().noGenreHits) +
        '</b><p>' + esc(T().noGenreLine) + '</p>' +
        '<button class="btn ghost" type="button" data-clear="1">' + esc(T().clear) + '</button></div>'
      : '';
    return;
  }
  $('lib-rows').innerHTML = list.map(rowHtml).join('');
}

function renderRanked() {
  var top = state.titles.slice().sort(function (a, b) { return (b.rating || 0) - (a.rating || 0); }).slice(0, 5);
  show('ranked', top.length > 0);
  if (!top.length) { $('rank-rows').innerHTML = ''; return; }
  $('rank-rows').innerHTML = top.map(function (item, i) {
    var thumb = item.cover || item.wide || '';
    return '<a class="r" href="' + TP(item.id) + '">' +
        '<span class="num" dir="ltr">' + esc(('0' + (i + 1)).slice(-2)) + '</span>' +
        '<span class="t"><b>' + esc(name(item)) + '</b><small>' + chapterHtml(item) + '</small></span>' +
        '<span class="tile">' + (thumb ? '<img src="' + esc(thumb) + '" alt="" loading="lazy" decoding="async" width="92" height="138">' : '') + '</span>' +
      '</a>';
  }).join('');
}

function renderGenres() {
  var counts = {};
  state.titles.forEach(function (t) { (t.genres || []).forEach(function (g) { counts[g] = (counts[g] || 0) + 1; }); });
  var keys = Object.keys(counts).sort(function (a, b) { return counts[b] - counts[a]; });
  show('genres', keys.length > 0);
  $('gen-list').innerHTML = keys.map(function (k) {
    return '<button class="g" type="button" data-genre="' + esc(k) + '" aria-pressed="' + (state.genre === k ? 'true' : 'false') + '">' +
      esc(gname(k)) + ' <em>' + esc(num(counts[k])) + '</em></button>';
  }).join('');
}

function renderEmpty() {
  var box = $('empty');
  if (state.titles.length) { show('empty', false); return; }
  var t = T();
  var failed = state.failed;
  box.innerHTML =
    '<div class="frame state">' +
      '<span class="kick">' + esc(failed ? t.errKicker : t.emptyKicker) + '</span>' +
      '<b>' + esc(failed ? t.errTitle : t.emptyTitle) + '</b>' +
      '<p>' + esc(failed ? t.errLine : t.emptyLine) + '</p>' +
      (failed ? '<button class="btn ghost" type="button" data-retry="1">' + esc(t.retry) + '</button>' : '') +
    '</div>';
  show('empty', true);
}

function render() {
  applyLang();
  renderHero();
  renderContinue();
  renderLibrary();
  renderRanked();
  renderGenres();
  renderEmpty();
  renderNav();
  /* one visible column when only one of the two lists is on the page */
  var one = ($('library').hasAttribute('hidden') ? 0 : 1) + ($('ranked').hasAttribute('hidden') ? 0 : 1);
  var cols = document.querySelector('.cols');
  if (cols) cols.className = 'cols' + (one < 2 ? ' single' : '');
  renderActive();
}

/* ---------- explore and search ---------- */
/* Arabic search has to ignore the things people do not type: harakat, and the
   alef / ya / ta marbuta shapes that vary from keyboard to keyboard. */
function normAr(v) {
  return String(v == null ? '' : v).toLowerCase()
    .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
    .replace(/[\u0623\u0625\u0622\u0671]/g, '\u0627')
    .replace(/\u0649/g, '\u064A')
    .replace(/\u0629/g, '\u0647');
}
function searchTitles(q) {
  var n = normAr(q).trim();
  if (!n) return [];
  return state.titles.filter(function (t) {
    var hay = normAr([t.ar, t.en, t.author].join(' '));
    return hay.indexOf(n) > -1;
  });
}
var SORTS = ['update', 'rank', 'new', 'alpha'];
function sortTitles(list, sort) {
  var arr = list.slice();
  if (sort === 'rank') {
    arr.sort(function (a, b) { return (b.rating || 0) - (a.rating || 0) || (b.ch || 0) - (a.ch || 0); });
  } else if (sort === 'new') {
    arr.sort(function (a, b) { return (parseInt(b.year, 10) || 0) - (parseInt(a.year, 10) || 0) || String(b.created || '').localeCompare(String(a.created || '')); });
  } else if (sort === 'alpha') {
    arr.sort(function (a, b) { return name(a).localeCompare(name(b), state.lang === 'ar' ? 'ar' : 'en'); });
  } else {
    arr.sort(function (a, b) { return String(b.updated || '').localeCompare(String(a.updated || '')) || (parseInt(b.year, 10) || 0) - (parseInt(a.year, 10) || 0); });
  }
  return arr;
}
function stKey(t) {
  var s = String(t.status || '');
  if (s === '\u0645\u0643\u062A\u0645\u0644' || s.toLowerCase() === 'completed') return 'completed';
  if (s) return 'ongoing';
  return '';
}
function card3Html(t, withMeta) {
  var cover = t.cover || '';
  return '<div class="card3">' +
      '<a href="' + TP(t.id) + '">' +
        '<span class="art">' + (cover ? '<img src="' + esc(cover) + '" alt="' + esc(name(t)) + '" loading="lazy" decoding="async" width="300" height="450">' : '') + '</span>' +
        '<span class="nm">' + esc(name(t)) + '</span>' +
      '</a>' +
      (withMeta ? '<span class="cmeta">' + metaLine(t) + '</span>' : '') +
    '</div>';
}
function metaLine(t) {
  var bits = [];
  if (t.ch) bits.push(nnum(t.ch) + ' ' + esc(T().chapters));
  if (t.status) bits.push(esc(statusLabel(t)));
  return bits.join(' <span class="sep">\u00B7</span> ');
}
function gridHtml(list, withMeta) {
  return '<div class="grid3">' + list.map(function (t) { return card3Html(t, withMeta); }).join('') + '</div>';
}
function offlineCard() {
  return '<div class="frame state" style="margin-top:12px"><span class="kick">SYS:LOCAL</span><b>' + esc(T().errTitle) +
    '</b><p>' + esc(T().errLine) + '</p>' +
    '<button class="btn ghost" type="button" data-retry="1">' + esc(T().retry) + '</button></div>';
}

/* --- explore --- */
function exploreHtml() {
  var t = T(), ex = state.ex;
  var genres = {};
  state.titles.forEach(function (x) { (x.genres || []).forEach(function (g) { genres[g] = (genres[g] || 0) + 1; }); });
  var keys = Object.keys(genres).sort(function (a, b) { return genres[b] - genres[a]; });
  var chips = '<button class="fchip' + (ex.genre ? '' : ' on') + '" type="button" data-fgenre="">' + esc(t.allGenres) + '</button>' +
    keys.map(function (k) {
      return '<button class="fchip' + (ex.genre === k ? ' on' : '') + '" type="button" data-fgenre="' + esc(k) + '">' +
        esc(gname(k)) + ' <em>' + esc(num(genres[k])) + '</em></button>';
    }).join('');
  return '<div class="lbl" style="margin-top:16px"><b>' + esc(t.exploreTitle) + '</b>' +
      '<span class="chip" id="ex-count" style="pointer-events:none">' + esc(num(exCount())) + '</span></div>' +
    '<div class="fbar">' +
      '<div class="fchips" id="ex-genres">' + chips + '</div>' +
      '<div class="frow">' +
        '<label class="sel"><span>' + esc(t.fStatus) + '</span>' +
          '<select id="ex-status">' +
            '<option value=""' + (ex.status ? '' : ' selected') + '>' + esc(t.allStatus) + '</option>' +
            '<option value="ongoing"' + (ex.status === 'ongoing' ? ' selected' : '') + '>' + esc(t.statusOngoing) + '</option>' +
            '<option value="completed"' + (ex.status === 'completed' ? ' selected' : '') + '>' + esc(t.statusCompleted) + '</option>' +
          '</select></label>' +
        '<label class="sel"><span>' + esc(t.fSort) + '</span>' +
          '<select id="ex-sort">' +
            '<option value="update"' + (ex.sort === 'update' ? ' selected' : '') + '>' + esc(t.sortUpdate) + '</option>' +
            '<option value="rank"' + (ex.sort === 'rank' ? ' selected' : '') + '>' + esc(t.sortRank) + '</option>' +
            '<option value="new"' + (ex.sort === 'new' ? ' selected' : '') + '>' + esc(t.sortNew) + '</option>' +
            '<option value="alpha"' + (ex.sort === 'alpha' ? ' selected' : '') + '>' + esc(t.sortAlpha) + '</option>' +
          '</select></label>' +
        '<button class="fclear" type="button" id="ex-clear" title="' + esc(t.clearFilters) + '" aria-label="' + esc(t.clearFilters) + '"' +
          (ex.genre || ex.status || ex.sort !== 'update' ? '' : ' hidden') + '>' +
          '<svg class="ico" aria-hidden="true"><use href="#i-x"/></svg></button>' +
      '</div>' +
    '</div>' +
    '<div id="ex-body"></div>';
}
function exList() {
  var ex = state.ex;
  return sortTitles(state.titles.filter(function (t) {
    if (ex.genre && (t.genres || []).indexOf(ex.genre) === -1) return false;
    if (ex.status && stKey(t) !== ex.status) return false;
    return true;
  }), ex.sort);
}
function exCount() { return exList().length; }
function renderExploreBody() {
  var box = $('ex-body');
  if (!box) return;
  var t = T();
  if (!state.loaded && !state.failed) { box.innerHTML = '<p class="loadline">' + esc(t.loading) + '</p>'; return; }
  if (state.failed && !state.titles.length) { box.innerHTML = offlineCard(); return; }
  var list = exList();
  if (!list.length) {
    box.innerHTML = '<div class="frame state" style="margin-top:12px"><span class="kick">EMPTY</span><b>' + esc(t.noHits) +
      '</b><p>' + esc(t.noHitsLine) + '</p>' +
      '<button class="btn ghost" type="button" id="ex-clear2">' + esc(t.clearFilters) + '</button></div>';
    return;
  }
  box.innerHTML = gridHtml(list, true);
}
function viewExplore() {
  $('view-explore').innerHTML = exploreHtml();
  renderExploreBody();
  var c = $('ex-count'); if (c) c.textContent = num(exCount());
}
function setExplore(key, val) {
  state.ex[key] = val;
  var p = '#/' + state.lang + '/explore' + exQuery(state.ex);
  try { history.replaceState(null, '', p); } catch (e) { location.hash = p; }
  var box = $('view-explore');
  if (!box) return;
  var head = box.querySelector('.lbl .chip');
  if (head) head.textContent = num(exCount());
  var chips = box.querySelectorAll('[data-fgenre]');
  for (var i = 0; i < chips.length; i++) {
    var k = chips[i].getAttribute('data-fgenre');
    chips[i].classList.toggle('on', k === state.ex.genre);
  }
  var clr = $('ex-clear');
  if (clr) clr.hidden = !(state.ex.genre || state.ex.status || state.ex.sort !== 'update');
  renderExploreBody();
}
function clearFilters() {
  state.ex = { genre: '', status: '', sort: 'update' };
  try { history.replaceState(null, '', '#/' + state.lang + '/explore'); } catch (e) {}
  viewExplore();
}

/* --- search --- */
function searchHtml() {
  var t = T();
  return '<div class="lbl" style="margin-top:16px"><b>' + esc(t.searchTitle) + '</b></div>' +
    '<div class="srchbar">' +
      '<svg class="ico" aria-hidden="true"><use href="#i-search"/></svg>' +
      '<input id="q-page" type="search" autocomplete="off" enterkeyhint="search" value="' + esc(state.sq) + '" placeholder="' + esc(t.searchPh) + '">' +
      '<button class="sq" id="q-clear" type="button" aria-label="' + esc(t.clear) + '"' + (state.sq ? '' : ' hidden') + '>' +
        '<svg class="ico" aria-hidden="true"><use href="#i-x"/></svg></button>' +
    '</div>' +
    '<div id="sr-body"></div>';
}
function viewSearch() {
  $('view-search').innerHTML = searchHtml();
  var d = $('q-desk');
  if (d) d.value = state.sq;
  renderSearchBody();
}
function renderSearchBody() {
  var box = $('sr-body');
  if (!box) return;
  var t = T(), q = state.sq.trim(), clr = $('q-clear');
  if (clr) clr.hidden = !q;
  if (!state.loaded && !state.failed) { box.innerHTML = '<p class="loadline">' + esc(t.loading) + '</p>'; return; }
  if (state.failed && !state.titles.length) { box.innerHTML = offlineCard(); return; }
  if (!q) {
    box.innerHTML = '<div class="frame state" style="margin-top:12px"><span class="kick">SEARCH</span><b>' + esc(t.searchHint) +
      '</b><p>' + esc(t.searchHintLine) + '</p></div>';
    return;
  }
  var hits = searchTitles(q);
  if (!hits.length) {
    box.innerHTML = '<div class="frame state" style="margin-top:12px"><span class="kick">EMPTY</span><b>' +
      esc(t.searchNone) + '</b><p>' + esc(t.searchNoneLine) + '</p>' +
      '<button class="btn ghost" type="button" id="q-clear2">' + esc(t.clear) + '</button></div>';
    return;
  }
  box.innerHTML = '<div class="lbl" style="margin-top:14px"><b>' + esc(t.resultsLabel) + '</b>' +
    '<span class="chip" style="pointer-events:none">' + esc(num(hits.length)) + '</span></div>' + gridHtml(hits, true);
}
var sqT = null;
function goSearch(q, src) {
  q = String(q == null ? '' : q).trim();
  state.sq = q;
  var p = '#/' + state.lang + '/search' + searchQuery(q);
  if (parseRoute().view === 'search') {
    try { history.replaceState(null, '', p); } catch (e) { location.hash = p; }
    var d = $('q-desk'), m = $('q-page');
    if (d && src !== 'desk') d.value = q;
    if (m && src !== 'page') m.value = q;
    renderSearchBody();
  } else {
    location.hash = p;
  }
}
function onSearchInput(v, src) {
  clearTimeout(sqT);
  sqT = setTimeout(function () { goSearch(v, src); }, 220);
}

/* ---------- toast ---------- */
var toastTimer = null;
function toast(msg) {
  var el = $('toast');
  el.textContent = msg;
  el.setAttribute('data-show', '1');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () { el.removeAttribute('data-show'); }, 2200);
}

/* ---------- Firestore ---------- */
function fieldVal(f) {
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
function mapDoc(doc) {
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
    genres: g,
    updated: o.updatedAt || ''
  };
}
function loadLive() {
  var url = FS_TITLES + '?pageSize=100&key=' + encodeURIComponent(FIREBASE.apiKey);
  var ctl = ('AbortController' in window) ? new AbortController() : null;
  var timer = setTimeout(function () { if (ctl) ctl.abort(); }, 6000);
  return fetch(url, ctl ? { signal: ctl.signal } : {})
    .then(function (r) { clearTimeout(timer); if (!r.ok) throw new Error('http ' + r.status); return r.json(); })
    .then(function (j) {
      return (j.documents || []).map(mapDoc).filter(function (t) { return t.ar || t.en; })
        .sort(function (a, b) { return String(b.updated).localeCompare(String(a.updated)); });
    });
}
function load() {
  state.failed = false;
  loadLive().then(function (list) {
    state.titles = list;
    state.heroId = list.length ? list[0].id : null;
    state.loaded = true;
    render();
  }).catch(function () {
    state.titles = [];
    state.heroId = null;
    state.failed = true;
    state.loaded = true;
    render();
  });
}

/* ---------- events ---------- */
function bind() {
  $('theme-btn').addEventListener('click', function () {
    state.theme = state.theme === 'dark' ? 'light' : 'dark';
    applyTheme();
  });
  $('lang-btn').addEventListener('click', function () {
    var y = window.pageYOffset || 0;
    state.lang = state.lang === 'ar' ? 'en' : 'ar';
    var r = parseRoute();
    r.lang = state.lang;
    canon(r);
    applyLang();
    render();
    requestAnimationFrame(function () { window.scrollTo(0, y); });
  });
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
      doSignOut(); AUTH.msg = ''; updateAuthUI(); render(); route(); toast(T().signOut);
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
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if ($('chsheet').getAttribute('data-open') === '1') closeChSheet();
  });
  window.addEventListener('hashchange', route);
  window.addEventListener('scroll', rdScroll, { passive: true });
  window.addEventListener('resize', rdScroll);
  $('rd-pages').addEventListener('click', function () { if (RD) setChrome(!RD.chrome); });
  $('rd-pages').addEventListener('load', rdScroll, true);
  $('rd-chbtn').addEventListener('click', openChSheet);
  $('rd-copy').addEventListener('click', function () {
    if (RD && RD.ch) copyLink('/read/' + encodeURIComponent(RD.id) + '/' + encodeURIComponent(RD.ch.num));
  });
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
    var el = e.target.closest ? e.target.closest('[data-act],[data-genre],[data-fgenre],[data-stub],[data-clear],[data-retry],[data-search]') : null;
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
    if (act === 'list') {
      e.preventDefault();
      var id = el.getAttribute('data-id'), at = state.list.indexOf(id);
      if (at > -1) { state.list.splice(at, 1); toast(T().toastRemoved); }
      else { state.list.push(id); toast(T().toastAdded); }
      try { localStorage.setItem('kader.list', JSON.stringify(state.list)); } catch (err) {}
      if (ME.uid) {
        DOC = DOC || {}; DOC.lists = state.list.slice();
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

/* ============================================================
   stage 1: title page + reader, hash routed
   #/                 home
   #/title/<id>       title page  (id = the Firestore document id)
   #/read/<id>/<n>    reader      (n = the chapter number)
   #/genre/<key>      home, filtered by one genre
   ============================================================ */
var TCACHE = {}, CCACHE = {}, RD = null;

function storedLang() {
  try { return localStorage.getItem('kader.lang') === 'en' ? 'en' : 'ar'; } catch (e) { return 'ar'; }
}
/* every URL is #/<lang>/... so a copied link carries the language it was read in */
function L(p) { return BASE + '#/' + state.lang + (p || ''); }
function TP(id) { return titlePath(state.lang, id); }
/* a real path: <base><lang>/title/<id>/ (what the generated pages live at) */
function pathRoute() {
  var p = String(location.pathname || '');
  if (BASE && p.indexOf(BASE.replace(/^https?:\/\/[^\/]+/, '')) === 0) {
    p = p.slice(BASE.replace(/^https?:\/\/[^\/]+/, '').length);
  }
  p = p.replace(/index\.html$/, '').replace(/^\/+|\/+$/g, '');
  var m = p.match(/^(ar|en)\/title\/([^\/]+)$/);
  if (m) return { view: 'title', lang: m[1], id: decodeURIComponent(m[2]), real: true };
  return null;
}
function titlePath(lang, id) { return BASE + lang + '/title/' + encodeURIComponent(id) + '/'; }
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
function exQuery(ex) {
  var out = [];
  if (ex.genre) out.push('genre=' + encodeURIComponent(ex.genre));
  if (ex.status) out.push('status=' + encodeURIComponent(ex.status));
  if (ex.sort && ex.sort !== 'update') out.push('sort=' + encodeURIComponent(ex.sort));
  return out.length ? '?' + out.join('&') : '';
}
function searchQuery(q) { return q ? '?q=' + encodeURIComponent(q) : ''; }
function parseRoute() {
  var h = String(location.hash || '').replace(/^#/, '');
  var lang = null, m, qs = '', qi = h.indexOf('?');
  if (qi > -1) { qs = h.slice(qi + 1); h = h.slice(0, qi); }
  var Q = qsParse(qs);
  if ((m = h.match(/^\/(ar|en)(?=\/|$)/))) { lang = m[1]; h = h.slice(m[0].length); }
  if (!h) h = '/';
  if (h === '/' || h === 'top') return { view: 'home', lang: lang };
  if ((m = h.match(/^\/title\/([^\/]+)\/?$/))) return { view: 'title', id: decodeURIComponent(m[1]), lang: lang };
  if ((m = h.match(/^\/read\/([^\/]+)\/([^\/]+)\/?$/))) return { view: 'read', id: decodeURIComponent(m[1]), ch: decodeURIComponent(m[2]), lang: lang };
  if ((m = h.match(/^\/genre\/([^\/]+)\/?$/))) return { view: 'home', genre: decodeURIComponent(m[1]), lang: lang };
  if ((m = h.match(/^\/lists\/?$/))) return { view: 'lists', lang: lang };
  if ((m = h.match(/^\/explore\/?$/))) return { view: 'explore', lang: lang, ex: { genre: Q.genre || '', status: Q.status || '', sort: Q.sort || 'update' } };
  if ((m = h.match(/^\/search\/?$/))) return { view: 'search', lang: lang, sq: Q.q || '' };
  if ((m = h.match(/^\/account\/?$/))) return { view: 'account', lang: lang };
  if (h === 'library' || h === 'ranked' || h === 'genres') return { view: 'home', anchor: h, lang: lang };
  return { view: 'home', lang: lang };
}
function pathFor(r) {
  var lg = r.lang || state.lang;
  if (r.view === 'title') return '#/' + lg + '/title/' + encodeURIComponent(r.id);
  if (r.view === 'read') return '#/' + lg + '/read/' + encodeURIComponent(r.id) + '/' + encodeURIComponent(r.ch);
  if (r.view === 'lists') return '#/' + lg + '/lists';
  if (r.view === 'account') return '#/' + lg + '/account';
  if (r.view === 'explore') return '#/' + lg + '/explore' + exQuery(r.ex || state.ex);
  if (r.view === 'search') return '#/' + lg + '/search' + searchQuery(r.sq == null ? state.sq : r.sq);
  if (r.view === 'home' && r.genre) return '#/' + lg + '/genre/' + encodeURIComponent(r.genre);
  return '#/' + lg;
}
/* write the canonical URL (language included) without adding a history entry */
function canon(r) {
  if (r.view === 'title' && r.id) {
    var tp = titlePath(r.lang || state.lang, r.id);
    if (location.href.split('#')[0] === tp) { if (location.hash) history.replaceState(null, '', tp); return; }
    try { history.replaceState(null, '', tp); return; } catch (e) {}
    if (location.hash !== '#/' + (r.lang || state.lang) + '/title/' + encodeURIComponent(r.id)) {
      location.hash = '#/' + (r.lang || state.lang) + '/title/' + encodeURIComponent(r.id);
    }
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

function fsGet(url, ms) {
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

function getTitle(id) {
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
function getChapters(id) {
  if (CCACHE[id]) return Promise.resolve(CCACHE[id]);
  return fsGet(chsUrl(id)).then(function (j) {
    var list = (j.documents || []).map(mapChapter).sort(function (a, b) {
      return a.v === b.v ? String(a.id).localeCompare(String(b.id)) : a.v - b.v;
    });
    CCACHE[id] = list;
    return list;
  });
}
function findChapter(list, key) {
  var k = String(key);
  for (var i = 0; i < list.length; i++) if (list[i].num === k || list[i].id === k) return list[i];
  return null;
}

/* ---------- reading state (no accounts yet: it lives in this browser) ---------- */
function readState() {
  try { return JSON.parse(localStorage.getItem('kader.read') || '{}') || {}; } catch (e) { return {}; }
}
function isRead(id, num) { var m = readState(); return !!(m[id] && m[id][num]); }
function setRead(id, num, page) {
  var m = readState();
  m[id] = m[id] || {};
  if (!m[id][num] || page > m[id][num]) m[id][num] = page || 1;
  try { localStorage.setItem('kader.read', JSON.stringify(m)); } catch (e) {}
}
function lastFor(id) {
  var l = lastRead();
  return l && l.id === id ? l : null;
}
function chName(c) {
  return state.lang === 'ar' ? (c.name || c.nameEn || '') : (c.nameEn || c.name || '');
}
function chLabel(c) { return T().chWord + ' ' + c.num; }
function fmtDate(v) {
  if (!v) return '';
  var m = String(v).match(/^(\d{4})-(\d{2})-(\d{2})/);
  return m ? m[1] + '-' + m[2] + '-' + m[3] : '';
}
function absLink(path) { return String(location.href).split('#')[0] + '#' + path; }
function copyText(txt) {
  if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(txt);
  return new Promise(function (res, rej) {
    try {
      var ta = document.createElement('textarea');
      ta.value = txt; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.top = '-1000px'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      var ok = document.execCommand('copy');
      document.body.removeChild(ta);
      ok ? res() : rej(new Error('copy'));
    } catch (e) { rej(e); }
  });
}
function copyLink(path, absolute) {
  var p = String(path || ''), url;
  if (/^(https?|file):/.test(p) || absolute) url = p;
  else {
    p = p.replace(/^#/, '');
    if (p.charAt(0) !== '/') p = '/' + p;
    url = location.href.split('#')[0] + '#' + p;
  }
  copyText(url).then(function () { toast(T().copied); }, function () { toast(T().copyFail); });
}


/* ============================================================
   accounts + lists (stage 2): Firebase Auth over REST, no SDK
   ============================================================ */
var IDP = 'https://identitytoolkit.googleapis.com/v1/accounts:';
var TOKURL = 'https://securetoken.googleapis.com/v1/token?key=';
var SESS = 'kader.session';
var DOC_EXISTS = false;
var ME = { uid: '', email: '', name: '', idToken: '', refresh: '', exp: 0 };
var DOC = null;
var AUTH = { mode: 'in', busy: false, msg: '', ok: false, gBusy: false, code: '' };

function idp(path, body) {
  return fetch(IDP + path + '?key=' + encodeURIComponent(FIREBASE.apiKey), {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body)
  }).then(function (r) {
    return r.json().then(function (j) {
      if (!r.ok) throw new Error((j && j.error && j.error.message) || ('HTTP ' + r.status));
      return j;
    });
  });
}
/* ---------- Google sign-in ----------
   The Firebase JS SDK is fetched only when the Google button is tapped, so a
   visitor who signs in with a password downloads nothing extra. Email and
   password keep using the REST calls above; this only replaces the popup. */
var FB_SDK = null, FB_VER = '11.6.0';
function loadFb() {
  if (FB_SDK) return FB_SDK;
  var base = 'https://www.gstatic.com/firebasejs/' + FB_VER + '/';
  FB_SDK = Promise.all([import(base + 'firebase-app.js'), import(base + 'firebase-auth.js')])
    .then(function (m) {
      var app = m[0].initializeApp({
        apiKey: FIREBASE.apiKey,
        authDomain: FIREBASE.authDomain,
        projectId: FIREBASE.projectId
      });
      return { auth: m[1].getAuth(app), m: m[1] };
    });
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
function doGoogle() {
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
        displayName: u.displayName || ''
      });
    });
  }).then(function () {
    AUTH.busy = false; AUTH.gBusy = false; AUTH.msg = ''; AUTH.ok = false; AUTH.code = '';
    updateAuthUI(); render(); route();
  }).catch(function (e) {
    AUTH.busy = false; AUTH.gBusy = false; AUTH.ok = false;
    var code = (e && e.code) || '';
    AUTH.msg = gErr(code) || (code ? t.errGOther : t.errGNetwork);
    AUTH.code = code;
    viewAccount();
  });
}
function authErr(code) {
  var t = T(), map = {
    EMAIL_EXISTS: t.errEmailExists, EMAIL_NOT_FOUND: t.errNoUser, INVALID_PASSWORD: t.errBadPass,
    INVALID_LOGIN_CREDENTIALS: t.errBadPass, INVALID_EMAIL: t.errBadEmail, WEAK_PASSWORD: t.errWeak,
    MISSING_PASSWORD: t.errWeak, TOO_MANY_ATTEMPTS_TRY_LATER: t.errMany, USER_DISABLED: t.errDisabled
  };
  return map[code] || t.errGeneric;
}
function loadSession() {
  try {
    var s = JSON.parse(localStorage.getItem(SESS) || 'null');
    if (s && s.refresh) { ME.uid = s.uid || ''; ME.email = s.email || ''; ME.name = s.name || ''; ME.idToken = s.idToken || ''; ME.refresh = s.refresh; ME.exp = s.exp || 0; }
  } catch (e) {}
}
function saveSession() {
  try { localStorage.setItem(SESS, JSON.stringify(ME)); } catch (e) {}
}
function clearSession() {
  try { localStorage.removeItem(SESS); } catch (e) {}
  ME = { uid: '', email: '', name: '', idToken: '', refresh: '', exp: 0 };
  DOC = null;
}
function token() {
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
function userUrl(uid) {
  return 'https://firestore.googleapis.com/v1/projects/' + FIREBASE.projectId +
    '/databases/(default)/documents/users/' + encodeURIComponent(uid) + '?key=' + encodeURIComponent(FIREBASE.apiKey);
}
function mapUser(j) {
  var f = j.fields || {}, o = {}, k;
  for (k in f) o[k] = fieldVal(f[k]);
  return { name: o.name || '', email: o.email || '', createdAt: o.createdAt || '', lists: (o.lists || []).slice(), progress: o.progress || {} };
}
function fsErr(status, body) {
  var code = '', msg = '';
  try { var j = JSON.parse(body); code = (j.error && j.error.status) || ''; msg = (j.error && j.error.message) || ''; } catch (e) {}
  return 'HTTP ' + status + (code ? ' ' + code : '') + (msg ? ': ' + msg : '');
}
function loadDoc() {
  return token().then(function (tk) {
    return fetch(userUrl(ME.uid), { headers: { Authorization: 'Bearer ' + tk } });
  }).then(function (r) {
    if (r.status === 404) { DOC_EXISTS = false; return null; }
    if (!r.ok) return r.text().then(function (b) { DOC_EXISTS = false; throw new Error(fsErr(r.status, b)); });
    DOC_EXISTS = true;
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
function putDoc() {
  var d = DOC || {}, create = !DOC_EXISTS;
  var f = {
    name: { stringValue: d.name || '' },
    email: { stringValue: d.email || ME.email || '' },
    createdAt: { stringValue: d.createdAt || new Date().toISOString() },
    lists: { arrayValue: { values: (d.lists || []).map(function (x) { return { stringValue: x }; }) } },
    progress: { mapValue: { fields: progFields(d.progress || {}) } }
  };
  /* the live rule asks for uid and role on create, and forbids them in an
     update's affected keys, so they go in the mask only when the document is new */
  var mask = ['name', 'email', 'createdAt', 'lists', 'progress'];
  if (create) {
    f.uid = { stringValue: ME.uid };
    f.role = { stringValue: 'user' };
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
    DOC_EXISTS = true;
    return true;
  });
}
function syncDoc() {
  return putDoc().then(function () {
    state.noSync = false; state.syncErr = '';
  }).catch(function (e) {
    state.noSync = true; state.syncErr = String((e && e.message) || e);
    if (document.body.getAttribute('data-view') === 'account') viewAccount();
  });
}
function newestProgress(prog) {
  var best = null, k;
  for (k in (prog || {})) {
    var p = prog[k];
    if (!best || (p.at || 0) > (best.p.at || 0)) best = { id: k, p: p };
  }
  return best;
}
function mergeLocal() {
  DOC = DOC || {};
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
function onAuth(j) {
  ME.uid = j.localId; ME.email = j.email; ME.idToken = j.idToken; ME.refresh = j.refreshToken;
  ME.exp = Date.now() + (parseInt(j.expiresIn, 10) || 3600) * 1000;
  ME.name = j.displayName || '';
  saveSession();
  return loadDoc().then(function (d) {
    DOC = d || { name: ME.name, email: ME.email, createdAt: new Date().toISOString(), lists: [], progress: {} };
    if (!DOC.name) DOC.name = ME.name || (ME.email ? ME.email.split('@')[0] : '');
    mergeLocal();
    return syncDoc();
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
function doSignOut() { clearSession(); state.list = []; try { localStorage.removeItem('kader.list'); } catch (e) {} }

/* ---------- account view ---------- */
function authFormHtml() {
  var t = T(), m = AUTH.mode;
  return '<div class="auth"><div class="frame">' +
      '<div class="authtabs">' +
        '<button type="button" data-auth-tab="in" class="' + (m === 'in' ? 'on' : '') + '">' + esc(t.signIn) + '</button>' +
        '<button type="button" data-auth-tab="up" class="' + (m === 'up' ? 'on' : '') + '">' + esc(t.signUp) + '</button>' +
      '</div>' +
      '<div class="in">' +
        (m === 'up'
          ? '<div class="field"><label for="f-name">' + esc(t.nameField) + '</label><input id="f-name" type="text" autocomplete="name" maxlength="40"></div>'
          : '') +
        '<div class="field"><label for="f-email">' + esc(t.emailField) + '</label>' +
          '<input id="f-email" type="email" autocomplete="email" inputmode="email" dir="ltr"></div>' +
        '<div class="field"><label for="f-pass">' + esc(t.passField) + '</label>' +
          '<input id="f-pass" type="password" autocomplete="' + (m === 'up' ? 'new-password' : 'current-password') + '" dir="ltr"></div>' +
        (m === 'up'
          ? '<div class="field"><label for="f-pass2">' + esc(t.pass2Field) + '</label>' +
            '<input id="f-pass2" type="password" autocomplete="new-password" dir="ltr"></div>'
          : '') +
        '<button class="btn solid" type="button" id="auth-go">' + esc(m === 'up' ? t.signUp : t.signIn) + '</button>' +
        (AUTH.msg ? '<p class="msg ' + (AUTH.ok ? 'ok' : 'bad') + '">' + esc(AUTH.msg) + '</p>' : '') +
        (AUTH.code ? '<p class="sync-err" dir="ltr">' + esc(AUTH.code) + '</p>' : '') +
        '<div class="orsep"><span>' + esc(t.orLine) + '</span></div>' +
        '<button class="btn ghost gbtn" type="button" id="auth-google"' + (AUTH.busy ? ' disabled' : '') + '>' +
          '<span class="gbadge" aria-hidden="true">G</span>' +
          '<span>' + esc(AUTH.gBusy ? t.gWorking : t.googleBtn) + '</span></button>' +
        '<div class="alt">' + (m === 'in'
          ? '<button type="button" id="auth-reset">' + esc(t.resetPass) + '</button>'
          : esc(t.authNote)) + '</div>' +
      '</div></div></div>';
}
function displayName() {
  if (DOC && DOC.name) return DOC.name;
  if (ME.email) return ME.email.split('@')[0];
  return T().noName;
}
function accountHtml() {
  var t = T();
  if (!ME.uid) return '<div class="lbl" style="margin-top:16px"><b>' + esc(t.accountLabel) + '</b></div>' + authFormHtml();
  var ini = displayName().trim().charAt(0).toUpperCase();
  var since = DOC && DOC.createdAt ? String(DOC.createdAt).slice(0, 10) : '';
  var n = ((DOC && DOC.lists) ? DOC.lists : (state.list || [])).length;
  return '<div class="lbl" style="margin-top:16px"><b>' + esc(t.accountLabel) + '</b></div>' +
    '<div class="frame" style="margin-top:12px"><div class="who">' +
      '<span class="av">' + esc(ini) + '</span>' +
      '<span><b>' + esc(displayName()) + '</b><small>' + esc(ME.email) + '</small>' +
        (since ? '<small>' + esc(t.memberSince) + ' ' + esc(since) + '</small>' : '') + '</span>' +
      '<span class="acts"><button class="btn ghost" type="button" id="auth-out">' + esc(t.signOut) + '</button></span>' +
    '</div></div>' +
    '<div class="lbl" style="margin-top:22px"><b>' + esc(t.listsLabel) + '</b>' +
      (n ? ' <span class="chip" style="pointer-events:none">' + esc(num(n)) + '</span>' : '') + '</div>' +
    '<p style="color:var(--dim);font-size:12.5px;margin-top:8px">' + esc(t.listsHint) + '</p>' +
    '<a class="btn ghost" href="' + L('/lists') + '" style="margin-top:12px">' + esc(t.openLists) + '</a>' +
    (state.syncErr
      ? '<p class="msg bad" style="margin-top:14px">' + esc(t.syncFail) + '</p>' +
        '<p class="sync-err" dir="ltr">' + esc(state.syncErr) + '</p>'
      : (state.noSync ? '<p class="msg bad" style="margin-top:14px">' + esc(t.syncLocal) + '</p>' : ''));
}
function viewAccount() {
  $('view-account').innerHTML = accountHtml();
}
function readForm() {
  var e = $('f-email'), p = $('f-pass'), n = $('f-name'), p2 = $('f-pass2');
  return { email: e ? e.value.trim() : '', pass: p ? p.value : '', name: n ? n.value.trim() : '', pass2: p2 ? p2.value : '' };
}
function submitAuth() {
  if (AUTH.busy) return;
  var f = readForm(), t = T();
  if (!f.email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.email)) { AUTH.msg = t.errBadEmail; AUTH.ok = false; viewAccount(); return; }
  if (!f.pass || f.pass.length < 6) { AUTH.msg = t.errWeak; AUTH.ok = false; viewAccount(); return; }
  if (AUTH.mode === 'up' && f.pass2 !== f.pass) { AUTH.msg = t.errPassMatch; AUTH.ok = false; viewAccount(); return; }
  AUTH.busy = true; AUTH.msg = t.working; AUTH.ok = true; viewAccount();
  var p = AUTH.mode === 'up' ? doSignUp(f.email, f.pass, f.name) : doSignIn(f.email, f.pass);
  p.then(function () {
    AUTH.busy = false; AUTH.msg = ''; AUTH.ok = false;
    updateAuthUI(); render(); route();
  }).catch(function (err) {
    AUTH.busy = false; AUTH.ok = false;
    AUTH.msg = authErr(String(err.message || err));
    viewAccount();
  });
}
function submitReset() {
  var f = readForm(), t = T();
  if (!f.email) { AUTH.msg = t.errBadEmail; AUTH.ok = false; viewAccount(); return; }
  AUTH.busy = true; AUTH.msg = t.working; AUTH.ok = true; viewAccount();
  doReset(f.email).then(function () {
    AUTH.busy = false; AUTH.ok = true; AUTH.msg = t.resetSent; viewAccount();
  }).catch(function (err) {
    AUTH.busy = false; AUTH.ok = false; AUTH.msg = authErr(String(err.message || err)); viewAccount();
  });
}

/* ---------- my lists ---------- */
function listsHtml() {
  var t = T();
  var ids = (DOC && DOC.lists) ? DOC.lists : (state.list || []);
  var items = ids.map(function (id) { return byId(id) || TCACHE[id]; }).filter(Boolean);
  var head = '<div class="lbl" style="margin-top:16px"><b>' + esc(t.listsLabel) + '</b>' +
    (items.length ? ' <span class="chip" style="pointer-events:none">' + esc(num(items.length)) + '</span>' : '') + '</div>';
  if (!items.length) {
    return head + '<div class="frame state" style="margin-top:12px"><span class="kick">EMPTY</span><b>' + esc(t.listsEmpty) +
      '</b><p>' + esc(t.listsEmptyLine) + '</p><a class="btn ghost" href="' + L('/') + '">' + esc(t.backHome) + '</a></div>';
  }
  var cards = items.map(function (it) {
    return '<div class="card3">' +
        '<a href="' + TP(it.id) + '"><span class="art">' + (it.cover ? '<img src="' + esc(it.cover) + '" alt="' + esc(name(it)) + '" loading="lazy" width="300" height="450">' : '') + '</span>' +
          '<span class="nm">' + esc(name(it)) + '</span></a>' +
        '<button class="rm" type="button" data-act="list" data-id="' + esc(it.id) + '" aria-label="' + esc(t.remove + ' ' + name(it)) + '">' +
          '<svg class="ico" aria-hidden="true"><use href="#i-x"/></svg><span>' + esc(t.remove) + '</span></button>' +
      '</div>';
  }).join('');
  return head + '<div class="grid3" style="margin-top:12px">' + cards + '</div>';
}
function viewLists() {
  $('view-lists').innerHTML = listsHtml();
}
function updateAuthUI() {
  var b = $('user-btn');
  if (!b) return;
  var on = !!ME.uid;
  b.classList.toggle('on', on);
  b.setAttribute('aria-label', on ? displayName() : T().accountLabel);
  $('user-mark').innerHTML = on
    ? '<span class="ini">' + esc(displayName().trim().charAt(0).toUpperCase()) + '</span>'
    : '<svg class="ico" aria-hidden="true"><use href="#i-user"/></svg>';
}

/* ---------- page title + share card ---------- */
var META0 = { title: 'كادر / KADER', desc: 'كادر: منصة مانجا عربية. KADER: an Arabic manga library.' };
function setMeta(title, desc) {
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
  show('view-explore', name === 'explore');
  show('view-search', name === 'search');
  if (name !== 'read' && RD) { RD = null; $('rd-pages').innerHTML = ''; }
}
function route() {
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
  }
  closeChSheet();
  canon(r);
}
function renderActive() {
  var r = parseRoute();
  if (r.view === 'title') viewTitle(r.id, true);
  else if (r.view === 'read') viewReader(r.id, r.ch, true);
  else if (r.view === 'lists') viewLists();
  else if (r.view === 'account') viewAccount();
  else if (r.view === 'explore') viewExplore();
  else if (r.view === 'search') viewSearch();
}
function openReader(id) {
  getChapters(id).then(function (chs) {
    if (!chs.length) { toast(T().noChapters); go(L('/title/' + encodeURIComponent(id))); return; }
    var last = lastFor(id), num = null;
    if (last && findChapter(chs, String(last.chapter))) num = String(last.chapter);
    if (!num) num = chs[0].num;
    go(L('/read/' + encodeURIComponent(id) + '/' + encodeURIComponent(num)));
  }).catch(function () { toast(T().noChapters); });
}
function go(hash) {
  if (String(location.hash) === hash) route(); else location.hash = hash;
}

/* ---------- title page ---------- */
function titlePageHtml(t, chs) {
  var tt = T(), id = t.id, nm = name(t) || id, other = state.lang === 'ar' ? (t.en || '') : (t.ar || '');
  var d = desc(t);
  if (d && d.trim().length < 5) d = '';
  var last = lastFor(id);
  var resume = last && findChapter(chs, String(last.chapter));
  var first = chs.length ? chs[0] : null;
  var target = resume || first;
  var readHref = target ? L('/read/' + encodeURIComponent(id) + '/' + encodeURIComponent(target.num)) : '';
  var selfPath = titlePath(state.lang, id);
  var inList = state.list.indexOf(id) > -1;
  var meta = '<div class="chips">' +
      '<span>' + esc(typeLabel(t)) + '</span>' +
      '<span>' + esc(statusLabel(t)) + '</span>' +
      (t.year ? '<span class="n">' + esc(t.year) + '</span>' : '') +
      (t.rating ? '<span class="n">&#9733; ' + esc(t.rating) + '</span>' : '') +
      '<span class="n">' + esc(chs.length || t.ch || 0) + ' ' + esc(tt.chapters) + '</span>' +
    '</div>';
  var genres = (t.genres || []).map(function (g) {
    return '<a href="' + L('/genre/' + encodeURIComponent(g)) + '">' + esc(gname(g)) + '</a>';
  }).join('');
  var rows = chs.slice().reverse().map(function (c) {
    var rd = isRead(id, c.num), when = fmtDate(c.at);
    return '<a class="r' + (rd ? ' read' : '') + '" href="' + L('/read/' + encodeURIComponent(id) + '/' + encodeURIComponent(c.num)) + '">' +
        '<span class="rn n">' + esc(c.num) + '</span>' +
        '<span class="t"><b>' + esc(chName(c) || chLabel(c)) + '</b>' +
          '<small>' + (when ? when : '') + (c.pages.length ? (when ? ' &middot; ' : '') + c.pages.length + ' ' + esc(tt.pageWord) : '') + '</small></span>' +
        '<span class="mk" aria-hidden="true"></span>' +
      '</a>';
  }).join('');
  var chBlock = chs.length
    ? '<div class="rows chlist">' + rows + '</div>'
    : '<div class="frame state"><span class="kick">EMPTY</span><b>' + esc(tt.noChapters) + '</b><p>' + esc(tt.noChaptersLine) + '</p></div>';
  return '<a class="back" href="' + L('/') + '">' +
      '<svg class="ico flip" aria-hidden="true"><use href="#i-chev"/></svg>' + esc(tt.back) + '</a>' +
    '<article class="tpage">' +
      '<div class="tcover">' + (t.cover ? '<img src="' + esc(t.cover) + '" alt="' + esc(nm) + '" width="300" height="450" fetchpriority="high">' : '') + '</div>' +
      '<div class="thead">' +
        '<h1>' + esc(nm) + '</h1>' +
        (other ? '<p class="tsub">' + esc(other) + '</p>' : '') +
        meta +
        (t.author ? '<p class="tauthor"><b>' + esc(tt.authorLabel) + '</b>' + esc(t.author) + '</p>' : '') +
      '</div>' +
      '<div class="tbody">' +
        (d ? '<p class="tdesc">' + esc(d) + '</p>' : '') +
        (genres ? '<div class="chips">' + genres + '</div>' : '') +
        '<div class="tacts">' +
          (target
            ? '<a class="btn solid" href="' + readHref + '"><svg class="ico" aria-hidden="true"><use href="#i-play"/></svg>' + esc(resume ? tt.resumeCh : tt.readNow) + '</a>'
            : '<span class="quiet">' + esc(tt.noChapters) + '</span>') +
          '<button class="btn ghost" type="button" data-act="list" data-id="' + esc(id) + '">' + esc(inList ? tt.inList : tt.addList) + '</button>' +
          '<button class="btn ghost" type="button" data-act="copy" data-url="' + esc(titlePath(state.lang, id)) + '">' +
            '<svg class="ico" aria-hidden="true"><use href="#i-copy"/></svg>' + esc(tt.copyLink) + '</button>' +
        '</div>' +
      '</div>' +
    '</article>' +
    '<section class="tsec"><div class="lbl"><b>' + esc(tt.chaptersLabel) + '</b></div>' + chBlock + '</section>';
}
function viewTitle(id, keepScroll) {
  var box = $('view-title');
  if (!keepScroll) box.innerHTML = '<div class="frame state"><span class="kick">' + esc(T().loading) + '</span></div>';
  Promise.all([getTitle(id), getChapters(id).catch(function () { return []; })])
    .then(function (res) {
      var t = res[0];
      box.innerHTML = titlePageHtml(t, res[1]);
      var d = desc(t);
      setMeta((name(t) || t.id) + ' — كادر', d && d.trim().length > 4 ? d : META0.desc);
      if (!keepScroll) window.scrollTo(0, 0);
    })
    .catch(function () {
      box.innerHTML = '<div class="frame state"><span class="kick">404</span><b>' + esc(T().notFound) + '</b>' +
        '<p>' + esc(T().notFoundLine) + '</p><a class="btn ghost" href="' + L('/') + '">' + esc(T().backHome) + '</a></div>';
    });
}

/* ---------- reader ---------- */
function setChrome(on) {
  if (!RD) return;
  RD.chrome = on;
  $('rdtop').classList.toggle('off', !on);
  $('rd-count').classList.toggle('off', !on);
}
function saveProgress() {
  if (!RD || !RD.ch) return;
  clearTimeout(RD.saveT);
  RD.saveT = setTimeout(function () {
    if (!RD || !RD.ch) return;
    var rec = { id: RD.id, title: name(RD.t), cover: RD.t.cover || '', chapter: RD.ch.num, page: RD.page || 1, total: RD.total || 0, at: Date.now() };
    try { localStorage.setItem('kader.last', JSON.stringify(rec)); } catch (e) {}
    setRead(RD.id, RD.ch.num, RD.page || 1);
    if (ME.uid) {
      DOC = DOC || {}; DOC.progress = DOC.progress || {};
      DOC.progress[RD.id] = { chapter: RD.ch.num, page: RD.page || 1, total: RD.total || 0, at: rec.at };
      syncDoc();
    }
  }, 300);
}
function rdScroll() {
  if (!RD || document.body.getAttribute('data-view') !== 'read') return;
  var y = window.pageYOffset || document.documentElement.scrollTop || 0;
  var max = document.documentElement.scrollHeight - window.innerHeight;
  var pct = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
  $('rd-prog').style.width = (pct * 100).toFixed(2) + '%';
  var imgs = $('rd-pages').children, line = window.innerHeight * 0.45, idx = 0;
  for (var i = 0; i < imgs.length; i++) {
    if (imgs[i].getBoundingClientRect().top <= line) idx = i + 1;
  }
  if (idx && idx !== RD.page) {
    RD.page = idx;
    $('rd-count').textContent = idx + ' / ' + RD.total;
    saveProgress();
  }
  var dy = y - RD.lastY;
  if (Math.abs(dy) > 8) {
    if (dy > 0 && y > 40) setChrome(false);
    else if (dy < 0) setChrome(true);
    RD.lastY = y;
  }
}
function restorePage(n) {
  var pages = $('rd-pages').children;
  if (!pages.length || n < 2 || n > pages.length) return;
  var tries = 0;
  var tick = function () {
    var el = pages[n - 1];
    if (!el) return;
    var top = el.getBoundingClientRect().top + (window.pageYOffset || 0);
    window.scrollTo(0, Math.max(0, top - 8));
    if (++tries < 12) setTimeout(tick, 140);
  };
  tick();
}
function viewReader(id, chKey, keepScroll) {
  var box = $('rd-pages');
  if (!keepScroll) box.innerHTML = '';
  Promise.all([getTitle(id), getChapters(id)]).then(function (res) {
    var t = res[0], chs = res[1], ch = findChapter(chs, chKey);
    if (!ch) {
      box.innerHTML = '<div class="frame state" style="margin:70px 16px 0"><span class="kick">404</span><b>' + esc(T().chMissing) +
        '</b><p>' + esc(T().chMissingLine) + '</p><a class="btn ghost" href="' + L('/title/' + encodeURIComponent(id)) + '">' + esc(T().chaptersLabel) + '</a></div>';
      $('rd-name').innerHTML = '<b>' + esc(name(t)) + '</b><span>' + esc(T().chMissing) + '</span>';
      $('rd-nav').innerHTML = '';
      return;
    }
    var idx = chs.indexOf(ch), prev = idx > 0 ? chs[idx - 1] : null, next = idx < chs.length - 1 ? chs[idx + 1] : null;
    var saved = readState()[id] && readState()[id][ch.num];
    RD = { id: id, t: t, ch: ch, chs: chs, total: ch.pages.length, page: 0, lastY: 0, chrome: true, saveT: null };
    $('rd-name').innerHTML = '<b>' + esc(name(t)) + '</b><span>' + esc(chLabel(ch)) + '</span>';
    $('rd-back').setAttribute('href', L('/title/' + encodeURIComponent(id)));
    $('rd-count').textContent = '1 / ' + (ch.pages.length || 0);
    $('rd-prog').style.width = '0%';
    setChrome(true);
    if (ch.pages.length) {
      box.innerHTML = ch.pages.map(function (u, i) {
        return '<img src="' + esc(u) + '" alt="" ' + (i < 2 ? '' : 'loading="lazy" ') + 'decoding="async">';
      }).join('');
      /* hold the page box at the first page's ratio so lazy pages do not jump the layout */
      var first = box.querySelector('img');
      var ratio = function () {
        if (first && first.naturalWidth && first.naturalHeight) {
          box.style.setProperty('--pgr', (first.naturalWidth / first.naturalHeight).toFixed(4));
          rdScroll();
        }
      };
      if (first) { if (first.complete) ratio(); else first.addEventListener('load', ratio); }
    } else {
      box.innerHTML = '<div class="frame state" style="margin:70px 16px 0"><span class="kick">EMPTY</span><b>' + esc(T().noPages) +
        '</b><p>' + esc(T().noPagesLine) + '</p><a class="btn ghost" href="' + L('/title/' + encodeURIComponent(id)) + '">' + esc(T().chaptersLabel) + '</a></div>';
    }
    var nav = '';
    nav += prev ? '<a class="btn ghost" href="' + L('/read/' + encodeURIComponent(id) + '/' + encodeURIComponent(prev.num)) + '">' + esc(T().prevCh) + '</a>'
                 : '<span class="btn ghost off">' + esc(T().prevCh) + '</span>';
    nav += next ? '<a class="btn solid" href="' + L('/read/' + encodeURIComponent(id) + '/' + encodeURIComponent(next.num)) + '">' + esc(T().nextCh) + '</a>'
                : '<span class="btn ghost off">' + esc(T().nextCh) + '</span>';
    nav += '<button class="btn ghost" type="button" data-act="copy" data-path="/' + esc(state.lang) + '/read/' + esc(encodeURIComponent(id)) + '/' + esc(encodeURIComponent(ch.num)) + '">' +
      '<svg class="ico" aria-hidden="true"><use href="#i-copy"/></svg>' + esc(T().copyLink) + '</button>';
    nav += '<a class="btn ghost" href="' + L('/title/' + encodeURIComponent(id)) + '">' + esc(T().chaptersLabel) + '</a>';
    $('rd-nav').innerHTML = nav;
    setRead(id, ch.num, 1);
    if (!keepScroll) {
      window.scrollTo(0, 0);
      if (saved && saved > 1) restorePage(saved);
    }
    rdScroll();
  }).catch(function () {
    box.innerHTML = '<div class="frame state" style="margin:70px 16px 0"><span class="kick">OFFLINE</span><b>' + esc(T().errTitle) +
      '</b><p>' + esc(T().errLine) + '</p><a class="btn ghost" href="' + L('/') + '">' + esc(T().backHome) + '</a></div>';
  });
}

/* ---------- chapter list sheet ---------- */
function renderChSheet() {
  var tt = T();
  $('chsheet-title').textContent = tt.chList;
  if (!RD || !RD.chs.length) {
    $('chsheet-res').innerHTML = '<div class="empty">' + esc(tt.noChapters) + '</div>';
    return;
  }
  var rows = RD.chs.slice().reverse().map(function (c) {
    var on = c.num === RD.ch.num, rd = isRead(RD.id, c.num);
    return '<a class="r' + (on ? ' on' : '') + (rd ? ' read' : '') + '" href="' + L('/read/' + encodeURIComponent(RD.id) + '/' + encodeURIComponent(c.num)) + '">' +
        '<span class="rn n">' + esc(c.num) + '</span>' +
        '<span class="t"><b>' + esc(chName(c) || chLabel(c)) + '</b><small>' + esc(fmtDate(c.at) || '') + '</small></span>' +
        '<span class="mk" aria-hidden="true"></span></a>';
  }).join('');
  $('chsheet-res').innerHTML = '<div class="rows chlist">' + rows + '</div>';
}
function openChSheet() {
  renderChSheet();
  $('chsheet').setAttribute('data-open', '1');
}
function closeChSheet() {
  var el = $('chsheet');
  if (el) el.setAttribute('data-open', '0');
}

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
function boot() {
  if (staleShell()) return;
  STATIC_DOC = !!pathRoute();
  try { state.theme = localStorage.getItem('kader.theme') || state.theme; } catch (e) {}
  try { state.lang = localStorage.getItem('kader.lang') === 'en' ? 'en' : 'ar'; } catch (e) {}
  try { state.list = JSON.parse(localStorage.getItem('kader.list') || '[]') || []; } catch (e) {}
  if (!state.theme) state.theme = 'dark';
  loadSession();
  applyTheme();
  bind();
  updateAuthUI();
  render();     /* the chrome first, then the real data when it arrives */
  route();      /* and whatever URL this page was opened on */
  load();
  if (ME.refresh) {
    loadDoc().then(function (d) {
      if (!d) return;
      DOC = d;
      ME.name = DOC.name || ME.name;
      state.list = (DOC.lists || []).slice();
      try { localStorage.setItem('kader.list', JSON.stringify(state.list)); } catch (e) {}
      updateAuthUI(); render(); route();
    }).catch(function () { clearSession(); updateAuthUI(); });
  }
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();
