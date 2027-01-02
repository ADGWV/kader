/* KADER / views/notifications.js
   the notifications screen

   Split out of the single assets/js/app-37.js in build 38. The code is the
   same code: the split added the import and export lines, the setters at the end,
   and turned a write from another module into a setter call. */
import { T } from '../core/i18n.js';
import { ME } from '../core/state.js';
import { loadNotifs, markAllRead, notifRows } from '../data/notifications.js';
import { $, esc } from '../ui/dom.js';
import { authFormHtml } from './account.js';

export function viewNotifications() {
  var box = $('view-notifs'), t = T();
  if (!box) return;
  if (!ME.uid) {
    box.innerHTML = '<div class="lbl" style="margin-top:16px"><b>' + esc(t.notifTitle) + '</b></div>' + authFormHtml();
    return;
  }
  box.innerHTML = '<div class="lbl" style="margin-top:16px"><b>' + esc(t.notifTitle) + '</b></div>' +
    '<div id="notif-rows" style="margin-top:12px">' + notifRows() + '</div>';
  loadNotifs().then(function () {
    var rows = $('notif-rows');
    if (rows) rows.innerHTML = notifRows();
    markAllRead();
  });
}
