/* KADER / views/admin-upload.js
   the panel upload machinery: picking, archives, the page list, and saving

   Split out of the single assets/js/app-37.js in build 38. The code is the
   same code: the split added the import and export lines, the setters at the end,
   and turned a write from another module into a setter call. */
import { T, desc, name } from '../core/i18n.js';
import { L, go, renderActive } from '../core/router.js';
import { AD, ADX, CCACHE, GH, TCACHE, UPKEY, UPMAX, UPQ, UPRUN, setAD, setTCACHE, setUPKEY, setUPRUN, state } from '../core/state.js';
import { isArchive, unzipPages } from '../data/archive.js';
import { fArr, fBool, fInt, fStr, fsCreate, fsDelete, fsPatch, getChapters, nowIso } from '../data/firestore.js';
import { fileSize, pctText, uploadFile } from '../data/github.js';
import { loadLive, pickHero } from '../data/library.js';
import { pruneStale, sweepTitleFromLists } from '../data/moderation.js';
import { notifyListOwners } from '../data/notifications.js';
import { claimSlug, slugifyTitle } from '../data/slugs.js';
import { $, adMsg, byId, chMsg, esc, toast } from '../ui/dom.js';
import { paintPrev, repaintStrip, snapChapter, snapForm, viewAdmin } from './admin.js';
import { render } from './home.js';

/* ---------- pages ---------- */
function pageByKey(k) {
  for (var i = 0; i < AD.pages.length; i++) if (AD.pages[i].key === k) return AD.pages[i];
  return null;
}
function tileOf(k) { return document.querySelector('.ptile[data-pk="' + k + '"]'); }
function setPagePct(k, v) {
  var p = pageByKey(k);
  if (!p) return;
  p.pct = v;
  var tile = tileOf(k), s = tile && tile.querySelector('.tpct');
  if (s) s.textContent = pctText(v);
}
function setPageInfo(k, info) {
  var p = pageByKey(k);
  if (!p || !info) return;
  p.sz = fileSize(info.before) + ' \u2192 ' + fileSize(info.after);
  if (info.webp) p.sz += ' WEBP';
  var tile = tileOf(k);
  if (tile) {
    var el = tile.querySelector('.tsz');
    if (!el) { tile.insertAdjacentHTML('beforeend', '<p class="tsz n" dir="ltr"></p>'); el = tile.querySelector('.tsz'); }
    if (el) el.textContent = p.sz;
  }
}
function setPageDone(k, url) {
  var p = pageByKey(k);
  if (!p) return;
  p.url = url; p.pct = 100;
  var tile = tileOf(k);
  if (tile) {
    tile.className = 'ptile ok';
    var art = tile.querySelector('.tart');
    if (art) art.innerHTML = '<img src="' + esc(url) + '" alt="">';
  }
}
function setPageErr(k, msg) {
  var p = pageByKey(k);
  if (!p) return;
  p.err = msg;
  var tile = tileOf(k);
  if (tile) {
    tile.className = 'ptile err';
    tile.insertAdjacentHTML('beforeend', '<p class="terr">' + esc(msg) + '</p>');
  }
}
function pumpUp() {
  while (UPRUN < UPMAX && UPQ.length) {
    /* one closure per job: a shared var would hand every result to the last file */
    (function (job) {
      setUPRUN(UPRUN + 1);
      uploadFile(job.file, job.dir, function (p) { setPagePct(job.key, p); },
                 function (info) { setPageInfo(job.key, info); })
        .then(function (url) { setPageDone(job.key, url); })
        .catch(function (e) { setPageErr(job.key, String((e && e.message) || e)); })
        .then(function () { setUPRUN(UPRUN - 1); pumpUp(); });
    })(UPQ.shift());
  }
}
/* a pick can be loose images, archives, or both: loose ones queue at once, and each
   archive is opened in turn so the page order is the archive's order */
