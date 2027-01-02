# ARCHITECTURE — كادر (KADER)

الإصدار: build 38 · يناير 2027
هذا المستند يوصف المشروع كما هو منشور فعلًا، مش كما يُفترض أن يكون. كل رقم وكل مسار وكل اسم دالة هنا مقروء من المستودع نفسه.

---

## 1. نظرة سريعة

الموقع صفحة واحدة (SPA) بلا سيرفر تطبيق وبلا خطوة بناء. ثلاث حالات تشغيل فقط:

| الطبقة | ما هي | أين |
|---|---|---|
| الواجهة | `index.html` (القشرة) + دخول واحد `assets/js/app-<N>.js` (1.3 KB) يستورد 36 وحدة تحت `assets/js/core|data|ui|views` (حوالي 407 KB إجمالًا) + ملف تنسيق واحد `assets/css/main-<N>.css` (حوالي 89 KB) | المستودع، تُخدم من GitHub Pages |
| البيانات والهوية | Firestore + Firebase Auth عبر REST مباشرة | مشروع `vanitas-manga` |
| الصور | ملفات داخل المستودع نفسه تحت `assets/uploads/` | تُرفع بـ GitHub Contents API |

لا يوجد npm، ولا bundler، ولا TypeScript، ولا SDK للـ Firebase في الصفحة. كل شيء `fetch` مباشر إلى REST endpoints.

### من build 37: السكربت وحدة ES

- القشرة بتحمّل السكربت بـ `<script type="module" src="assets/js/app-<N>.js?v=<N>">`. وقتها كان الملف واحدًا زي ما هو، لكن المتصفح بقى بيشغّله كوحدة: مؤجّل بعد تحليل الصفحة، وصارم، ومحلي النطاق. (من build 38 بقى جراف وحدات — البند اللي بعده.)
- جذر الموقع `BASE` بقى بيتحسب من `import.meta.url` بدل `document.currentScript`، لأن الأخير بيبقى `null` جوه الوحدة. ده نفس الخطأ اللي كسر بناء 24 لما اتغير اسم السكربت.
- صفحاﺕ العناوين في `ar/title/` و`en/title/` بتتولد من `index.html` كقالب، فبتحمل نفس الوسم مع مسار `../../../assets/js/`. والوحدة بتحل استيراداتها بالنسبة لمكان الملف نفسه، فعمق الصفحة مش مهم.
- بوابة البناء `tools/check-module.mjs` بقت شرط قبل أي نشر: بتنسخ الملف لنسخة `.mjs` وتشغّل عليه `node --check` (تحليل حقيقي كوحدة ES)، وبعدها بتستورد الملف فعلًا في jsdom بقشرة `index.html` الحقيقية وشبكة موقوفة، وبتتأكد إنه وصل لأول رسم، وإن الثيم واللغة اتطبقوا، وإن التحميل وصل للشبكة، وإن مفيش خطأ ولا rejection. كود الخروج لازم يكون 0.
- الهارنس (`site-check.mjs`) لسه بيستبدل تعبير `import.meta.url` بعنوان ثابت للاختبارات المسوقة جوه vm، لكنه بقى بيشغّل البوابة الأول: هارنس أخضر بلا بوابة مش أخضر. لو jsdom مش مثبّت البوابة بتطبع SKIP، والهارنس بيفشل وقتها - التخطي مش نجاح.
- أول نشر للوحدة فشل على الموقع الحقيقي: `fsCreate` و`fsDelete` كانوا معرّفين مرتين على المستوى الأعلى. السكربت الكلاسيكي بيسمح بالتكرار (التعريف الأخير بيكسب)، لكن نطاق الوحدة معجمي، فالتكرار بقى خطأ صياغة والصفحة بقت فاضية. اتشال التعريف الأول من الاتنين، والتاني - اللي كان شغّال فعلًا - اتساب زي ما هو، فالسلوك ما اتغيرش.
- التقسيم لملفات (core/data/ui/views + تنسيق مقسّم) هو الخطوة الجاية، ولسه **مش** منشور. المستند ده لازم يتحدّث في نفس البناء اللي بيتقسم فيه، مش قبله.

### من build 38: الوحدات

- المنطق انقسم على 36 وحدة تحت `assets/js/`، والدخول `app-38.js` بقى 31 سطرًا: استيرادات، ومستمعا الخطأ، ونداء `boot()`.
- مافيش bundler ولا خطوة بناء: المتصفح بيحل الاستيرادات النسبية بنفسه. كل ملف تحت 46 KB، فالحد اللي كان بيوجع في محرّر GitHub (262,145 بايت للملف) بقى مش موجود.
- الكود نفسه ما اتغيرش: 538 تعريفًا على المستوى الأعلى اتأكد إنها موجودة حرفيًا في `app-37.js` بعد عكس التعديلين الميكانيكيين الوحيدين (بادئة `export`، ونداء الـ setter). الأرقام في القسم 3.4.
- تنسيق الصفحة لسه ملف واحد `main-<N>.css` زي ما هو؛ تقسيمه مش في هذا البناء.

