/* single-file build: inlines css, js, fonts and sample covers into one html */
const fs=require('fs'), path=require('path');
const root=__dirname;
const read=p=>fs.readFileSync(path.join(root,p));
const b64=(p,mime)=>'data:'+mime+';base64,'+read(p).toString('base64');

let html=read('index.html').toString('utf8');
let css=read('assets/css/main.css').toString('utf8');
let js=read('assets/js/app.js').toString('utf8');

/* fonts */
css=css.replace(/url\('\.\.\/fonts\/([A-Za-z0-9\-]+\.woff2)'\)/g,(m,f)=>"url('"+b64('assets/fonts/'+f,'font/woff2')+"')");
/* cover art used by the sample set */
js=js.replace(/assets\/covers\/([A-Za-z0-9\-]+)\.jpg/g,(m,f)=>b64('assets/covers/'+f+'.jpg','image/jpeg'));

html=html.replace(/<link rel="preload"[^>]*>\s*/g,'');
html=html.replace('<link rel="stylesheet" href="assets/css/main.css">','<style>\n'+css+'\n</style>');
html=html.replace('<script src="assets/js/app.js" defer></script>','<script>\n'+js+'\n</script>');

fs.writeFileSync(path.join(root,'dist/kader-preview.html'),html);
console.log('built', (Buffer.byteLength(html)/1024).toFixed(0)+' KB');
