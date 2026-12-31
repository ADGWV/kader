'use strict';
/* ============================================================
   KADER / كادر - home page
   one file: the i18n dictionary, the Firestore read, all rendering.
   Nothing on this page is invented: every title comes from Firestore.
   ============================================================ */

/* ---------- Firebase (the project the current site uses) ---------- */
var FIREBASE = {
  projectId: 'vanitas-manga',
  apiKey: 'AIzaSyBsUgAqgBRuSdggBq706jXlJ_EM451B8hI'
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
var state = {
  lang: 'ar',
  theme: 'dark',
  titles: [],
  heroId: null,
  loaded: false,
  failed: false,
  query: '',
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
  var qd = $('q-desk'), qm = $('q-mob');
  if (qd) qd.placeholder = T().searchPh;
  if (qm) qm.placeholder = T().searchPh;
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
  $('tabbar').innerHTML =
    '<a class="tab on" href="#top"><svg class="ico" aria-hidden="true"><use href="#i-home"/></svg><span>' + esc(t.tabs.home) + '</span></a>' +
    '<a class="tab" href="#top" data-search="1"><svg class="ico" aria-hidden="true"><use href="#i-grid"/></svg><span>' + esc(t.tabs.explore) + '</span></a>' +
    '<a class="tab" href="#top" data-stub="lists"><svg class="ico" aria-hidden="true"><use href="#i-book"/></svg><span>' + esc(t.tabs.lists) + '</span></a>' +
    '<a class="tab" href="#top" data-stub="account"><svg class="ico" aria-hidden="true"><use href="#i-user"/></svg><span>' + esc(t.tabs.account) + '</span></a>';
  $('lbl-continue').innerHTML = '<b>' + esc(t.continueLabel) + '</b>';
  $('lbl-library').innerHTML = '<b>' + esc(t.libraryLabel) + '</b>' +
    (state.genre ? '<button type="button" class="chip" data-clear="1">' + esc(gname(state.genre)) +
      ' <span aria-hidden="true">×</span><span class="sr"> ' + esc(t.clear) + '</span></button>' : '');
  $('lbl-ranked').innerHTML = '<b>' + esc(t.rankedLabel) + '</b>';
  $('lbl-genres').innerHTML = '<b>' + esc(t.genresLabel) + '</b>';
  $('sys-state').textContent = state.failed ? t.sysLocal : t.sysOnline;
  $('sheet-title').textContent = t.searchBtn;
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
  var q = state.query.trim().toLowerCase();
  return state.titles.filter(function (t) {
    if (state.genre && (t.genres || []).indexOf(state.genre) === -1) return false;
    if (!q) return true;
    var hay = [t.ar, t.en, t.dAr, t.dEn, (t.genres || []).map(gname).join(' '), (t.genres || []).join(' ')]
      .join(' ').toLowerCase();
    return hay.indexOf(q) > -1;
  });
}

function renderLibrary() {
  var list = visibleTitles();
  var filtered = !!(state.genre || state.query.trim());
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

/* ---------- search sheet ---------- */
function renderSheet() {
  var q = state.query.trim(), box = $('sheet-res');
  if (!q) { box.innerHTML = '<div class="empty">' + esc(T().searchHint) + '</div>'; return; }
  var hits = visibleTitles();
  box.innerHTML = hits.length ? hits.map(rowHtml).join('') : '<div class="empty">' + esc(T().searchEmpty) + '</div>';
}
function openSheet() {
  $('sheet').setAttribute('data-open', '1');
  renderSheet();
  var m = $('q-mob');
  m.value = state.query;
  setTimeout(function () { m.focus(); }, 40);
}
function closeSheet() {
  $('sheet').setAttribute('data-open', '0');
  if (state.query) {
    state.query = '';
    $('q-mob').value = '';
    $('q-desk').value = '';
    renderLibrary();
  }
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
    if ($('sheet').getAttribute('data-open') === '1') renderSheet();
  });
  var sbtn = $('search-btn');
  if (sbtn) sbtn.addEventListener('click', openSheet);
  $('sheet-close').addEventListener('click', closeSheet);
  $('sheet').addEventListener('click', function (e) { if (e.target === $('sheet')) closeSheet(); });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if ($('chsheet').getAttribute('data-open') === '1') { closeChSheet(); return; }
    if ($('sheet').getAttribute('data-open') === '1') closeSheet();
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

  var qm = $('q-mob');
  qm.addEventListener('input', function () { state.query = qm.value; $('q-desk').value = qm.value; renderSheet(); });
  $('q-desk').addEventListener('input', function (e) { state.query = e.target.value; qm.value = e.target.value; renderLibrary(); });
  $('q-desk').addEventListener('keydown', function (e) {
    if (e.key === 'Enter') {
      state.query = e.target.value; renderLibrary();
      var lib = document.getElementById('library');
      if (lib && !lib.hasAttribute('hidden')) lib.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });

  document.addEventListener('click', function (e) {
    var el = e.target.closest ? e.target.closest('[data-act],[data-genre],[data-stub],[data-clear],[data-retry],[data-search]') : null;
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
    if (el.hasAttribute('data-search')) { e.preventDefault(); openSheet(); return; }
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
      renderHero();
      renderActive();
      return;
    }
    if (act === 'read') { e.preventDefault(); closeSheet(); openReader(el.getAttribute('data-id')); return; }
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
function parseRoute() {
  var h = String(location.hash || '').replace(/^#/, '');
  var lang = null, m;
  if ((m = h.match(/^\/(ar|en)(?=\/|$)/))) { lang = m[1]; h = h.slice(m[0].length); }
  if (!h) h = '/';
  if (h === '/' || h === 'top') return { view: 'home', lang: lang };
  if ((m = h.match(/^\/title\/([^\/]+)\/?$/))) return { view: 'title', id: decodeURIComponent(m[1]), lang: lang };
  if ((m = h.match(/^\/read\/([^\/]+)\/([^\/]+)\/?$/))) return { view: 'read', id: decodeURIComponent(m[1]), ch: decodeURIComponent(m[2]), lang: lang };
  if ((m = h.match(/^\/genre\/([^\/]+)\/?$/))) return { view: 'home', genre: decodeURIComponent(m[1]), lang: lang };
  if (h === 'library' || h === 'ranked' || h === 'genres') return { view: 'home', anchor: h, lang: lang };
  return { view: 'home', lang: lang };
}
function pathFor(r) {
  var lg = r.lang || state.lang;
  if (r.view === 'title') return '#/' + lg + '/title/' + encodeURIComponent(r.id);
  if (r.view === 'read') return '#/' + lg + '/read/' + encodeURIComponent(r.id) + '/' + encodeURIComponent(r.ch);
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
  if (location.href.split('#')[0] !== BASE) {
    try { history.replaceState(null, '', p); return; } catch (e) {}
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
  if (name !== 'read' && RD) { RD = null; $('rd-pages').innerHTML = ''; }
}
function route() {
  var r = pathRoute() || parseRoute();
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
  }
  closeChSheet();
  canon(pathRoute() || parseRoute());
}
function renderActive() {
  var r = parseRoute();
  if (r.view === 'title') viewTitle(r.id, true);
  else if (r.view === 'read') viewReader(r.id, r.ch, true);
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
    var rec = { id: RD.id, title: name(RD.t), cover: RD.t.cover || '', chapter: RD.ch.num, page: RD.page || 1, total: RD.total || 0 };
    try { localStorage.setItem('kader.last', JSON.stringify(rec)); } catch (e) {}
    setRead(RD.id, RD.ch.num, RD.page || 1);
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
function boot() {
  try { state.theme = localStorage.getItem('kader.theme') || state.theme; } catch (e) {}
  try { state.lang = localStorage.getItem('kader.lang') === 'en' ? 'en' : 'ar'; } catch (e) {}
  try { state.list = JSON.parse(localStorage.getItem('kader.list') || '[]') || []; } catch (e) {}
  if (!state.theme) state.theme = 'dark';
  applyTheme();
  bind();
  render();     /* the chrome first, then the real data when it arrives */
  route();      /* and whatever URL this page was opened on */
  load();
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();