---

## 2. شجرة المستودع الحقيقية

```
/
├── index.html                      الصفحة الوحيدة: كل الشاشات كحاويات <main> مخفية، والهيدر وشريط التبويبات والبحث والنوافذ. حيّة.
├── 404.html                        صفحة GitHub Pages لأي مسار غير موجود. حيّة.
├── .nojekyll                       يمنع معالجة Jekyll على Pages. حيّة.
├── build.json                      رقم البناء الوحيد في المشروع (28). حيّ.
├── firestore.rules                 قواعد Firestore كاملة، المصدر الوحيد من build 28. تُنشر يدويًا من Firebase Console.
├── build.js                        يدمج الصفحة في ملف واحد dist/kader-preview.html للفتح أوفلاين. أداة تطوير، ليست جزءًا من النشر.
├── README.md                       وصف المشروع والتشغيل والمسارات. حيّ.
├── assets/
│   ├── css/main.css                كل التصميم: توكنز الثيمين، المكوّنات، نظام الأزرار والحقول (stage 26)، الإيقاع (stage 27).
│   ├── js/app-<N>.js               الدخول: استيرادات + آخر أربع سطور فقط. التفصيل في القسم 3.
│   ├── js/core/                    config · i18n · genres · state · router · boot
│   ├── js/data/                    firestore · auth · slugs · handles · roles · follow · moderation ·
│   │                               notifications · comments · reports · reader · birth · github · archive · library
│   ├── js/ui/                      dom · components · events · pull-refresh
│   ├── js/views/                   home · explore · search · title · reader · profile · account · settings ·
│   │                               admin · admin-upload · notifications  (شاشة لكل وحدة)
│   └── js/app-<N-1>.js…            ملفات البناءات السابقة (ملف واحد لكل بناء) باقية زي ما هي، ماتحذفتش.
│   ├── fonts/                      Kufam-900 (خط العرض) + Kufam-OFL.txt + Cairo-900 (بديل) + Almarai 400/800 + PlexMono 400/600.
│   ├── og.png                      صورة المشاركة الافتراضية.
│   └── uploads/                    الصور المرفوعة من لوحة الإدارة: avatars/، titles/<id>/chapters/<n>/، titles/_new/.
├── ar/title/<id>/index.html        صفحة عنوان ثابتة (عربي) لبطاقة المشاركة. مولّدة آليًا.
├── en/title/<id>/index.html        نفسها بالإنجليزي.
├── docs/
│   ├── SRS.md                      متطلبات النظام (هذا المستند رفيقه).
│   ├── ARCHITECTURE.md             هذا الملف.
│   ├── storage-rules-stage4.txt           قواعد Storage (Storage غير مستخدم).
│   └── uploads-github.md                  خطوات توكن الرفع.
└── tools/
    ├── build-stamp.mjs             يكتب/يتحقق من رقم البناء في كل القشور وفي ملف السكربت، ويقرأ أسماء الملفات من index.html.
    ├── check-module.mjs            بوابة النشر: تحلل الملف كوحدة ES (node --check على نسخة .mjs) وبعدين تستورده في jsdom وتتأكد من أول رسم.
    ├── gen-title-pages.mjs         يولّد صفحات العناوين الثابتة من Firestore.
    └── firestore-backup.mjs        يأخذ نسخة JSON من المجموعات العامة.
```

