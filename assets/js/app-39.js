/* KADER / app-38.js - the entry
   The app used to be one file, app.js: the i18n dictionary, the Firestore read,
   all rendering. Build 38 splits it into modules; this file is the only thing a
   page loads, and it imports the rest in order.

   Nothing on any page is invented: every title comes from Firestore. */

import { boot, showBootError } from './core/boot.js';
import { BOOTERR, setBOOTERR, setENTRY_BUILD, state } from './core/state.js';
import { render } from './views/home.js';

/* the build this entry was compiled with; stamp() keeps it in step with build.json */
setENTRY_BUILD('39');

/* the boot runs at the end of this file, after every module above has evaluated */
/* a throw anywhere before the first render must not look like a slow network */
window.addEventListener('error', function (e) {
  if (state.loaded || state.failed) return;
  state.loaded = true; state.failed = true;
  if (!BOOTERR) setBOOTERR({ at: 'script', msg: String((e && e.message) || 'error') });
  try { render(); } catch (err) {}
  showBootError();
});
window.addEventListener('unhandledrejection', function (e) {
  if (state.loaded || state.failed) return;
  state.loaded = true; state.failed = true;
  var r = e && e.reason;
  if (!BOOTERR) setBOOTERR({ at: 'promise', msg: String((r && r.message) || r || 'rejected') });
  try { render(); } catch (err) {}
  showBootError();
});
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();