export function addPicked(list) {
  var t = T(), imgs = [], zips = [], i;
  for (i = 0; i < list.length; i++) (isArchive(list[i]) ? zips : imgs).push(list[i]);
  if (imgs.length) addPages(imgs);
  if (!zips.length) return;
  var msg = $('ch-zipmsg');
  zips.reduce(function (chain, f) {
    return chain.then(function () {
      if (msg) { msg.className = 'upmsg'; msg.textContent = t.zipWork + ' ' + f.name; }
      return unzipPages(f).then(function (pages) {
        addPages(pages);
        if (msg) { msg.className = 'upmsg ok'; msg.textContent = f.name + ' · ' + pages.length + ' ' + t.zipPages; }
      }).catch(function (e) {
        if (msg) { msg.className = 'upmsg bad'; msg.textContent = f.name + ' · ' + String((e && e.message) || e); }
      });
    });
  }, Promise.resolve());
}
function addPages(files) {
  if (!files || !files.length) return;
  var t = T();
  var num0 = parseInt(AD.num, 10) || 0;
  for (var i = 0; i < files.length; i++) {
    var f = files[i], key = 'p' + (setUPKEY(UPKEY + 1));
    /* too big is refused here, before anything is queued, with the reason on the tile */
    var bad = !f.size ? t.upRead : (f.size > GH.max ? t.upTooBig : '');
    AD.pages.push({ key: key, name: f.name, url: '', pct: bad ? 0 : 0, err: bad, sz: '' });
    if (!bad) {
      UPQ.push({ key: key, file: f, dir: 'titles/' + AD.id + '/chapters/' + (num0 || 'new') });
    }
  }
  repaintStrip();
  pumpUp();
}
export function movePage(k, dir) {
  var i = -1;
  for (var j = 0; j < AD.pages.length; j++) if (AD.pages[j].key === k) i = j;
  if (i < 0) return;
  var to = i + dir;
  if (to < 0 || to >= AD.pages.length) return;
  var tmp = AD.pages[i];
  AD.pages[i] = AD.pages[to];
  AD.pages[to] = tmp;
  repaintStrip();
}
export function dropPage(k) {
  for (var i = 0; i < AD.pages.length; i++) {
    if (AD.pages[i].key === k) { AD.pages.splice(i, 1); break; }
  }
  repaintStrip();
}