ملاحظات على الملفات:
- لا توجد نسخ rollback داخل المستودع. النسخ القديمة (`assets/js/app-24.js`، `app-25.js`، `app-26.js`، `assets/css/main-26.css`) اتشالت من `main` في build 28؛ الرجوع بقى على git history نفسه (`git show <commit>:assets/js/app.js`)، ومش موجودة في الشجرة ولا في أي zip.
- `firestore.rules` في جذر المستودع هو المصدر الوحيد للقواعد من build 28. بيتنشر يدويًا: انسخ الملف كله والصقه في Firebase Console → Firestore → Rules → Publish. مافيش CI بينشره.
- `tools/check-module.mjs` هي بوابة النشر: `node tools/check-module.mjs assets/js/app-<N>.js` لازم تنجح (كود خروج 0) قبل أي zip. سبب وجودها إن بناء 37 وصل الموقع وهو ملف مش قابل للتحليل كوحدة، والهارنس ساعتها عدّى كل اختباراته لأنه ماكانش بيحلّل الملف أصلًا.
- البوابة نفسها بتشتغل على GitHub كمان: `.github/workflows/parse-gate.yml` بيقرأ `build.json` ويشغّل `tools/check-module.mjs` على الملف المنشور في كل push لـ `main` (خطوة التحليل فقط، لأن jsdom مش مثبّت هناك؛ خطوة الإقلاع بتشتغل على جهاز البناء).
- `tools/rules-tests/run.mjs` بيشغّل الإيموليتور ويجرّب القواعد كحالات مسماة (قراءة/كتابة حقيقية بهويات مختلفة). `tools/csp-hash.mjs` بيتأكد إن الـ CSP في `index.html` بيسمح للسكريبت الإنلاين بتاع أول رسم (لو السكريبت اتغير والهاش لأ، الصفحة بتفقد اللغة والثيم بصمت).
- سياسة الأمان (CSP) في `<meta>` داخل `index.html`، ومنسوخة في صفحات العناوين مع هاش إضافي للسطر اللي بيحمل `KADER_BOOT`. مافيش wildcard في السياسة: المضيفين مكتوبين بالاسم.
- `ar/title/` و`en/title/` مولّدة: لا تُحرَّر يدويًا، تُعاد بالـ generator أو بالـ workflow كل 30 دقيقة.

---

## 3. خريطة الوحدات (build 38)

المنطق مش ملف واحد من build 38. الدخول `assets/js/app-38.js` (31 سطرًا، 1.3 KB) وفيه استيرادات وأربع سطور تنفيذ فقط، والباقي 36 وحدة تحت `assets/js/`. المتصفح هو اللي بيحل الاستيرادات: مافيش npm، ولا bundler، ولا خطوة بناء، ولا حتى `import maps`.

### 3.1 قواعد الوحدات

- كل وحدة ملف ES module عادي. استيراداتها نسبية وبامتداد `.js` صريح (`import { state } from '../core/state.js';`) — المتصفح مش بيخمّن الامتداد.
- كل استيراد بالاسم. مافيش `export default` ولا `import *`.
- **وحدة واحدة تملك كل قيمة متغيرة على مستوى الوحدة.** الربط المستورد في ES modules للقراءة فقط، فالوحدة التانية اللي عايزة تغيّر القيمة بتنادي الـ setter اللي الوحدة المالكة بتصدّره: `setDOC`, `setME`, `setBOOTERR`, `setRD`, … الـ setters في آخر الملف اللي بيصدّرها، ومكتوب فوقها إن ده مكان الكتابة الوحيد من بره. القيمة نفسها في مكانها؛ اللي بيتغير إن الكتابة بتمر بدالة.
- الدوائر مسموحة ومقصودة (الراوتر بيستورد الواجهات، والواجهات بتستورد الراوتر). ده آمن هنا لأن كل الوحدات بتعرّف دوال و`var` بس، ومفيش كود بيشتغل وقت التقييم غير `boot()` في آخر الدخول — بعد ما كل الوحدات اتقيّمت.
- `var BUILD` في `core/state.js` وبس. `tools/build-stamp.mjs` بيلاقيه بالبحث في الوحدات ومش بيفترض اسم ملف، و`--check` بيفشل لو لقاه في أكتر من وحدة أو في ولا واحدة.
- القشرة بتحمّل الدخول فقط: `<script type="module" src="assets/js/app-<N>.js?v=<N>">`. أي وحدة تانية بتوصل عن طريق الاستيراد، مش عن طريق وسم سكربت.

### 3.2 الوحدات

