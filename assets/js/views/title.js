/* KADER / views/title.js
   the title page: cover, chapters, description, comments, likes

   Split out of the single assets/js/app-37.js in build 38. The code is the
   same code: the split added the import and export lines, the setters at the end,
   and turned a write from another module into a setter call. */
import { T, desc, gname, name, statusLabel, typeLabel } from '../core/i18n.js';
import { L, U, go, setMeta, titlePath } from '../core/router.js';
import { CMT, DOC, FOLLOWING, ME, META0, RD, TCACHE, VIEW_SEQ, isArr, setVIEW_SEQ, state, titleKeyReady } from '../core/state.js';
import { loadComments, mapComment } from '../data/comments.js';
import { fBool, farr, findChapter, fsCommit, fsCommitAll, fsCreate, fsDelete, fsLikeTransforms, fsPatch, fsWArray, fstr, getChapters, getTitle, getTitleLikes } from '../data/firestore.js';
import { loadFollowing } from '../data/follow.js';
import { blockedNote, blockedNow } from '../data/moderation.js';
import { notifName, notifPhoto, notifyUser } from '../data/notifications.js';
import { chLabel, chName, fmtDate, isRead, lastFor } from '../data/reader.js';
import { canModerate, canPublish } from '../data/roles.js';
import { moveToSlug, titleSlug } from '../data/slugs.js';
import { confirmBox, failCardHtml, goneCardHtml } from '../ui/components.js';
import { $, byId, esc, toast } from '../ui/dom.js';
import { displayName } from './account.js';
import { photoShown, photoUrl } from './settings.js';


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
  var likedBy = isArr(t.likedBy) ? t.likedBy : [];
  var likes = t.likesCount || likedBy.length || 0;
  var mine = !!ME.uid && likedBy.indexOf(ME.uid) > -1;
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
        (t.author ? '<p class="tauthor"><b>' + esc(tt.authorLabel) + '</b>' +
          (t.authorUid ? '<a href="' + U(t.authorUid) + '">' + esc(t.author) + '</a>' : esc(t.author)) + '</p>' : '') +
      '</div>' +
      '<div class="tbody">' +
        (d ? '<div class="tdesc-w"><p class="tdesc clamp" id="tdesc">' + esc(d) + '</p>' +
          '<button class="more" type="button" id="tdesc-more" aria-expanded="false" hidden>' + esc(tt.readMore) + '</button></div>' : '') +
        (genres ? '<div class="chips">' + genres + '</div>' : '') +
        '<div class="tacts">' +
          (target
            ? '<a class="btn solid" href="' + readHref + '"><svg class="ico" aria-hidden="true"><use href="#i-play"/></svg>' + esc(resume ? tt.resumeCh : tt.readNow) + '</a>'
            : '<span class="quiet">' + esc(tt.noChapters) + '</span>') +
          '<button class="btn ghost' + (mine ? ' on' : '') + '" type="button" data-act="like" data-id="' + esc(id) + '"' +
            ' aria-pressed="' + (mine ? 'true' : 'false') + '" id="like-btn">' +
            '<svg class="ico" aria-hidden="true"><use href="#i-heart"/></svg>' +
            esc((mine ? tt.liked : tt.like) + (likes ? ' · ' + likes : '')) + '</button>' +
          '<button class="btn ghost" type="button" data-act="list" data-id="' + esc(id) + '">' + esc(inList ? tt.inList : tt.addList) + '</button>' +
          '<button class="btn ghost" type="button" data-act="copy" data-url="' + esc(L('/title/' + encodeURI((byId(id) && titleSlug(byId(id))) || id))) + '">' +
            '<svg class="ico" aria-hidden="true"><use href="#i-copy"/></svg>' + esc(tt.copyLink) + '</button>' +
          (canPublish()
            ? '<a class="btn ghost" href="' + L('/admin/title/' + encodeURIComponent(id)) + '">' +
              '<svg class="ico" aria-hidden="true"><use href="#i-pen"/></svg>' + esc(tt.editTitle) + '</a>'
            : '') +
          '<button class="btn ghost" type="button" data-act="report" data-id="' + esc(id) + '">' +
            '<svg class="ico" aria-hidden="true"><use href="#i-flag"/></svg>' + esc(tt.repBtn) + '</button>' +
        '</div>' +
      '</div>' +
    '</article>' +
    '<section class="tsec"><div class="lbl"><b>' + esc(tt.chaptersLabel) + '</b></div>' + chBlock + '</section>' +
    '<section class="tsec" id="cmt-sec"><div class="lbl"><b>' + esc(tt.commentsLabel) + '</b>' +
      '<span class="chip" id="cmt-n" style="pointer-events:none">0</span></div>' +
      '<div id="cmt-body"></div></section>';
}
/* a description is clamped to four lines; the toggle only exists when the text
   really is longer than that, and expanding never moves what the reader is
   looking at, because the growth is paid back with a scroll correction */