/* ---------- saves ---------- */
export function refreshTitles() {
  setTCACHE({});
  return loadLive().then(function (list) {
    state.titles = list;
    state.heroId = pickHero(list);
    state.loaded = true; state.failed = false;
    pruneStale();
    render();
    if (document.body.getAttribute('data-view') === 'admin') return list;
    renderActive();
    return list;
  }).catch(function () { return state.titles; });
}
export function adSaveTitle() {
  if (ADX.busy) return;
  snapForm();
  var t = T(), isNew = AD.mode === 'new';
  if (!String(AD.ar).trim() && !String(AD.en).trim()) { adMsg(t.needName, true); return; }
  var fields = {
    nameAr: fStr(String(AD.ar).trim()),
    nameEn: fStr(String(AD.en).trim()),
    desc: fStr(AD.dAr),
    descEn: fStr(AD.dEn),
    author: fStr(AD.author),
    authorUid: fStr(String(AD.authorUid || '').trim()),
    genres: fArr(AD.genres),
    status: fStr(AD.status),
    coverUrl: fStr(AD.cover),
    coverWideUrl: fStr(AD.wide),
    featured: fBool(AD.feat),
    updatedAt: fStr(nowIso())
  };
  var mask = Object.keys(fields);
  if (isNew) { fields.chaptersCount = fInt(0); fields.createdAt = fStr(nowIso()); mask.push('chaptersCount', 'createdAt'); }
  ADX.busy = true; adMsg(t.adminSaving, false);
  var wanted = slugifyTitle(String(AD.ar || '').trim() || String(AD.en || '').trim());
  var p = (isNew
    ? fsCreate('titles', fields).then(function (j) { return String(j.name || '').split('/').pop(); })
    : fsPatch('titles/' + encodeURIComponent(AD.id), fields, mask).then(function () { return AD.id; })
  ).then(function (id) {
    if (!wanted) return id;
    /* the mapping document is additive; the title keeps its own id */
    return claimSlug(wanted, id).then(function (slug) {
      return fsPatch('titles/' + encodeURIComponent(id), { slug: fStr(slug) }, ['slug']).then(function () {
        AD.slug = slug;
        return id;
      });
    }, function () { return id; });
  });
  p.then(function (id) {
    ADX.busy = false;
    return refreshTitles().then(function () {
      setAD(null); ADX.msg = ''; ADX.bad = false; ADX.dirty = false;
      toast(t.adminSaved);
      go(L('/admin/title/' + encodeURIComponent(id)));
    });
  }).catch(function (e) {
    ADX.busy = false;
    adMsg(t.admSaveFail + ' ' + String((e && e.message) || e), true);
  });
}
export function adDeleteTitle(id) {
  var t = T();
  ADX.del = ''; ADX.busy = true;
  var kill = function (c) {
    return fsDelete('titles/' + encodeURIComponent(id) + '/chapters/' + encodeURIComponent(c.id))
      .catch(function () { return null; });
  };
  getChapters(id).catch(function () { return []; }).then(function (chs) {
    return Promise.all(chs.map(kill));
  }).then(function () {
    return fsDelete('titles/' + encodeURIComponent(id));
  }).then(function () {
    /* the title is gone; now clear it out of every member's list */
    return sweepTitleFromLists(id);
  }).then(function (rep) {
    ADX.busy = false; setAD(null);
    CCACHE[id] = null;
    var line = t.admDeleted;
    if (rep && rep.lists) line += ' ' + t.admDelLists.replace('{n}', String(rep.lists));
    if (rep && rep.fails.length) line += ' ' + t.admDelPartial + ' ' + rep.fails.slice(0, 2).join(' | ');
    return refreshTitles().then(function () {
      toast(line);
      go(L('/admin'));
    });
  }).catch(function (e) {
    ADX.busy = false;
    toast(t.admDeleteFail + ' ' + String((e && e.message) || e));
    viewAdmin();
  });
}
export function adDeleteChapter(id, cid) {
  var t = T();
  ADX.del = ''; ADX.busy = true;
  fsDelete('titles/' + encodeURIComponent(id) + '/chapters/' + encodeURIComponent(cid)).then(function () {
    CCACHE[id] = null;
    return getChapters(id).then(function (chs) {
      CCACHE[id] = chs;
      var newest = chs.reduce(function (best, c) {
        return (!best || Number(c.num) > Number(best.num)) ? c : best;
      }, null);
      var stamp = { chaptersCount: fInt(chs.length), updatedAt: fStr(nowIso()) };
      var stampMask = ['chaptersCount', 'updatedAt'];
      if (newest) {
        stamp.latestNum = fInt(Number(newest.num) || 0);
        stamp.latestName = fStr(newest.name || '');
        stamp.latestAt = fStr(newest.at || nowIso());
        stampMask = stampMask.concat(['latestNum', 'latestName', 'latestAt']);
      }
      return fsPatch('titles/' + encodeURIComponent(id), stamp, stampMask);
    });
  }).then(function () {
    ADX.busy = false; setAD(null);
    return refreshTitles().then(function () {
      toast(t.admDeleted);
      go(L('/admin/title/' + encodeURIComponent(id)));
    });
  }).catch(function (e) {
    ADX.busy = false;
    toast(t.admDeleteFail + ' ' + String((e && e.message) || e));
    viewAdmin();
  });
}
export function adSaveChapter() {
  if (ADX.busy) return;
  snapChapter();
  var t = T(), n = parseInt(AD.num, 10);
  if (!n || n < 1) { chMsg(t.needNum, true); return; }
  var pending = AD.pages.some(function (p) { return !p.url && !p.err; });
  if (pending) { chMsg(t.chPending, true); return; }
  if (AD.pages.some(function (p) { return p.err; })) { chMsg(t.chFailed, true); return; }
  var urls = AD.pages.map(function (p) { return p.url; }).filter(Boolean);
  if (!urls.length) { chMsg(t.chNeedPage, true); return; }
  var fields = {
    number: fInt(n),
    nameAr: fStr(AD.name),
    pages: fArr(urls),
    publishedAt: fStr(AD.at || nowIso())
  };
  var mask = Object.keys(fields);
  var id = AD.id, cid = AD.cid;
  ADX.busy = true; chMsg(t.adminSaving, false);
  var p = cid === 'new'
    ? fsCreate('titles/' + encodeURIComponent(id) + '/chapters', fields)
    : fsPatch('titles/' + encodeURIComponent(id) + '/chapters/' + encodeURIComponent(cid), fields, mask);
  p.then(function (doc) {
    CCACHE[id] = null;
    if (cid === 'new') {
      /* a new chapter tells everyone who has this title in their list. One
         collection read finds them; one write each tells them. The notice is
         keyed to the chapter document that was just created, so publishing the
         same chapter again cannot announce it twice. */
      var newCid = String((doc && doc.name) || '').split('/').pop();
      var tt = byId(id) || {};
      notifyListOwners(id, state.lang === 'en' ? (tt.en || tt.ar) : (tt.ar || tt.en), AD.name || '', newCid);
    }
    return getChapters(id).then(function (chs) {
      CCACHE[id] = chs;
      var newest = chs.reduce(function (best, c) {
        return (!best || Number(c.num) > Number(best.num)) ? c : best;
      }, null);
      var stamp = { chaptersCount: fInt(chs.length), updatedAt: fStr(nowIso()) };
      var stampMask = ['chaptersCount', 'updatedAt'];
      if (newest) {
        stamp.latestNum = fInt(Number(newest.num) || 0);
        stamp.latestName = fStr(newest.name || '');
        stamp.latestAt = fStr(newest.at || nowIso());
        stampMask = stampMask.concat(['latestNum', 'latestName', 'latestAt']);
      }
      return fsPatch('titles/' + encodeURIComponent(id), stamp, stampMask);
    });
  }).then(function () {
    ADX.busy = false;
    return refreshTitles().then(function () {
      setAD(null);
      toast(t.adminSaved);
      go(L('/admin/title/' + encodeURIComponent(id)));
    });
  }).catch(function (e) {
    ADX.busy = false;
    chMsg(t.admSaveFail + ' ' + String((e && e.message) || e), true);
  });
}
/* a pasted link, used instead of an upload */
function linkOk(v) { return /^https:\/\/[^\s]+$/i.test(String(v || '').trim()); }
export function applyImageLink(slot) {
  var t = T(), el = $('upl-' + slot), msg = $('uplm-' + slot);
  var v = el ? String(el.value || '').trim() : '';
  if (!linkOk(v)) {
    if (msg) { msg.className = 'upmsg bad'; msg.textContent = t.upLinkBad; }
    return;
  }
  AD[slot] = v;
  paintPrev(slot);
  if (msg) { msg.className = 'upmsg ok'; msg.textContent = t.upLinkOk; }
}
export function addPageLink() {
  var t = T(), el = $('ch-link'), msg = $('ch-link-msg');
  var v = el ? String(el.value || '').trim() : '';
  if (!linkOk(v)) {
    if (msg) { msg.className = 'upmsg bad'; msg.textContent = t.upLinkBad; }
    return;
  }
  AD.pages.push({ key: 'p' + (setUPKEY(UPKEY + 1)), name: 'link', url: v, pct: 100, err: '' });
  if (el) el.value = '';
  repaintStrip();
  if (msg) { msg.className = 'upmsg ok'; msg.textContent = t.chLinkOk; }
}