| الوحدة | السطور | إيه فيها |
|---|---|---|
| `app-38.js` (الدخول) | 31 | استيرادات، مستمعا `error` و`unhandledrejection`، ونداء `boot()` |
| `core/config.js` | 32 | `FIREBASE`, `FS_TITLES`, `BASE` (من `import.meta.url`) |
| `core/i18n.js` | 1105 | قاموس `I18N` بكل مفتاح في اللغتين، `T()`, `name/desc/gname`, `applyLang`, `switchLang` |
| `core/genres.js` | 102 | جدول التصنيفات، الإملاءات البديلة، `normStr/normGenre` |
| `core/state.js` | 291 | كل المتغيرات الحيّة: `state`, `ME`, `DOC`, `SESS`, `TCACHE`, `RDS`, `AD`, `BOOTERR`, `BUILD`, … + `lsGet/lsSet/lsJSON`, `applyTheme` |
| `core/router.js` | 275 | `L`, `parseRoute`, `pathFor`, `canon`, `route`, `setView`, `setMeta`, `go`, `openReader`, `U`, `profilePath` |
| `core/boot.js` | 109 | `boot`, `step`, `showBootError`, `staleShell`, `shellMismatch`, `selfHeal` |
| `data/firestore.js` | 381 | REST: `fsGet`, `fsWrite`, `fsCommit`, `fsSend`, `fsCreate/fsPatch/fsDelete`, `fieldVal`, `mapDoc`, `mapUser`, `deniedSay`, `loadDoc/putDoc/syncDoc` |
| `data/auth.js` | 272 | `doGoogle`, `loadFb`, `token`, `loadSession/clearSession`, `doSignIn/doSignUp/doReset`, `addEmail`, `ensurePrivateAccount` |
| `data/slugs.js` | 106 | `slugifyTitle`, `titleSlug`, `resolveTitleKey`, `claimSlug`, `moveToSlug`, `allTitles` |
| `data/handles.js` | 197 | `suggestHandle`, `validHandle`, `claimHandle`, `handleQuota`, `resolveProfile`, `checkHandle` |
| `data/roles.js` | 111 | `ROLE_DEFS`, `effRole`, `myRole`, `canPanel/canModerate/canPublish`, `isAdmin` |
| `data/follow.js` | 118 | `loadFollowing`, `followUser`, `followCount`, `paintFollow` |
| `data/moderation.js` | 225 | `setBanned`, `purgeMember`, `countAll`, `recountMine`, `pruneStale`, `sweepTitleFromLists` |
| `data/notifications.js` | 133 | `notifyUser`, `notifyListOwners`, `loadNotifs`, `notifRows`, `markAllRead` |
| `data/comments.js` | 95 | `mapComment`, `loadComments`, `fetchCommentsFor`, `paintProfileComments` |
| `data/reports.js` | 193 | `submitReport`, `loadReports`, `repRowsHtml`, `resolveReport`, `deleteReport` |
| `data/reader.js` | 158 | `readState`, `isRead/setRead`, `bm*` (العلامات), `saveProgress`, `restorePage`, `applyReaderSet` |
| `data/birth.js` | 75 | `birthAge`, `checkBirth`, `loadBirth`, `birthLine` |
| `data/github.js` | 221 | `ghToken`, `ghApi`, `ghPut`, `uploadFile`, `webpBlob`, `imgFallback` |
| `data/archive.js` | 97 | قراءة zip في المتصفح: `zipList`, `zipRead`, `unzipPages` |
| `data/library.js` | 51 | `loadLive`, `load` — تحميل قائمة العناوين |
| `ui/dom.js` | 92 | `$`, `esc`, `num`, `nnum`, `byId`, `show`, `toast`, `copyText`, `readForm` |
| `ui/components.js` | 401 | `renderNav`, `rowHtml`, `card3Html`, `gridHtml`, `segHtml`, `dd*` (القائمة المنسدلة), `confirmBox`, `bindModal`, `skelHtml` |
| `ui/events.js` | 447 | `bind()` (كل المستمعين) و`bindAdmin()` |
| `ui/pull-refresh.js` | 142 | `ptr*` — السحب للتحديث |
| `views/home.js` | 252 | `render`, `renderHero`, `renderContinue`, `renderLatest`, `renderLibrary`, `renderRanked`, `renderGenres`, `renderEmpty` |
| `views/explore.js` | 116 | `exploreHtml`, `viewExplore`, `setExplore`, `clearFilters` |
| `views/search.js` | 72 | `searchHtml`, `viewSearch`, `goSearch`, `onSearchInput` |
| `views/title.js` | 469 | `titlePageHtml`, `viewTitle`, `renderComments`, `toggleTitleLike`, `toggleCommentLike`, `postComment`, `postReply` |
| `views/reader.js` | 228 | `viewReader`, `rdScroll`, `rdTurn`, `autoTick`, `rdSheetHtml`, `renderChSheet`, `setChrome` |
| `views/profile.js` | 286 | `userHtml`, `viewUser`, `viewFollowers`, `viewFollowing`, `bioBlockHtml`, `profileListsHtml` |
| `views/account.js` | 155 | `authFormHtml`, `accountHtml`, `viewAccount`, `listsHtml`, `viewLists`, `updateAuthUI` |
| `views/settings.js` | 477 | `settingsHtml`, `viewSettings`, `bindSettings`, `saveName`, `savePhoto`, `saveBio`, `saveBirth`, `migrateEmails` |
| `views/admin.js` | 644 | `viewAdmin`, `adminDash`, `viewAdminTitle`, `viewAdminChapter`, `viewAdminUsers`, `viewAdminSettings`, `adSaveTitle`, `adSaveChapter`, `loadUsers` |
| `views/admin-upload.js` | 342 | `adUpload`, `pumpUp`, `addPicked`, `movePage`, `refreshTitles`, `applyImageLink` |
| `views/notifications.js` | 27 | `viewNotifications` |

