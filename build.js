/* single-file build: inlines css, the module graph and the fonts into one html.
   A development tool, not part of the deploy: it exists so the whole site can be
   opened from a file:// path with no network. */
const fs = require('fs'), path = require('path');
const root = __dirname;
const read = (p) => fs.readFileSync(path.join(root, p));
const b64 = (p, mime) => 'data:' + mime + ';base64,' + read(p).toString('base64');

/* the build number lives in build.json; refuse to bundle a shell whose meta tag
   or asset queries disagree with it, so a stale cache-buster can never ship */
const want = String(JSON.parse(read('build.json').toString('utf8')).build);
const shell = read('index.html').toString('utf8');
const gotMeta = (shell.match(/<meta[^>]*name="kader-build"[^>]*content="([^"]*)"/) || [])[1];
const cssName = (shell.match(/href="([^"]*assets\/css\/main-[^"?]*\.css)\?v=([0-9]+)"/) || []);
const jsName = (shell.match(/src="([^"]*assets\/js\/app-[^"?]*\.js)\?v=([0-9]+)"/) || []);
const entryRel = jsName[1] || '';
const entryAbs = path.join(root, entryRel);
const entryText = fs.readFileSync(entryAbs, 'utf8');
const gotConst = (entryText.match(/^(?:export\s+)?var BUILD = '([^']*)';/m) || [])[1] ||
  (fs.readdirSync(path.join(root, 'assets/js/core'))
    .map((f) => fs.readFileSync(path.join(root, 'assets/js/core', f), 'utf8'))
    .map((t) => (t.match(/^(?:export\s+)?var BUILD = '([^']*)';/m) || [])[1])
    .filter(Boolean)[0] || '');
const stamp = [['index.html meta', gotMeta], ['index.html css', cssName[2]], ['index.html js', jsName[2]], ['BUILD', gotConst]];
const bad = stamp.filter(([, v]) => v !== want);
if (bad.length) {
  console.error('build stamp mismatch, expected ' + want + ': ' + bad.map(([k, v]) => k + '=' + (v || 'missing')).join(', '));
  console.error('run: node tools/build-stamp.mjs');
  process.exit(1);
}

/* from build 38 the entry imports a graph of modules. Inline them in dependency
   order as one classic script: import/export lines go, and import.meta.url - which
   is only legal inside a module - is replaced with the URL the module would have
   reported, so BASE still resolves to the site root. */
const IMPORT_LINE = /^\s*import\s+(?:[^'"]*?\s+from\s+)?['"]([^'"]+)['"];?\s*$/gm;
const order = [];
const seen = new Set();
(function walk(abs) {
  if (seen.has(abs)) return;
  seen.add(abs);
  const text = fs.readFileSync(abs, 'utf8');
  let m;
  IMPORT_LINE.lastIndex = 0;
  while ((m = IMPORT_LINE.exec(text))) walk(path.resolve(path.dirname(abs), m[1]));
  order.push(abs);
})(entryAbs);
const siteUrl = 'https://adgwv.github.io/kader/';
const js = order.map((abs) => fs.readFileSync(abs, 'utf8')
  .replace(IMPORT_LINE, '')
  .replace(/^export\s+(?=(?:async\s+)?(?:function|var|let|const|class)\b)/gm, '')
  .split('import.meta.url').join(JSON.stringify(siteUrl + path.relative(root, abs).split(path.sep).join('/')))
).join('\n;\n');

let html = shell;
let css = read(path.relative(root, path.join(root, cssName[1] || 'assets/css/main.css'))).toString('utf8');

/* fonts */
css = css.replace(/url\('\.\.\/fonts\/([A-Za-z0-9\-]+\.woff2)'\)/g, (m, f) => "url('" + b64('assets/fonts/' + f, 'font/woff2') + "')");

html = html.replace(/<link rel="preload"[^>]*>\s*/g, '');
html = html.replace(/<link rel="stylesheet" href="assets\/css\/main-[^"]*">/, '<style>\n' + css + '\n</style>');
html = html.replace(/<script\b[^>]*src="assets\/js\/app-[^"]*"[^>]*><\/script>/, '<script>\n' + js + '\n</script>');

/* the inlined script needs its own hash in the CSP, or the preview opens blank:
   the page allows 'self' and one hash, and an inline script is neither */
const hash = "sha256-" + require('crypto').createHash('sha256').update(js, 'utf8').digest('base64');
html = html.replace(/(<meta http-equiv="Content-Security-Policy"[^>]*content="[^"]*script-src 'self' )/, "$1'" + hash + "' ");

fs.mkdirSync(path.join(root, 'dist'), { recursive: true });
fs.writeFileSync(path.join(root, 'dist/kader-preview.html'), html);
console.log('built', (Buffer.byteLength(html) / 1024).toFixed(0) + ' KB from ' + order.length + ' module(s)');
