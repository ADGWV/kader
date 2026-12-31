'use strict';
/* ============================================================
   KADER / كادر - home page
   one file: i18n dictionary, sample data, Firestore read, render
   ============================================================ */

/* ---------- Firebase (same project as the current site) ---------- */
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
    brandSub: 'KADER',
    featured: 'مميز هذا الأسبوع',
    readNow: 'اقرأ الآن',
    addList: 'أضف لقوائمي',
    inList: 'في قوائمي',
    continueLabel: 'أكمل القراءة',
    libraryLabel: 'المكتبة',
    rankedLabel: 'الأعلى تقييمًا',
    genresLabel: 'التصنيفات',
    chapter: 'شابتر',
    chapters: 'شابتر',
    page: 'صفحة',
    of: 'من',
    statusOngoing: 'مستمر',
    statusCompleted: 'مكتمل',
    typeManga: 'مانجا',
    typeAnime: 'أنمي',
    searchPh: 'ابحث عن عنوان أو تصنيف',
    searchEmpty: 'لا نتائج مطابقة.',
    searchHint: 'اكتب للبحث في المكتبة',
    close: 'إغلاق',
    langBtn: 'English',
    themeBtn: 'تبديل الوضع',
    searchBtn: 'بحث',
    toastSoon: 'القارئ في البناء القادم',
    toastAccount: 'الحساب في البناء القادم',
    toastLists: 'قوائمك في البناء القادم',
    toastAdded: 'تمت الإضافة إلى قوائمك',
    toastRemoved: 'تمت الإزالة من قوائمك',
    footL: 'كادر',
    footR: 'EOF // KADER',
    demoNote: 'عناوين النماذج ظاهرة لأن قاعدة البيانات فيها عنوان واحد فقط الآن. أول ما تضيف عناوين تختفي.',
    filtered: 'تصفية',
    clear: 'إزالة التصفية'
  },
  en: {
    nav: { home: 'Home', library: 'Library', ranked: 'Top ranked', genres: 'Genres' },
    tabs: { home: 'Home', explore: 'Explore', lists: 'My lists', account: 'Account' },
    sysOnline: 'SYS:ONLINE', sysLocal: 'SYS:LOCAL',
    brandSub: 'كادر',
    featured: 'FEATURED THIS WEEK',
    readNow: 'Read now',
    addList: 'Add to my list',
    inList: 'In my list',
    continueLabel: 'CONTINUE READING',
    libraryLabel: 'LIBRARY',
    rankedLabel: 'TOP RANKED',
    genresLabel: 'GENRES',
    chapter: 'ch.',
    chapters: 'chapters',
    page: 'page',
    of: 'of',
    statusOngoing: 'Ongoing',
    statusCompleted: 'Completed',
    typeManga: 'Manga',
    typeAnime: 'Anime',
    searchPh: 'Search a title or a genre',
    searchEmpty: 'No matches.',
    searchHint: 'Type to search the library',
    close: 'Close',
    langBtn: 'العربية',
    themeBtn: 'Switch theme',
    searchBtn: 'Search',
    toastSoon: 'The reader lands in the next build',
    toastAccount: 'Account lands in the next build',
    toastLists: 'Your lists land in the next build',
    toastAdded: 'Added to your list',
    toastRemoved: 'Removed from your list',
    footL: 'KADER',
    footR: 'EOF // KADER',
    demoNote: 'Sample titles are shown because the database holds one title right now. They disappear as soon as you add more.',
    filtered: 'Filtered',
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
var ALIAS = { 'فانتازيا': 'fantasy', 'فانتازى': 'fantasy', 'خيال': 'fantasy', 'اثارة': 'action',
  'تشويق': 'mystery', 'بوليسي': 'mystery', 'رومنسي': 'romance', 'خيال علمى': 'scifi',
  'فانتازيا علمية': 'scifi', 'شريحة من الحياة': 'slice', 'حياة يومية': 'slice' };
/* accepts Arabic spellings, English names and collection keys */
function normGenre(x) {
  var v = String(x == null ? '' : x).trim().toLowerCase()
    .replace(/[\u0640]/g, '')
    .replace(/[\u0623\u0625\u0622]/g, '\u0627')
    .replace(/[\u0649]/g, '\u064a')
    .replace(/\s+/g, ' ');
  if (!v) return '';
  if (GENRES[v]) return v;
  if (ALIAS[v] && GENRES[ALIAS[v]]) return ALIAS[v];
  for (var k in GENRES) {
    if (normGenreStr(GENRES[k].ar) === v || GENRES[k].en.toLowerCase() === v) return k;
  }
  return v;
}
function normGenreStr(x) {
  return String(x).trim().toLowerCase().replace(/[\u0640]/g, '')
    .replace(/[\u0623\u0625\u0622]/g, '\u0627').replace(/[\u0649]/g, '\u064a');
}

/* ---------- sample content (same set as the mockups) ---------- */
var SAMPLE = [
  { id:'s-moon', ar:'ظل القمر', en:'Shadow of the Moon', cover:'assets/covers/moon.jpg', ch:124, rating:4.8, status:'ongoing', year:2024, genres:['fantasy','action'], type:'manga',
    dAr:'بعد سقوط المدينة الأخيرة، يكتشف ياسين أن ظله يتحرك وحده، ويرحل في عالم تحكمه الأقمار السبعة حيث كل ظل يخفي حكايته.',
    dEn:'After the last city falls, Yassin finds his shadow moving on its own, and crosses a world ruled by seven moons where every shadow hides a story.' },
  { id:'s-dawn', ar:'سيف الفجر', en:'Sword of Dawn', cover:'assets/covers/dawn.jpg', ch:88, rating:4.6, status:'ongoing', year:2023, genres:['action','adventure'], type:'manga',
    dAr:'مبارز شاب يحمل سيفًا لا يقطر إلا عند الفجر، يبحث عن الذي سرق اسم عائلته.',
    dEn:'A young duelist carries a blade that only bleeds at dawn, hunting the man who stole his family name.' },
  { id:'s-city', ar:'مدينة الأسرار', en:'City of Secrets', cover:'assets/covers/city.jpg', ch:64, rating:4.9, status:'completed', year:2022, genres:['mystery','drama'], type:'manga',
    dAr:'مدينة كاملة تعيش تحت المدينة، كل باب فيها يفتح على سر، وكل سر يطلب ثمنًا.',
    dEn:'A whole city lives beneath the city; every door opens on a secret, and every secret asks a price.' },
  { id:'s-star', ar:'آخر نجمة', en:'The Last Star', cover:'assets/covers/star.jpg', ch:42, rating:4.4, status:'completed', year:2023, genres:['scifi','drama'], type:'manga',
    dAr:'آخر نجمة في السماء تطفئ ببطء، وفريق صغير يحاول أن يصل إليها قبل أن تنطفئ.',
    dEn:'The last star in the sky is going out, and a small crew races to reach it first.' },
  { id:'s-iron', ar:'قلب الحديد', en:'Heart of Iron', cover:'assets/covers/iron.jpg', ch:96, rating:4.7, status:'ongoing', year:2024, genres:['mecha','action'], type:'manga',
    dAr:'ميكانيكي يصلح الآلات القديمة يكتشف أن قلبه نفسه آلة، وأن صاحبها ما زال يبحث عنه.',
    dEn:'A mechanic who repairs old machines discovers his own heart is one, and its maker is still looking for him.' },
  { id:'s-leaves', ar:'أوراق الخريف', en:'Autumn Leaves', cover:'assets/covers/leaves.jpg', ch:36, rating:4.2, status:'completed', year:2021, genres:['romance','drama'], type:'manga',
    dAr:'رسالتان تصلان متأخرتين بعشر سنوات، وقلبان يحاولان أن يعرفا من كتبهما.',
    dEn:'Two letters arrive ten years late, and two hearts try to work out who wrote them.' },
  { id:'s-mount', ar:'صمت الجبال', en:'Silence of the Mountains', cover:'assets/covers/mount.jpg', ch:58, rating:4.5, status:'ongoing', year:2022, genres:['adventure','drama'], type:'manga',
    dAr:'دليل جبال يصعد ليسمع الصوت الذي يقول أهل القرية إنه لا يوجد.',
    dEn:'A mountain guide climbs to hear the voice the village swears does not exist.' },
  { id:'s-fire', ar:'وريث النار', en:'Heir of Fire', cover:'assets/covers/fire.jpg', ch:112, rating:4.7, status:'ongoing', year:2025, genres:['fantasy','action'], type:'manga',
    dAr:'النار تختار وريثها كل مئة عام، وهذه المرة اختارت من لا يريدها.',
    dEn:'Fire picks its heir once a century, and this time it picked someone who does not want it.' },
  { id:'s-cairo', ar:'ليلة في القاهرة', en:'A Night in Cairo', cover:'assets/covers/cairo.jpg', ch:28, rating:4.1, status:'completed', year:2020, genres:['comedy','slice'], type:'manga',
    dAr:'أربعة غرباء يلتقون في تاكسي واحد، ومدينة كاملة تتدخل في ليلتهم.',
    dEn:'Four strangers share one taxi, and a whole city interferes with their night.' },
  { id:'s-sand', ar:'حكاية الرمل', en:'Tale of the Sand', cover:'assets/covers/sand.jpg', ch:74, rating:4.3, status:'ongoing', year:2023, genres:['historical','adventure'], type:'manga',
    dAr:'قافلة تعبر الصحراء تحمل كتابًا لا يجب أن يُقرأ، ورجلًا لا يجب أن يُنسى.',
    dEn:'A caravan crosses the desert carrying a book that must not be read and a man who must not be forgotten.' }
];

var DELTAS = ['+3', '=', '+1', '-1', '+2'];

/* ---------- state ---------- */
var state = {
  lang: 'ar',
  theme: 'dark',
  titles: SAMPLE.slice(),
  heroId: SAMPLE[0].id,
  live: null,          /* 'ok' | 'fail' | null */
  demo: true,
  query: '',
  genre: null,
  list: []
};
var $ = function (id) { return document.getElementById(id); };
var T = function () { return I18N[state.lang]; };

/* ---------- small helpers ---------- */
var AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';
function num(n) {
  if (n === null || n === undefined || n === '') return '—';
  var s = String(n);
  return state.lang === 'ar' ? s.replace(/\d/g, function (d) { return AR_DIGITS[+d]; }) : s;
}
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
  var s = String(t.status || '').toLowerCase();
  if (s === 'مكتمل' || s === 'completed') return T().statusCompleted;
  return T().statusOngoing;
}
function typeLabel(t) { return t.type === 'anime' ? T().typeAnime : T().typeManga; }
function chapterText(t) {
  var n = num(t.ch);
  return state.lang === 'ar' ? n + ' ' + T().chapters : n + ' ' + T().chapters;
}
function byId(id) {
  for (var i = 0; i < state.titles.length; i++) if (state.titles[i].id === id) return state.titles[i];
  return null;
}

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
  var fb = $('fab');
  if (fb) fb.setAttribute('aria-label', T().searchBtn);
  var fl = $('foot-l'), fr = $('foot-r');
  if (fl) fl.textContent = T().footL;
  if (fr) fr.textContent = T().footR;
  try { localStorage.setItem('kader.lang', state.lang); } catch (e) {}
}