### 3.3 سلسلة الإقلاع

1. القشرة بتحمّل `app-<N>.js` كـ `type="module"` — يعني مؤجّل بعد تحليل الصفحة، وصارم، ومحلي النطاق.
2. الاستيرادات بتتحل من الشبكة وتُقيَّم بالترتيب (التبعيات الأول). كل الوحدات بتعرّف دوال و`var` بس، فمافيش أثر جانبي وقت التقييم.
3. آخر سطور الدخول: مستمع `error` ومستمع `unhandledrejection`، وبعدين `boot()` على `DOMContentLoaded` أو فورًا لو الصفحة خلصت.
4. `boot()` بالترتيب: `staleShell` → `shellMismatch/selfHeal` → storage → session → theme → bind → auth → render → route → load. كل خطوة جوه `step(name, fn)` بتمسك أي throw وبيتسجل في `BOOTERR` بدل ما يوقّف الباقي.
5. لو حاجة وقعت قبل أول رسم، `showBootError()` بيعرض كارت `BOOT` فيه اسم الخطوة ونص الخطأ وزر إعادة محاولة — الصفحة ما بتفضلش على skeletons.

### 3.4 الحماية من الصفحة الفاضية، والكاش، والقشرة القديمة

- **الصفحة الفاضية**: سببها التاريخي إن السكربت ماكانش بيتحلّل (بناء 37: تعريف مكرر) أو إن القشرة من بناء والسكربت من بناء تاني. الاتنين ليهم حماية دلوقتي: بوابة `tools/check-module.mjs` بتمنع الأول قبل النشر، و`shellMismatch` بيمسك التاني في المتصفح.
- **الكاش**: كل بناء بيفتح ملفات بأسماء جديدة (`app-38.js`, `main-38.css`) وكل وسم بيحمل `?v=<N>`. المتصفح اللي لسه محتفظ بقشرة قديمة بيجيله `meta kader-build` مختلف عن `BUILD` اللي في الوحدة.
- **القشرة القديمة**: `shellMismatch()` بيقارن الميتا بالـ BUILD، وبيتأكد كمان إن حاويات `main`, `tabbar`, `view-account`, `view-settings` موجودة. لو فيه اختلاف، `selfHeal()` بيعمل reload واحد بطلب من الشبكة (`?b=<N>`) — ومحمي بـ `sessionStorage` لمدة دقيقة، لأن حلقة reload أسوأ من صفحة قديمة.
- **`staleShell()`**: لو الصفحة اتفتحت على مسار عنوان حقيقي (`/ar/title/<id>/`) والقشرة مفيهاش حاوية `view-explore`، بيحوّل لهاش راوت بدل ما يفضل شاشة فاضية.
- **الدليل على إن التقسيم ما غيّر الكود**: 538 تعريفًا على المستوى الأعلى في الوحدات اتطابق حرفيًا مع `app-37.js` بعد عكس التعديلين الميكانيكيين الوحيدين (بادئة `export`، ونداء الـ setter بدل الإسناد المباشر). والهارنس بيشغّل نفس السيناريوهات اللي كان بيشغّلها على الملف الواحد: 111 فحصًا، كلها خضراء.

## 4. نموذج البيانات (Firestore)

كل شيء في قاعدة `(default)` بمشروع `vanitas-manga`. القواعد الكاملة في ملف القواعد المنشور (انظر 4.10).

### 4.1 `titles/{titleId}`
| الحقل | النوع | من يكتبه |
|---|---|---|
| `nameAr`, `nameEn` | string | الأدمن / الناشر |
| `desc`, `descEn` | string | الأدمن / الناشر |
| `author`, `authorUid` | string | الأدمن / الناشر |
| `genres` | array<string> | الأدمن / الناشر |
| `status` | string (جاري/مكتمل) | الأدمن / الناشر |
| `type` | `manga` \| `novel` | الأدمن / الناشر |
| `coverUrl`, `coverWideUrl` | string | الأدمن / الناشر |
| `featured` | bool | الأدمن / الناشر |
| `chaptersCount` | number | القارئ عند الفتح (حقل واحد فقط) |
| `likedBy`, `likesCount` | array / number | العضو عند الإعجاب (الحقلان فقط) |
| `slug` | string | الأدمن عند الحفظ |
| `createdAt`, `updatedAt` | ISO string | الأدمن / الناشر |

### 4.2 `titles/{titleId}/chapters/{chapterId}`
`number`, `nameAr`, `pages: [url]`, `publishedAt`. قراءة عامة، كتابة للناشر والأدمن.

