# ARCHITECTURE — كادر (KADER)

الإصدار: build 37 · يناير 2027
هذا المستند يوصف المشروع كما هو منشور فعلًا، مش كما يُفترض أن يكون. كل رقم وكل مسار وكل اسم دالة هنا مقروء من المستودع نفسه.

---

## 1. نظرة سريعة

الموقع صفحة واحدة (SPA) بلا سيرفر تطبيق وبلا خطوة بناء. ثلاث حالات تشغيل فقط:

| الطبقة | ما هي | أين |
|---|---|---|
| الواجهة | `index.html` (القشرة) + ملف سكربت واحد `assets/js/app-<N>.js` (حوالي 370 KB) + ملف تنسيق واحد `assets/css/main-<N>.css` (حوالي 89 KB) | المستودع، تُخدم من GitHub Pages |
| البيانات والهوية | Firestore + Firebase Auth عبر REST مباشرة | مشروع `vanitas-manga` |
| الصور | ملفات داخل المستودع نفسه تحت `assets/uploads/` | تُرفع بـ GitHub Contents API |

لا يوجد npm، ولا bundler، ولا TypeScript، ولا SDK للـ Firebase في الصفحة. كل شيء `fetch` مباشر إلى REST endpoints.

### من build 37: السكربت وحدة ES

- القشرة بتحمّل السكربت بـ `<script type="module" src="assets/js/app-<N>.js?v=<N>">`. الملف واحد زي ما هو، لكن المتصفح بيشغّله كوحدة: مؤجّل بعد تحليل الصفحة، وصارم، ومحلي النطاق.
- جذر الموقع `BASE` بقى بيتحسب من `import.meta.url` بدل `document.currentScript`، لأن الأخير بيبقى `null` جوه الوحدة. ده نفس الخطأ اللي كسر بناء 24 لما اتغير اسم السكربت.
- صفحاﺕ العناوين في `ar/title/` و`en/title/` بتتولد من `index.html` كقالب، فبتحمل نفس الوسم مع مسار `../../../assets/js/`. والوحدة بتحل استيراداتها بالنسبة لمكان الملف نفسه، فعمق الصفحة مش مهم.
- بوابة البناء `tools/check-module.mjs` بقت شرط قبل أي نشر: بتنسخ الملف لنسخة `.mjs` وتشغّل عليه `node --check` (تحليل حقيقي كوحدة ES)، وبعدها بتستورد الملف فعلًا في jsdom بقشرة `index.html` الحقيقية وشبكة موقوفة، وبتتأكد إنه وصل لأول رسم، وإن الثيم واللغة اتطبقوا، وإن التحميل وصل للشبكة، وإن مفيش خطأ ولا rejection. كود الخروج لازم يكون 0.
- الهارنس (`site-check.mjs`) لسه بيستبدل تعبير `import.meta.url` بعنوان ثابت للاختبارات المسوقة جوه vm، لكنه بقى بيشغّل البوابة الأول: هارنس أخضر بلا بوابة مش أخضر. لو jsdom مش مثبّت البوابة بتطبع SKIP، والهارنس بيفشل وقتها - التخطي مش نجاح.
- أول نشر للوحدة فشل على الموقع الحقيقي: `fsCreate` و`fsDelete` كانوا معرّفين مرتين على المستوى الأعلى. السكربت الكلاسيكي بيسمح بالتكرار (التعريف الأخير بيكسب)، لكن نطاق الوحدة معجمي، فالتكرار بقى خطأ صياغة والصفحة بقت فاضية. اتشال التعريف الأول من الاتنين، والتاني - اللي كان شغّال فعلًا - اتساب زي ما هو، فالسلوك ما اتغيرش.
- التقسيم لملفات (core/data/ui/views + تنسيق مقسّم) هو الخطوة الجاية، ولسه **مش** منشور. المستند ده لازم يتحدّث في نفس البناء اللي بيتقسم فيه، مش قبله.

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
│   ├── js/app.js                   كل المنطق. التفصيل في القسم 3.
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

## 3. خريطة `assets/js/app.js`

ملف واحد بـ 6,848 سطرًا. الترتيب داخله ثابت، والكتل الكبيرة معلّمة بتعليقات `/* ==== */`:

| # | القسم | السطور (تقريبًا) | أهم ما فيه |
|---|---|---|---|
| 1 | التهيئة والثوابت | 1–60 | `BASE` (جذر الموقع، يُشتق من مسار `/assets/js/` لا من اسم الملف)، `FIREBASE`، `BUILD` |
| 2 | قاموس النصوص `I18N` | 26–1050 | 457 مفتاحًا لكل لغة، `T()` يرجّع القاموس الحالي |
| 3 | الحالة والتخزين المحلي | 1054–1200 | `state` (lang/theme/titles/loaded…)، `lsGet/lsSet/lsJSON`، `byId`، `show` |
| 4 | أدوات | 1200–1600 | `esc`, `num`, `fmtDate`, `normAr`, `fieldVal`, `mapDoc`, `mapUser`, `mapComment` |
| 5 | قراءة Firestore | 1600–2060 | `fsDocs`, `fsGet`, `fsWrite`, `fsPatch`, `fsCreate`, `fsCreateId`, `fsErr`, `loadLive`, `getTitle`, `getChapters`, `getUser` |
| 6 | الراوتر | 1900–2160 | `parseRoute`, `pathFor`, `canon`, `go`, `moveToSlug`, `titleHref`, `U` |
| 7 | الصفحة الرئيسية | 2060–2290 | `viewHome`, `cardHtml`, `renderContinue`, `lastRead` |
| 8 | الحسابات | 2290–2690 | `IDP`، `signIn/signUp/signOut`، `token`، `loadDoc`، `syncDoc`، `mergeLocal`، `accountHtml` |
| 9 | الأعضاء والمتابعة | 2690–3000 | `loadFollowing`، `follow`، `userHtml`، `viewUser`، `viewFollowers`، `profileListsHtml`، `loadProfileComments` |
| 10 | الإعدادات | 3677–3900 | `settingsHtml`، `bindSettings`، `saveName`، `savePhoto`، `saveHandle`، `checkHandle`، `saveBirth`، `quotaLine` |
| 11 | صفحة العنوان | 3900–4400 | `titlePageHtml`، `loadComments`، `commentHtml`، `postComment`، `postReply`، `toggleLike` |
| 12 | القارئ | 4400–5140 | `viewReader`، `openReader`، `RDS` (اتجاه/حجم/وضع)، شريط التقدم، scroll-snap |
| 13 | الأسطح الأصلية | 5138–5290 | `modal`، `toast`، `confirmBox`، منع قائمة المتصفح على عناصر الموقع |
| 14 | القائمة المنسدلة | 5287–5450 | `ddHtml`، `ddOpen` — بديل كامل لـ `<select>` |
| 15 | لوحة الإدارة | 5446–6330 | `viewAdmin`، `adTitleHtml`، `adSaveTitle`، `adSaveChapter`، `uploadFile`، `ghPut`، `ghTest`، `adDeleteTitle`، `sweepTitleFromLists`، `claimSlug` |
| 16 | شاشة الأعضاء والبلاغات | 6332–6700 | `loadUsers`، `auList`، `repRowsHtml`، `loadReportPeople`، `resetQuota`، `showMemberBirth` |
| 17 | الإقلاع | 6690–6848 | `boot`، `refreshTitles`، `pruneStale`، `staleShell`، ربط الأحداث العامة |

قواعد التنقل لملف بهذا الحجم: ابحث عن اسم الدالة (كل الدوال top-level، بلا namespaces)، وكل شاشة لها `view<Name>()` + `<name>Html()`، وكل `bind<Name>()` يربط أحداثها.

---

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
3. الـ zip يُرفع إلى المستودع بملفين جديدين كل بناء: `assets/js/app-<N>.js` و`assets/css/main-<N>.css`، ثم `index.html` يُعدَّل ليشير إليهما. من build 37 وسم السكربت بيحمل `type="module"` (بلا `defer`، لأن الموديولات مؤجّلة بطبيعتها)، وأداة `build-stamp` بتتعامل مع الوسم زي ما هو وبتحدّث `?v=` بس.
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

1. **ملف واحد 328 KB بلا وحدات.** لا import/export، لا تقسيم لملفات. أي تعديل يلمس ملفًا واحدًا ضخمًا، وأدوات مثل tree-shaking أو type-checking غير ممكنة.
2. **لا TypeScript ولا اختبارات داخل المستودع.** الاختبارات الحالية هارنس متصفح يعيش خارج المستودع (6 مجموعات، 230 تأكيدًا)، وليس جزءًا من CI. لا يوجد اختبار end-to-end على الموقع الحقيقي.
3. **حد محرر GitHub (262,145 بايت)** هو سبب أسماء الملفات المتجددة. أي بناء يجب أن يرفع اسمًا جديدًا، وإلا فشل الرفع.
4. **صفحات العناوين الثابتة** تُولّد بجدولة (كل 30 دقيقة) لا لحظيًا، فبين إضافة عنوان وبين ظهور صفحته القابلة للمشاركة تأخير حتى نصف ساعة.
5. **النسخ الاحتياطي ناقص بطبيعته**: كل ما يحتاج تسجيل دخول غير مشمول، ولا يوجد مفتاح خدمة.
6. **لا سيرفر ولا worker**: كل المنطق في المتصفح، والعدّادات تُحدَّث من العميل، وقواعد Firestore هي خط الدفاع الوحيد.
7. **الصور في المستودع** لا في تخزين كائنات: حجم المستودع ينمو مع كل شابتر (تحذير GitHub عند 1 GB).
8. **لا دومين مخصص** ولا اشتراكات ولا محرر كود داخل الموقع ولا تخصيص حي — الثلاثة مذكورة في SRS كخارج النطاق أو مؤجلة.
9. **الاعتماد على REST يدويًا**: لا SDK، فأي تغيير في شكل استجابة Firebase يلمس الكود مباشرة، والأخطاء تُقرأ من `fsErr` كنص.