function bindDescToggle() {
  var p = document.getElementById('tdesc');
  var b = document.getElementById('tdesc-more');
  if (!p || !b) return;
  var over = p.scrollHeight - p.clientHeight > 2;
  if (!over) { b.setAttribute('hidden', ''); return; }
  b.removeAttribute('hidden');
  b.textContent = T().readMore;
  b.onclick = function () {
    var open = !p.classList.contains('clamp');
    var before = b.getBoundingClientRect().top + window.pageYOffset;
    if (open) p.classList.add('clamp'); else p.classList.remove('clamp');
    b.setAttribute('aria-expanded', open ? 'false' : 'true');
    b.textContent = open ? T().readMore : T().showLess;
    var after = b.getBoundingClientRect().top + window.pageYOffset;
    /* keep the button where the finger left it instead of jumping the page */
    if (Math.abs(after - before) > 1) window.scrollBy(0, after - before);
  };
}

/* ---------- stage 19: editing a comment, and reporting one ---------- */
export function saveCommentEdit(cid) {
  var el = document.getElementById('ce-text');
  if (!el) return;
  var v = String(el.value || '').replace(/\s+/g, ' ').trim();
  if (!v) return;
  if (v.length > 500) { toast(T().cmtTooLong); return; }
  fsPatch('titles/' + encodeURIComponent(CMT.id) + '/comments/' + encodeURIComponent(cid),
    { text: fstr(v), editedAt: fstr(new Date().toISOString()) }, ['text', 'editedAt']).then(function () {
    for (var i = 0; i < CMT.list.length; i++) {
      if (CMT.list[i].id === cid) { CMT.list[i].text = v; CMT.list[i].editedAt = new Date().toISOString(); }
    }
    CMT.editing = '';
    renderComments();
    toast(T().cEditDone);
  }).catch(function (e) {
    toast(T().cEditFail + ' ' + String((e && e.message) || e));
  });
}
function commentHtml(c, isReply) {
  var t = T(), mine = !!ME.uid && c.uid === ME.uid, liked = !!ME.uid && c.likes.indexOf(ME.uid) > -1;
  var ini = String(c.name || '?').trim().charAt(0).toUpperCase() || '?';
  return '<div class="cmt' + (isReply ? ' rep' : '') + '">' +
      '<span class="av' + (c.photoUrl ? ' has' : '') + '">' +
        (c.photoUrl ? '<img src="' + esc(c.photoUrl) + '" alt="">' : esc(ini)) + '</span>' +
      '<div class="cmt-b">' +
        '<div class="cmt-h">' + (c.uid
            ? '<a class="cmt-u" href="' + U(c.handle || c.uid) + '">' + esc(c.name || '—') +
              (c.handle ? '<span class="hnd" dir="ltr">@' + esc(c.handle) + '</span>' : '') + '</a>'
            : '<b>' + esc(c.name || '—') + '</b>') +
          '<small class="n">' + esc(fmtDate(c.at) || '') + '</small>' +
          (c.editedAt ? '<small class="cmt-ed">' + esc(t.cEdited) + '</small>' : '') + '</div>' +
        (CMT.editing === c.id
          ? '<div class="cmt-edit"><textarea id="ce-text" rows="3" maxlength="500">' + esc(c.text || '') + '</textarea>' +
            '<div class="cmt-ebar"><button class="btn solid sm" type="button" data-cesave="' + esc(c.id) + '">' + esc(t.cSave) + '</button>' +
            '<button class="btn ghost sm" type="button" data-cecancel="1">' + esc(t.cCancel) + '</button></div></div>'
          : '<p>' + esc(c.text || '') + '</p>') +
        '<div class="cmt-a">' +
          '<button class="cmt-l' + (liked ? ' on' : '') + '" type="button" data-clike="' + esc(c.id) + '"' +
            ' aria-pressed="' + (liked ? 'true' : 'false') + '">' +
            '<svg class="ico" aria-hidden="true"><use href="#i-heart"/></svg>' +
            esc(String(c.likes.length)) + '</button>' +
          (ME.uid && !blockedNow() ? '<button class="cmt-e" type="button" data-creply="' + esc(c.id) + '">' + esc(t.cReply) + '</button>' : '') +
          (mine ? '<button class="cmt-e" type="button" data-cedit="' + esc(c.id) + '">' + esc(t.cEdit) + '</button>' : '') +
          (!mine && ME.uid ? '<button class="cmt-f" type="button" data-crep="' + esc(c.id) + '">' + esc(t.repBtn) + '</button>' : '') +
          ((mine || canModerate()) ? '<button class="cmt-d" type="button" data-cdel="' + esc(c.id) + '">' + esc(t.cmtDelete) + '</button>'
                : (ME.uid && c.uid && !FOLLOWING[c.uid]
                    ? '<button class="cmt-f" type="button" data-follow="' + esc(c.uid) + '" aria-pressed="false">' + esc(t.follow) + '</button>'
                    : (ME.uid && c.uid ? '<button class="cmt-f on" type="button" data-follow="' + esc(c.uid) + '" aria-pressed="true">' + esc(t.following) + '</button>' : ''))) +
        '</div>' +
      '</div>' +
    '</div>';
}
/* the composer opens under the comment being answered, not at the bottom */
function replyComposerHtml() {
  var t = T();
  return '<div class="cmt-inline">' +
    '<div class="cmt-rq"><span>' + esc(t.cReplyingTo) + ' <b>' + esc((CMT.reply && CMT.reply.name) || '') + '</b></span>' +
      '<button type="button" class="cmt-x" data-crq-cancel="1" aria-label="' + esc(t.cCancelReply) + '">' +
      '<svg class="ico" aria-hidden="true"><use href="#i-x"/></svg></button></div>' +
    '<textarea id="cr-text" rows="2" maxlength="500" placeholder="' + esc(t.cmtPh) + '"></textarea>' +
    '<div class="cmt-row"><small class="n" id="cr-count">0 / 500</small>' +
      '<button class="btn solid sm" type="button" data-crq-send="1">' + esc(t.cmtSend) + '</button></div>' +
  '</div>';
}
export function renderComments() {
  var box = document.getElementById('cmt-body');
  if (!box) return;
  var t = T();
  var count = document.getElementById('cmt-n');
  if (count) count.textContent = String(CMT.list.length);
  var write;
  if (ME.uid && blockedNow()) {
    write = '<div class="frame cmt-in"><p class="cmt-note">' + esc(blockedNote()) + '</p></div>';
  } else if (!ME.uid) {
    write = '<div class="frame cmt-in"><p class="cmt-note">' + esc(t.cmtSignIn) + '</p>' +
      '<a class="btn ghost sm" href="' + L('/account') + '">' + esc(t.accountLabel) + '</a></div>';
  } else {
    write = '<div class="frame cmt-in">' +
      '<label class="sr" for="cmt-text">' + esc(t.cmtPh) + '</label>' +
      '<textarea id="cmt-text" rows="3" maxlength="500" placeholder="' + esc(t.cmtPh) + '">' + esc(CMT.draft || '') + '</textarea>' +
      '<div class="cmt-row"><small class="n" id="cmt-count">0 / 500</small>' +
        '<button class="btn solid sm" type="button" id="cmt-send">' + esc(t.cmtSend) + '</button></div>' +
      '</div>';
  }
  var list;
  if (CMT.busy) list = '<div class="cmt-skel"><i></i><i></i></div>';
  else if (CMT.fail) list = '<p class="cmt-note">' + esc(t.errLine) + '</p>';
  else if (!CMT.list.length) list = '<p class="cmt-note">' + esc(t.cmtEmpty) + '</p>';
  else {
    /* top-level comments keep the list; replies live under their parent, newest
       first, hidden until asked for. Nothing nests deeper than one level. */
    var tops = CMT.list.filter(function (c) { return !c.replyTo; });
    var kids = {};
    CMT.list.forEach(function (c) {
      if (!c.replyTo) return;
      (kids[c.replyTo] = kids[c.replyTo] || []).push(c);
    });
    Object.keys(kids).forEach(function (k) {
      kids[k].sort(function (a, b) { return String(b.at || '').localeCompare(String(a.at || '')); });
    });
    var withComposer = function (html, id) {
      return html + (CMT.reply && CMT.reply.onId === id ? replyComposerHtml() : '');
    };
    list = '<div class="rows cmt-list">' + tops.map(function (top) {
      var reps = kids[top.id] || [], open = !!CMT.open[top.id];
      var head = withComposer(commentHtml(top, false), top.id);
      var toggle = reps.length
        ? '<button class="cmt-more" type="button" data-cthread="' + esc(top.id) + '" aria-expanded="' + (open ? 'true' : 'false') + '">' +
          esc((open ? t.hideReplies : t.showReplies.replace('{n}', String(reps.length)))) + '</button>'
        : '';
      var body = open
        ? '<div class="cmt-reps">' + reps.map(function (r) { return withComposer(commentHtml(r, true), r.id); }).join('') + '</div>'
        : '';
      return '<div class="cmt-thread">' + head + toggle + body + '</div>';
    }).join('') + '</div>';
  }
  box.innerHTML = write + list;
}
export function toggleTitleLike(id) {
  if (blockedNow()) { toast(blockedNote()); return; }
  if (!ME.uid) { toast(T().cmtSignIn); go(L('/account')); return; }
  var t = byId(id) || TCACHE[id];
  if (!t) return;
  var twin = TCACHE[id] && TCACHE[id] !== t ? TCACHE[id] : null;
  var by = isArr(t.likedBy) ? t.likedBy.slice() : [];
  var at = by.indexOf(ME.uid), on = at < 0;
  if (on) by.push(ME.uid); else by.splice(at, 1);
  var before = { by: isArr(t.likedBy) ? t.likedBy.slice() : [], n: t.likesCount || 0 };
  var nextN = Math.max(0, (before.n || 0) + (on ? 1 : -1));
  t.likedBy = by;
  t.likesCount = nextN;
  if (twin) { twin.likedBy = by.slice(); twin.likesCount = nextN; }
  viewTitle(id, true);
  fsCommit('titles/' + encodeURIComponent(id), fsLikeTransforms(ME.uid, on)).catch(function () {
      t.likedBy = before.by; t.likesCount = before.n;
      if (twin) { twin.likedBy = before.by.slice(); twin.likesCount = before.n; }
      viewTitle(id, true);
      toast(T().likeFail);
    });
}
export function toggleCommentLike(cid) {
  if (!ME.uid) { toast(T().cmtSignIn); go(L('/account')); return; }
  if (blockedNow()) { toast(blockedNote()); return; }
  var c = null, i;
  for (i = 0; i < CMT.list.length; i++) if (CMT.list[i].id === cid) c = CMT.list[i];
  if (!c) return;
  var at = c.likes.indexOf(ME.uid), before = c.likes.slice(), adding = at < 0;
  if (adding) c.likes.push(ME.uid); else c.likes.splice(at, 1);
  renderComments();
  /* changed (build 32): one transform commit that adds or removes only the
     caller's own uid, the same shape a title like uses. Writing the whole array
     back would race another reader's like and could drop it. */
  fsCommitAll([fsWArray('titles/' + encodeURIComponent(CMT.id) + '/comments/' + encodeURIComponent(cid),
    'likes', ME.uid, adding)]).then(function () {
      /* the author hears about a like once, and never about their own */
      if (adding && c.uid && c.uid !== ME.uid) {
        var tt = byId(CMT.id) || {};
        notifyUser(c.uid, 'like_' + cid + '_' + ME.uid, {
          type: fstr('comment_like'), from: fstr(ME.uid), fromName: notifName(), fromPhoto: notifPhoto(),
          titleId: fstr(CMT.id), titleName: fstr(state.lang === 'en' ? (tt.en || tt.ar || '') : (tt.ar || tt.en || '')),
          commentId: fstr(cid), commentText: fstr(String(c.text || '').slice(0, 120)),
          at: fstr(new Date().toISOString()), read: fBool(false)
        });
      }
    }).catch(function () {
      c.likes = before; renderComments(); toast(T().likeFail);
    });
}
export function postReply() {
  var el = document.getElementById('cr-text');
  var t = T();
  if (!ME.uid || !el || !CMT.reply) return;
  if (blockedNow()) { toast(blockedNote()); return; }
  var text = String(el.value || '').replace(/\s+/g, ' ').trim();
  if (!text) return;
  if (text.length > 500) { toast(t.cmtTooLong); return; }
  var rq = CMT.reply;
  /* answering a reply names the person in the text, the way a thread reads */
  /* the isolate keeps "@name" reading left to right inside an Arabic sentence */
  var shown = rq.isReply && rq.name ? '\u2066@' + rq.name + '\u2069 ' + text : text;
  if (shown.length > 500) shown = shown.slice(0, 500);
  var tt = byId(CMT.id) || {};
  fsCreate('titles/' + encodeURIComponent(CMT.id) + '/comments', {
    uid: fstr(ME.uid),
    name: fstr(displayName()),
    photoUrl: fstr(photoShown()),
    text: fstr(shown),
    at: fstr(new Date().toISOString()),
    likes: farr([]),
    replyTo: fstr(rq.rootId),
    replyToUid: fstr(rq.uid || ''),
    replyToName: fstr(rq.name || '')
  }).then(function (doc) {
    var newId = String((doc && doc.name) || '').split('/').pop();
    CMT.list.unshift(mapComment(doc));
    CMT.open[rq.rootId] = true;
    CMT.reply = null;
    if (rq.uid && rq.uid !== ME.uid) {
      /* changed (build 32): keyed to this reply's own document, so answering
         twice is two notices and a repeat of one is none */
      notifyUser(rq.uid, 'reply_' + newId + '_' + ME.uid, {
        type: fstr('reply'), from: fstr(ME.uid), fromName: notifName(), fromPhoto: notifPhoto(),
        titleId: fstr(CMT.id), titleName: fstr(state.lang === 'en' ? (tt.en || tt.ar || '') : (tt.ar || tt.en || '')),
        commentId: fstr(newId), commentText: fstr(shown.slice(0, 120)),
        at: fstr(new Date().toISOString()), read: fBool(false)
      });
    }
    renderComments();
    toast(t.cReplyDone);
  }).catch(function (e) {
    toast(t.cmtFail + ' ' + String((e && e.message) || e));
  });
}
export function postComment() {
  var el = document.getElementById('cmt-text');
  if (!ME.uid) return;
  if (blockedNow()) { toast(blockedNote()); return; }
  if (!el) return;
  var text = String(el.value || '').replace(/\s+/g, ' ').trim();
  if (!text) return;
  if (text.length > 500) { toast(T().cmtTooLong); return; }
  var btn = document.getElementById('cmt-send');
  if (btn) { btn.disabled = true; btn.textContent = T().working; }
  var rq = CMT.reply;
  var fields = {
    uid: fstr(ME.uid),
    name: fstr(displayName()),
    handle: fstr((DOC && DOC.handle) || ''),
    photoUrl: fstr(photoShown()),
    text: fstr(text),
    at: fstr(new Date().toISOString()),
    likes: farr([])
  };
  if (rq) {
    fields.replyTo = fstr(rq.rootId || rq.id);
    fields.replyToName = fstr(rq.name || '');
    fields.replyToText = fstr(String(rq.text || '').slice(0, 120));
    fields.replyToUid = fstr(rq.uid || '');
  }
  fsCreate('titles/' + encodeURIComponent(CMT.id) + '/comments', fields).then(function (doc) {
    var newId = String((doc && doc.name) || '').split('/').pop();
    CMT.list.unshift(mapComment(doc));
    CMT.draft = '';
    CMT.reply = null;
    /* the person answered hears about it, once, and never themselves */
    if (rq && rq.uid && rq.uid !== ME.uid) {
      var tt = byId(CMT.id) || {};
      notifyUser(rq.uid, 'reply_' + newId + '_' + ME.uid, {
        type: fstr('reply'), from: fstr(ME.uid), fromName: notifName(), fromPhoto: notifPhoto(),
        titleId: fstr(CMT.id), titleName: fstr(state.lang === 'en' ? (tt.en || tt.ar || '') : (tt.ar || tt.en || '')),
        commentId: fstr(newId), commentText: fstr(text.slice(0, 120)),
        at: fstr(new Date().toISOString()), read: fBool(false)
      });
    }
    renderComments();
  }).catch(function (e) {
    if (btn) { btn.disabled = false; btn.textContent = T().cmtSend; }
    toast(T().cmtFail);
  });
}
export function deleteComment(cid) {
  confirmBox({
    title: T().cmtDelQ, body: T().cmtDelLine, ok: T().cmtDelete, danger: true, done: function () {
      fsDelete('titles/' + encodeURIComponent(CMT.id) + '/comments/' + encodeURIComponent(cid)).then(function () {
        CMT.list = CMT.list.filter(function (c) { return c.id !== cid; });
        renderComments();
      }, function () { toast(T().cmtFail); });
    }
  });
}