### 4.3 `titles/{titleId}/comments/{commentId}`
`uid`, `name`, `handle` (لقطة وقت الكتابة), `photoUrl`, `text`, `at`, `likes: [uid]`, `editedAt`, و`replyTo` / `replyToUid` / `replyToName` / `replyToText` للردود.
الردود ليست مجموعة فرعية: كل الردود مستندات في نفس المجموعة، والربط بـ `replyTo`. العرض شجرة بعمق مستوى واحد: الجذر ثم ردوده.

### 4.4 `users/{uid}`
`name`, `email`, `photoUrl`, `role` (`user` \| `publisher` \| `mod` \| `admin`), `banned`, `deleted`, `createdAt`,
`lists: [titleId]`, `progress: { titleId: { chapter, page, total, at } }`,
`followersCount`, `followingCount`,
`handle` (بالحروف التي اختارها العضو), `handleChanges: { period, count, periodEnd }`,
`bio`, `birthDate` (لو ظاهر فقط).

### 4.5 `users/{uid}/private/birth`
`date` — تاريخ الميلاد لما يكون مخفي. مقروء للمالك والأدمن فقط، وليس على المستند العام. هذا هو سبب وجود المجموعة.

### 4.6 `users/{uid}/following/{targetId}` و`users/{uid}/followers/{followerId}`
مستند لكل علاقة، فيه `uid` و`at`. المتابعة تكتب مستندين وتعدّل عدّادين.

### 4.7 `users/{uid}/notifications/{notificationId}`
`type`: `follow` \| `reply` \| `comment_like` \| `chapter`, `from`, `fromName`, `titleId`, `titleName`, `at`, `read`.

### 4.8 `usernames/{handleLower}`
مفتاحه الحروف الصغيرة للـ handle، وفيه `uid`, `handle` (بالحروف الأصلية), `at`.
سبب وجوده: قاعدة البيانات نفسها ترفض أن يأخذ اثنان نفس الاسم، بدل فحص في المتصفح.

### 4.9 `slugs/{slug}` و`bug_reports/{reportId}` و`design_overrides/{docId}`
- `slugs/{slug}`: `titleId`, `slug`, `at` — إضافي بالكامل، لا يغيّر id أي عنوان.
- `bug_reports`: `uid`, `titleId`, `titleName`, `commentId`, `commentText`, `commentUid`, `reason`, `note`, `at`, `status` (`open` \| `resolved`).
- `design_overrides`: تجاوزات التصميم (قراءة عامة، كتابة للمالك).
- `friendRequests/{id}`: موجودة في القواعد فقط، ولا شاشة لها في الواجهة.

### 4.10 من يحمي ماذا
- قراءة عامة: `titles`، `chapters`، `comments`، `slugs`، `design_overrides`.
- قراءة بتسجيل دخول: `users` (بروفايلات) و`usernames`.
- `users/{uid}`: كتابة المالك لحقوله، وكتابة الأدمن، وثلاث حالات ضيقة لغيره: عدّاد متابعة، دور، حظر، وتنظيف `lists` بعد حذف عنوان.
- تغيير `handle` له مسار مستقل: لا بد أن يتحرك العدّاد بواحد داخل نفس الشهر، أو يبدأ شهرًا جديدًا بعدّاد 1 ونهاية لا تتجاوز 32 يومًا.
- `bug_reports`: إنشاء لأي عضو باسمه، وقراءة وتعديل للمالك فقط.

---

## 5. المسارات

كل التنقل بالـ hash، وكل مسار يبدأ ببادئة اللغة `#/ar` أو `#/en`.

| المسار | الشاشة | من يفتحه |
|---|---|---|
| `#/<lang>/` | الرئيسية | الجميع |
| `#/<lang>/explore` | كل العناوين بفلاتر | الجميع |
| `#/<lang>/search?q=` | البحث | الجميع |
| `#/<lang>/genre/<key>` | الرئيسية مفلترة | الجميع |
| `#/<lang>/title/<slug>` | صفحة العنوان | الجميع |
| `#/<lang>/title/<slug>/<n>` | القارئ على شابتر | الجميع |
| `#/<lang>/read/<id>/<n>` | القارئ (الشكل القديم، ما زال يعمل) | الجميع |
| `#/<lang>/u/@<handle>` | بروفايل عضو | أعضاء مسجلون |
| `#/<lang>/u/<uid>` | نفس البروفايل بالشكل القديم، يحوّل إلى الـ handle | أعضاء مسجلون |
| `#/<lang>/followers` | من يتابعني | المالك |
| `#/<lang>/following` | من أتابع | المالك |
| `#/<lang>/notifications` | الإشعارات | المالك |
| `#/<lang>/lists` | قوائمي | المالك |
| `#/<lang>/account` | حسابي | الجميع (فورم للزائر) |
| `#/<lang>/settings` | الإعدادات | المالك |
| `#/<lang>/admin` | لوحة الإدارة | الأدمن/الناشر |
| `#/<lang>/admin/title/<id>` و`/chapter/<cid>` | محرر عنوان/شابتر | الأدمن/الناشر |
| `#/<lang>/admin/users` | الأعضاء | الأدمن/المالك |
| `#/<lang>/admin/reports` | البلاغات | الأدمن/المالك |
| `#/<lang>/admin/settings` | إعدادات الرفع | الأدمن/المالك |