/* ---------- render ---------- */
function renderNav() {
  var t = T();
  $('nav').innerHTML =
    '<a href="#top" class="on">' + esc(t.nav.home) + '</a>' +
    '<a href="#library">' + esc(t.nav.library) + '</a>' +
    '<a href="#ranked">' + esc(t.nav.ranked) + '</a>' +
    '<a href="#genres">' + esc(t.nav.genres) + '</a>';
  $('tabbar').innerHTML =
    '<a class="tab on" href="#top"><svg class="ico" aria-hidden="true"><use href="#i-home"/></svg><span>' + esc(t.tabs.home) + '</span></a>' +
    '<a class="tab" href="#library"><svg class="ico" aria-hidden="true"><use href="#i-grid"/></svg><span>' + esc(t.tabs.explore) + '</span></a>' +
    '<a class="tab" href="#continue"><svg class="ico" aria-hidden="true"><use href="#i-book"/></svg><span>' + esc(t.tabs.lists) + '</span></a>' +
    '<a class="tab" href="#top" data-stub="account"><svg class="ico" aria-hidden="true"><use href="#i-user"/></svg><span>' + esc(t.tabs.account) + '</span></a>';
  $('lbl-continue').innerHTML = '<b>' + esc(t.continueLabel) + '</b>';
  $('lbl-library').innerHTML = '<b>' + esc(t.libraryLabel) + '</b>' +
    (state.genre ? '<button type="button" class="chip" data-clear="1">' + esc(gname(state.genre)) +
      ' <span aria-hidden="true">×</span><span class="sr"> ' + esc(t.clear) + '</span></button>' : '');
  $('lbl-ranked').innerHTML = '<b>' + esc(t.rankedLabel) + '</b>';
  $('lbl-genres').innerHTML = '<b>' + esc(t.genresLabel) + '</b>';
  $('sys-state').textContent = state.live === 'fail' ? t.sysLocal : t.sysOnline;
  $('sheet-title').textContent = t.searchBtn;
}

