/* KADER / core/genres.js
   the genre table, the spellings people type, and the normaliser that matches them

   Split out of the single assets/js/app-37.js in build 38. The code is the
   same code: the split added the import and export lines, the setters at the end,
   and turned a write from another module into a setter call. */


/* ---------- genres ---------- */
export var GENRE_GROUPS = [
  { ar: 'الجمهور', en: 'Audience', keys: ['shounen','shoujo','seinen','josei'] },
  { ar: 'العالم', en: 'World', keys: ['fantasy','scifi','isekai','supernatural','historical','magic',
    'cyberpunk','space','timetravel','postapoc','dystopia','zombie'] },
  { ar: 'الحركة والتشويق', en: 'Action and suspense', keys: ['action','adventure','martial','wuxia','mecha',
    'military','sports','thriller','mystery','crime','mafia','survival','horror','gore'] },
  { ar: 'الحياة والدراما', en: 'Life and drama', keys: ['romance','drama','comedy','slice','tragedy',
    'psychological','music','cooking','school','game','reincarnation'] },
  { ar: 'العلاقات والمحتوى', en: 'Relationships and content', keys: ['harem','ecchi','hentai','yaoi','yuri',
    'adult','genderbender'] },
  { ar: 'الصيغة', en: 'Format', keys: ['manhwa','manhua','webtoon'] }
];
/* one flat map, so a key saved years ago keeps working and the pickers can
   draw the same list in groups */
export var GENRES = {
  shounen:     { ar: 'شونين', en: 'Shounen' },
  shoujo:      { ar: 'شوجو', en: 'Shoujo' },
  seinen:      { ar: 'سينين', en: 'Seinen' },
  josei:       { ar: 'جوسي', en: 'Josei' },
  fantasy:     { ar: 'فانتازيا', en: 'Fantasy' },
  scifi:       { ar: 'خيال علمي', en: 'Sci-fi' },
  isekai:      { ar: 'إيسيكاي', en: 'Isekai' },
  supernatural:{ ar: 'خارق للطبيعة', en: 'Supernatural' },
  historical:  { ar: 'تاريخي', en: 'Historical' },
  magic:       { ar: 'سحر', en: 'Magic' },
  cyberpunk:   { ar: 'سايبربانك', en: 'Cyberpunk' },
  space:       { ar: 'فضاء', en: 'Space' },
  timetravel:  { ar: 'السفر عبر الزمن', en: 'Time travel' },
  postapoc:    { ar: 'ما بعد الكارثة', en: 'Post-apocalyptic' },
  dystopia:    { ar: 'ديستوبيا', en: 'Dystopia' },
  zombie:      { ar: 'زومبي', en: 'Zombie' },
  action:      { ar: 'أكشن', en: 'Action' },
  adventure:   { ar: 'مغامرة', en: 'Adventure' },
  martial:     { ar: 'فنون قتالية', en: 'Martial arts' },
  wuxia:       { ar: 'ووشيا', en: 'Wuxia' },
  mecha:       { ar: 'ميكا', en: 'Mecha' },
  military:    { ar: 'عسكري', en: 'Military' },
  sports:      { ar: 'رياضة', en: 'Sports' },
  thriller:    { ar: 'إثارة', en: 'Thriller' },
  mystery:     { ar: 'غموض', en: 'Mystery' },
  crime:       { ar: 'جريمة', en: 'Crime' },
  mafia:       { ar: 'مافيا', en: 'Mafia' },
  survival:    { ar: 'بقاء', en: 'Survival' },
  horror:      { ar: 'رعب', en: 'Horror' },
  gore:        { ar: 'جور', en: 'Gore' },
  romance:     { ar: 'رومانسي', en: 'Romance' },
  drama:       { ar: 'دراما', en: 'Drama' },
  comedy:      { ar: 'كوميدي', en: 'Comedy' },
  slice:       { ar: 'شريحة حياة', en: 'Slice of life' },
  tragedy:     { ar: 'تراجيدي', en: 'Tragedy' },
  psychological:{ ar: 'نفسي', en: 'Psychological' },
  music:       { ar: 'موسيقى', en: 'Music' },
  cooking:     { ar: 'طبخ', en: 'Cooking' },
  school:      { ar: 'مدرسي', en: 'School' },
  game:        { ar: 'ألعاب', en: 'Game' },
  reincarnation:{ ar: 'إعادة تجسد', en: 'Reincarnation' },
  harem:       { ar: 'هاريم', en: 'Harem' },
  ecchi:       { ar: 'إيتشي', en: 'Ecchi' },
  hentai:      { ar: 'هنتاي', en: 'Hentai' },
  yaoi:        { ar: 'ياوي', en: 'Yaoi' },
  yuri:        { ar: 'يوري', en: 'Yuri' },
  adult:       { ar: 'للكبار', en: 'Adult' },
  genderbender:{ ar: 'تحول جنسي', en: 'Gender bender' },
  manhwa:      { ar: 'مانهوا', en: 'Manhwa' },
  manhua:      { ar: 'مانها', en: 'Manhua' },
  webtoon:     { ar: 'ويبتون', en: 'Webtoon' }
};
export var GKEYS = (function () {
  var out = [], i, j;
  for (i = 0; i < GENRE_GROUPS.length; i++) for (j = 0; j < GENRE_GROUPS[i].keys.length; j++) out.push(GENRE_GROUPS[i].keys[j]);
  return out;
})();
/* spellings people type that are not the label itself */
var ALIAS = { 'فانتازيا': 'fantasy', 'فانتازي': 'fantasy', 'خيال': 'fantasy', 'خيالي': 'fantasy',
  'تشويق': 'mystery', 'بوليسي': 'mystery', 'رومنسي': 'romance', 'خيال علمى': 'scifi',
  'شريحة من الحياة': 'slice', 'حياة يومية': 'slice', 'مانهوا': 'manhwa', 'مانجا': '',
  'فنون قتاليه': 'martial', 'ووشيا': 'wuxia', 'ايتشي': 'ecchi', 'هنتاى': 'hentai' };

export function normStr(x) {
  return String(x == null ? '' : x).trim().toLowerCase()
    .replace(/\u0640/g, '')
    .replace(/[\u0623\u0625\u0622]/g, '\u0627')
    .replace(/[\u0649]/g, '\u064a')
    .replace(/\s+/g, ' ');
}
export function normGenre(x) {
  var v = normStr(x);
  if (!v) return '';
  if (GENRES[v]) return v;
  if (ALIAS[v] && GENRES[ALIAS[v]]) return ALIAS[v];
  for (var k in GENRES) if (normStr(GENRES[k].ar) === v || GENRES[k].en.toLowerCase() === v) return k;
  return v;
}