اللينكات القديمة بالـ id تعمل وتحوّل نفسها إلى الشكل المقروء (`@handle` للأشخاص، اسم العنوان للعناوين) بـ `history.replaceState` بلا إعادة تحميل.

---

## 6. الهوية والأدوار

| الدور | كيف يُحدَّد | ما يقدر عليه |
|---|---|---|
| زائر | لا جلسة | قراءة كل المحتوى العام |
| عضو (`user`) | حساب Firebase | تعليق، رد، إعجاب، بلاغ، متابعة، قوائم، تقدم، بروفايل، تغيير @handle (2/شهر) |
| ناشر (`publisher`) | `users/{uid}.role` | كل ما سبق + إضافة/تعديل العناوين والشابترات، وإشعار المتابعين بشابتر جديد، وتغيير الـ handle 4/شهر |
| مشرف (`mod`) | `role == 'mod'` | حذف أي تعليق، وتغيير الـ handle 6/شهر |
| مسئول (`admin`) | UID داخل `adminUids()` في القواعد | كل شيء، وتغيير الـ handle بلا حد |

`isOwner()` في القواعد مفتاحها إيميل المالك، و`isAdmin()` مفتاحها UID — الاثنان مستخدمان، وبعض العمليات (تصفير عدّاد عضو، حذف عنوان) للمالك فقط.

**حصّة تغيير الاسم:** `handleChanges { period: "YYYY-MM", count, periodEnd }` على مستند العضو. الحد: عضو 2، ناشر 4، مشرف 6، مسئول بلا حد. الحساب في الواجهة للعرض، والفرض في القواعد. الأدمن وحده يقدر يصفّر عدّاد غيره.

---

## 7. مسار رفع الصور

1. الأدمن يختار ملفًا في نموذج العنوان أو الشابتر.
2. `uploadFile(file, dir, onp)` يتحقق من وجود توكن GitHub (`localStorage.kader.gh`)، ومن الحجم (3 MB)، ويحوّل الملف إلى base64.
3. `ghPut(path, b64)` يعمل `PUT` على `https://api.github.com/repos/ADGWV/kader/contents/assets/uploads/<dir>/<name>` مع رسالة commit.
4. الرابط المرجّع `raw.githubusercontent.com/...` ويُحفظ في المستند. لو فشل تحميله في المتصفح، يُستبدل مرة واحدة بنفس المسار على دومين الموقع (`FR-55`).
5. الاسم مولّد: `Date.now()` + 5 أحرف عشوائية + الامتداد، فالتصادم شبه مستحيل، وفيه محاولة ثانية عند 409/422.

التوكن: fine-grained، Contents: Read and write، على المستودع وحده، ويعيش في `localStorage` على جهاز الأدمن فقط. لا يوجد أي سر في المستودع ولا في Firestore.

---

## 8. مسار النشر

1. المطوّر يبني zip من الشجرة بعد `build.json` → `tools/build-stamp.mjs` (يكتب الرقم في meta وفي استعلامَي CSS وJS وفي `var BUILD`).
2. `tools/build-stamp.mjs --check` يجب أن ينجح: كل قشور الموقع (index + صفحات العناوين) تحمل نفس الرقم، والملف الذي تسمّيه القشرة موجود.
2ب. `node tools/check-module.mjs assets/js/app-<N>.js` يجب أن ينجح: الملف بيتحلل كوحدة ES وبيقلع في jsdom لحد أول رسم. من غير الخطوة دي البناء مش جاهز للنشر، حتى لو كل الاختبارات التانية خضراء.
3. الـ zip يُرفع إلى المستودع: من build 38 بقى فيه `assets/js/app-<N>.js` (الدخول) و36 وحدة تحت `assets/js/core|data|ui|views`، و`assets/css/main-<N>.css`. كل الوحدات صغيرة (أكبر واحدة 644 سطرًا / 46 KB)، فمحرّر GitHub بيقبلها في مكانها بدون حذف وإعادة رفع. من build 37 وسم السكربت بيحمل `type="module"` (بلا `defer`، لأن الموديولات مؤجّلة بطبيعتها)، وأداة `build-stamp` بتتعامل مع الوسم زي ما هو وبتحدّث `?v=` بس.
   السبب: محرر GitHub يرفض لصق ملف أكبر من 262,145 بايت، فالسكربت (328 KB) لا يُلصق فوق نفسه؛ اسم جديد يتجاوز المشكلة.