function renderHero() {
  var t = T(), item = byId(state.heroId) || state.titles[0];
  if (!item) { $('hero-in').innerHTML = ''; return; }
  var inList = state.list.indexOf(item.id) > -1;
  var cover = item.cover || '';
  var d = desc(item);
  var hasDesc = d && d.trim().length > 4;
  $('hero-in').innerHTML =
    '<div class="txt">' +
      '<span class="tag">' + esc(t.featured) + ' //</span>' +
      '<h2 id="hero-title">' + esc(name(item)) + '</h2>' +
      '<div class="meta">' +
        '<span>' + esc(typeLabel(item)) + '</span>' +
        (item.ch ? '<span class="n">' + esc(chapterText(item)) + '</span>' : '') +
        (item.rating ? '<span class="n" dir="ltr">★ ' + num(item.rating) + '</span>' : '') +
        '<span>' + esc(statusLabel(item)) + '</span>' +
        (item.year ? '<span class="n" dir="ltr">' + num(item.year) + '</span>' : '') +
      '</div>' +
      (hasDesc ? '<p>' + esc(d) + '</p>' : '') +
      '<div class="acts">' +
        '<button class="btn solid" type="button" data-act="read" data-id="' + esc(item.id) + '">' +
          '<svg class="ico" aria-hidden="true"><use href="#i-play"/></svg>' + esc(t.readNow) + '</button>' +
        '<button class="btn ghost" type="button" data-act="list" data-id="' + esc(item.id) + '" aria-pressed="' + (inList ? 'true' : 'false') + '">' +
          (inList ? esc(t.inList) : esc(t.addList)) + '</button>' +
      '</div>' +
    '</div>' +
    '<div class="cover">' +
      (cover
        ? '<img src="' + esc(cover) + '" alt="' + esc(name(item)) + '" width="520" height="780" fetchpriority="high" decoding="async">'
        : '') +
    '</div>';
}