export function viewTitle(addr, keepScroll) {
  var box = $('view-title');
  if (!byId(addr) && !TCACHE[addr]) {
    /* changed (build 34): the address may be a slug, and on a cold open the list it
       is resolved against has not arrived yet. Wait for it before calling the key
       missing, and let only the newest view answer. */
    var seq = setVIEW_SEQ(VIEW_SEQ + 1);
    if (!keepScroll) box.innerHTML = '<div class="frame state"><span class="kick">' + esc(T().loading) + '</span></div>';
    titleKeyReady(addr).then(function (id) {
      if (seq !== VIEW_SEQ) return;
      if (!id) { box.innerHTML = goneCardHtml(false); return; }
      viewTitle(id, keepScroll);
    }, function () {});
    return;
  }
  var id = addr;
  var mine = setVIEW_SEQ(VIEW_SEQ + 1);
  if (!keepScroll) box.innerHTML = '<div class="frame state"><span class="kick">' + esc(T().loading) + '</span></div>';
  /* changed (build 36): the like fields are read whenever the object about to be
     painted does not carry them yet, whatever keepScroll says. A cold load paints
     twice - the route first, then the in-place paint after the list arrives - and
     the second one is what stays, so gating the read on keepScroll alone meant the
     cold load never read them at all. Gating on the object instead means the read
     happens exactly once: a merged object, or one a like just updated, never
     re-reads, which is also what keeps a pressed like from being overwritten. */
  var tq = getTitle(id);
  var likesQ = tq.then(function (t) { return isArr(t.likedBy) ? null : getTitleLikes(id); });
  Promise.all([tq, getChapters(id).catch(function () { return []; }), likesQ])
    .then(function (res) {
      if (mine !== VIEW_SEQ) return;
      var t = res[0];
      if (res[2]) { t.likedBy = res[2].likedBy; t.likesCount = res[2].likesCount; }
      box.innerHTML = titlePageHtml(t, res[1]);
      moveToSlug(t);
      if (CMT.id === t.id && (CMT.list.length || CMT.busy)) renderComments();
      else loadComments(t.id);
      bindDescToggle();
      if (ME.uid) loadFollowing().then(function () { renderComments(); });
      var d = desc(t);
      setMeta((name(t) || t.id) + ' — كادر', d && d.trim().length > 4 ? d : META0.desc);
      if (!keepScroll) window.scrollTo(0, 0);
    })
    .catch(function () {
      if (mine !== VIEW_SEQ) return;
      /* a title the list knows about that failed to load is not a missing title */
      box.innerHTML = byId(id) ? failCardHtml(false) : goneCardHtml(false);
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
export function openChSheet() {
  renderChSheet();
  $('chsheet').setAttribute('data-open', '1');
}
export function closeChSheet() {
  var el = $('chsheet');
  if (el) el.setAttribute('data-open', '0');
}
