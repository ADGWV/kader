/* KADER / data/roles.js
   roles, what each one may do, and the one admin identity

   Split out of the single assets/js/app-37.js in build 38. The code is the
   same code: the split added the import and export lines, the setters at the end,
   and turned a write from another module into a setter call. */
import { T, name } from '../core/i18n.js';
import { ADMIN_EMAIL, ADU, DOC, ME, state } from '../core/state.js';
import { esc, toast } from '../ui/dom.js';
import { displayName } from '../views/account.js';
import { renderAdminUsers } from '../views/admin.js';
import { photoShown, photoUrl } from '../views/settings.js';
import { token } from './auth.js';
import { fnum, fsErr, fsWrite, fstr, mapUser, userUrl } from './firestore.js';

/* The role is a mark, not a permission. The panel gate is still the admin
   identity (ADMIN_EMAIL), never this field, and a «مشرف» gets nothing beyond
   what an ordinary member can do.
   Adding a role is one line here: an id, its two labels, and where it sits. */
var ROLE_DEFS = [
  { id: 'admin', ar: 'مسئول', en: 'Admin', rank: 4,
    arWhat: 'كل حاجة: لوحة الإدارة، العناوين والشباتر، الرفع، الأدوار، وحذف أي تعليق.',
    enWhat: 'Everything: the panel, titles and chapters, uploads, roles, and deleting any comment.' },
  { id: 'mod', ar: 'مشرف', en: 'Mod', rank: 3,
    arWhat: 'حذف أي تعليق. مفيش لوحة إدارة.',
    enWhat: 'Deleting any comment. No panel.' },
  { id: 'publisher', ar: 'ناشر', en: 'Publisher', rank: 2,
    arWhat: 'إضافة وتعديل العناوين والشباتر. مفيش حذف تعليقات ولا أدوار.',
    enWhat: 'Adding and editing titles and chapters. No comment deletion, no roles.' },
  { id: 'member', ar: 'عضو', en: 'Member', rank: 1,
    arWhat: 'إعجاب وتعليق ومتابعة.',
    enWhat: 'Like, comment and follow.' }
];
export var ROLES = ROLE_DEFS.map(function (r) { return r.id; });
function roleDef(id) {
  for (var i = 0; i < ROLE_DEFS.length; i++) if (ROLE_DEFS[i].id === id) return ROLE_DEFS[i];
  return ROLE_DEFS[ROLE_DEFS.length - 1];
}
export function effRole(u) {
  if (!u) return 'member';
  var r = String(u.role || '');
  if (ROLES.indexOf(r) > -1) return r;
  /* the account the panel already trusts is the owner, with nothing to set */
  if (u.id && ME.uid && u.id === ME.uid && String(ME.email || '').toLowerCase() === ADMIN_EMAIL) return 'admin';
  return 'member';
}
export function roleName(r) {
  var d = roleDef(r);
  return state.lang === 'en' ? d.en : d.ar;
}
export function roleWhat(r) {
  var d = roleDef(r);
  return state.lang === 'en' ? d.enWhat : d.arWhat;
}
/* every permission decision reads the role from the account document, never
   from anything the browser could set on its own */
function myRole() { return effRole(selfUser()); }
export function canModerate() { var r = myRole(); return r === 'admin' || r === 'mod'; }
export function canPublish() { var r = myRole(); return r === 'admin' || r === 'publisher'; }
export function canPanel() { return isAdmin() || myRole() === 'publisher'; }
export function roleChip(u) {
  var r = effRole(u);
  if (r === 'member') return '';
  return '<span class="rl rl-' + r + '">' + esc(roleName(r)) + '</span>';
}
export function selfUser() {
  return {
    id: ME.uid, name: displayName(), email: ME.email || '',
    role: (DOC && DOC.role) || '', photoUrl: photoShown(),
    followersCount: (DOC && DOC.followersCount) || 0,
    followingCount: (DOC && DOC.followingCount) || 0
  };
}
export function setRole(uid, role) {
  var t = T();
  if (!isAdmin() || !uid || uid === ME.uid || ROLES.indexOf(role) === -1) return;
  var before = null;
  for (var i = 0; i < ADU.list.length; i++) if (ADU.list[i].id === uid) before = ADU.list[i].role || '';
  ADU.open = '';
  renderAdminUsers();
  fsWrite('users/' + encodeURIComponent(uid), { role: fstr(role) }, ['role']).then(function () {
    for (var j = 0; j < ADU.list.length; j++) if (ADU.list[j].id === uid) ADU.list[j].role = role;
    toast(t.roleSaved);
    renderAdminUsers();
  }).catch(function (e) {
    for (var k = 0; k < ADU.list.length; k++) if (ADU.list[k].id === uid) ADU.list[k].role = before;
    toast(t.roleFail + ' ' + String((e && e.message) || e));
    renderAdminUsers();
  });
}
export function getUser(uid) {
  return token().then(function (tk) {
    if (!tk) throw new Error('NO_AUTH');
    return fetch(userUrl(uid), { headers: { Authorization: 'Bearer ' + tk } });
  }).then(function (r) {
    if (r.status === 404) return null;
    if (!r.ok) return r.text().then(function (b) { throw new Error(fsErr(r.status, b)); });
    return r.json();
  }).then(function (j) { return j ? mapUser(j) : null; });
}
function setCount(uid, key, n) {
  var f = {}; f[key] = fnum(n);
  return fsWrite('users/' + encodeURIComponent(uid), f, [key]);
}
function linkDoc(path, uid) {
  return fsWrite(path, { uid: fstr(uid), at: fstr(new Date().toISOString()) });
}

export function isAdmin() {
  return !!ME.uid && String(ME.email || '').toLowerCase() === ADMIN_EMAIL;
}