function renderContinue() {
  var t = T();
  var last = null;
  try { last = JSON.parse(localStorage.getItem('kader.last') || 'null'); } catch (e) {}
  if (!last || !last.title) {
    last = { id: 's-city', title: I18N[state.lang].ar ? '' : '', chapter: 23, page: 12, total: 20 };
    var item = byId('s-city');
    last.title = item ? name(item) : '';
    last.cover = item ? item.cover : '';
  }
  var pct = Math.max(0, Math.min(100, Math.round((last.page / last.total) * 100)));
  var segs = 20, filled = Math.round((pct / 100) * segs), html = '';
  for (var i = 0; i < segs; i++) {
    var cls = i < filled - 1 ? 'f' : (i === filled - 1 ? 'c' : '');
    html += '<i class="' + cls + '"></i>';
  }
  $('cont-in').innerHTML =
    '<div class="in">' +
      '<span class="tile">' + (last.cover ? '<img src="' + esc(last.cover) + '" alt="" loading="lazy" width="88" height="88">' : '') + '</span>' +
      '<span class="t">' +
        '<b>' + esc(last.title) + '</b>' +
        '<small>' + esc(t.chapter) + ' ' + num(last.chapter) + ' · ' + esc(t.page) + ' ' + num(last.page) + ' ' + esc(t.of) + ' ' + num(last.total) + '</small>' +
        '<span class="blocks" aria-hidden="true">' + html + '</span>' +
      '</span>' +
      '<button class="sq" type="button" data-act="read" data-id="' + esc(last.id || '') + '" aria-label="' + esc(t.readNow) + '" style="width:40px;height:40px">' +
        '<svg class="ico" aria-hidden="true"><use href="#i-play"/></svg></button>' +
    '</div>';
}