4. GitHub Pages ينشر من `main`. صفحات العناوين الثابتة تُحدَّث بمولّد يعمل في CI كل 30 دقيقة، أو يدويًا بـ `node tools/gen-title-pages.mjs`.
5. التراجع: الملفات القديمة تبقى في المستودع؛ إعادة `index.html` لتشير إليها ترجّع البناء السابق.

`BASE` في السكربت يُشتق من أول `/assets/js/` في مسار السكربت نفسه، لا من اسم الملف. هذه نقطة انكسار سابقة: build 24 نُشر باسم `app-24.js` وكان الاشتقاق يعتمد على اسم `app.js`، فصار جذر الموقع هو رابط السكربت وكل لينك فتح ملف الكود. الإصلاح موجود ومُختبر (test9 في الهارنس).

---

## 9. النسخ الاحتياطي

`.github/workflows/firestore-backup.yml` + `tools/firestore-backup.mjs`:
- يعمل يوميًا 03:15 UTC (ويمكن تشغيله يدويًا).
- يقرأ من REST بلا أي سر: `titles`، `titles/*/chapters`، `titles/*/comments`، `slugs`، `design_overrides`.
- يكتب `backups/<YYYY-MM-DD>.json`، ويحتفظ بأحدث 30 ملفًا.
- يدفع إلى فرع `backup` فقط. `main` لا يُلمس.
- **لا يقرأ** المجموعات التي تحتاج عضوًا مسجلًا: `users`, `usernames`, `notifications`, `followers`, `following`, `friendRequests`, `bug_reports`. مكتوبة في الملف نفسه تحت `skipped`.

---

## 10. الحدود الفنية والدين التقني (بصراحة)

1. **الوحدات من غير أدوات.** مافيش bundler ولا minifier ولا type-checker، فمافيش tree-shaking ولا دمج ولا تصغير: المتصفح بيحمّل 37 ملفًا صغيرًا. ده مقبول الآن (الملفات صغيرة والكاش بيغطيها)، لكنه مش مجاني على شبكة بطيئة.
1ب. **التنسيق لسه ملف واحد** `main-<N>.css` بحوالي 89 KB و106 محدّد مكرر. تقسيمه هو الخطوة الجاية بعد التصميم.
1ج. **الهارنس بيشغّل حزمة من الوحدات** (نفس النص، من غير سطور import/export) جوه vm، لأن vm مش بيفهم ES modules. البوابة `tools/check-module.mjs` هي اللي بتستورد الجراف الحقيقي فعلًا وتقلعه، فالاتنين لازم يعدّوا.
2. **لا TypeScript ولا اختبارات داخل المستودع.** الاختبارات الحالية هارنس يعيش خارج المستودع (7 مجموعات، 111 تأكيدًا)، وليس جزءًا من CI؛ اللي في CI هو بوابة التحليل بس. لا يوجد اختبار end-to-end على الموقع الحقيقي.
3. **حد محرر GitHub (262,145 بايت)** كان سبب أسماء الملفات المتجددة، وبقى مش مؤثر بعد التقسيم: أكبر وحدة 46 KB، فتعديلها في مكانها ممكن من غير حذف وإعادة رفع.
4. **صفحات العناوين الثابتة** تُولّد بجدولة (كل 30 دقيقة) لا لحظيًا، فبين إضافة عنوان وبين ظهور صفحته القابلة للمشاركة تأخير حتى نصف ساعة.
5. **النسخ الاحتياطي ناقص بطبيعته**: كل ما يحتاج تسجيل دخول غير مشمول، ولا يوجد مفتاح خدمة.
6. **لا سيرفر ولا worker**: كل المنطق في المتصفح، والعدّادات تُحدَّث من العميل، وقواعد Firestore هي خط الدفاع الوحيد.
7. **الصور في المستودع** لا في تخزين كائنات: حجم المستودع ينمو مع كل شابتر (تحذير GitHub عند 1 GB).
8. **لا دومين مخصص** ولا اشتراكات ولا محرر كود داخل الموقع ولا تخصيص حي — الثلاثة مذكورة في SRS كخارج النطاق أو مؤجلة.
9. **الاعتماد على REST يدويًا**: لا SDK، فأي تغيير في شكل استجابة Firebase يلمس الكود مباشرة، والأخطاء تُقرأ من `fsErr` كنص.
