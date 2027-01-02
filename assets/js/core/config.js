/* KADER / core/config.js
   the project constants and the site root, worked out from where this module was loaded from

   Split out of the single assets/js/app-37.js in build 38. The code is the
   same code: the split added the import and export lines, the setters at the end,
   and turned a write from another module into a setter call. */

export var FIREBASE = {
  projectId: 'vanitas-manga',
  apiKey: 'AIzaSyBsUgAqgBRuSdggBq706jXlJ_EM451B8hI',
  authDomain: 'vanitas-manga.firebaseapp.com'
};
export var FS_TITLES = 'https://firestore.googleapis.com/v1/projects/' + FIREBASE.projectId +
                '/databases/(default)/documents/titles';

/* the site root, worked out from where this script was loaded from.
   A generated title page loads ../../../assets/js/app.js, so BASE is still the root. */
export var BASE = (function () {
  /* changed (build 37): this file is an ES module now, and document.currentScript
     is null inside a module - the exact failure that broke build 24 when the
     script was renamed. import.meta.url is the module's own address, so the root
     is worked out from where the file really is, whatever the page is called and
     however deep it sits (a generated title page loads it three levels up).
     It still does not assume a file name: anything under assets/js/ resolves to
     the same root. */
  var s = String(new URL('.', import.meta.url)).split('#')[0].split('?')[0];
  var i = s.indexOf('/assets/js/');
  if (i >= 0) return s.slice(0, i + 1);
  if (s) return s.replace(/[^\/]*$/, '');
  var u = String(location.href).split('#')[0];
  return u.replace(/[^\/]*$/, '');
})();