function rowHtml(item, i) {
  var meta = chapterText(item) + ' · ' + statusLabel(item);
  return '<a class="r" href="#library" data-act="read" data-id="' + esc(item.id) + '">' +
      '<span class="tile">' + (item.cover ? '<img src="' + esc(item.cover) + '" alt="" loading="lazy" decoding="async" width="88" height="88">' : '') + '</span>' +
      '<span class="t"><b>' + esc(name(item)) + '</b><small>' + esc(meta) + '</small></span>' +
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
  var box = $('lib-rows');
  if (!list.length) {
    box.innerHTML = '<div class="empty" style="padding:14px;font-size:12.5px;color:var(--dim)">' + esc(T().searchEmpty) + '</div>';
    return;
  }
  box.innerHTML = list.map(rowHtml).join('');
}

function renderRanked() {
  var top = state.titles.slice().sort(function (a, b) { return (b.rating || 0) - (a.rating || 0); }).slice(0, 5);
  $('rank-rows').innerHTML = top.map(function (item, i) {
    return '<a class="r" href="#ranked" data-act="read" data-id="' + esc(item.id) + '">' +
        '<span class="num" dir="ltr">' + num(('0' + (i + 1)).slice(-2)) + '</span>' +
        '<span class="up" dir="ltr">' + esc(DELTAS[i] || '=') + '</span>' +
        '<span class="t"><b>' + esc(name(item)) + '</b><small>' + esc(chapterText(item)) + '</small></span>' +
        '<span class="tile">' + (item.cover ? '<img src="' + esc(item.cover) + '" alt="" loading="lazy" decoding="async" width="88" height="88">' : '') + '</span>' +
      '</a>';
  }).join('');
}

function renderGenres() {
  var counts = {};
  state.titles.forEach(function (t) {
    (t.genres || []).forEach(function (g) { counts[g] = (counts[g] || 0) + 1; });
  });
  var keys = Object.keys(counts).sort(function (a, b) { return counts[b] - counts[a]; });
  $('gen-list').innerHTML = keys.map(function (k) {
    return '<button class="g" type="button" data-genre="' + esc(k) + '" aria-pressed="' + (state.genre === k ? 'true' : 'false') + '">' +
      esc(gname(k)) + ' <em>' + num(counts[k]) + '</em></button>';
  }).join('');
}

function renderFoot() {
  var note = $('foot-note');
  if (state.demo) { note.hidden = false; note.textContent = T().demoNote; }
  else { note.hidden = true; note.textContent = ''; }
}

function render() {
  applyLang();
  renderNav();
  renderHero();
  renderContinue();
  renderLibrary();
  renderRanked();
  renderGenres();
  renderFoot();
}

