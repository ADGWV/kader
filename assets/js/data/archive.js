/* KADER / data/archive.js
   reading a zip of pages in the browser, with no library

   Split out of the single assets/js/app-37.js in build 38. The code is the
   same code: the split added the import and export lines, the setters at the end,
   and turned a write from another module into a setter call. */
import { T, name } from '../core/i18n.js';
import { $ } from '../ui/dom.js';


/* ---------- added (build 29): a chapter from a ZIP or a CBZ ----------
   A scanned chapter arrives as an archive, so the panel opens it in the browser
   instead of asking for sixty taps. Only the two shapes a chapter uses are read:
   stored entries and deflate, through the browser's own DecompressionStream, so no
   library is added to the site. Pages are ordered the way a human numbers them
   (page 2 before page 10), which is the one thing a plain name sort gets wrong. */
function natCmp(a, b) {
  var key = function (v) {
    return String(v).split(/(\d+)/).map(function (p) {
      return /^\d+$/.test(p) ? ('0000000000' + p).slice(-10) : p.toLowerCase();
    });
  };
  var x = key(a), y = key(b), n = Math.max(x.length, y.length), i;
  for (i = 0; i < n; i++) {
    var p = x[i] === undefined ? '' : x[i], q = y[i] === undefined ? '' : y[i];
    if (p < q) return -1;
    if (p > q) return 1;
  }
  return 0;
}
function zipBase(name) { return String(name).split('/').pop(); }
function zipList(buf) {
  var dv = new DataView(buf), i, eocd = -1;
  var floor = Math.max(0, buf.byteLength - 66000);
  for (i = buf.byteLength - 22; i >= floor; i--) {
    if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
  }
  if (eocd < 0) return null;
  var count = dv.getUint16(eocd + 10, true);
  if (count === 0xffff) return null;               /* zip64: refuse rather than guess */
  var p = dv.getUint32(eocd + 16, true), out = [], k;
  for (k = 0; k < count; k++) {
    if (p + 46 > buf.byteLength || dv.getUint32(p, true) !== 0x02014b50) return null;
    var method = dv.getUint16(p + 10, true);
    var csize = dv.getUint32(p + 20, true);
    var nlen = dv.getUint16(p + 28, true);
    var elen = dv.getUint16(p + 30, true);
    var clen = dv.getUint16(p + 32, true);
    var off = dv.getUint32(p + 42, true);
    var name = new TextDecoder().decode(new Uint8Array(buf, p + 46, nlen));
    out.push({ name: name, method: method, csize: csize, off: off });
    p += 46 + nlen + elen + clen;
  }
  return out;
}
function zipRead(buf, e) {
  var dv = new DataView(buf);
  if (dv.getUint32(e.off, true) !== 0x04034b50) return Promise.reject(new Error('zip'));
  var nlen = dv.getUint16(e.off + 26, true), elen = dv.getUint16(e.off + 28, true);
  var start = e.off + 30 + nlen + elen;
  var data = new Uint8Array(buf, start, e.csize);
  if (e.method === 0) return Promise.resolve(data);
  if (e.method !== 8 || !window.DecompressionStream) return Promise.reject(new Error('zipmethod'));
  return new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw')))
    .arrayBuffer().then(function (ab) { return new Uint8Array(ab); });
}
function zipMime(name) {
  if (/\.png$/i.test(name)) return 'image/png';
  if (/\.webp$/i.test(name)) return 'image/webp';
  if (/\.gif$/i.test(name)) return 'image/gif';
  if (/\.avif$/i.test(name)) return 'image/avif';
  return 'image/jpeg';
}
export function isArchive(f) { return !!f && /\.(zip|cbz)$/i.test(String(f.name || '')); }
/* -> Promise<File[]> in reading order */
export function unzipPages(file) {
  return file.arrayBuffer().then(function (buf) {
    var list = zipList(buf);
    if (!list) throw new Error(T().zipBad);
    var imgs = list.filter(function (e) {
      var n = e.name;
      if (!n || n.slice(-1) === '/') return false;
      if (/(^|\/)__MACOSX\//.test(n) || /(^|\/)\./.test(n)) return false;
      return /\.(jpe?g|png|webp|gif|avif)$/i.test(n);
    });
    if (!imgs.length) throw new Error(T().zipEmpty);
    imgs.sort(function (a, b) { return natCmp(zipBase(a.name), zipBase(b.name)); });
    return imgs.reduce(function (chain, e) {
      return chain.then(function (acc) {
        return zipRead(buf, e).then(function (bytes) {
          acc.push(new File([bytes], zipBase(e.name), { type: zipMime(e.name) }));
          return acc;
        });
      });
    }, Promise.resolve([]));
  });
}