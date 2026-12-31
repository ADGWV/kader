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
  $('hero-in').innerHTML =
    '<div class="txt">' +
      '<span class="tag">' + esc(t.featured) + ' //</span>' +
      '<h2 id="hero-title">' + esc(name(item)) + '</h2>' +
      '<div class="meta">' +
        '<span>' + esc(typeLabel(item)) + '</span>' +
        (item.ch ? '<span>' + chapterHtml(item) + '</span>' : '') +
        (item.rating ? '<span dir="ltr"><span class="n">★ ' + num(item.rating) + '</span></span>' : '') +
        '<span>' + esc(statusLabel(item)) + '</span>' +
        (item.year ? '<span dir="ltr"><span class="n">' + num(item.year) + '</span></span>' : '') +
      '</div>' +
      (hasDesc ? '<p>' + esc(d) + '</p>' : '') +
      '<div class="acts">' +
        '<button class="btn solid" type="button" data-act="read" data-id="' + esc(item.id) + '">' +
          '<svg class="ico" aria-hidden="true"><use href="#i-play"/></svg>' + esc(t.readNow) + '</button>' +
        '<button class="btn ghost" type="button" data-act="list" data-id="' + esc(item.id) + '" aria-pressed="' + (inList ? 'true' : 'false') + '">' +
          (inList ? esc(t.inList) : esc(t.addList)) + '</button>' +
      '</div>' +
    '</div>' +
    '<div class="cover">' + img + '</div>';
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
  last = { id: item.id, title: name(item), cover: item.thumb || item.cover, chapter: last.chapter, page: last.page, total: last.total };
  var total = last.total || 0, page = last.page || 0;
  var pct = total ? Math.max(0, Math.min(100, Math.round((page / total) * 100))) : 0;
  var segs = 20, filled = Math.round((pct / 100) * segs), html = '';
  for (var i = 0; i < segs; i++) html += '<i class="' + (i < filled - 1 ? 'f' : (i === filled - 1 ? 'c' : '')) + '"></i>';
  $('cont-in').innerHTML =
    '<div class="in">' +
      '<span class="tile">' + (last.cover ? '<img src="' + esc(last.cover) + '" alt="" loading="lazy" width="88" height="88">' : '') + '</span>' +
      '<span class="t">' +
        '<b>' + esc(last.title) + '</b>' +
        '<small>' + esc(t.chapter) + ' ' + nnum(last.chapter) + '، ' + esc(t.page) + ' ' + nnum(page) + ' ' + esc(t.of) + ' ' + nnum(total) + '</small>' +
        '<span class="blocks" aria-hidden="true">' + html + '</span>' +
      '</span>' +
      '<button class="sq" type="button" data-act="read" data-id="' + esc(last.id || '') + '" aria-label="' + esc(t.readNow) + '" style="width:40px;height:40px">' +
        '<svg class="ico" aria-hidden="true"><use href="#i-play"/></svg></button>' +
    '</div>';
}

function rowHtml(item) {
  var thumb = item.thumb || item.cover || item.wide || '';
  var meta = chapterHtml(item) + (item.ch ? ' · ' : '') + esc(statusLabel(item));
  return '<a class="r" href="#library" data-act="read" data-id="' + esc(item.id) + '">' +
      '<span class="tile">' + (thumb ? '<img src="' + esc(thumb) + '" alt="" loading="lazy" decoding="async" width="96" height="96">' : '') + '</span>' +
      '<span class="t"><b>' + esc(name(item)) + '</b><small>' + meta + '</small></span>' +
      '<span class="go"><svg class="ico flip" aria-hidden="true"><use href="#i-chev"/></svg></span>' +
    '</a>';
}

function visibleTitles(skipHero) {
  var q = state.query.trim().toLowerCase();
  return state.titles.filter(function (t) {
    if (skipHero && t.id === state.heroId) return false;
    if (state.genre && (t.genres || []).indexOf(state.genre) === -1) return false;
    if (!q) return true;
    var hay = [t.ar, t.en, t.dAr, t.dEn, (t.genres || []).map(gname).join(' '), (t.genres || []).join(' ')]
      .join(' ').toLowerCase();
    return hay.indexOf(q) > -1;
  });
}

function renderLibrary() {
  var list = visibleTitles(true);
  show('library', list.length > 0);
  if (!list.length) { $('lib-rows').innerHTML = ''; return; }
  $('lib-rows').innerHTML = list.map(rowHtml).join('');
}

function renderRanked() {
  var top = state.titles.slice().sort(function (a, b) { return (b.rating || 0) - (a.rating || 0); }).slice(0, 5);
  show('ranked', top.length >= 2);
  if (top.length < 2) { $('rank-rows').innerHTML = ''; return; }
  $('rank-rows').innerHTML = top.map(function (item, i) {
    var thumb = item.thumb || item.cover || item.wide || '';
    return '<a class="r" href="#ranked" data-act="read" data-id="' + esc(item.id) + '">' +
        '<span class="num" dir="ltr">' + esc(('0' + (i + 1)).slice(-2)) + '</span>' +
        '<span class="t"><b>' + esc(name(item)) + '</b><small>' + chapterHtml(item) + '</small></span>' +
        '<span class="tile">' + (thumb ? '<img src="' + esc(thumb) + '" alt="" loading="lazy" decoding="async" width="96" height="96">' : '') + '</span>' +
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
}

/* ---------- search sheet ---------- */
function renderSheet() {
  var q = state.query.trim(), box = $('sheet-res');
  if (!q) { box.innerHTML = '<div class="empty">' + esc(T().searchHint) + '</div>'; return; }
  var hits = visibleTitles(false);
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
    dAr: o.desc || o.descAr || '',
    dEn: o.descEn || '',
    cover: o.coverUrl || '',                                   /* portrait cover */
    wide: o.coverWideUrl || o.bannerUrl || o.coverWide || o.banner || '',   /* wide banner */
    thumb: o.thumbUrl || o.thumb || o.coverSquareUrl || '',    /* square thumb */
    ch: o.chaptersCount || 0,
    rating: typeof o.rating === 'number' ? Math.round(o.rating * 10) / 10 : (o.rating ? Number(o.rating) : null),
    status: o.status || '',
    year: o.year || '',
    type: o.type || 'manga',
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
    state.lang = state.lang === 'ar' ? 'en' : 'ar';
    render();
    if ($('sheet').getAttribute('data-open') === '1') renderSheet();
  });
  var sbtn = $('search-btn');
  if (sbtn) sbtn.addEventListener('click', openSheet);
  $('sheet-close').addEventListener('click', closeSheet);
  $('sheet').addEventListener('click', function (e) { if (e.target === $('sheet')) closeSheet(); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && $('sheet').getAttribute('data-open') === '1') closeSheet();
  });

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
      state.genre = null; renderNav(); renderGenres(); renderLibrary(); return;
    }
    if (el.hasAttribute('data-genre')) {
      var g = el.getAttribute('data-genre');
      state.genre = state.genre === g ? null : g;
      renderNav(); renderGenres(); renderLibrary();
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
      return;
    }
    if (act === 'read') { e.preventDefault(); closeSheet(); toast(T().toastSoon); }
  });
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
  load();
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();
