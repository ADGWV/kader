/* single-file build: inlines css, js and fonts into one html */
const fs=require('fs'), path=require('path');
const root=__dirname;
const read=p=>fs.readFileSync(path.join(root,p));
const b64=(p,mime)=>'data:'+mime+';base64,'+read(p).toString('base64');

/* the build number lives in build.json; refuse to bundle a shell whose meta tag
   or asset queries disagree with it, so a stale cache-buster can never ship */
const want=String(JSON.parse(read('build.json').toString('utf8')).build);
const shell=read('index.html').toString('utf8');
const gotMeta=(shell.match(/<meta[^>]*name="kader-build"[^>]*content="([^"]*)"/)||[])[1];
const gotCss=(shell.match(/href="[^"]*assets\/css\/main\.css\?v=([0-9]+)"/)||[])[1];
const gotJs=(shell.match(/src="[^"]*assets\/js\/app\.js\?v=([0-9]+)"/)||[])[1];
const gotConst=(read('assets/js/app.js').toString('utf8').match(/var BUILD = '([^']*)';/)||[])[1];
const stamp=[[ 'index.html meta',gotMeta],['index.html css',gotCss],['index.html js',gotJs],['app.js BUILD',gotConst]];
const bad=stamp.filter(([,v])=>v!==want);
if(bad.length){
  console.error('build stamp mismatch, expected '+want+': '+bad.map(([k,v])=>k+'='+(v||'missing')).join(', '));
  console.error('run: node tools/build-stamp.mjs');
  process.exit(1);
}

let html=read('index.html').toString('utf8');
let css=read('assets/css/main.css').toString('utf8');
let js=read('assets/js/app.js').toString('utf8');

/* fonts */
css=css.replace(/url\('\.\.\/fonts\/([A-Za-z0-9\-]+\.woff2)'\)/g,(m,f)=>"url('"+b64('assets/fonts/'+f,'font/woff2')+"')");

html=html.replace(/<link rel="preload"[^>]*>\s*/g,'');
html=html.replace(/<link rel="stylesheet" href="assets\/css\/main\.css[^"]*">/,'<style>\n'+css+'\n</style>');
html=html.replace(/<script src="assets\/js\/app\.js[^"]*" defer><\/script>/,'<script>\n'+js+'\n</script>');

fs.writeFileSync(path.join(root,'dist/kader-preview.html'),html);
console.log('built', (Buffer.byteLength(html)/1024).toFixed(0)+' KB');