/* ---------- search sheet ---------- */
function renderSheet() {
  var q = state.query.trim();
  var box = $('sheet-res');
  if (!q) { box.innerHTML = '<div class="empty">' + esc(T().searchHint) + '</div>'; return; }
  var hits = visibleTitles();
  if (!hits.length) { box.innerHTML = '<div class="empty">' + esc(T().searchEmpty) + '</div>'; return; }
  box.innerHTML = hits.map(rowHtml).join('');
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
  if ('arrayValue' in f) {
    var v = (f.arrayValue && f.arrayValue.values) || [];
    return v.map(fieldVal);
  }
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
  var id = (doc.name || '').split('/').pop();
  var g = o.genres;
  if (typeof g === 'string') g = [g];
  g = (g || []).reduce(function (acc, x) {
    return acc.concat(String(x == null ? '' : x).split(/[,،/]/));
  }, []).map(normGenre).filter(Boolean);
  return {
    id: id,
    ar: o.nameAr || '',
    en: o.nameEn || '',
    dAr: o.desc || o.descAr || '',
    dEn: o.descEn || '',
    cover: o.coverUrl || '',
    ch: o.chaptersCount || 0,
    rating: typeof o.rating === 'number' ? Math.round(o.rating * 10) / 10 : (o.rating ? Number(o.rating) : null),
    status: o.status || '',
    year: o.year || '',
    type: o.type || 'manga',
    genres: g
  };
}
function loadLive() {
  var url = FS_TITLES + '?pageSize=100&key=' + encodeURIComponent(FIREBASE.apiKey);
  var ctl = ('AbortController' in window) ? new AbortController() : null;
  var timer = setTimeout(function () { if (ctl) ctl.abort(); }, 4500);
  return fetch(url, ctl ? { signal: ctl.signal } : {})
    .then(function (r) {
      clearTimeout(timer);
      if (!r.ok) throw new Error('http ' + r.status);
      return r.json();
    })
    .then(function (j) {
      var docs = (j.documents || []).map(mapDoc).filter(function (t) { return t.ar || t.en; });
      if (!docs.length) throw new Error('empty');
      return docs;
    });
}
function mergeLive(real) {
  var realNames = {};
  real.forEach(function (t) { realNames[(t.ar || t.en).trim()] = 1; });
  var fill = SAMPLE.filter(function (s) { return !realNames[s.ar]; });
  var merged = real.concat(fill).slice(0, 10);
  state.titles = merged;
  state.heroId = real[0].id;
  state.demo = real.length < 8;
  state.live = 'ok';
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

  $('fab').addEventListener('click', openSheet);
  $('sheet-close').addEventListener('click', closeSheet);
  $('sheet').addEventListener('click', function (e) { if (e.target === $('sheet')) closeSheet(); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && $('sheet').getAttribute('data-open') === '1') closeSheet();
  });

  var qm = $('q-mob');
  qm.addEventListener('input', function () {
    state.query = qm.value;
    $('q-desk').value = qm.value;
    renderSheet();
  });
  $('q-desk').addEventListener('input', function (e) {
    state.query = e.target.value;
    qm.value = e.target.value;
    renderLibrary();
  });
  $('q-desk').addEventListener('keydown', function (e) {
    if (e.key === 'Enter') {
      state.query = e.target.value;
      renderLibrary();
      document.getElementById('library').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });

  document.addEventListener('click', function (e) {
    var el = e.target.closest ? e.target.closest('[data-act],[data-genre],[data-stub]') : null;
    if (!el) return;

    if (el.hasAttribute('data-clear')) {
      state.genre = null;
      renderNav();
      renderGenres();
      renderLibrary();
      return;
    }
    if (el.hasAttribute('data-genre')) {
      var g = el.getAttribute('data-genre');
      state.genre = state.genre === g ? null : g;
      renderNav();
      renderGenres();
      renderLibrary();
      if (state.genre) document.getElementById('library').scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    if (el.hasAttribute('data-stub')) {
      e.preventDefault();
      toast(T().toastAccount);
      return;
    }
    var act = el.getAttribute('data-act');
    if (act === 'list') {
      e.preventDefault();
      var id = el.getAttribute('data-id');
      var at = state.list.indexOf(id);
      if (at > -1) { state.list.splice(at, 1); toast(T().toastRemoved); }
      else { state.list.push(id); toast(T().toastAdded); }
      try { localStorage.setItem('kader.list', JSON.stringify(state.list)); } catch (err) {}
      renderHero();
      return;
    }
    if (act === 'read') {
      e.preventDefault();
      closeSheet();
      toast(T().toastSoon);
    }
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
  render();          /* first paint uses the sample set: never an empty page */

  loadLive().then(function (real) {
    mergeLive(real);
    render();
    if (state.query) renderSheet();
  }).catch(function () {
    state.live = 'fail';
    $('sys-state').textContent = T().sysLocal;
  });
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();
