'use strict';
/* ============================================================
   KADER / كادر - home page
   one file: the i18n dictionary, the Firestore read, all rendering.
   Nothing on this page is invented: every title comes from Firestore.
   ============================================================ */

/* ---------- Firebase (the project the current site uses) ---------- */
var FIREBASE = {
  projectId: 'vanitas-manga',
  apiKey: 'AIzaSyBsUgAqgBRuSdggBq706jXlJ_EM451B8hI',
  authDomain: 'vanitas-manga.firebaseapp.com'
};
var FS_TITLES = 'https://firestore.googleapis.com/v1/projects/' + FIREBASE.projectId +
                '/databases/(default)/documents/titles';

/* the site root, worked out from where this script was loaded from.
   A generated title page loads ../../../assets/js/app.js, so BASE is still the root. */
var BASE = (function () {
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

/* ---------- all UI strings ---------- */
var I18N = {
  ar: {
    nav: { home: 'الرئيسية', library: 'المكتبة', ranked: 'الأعلى تقييمًا', genres: 'التصنيفات' },
    tabs: { home: 'الرئيسية', explore: 'استكشف', lists: 'قوائمي', account: 'حسابي' },
    sysOnline: 'SYS:ONLINE', sysLocal: 'SYS:LOCAL',
    featured: 'مميز',
    readNow: 'اقرأ الآن',
    addList: 'أضف لقوائمي',
    inList: 'في قوائمي',
    continueLabel: 'أكمل القراءة',
    libraryLabel: 'المكتبة',
    rankedLabel: 'الأعلى تقييمًا',
    genresLabel: 'التصنيفات',
    chapters: 'شابتر',
    chapter: 'شابتر',
    page: 'صفحة',
    of: 'من',
    statusOngoing: 'مستمر',
    statusCompleted: 'مكتمل',
    typeManga: 'مانجا',
    typeAnime: 'أنمي',
    searchPh: 'ابحث عن عنوان أو تصنيف',
    searchEmpty: 'لا نتائج مطابقة.',
    searchHint: 'اكتب للبحث في المكتبة',
    searchBtn: 'بحث',
    langBtn: 'English',
    themeBtn: 'تبديل الوضع',
    toastSoon: 'القارئ في البناء القادم',
    toastAccount: 'الحساب في البناء القادم',
    toastLists: 'قوائمك في البناء القادم',
    toastAdded: 'تمت الإضافة إلى قوائمك',
    toastRemoved: 'تمت الإزالة من قوائمك',
    footL: 'كادر',
    footR: 'EOF // KADER',
    emptyKicker: 'EMPTY',
    emptyTitle: 'لا توجد عناوين بعد',
    emptyLine: 'أول عنوان يُضاف إلى المكتبة يظهر هنا مباشرة.',
    errKicker: 'OFFLINE',
    errTitle: 'تعذّر تحميل المكتبة',
    errLine: 'لم يستجب الاتصال بقاعدة البيانات. حاول مرة أخرى.',
    retry: 'حاول مرة أخرى',
    loading: 'بيحمّل',
    back: 'رجوع',
    chaptersLabel: 'الشابترات',
    authorLabel: 'المؤلف',
    chWord: 'شابتر',
    pageWord: 'صفحة',
    copyLink: 'انسخ الرابط',
    copied: 'تم نسخ الرابط',
    copyFail: 'تعذّر نسخ الرابط',
    chList: 'قائمة الشابترات',
    prevCh: 'الشابتر السابق',
    nextCh: 'الشابتر التالي',
    resumeCh: 'أكمل القراءة',
    readMark: 'مقروء',
    noChapters: 'لا شابترات بعد',
    noChaptersLine: 'أول شابتر يُضاف لهذا العنوان يظهر هنا.',
    noPages: 'هذا الشابتر بلا صفحات',
    noPagesLine: 'لم تُرفع صور هذا الشابتر بعد. جرّب شابتراً آخر.',
    notFound: 'هذا العنوان غير موجود',
    notFoundLine: 'الرابط قديم أو أن العنوان حُذف من المكتبة.',
    backHome: 'رجوع للرئيسية',
    chMissing: 'هذا الشابتر غير موجود',
    chMissingLine: 'ارجع لقائمة الشابترات واختر واحداً منها.',
    adminLabel: 'الإدارة',
    adminTitle: 'لوحة الإدارة',
    adminNew: 'عنوان جديد',
    adminEdit: 'تعديل',
    adminDelete: 'حذف',
    adminConfirm: 'تأكيد الحذف',
    adminCancel: 'إلغاء',
    adminSave: 'حفظ',
    adminSaving: 'جارٍ الحفظ…',
    adminSaved: 'تم الحفظ',
    lkFix: 'عدّاد الإعجابات',
    lkFixNote: 'بيتحسب من عدد الأسماء اللي في قايمة الإعجاب، وبيتكتب العدّاد لوحده. مبيلمسش القايمة.',
    lkFixBtn: 'صحّح العدّاد',
    lkFixSame: 'العدّاد صح بالفعل: {n}',
    lkFixDone: 'كان {a} وبقى {b}.',
    lkFixFail: 'العدّاد ماتصحّحش.',
    admSaveFail: 'تعذّر الحفظ.',
    admDeleteFail: 'تعذّر الحذف.',
    admDeleted: 'تم الحذف',
    admImages: 'الصور',
    adminGate: 'سجّل الدخول بحساب الإدارة',
    adminGateLine: 'لوحة الإدارة تُفتح بحساب واحد فقط.',
    adminSignInBtn: 'اذهب إلى تسجيل الدخول',
    adminNo: 'هذا الحساب ليس حساب الإدارة',
    adminNoLine: 'الإدارة متاحة لحساب واحد. سجّل الخروج ثم ادخل بالحساب الصحيح.',
    fAr: 'الاسم بالعربية',
    fEn: 'الاسم بالإنجليزية',
    fDesc: 'الوصف',
    fDescEn: 'الوصف بالإنجليزية',
    fAuthor: 'المؤلف',
    fGenres: 'التصنيفات',
    fStatus: 'الحالة',
    upCover: 'الغلاف 2:3',
    upWide: 'البانر العريض',
    upPick: 'اختر صورة',
    upReplace: 'استبدل الصورة',
    upClear: 'إزالة',
    upNone: 'لا صورة بعد',
    upWorking: 'جارٍ الرفع',
    upDone: 'تم الرفع',
    upNoToken: 'محتاج توكن جيتهاب الأول: افتح «إعدادات الرفع» والصقه هناك مرة واحدة.',
    upNeedToken: 'الرفع محتاج توكن جيتهاب محفوظ على الجهاز.',
    upTooBig: 'الصورة أكبر من ٣ ميجا. صغّرها أو استخدم «لينك صورة».',
    upRead: 'مقدرتش أقرأ الملف من المتصفح. جرّب تاني.',
    upDeny: 'لا صلاحية للرفع: راجع صلاحية Contents في التوكن.',
    upNet: 'تعذّر الرفع: اتأكد من الاتصال بالإنترنت.',
    upFail: 'فشل الرفع.',
    upLinkLbl: 'لينك صورة',
    upLinkUse: 'استخدم اللينك',
    upLinkPh: 'https://…',
    upLinkBad: 'اللينك لازم يبدأ بـ https:// ومن غير مسافات.',
    upLinkOk: 'اللينك اتسجل',
    upDelay: 'الصورة بتظهر على طول بعد الرفع، من غير انتظار.',
    setHost: 'رابط الصور',
    setHostNote: 'الصور بتتقرأ من raw.githubusercontent.com، فالملف بيبان لحظة ما الـcommit يتسجل. لو الرابط ده مافتحش عند حد، الموقع بيجرّب نفس المسار على دومين الموقع لوحده.',
    upStatusLbl: 'الرفع',
    upStatusOk: 'جيتهاب · متظبط',
    upStatusNo: 'جيتهاب · محتاج توكن',
    setTitle: 'إعدادات الرفع',
    setLead: 'الأغلفة وصفحات الشابترات بتترفع في مستودع الموقع نفسه على GitHub وبتتحفظ برابط مباشر من المستودع. محتاج توكن جيتهاب مرة واحدة على الجهاز ده.',
    setRepo: 'المستودع',
    setDir: 'مكان الصور',
    setTokLbl: 'توكن جيتهاب',
    setTokPh: 'الصق التوكن هنا',
    setTokSaved: 'التوكن محفوظ على الجهاز ده',
    setTokNone: 'مفيش توكن محفوظ',
    setTokChange: 'محفوظ بالفعل — الصق واحد جديد لتغييره.',
    setSave: 'حفظ',
    setTest: 'اختبار',
    setClear: 'مسح',
    setSavedMsg: 'اتحفظ على الجهاز. مش بيتبعت لحد ومش بيتكتب في الموقع.',
    setClearedMsg: 'اتمسح من الجهاز.',
    setClearQ: 'تمسح التوكن من الجهاز؟ الرفع هيقف لحد ما تحط واحد جديد.',
    setTesting: 'بختبر التوكن…',
    setOk: 'التوكن شغال والكتابة على المستودع متاحة.',
    setNoPush: 'التوكن شغال بس مش معاه صلاحية كتابة: راجع Contents ← Read and write.',
    setBad: 'التوكن مرفوض. اتأكد إنه صح وإنه لسه مش منتهي.',
    setNoRepo: 'التوكن مش شايف المستودع: راجع Repository access.',
    setNet: 'مقدرتش أوصل لجيتهاب. اتأكد من الاتصال.',
    setSteps: 'إزاي تعمل التوكن',
    setStep1: 'من جيتهاب: صورتك، ثم Settings، ثم Developer settings، ثم Personal access tokens، ثم Fine-grained tokens، ثم Generate new token.',
    setStep2: 'في Repository access اختار Only select repositories، وبعدين ADGWV/kader.',
    setStep3: 'في Permissions، ثم Repository permissions، غيّر Contents لـ Read and write. سيب الباقي No access.',
    setStep4: 'حدد Expiration (٩٠ يوم مثلًا)، اضغط Generate، وانقل التوكن هنا.',
    setWarn: 'التوكن ده مفتاح كتابة على المستودع. متحطهوش في أي مكان تاني، ولو حسيت إنه اتكشف اعمله Revoke من جيتهاب واعمل واحد جديد.',
    chLinkLbl: 'لينك صفحة',
    chLinkAdd: 'أضف الصفحة',
    chLinkOk: 'الصفحة اتضافت',
    ptrPull: 'اسحب لتحت عشان تحدّث الصفحة',
    ptrRelease: 'سيب إيدك، هنحدّث دلوقتي',
    ptrBusy: 'بنحدّث الصفحة…',
    ptrDone: 'الصفحة اتحدّثت',
    chSec: 'الشابترات',
    chNew: 'شابتر جديد',
    chEdit: 'تعديل الشابتر',
    chNumF: 'رقم الشابتر',
    chNameF: 'اسم الشابتر',
    chPagesF: 'الصفحات',
    chAdd: 'أضف صفحات',
    chSave: 'حفظ الشابتر',
    chEmpty: 'لا شابترات بعد',
    chEmptyLine: 'أول شابتر تضيفه يظهر هنا وفي صفحة العنوان.',
    chEmptyPages: 'لم تُضف صفحات بعد.',
    chNeedPage: 'أضف صفحة واحدة على الأقل.',
    chPending: 'انتظر انتهاء الرفع أولاً.',
    chFailed: 'هناك صفحة فشل رفعها: أعد المحاولة أو احذلها.',
    needNum: 'اكتب رقم الشابتر.',
    needName: 'اكتب الاسم بالعربية أو الإنجليزية.',
    moveBack: 'قدّم',
    moveFwd: 'أخّر',
    numDown: 'أنقص الرقم',
    numUp: 'زوّد الرقم',
    fFeat: 'مميز في الرئيسية',
    confirmTitle: 'تأكيد',
    delTitleQ: 'حذف هذا العنوان؟',
    delTitleLine: 'يتحذف العنوان وكل شابتراته من المكتبة. ما فيش رجعة.',
    delChQ: 'حذف هذا الشابتر؟',
    delChLine: 'يتحذف الشابتر وصفحاته من القائمة. ما فيش رجعة.',
    unsavedQ: 'فيه تعديلات مش محفوظة',
    unsavedLine: 'لو خرجت دلوقتي هتضيع التعديلات اللي كتبتها.',
    yesDelete: 'احذف',
    yesSignOut: 'اخرج',
    accountLabel: 'حسابي',
    usTitle: 'الإعدادات',
    usAccount: 'الحساب',
    usNeedSignIn: 'سجّل دخول عشان تعدّل بيانات حسابك.',
    usName: 'الاسم الظاهر',
    usNameBad: 'الاسم ما ينفعش يكون فاضي.',
    usNameOk: 'تم حفظ الاسم.',
    usSave: 'حفظ',
    usPhoto: 'الصورة الشخصية',
    usPhotoPick: 'اختار صورة',
    usPhotoClear: 'شيل الصورة',
    usPhotoNote: 'الصورة بتتحفظ على الجهاز ده.',
    usPhotoLocked: 'صورتك دلوقتي أول حرف من اسمك. رفع صورة بيحتاج توكن GitHub، وده متاح لحساب الأدمن.',
    usPass: 'تغيير كلمة السر',
    usAddEmail: 'إضافة إيميل للحساب',
    usEmailField: 'الإيميل',
    usAddEmailSave: 'أضف الإيميل',
    usAddEmailNote: 'الإيميل وكلمة السر بيتربطوا بالحساب ده نفسه، عشان تقدر تسجل دخول من أي جهاز تاني بنفس الحساب.',
    usEmailBad: 'الإيميل مش مظبوط.',
    usEmailTaken: 'الإيميل ده مستخدم في حساب تاني.',
    usEmailDone: 'تم. الإيميل اتضاف للحساب، ويمكنك تسجيل الدخول بيه من أي جهاز.',
    usEmailFail: 'الإيميل ماتضافش.',
    usEmailHas: 'الحساب ده عنده إيميل بالفعل.',
    usEmailLater: 'محاولات كتير، جرّب بعد شوية.',
    usPassNew: 'كلمة سر جديدة',
    usPassAgain: 'تأكيد كلمة السر',
    usPassOk: 'تم تغيير كلمة السر.',
    usPassGoogle: 'الحساب ده داخل بجوجل، فمفيش كلمة سر هنا. غيّرها من حساب جوجل.',
    usPassRelogin: 'سجّل دخول تاني، وبعدين جرّب تغيير كلمة السر.',
    usReader: 'القارئ',
    usDir: 'اتجاه القراءة',
    usDirRtl: 'يمين ← يسار',
    usDirLtr: 'يسار → يمين',
    usSize: 'حجم الصفحة',
    usSizeWidth: 'عرض كامل',
    usSizeHeight: 'ارتفاع كامل',
    usSizeMedium: 'متوسط',
    usMode: 'وضع القراءة',
    usModeScroll: 'تمرير',
    usModePage: 'صفحة واحدة',
    usReaderNote: 'الإعدادات دي بتتطبق على القارئ على الجهاز ده، ومكانك محفوظ فبترجع لآخر صفحة وقفت عندها.',
    usPageHint: 'في وضع الصفحة الواحدة: الضغط على جنب الصفحة بيقلّبها، وفي النص بيخفي الشريط أو يظهره.',
    usLook: 'المظهر واللغة',
    usTheme: 'الثيم',
    usThemeDark: 'غامق',
    usThemeLight: 'فاتح',
    usLang: 'اللغة',
    usLangAr: 'عربي',
    usLangEn: 'English',
    usOpen: 'الإعدادات',
    like: 'أعجبني',
    liked: 'أعجبك',
    likeN: 'إعجاب',
    commentsLabel: 'التعليقات',
    cmtEmpty: 'مفيش تعليقات لسه. كن أول واحد يعلّق.',
    cmtPh: 'اكتب تعليقك…',
    cmtSend: 'نشر',
    cmtSignIn: 'سجّل دخول عشان تعلّق وتعمل إعجاب.',
    cmtDelete: 'حذف',
    cmtDelQ: 'تحذف تعليقك؟',
    cmtDelLine: 'التعليق هيتمسح نهائيًا.',
    cmtTooLong: 'التعليق طويل — ٥٠٠ حرف بالكتير.',
    adminUsers: 'المستخدمون',
    auSearch: 'بحث بالاسم أو @الاسم',
    mailShow: 'الإيميل',
    mailMigrate: 'انقل الإيميلات',
    mailMigrateNote: 'ينقل إيميل كل عضو إلى مستنده الخاص، وبعدها يشيله من المستند العام. آمن لو اتشغّل أكتر من مرة.',
    mailMigrated: 'اتنقل {m} إيميل، واتخطى {s}، وفشل {f}.',
    mailMigFail: 'ما قدرناش نقرأ قائمة الأعضاء.',
    mailNone: 'مفيش نسخة خاصة',
    migRepTitle: 'تقرير النقل',
    migMoved: 'اتنقل', migSkipped: 'اتخطى', migFailed: 'فشل',
    migWhySkip: 'مفيش إيميل في المستند العام',
    migStepRead: 'قراءة المستند الخاص',
    migStepWrite: 'الكتابة في المستند الخاص',
    migStepVerify: 'التحقق من النسخة الخاصة',
    migStepDelete: 'مسح الحقل العام',
    migEmptyBack: 'النسخة الخاصة رجعت فاضية',
    upZipHint: 'أو ارفع ملف ZIP / CBZ للشابتر كله.',
    zipWork: 'بفكّ ضغط',
    zipPages: 'صفحة اتضافت',
    zipBad: 'الملف مش ZIP صالح، أو مضغوط بطريقة مش مدعومة.',
    zipEmpty: 'مفيش صور جوه الملف.',
    latestTitle: 'آخر الفصول',
    rdFailT: 'الصفحة مفتحتش',
    rdSheetTitle: 'إعدادات القراءة',
    rdModeTitle: 'طريقة القراءة',
    rdmWebtoon: 'ويب تون',
    rdmVertical: 'طولي',
    rdmRtl: 'مانجا (يمين لشمال)',
    rdModeNote: 'الاختيار بيتحفظ لكل عنوان لوحده.',
    rdAutoTitle: 'تمرير تلقائي',
    rdAutoStart: 'ابدأ التمرير',
    rdAutoStop: 'وقّف',
    rdAutoNote: 'بيوقف لوحده أول ما تلمس الشاشة، وبيكمّل من نفس المكان.',
    bmTitle: 'علامة في الشابتر',
    bmSet: 'علّم الصفحة اللي أنا فيها',
    bmGo: 'روح للعلامة',
    bmClear: 'امسح العلامة',
    bmNone: 'مفيش علامة في الشابتر ده.',
    bmAt: 'العلامة على صفحة {p}.',
    bmSaved: 'اتحفظت العلامة.',
    rdFailL: 'النت قطع أو الصورة اتأخرت. جرّب تاني.',
    rdRetry: 'جرّب تاني',
    staleReload: 'الصفحة اللي مفتوحة عندك قديمة. اضغط «حدّث الصفحة» وجرّب تاني.',
    reloadBtn: 'حدّث الصفحة',

    auEmpty: 'مفيش أعضاء',
    auEmptyLine: 'لسه مفيش حد مسجّل، أو البحث مش لاقي حد.',
    auFail: 'ما قدرناش نحمّل الأعضاء.',
    auSortJoined: 'الأحدث',
    auSortName: 'الاسم',
    auSortFollowers: 'المتابعون',
    auMembers: 'عضو',
    usPhotoFail: 'الصورة ما اتحفظتش في حسابك.',
    roleAdmin: 'مشرف',
    roleMod: 'مسئول',
    roleMember: 'عضو',
    roleLabel: 'الدور',
    roleFail: 'الدور ما اتغيرش.',
    roleSaved: 'الدور اتغير.',
    rolePanelOnly: 'الصفحة دي للمسئول بس.',
    manage: 'إدارة',
    ban: 'حظر',
    unban: 'إلغاء الحظر',
    bannedChip: 'محظور',
    banSaved: 'تم الحظر.',
    unbanSaved: 'تم إلغاء الحظر.',
    banFail: 'الحظر ما اتسجلش.',
    bannedNote: 'حسابك محظور. مش هتقدر تعلّق أو تعمل إعجاب أو تتابع.',
    deletedNote: 'الحساب ده اتحذف نهائيًا.',
    purge: 'حذف نهائي',
    purgeTitle: 'حذف العضو نهائيًا؟',
    purgeBody: 'هيتم حذف: حساب العضو، تعليقاته في كل العناوين، متابعاته ومتابعيه، وقوائمه. الخطوة دي مش بترجع.',
    purgeOk: 'احذف نهائيًا',
    purgeWorking: 'بيتمسح…',
    purgeDone: 'اتحذف: {c} تعليق، {f} متابعة، {r} متابع.',
    purgeFail: 'في جزء ما اتمسحش:',
    notifTitle: 'الإشعارات',
    notifEmpty: 'مفيش إشعارات',
    notifEmptyLine: 'لما حد يتابعك أو ينزل شابتر في عنوان عندك في القوائم، هتلاقيه هنا.',
    notifFollow: 'بدأ يتابعك',
    notifChapter: 'شابتر جديد',
    notifFail: 'الإشعارات ما وصلتش.',
    notifReadFail: 'ما قدرناش نعلّم الإشعارات كمقروءة.',
    notifBell: 'الإشعارات',
    readMore: 'قراءة المزيد',
    showLess: 'أقل',
    repBtn: 'بلاغ',
    repTitle: 'بلاغ عن العنوان',
    repReason: 'السبب',
    repInsult: 'محتوى مسيء',
    repRights: 'حقوق نشر',
    repData: 'خطأ في البيانات',
    repOther: 'حاجة تانية',
    repNote: 'ملاحظة (اختياري)',
    repSend: 'ابعت البلاغ',
    repDone: 'البلاغ وصل. شكرًا.',
    repFail: 'البلاغ ما وصلش. جرّب تاني.',
    repAlready: 'انت بلغت عن العنوان ده.',
    repAlreadyC: 'انت بلغت عن التعليق ده.',
    repSignIn: 'سجّل دخول عشان تبلغ عن عنوان.',
    reportsTitle: 'البلاغات',
    reportsOpen: 'مفتوح',
    reportsEmpty: 'مفيش بلاغات',
    reportsEmptyLine: 'أي بلاغ عن عنوان هيظهر هنا.',
    reportsReporter: 'المُبلِّغ',
    reportsResolve: 'تم الحل',
    reportsResolved: 'اتحل',
    reportsDelete: 'حذف',
    reportsFail: 'البلاغات ما وصلتش.',
    reportsDone: 'البلاغ اتحل.',
    reportsDeleted: 'البلاغ اتمسح.',
    editTitle: 'تعديل',
    cEdit: 'تعديل',
    cSave: 'حفظ',
    cCancel: 'إلغاء',
    cEdited: 'معدّل',
    cEditDone: 'التعديل اتحفظ.',
    cEditFail: 'التعديل ما اتحفظش.',
    repComment: 'بلاغ عن التعليق',
    cReply: 'رد',
    showReplies: 'عرض الردود ({n})',
    hideReplies: 'إخفاء الردود',
    admDelLists: 'اتشالت من {n} قائمة.',
    admDelPartial: 'وفي جزء ما اتمسحش:',
    notifTitleGone: 'العنوان اتمسح',
    repUnknown: 'عضو',
    handle: 'اسم المستخدم',
    handleHint: 'من ٣ لـ ٢٠ حرف: حروف إنجليزي وأرقام و _، ويبدأ بحرف. الحروف الكبيرة والصغيرة واحد.',
    handleBad: 'الشكل مش مسموح. جرّب حروف إنجليزي صغيرة وأرقام و _، ويبدأ بحرف.',
    handleTaken: 'الاسم ده محجوز. جرّب غيره.',
    handleFree: 'الاسم متاح.',
    handleSaved: 'اسم المستخدم اتحفظ.',
    handleFail: 'ما قدرناش نحفظ اسم المستخدم.',
    handleChoose: 'اختار اسم المستخدم',
    handleChooseLine: 'اسم المستخدم هو رابط حسابك، ويظهر جنب اسمك في التعليقات.',
    handleNone: 'لسه مفيش اسم مستخدم',
    hqUnlimited: 'اسم المستخدم من غير حد لحسابك.',
    hqOne: 'فاضل لك تغيير واحد الشهر ده.',
    hqTwo: 'فاضل لك تغييرين الشهر ده.',
    hqMany: 'فاضل لك {n} تغييرات الشهر ده.',
    hqNone: 'استهلكت تغييرات اسم المستخدم الشهر ده.',
    hqBack: 'الحد يرجع في {d}.',
    hqReset: 'تصفير العدّاد',
    hqResetOk: 'عدّاد التغييرات اتصفّر.',
    hqResetFail: 'ما قدرناش نصفّر العدّاد.',
    handleNeedsRules: 'الاسم ما اتحفظش لأن قواعد الفايربيز لسه ما اتنشرتش. انشر ملف القواعد وبعدين جرّب تاني.',
    hqAdminNote: 'تقدر تصفّر عدّاد أي عضو من لوحة الإدارة.',
    birth: 'تاريخ الميلاد',
    birthHint: 'اليوم والشهر والسنة.',
    birthNone: 'مش محدد',
    birthChoose: 'حدد تاريخ ميلادك',
    birthChooseLine: 'بيظهر في بروفايلك لو خليته ظاهر، وتقدر تخليه مخفي.',
    birthSaved: 'تاريخ الميلاد اتحفظ.',
    birthFail: 'تاريخ الميلاد ما اتحفظش.',
    birthBad: 'التاريخ مش صح. اكتب يوم وشهر وسنة حقيقيين.',
    birthFuture: 'التاريخ في المستقبل. اكتب تاريخ ميلادك الحقيقي.',
    birthYoung: 'السن الأدنى للموقع ١٣ سنة.',
    birthOld: 'السنة دي قديمة أوي. راجع تاريخ الميلاد.',
    birthPublic: 'ظاهر في البروفايل',
    birthHidden: 'مخفي',
    birthShow: 'خليه ظاهر',
    birthHide: 'خليه مخفي',
    birthAge: 'السن',
    birthYears: 'سنة',
    birthShowAdmin: 'عرض',
    birthHideNote: 'المخفي مش بيتقرأ من حد غيرك.',
    day: 'يوم', month: 'شهر', year: 'سنة',
    adSlug: 'رابط العنوان:',
    adSlugNote: 'الرابط بيتبني من الاسم العربي. لو الاسم مأخوذ بيتحط جنبه رقم صغير (-2)، والرابط القديم بالـ id بيفضل شغال.',
    bioLabel: 'نبذة',
    bioHint: 'سطرين عنك، ١٦٠ حرف بالكتير.',
    bioSaved: 'النبذة اتحفظت.',
    bioFail: 'النبذة ما اتحفظتش.',
    bioEmpty: 'مفيش نبذة.',
    bioEdit: 'تعديل النبذة',
    profLists: 'قوائمه',
    profComments: 'آخر تعليقاته',
    profContinue: 'كمّل قراءة',
    profNone: 'لسه مفيش حاجة هنا.',
    followersTitle: 'المتابعون',
    followersEmpty: 'مفيش متابعين لسه',
    followersEmptyLine: 'لما حد يتابعك هيظهر هنا.',
    cReplyingTo: 'بترد على',
    cCancelReply: 'إلغاء الرد',
    cReplyDone: 'الرد اتنشر.',
    notifReply: 'رد على تعليقك',
    notifCommentLike: 'عمل لايك على تعليقك',
    fAuthorUid: 'معرّف المؤلف (اختياري)',
    fAuthorUidHint: 'uid العضو اللي يفتح ملفه من صفحة العنوان.',
    cmtFail: 'التعليق ما اتنشرش. جرّب تاني.',
    likeFail: 'الإعجاب ما اتسجلش. جرّب تاني.',
    follow: 'متابعة',
    following: 'بتتابع',
    unfollow: 'إلغاء المتابعة',
    followers: 'متابع',
    followingCount: 'يتابع',
    profTitle: 'الملف الشخصي',
    followTitle: 'الذين تتابعهم',
    followEmpty: 'لسه مش بتتابع حد',
    followEmptyLine: 'افتح ملف أي عضو وابدأ تتابعه، وهتلاقيهم هنا.',
    followSignIn: 'سجّل دخول عشان تتابع الأعضاء.',
    followFail: 'المتابعة ما اتسجلتش. جرّب تاني.',
    profGone: 'العضو ده مش موجود',
    profGoneLine: 'يمكن الحساب اتمسح أو الرابط قديم.',
    profFail: 'ما قدرناش نحمّل الملف ده.',
    member: 'عضو',
    usSaved: 'تم الحفظ.',
    listsLabel: 'قوائمي',
    listsHint: 'العناوين التي أضفتها لقائمتك، وهي محفوظة في حسابك.',
    openLists: 'افتح قوائمي',
    syncLocal: 'قوائمك محفوظة على هذا الجهاز فقط، ولم تُزامَن مع حسابك.',
    syncFail: 'تعذّر الحفظ في حسابك',
    orLine: 'أو',
    googleBtn: 'تابع بجوجل',
    gWorking: 'جارٍ فتح جوجل…',
    errGClosed: 'أُغلقت نافذة جوجل قبل إكمال الدخول.',
    errGBlocked: 'المتصفح منع النافذة. اسمح بالنوافذ المنبثقة لهذا الموقع ثم أعد المحاولة.',
    errGNotEnabled: 'تسجيل الدخول بجوجل غير مفعّل في المشروع.',
    errGDomain: 'هذا النطاق غير مسجّل في المشروع. أضِفه في النطاقات المسموحة.',
    errGNetwork: 'تعذّر الاتصال. تحقّق من الشبكة ثم أعد المحاولة.',
    errGExists: 'هذا البريد مسجّل بكلمة مرور. سجّل الدخول بالبريد وكلمة المرور.',
    errGOther: 'تعذّر الدخول بجوجل. حاول مرة أخرى.',
    listsCount: 'عنوان محفوظ',
    pass2Field: 'تأكيد كلمة المرور',
    signIn: 'تسجيل الدخول',
    signUp: 'حساب جديد',
    signOut: 'خروج',
    emailField: 'البريد الإلكتروني',
    passField: 'كلمة المرور',
    nameField: 'الاسم',
    resetPass: 'نسيت كلمة المرور؟',
    resetSent: 'أرسلنا رابط إعادة التعيين إلى بريدك.',
    memberSince: 'عضو منذ',
    noName: 'بلا اسم',
    authNote: 'ستة أحرف على الأقل لكلمة المرور.',
    working: 'لحظة…',
    remove: 'إزالة',
    listsEmpty: 'قائمتك فاضية',
    listsEmptyLine: 'افتح أي عنوان واضغط «أضف لقوائمي» ليظهر هنا.',
    errEmailExists: 'البريد مستخدم بالفعل. جرّب تسجيل الدخول.',
    errNoUser: 'لا يوجد حساب بهذا البريد.',
    errBadPass: 'كلمة المرور غير صحيحة.',
    errBadEmail: 'اكتب بريداً صحيحاً.',
    errWeak: 'كلمة المرور قصيرة، ستة أحرف على الأقل.',
    errPassMatch: 'كلمتا المرور غير متطابقتين.',
    errMany: 'محاولات كثيرة. جرّب بعد قليل.',
    errDisabled: 'هذا الحساب موقوف.',
    errGeneric: 'تعذّر إتمام الطلب. حاول مرة أخرى.',
    exploreTitle: 'استكشف',
    exploreDesc: 'كل العناوين، مع تصفية بالتصنيف والحالة والترتيب.',
    searchTitle: 'بحث',
    searchDesc: 'ابحث عن عنوان بالعربية أو الإنجليزية أو باسم المؤلف.',
    resultsLabel: 'النتائج',
    allGenres: 'كل التصنيفات',
    exMore: 'تصنيفات أكتر',
    exLess: 'تصنيفات أقل',
    genSearch: 'ابحث في التصنيفات',
    genNone: 'مفيش تصنيف بالاسم ده.',
    allStatus: 'كل الحالات',
    fStatus: 'الحالة',
    fSort: 'الترتيب',
    sortUpdate: 'الأحدث تحديثًا',
    sortRank: 'الأعلى تقييمًا',
    sortNew: 'الأحدث إصدارًا',
    sortAlpha: 'أبجديًا',
    clearFilters: 'مسح التصفية',
    noHits: 'لا عنوان بهذه التصفية',
    noHitsLine: 'جرّب تصنيفًا آخر، أو امسح التصفية.',
    searchNone: 'لا نتائج مطابقة',
    searchNoneLine: 'جرّب كلمة أقصر، أو اسم المؤلف.',
    searchHintLine: 'اكتب اسم عنوان بالعربية أو الإنجليزية، أو اسم المؤلف.',
    loading: 'جارٍ التحميل…',
    noGenreHits: 'لا عناوين في هذا التصنيف',
    noGenreLine: 'التصنيف موجود لكن لا يوجد عنوان منشور فيه بعد.',
    clear: 'إزالة التصفية'
  },
  en: {
    nav: { home: 'Home', library: 'Library', ranked: 'Top ranked', genres: 'Genres' },
    tabs: { home: 'Home', explore: 'Explore', lists: 'My lists', account: 'Account' },
    sysOnline: 'SYS:ONLINE', sysLocal: 'SYS:LOCAL',
    featured: 'FEATURED',
    readNow: 'Read now',
    addList: 'Add to my list',
    inList: 'In my list',
    continueLabel: 'CONTINUE READING',
    libraryLabel: 'LIBRARY',
    rankedLabel: 'TOP RANKED',
    genresLabel: 'GENRES',
    chapters: 'chapters',
    chapter: 'ch.',
    page: 'page',
    of: 'of',
    statusOngoing: 'Ongoing',
    statusCompleted: 'Completed',
    typeManga: 'Manga',
    typeAnime: 'Anime',
    searchPh: 'Search a title or a genre',
    searchEmpty: 'No matches.',
    searchHint: 'Type to search the library',
    searchBtn: 'Search',
    langBtn: 'العربية',
    themeBtn: 'Switch theme',
    toastSoon: 'The reader lands in the next build',
    toastAccount: 'Account lands in the next build',
    toastLists: 'Your lists land in the next build',
    toastAdded: 'Added to your list',
    toastRemoved: 'Removed from your list',
    footL: 'KADER',
    footR: 'EOF // KADER',
    emptyKicker: 'EMPTY',
    emptyTitle: 'The library is empty',
    emptyLine: 'The first title you add shows up here.',
    errKicker: 'OFFLINE',
    errTitle: 'Could not load the library',
    errLine: 'The database did not answer. Try again.',
    retry: 'Try again',
    loading: 'Loading',
    back: 'Back',
    chaptersLabel: 'CHAPTERS',
    authorLabel: 'Author',
    chWord: 'Ch.',
    pageWord: 'pages',
    copyLink: 'Copy link',
    copied: 'Link copied',
    copyFail: 'Could not copy the link',
    chList: 'Chapter list',
    prevCh: 'Previous chapter',
    nextCh: 'Next chapter',
    resumeCh: 'Continue reading',
    readMark: 'Read',
    noChapters: 'No chapters yet',
    noChaptersLine: 'The first chapter added to this title shows up here.',
    noPages: 'This chapter has no pages',
    noPagesLine: 'Its images have not been uploaded yet. Try another chapter.',
    notFound: 'This title does not exist',
    notFoundLine: 'The link is old, or the title was removed from the library.',
    backHome: 'Back to home',
    chMissing: 'This chapter does not exist',
    chMissingLine: 'Go back to the chapter list and pick one.',
    adminLabel: 'Admin',
    adminTitle: 'Admin panel',
    adminNew: 'New title',
    adminEdit: 'Edit',
    adminDelete: 'Delete',
    adminConfirm: 'Confirm delete',
    adminCancel: 'Cancel',
    adminSave: 'Save',
    adminSaving: 'Saving…',
    adminSaved: 'Saved',
    lkFix: 'Like counter',
    lkFixNote: 'Counted from the names in the like list. Only the counter is written; the list is never touched.',
    lkFixBtn: 'Recount',
    lkFixSame: 'The counter was already right: {n}',
    lkFixDone: 'Was {a}, now {b}.',
    lkFixFail: 'The counter was not corrected.',
    admSaveFail: 'Saving failed.',
    admDeleteFail: 'Deleting failed.',
    admDeleted: 'Deleted',
    admImages: 'Images',
    adminGate: 'Sign in with the admin account',
    adminGateLine: 'The admin panel opens for one account only.',
    adminSignInBtn: 'Go to sign in',
    adminNo: 'This account is not the admin',
    adminNoLine: 'Admin is one account. Sign out, then sign in with the right one.',
    fAr: 'Arabic name',
    fEn: 'English name',
    fDesc: 'Description',
    fDescEn: 'English description',
    fAuthor: 'Author',
    fGenres: 'Genres',
    fStatus: 'Status',
    upCover: 'Cover 2:3',
    upWide: 'Wide banner',
    upPick: 'Choose image',
    upReplace: 'Replace image',
    upClear: 'Remove',
    upNone: 'No image yet',
    upWorking: 'Uploading',
    upDone: 'Uploaded',
    upNoToken: 'A GitHub token is needed first: open Upload settings and paste it there once.',
    upNeedToken: 'Uploading needs a GitHub token saved on this device.',
    upTooBig: 'This image is over 3 MB. Shrink it or use Image link.',
    upRead: 'The browser could not read the file. Try again.',
    upDeny: 'No permission to upload: check Contents on the token.',
    upNet: 'Upload failed: check the connection.',
    upFail: 'Upload failed.',
    upLinkLbl: 'Image link',
    upLinkUse: 'Use link',
    upLinkPh: 'https://…',
    upLinkBad: 'The link must start with https:// and contain no spaces.',
    upLinkOk: 'Link saved',
    upDelay: 'The image appears as soon as it is uploaded, with no wait.',
    setHost: 'Image host',
    setHostNote: 'Images are read from raw.githubusercontent.com, so a file shows up the moment the commit lands. If that host does not open for someone, the site falls back to the same path on its own domain by itself.',
    upStatusLbl: 'Uploads',
    upStatusOk: 'GitHub · ready',
    upStatusNo: 'GitHub · token needed',
    setTitle: 'Upload settings',
    setLead: 'Covers and chapter pages go into the site\'s own repository on GitHub and are saved with a direct link from it. This needs a GitHub token once, on this device.',
    setRepo: 'Repository',
    setDir: 'Image folder',
    setTokLbl: 'GitHub token',
    setTokPh: 'Paste the token here',
    setTokSaved: 'Token saved on this device',
    setTokNone: 'No token saved',
    setTokChange: 'Already saved. Paste a new one.',
    setSave: 'Save',
    setTest: 'Test',
    setClear: 'Clear',
    setSavedMsg: 'Saved on this device. It is never sent anywhere and never written into the site.',
    setClearedMsg: 'Cleared from this device.',
    setClearQ: 'Clear the token from this device? Uploads stop until a new one is pasted.',
    setTesting: 'Testing the token…',
    setOk: 'The token works and can write to the repository.',
    setNoPush: 'The token works but cannot write: check Contents -> Read and write.',
    setBad: 'The token was rejected. Check that it is right and not expired.',
    setNoRepo: 'The token cannot see the repository: check Repository access.',
    setNet: 'Could not reach GitHub. Check the connection.',
    setSteps: 'How to make the token',
    setStep1: 'GitHub -> your picture -> Settings -> Developer settings -> Personal access tokens -> Fine-grained tokens -> Generate new token.',
    setStep2: 'Repository access: Only select repositories -> ADGWV/kader.',
    setStep3: 'Permissions -> Repository permissions -> Contents: Read and write. Leave the rest at No access.',
    setStep4: 'Set Expiration (90 days, say), press Generate, and paste the token here.',
    setWarn: 'This token is a write key to the repository. Keep it nowhere else, and if you think it leaked, revoke it on GitHub and make a new one.',
    chLinkLbl: 'Page link',
    chLinkAdd: 'Add page',
    chLinkOk: 'Page added',
    ptrPull: 'Pull to refresh',
    ptrRelease: 'Release to refresh',
    ptrBusy: 'Refreshing',
    ptrDone: 'Updated',
    chSec: 'Chapters',
    chNew: 'New chapter',
    chEdit: 'Edit chapter',
    chNumF: 'Chapter number',
    chNameF: 'Chapter title',
    chPagesF: 'Pages',
    chAdd: 'Add pages',
    chSave: 'Save chapter',
    chEmpty: 'No chapters yet',
    chEmptyLine: 'The first chapter you add shows here and on the title page.',
    chEmptyPages: 'No pages added yet.',
    chNeedPage: 'Add at least one page.',
    chPending: 'Wait for the uploads to finish first.',
    chFailed: 'A page failed to upload: retry or remove it.',
    needNum: 'Enter the chapter number.',
    needName: 'Enter the Arabic or the English name.',
    moveBack: 'Move earlier',
    moveFwd: 'Move later',
    numDown: 'Decrease the number',
    numUp: 'Increase the number',
    fFeat: 'Featured on the home page',
    confirmTitle: 'Confirm',
    delTitleQ: 'Delete this title?',
    delTitleLine: 'The title and all its chapters leave the library. This cannot be undone.',
    delChQ: 'Delete this chapter?',
    delChLine: 'The chapter and its pages leave the list. This cannot be undone.',
    unsavedQ: 'You have unsaved changes',
    unsavedLine: 'Signing out now loses what you typed.',
    yesDelete: 'Delete',
    yesSignOut: 'Sign out',
    accountLabel: 'Account',
    usTitle: 'Settings',
    usAccount: 'Account',
    usNeedSignIn: 'Sign in to edit your account.',
    usName: 'Display name',
    usNameBad: 'A name cannot be empty.',
    usNameOk: 'Name saved.',
    usSave: 'Save',
    usPhoto: 'Profile photo',
    usPhotoPick: 'Choose a photo',
    usPhotoClear: 'Remove photo',
    usPhotoNote: 'The photo is saved on this device.',
    usPhotoLocked: 'Your photo is the first letter of your name. Uploading one needs a GitHub token, which only the admin account has.',
    usPass: 'Change password',
    usAddEmail: 'Add an email to the account',
    usEmailField: 'Email',
    usAddEmailSave: 'Add email',
    usAddEmailNote: 'The email and password are attached to this account itself, so you can sign in on any other device with them.',
    usEmailBad: 'That email address is not valid.',
    usEmailTaken: 'That email already belongs to another account.',
    usEmailDone: 'Done. The email is on the account, and you can sign in with it on any device.',
    usEmailFail: 'The email was not added.',
    usEmailHas: 'This account already has an email.',
    usEmailLater: 'Too many attempts. Try again in a little while.',
    usPassNew: 'New password',
    usPassAgain: 'Confirm password',
    usPassOk: 'Password changed.',
    usPassGoogle: 'This account signs in with Google, so there is no password here. Change it in your Google account.',
    usPassRelogin: 'Sign in again, then try changing the password.',
    usReader: 'Reader',
    usDir: 'Reading direction',
    usDirRtl: 'Right to left',
    usDirLtr: 'Left to right',
    usSize: 'Page size',
    usSizeWidth: 'Fit width',
    usSizeHeight: 'Fit height',
    usSizeMedium: 'Medium',
    usMode: 'Reading mode',
    usModeScroll: 'Scroll',
    usModePage: 'One page',
    usReaderNote: 'These apply to the reader on this device, and your place is remembered.',
    usPageHint: 'In one-page mode: tap the side of the page to turn it, tap the middle to hide or show the bar.',
    usLook: 'Look and language',
    usTheme: 'Theme',
    usThemeDark: 'Dark',
    usThemeLight: 'Light',
    usLang: 'Language',
    usLangAr: 'Arabic',
    usLangEn: 'English',
    usOpen: 'Settings',
    like: 'Like',
    liked: 'Liked',
    likeN: 'likes',
    commentsLabel: 'Comments',
    cmtEmpty: 'No comments yet. Be the first.',
    cmtPh: 'Write a comment…',
    cmtSend: 'Post',
    cmtSignIn: 'Sign in to comment and like.',
    cmtDelete: 'Delete',
    cmtDelQ: 'Delete your comment?',
    cmtDelLine: 'This cannot be undone.',
    cmtTooLong: 'Too long — 500 characters at most.',
    adminUsers: 'Members',
    auSearch: 'Search by name or @handle',
    mailShow: 'Email',
    mailMigrate: 'Move emails',
    mailMigrateNote: 'Moves each member\u2019s email into their private document, then removes it from the public one. Safe to run more than once.',
    mailMigrated: 'Moved {m} email(s), skipped {s}, failed {f}.',
    mailMigFail: 'Could not read the member list.',
    mailNone: 'no private copy',
    migRepTitle: 'Migration report',
    migMoved: 'moved', migSkipped: 'skipped', migFailed: 'failed',
    migWhySkip: 'no email on the public document',
    migStepRead: 'reading the private document',
    migStepWrite: 'writing the private copy',
    migStepVerify: 'verifying the private copy',
    migStepDelete: 'deleting the public field',
    migEmptyBack: 'the private copy read back empty',
    upZipHint: 'Or drop a ZIP / CBZ of the whole chapter.',
    zipWork: 'Unpacking',
    zipPages: 'page(s) added',
    zipBad: 'That file is not a readable ZIP, or it uses a compression the browser cannot open.',
    zipEmpty: 'No images inside that file.',
    latestTitle: 'Latest chapters',
    rdFailT: 'This page did not load',
    rdSheetTitle: 'Reading settings',
    rdModeTitle: 'Reading mode',
    rdmWebtoon: 'Webtoon',
    rdmVertical: 'Vertical',
    rdmRtl: 'Manga (right to left)',
    rdModeNote: 'The choice is kept for each title on its own.',
    rdAutoTitle: 'Auto-scroll',
    rdAutoStart: 'Start scrolling',
    rdAutoStop: 'Stop',
    rdAutoNote: 'It stops as soon as you touch the screen and picks up where it stopped.',
    bmTitle: 'Bookmark in this chapter',
    bmSet: 'Bookmark this page',
    bmGo: 'Go to the bookmark',
    bmClear: 'Clear the bookmark',
    bmNone: 'No bookmark in this chapter.',
    bmAt: 'Bookmarked on page {p}.',
    bmSaved: 'Bookmark saved.',
    rdFailL: 'The connection dropped or the image was slow. Try again.',
    rdRetry: 'Try again',
    staleReload: 'This page is out of date. Reload it and try again.',
    reloadBtn: 'Reload the page',
    auEmpty: 'No members',
    auEmptyLine: 'Nobody has signed up yet, or the search found nobody.',
    auFail: 'The members did not load.',
    auSortJoined: 'Newest',
    auSortName: 'Name',
    auSortFollowers: 'Followers',
    auMembers: 'members',
    usPhotoFail: 'The photo was not saved to your account.',
    roleAdmin: 'Admin',
    roleMod: 'Mod',
    roleMember: 'Member',
    roleLabel: 'Role',
    roleFail: 'That role did not save.',
    roleSaved: 'Role updated.',
    rolePanelOnly: 'This page is for the owner only.',
    manage: 'Manage',
    ban: 'Block',
    unban: 'Unblock',
    bannedChip: 'Blocked',
    banSaved: 'Blocked.',
    unbanSaved: 'Unblocked.',
    banFail: 'That block did not save.',
    bannedNote: 'Your account is blocked. You cannot comment, like or follow.',
    deletedNote: 'This account has been permanently deleted.',
    purge: 'Delete forever',
    purgeTitle: 'Delete this member permanently?',
    purgeBody: 'This removes: the member account, their comments on every title, who they follow and who follows them, and their lists. It cannot be undone.',
    purgeOk: 'Delete forever',
    purgeWorking: 'Deleting…',
    purgeDone: 'Deleted: {c} comments, {f} following, {r} followers.',
    purgeFail: 'Part of it did not delete:',
    notifTitle: 'Notifications',
    notifEmpty: 'No notifications',
    notifEmptyLine: 'When someone follows you, or a title in your list gets a new chapter, it shows up here.',
    notifFollow: 'started following you',
    notifChapter: 'New chapter',
    notifFail: 'Notifications did not load.',
    notifReadFail: 'Could not mark them as read.',
    notifBell: 'Notifications',
    readMore: 'Read more',
    showLess: 'Show less',
    repBtn: 'Report',
    repTitle: 'Report this title',
    repReason: 'Reason',
    repInsult: 'Offensive content',
    repRights: 'Copyright',
    repData: 'Wrong information',
    repOther: 'Something else',
    repNote: 'Note (optional)',
    repSend: 'Send report',
    repDone: 'Report received. Thank you.',
    repFail: 'The report did not send. Try again.',
    repAlready: 'You already reported this title.',
    repAlreadyC: 'You already reported this comment.',
    repSignIn: 'Sign in to report a title.',
    reportsTitle: 'Reports',
    reportsOpen: 'open',
    reportsEmpty: 'No reports',
    reportsEmptyLine: 'Any report filed on a title shows up here.',
    reportsReporter: 'Reporter',
    reportsResolve: 'Resolve',
    reportsResolved: 'Resolved',
    reportsDelete: 'Delete',
    reportsFail: 'The reports did not load.',
    reportsDone: 'Report resolved.',
    reportsDeleted: 'Report deleted.',
    editTitle: 'Edit',
    cEdit: 'Edit',
    cSave: 'Save',
    cCancel: 'Cancel',
    cEdited: 'edited',
    cEditDone: 'Comment updated.',
    cEditFail: 'The edit did not save.',
    repComment: 'Report this comment',
    cReply: 'Reply',
    showReplies: 'View {n} replies',
    hideReplies: 'Hide replies',
    admDelLists: 'Removed from {n} list(s).',
    admDelPartial: 'Part of it did not clear:',
    notifTitleGone: 'This title was deleted',
    repUnknown: 'Member',
    handle: 'Username',
    handleHint: '3 to 20 characters: latin letters, digits and _, starting with a letter. Case does not matter.',
    handleBad: 'That shape is not allowed. Use lowercase letters, digits and _, starting with a letter.',
    handleTaken: 'That handle is taken. Try another.',
    handleFree: 'That handle is free.',
    handleSaved: 'Username saved.',
    handleFail: 'The username did not save.',
    handleChoose: 'Choose a username',
    handleChooseLine: 'Your username is your profile link, and it shows next to your name on comments.',
    handleNone: 'No username yet',
    hqUnlimited: 'Your username has no limit.',
    hqOne: '1 change left this month.',
    hqTwo: '2 changes left this month.',
    hqMany: '{n} changes left this month.',
    hqNone: 'You have used this month\u2019s username changes.',
    hqBack: 'The allowance returns on {d}.',
    hqReset: 'Reset counter',
    hqResetOk: 'The change counter was reset.',
    hqResetFail: 'The counter did not reset.',
    handleNeedsRules: 'The username did not save because the Firestore rules are not published yet. Publish the rules file, then try again.',
    hqAdminNote: 'You can reset any member\u2019s counter from the admin panel.',
    birth: 'Birth date',
    birthHint: 'Day, month and year.',
    birthNone: 'Not set',
    birthChoose: 'Set your birth date',
    birthChooseLine: 'It shows on your profile if you make it public, and you can hide it.',
    birthSaved: 'Birth date saved.',
    birthFail: 'The birth date did not save.',
    birthBad: 'That date is not valid. Enter a real day, month and year.',
    birthFuture: 'That date is in the future. Enter your real birth date.',
    birthYoung: 'The minimum age on this site is 13.',
    birthOld: 'That year is too far back. Check the birth date.',
    birthPublic: 'Shown on the profile',
    birthHidden: 'Hidden',
    birthShow: 'Make it public',
    birthHide: 'Hide it',
    birthAge: 'Age',
    birthYears: 'years',
    birthShowAdmin: 'Show',
    birthHideNote: 'A hidden date is not readable by anyone but you.',
    day: 'Day', month: 'Month', year: 'Year',
    adSlug: 'Title link:',
    adSlugNote: 'The link is built from the Arabic name. If the name is taken a small number (-2) is added, and the old id link keeps working.',
    bioLabel: 'Bio',
    bioHint: 'Two lines about you, 160 characters at most.',
    bioSaved: 'Bio saved.',
    bioFail: 'The bio did not save.',
    bioEmpty: 'No bio.',
    bioEdit: 'Edit bio',
    profLists: 'Lists',
    profComments: 'Latest comments',
    profContinue: 'Continue reading',
    profNone: 'Nothing here yet.',
    followersTitle: 'Followers',
    followersEmpty: 'No followers yet',
    followersEmptyLine: 'When someone follows you, they show up here.',
    cReplyingTo: 'Replying to',
    cCancelReply: 'Cancel reply',
    cReplyDone: 'Reply posted.',
    notifReply: 'replied to your comment',
    notifCommentLike: 'liked your comment',
    fAuthorUid: 'Author uid (optional)',
    fAuthorUidHint: "The member's uid, so the title page links to their profile.",
    cmtFail: 'Your comment was not posted. Try again.',
    likeFail: 'That like did not save. Try again.',
    follow: 'Follow',
    following: 'Following',
    unfollow: 'Unfollow',
    followers: 'followers',
    followingCount: 'following',
    profTitle: 'Profile',
    followTitle: 'People you follow',
    followEmpty: 'You follow nobody yet',
    followEmptyLine: "Open a member's profile and follow them, and they will show up here.",
    followSignIn: 'Sign in to follow members.',
    followFail: 'That follow did not save. Try again.',
    profGone: 'This member does not exist',
    profGoneLine: 'The account may have been deleted, or the link is old.',
    profFail: 'This profile did not load.',
    member: 'Member',
    usSaved: 'Saved.',
    listsLabel: 'My lists',
    listsHint: 'The titles you saved, kept with your account.',
    openLists: 'Open my lists',
    syncLocal: 'Your lists are kept on this device only; they are not synced to your account yet.',
    syncFail: 'Saving to your account failed',
    orLine: 'or',
    googleBtn: 'Continue with Google',
    gWorking: 'Opening Google…',
    errGClosed: 'The Google window closed before signing in.',
    errGBlocked: 'The browser blocked the window. Allow pop-ups for this site, then try again.',
    errGNotEnabled: 'Google sign-in is not enabled on the project.',
    errGDomain: 'This domain is not registered in Firebase. Add it under Authorized domains.',
    errGNetwork: 'Could not connect. Check the network and try again.',
    errGExists: 'This email already signs in with a password. Use the email and password form.',
    errGOther: 'Google sign-in failed. Try again.',
    listsCount: 'saved',
    pass2Field: 'Confirm password',
    signIn: 'Sign in',
    signUp: 'Create account',
    signOut: 'Sign out',
    emailField: 'Email',
    passField: 'Password',
    nameField: 'Name',
    resetPass: 'Forgot your password?',
    resetSent: 'A reset link is on its way to your inbox.',
    memberSince: 'Member since',
    noName: 'No name',
    authNote: 'Six characters or more for the password.',
    working: 'One moment…',
    remove: 'Remove',
    listsEmpty: 'Your list is empty',
    listsEmptyLine: 'Open any title and tap "Add to my list" and it shows up here.',
    errEmailExists: 'That email already has an account. Try signing in.',
    errNoUser: 'No account with that email.',
    errBadPass: 'That password is not right.',
    errBadEmail: 'Enter a valid email address.',
    errWeak: 'Password is too short, six characters at least.',
    errPassMatch: 'The two passwords do not match.',
    errMany: 'Too many attempts. Try again shortly.',
    errDisabled: 'This account is disabled.',
    errGeneric: 'Could not complete that. Try again.',
    exploreTitle: 'Explore',
    exploreDesc: 'Every title, filtered by genre, status and order.',
    searchTitle: 'Search',
    searchDesc: 'Search by Arabic or English title, or by author.',
    resultsLabel: 'Results',
    allGenres: 'All genres',
    exMore: 'More genres',
    exLess: 'Fewer genres',
    genSearch: 'Search genres',
    genNone: 'No genre by that name.',
    allStatus: 'Any status',
    fStatus: 'Status',
    fSort: 'Order',
    sortUpdate: 'Latest update',
    sortRank: 'Top ranked',
    sortNew: 'Newest',
    sortAlpha: 'A to Z',
    clearFilters: 'Clear filters',
    noHits: 'No title matches these filters',
    noHitsLine: 'Try another genre, or clear the filters.',
    searchNone: 'No matching titles',
    searchNoneLine: 'Try a shorter word, or the author name.',
    searchHintLine: 'Type a title in Arabic or English, or an author name.',
    loading: 'Loading…',
    noGenreHits: 'No titles in this genre',
    noGenreLine: 'The genre exists, but nothing is published in it yet.',
    clear: 'Clear filter'
  }
};

/* ---------- genres ---------- */
var GENRE_GROUPS = [
  { ar: 'الجمهور', en: 'Audience', keys: ['shounen','shoujo','seinen','josei'] },
  { ar: 'العالم', en: 'World', keys: ['fantasy','scifi','isekai','supernatural','historical','magic',
    'cyberpunk','space','timetravel','postapoc','dystopia','zombie'] },
  { ar: 'الحركة والتشويق', en: 'Action and suspense', keys: ['action','adventure','martial','wuxia','mecha',
    'military','sports','thriller','mystery','crime','mafia','survival','horror','gore'] },
  { ar: 'الحياة والدراما', en: 'Life and drama', keys: ['romance','drama','comedy','slice','tragedy',
    'psychological','music','cooking','school','game','reincarnation'] },
  { ar: 'العلاقات والمحتوى', en: 'Relationships and content', keys: ['harem','ecchi','hentai','yaoi','yuri',
    'adult','genderbender'] },
  { ar: 'الصيغة', en: 'Format', keys: ['manhwa','manhua','webtoon'] }
];
/* one flat map, so a key saved years ago keeps working and the pickers can
   draw the same list in groups */
var GENRES = {
  shounen:     { ar: 'شونين', en: 'Shounen' },
  shoujo:      { ar: 'شوجو', en: 'Shoujo' },
  seinen:      { ar: 'سينين', en: 'Seinen' },
  josei:       { ar: 'جوسي', en: 'Josei' },
  fantasy:     { ar: 'فانتازيا', en: 'Fantasy' },
  scifi:       { ar: 'خيال علمي', en: 'Sci-fi' },
  isekai:      { ar: 'إيسيكاي', en: 'Isekai' },
  supernatural:{ ar: 'خارق للطبيعة', en: 'Supernatural' },
  historical:  { ar: 'تاريخي', en: 'Historical' },
  magic:       { ar: 'سحر', en: 'Magic' },
  cyberpunk:   { ar: 'سايبربانك', en: 'Cyberpunk' },
  space:       { ar: 'فضاء', en: 'Space' },
  timetravel:  { ar: 'السفر عبر الزمن', en: 'Time travel' },
  postapoc:    { ar: 'ما بعد الكارثة', en: 'Post-apocalyptic' },
  dystopia:    { ar: 'ديستوبيا', en: 'Dystopia' },
  zombie:      { ar: 'زومبي', en: 'Zombie' },
  action:      { ar: 'أكشن', en: 'Action' },
  adventure:   { ar: 'مغامرة', en: 'Adventure' },
  martial:     { ar: 'فنون قتالية', en: 'Martial arts' },
  wuxia:       { ar: 'ووشيا', en: 'Wuxia' },
  mecha:       { ar: 'ميكا', en: 'Mecha' },
  military:    { ar: 'عسكري', en: 'Military' },
  sports:      { ar: 'رياضة', en: 'Sports' },
  thriller:    { ar: 'إثارة', en: 'Thriller' },
  mystery:     { ar: 'غموض', en: 'Mystery' },
  crime:       { ar: 'جريمة', en: 'Crime' },
  mafia:       { ar: 'مافيا', en: 'Mafia' },
  survival:    { ar: 'بقاء', en: 'Survival' },
  horror:      { ar: 'رعب', en: 'Horror' },
  gore:        { ar: 'جور', en: 'Gore' },
  romance:     { ar: 'رومانسي', en: 'Romance' },
  drama:       { ar: 'دراما', en: 'Drama' },
  comedy:      { ar: 'كوميدي', en: 'Comedy' },
  slice:       { ar: 'شريحة حياة', en: 'Slice of life' },
  tragedy:     { ar: 'تراجيدي', en: 'Tragedy' },
  psychological:{ ar: 'نفسي', en: 'Psychological' },
  music:       { ar: 'موسيقى', en: 'Music' },
  cooking:     { ar: 'طبخ', en: 'Cooking' },
  school:      { ar: 'مدرسي', en: 'School' },
  game:        { ar: 'ألعاب', en: 'Game' },
  reincarnation:{ ar: 'إعادة تجسد', en: 'Reincarnation' },
  harem:       { ar: 'هاريم', en: 'Harem' },
  ecchi:       { ar: 'إيتشي', en: 'Ecchi' },
  hentai:      { ar: 'هنتاي', en: 'Hentai' },
  yaoi:        { ar: 'ياوي', en: 'Yaoi' },
  yuri:        { ar: 'يوري', en: 'Yuri' },
  adult:       { ar: 'للكبار', en: 'Adult' },
  genderbender:{ ar: 'تحول جنسي', en: 'Gender bender' },
  manhwa:      { ar: 'مانهوا', en: 'Manhwa' },
  manhua:      { ar: 'مانها', en: 'Manhua' },
  webtoon:     { ar: 'ويبتون', en: 'Webtoon' }
};
var GKEYS = (function () {
  var out = [], i, j;
  for (i = 0; i < GENRE_GROUPS.length; i++) for (j = 0; j < GENRE_GROUPS[i].keys.length; j++) out.push(GENRE_GROUPS[i].keys[j]);
  return out;
})();
/* spellings people type that are not the label itself */
var ALIAS = { 'فانتازيا': 'fantasy', 'فانتازي': 'fantasy', 'خيال': 'fantasy', 'خيالي': 'fantasy',
  'تشويق': 'mystery', 'بوليسي': 'mystery', 'رومنسي': 'romance', 'خيال علمى': 'scifi',
  'شريحة من الحياة': 'slice', 'حياة يومية': 'slice', 'مانهوا': 'manhwa', 'مانجا': '',
  'فنون قتاليه': 'martial', 'ووشيا': 'wuxia', 'ايتشي': 'ecchi', 'هنتاى': 'hentai' };

function normStr(x) {
  return String(x == null ? '' : x).trim().toLowerCase()
    .replace(/\u0640/g, '')
    .replace(/[\u0623\u0625\u0622]/g, '\u0627')
    .replace(/[\u0649]/g, '\u064a')
    .replace(/\s+/g, ' ');
}
function normGenre(x) {
  var v = normStr(x);
  if (!v) return '';
  if (GENRES[v]) return v;
  if (ALIAS[v] && GENRES[ALIAS[v]]) return ALIAS[v];
  for (var k in GENRES) if (normStr(GENRES[k].ar) === v || GENRES[k].en.toLowerCase() === v) return k;
  return v;
}

/* ---------- state ---------- */
/* true when this document is one of the generated title pages, not the app root */
var STATIC_DOC = false;
var state = {
  lang: 'ar',
  theme: 'dark',
  titles: [],
  heroId: null,
  loaded: false,
  failed: false,
  query: '',
  ex: { genre: '', status: '', sort: '' },
  sq: '',
  genre: null,
  list: []
};
/* A shell from another build can be missing an element this script expects.
   Returning a detached stand-in keeps every lookup safe: nothing throws, and a
   missing piece simply draws nowhere. */
var PHANTOM = null;
var $ = function (id) {
  var el = document.getElementById(id);
  if (el) return el;
  if (!PHANTOM) PHANTOM = document.createElement('div');
  return PHANTOM;
};
var T = function () { return I18N[state.lang]; };

/* ---------- helpers ---------- */
function num(n) { return n === null || n === undefined || n === '' ? '—' : String(n); }
function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}
/* a title with only one language still shows in both modes */
function name(t) { return state.lang === 'ar' ? (t.ar || t.en) : (t.en || t.ar); }
function desc(t) { return state.lang === 'ar' ? (t.dAr || t.dEn) : (t.dEn || t.dAr); }
function gname(k) { return GENRES[k] ? GENRES[k][state.lang] : k; }
function statusLabel(t) {
  var s = normStr(t.status);
  if (s === 'مكتمل' || s === 'completed') return T().statusCompleted;
  return T().statusOngoing;
}
function typeLabel(t) { return t.type === 'anime' ? T().typeAnime : T().typeManga; }
/* the number always carries the mono face and Latin figures */
function nnum(n) { return '<span class="n">' + esc(num(n)) + '</span>'; }
function chapterHtml(t) {
  if (!t.ch) return '';
  return nnum(t.ch) + ' ' + esc(T().chapters);
}
function byId(id) { for (var i = 0; i < state.titles.length; i++) if (state.titles[i].id === id) return state.titles[i]; return null; }
/* ---------- build 34: a deep link waits for the data it needs ----------
   A cold open of a shared link runs the route before the title list has arrived.
   The lookups below decided "this does not exist" from an empty list and painted
   the 404 card, and a later success then fought with it: the card stayed under a
   correct header. Two things fix it for every route that reads the list. The view
   waits for the first load before it calls a key missing, and each view carries a
   sequence number so an older answer can never overwrite a newer view. */
var VIEW_SEQ = 0, LOAD_P = null, LOAD_RES = null;
function loadWait() {
  if (state.loaded || state.failed) return Promise.resolve();
  if (!LOAD_P) LOAD_P = new Promise(function (res) { LOAD_RES = res; });
  return LOAD_P;
}
function loadDone() { if (LOAD_RES) { var r = LOAD_RES; LOAD_RES = null; r(); } }
/* the key behind an address, or '' when the list is loaded and it is really gone */
function titleKeyReady(k) {
  return resolveTitleKey(k).then(function (id) {
    if (id !== k) return id;
    if (byId(k) || TCACHE[k]) return k;
    /* the list was already in when the lookup answered, so the key is really gone */
    if (state.loaded || state.failed) return '';
    return loadWait().then(function () { return resolveTitleKey(k); }).then(function (id2) {
      if (id2 !== k) return id2;
      return (byId(k) || TCACHE[k]) ? k : '';
    });
  });
}
function missingCardHtml(margin) {
  return '<div class="frame state"' + (margin ? ' style="margin:70px 16px 0"' : '') + '>' +
    '<span class="kick">404</span><b>' + esc(T().notFound) + '</b>' +
    '<p>' + esc(T().notFoundLine) + '</p><a class="btn ghost" href="' + L('/') + '">' + esc(T().backHome) + '</a></div>';
}
/* a load that failed is not a missing title: say what happened and offer the retry */
function failCardHtml(margin) {
  var t = T();
  return '<div class="frame state"' + (margin ? ' style="margin:70px 16px 0"' : '') + '>' +
    '<span class="kick">' + esc(t.errKicker) + '</span><b>' + esc(t.errTitle) + '</b>' +
    '<p>' + esc(t.errLine) + '</p>' +
    '<button class="btn ghost" type="button" data-retry="1">' + esc(t.retry) + '</button></div>';
}
function goneCardHtml(margin) { return state.failed ? failCardHtml(margin) : missingCardHtml(margin); }
function show(id, on) { var el = $(id); if (el) { if (on) el.removeAttribute('hidden'); else el.setAttribute('hidden', ''); } }
/* the shell and the script ship together, but a browser can hold an old copy of
   one and a new copy of the other. Every lookup goes through here, so a missing
   element can never abort the boot and leave the page on skeletons. */

/* every stored value is read through here: a key written by an older build, or
   one edited by hand, must never be able to stop the page */
function lsGet(k, dflt) { try { var v = localStorage.getItem(k); return v === null ? dflt : v; } catch (e) { return dflt; } }
function lsSet(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }
function lsDel(k) { try { localStorage.removeItem(k); } catch (e) {} }
function isArr(v) { return Object.prototype.toString.call(v) === '[object Array]'; }
function isObj(v) { return !!v && typeof v === 'object' && !isArr(v); }
function lsJSON(k, dflt, ok) {
  var raw = lsGet(k, null);
  if (raw === null) return dflt;
  var v;
  try { v = JSON.parse(raw); } catch (e) { return dflt; }
  if (v === null || v === undefined) return dflt;
  return (ok && !ok(v)) ? dflt : v;
}

/* ---------- theme + language ---------- */
function applyTheme() {
  document.documentElement.setAttribute('data-theme', state.theme);
  var m = document.querySelector('meta[name=theme-color]');
  if (m) m.setAttribute('content', state.theme === 'light' ? '#F2E9D8' : '#0A0A0A');
  var use = $('theme-ico');
  if (use) use.setAttribute('href', state.theme === 'dark' ? '#i-moon' : '#i-sun');
  var b = $('theme-btn');
  if (b) b.setAttribute('aria-label', T().themeBtn);
  try { localStorage.setItem('kader.theme', state.theme); } catch (e) {}
}
function applyLang() {
  var ar = state.lang === 'ar';
  document.documentElement.setAttribute('lang', ar ? 'ar' : 'en');
  document.documentElement.setAttribute('dir', ar ? 'rtl' : 'ltr');
  var lm = $('logo-main'), ls = $('logo-sub');
  if (lm) lm.textContent = ar ? 'كادر' : 'KADER';
  if (ls) { ls.textContent = ar ? 'KADER' : 'كادر'; ls.className = ar ? 'latin' : 'arabic'; }
  var qd = $('q-desk');
  if (qd) qd.placeholder = T().searchPh;
  var sb = $('search-btn');
  if (sb) sb.setAttribute('aria-label', T().searchBtn);
  var fl = $('foot-l'), fr = $('foot-r');
  if (fl) fl.textContent = T().footL;
  if (fr) fr.textContent = T().footR;
  try { localStorage.setItem('kader.lang', ar ? 'ar' : 'en'); } catch (e) {}
}

/* ---------- render ---------- */
function renderNav() {
  var t = T();
  var has = function (id) { var el = $(id); return el && !el.hasAttribute('hidden'); };
  $('nav').innerHTML =
    '<a href="#top" class="on">' + esc(t.nav.home) + '</a>' +
    (has('library') ? '<a href="#library">' + esc(t.nav.library) + '</a>' : '') +
    (has('ranked') ? '<a href="#ranked">' + esc(t.nav.ranked) + '</a>' : '') +
    (has('genres') ? '<a href="#genres">' + esc(t.nav.genres) + '</a>' : '') +
    (isAdmin() ? '<a href="' + L('/admin') + '">' + esc(t.adminLabel) + '</a>' : '');
  var rt = parseRoute();
  var act = rt.view === 'lists' ? 'lists' : (rt.view === 'account' || rt.view === 'settings') ? 'account'
    : rt.view === 'admin' ? 'admin'
    : (rt.view === 'explore' || rt.view === 'search') ? 'explore' : 'home';
  var on = function (k) { return act === k ? ' on' : ''; };
  $('tabbar').innerHTML =
    '<a class="tab' + on('home') + '" href="#top"><svg class="ico" aria-hidden="true"><use href="#i-home"/></svg><span>' + esc(t.tabs.home) + '</span></a>' +
    '<a class="tab' + on('explore') + '" href="' + L('/explore') + '"><svg class="ico" aria-hidden="true"><use href="#i-grid"/></svg><span>' + esc(t.tabs.explore) + '</span></a>' +
    '<a class="tab' + on('lists') + '" href="' + L('/lists') + '"><svg class="ico" aria-hidden="true"><use href="#i-book"/></svg><span>' + esc(t.tabs.lists) + '</span></a>' +
    '<a class="tab' + on('account') + '" href="' + L('/account') + '"><svg class="ico" aria-hidden="true"><use href="#i-user"/></svg><span>' + esc(t.tabs.account) + '</span></a>' +
    (isAdmin() ? '<a class="tab' + on('admin') + '" href="' + L('/admin') + '"><svg class="ico" aria-hidden="true"><use href="#i-admin"/></svg><span>' + esc(t.adminLabel) + '</span></a>' : '');
  $('lbl-continue').innerHTML = '<b>' + esc(t.continueLabel) + '</b>';
  $('lbl-library').innerHTML = '<b>' + esc(t.libraryLabel) + '</b>' +
    (state.genre ? '<button type="button" class="chip" data-clear="1">' + esc(gname(state.genre)) +
      ' <span aria-hidden="true">×</span><span class="sr"> ' + esc(t.clear) + '</span></button>' : '');
  $('lbl-ranked').innerHTML = '<b>' + esc(t.rankedLabel) + '</b>';
  $('lbl-genres').innerHTML = '<b>' + esc(t.genresLabel) + '</b>';
  $('sys-state').textContent = state.failed ? t.sysLocal : t.sysOnline;
}

function renderHero() {
  var t = T(), item = byId(state.heroId);
  if (!item) { show('hero', false); return; }
  show('hero', true);
  var inList = state.list.indexOf(item.id) > -1;
  var d = desc(item);
  var hasDesc = d && d.trim().length > 4;
  var cover = item.cover || '', wide = item.wide || '';
  var img = '';
  if (cover || wide) {
    /* desktop shows the portrait cover, the phone slot is landscape and takes the wide banner */
    img = '<picture>' +
      (cover ? '<source media="(min-width:1000px)" srcset="' + esc(cover) + '">' : '') +
      '<img src="' + esc(wide || cover) + '" alt="' + esc(name(item)) + '" width="1200" height="600" fetchpriority="high" decoding="async">' +
      '</picture>';
  }
  var href = titleHref(item);
  $('hero-in').innerHTML =
    '<div class="txt">' +
      '<span class="tag">' + esc(t.featured) + ' //</span>' +
      '<h2 id="hero-title"><a href="' + href + '">' + esc(name(item)) + '</a></h2>' +
      '<div class="meta">' +
        '<span>' + esc(typeLabel(item)) + '</span>' +
        (item.ch ? '<span>' + chapterHtml(item) + '</span>' : '') +
        (item.rating ? '<span dir="ltr"><span class="n">★ ' + num(item.rating) + '</span></span>' : '') +
        '<span>' + esc(statusLabel(item)) + '</span>' +
        (item.year ? '<span dir="ltr"><span class="n">' + num(item.year) + '</span></span>' : '') +
      '</div>' +
      (hasDesc ? '<p>' + esc(d) + '</p>' : '') +
      '<div class="acts">' +
        (item.ch
          ? '<button class="btn solid" type="button" data-act="read" data-id="' + esc(item.id) + '">' +
              '<svg class="ico" aria-hidden="true"><use href="#i-play"/></svg>' + esc(t.readNow) + '</button>'
          : '<span class="quiet">' + esc(t.noChapters) + '</span>') +
        '<button class="btn ghost" type="button" data-act="list" data-id="' + esc(item.id) + '" aria-pressed="' + (inList ? 'true' : 'false') + '">' +
          (inList ? esc(t.inList) : esc(t.addList)) + '</button>' +
      '</div>' +
    '</div>' +
    '<div class="cover">' + (img ? '<a class="coverlink" href="' + href + '" tabindex="-1" aria-hidden="true">' + img + '</a>' : img) + '</div>';
}

function lastRead() {
  var last = lsJSON('kader.last', null, isObj);
  var srv = DOC && DOC.progress ? newestProgress(DOC.progress) : null;
  if (srv && (!last || (srv.p.at || 0) > (last.at || 0))) {
    var t = byId(srv.id) || TCACHE[srv.id];
    if (t) return { id: srv.id, title: name(t), cover: t.cover, chapter: srv.p.chapter, page: srv.p.page, total: srv.p.total, at: srv.p.at };
  }
  if (!last || !last.title) return null;
  return last;
}
function renderContinue() {
  var t = T(), last = lastRead(), item = last && byId(last.id);
  if (!item) { show('continue', false); return; }
  show('continue', true);
  last = { id: item.id, title: name(item), cover: item.cover || item.wide, chapter: last.chapter, page: last.page, total: last.total };
  var total = last.total || 0, page = last.page || 0;
  var pct = total ? Math.max(0, Math.min(100, Math.round((page / total) * 100))) : 0;
  var segs = 20, filled = Math.round((pct / 100) * segs), html = '';
  for (var i = 0; i < segs; i++) html += '<i class="' + (i < filled - 1 ? 'f' : (i === filled - 1 ? 'c' : '')) + '"></i>';
  $('cont-in').innerHTML =
    '<a class="in" href="' + titleHref(last.id) + '">' +
      '<span class="tile">' + (last.cover ? '<img src="' + esc(last.cover) + '" alt="" loading="lazy" width="92" height="138">' : '') + '</span>' +
      '<span class="t">' +
        '<b>' + esc(last.title) + '</b>' +
        '<small>' + esc(t.chapter) + ' ' + nnum(last.chapter) + '، ' + esc(t.page) + ' ' + nnum(page) + ' ' + esc(t.of) + ' ' + nnum(total) + '</small>' +
        '<span class="blocks" aria-hidden="true">' + html + '</span>' +
      '</span>' +
      '<span class="sq" aria-hidden="true" style="width:40px;height:40px">' +
        '<svg class="ico" aria-hidden="true"><use href="#i-play"/></svg></span>' +
    '</a>';
}

/* added (build 29): the newest chapters across every title, newest first. The panel
   stamps latestNum / latestName / latestAt on the title when a chapter is saved, so
   this section costs no extra read: it is built from the titles already in memory. */
function renderLatest() {
  var t = T(), sec = $('latest'), box = $('latest-rows'), lbl = $('lbl-latest');
  if (!sec || !box) return;
  var rows = state.titles.filter(function (x) { return Number(x.latestNum) > 0; })
    .sort(function (a, b) {
      return String(b.latestAt || b.updated || '').localeCompare(String(a.latestAt || a.updated || ''));
    }).slice(0, 6);
  if (lbl) lbl.innerHTML = '<b>' + esc(t.latestTitle) + '</b>';
  show('latest', rows.length > 0);
  box.innerHTML = rows.map(function (x) {
    var nm = state.lang === 'en' ? (x.en || x.ar) : (x.ar || x.en);
    var when = x.latestAt ? fmtDate(x.latestAt) : '';
    var line = (x.latestName || chLabel({ num: x.latestNum })) + (when ? ' · ' + when : '');
    return '<a class="r" href="' + L('/read/' + encodeURIComponent(x.id) + '/' + encodeURIComponent(x.latestNum)) + '">' +
      '<span class="rn n">' + esc(x.latestNum) + '</span>' +
      '<span class="t"><b>' + esc(nm) + '</b><small>' + esc(line) + '</small></span>' +
      '<span class="mk" aria-hidden="true"></span></a>';
  }).join('');
}
function rowHtml(item) {
  var thumb = item.cover || item.wide || '';
  var meta = chapterHtml(item) + (item.ch ? ' · ' : '') + esc(statusLabel(item));
  return '<a class="r" href="' + titleHref(item) + '">' +
      '<span class="tile">' + (thumb ? '<img src="' + esc(thumb) + '" alt="" loading="lazy" decoding="async" width="92" height="138">' : '') + '</span>' +
      '<span class="t"><b>' + esc(name(item)) + '</b><small>' + meta + '</small></span>' +
      '<span class="go"><svg class="ico flip" aria-hidden="true"><use href="#i-chev"/></svg></span>' +
    '</a>';
}

function visibleTitles() {
  return state.titles.filter(function (t) {
    if (state.genre && (t.genres || []).indexOf(state.genre) === -1) return false;
    return true;
  });
}

function renderLibrary() {
  var list = visibleTitles();
  var filtered = !!state.genre;
  /* the same loading grid the explore and search views use: the home library
     shows it too instead of standing empty while the read is in flight */
  if (!state.loaded && !state.failed) { show('library', true); $('lib-rows').innerHTML = skelHtml(6); return; }
  /* the featured title is in the list like any other, just not pinned to the first row */
  if (!filtered && list.length > 1) {
    list = list.filter(function (t) { return t.id !== state.heroId; })
               .concat(list.filter(function (t) { return t.id === state.heroId; }));
  }
  show('library', list.length > 0 || filtered);
  if (!list.length) {
    $('lib-rows').innerHTML = filtered
      ? '<div class="frame state" style="margin:0"><span class="kick">EMPTY</span><b>' + esc(T().noGenreHits) +
        '</b><p>' + esc(T().noGenreLine) + '</p>' +
        '<button class="btn ghost" type="button" data-clear="1">' + esc(T().clear) + '</button></div>'
      : '';
    return;
  }
  $('lib-rows').innerHTML = list.map(rowHtml).join('');
}

function renderRanked() {
  var top = state.titles.slice().sort(function (a, b) { return (b.rating || 0) - (a.rating || 0); }).slice(0, 5);
  show('ranked', top.length > 0);
  if (!top.length) { $('rank-rows').innerHTML = ''; return; }
  $('rank-rows').innerHTML = top.map(function (item, i) {
    var thumb = item.cover || item.wide || '';
    /* the same shape as a library row (cover, title, trailing mark) so the
       titles line up across both sections, and the rank sits at the far end
       as an index instead of taking the title's place */
    return '<a class="r" href="' + titleHref(item) + '">' +
        '<span class="tile">' + (thumb ? '<img src="' + esc(thumb) + '" alt="" loading="lazy" decoding="async" width="92" height="138">' : '') + '</span>' +
        '<span class="t"><b>' + esc(name(item)) + '</b><small>' + chapterHtml(item) + '</small></span>' +
        '<span class="rk" dir="ltr">' + esc(('0' + (i + 1)).slice(-2)) + '</span>' +
      '</a>';
  }).join('');
}

function renderGenres() {
  var counts = {};
  state.titles.forEach(function (t) { (t.genres || []).forEach(function (g) { counts[g] = (counts[g] || 0) + 1; }); });
  var keys = Object.keys(counts).sort(function (a, b) { return counts[b] - counts[a]; });
  show('genres', keys.length > 0);
  $('gen-list').innerHTML = keys.map(function (k) {
    return '<button class="g" type="button" data-genre="' + esc(k) + '" aria-pressed="' + (state.genre === k ? 'true' : 'false') + '">' +
      esc(gname(k)) + ' <em>' + esc(num(counts[k])) + '</em></button>';
  }).join('') +
    '<a class="g more" href="' + L('/explore') + '">' + esc(T().allGenres) + '</a>';
}

function renderEmpty() {
  var box = $('empty');
  /* an empty library is a fact about the server, not about the page: until the
     read settles, only the skeleton speaks. */
  if (state.titles.length || (!state.loaded && !state.failed)) { show('empty', false); return; }
  var t = T();
  var failed = state.failed;
  box.innerHTML =
    '<div class="frame state">' +
      '<span class="kick">' + esc(failed ? t.errKicker : t.emptyKicker) + '</span>' +
      '<b>' + esc(failed ? t.errTitle : t.emptyTitle) + '</b>' +
      '<p>' + esc(failed ? t.errLine : t.emptyLine) + '</p>' +
      (failed ? '<button class="btn ghost" type="button" data-retry="1">' + esc(t.retry) + '</button>' : '') +
    '</div>';
  show('empty', true);
}

function render() {
  applyLang();
  renderHero();
  renderContinue();
  renderLatest();
  renderLibrary();
  renderRanked();
  renderGenres();
  renderEmpty();
  renderNav();
  /* one visible column when only one of the two lists is on the page */
  var one = ($('library').hasAttribute('hidden') ? 0 : 1) + ($('ranked').hasAttribute('hidden') ? 0 : 1);
  var cols = document.querySelector('.cols');
  if (cols) cols.className = 'cols' + (one < 2 ? ' single' : '');
  renderActive();
}

/* ---------- explore and search ---------- */
/* Arabic search has to ignore the things people do not type: harakat, and the
   alef / ya / ta marbuta shapes that vary from keyboard to keyboard. */
function normAr(v) {
  return String(v == null ? '' : v).toLowerCase()
    .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
    .replace(/[\u0623\u0625\u0622\u0671]/g, '\u0627')
    .replace(/\u0649/g, '\u064A')
    .replace(/\u0629/g, '\u0647');
}
function searchTitles(q) {
  var n = normAr(q).trim();
  if (!n) return [];
  return state.titles.filter(function (t) {
    var hay = normAr([t.ar, t.en, t.author].join(' '));
    return hay.indexOf(n) > -1;
  });
}
var SORTS = ['update', 'rank', 'new', 'alpha'];
function sortTitles(list, sort) {
  var arr = list.slice();
  if (sort === 'rank') {
    arr.sort(function (a, b) { return (b.rating || 0) - (a.rating || 0) || (b.ch || 0) - (a.ch || 0); });
  } else if (sort === 'new') {
    arr.sort(function (a, b) { return (parseInt(b.year, 10) || 0) - (parseInt(a.year, 10) || 0) || String(b.created || '').localeCompare(String(a.created || '')); });
  } else if (sort === 'alpha') {
    arr.sort(function (a, b) { return name(a).localeCompare(name(b), state.lang === 'ar' ? 'ar' : 'en'); });
  } else {
    arr.sort(function (a, b) { return String(b.updated || '').localeCompare(String(a.updated || '')) || (parseInt(b.year, 10) || 0) - (parseInt(a.year, 10) || 0); });
  }
  return arr;
}
function stKey(t) {
  var s = String(t.status || '');
  if (s === '\u0645\u0643\u062A\u0645\u0644' || s.toLowerCase() === 'completed') return 'completed';
  if (s) return 'ongoing';
  return '';
}
function card3Html(t, withMeta) {
  var cover = t.cover || '';
  return '<div class="card3">' +
      '<a href="' + titleHref(t) + '">' +
        '<span class="art">' + (cover ? '<img src="' + esc(cover) + '" alt="' + esc(name(t)) + '" loading="lazy" decoding="async" width="300" height="450">' : '') + '</span>' +
        '<span class="nm">' + esc(name(t)) + '</span>' +
      '</a>' +
      (withMeta ? '<span class="cmeta">' + metaLine(t) + '</span>' : '') +
    '</div>';
}
function metaLine(t) {
  var bits = [];
  if (t.ch) bits.push(nnum(t.ch) + ' ' + esc(T().chapters));
  if (t.status) bits.push(esc(statusLabel(t)));
  return bits.join(' <span class="sep">\u00B7</span> ');
}
function gridHtml(list, withMeta) {
  return '<div class="grid3">' + list.map(function (t) { return card3Html(t, withMeta); }).join('') + '</div>';
}
function offlineCard() {
  return '<div class="frame state" style="margin-top:12px"><span class="kick">SYS:LOCAL</span><b>' + esc(T().errTitle) +
    '</b><p>' + esc(T().errLine) + '</p>' +
    '<button class="btn ghost" type="button" data-retry="1">' + esc(T().retry) + '</button></div>';
}

/* --- explore --- */
/* one genre list, drawn three ways: a short strip, a grouped panel, and the
   admin grid. They all read GENRES, so a new genre appears everywhere at once. */
function genreCounts() {
  var c = {};
  state.titles.forEach(function (x) { (x.genres || []).forEach(function (g) { c[g] = (c[g] || 0) + 1; }); });
  return c;
}
function gLabel(g) { return state.lang === 'ar' ? g.ar : g.en; }
function fchipHtml(k, counts) {
  var n = counts[k] || 0;
  return '<button class="fchip' + (state.ex.genre === k ? ' on' : '') + (n ? '' : ' zero') +
    '" type="button" data-fgenre="' + esc(k) + '">' + esc(gname(k)) +
    ' <em>' + esc(num(n)) + '</em></button>';
}
/* the strip stays short: the genres in use, and the one being filtered on */
function exStripHtml() {
  var t = T(), counts = genreCounts(), ex = state.ex;
  var used = Object.keys(counts).sort(function (a, b) { return counts[b] - counts[a]; });
  var top = used.slice(0, 8);
  if (ex.genre && top.indexOf(ex.genre) < 0) top.push(ex.genre);
  return '<button class="fchip' + (ex.genre ? '' : ' on') + '" type="button" data-fgenre="">' + esc(t.allGenres) + '</button>' +
    top.map(function (k) { return fchipHtml(k, counts); }).join('') +
    '<button class="fchip more" type="button" data-gmore="1" aria-expanded="' + (ex.more ? 'true' : 'false') + '">' +
      '<svg class="ico" aria-hidden="true"><use href="#i-plus"/></svg>' +
      esc(ex.more ? t.exLess : t.exMore) + ' <em>' + esc(num(GKEYS.length)) + '</em></button>';
}
function exPanelHtml() {
  var counts = genreCounts();
  return GENRE_GROUPS.map(function (g) {
    return '<div class="gsec"><div class="gsec-h"><b>' + esc(gLabel(g)) + '</b>' +
        '<span class="n">' + esc(num(g.keys.length)) + '</span></div>' +
      '<div class="gsec-b">' + g.keys.map(function (k) { return fchipHtml(k, counts); }).join('') + '</div></div>';
  }).join('');
}
function exploreHtml() {
  var t = T(), ex = state.ex;
  var chips = exStripHtml();
  return '<div class="lbl" style="margin-top:16px"><b>' + esc(t.exploreTitle) + '</b>' +
      '<span class="chip" id="ex-count" style="pointer-events:none">' + esc(num(exCount())) + '</span></div>' +
    '<div class="fbar">' +
      '<div class="fchips" id="ex-genres">' + chips + '</div>' +
      '<div class="frow">' +
        ddHtml('ex-status', t.fStatus, [
          { v: '', t: t.allStatus },
          { v: 'ongoing', t: t.statusOngoing },
          { v: 'completed', t: t.statusCompleted }
        ], ex.status, 'grow') +
        ddHtml('ex-sort', t.fSort, [
          { v: 'update', t: t.sortUpdate },
          { v: 'rank', t: t.sortRank },
          { v: 'new', t: t.sortNew },
          { v: 'alpha', t: t.sortAlpha }
        ], ex.sort || 'update', 'grow') +
        '<button class="fclear" type="button" id="ex-clear" title="' + esc(t.clearFilters) + '" aria-label="' + esc(t.clearFilters) + '"' +
          (ex.genre || ex.status || ex.sort !== 'update' ? '' : ' hidden') + '>' +
          '<svg class="ico" aria-hidden="true"><use href="#i-x"/></svg></button>' +
      '</div>' +
    '</div>' +
    '<div class="gpanel" id="ex-gpanel"' + (ex.more ? '' : ' hidden') + '>' + exPanelHtml() + '</div>' +
    '<div id="ex-body"></div>';
}
function exList() {
  var ex = state.ex;
  return sortTitles(state.titles.filter(function (t) {
    if (ex.genre && (t.genres || []).indexOf(ex.genre) === -1) return false;
    if (ex.status && stKey(t) !== ex.status) return false;
    return true;
  }), ex.sort);
}
function exCount() { return exList().length; }
function renderExploreBody() {
  var box = $('ex-body');
  if (!box) return;
  var t = T(), ex = state.ex;
  if (!state.loaded && !state.failed) { box.innerHTML = skelHtml(6); return; }
  if (state.failed && !state.titles.length) { box.innerHTML = offlineCard(); return; }
  var list = exList();
  if (!list.length) {
    /* a genre we know, with nothing in it yet, says so instead of blaming the filters */
    var known = ex.genre && GENRES[ex.genre];
    box.innerHTML = '<div class="frame state" style="margin-top:12px"><span class="kick">EMPTY</span><b>' +
      esc(known ? t.noGenreHits : t.noHits) + '</b><p>' + esc(known ? t.noGenreLine : t.noHitsLine) + '</p>' +
      '<button class="btn ghost" type="button" id="ex-clear2">' + esc(t.clearFilters) + '</button></div>';
    return;
  }
  box.innerHTML = gridHtml(list, true);
}
function viewExplore() {
  $('view-explore').innerHTML = exploreHtml();
  ddOn('ex-status', function (v) { setExplore('status', v); });
  ddOn('ex-sort', function (v) { setExplore('sort', v || 'update'); });
  renderExploreBody();
  var c = $('ex-count'); if (c) c.textContent = num(exCount());
}
function setExplore(key, val) {
  state.ex[key] = val;
  var p = '#/' + state.lang + '/explore' + exQuery(state.ex);
  try { history.replaceState(null, '', p); } catch (e) { location.hash = p; }
  var box = $('view-explore');
  if (!box) return;
  var head = box.querySelector('.lbl .chip');
  if (head) head.textContent = num(exCount());
  var chips = box.querySelectorAll('[data-fgenre]');
  for (var i = 0; i < chips.length; i++) {
    var k = chips[i].getAttribute('data-fgenre');
    chips[i].classList.toggle('on', k === state.ex.genre);
  }
  var clr = $('ex-clear');
  if (clr) clr.hidden = !(state.ex.genre || state.ex.status || state.ex.sort !== 'update');
  renderExploreBody();
}
function clearFilters() {
  state.ex = { genre: '', status: '', sort: 'update' };
  try { history.replaceState(null, '', '#/' + state.lang + '/explore'); } catch (e) {}
  viewExplore();
}

/* --- search --- */
function searchHtml() {
  var t = T();
  return '<div class="lbl" style="margin-top:16px"><b>' + esc(t.searchTitle) + '</b></div>' +
    '<div class="srchbar">' +
      '<svg class="ico" aria-hidden="true"><use href="#i-search"/></svg>' +
      '<input id="q-page" type="search" autocomplete="off" enterkeyhint="search" value="' + esc(state.sq) + '" placeholder="' + esc(t.searchPh) + '">' +
      '<button class="sq" id="q-clear" type="button" aria-label="' + esc(t.clear) + '"' + (state.sq ? '' : ' hidden') + '>' +
        '<svg class="ico" aria-hidden="true"><use href="#i-x"/></svg></button>' +
    '</div>' +
    '<div id="sr-body"></div>';
}
function viewSearch() {
  $('view-search').innerHTML = searchHtml();
  var d = $('q-desk');
  if (d) d.value = state.sq;
  renderSearchBody();
}
function renderSearchBody() {
  var box = $('sr-body');
  if (!box) return;
  var t = T(), q = state.sq.trim(), clr = $('q-clear');
  if (clr) clr.hidden = !q;
  if (!state.loaded && !state.failed) { box.innerHTML = skelHtml(6); return; }
  if (state.failed && !state.titles.length) { box.innerHTML = offlineCard(); return; }
  if (!q) {
    box.innerHTML = '<div class="frame state" style="margin-top:12px"><span class="kick">SEARCH</span><b>' + esc(t.searchHint) +
      '</b><p>' + esc(t.searchHintLine) + '</p></div>';
    return;
  }
  var hits = searchTitles(q);
  if (!hits.length) {
    box.innerHTML = '<div class="frame state" style="margin-top:12px"><span class="kick">EMPTY</span><b>' +
      esc(t.searchNone) + '</b><p>' + esc(t.searchNoneLine) + '</p>' +
      '<button class="btn ghost" type="button" id="q-clear2">' + esc(t.clear) + '</button></div>';
    return;
  }
  box.innerHTML = '<div class="lbl" style="margin-top:14px"><b>' + esc(t.resultsLabel) + '</b>' +
    '<span class="chip" style="pointer-events:none">' + esc(num(hits.length)) + '</span></div>' + gridHtml(hits, true);
}
var sqT = null;
function goSearch(q, src) {
  q = String(q == null ? '' : q).trim();
  state.sq = q;
  var p = '#/' + state.lang + '/search' + searchQuery(q);
  if (parseRoute().view === 'search') {
    try { history.replaceState(null, '', p); } catch (e) { location.hash = p; }
    var d = $('q-desk'), m = $('q-page');
    if (d && src !== 'desk') d.value = q;
    if (m && src !== 'page') m.value = q;
    renderSearchBody();
  } else {
    location.hash = p;
  }
}
function onSearchInput(v, src) {
  clearTimeout(sqT);
  sqT = setTimeout(function () { goSearch(v, src); }, 220);
}

/* ---------- toast ---------- */
var toastTimer = null;
function toast(msg) {
  var el = $('toast');
  el.textContent = msg;
  el.setAttribute('data-show', '1');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () { el.removeAttribute('data-show'); }, 2200);
}

/* ---------- Firestore ---------- */
function fieldVal(f) {
  if (!f) return null;
  if ('stringValue' in f) return f.stringValue;
  if ('integerValue' in f) return parseInt(f.integerValue, 10);
  if ('doubleValue' in f) return f.doubleValue;
  if ('booleanValue' in f) return f.booleanValue;
  if ('timestampValue' in f) return f.timestampValue;
  if ('arrayValue' in f) return ((f.arrayValue && f.arrayValue.values) || []).map(fieldVal);
  if ('mapValue' in f) {
    var out = {}, m = (f.mapValue && f.mapValue.fields) || {};
    for (var k in m) out[k] = fieldVal(m[k]);
    return out;
  }
  return null;
}
function mapDoc(doc) {
  var f = doc.fields || {}, o = {};
  for (var k in f) o[k] = fieldVal(f[k]);
  var g = o.genres;
  if (typeof g === 'string') g = [g];
  g = (g || []).reduce(function (acc, x) {
    return acc.concat(String(x == null ? '' : x).split(/[,،/]/));
  }, []).map(normGenre).filter(Boolean);
  return {
    id: (doc.name || '').split('/').pop(),
    ar: o.nameAr || '',
    en: o.nameEn || '',
    dAr: o.desc || o.descAr || o.description || '',
    dEn: o.descEn || o.descriptionEn || '',
    cover: o.coverUrl || '',                                   /* portrait cover */
    wide: o.coverWideUrl || o.bannerUrl || o.coverWide || o.banner || '',   /* wide banner */
    ch: o.chaptersCount || 0,
    rating: typeof o.rating === 'number' ? Math.round(o.rating * 10) / 10 : (o.rating ? Number(o.rating) : null),
    status: o.status || '',
    year: o.year || '',
    type: o.type || 'manga',
    author: o.author || '',
    authorUid: o.authorUid || '',
    genres: g,
    updated: o.updatedAt || '',
    latestNum: Number(o.latestNum) || 0,
    latestName: o.latestName || '',
    latestAt: o.latestAt || '',
    slug: o.slug || '',
    feat: o.featured === true
  };
}
/* the readable part of a title address: Arabic letters kept, spaces become dashes.
   One function so switching to latin later is a single change. */
function slugifyTitle(x) {
  var v = String(x || '');
  try { v = v.normalize('NFKC'); } catch (e) {}
  return v
    .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
    .replace(/[\u0623\u0625\u0622]/g, '\u0627')
    .replace(/\u0649/g, '\u064A')
    .replace(/\u0629/g, '\u0647')
    .replace(/\u0624/g, '\u0648')
    .replace(/\u0626/g, '\u064A')
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}
function titleSlug(t) {
  if (!t) return '';
  return t.slug || slugifyTitle(name(t) || t.ar || t.en || '') || '';
}
function titleKeyOf(x) {
  var t = (x && typeof x === 'object') ? x : (byId(x) || TCACHE[x] || null);
  return (t && (titleSlug(t) || t.id)) || String(x || '');
}
function titleHref(x) { return L('/title/' + encodeURI(titleKeyOf(x))); }
/* an address segment may be the old id or the slug; both land on the title */
function resolveTitleKey(k) {
  var key = String(k || '');
  if (byId(key) || TCACHE[key]) return Promise.resolve(key);
  return fsGet(fsDocs('slugs/' + encodeURIComponent(key)) + '?key=' + encodeURIComponent(FIREBASE.apiKey))
    .then(function (j) {
      var id = j && j.fields && j.fields.titleId ? fieldVal(j.fields.titleId) : '';
      if (id) return id;
      return slugFallback(key);
    }, function () { return slugFallback(key); });
}
/* a title saved before slugs existed has no mapping document yet; its
   address is worked out from the catalogue without writing anything */
function allTitles() {
  var out = [], seen = {};
  function add(t) { if (t && t.id && !seen[t.id]) { seen[t.id] = 1; out.push(t); } }
  (state.titles || []).forEach(add);
  (state.list || []).forEach(function (x) { add(typeof x === 'string' ? (byId(x) || TCACHE[x]) : x); });
  for (var k in TCACHE) add(TCACHE[k]);
  return out;
}
function slugFallback(key) {
  var want = String(key || '').toLowerCase(), hit = '';
  allTitles().forEach(function (t) {
    if (hit) return;
    if (String(titleSlug(t) || '').toLowerCase() === want) hit = t.id;
  });
  return Promise.resolve(hit || key);
}
/* one document per slug, additive: nothing is moved or deleted */
function claimSlug(base, titleId) {
  var clean = String(base || '').slice(0, 80) || ('title-' + String(titleId || '').slice(0, 6));
  var tries = 0;
  function attempt(name) {
    return fsCreateId('slugs', name, {
      titleId: fstr(String(titleId || '')), slug: fstr(name), at: fstr(new Date().toISOString())
    }).then(function () { return name; }, function (e) {
      var m = String((e && e.message) || e);
      if (!/409|ALREADY_EXISTS|already exists/i.test(m)) throw e;
      /* the same title keeping its own slug is not a collision */
      return fsGet(fsDocs('slugs/' + encodeURIComponent(name)) + '?key=' + encodeURIComponent(FIREBASE.apiKey))
        .then(function (j) {
          var owner = j && j.fields && j.fields.titleId ? fieldVal(j.fields.titleId) : '';
          if (owner && String(owner) === String(titleId)) return name;
          if (tries >= 24) throw new Error('slug');
          tries++;
          return attempt(clean + '-' + (tries + 1));
        }, function () {
          if (tries >= 24) throw new Error('slug');
          tries++;
          return attempt(clean + '-' + (tries + 1));
        });
    });
  }
  return attempt(clean);
}
/* keep the address bar on the slug once the title is known */
function moveToSlug(t) {
  if (!t || !t.slug) return;
  var r = parseRoute();
  if (r.view !== 'title' && r.view !== 'read') return;
  var cur = decodeURIComponent(String(r.id || ''));
  if (cur === t.slug) return;
  var base = '#/' + (r.lang || state.lang) + '/title/' + encodeURI(t.slug) +
    (r.view === 'read' ? '/' + encodeURI(String(r.ch || '')) : '');
  if (location.hash !== base) { try { history.replaceState(null, '', base); } catch (e) {} }
}
function pickHero(list) {
  for (var i = 0; i < list.length; i++) if (list[i].feat) return list[i].id;
  return list.length ? list[0].id : null;
}
function loadLive() {
  var url = FS_TITLES + '?pageSize=100&key=' + encodeURIComponent(FIREBASE.apiKey);
  var ctl = ('AbortController' in window) ? new AbortController() : null;
  var timer = setTimeout(function () { if (ctl) ctl.abort(); }, 6000);
  return fetch(url, ctl ? { signal: ctl.signal } : {})
    .then(function (r) { clearTimeout(timer); if (!r.ok) throw new Error('http ' + r.status); return r.json(); })
    .then(function (j) {
      return (j.documents || []).map(mapDoc).filter(function (t) { return t.ar || t.en; })
        .sort(function (a, b) { return String(b.updated).localeCompare(String(a.updated)); });
    });
}
function load() {
  state.failed = false;
  var done = false, watch = null;
  /* whatever happens, the page stops being skeletons: a read that never settles
     turns into the offline card instead of a permanent loading state */
  var finish = function (list, failed) {
    if (done) return;
    done = true;
    if (watch) clearTimeout(watch);
    state.titles = list || [];
    state.heroId = list ? pickHero(list) : null;
    state.failed = !!failed;
    state.loaded = true;
    loadDone();
    try { pruneStale(); } catch (e) {}
    try { render(); } catch (e) {
      if (!BOOTERR) BOOTERR = { at: 'render', msg: String((e && e.message) || e) };
      showBootError();
    }
  };
  watch = setTimeout(function () { finish(null, true); }, 12000);
  loadLive().then(function (list) { finish(list, false); }, function () { finish(null, true); });
}

/* ---------- events ---------- */
function bind() {
  $('theme-btn').addEventListener('click', function () {
    state.theme = state.theme === 'dark' ? 'light' : 'dark';
    applyTheme();
    /* the settings page shows the same choice, so keep it in step */
    if (document.body.getAttribute('data-view') === 'settings') viewSettings();
  });
  /* the header keeps the theme toggle; language lives on the settings page */
  bindSettings();
  bindProfile();
  var sbtn = $('search-btn');
  if (sbtn) sbtn.addEventListener('click', function () { location.hash = '#/' + state.lang + '/search'; });
  $('user-btn').addEventListener('click', function () { go(L('/account')); });
  document.addEventListener('click', function (e) {
    var el = e.target.closest ? e.target.closest('#auth-go,#auth-google,#auth-reset,#auth-out,[data-auth-tab]') : null;
    if (!el) return;
    e.preventDefault();
    if (el.id === 'auth-go') { submitAuth(); return; }
    if (el.id === 'auth-google') { doGoogle(); return; }
    if (el.id === 'auth-reset') { submitReset(); return; }
    if (el.id === 'auth-out') {
      var out = function () {
        doSignOut(); AUTH.msg = ''; updateAuthUI(); render(); route(); toast(T().signOut);
      };
      if (ADX.dirty) {
        confirmBox({ title: T().unsavedQ, body: T().unsavedLine, ok: T().yesSignOut, danger: true, done: out });
        return;
      }
      out();
      return;
    }
    if (el.hasAttribute('data-auth-tab')) {
      AUTH.mode = el.getAttribute('data-auth-tab'); AUTH.msg = ''; AUTH.ok = false; viewAccount();
      var f = $('f-email'); if (f) f.focus();
    }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter') return;
    var id = e.target && e.target.id;
    if (id === 'f-email' || id === 'f-pass' || id === 'f-name') { e.preventDefault(); submitAuth(); }
  });
  document.addEventListener('click', function (e) {
    var bell = e.target && e.target.closest ? e.target.closest('#bell-btn') : null;
    if (bell) { e.preventDefault(); location.hash = '#/' + state.lang + '/notifications'; return; }
    var ban = e.target && e.target.closest ? e.target.closest('[data-ban]') : null;
    if (ban) {
      e.preventDefault();
      var bid = ban.getAttribute('data-ban'), on = true;
      for (var i = 0; i < ADU.list.length; i++) if (ADU.list[i].id === bid) on = !ADU.list[i].banned;
      setBanned(bid, on);
      return;
    }
    var purge = e.target && e.target.closest ? e.target.closest('[data-purge]') : null;
    if (purge) { e.preventDefault(); confirmPurge(purge.getAttribute('data-purge')); return; }
    var rq = e.target && e.target.closest ? e.target.closest('[data-creply]') : null;
    if (rq) {
      e.preventDefault();
      var rid = rq.getAttribute('data-creply'), rc = null;
      for (var qi = 0; qi < CMT.list.length; qi++) if (CMT.list[qi].id === rid) rc = CMT.list[qi];
      if (rc) {
        /* one level only: a reply to a reply stays in the same thread, and the
           notice still goes to the person being answered */
        var rootId = rc.replyTo || rc.id;
        CMT.reply = { onId: rc.id, rootId: rootId, uid: rc.uid || '', name: rc.name || '', isReply: !!rc.replyTo };
        if (rootId !== rc.id) CMT.open[rootId] = true;
        renderComments();
        var rbox = document.getElementById('cr-text');
        if (rbox) { try { rbox.focus({ preventScroll: true }); } catch (err) { rbox.focus(); } }
      }
      return;
    }
    var th = e.target && e.target.closest ? e.target.closest('[data-cthread]') : null;
    if (th) {
      e.preventDefault();
      var tid = th.getAttribute('data-cthread');
      var btnTop = th.getBoundingClientRect().top + window.pageYOffset;
      CMT.open[tid] = !CMT.open[tid];
      renderComments();
      var again = document.querySelector('[data-cthread="' + tid + '"]');
      if (again) {
        var afterTop = again.getBoundingClientRect().top + window.pageYOffset;
        if (Math.abs(afterTop - btnTop) > 1) window.scrollBy(0, afterTop - btnTop);
      }
      return;
    }
    var rqs = e.target && e.target.closest ? e.target.closest('[data-crq-send]') : null;
    if (rqs) { e.preventDefault(); postReply(); return; }
    var rqc = e.target && e.target.closest ? e.target.closest('[data-crq-cancel]') : null;
    if (rqc) { e.preventDefault(); CMT.reply = null; renderComments(); return; }
    var ced = e.target && e.target.closest ? e.target.closest('[data-cedit]') : null;
    if (ced) { e.preventDefault(); CMT.editing = ced.getAttribute('data-cedit'); renderComments(); return; }
    var ces = e.target && e.target.closest ? e.target.closest('[data-cesave]') : null;
    if (ces) { e.preventDefault(); saveCommentEdit(ces.getAttribute('data-cesave')); return; }
    var cec = e.target && e.target.closest ? e.target.closest('[data-cecancel]') : null;
    if (cec) { e.preventDefault(); CMT.editing = ''; renderComments(); return; }
    var crp = e.target && e.target.closest ? e.target.closest('[data-crep]') : null;
    if (crp) { e.preventDefault(); openCommentReport(crp.getAttribute('data-crep')); return; }
    var rres = e.target && e.target.closest ? e.target.closest('[data-repres]') : null;
    if (rres) { e.preventDefault(); resolveReport(rres.getAttribute('data-repres')); return; }
    var rdel = e.target && e.target.closest ? e.target.closest('[data-repdel]') : null;
    if (rdel) { e.preventDefault(); deleteReport(rdel.getAttribute('data-repdel')); return; }
    var ro = e.target && e.target.closest ? e.target.closest('[data-urole]') : null;
    if (ro) {
      e.preventDefault();
      var pair = String(ro.getAttribute('data-urole') || '').split(':');
      setRole(pair[0], pair[1]);
      return;
    }
    var open = e.target && e.target.closest ? e.target.closest('[data-urole-open]') : null;
    if (open) {
      e.preventDefault();
      var id = open.getAttribute('data-urole-open');
      ADU.open = ADU.open === id ? '' : id;
      renderAdminUsers();
      return;
    }
    var au = e.target && e.target.closest ? e.target.closest('[data-aus]') : null;
    if (au) {
      e.preventDefault();
      ADU.sort = au.getAttribute('data-aus') || 'joined';
      viewAdminUsers();
      return;
    }
    var el = e.target;
    while (el && el !== document && !(el.getAttribute && el.getAttribute('data-follow'))) el = el.parentNode;
    if (!el || el === document || !el.getAttribute) return;
    var uid = el.getAttribute('data-follow');
    if (!uid) return;
    e.preventDefault();
    followUser(uid, !FOLLOWING[uid]);
  });
  document.addEventListener('input', function (e) {
    if (e.target && e.target.id === 'au-q') { ADU.q = e.target.value; renderAdminUsers(); return; }
    if (e.target && e.target.id === 'cr-text') {
      var cn = document.getElementById('cr-count');
      if (cn) cn.textContent = e.target.value.length + ' / 500';
      return;
    }
    if (!e.target || e.target.id !== 'cmt-text') return;
    CMT.draft = e.target.value;
    var n = document.getElementById('cmt-count');
    if (n) n.textContent = e.target.value.length + ' / 500';
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && e.target && e.target.id === 'cmt-text') { e.preventDefault(); postComment(); }
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && e.target && e.target.id === 'cr-text') { e.preventDefault(); postReply(); }
    if (e.key !== 'Escape') return;
    if ($('chsheet').getAttribute('data-open') === '1') closeChSheet();
  });
  window.addEventListener('hashchange', route);
  window.addEventListener('scroll', rdScroll, { passive: true });
  window.addEventListener('resize', rdScroll);
  $('rd-pages').addEventListener('click', function (e) {
    if (!RD) return;
    /* one page at a time: the outer thirds turn the page the way the reader
       reads, and the middle keeps the bar toggle it has always had */
    if (RDS.mode === 'page' && e.target && e.target.tagName === 'IMG') {
      var w = document.documentElement.clientWidth, x = e.clientX;
      var third = w / 3;
      if (x < third) { rdTurn(RDS.dir === 'rtl' ? 1 : -1); return; }
      if (x > w - third) { rdTurn(RDS.dir === 'rtl' ? -1 : 1); return; }
    }
    setChrome(!RD.chrome);
  });
  $('rd-pages').addEventListener('scroll', rdScroll, { passive: true });
  $('rd-pages').addEventListener('load', function (e) {
    var img = e.target;
    if (img && img.tagName === 'IMG' && img.dataset.failed) {   /* a retry that worked */
      img.dataset.failed = '';
      var card = img.nextElementSibling;
      if (card && card.className === 'rdfail') card.parentNode.removeChild(card);
    }
    rdScroll();
  }, true);
  /* added (build 30): a page that did not load says so in the site's own frame and
     offers one more try, instead of leaving the browser's broken-image icon */
  $('rd-pages').addEventListener('error', function (e) {
    var img = e.target;
    if (!img || img.tagName !== 'IMG' || img.dataset.failed) return;
    img.dataset.failed = '1';
    img.style.display = 'none';
    var card = document.createElement('div');
    card.className = 'rdfail';
    card.innerHTML = '<b>' + esc(T().rdFailT) + '</b><p>' + esc(T().rdFailL) + '</p>' +
      '<button class="btn solid sm" type="button">' + esc(T().rdRetry) + '</button>';
    card.querySelector('button').addEventListener('click', function () {
      if (!img.dataset.src) img.dataset.src = img.getAttribute('src') || '';
      img.dataset.failed = '';
      img.style.display = '';
      card.parentNode.removeChild(card);
      var base = String(img.dataset.src || '').split('#')[0];
      img.src = base + (base.indexOf('?') > -1 ? '&' : '?') + 'r=' + Date.now();
    });
    img.parentNode.insertBefore(card, img.nextSibling);
    rdScroll();
  }, true);
  /* added (build 30): swipe to the next chapter from the last page, and back from
     the first, so the end card is not the only way on */
  (function () {
    var sy = 0, sx = 0, st = 0;
    var box = $('rd-pages');
    box.addEventListener('touchstart', function (e) {
      if (!e.touches || !e.touches.length) return;
      sy = e.touches[0].clientY; sx = e.touches[0].clientX; st = Date.now();
    }, { passive: true });
    box.addEventListener('touchend', function (e) {
      if (!RD || !e.changedTouches || !e.changedTouches.length) return;
      if (Date.now() - st > 700) return;
      var dy = sy - e.changedTouches[0].clientY, dx = sx - e.changedTouches[0].clientX;
      var atBottom = (window.pageYOffset + window.innerHeight) >= (document.documentElement.scrollHeight - 12);
      var atTop = (window.pageYOffset || 0) <= 12;
      var i = RD.chs ? RD.chs.indexOf(RD.ch) : -1;
      var next = i > -1 && i < RD.chs.length - 1 ? RD.chs[i + 1] : null;
      var prev = i > 0 ? RD.chs[i - 1] : null;
      var goNext = function () {
        toast(T().nextCh);
        go(L('/read/' + encodeURIComponent(RD.id) + '/' + encodeURIComponent(next.num)));
      };
      var goPrev = function () {
        toast(T().prevCh);
        go(L('/read/' + encodeURIComponent(RD.id) + '/' + encodeURIComponent(prev.num)));
      };
      if (atBottom && next && dy > 70 && Math.abs(dy) > Math.abs(dx)) { goNext(); return; }
      if (atBottom && next && dx > 90 && Math.abs(dx) > Math.abs(dy)) { goNext(); return; }
      if (atTop && prev && dy < -70 && Math.abs(dy) > Math.abs(dx)) { goPrev(); }
    }, { passive: true });
  })();
  $('rd-chbtn').addEventListener('click', openChSheet);
  $('rd-set').addEventListener('click', openRdSheet);
  $('rdsheet-close').addEventListener('click', closeRdSheet);
  $('rdsheet').addEventListener('click', function (e) { if (e.target === $('rdsheet')) closeRdSheet(); });
  $('rdsheet-body').addEventListener('click', function (e) {
    var el = e.target.closest ? e.target.closest('[data-rdm],[data-rdauto],[data-rdspd],[data-bmset],[data-bmgo],[data-bmclear]') : null;
    if (!el) return;
    e.preventDefault();
    if (el.hasAttribute('data-rdm')) { setRdMode(el.getAttribute('data-rdm')); return; }
    if (el.hasAttribute('data-rdauto')) { if (el.getAttribute('data-rdauto') === 'on') autoStart(); else autoStop(); return; }
    if (el.hasAttribute('data-rdspd')) { autoSpeed(parseInt(el.getAttribute('data-rdspd'), 10) || 0); return; }
    if (el.hasAttribute('data-bmset')) { bmSet(); return; }
    if (el.hasAttribute('data-bmgo')) { bmGo(); return; }
    if (el.hasAttribute('data-bmclear')) { bmClear(); return; }
  });
  /* any touch, wheel or key stops the auto-scroll where it is */
  ['touchstart', 'pointerdown', 'wheel'].forEach(function (ev) {
    document.addEventListener(ev, function () { if (AUTO.on) autoStop(); }, { passive: true });
  });
  $('rd-copy').addEventListener('click', function () {
    if (RD && RD.ch) copyLink('/read/' + encodeURIComponent(RD.id) + '/' + encodeURIComponent(RD.ch.num));
  });
  bindDd();
  bindPtr();
  bindAdmin();
  bindNative();
  bindModal();
  bindStepper();
  $('chsheet-close').addEventListener('click', closeChSheet);
  $('chsheet').addEventListener('click', function (e) { if (e.target === $('chsheet')) closeChSheet(); });

  /* one search path for the header box and the search page */
  $('q-desk').addEventListener('input', function (e) { onSearchInput(e.target.value, 'desk'); });
  $('q-desk').addEventListener('keydown', function (e) {
    if (e.key === 'Enter') { clearTimeout(sqT); goSearch(e.target.value, 'desk'); }
  });
  document.addEventListener('input', function (e) {
    if (e.target && e.target.id === 'q-page') onSearchInput(e.target.value, 'page');
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && e.target && e.target.id === 'q-page') { clearTimeout(sqT); goSearch(e.target.value, 'page'); }
  });
  document.addEventListener('change', function (e) {
    var id = e.target && e.target.id;
    if (id === 'ex-status') setExplore('status', e.target.value);
    else if (id === 'ex-sort') setExplore('sort', e.target.value || 'update');
  });
  document.addEventListener('click', function (e) {
    var el = e.target.closest ? e.target.closest('#q-clear,#q-clear2,#ex-clear,#ex-clear2') : null;
    if (!el) return;
    e.preventDefault();
    if (el.id === 'ex-clear' || el.id === 'ex-clear2') { clearFilters(); return; }
    goSearch('', 'clear');
    var m = $('q-page'); if (m) { m.value = ''; m.focus(); }
  });

  document.addEventListener('click', function (e) {
    var el = e.target.closest ? e.target.closest('[data-act],[data-genre],[data-fgenre],[data-gmore],[data-stub],[data-clear],[data-retry],[data-search],[data-clike],[data-cdel],#cmt-send') : null;
    if (!el) return;
    if (el.hasAttribute('data-retry')) { e.preventDefault(); load(); return; }
    if (el.hasAttribute('data-clear')) {
      state.genre = null; renderNav(); renderGenres(); renderLibrary();
      canon({ view: 'home', genre: null, lang: state.lang }); return;
    }
    if (el.hasAttribute('data-genre')) {
      var g = el.getAttribute('data-genre');
      state.genre = state.genre === g ? null : g;
      renderNav(); renderGenres(); renderLibrary();
      canon({ view: 'home', genre: state.genre, lang: state.lang });
      var lib = document.getElementById('library');
      if (state.genre && lib && !lib.hasAttribute('hidden')) lib.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    if (el.hasAttribute('data-search')) { e.preventDefault(); location.hash = '#/' + state.lang + '/search'; return; }
    if (el.id === 'cmt-send') { e.preventDefault(); postComment(); return; }
    if (el.hasAttribute('data-clike')) { e.preventDefault(); toggleCommentLike(el.getAttribute('data-clike')); return; }
    if (el.hasAttribute('data-cdel')) { e.preventDefault(); deleteComment(el.getAttribute('data-cdel')); return; }
    if (el.hasAttribute('data-gmore')) {
      e.preventDefault();
      state.ex.more = !state.ex.more;
      var strip = $('ex-genres'), panel = $('ex-gpanel');
      if (strip) strip.innerHTML = exStripHtml();
      if (panel) { panel.hidden = !state.ex.more; panel.innerHTML = state.ex.more ? exPanelHtml() : ''; }
      return;
    }
    if (el.hasAttribute('data-fgenre')) {
      e.preventDefault();
      var fg = el.getAttribute('data-fgenre');
      setExplore('genre', fg === state.ex.genre ? '' : fg);
      return;
    }
    if (el.hasAttribute('data-stub')) {
      e.preventDefault();
      toast(el.getAttribute('data-stub') === 'lists' ? T().toastLists : T().toastAccount);
      return;
    }
    var act = el.getAttribute('data-act');
    if (act === 'like') { e.preventDefault(); toggleTitleLike(el.getAttribute('data-id')); return; }
    if (act === 'report') { e.preventDefault(); openReport(el.getAttribute('data-id')); return; }
    if (act === 'list') {
      e.preventDefault();
      var id = el.getAttribute('data-id'), at = state.list.indexOf(id);
      if (at > -1) { state.list.splice(at, 1); toast(T().toastRemoved); }
      else { state.list.push(id); toast(T().toastAdded); }
      try { localStorage.setItem('kader.list', JSON.stringify(state.list)); } catch (err) {}
      if (ME.uid) {
        DOC = DOC || {}; DOC.lists = state.list.slice();
        syncDoc();
      }
      renderHero();
      renderActive();
      return;
    }
    if (act === 'read') { e.preventDefault(); openReader(el.getAttribute('data-id')); return; }
    if (act === 'copy') {
      e.preventDefault();
      var du = el.getAttribute('data-url');
      copyLink(du || el.getAttribute('data-path'), !!du);
      return;
    }
  });
}

/* ============================================================
   stage 1: title page + reader, hash routed
   #/                 home
   #/title/<id>       title page  (id = the Firestore document id)
   #/read/<id>/<n>    reader      (n = the chapter number)
   #/genre/<key>      home, filtered by one genre
   ============================================================ */
var TCACHE = {}, CCACHE = {}, RD = null;

function storedLang() {
  try { return localStorage.getItem('kader.lang') === 'en' ? 'en' : 'ar'; } catch (e) { return 'ar'; }
}
/* every URL is #/<lang>/... so a copied link carries the language it was read in */
function L(p) { return BASE + '#/' + state.lang + (p || ''); }
function TP(id) { return titlePath(state.lang, id); }
/* a real path: <base><lang>/title/<id>/ (what the generated pages live at) */
function pathRoute() {
  var p = String(location.pathname || '');
  if (BASE && p.indexOf(BASE.replace(/^https?:\/\/[^\/]+/, '')) === 0) {
    p = p.slice(BASE.replace(/^https?:\/\/[^\/]+/, '').length);
  }
  p = p.replace(/index\.html$/, '').replace(/^\/+|\/+$/g, '');
  var m = p.match(/^(ar|en)\/title\/([^\/]+)$/);
  if (m) return { view: 'title', lang: m[1], id: decodeURIComponent(m[2]), real: true };
  return null;
}
function titlePath(lang, id) { return BASE + lang + '/title/' + encodeURIComponent(id) + '/'; }
function qsParse(str) {
  var out = {}, parts = String(str || '').split('&'), i, kv;
  for (i = 0; i < parts.length; i++) {
    if (!parts[i]) continue;
    kv = parts[i].split('=');
    try { out[decodeURIComponent(kv[0])] = decodeURIComponent((kv[1] || '').replace(/\+/g, ' ')); } catch (e) {}
  }
  return out;
}
/* only the values that differ from the default go into the address */
function exQuery(ex) {
  var out = [];
  if (ex.genre) out.push('genre=' + encodeURIComponent(ex.genre));
  if (ex.status) out.push('status=' + encodeURIComponent(ex.status));
  if (ex.sort && ex.sort !== 'update') out.push('sort=' + encodeURIComponent(ex.sort));
  return out.length ? '?' + out.join('&') : '';
}
function searchQuery(q) { return q ? '?q=' + encodeURIComponent(q) : ''; }
function parseRoute() {
  var h = String(location.hash || '').replace(/^#/, '');
  var lang = null, m, qs = '', qi = h.indexOf('?');
  if (qi > -1) { qs = h.slice(qi + 1); h = h.slice(0, qi); }
  var Q = qsParse(qs);
  if ((m = h.match(/^\/(ar|en)(?=\/|$)/))) { lang = m[1]; h = h.slice(m[0].length); }
  if (!h) h = '/';
  if (h === '/' || h === 'top') return { view: 'home', lang: lang };
  if ((m = h.match(/^\/title\/([^\/]+)\/?$/))) return { view: 'title', id: decodeURIComponent(m[1]), lang: lang };
  if ((m = h.match(/^\/read\/([^\/]+)\/([^\/]+)\/?$/))) return { view: 'read', id: decodeURIComponent(m[1]), ch: decodeURIComponent(m[2]), lang: lang };
  if ((m = h.match(/^\/title\/([^\/]+)\/([^\/]+)\/?$/))) return { view: 'read', id: decodeURIComponent(m[1]), ch: decodeURIComponent(m[2]), lang: lang };
  if ((m = h.match(/^\/genre\/([^\/]+)\/?$/))) return { view: 'home', genre: decodeURIComponent(m[1]), lang: lang };
  if ((m = h.match(/^\/lists\/?$/))) return { view: 'lists', lang: lang };
  if ((m = h.match(/^\/explore\/?$/))) return { view: 'explore', lang: lang, ex: { genre: Q.genre || '', status: Q.status || '', sort: Q.sort || 'update' } };
  if ((m = h.match(/^\/search\/?$/))) return { view: 'search', lang: lang, sq: Q.q || '' };
  if ((m = h.match(/^\/account\/?$/))) return { view: 'account', lang: lang };
  if ((m = h.match(/^\/u\/([^\/]+)\/?$/))) return { view: 'user', id: decodeURIComponent(m[1]), lang: lang };
  if ((m = h.match(/^\/following\/?$/))) return { view: 'following', lang: lang };
  if ((m = h.match(/^\/notifications\/?$/))) return { view: 'notifications', lang: lang };
  if ((m = h.match(/^\/followers\/?$/))) return { view: 'followers', lang: lang };
  if ((m = h.match(/^\/settings\/?$/))) return { view: 'settings', lang: lang };
  if ((m = h.match(/^\/admin\/title\/([^\/]+)\/chapter\/([^\/]+)\/?$/))) {
    return { view: 'admin', aview: 'chapter', id: decodeURIComponent(m[1]), cid: decodeURIComponent(m[2]), lang: lang };
  }
  if ((m = h.match(/^\/admin\/title\/([^\/]+)\/?$/))) {
    return { view: 'admin', aview: 'title', id: decodeURIComponent(m[1]), lang: lang };
  }
  if ((m = h.match(/^\/admin\/users\/?$/))) return { view: 'admin', aview: 'users', lang: lang };
  if ((m = h.match(/^\/admin\/reports\/?$/))) return { view: 'admin', aview: 'reports', lang: lang };
  if ((m = h.match(/^\/admin\/settings\/?$/))) return { view: 'admin', aview: 'settings', lang: lang };
  if ((m = h.match(/^\/admin\/?$/))) return { view: 'admin', lang: lang };
  if (h === 'library' || h === 'ranked' || h === 'genres') return { view: 'home', anchor: h, lang: lang };
  return { view: 'home', lang: lang };
}
function pathFor(r) {
  var lg = r.lang || state.lang;
  if (r.view === 'title') return '#/' + lg + '/title/' + encodeURI(r.id);
  if (r.view === 'read') return '#/' + lg + '/read/' + encodeURI(r.id) + '/' + encodeURIComponent(r.ch);
  if (r.view === 'lists') return '#/' + lg + '/lists';
  if (r.view === 'account') return '#/' + lg + '/account';
  if (r.view === 'user') return '#/' + lg + '/u/' + encodeURI(r.id);
  if (r.view === 'following') return '#/' + lg + '/following';
  if (r.view === 'notifications') return '#/' + lg + '/notifications';
  if (r.view === 'followers') return '#/' + lg + '/followers';
  if (r.view === 'settings') return '#/' + lg + '/settings';
  if (r.view === 'explore') return '#/' + lg + '/explore' + exQuery(r.ex || state.ex);
  if (r.view === 'search') return '#/' + lg + '/search' + searchQuery(r.sq == null ? state.sq : r.sq);
  if (r.view === 'admin') {
    if (r.aview === 'settings') return '#/' + lg + '/admin/settings';
    if (r.aview === 'users') return '#/' + lg + '/admin/users';
    if (r.aview === 'reports') return '#/' + lg + '/admin/reports';
    if (r.aview === 'chapter') return '#/' + lg + '/admin/title/' + encodeURIComponent(r.id) + '/chapter/' + encodeURIComponent(r.cid);
    if (r.aview === 'title') return '#/' + lg + '/admin/title/' + encodeURIComponent(r.id);
    return '#/' + lg + '/admin';
  }
  if (r.view === 'home' && r.genre) return '#/' + lg + '/genre/' + encodeURIComponent(r.genre);
  return '#/' + lg;
}
/* write the canonical URL (language included) without adding a history entry */
function canon(r) {
  if ((r.view === 'title' || r.view === 'read') && r.id) {
    /* the readable address is the canonical one now; the generated static page
       under /<lang>/title/<id>/ stays where it is and keeps serving share cards */
    var tt = byId(r.id) || TCACHE[r.id] || null;
    var key = (tt && titleSlug(tt)) || r.id;
    var want = '#/' + (r.lang || state.lang) + '/title/' + encodeURI(key) +
      (r.view === 'read' ? '/' + encodeURI(String(r.ch || '')) : '');
    if (location.hash !== want) { try { history.replaceState(null, '', want); } catch (e) {} }
    return;
  }
  var p = pathFor(r);
  if (STATIC_DOC) {
    /* we are standing on a generated title page. Its shell is the same app, so
       the address can move back to the root without reloading the document;
       only if that is refused do we navigate for real. */
    try { history.replaceState(null, '', BASE + p); return; } catch (e) {}
    try { location.replace(BASE + p); } catch (e2) { location.href = BASE + p; }
    return;
  }
  if (String(location.hash) === p) return;
  try { history.replaceState(null, '', p); } catch (e) { location.hash = p; }
}

function fsGet(url, ms) {
  var ctl = ('AbortController' in window) ? new AbortController() : null;
  var timer = setTimeout(function () { if (ctl) ctl.abort(); }, ms || 8000);
  return fetch(url, ctl ? { signal: ctl.signal } : {}).then(function (r) {
    clearTimeout(timer);
    if (!r.ok) throw new Error('http ' + r.status);
    return r.json();
  }, function (e) { clearTimeout(timer); throw e; });
}
function docUrl(id) { return FS_TITLES + '/' + encodeURIComponent(id) + '?key=' + encodeURIComponent(FIREBASE.apiKey); }
function chsUrl(id) { return FS_TITLES + '/' + encodeURIComponent(id) + '/chapters?pageSize=300&key=' + encodeURIComponent(FIREBASE.apiKey); }

/* added (build 35): the list mapping drops likedBy on purpose - it can carry
   thousands of ids - but the title page still needs the reader's own like. It asks
   for those two fields alone. Without this the like was written correctly and then
   lost on the next load: the page never read it back. */
function getTitleLikes(id) {
  var url = docUrl(id) + '&mask.fieldPaths=likedBy&mask.fieldPaths=likesCount';
  return fsGet(url).then(function (j) {
    var f = (j && j.fields) || {};
    var by = f.likedBy ? fieldVal(f.likedBy) : [];
    var n = f.likesCount ? fieldVal(f.likesCount) : 0;
    return { likedBy: isArr(by) ? by : [], likesCount: Number(n) || 0 };
  }, function () { return null; });
}
function getTitle(id) {
  if (TCACHE[id]) return Promise.resolve(TCACHE[id]);
  var mem = byId(id);
  if (mem) { TCACHE[id] = mem; return Promise.resolve(mem); }
  return fsGet(docUrl(id)).then(function (j) { var t = mapDoc(j); TCACHE[id] = t; return t; });
}
function mapChapter(doc) {
  var f = doc.fields || {}, o = {}, k;
  for (k in f) o[k] = fieldVal(f[k]);
  var id = String(doc.name || '').split('/').pop();
  var raw = o.number !== undefined ? o.number : (o.chapterNumber !== undefined ? o.chapterNumber : (o.index !== undefined ? o.index : null));
  var num = (raw === null || raw === '') ? id : String(raw);
  var v = parseFloat(num); if (isNaN(v)) v = 0;
  var pages = o.pages || o.images || o.pageUrls || o.urls || [];
  if (typeof pages === 'string') pages = [pages];
  pages = pages.map(function (p) { return typeof p === 'string' ? p : ((p && (p.url || p.src)) || ''); }).filter(Boolean);
  return {
    id: id, num: num, v: v,
    name: o.nameAr || o.name || o.title || '',
    nameEn: o.nameEn || '',
    pages: pages,
    at: o.publishedAt || o.createdAt || ''
  };
}
function getChapters(id) {
  if (CCACHE[id]) return Promise.resolve(CCACHE[id]);
  return fsGet(chsUrl(id)).then(function (j) {
    var list = (j.documents || []).map(mapChapter).sort(function (a, b) {
      return a.v === b.v ? String(a.id).localeCompare(String(b.id)) : a.v - b.v;
    });
    CCACHE[id] = list;
    return list;
  });
}
function findChapter(list, key) {
  var k = String(key);
  for (var i = 0; i < list.length; i++) if (list[i].num === k || list[i].id === k) return list[i];
  return null;
}

/* ---------- reading state (no accounts yet: it lives in this browser) ---------- */
function readState() { return lsJSON('kader.read', {}, isObj); }
function isRead(id, num) { var m = readState(); return !!(m[id] && m[id][num]); }
function setRead(id, num, page) {
  var m = readState();
  m[id] = m[id] || {};
  if (!m[id][num] || page > m[id][num]) m[id][num] = page || 1;
  try { localStorage.setItem('kader.read', JSON.stringify(m)); } catch (e) {}
}
function lastFor(id) {
  var l = lastRead();
  return l && l.id === id ? l : null;
}
function chName(c) {
  return state.lang === 'ar' ? (c.name || c.nameEn || '') : (c.nameEn || c.name || '');
}
function chLabel(c) { return T().chWord + ' ' + c.num; }
function fmtDate(v) {
  if (!v) return '';
  var m = String(v).match(/^(\d{4})-(\d{2})-(\d{2})/);
  return m ? m[1] + '-' + m[2] + '-' + m[3] : '';
}
function absLink(path) { return String(location.href).split('#')[0] + '#' + path; }
function copyText(txt) {
  if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(txt);
  return new Promise(function (res, rej) {
    try {
      var ta = document.createElement('textarea');
      ta.value = txt; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.top = '-1000px'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      var ok = document.execCommand('copy');
      document.body.removeChild(ta);
      ok ? res() : rej(new Error('copy'));
    } catch (e) { rej(e); }
  });
}
function copyLink(path, absolute) {
  var p = String(path || ''), url;
  if (/^(https?|file):/.test(p) || absolute) url = p;
  else {
    p = p.replace(/^#/, '');
    if (p.charAt(0) !== '/') p = '/' + p;
    url = location.href.split('#')[0] + '#' + p;
  }
  copyText(url).then(function () { toast(T().copied); }, function () { toast(T().copyFail); });
}


/* ============================================================
   accounts + lists (stage 2): Firebase Auth over REST, no SDK
   ============================================================ */
var IDP = 'https://identitytoolkit.googleapis.com/v1/accounts:';
var TOKURL = 'https://securetoken.googleapis.com/v1/token?key=';
var SESS = 'kader.session';
var DOC_EXISTS = false;
var ME = { uid: '', email: '', name: '', idToken: '', refresh: '', exp: 0 };
var DOC = null;
var AUTH = { mode: 'in', busy: false, msg: '', ok: false, gBusy: false, code: '' };

function idp(path, body) {
  return fetch(IDP + path + '?key=' + encodeURIComponent(FIREBASE.apiKey), {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body)
  }).then(function (r) {
    return r.json().then(function (j) {
      if (!r.ok) throw new Error((j && j.error && j.error.message) || ('HTTP ' + r.status));
      return j;
    });
  });
}
/* ---------- Google sign-in ----------
   The Firebase JS SDK is fetched only when the Google button is tapped, so a
   visitor who signs in with a password downloads nothing extra. Email and
   password keep using the REST calls above; this only replaces the popup. */
var FB_SDK = null, FB_VER = '11.6.0';
function loadFb() {
  if (FB_SDK) return FB_SDK;
  var base = 'https://www.gstatic.com/firebasejs/' + FB_VER + '/';
  FB_SDK = Promise.all([import(base + 'firebase-app.js'), import(base + 'firebase-auth.js')])
    .then(function (m) {
      var app = m[0].initializeApp({
        apiKey: FIREBASE.apiKey,
        authDomain: FIREBASE.authDomain,
        projectId: FIREBASE.projectId
      });
      return { auth: m[1].getAuth(app), m: m[1] };
    });
  return FB_SDK;
}
function gErr(code) {
  var t = T();
  if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') return t.errGClosed;
  if (code === 'auth/popup-blocked') return t.errGBlocked;
  if (code === 'auth/operation-not-allowed' || code === 'auth/admin-restricted-operation') return t.errGNotEnabled;
  if (code === 'auth/unauthorized-domain') return t.errGDomain;
  if (code === 'auth/network-request-failed') return t.errGNetwork;
  if (code === 'auth/account-exists-with-different-credential') return t.errGExists;
  return '';
}
function doGoogle() {
  if (AUTH.busy) return;
  var t = T();
  AUTH.busy = true; AUTH.gBusy = true; AUTH.msg = t.gWorking; AUTH.ok = true; AUTH.code = ''; viewAccount();
  loadFb().then(function (f) {
    var prov = new f.m.GoogleAuthProvider();
    prov.setCustomParameters({ prompt: 'select_account' });
    return f.m.signInWithPopup(f.auth, prov);
  }).then(function (res) {
    var u = res.user;
    return u.getIdToken().then(function (tk) {
      return onAuth({
        localId: u.uid, email: u.email || '', idToken: tk,
        refreshToken: u.refreshToken || '', expiresIn: '3600',
        displayName: u.displayName || '', photoURL: u.photoURL || ''
      });
    });
  }).then(function () {
    AUTH.busy = false; AUTH.gBusy = false; AUTH.msg = ''; AUTH.ok = false; AUTH.code = '';
    setProvider('google');
    updateAuthUI(); render(); route();
  }).catch(function (e) {
    AUTH.busy = false; AUTH.gBusy = false; AUTH.ok = false;
    var code = (e && e.code) || '';
    AUTH.msg = gErr(code) || (code ? t.errGOther : t.errGNetwork);
    AUTH.code = code;
    viewAccount();
  });
}
function authErr(code) {
  var t = T(), map = {
    EMAIL_EXISTS: t.errEmailExists, EMAIL_NOT_FOUND: t.errNoUser, INVALID_PASSWORD: t.errBadPass,
    INVALID_LOGIN_CREDENTIALS: t.errBadPass, INVALID_EMAIL: t.errBadEmail, WEAK_PASSWORD: t.errWeak,
    MISSING_PASSWORD: t.errWeak, TOO_MANY_ATTEMPTS_TRY_LATER: t.errMany, USER_DISABLED: t.errDisabled
  };
  return map[code] || t.errGeneric;
}
function loadSession() {
  var s = lsJSON(SESS, null, isObj);
  if (!s || typeof s.refresh !== 'string' || !s.refresh) return;
  ME.uid = typeof s.uid === 'string' ? s.uid : '';
  ME.email = typeof s.email === 'string' ? s.email : '';
  ME.name = typeof s.name === 'string' ? s.name : '';
  ME.idToken = typeof s.idToken === 'string' ? s.idToken : '';
  ME.refresh = s.refresh;
  ME.exp = typeof s.exp === 'number' ? s.exp : 0;
}
function saveSession() {
  try { localStorage.setItem(SESS, JSON.stringify(ME)); } catch (e) {}
}
function clearSession() {
  try { localStorage.removeItem(SESS); } catch (e) {}
  ME = { uid: '', email: '', name: '', idToken: '', refresh: '', exp: 0 };
  DOC = null;
}
function token() {
  if (!ME.refresh) return Promise.resolve('');
  if (ME.idToken && ME.exp - 60000 > Date.now()) return Promise.resolve(ME.idToken);
  return fetch(TOKURL + encodeURIComponent(FIREBASE.apiKey), {
    method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: 'grant_type=refresh_token&refresh_token=' + encodeURIComponent(ME.refresh)
  }).then(function (r) { return r.json(); }).then(function (j) {
    if (!j.id_token) throw new Error('refresh');
    ME.idToken = j.id_token; ME.refresh = j.refresh_token; ME.uid = j.user_id || ME.uid;
    ME.exp = Date.now() + (parseInt(j.expires_in, 10) || 3600) * 1000;
    saveSession();
    return ME.idToken;
  });
}
/* ---------- writes ----------
   Every write is field-scoped: the live rules allow a member to touch the two
   like keys on a title, and the single `likes` key on a comment, and nothing
   else. Anything wider is refused, so the masks here are exact. */
function fsDocs(path) {
  return 'https://firestore.googleapis.com/v1/projects/' + FIREBASE.projectId +
    '/databases/(default)/documents/' + path;
}
function fstr(v) { return { stringValue: String(v == null ? '' : v) }; }
function fts(iso) { return { timestampValue: String(iso) }; }
function fmap(o) {
  var f = {}, k;
  for (k in (o || {})) f[k] = o[k];
  return { mapValue: { fields: f } };
}
function fnum(v) { return { integerValue: String(Math.max(0, Math.round(Number(v) || 0))) }; }
function farr(a) { return { arrayValue: { values: (a || []).map(function (x) { return { stringValue: String(x) }; }) } }; }
function fsWrite(path, fields, mask) {
  return token().then(function (tk) {
    if (!tk) throw new Error('NO_AUTH');
    var url = fsDocs(path) + '?key=' + encodeURIComponent(FIREBASE.apiKey) +
      (mask ? mask.map(function (k) { return '&updateMask.fieldPaths=' + encodeURIComponent(k); }).join('') : '');
    return fetch(url, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tk },
      body: JSON.stringify({ fields: fields })
    }).then(function (r) {
      if (!r.ok) return fsFail(r);
      return r.json();
    });
  });
}
/* added (build 29): a like is one atomic commit. appendMissingElements or
   removeAllFromArray on likedBy plus increment on likesCount in the same write, so
   two people liking at the same moment both count, and the number can only move by
   the one like that caused it. */
function fsCommit(path, transforms) {
  return token().then(function (tk) {
    if (!tk) throw new Error('NO_AUTH');
    var name = 'projects/' + FIREBASE.projectId + '/databases/(default)/documents/' +
      path.split('/').map(encodeURIComponent).join('/');
    return fetch('https://firestore.googleapis.com/v1/projects/' + FIREBASE.projectId +
      '/databases/(default)/documents:commit?key=' + encodeURIComponent(FIREBASE.apiKey), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tk },
      body: JSON.stringify({ writes: [{ transform: { document: name, fieldTransforms: transforms } }] })
    }).then(function (r) { if (!r.ok) return fsFail(r); return r.json(); });
  });
}
/* added (build 32): several documents in one atomic commit. A follow link and its
   counter have to land together, because the rules ask whether the follower's
   document exists after the write; a counter written on its own is refused. */
function fsDocName(path) {
  return 'projects/' + FIREBASE.projectId + '/databases/(default)/documents/' +
    String(path).split('/').map(encodeURIComponent).join('/');
}
function fsWUpdate(path, fields) {
  return { update: { name: fsDocName(path), fields: fields },
    updateMask: { fieldPaths: Object.keys(fields) } };
}
function fsWDelete(path) { return { delete: fsDocName(path) }; }
function fsWInc(path, field, n) {
  return { transform: { document: fsDocName(path),
    fieldTransforms: [{ fieldPath: field, increment: { integerValue: String(n) } }] } };
}
function fsWArray(path, field, uid, add) {
  var t = { fieldPath: field };
  if (add) t.appendMissingElements = { values: [{ stringValue: uid }] };
  else t.removeAllFromArray = { values: [{ stringValue: uid }] };
  return { transform: { document: fsDocName(path), fieldTransforms: [t] } };
}
function fsCommitAll(writes) {
  return token().then(function (tk) {
    if (!tk) throw new Error('NO_AUTH');
    return fetch('https://firestore.googleapis.com/v1/projects/' + FIREBASE.projectId +
      '/databases/(default)/documents:commit?key=' + encodeURIComponent(FIREBASE.apiKey), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tk },
      body: JSON.stringify({ writes: writes })
    }).then(function (r) { if (!r.ok) return fsFail(r); return r.json(); });
  });
}
function fsLikeTransforms(uid, on) {
  return [
    (on ? { fieldPath: 'likedBy', appendMissingElements: { values: [{ stringValue: uid }] } }
        : { fieldPath: 'likedBy', removeAllFromArray: { values: [{ stringValue: uid }] } }),
    { fieldPath: 'likesCount', increment: { integerValue: on ? '1' : '-1' } }
  ];
}
function fsCreate(path, fields) {
  return token().then(function (tk) {
    if (!tk) throw new Error('NO_AUTH');
    return fetch(fsDocs(path) + '?key=' + encodeURIComponent(FIREBASE.apiKey), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tk },
      body: JSON.stringify({ fields: fields })
    }).then(function (r) {
      if (!r.ok) return fsFail(r);
      return r.json();
    });
  });
}
function fsDelete(path) {
  return token().then(function (tk) {
    if (!tk) throw new Error('NO_AUTH');
    return fetch(fsDocs(path) + '?key=' + encodeURIComponent(FIREBASE.apiKey), {
      method: 'DELETE', headers: { Authorization: 'Bearer ' + tk }
    }).then(function (r) {
      if (!r.ok) return fsFail(r);
      return true;
    });
  });
}
function userUrl(uid) {
  return 'https://firestore.googleapis.com/v1/projects/' + FIREBASE.projectId +
    '/databases/(default)/documents/users/' + encodeURIComponent(uid) + '?key=' + encodeURIComponent(FIREBASE.apiKey);
}
function mapUser(j) {
  var f = j.fields || {}, o = {}, k;
  for (k in f) o[k] = fieldVal(f[k]);
  return { name: o.name || '', email: o.email || '', createdAt: o.createdAt || '',
    photoUrl: o.photoUrl || '', role: o.role || '', banned: !!o.banned, deleted: !!o.deleted,
    handle: o.handle || '', bio: o.bio || '', birthDate: o.birthDate || '',
    handleChanges: o.handleChanges || {}, followersCount: Number(o.followersCount || 0) || 0,
    followingCount: Number(o.followingCount || 0) || 0,
    lists: (o.lists || []).slice(), progress: o.progress || {} };
}
function fsErr(status, body) {
  var code = '', msg = '';
  try { var j = JSON.parse(body); code = (j.error && j.error.status) || ''; msg = (j.error && j.error.message) || ''; } catch (e) {}
  return 'HTTP ' + status + (code ? ' ' + code : '') + (msg ? ': ' + msg : '');
}
/* added (build 28): a write the rules refused. A tab opened before this build can
   still send a field the rules now refuse (the account email is the case that
   matters), and a silent failure there looks like a dead button. Say plainly what
   to do, once, and let the caller carry on. */
function isDenied(e) { return !!(e && e.message === 'DENIED'); }
var DENIED_SAID = false;
function deniedSay() {
  if (DENIED_SAID) return;
  DENIED_SAID = true;
  try { toast(T().staleReload); } catch (e) {}
}
function fsFail(r) {
  return r.text().then(function (b) {
    if (r.status === 403) { deniedSay(); throw new Error('DENIED'); }
    throw new Error(fsErr(r.status, b));
  });
}
function loadDoc() {
  return token().then(function (tk) {
    return fetch(userUrl(ME.uid), { headers: { Authorization: 'Bearer ' + tk } });
  }).then(function (r) {
    if (r.status === 404) { DOC_EXISTS = false; return null; }
    if (!r.ok) return r.text().then(function (b) { DOC_EXISTS = false; throw new Error(fsErr(r.status, b)); });
    DOC_EXISTS = true;
    return r.json();
  }).then(function (j) { return j ? mapUser(j) : null; });
}
function progFields(prog) {
  var out = {}, k;
  for (k in prog) {
    var p = prog[k];
    out[k] = { mapValue: { fields: {
      chapter: { stringValue: String(p.chapter == null ? '' : p.chapter) },
      page: { integerValue: String(p.page || 0) },
      total: { integerValue: String(p.total || 0) },
      at: { integerValue: String(p.at || 0) }
    } } };
  }
  return out;
}
/* The email is nobody else's business: it lives in users/{uid}/private/account,
   which the rules open to the owner and the panel identity only. The public
   document no longer carries it, so a member listing cannot leak every address. */
var PRIV = { email: '', loaded: false };
function loadPrivateAccount(uid) {
  return fsGet(fsDocs('users/' + encodeURIComponent(uid) + '/private/account') + '?key=' + encodeURIComponent(FIREBASE.apiKey))
    .then(function (j) {
      var e = j && j.fields && j.fields.email ? fieldVal(j.fields.email) : '';
      return e || '';
    }, function () { return ''; });
}
function savePrivateAccount() {
  if (!ME.uid || !ME.email) return Promise.resolve(false);
  return fsWrite('users/' + encodeURIComponent(ME.uid) + '/private/account',
    { email: fstr(ME.email) }, ['email']).then(function () {
      PRIV.email = ME.email; PRIV.loaded = true;
      return true;
    }, function () { return false; });
}
/* added (build 35): a sign-in repairs a missing private copy. The signup write is
   the only thing that ever put the address there, and it fails silently, so a
   member whose signup write did not land had no copy anywhere and the panel could
   not show an address for them. One read per sign-in fixes that by itself. */
function ensurePrivateAccount() {
  if (!ME.uid || !ME.email) return Promise.resolve(false);
  return loadPrivateAccount(ME.uid).then(function (e) {
    if (e) { PRIV.email = e; PRIV.loaded = true; return true; }
    return savePrivateAccount();
  });
}
function putDoc() {
  if (DOC && DOC.deleted) return Promise.resolve(false);
  var d = DOC || {}, create = !DOC_EXISTS;
  var f = {
    name: { stringValue: d.name || '' },
    createdAt: { stringValue: d.createdAt || new Date().toISOString() },
    photoUrl: { stringValue: d.photoUrl || '' },
    lists: { arrayValue: { values: (d.lists || []).map(function (x) { return { stringValue: x }; }) } },
    progress: { mapValue: { fields: progFields(d.progress || {}) } }
  };
  /* the live rule asks for uid and role on create, and forbids them in an
     update's affected keys, so they go in the mask only when the document is new */
  var mask = ['name', 'createdAt', 'lists', 'progress', 'photoUrl'];
  if (create) {
    f.uid = { stringValue: ME.uid };
    /* the live create rule wants 'admin' from the panel identity and 'user' from
       everyone else, so a first-time document is written with the matching value */
    f.role = { stringValue: isAdmin() ? 'admin' : 'user' };
    mask = ['uid', 'role'].concat(mask);
  }
  var url = userUrl(ME.uid) + mask.map(function (k) { return '&updateMask.fieldPaths=' + k; }).join('');
  return token().then(function (tk) {
    return fetch(url, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tk },
      body: JSON.stringify({ fields: f })
    });
  }).then(function (r) {
    if (!r.ok) return r.text().then(function (b) { throw new Error(fsErr(r.status, b)); });
    DOC_EXISTS = true;
    return true;
  });
}
function syncDoc() {
  return putDoc().then(function () {
    state.noSync = false; state.syncErr = '';
  }).catch(function (e) {
    state.noSync = true; state.syncErr = isDenied(e) ? T().staleReload : String((e && e.message) || e);
    if (document.body.getAttribute('data-view') === 'account') viewAccount();
  });
}
function newestProgress(prog) {
  var best = null, k;
  for (k in (prog || {})) {
    var p = prog[k];
    if (!best || (p.at || 0) > (best.p.at || 0)) best = { id: k, p: p };
  }
  return best;
}
function mergeLocal() {
  DOC = DOC || {};
  DOC.lists = DOC.lists || [];
  DOC.progress = DOC.progress || {};
  (state.list || []).forEach(function (id) { if (DOC.lists.indexOf(id) < 0) DOC.lists.push(id); });
  var l = null;
  try { l = JSON.parse(localStorage.getItem('kader.last') || 'null'); } catch (e) {}
  if (l && l.id) {
    var p = DOC.progress[l.id] || {};
    if (!p.at || (l.at || 0) > p.at) DOC.progress[l.id] = { chapter: l.chapter, page: l.page || 1, total: l.total || 0, at: l.at || Date.now() };
  }
  state.list = DOC.lists.slice();
  try { localStorage.setItem('kader.list', JSON.stringify(state.list)); } catch (e) {}
}
function onAuth(j) {
  ME.uid = j.localId; ME.email = j.email; ME.idToken = j.idToken; ME.refresh = j.refreshToken;
  ME.exp = Date.now() + (parseInt(j.expiresIn, 10) || 3600) * 1000;
  ME.name = j.displayName || '';
  saveSession();
  return loadDoc().then(function (d) {
    DOC = d || { name: ME.name, email: ME.email, createdAt: new Date().toISOString(), lists: [], progress: {} };
    if (DOC.deleted) { saveSession(); return false; }
    if (!DOC.name) DOC.name = ME.name || (ME.email ? ME.email.split('@')[0] : '');
    /* a Google account arrives with a photo; the account document adopts it once,
       so the avatar shows on the profile, the members screen and the comments */
    if (j.photoURL && !DOC.photoUrl) { DOC.photoUrl = j.photoURL; setPhoto(j.photoURL); }
    mergeLocal();
    return syncDoc().then(function () {
      ensurePrivateAccount();
      pruneStale();
      migratePhoto(); recountMine(); loadNotifs();
    });
  }).then(function () { saveSession(); });
}
function doSignIn(email, pass) { return idp('signInWithPassword', { email: email, password: pass, returnSecureToken: true }).then(onAuth); }
function doSignUp(email, pass, nm) {
  return idp('signUp', { email: email, password: pass, returnSecureToken: true }).then(function (j) {
    if (!nm) return j;
    return idp('update', { idToken: j.idToken, displayName: nm }).then(function () { j.displayName = nm; return j; }, function () { return j; });
  }).then(onAuth);
}
function doReset(email) { return idp('sendOobCode', { requestType: 'PASSWORD_RESET', email: email }); }

/* added (build 35): an account that arrived without an email - a phone or anonymous
   signup, or a provider that supplied none - can add one from Settings. This is an
   Auth operation, not a stored field: accounts:update sets the email and the
   password on the account itself, so the same person can sign in from another
   device. The address is then copied into users/{uid}/private/account, where the
   panel reads it, exactly where the migration put everyone else's. */
function emailErrText(e) {
  var t = T(), m = String((e && e.message) || e || '');
  if (m.indexOf('EMAIL_EXISTS') > -1) return t.usEmailTaken;
  if (m.indexOf('INVALID_EMAIL') > -1 || m.indexOf('INVALID_IDP') > -1) return t.usEmailBad;
  if (m.indexOf('WEAK_PASSWORD') > -1) return t.errWeak;
  if (m.indexOf('TOO_MANY_ATTEMPTS') > -1) return t.usEmailLater;
  if (m.indexOf('CREDENTIAL_ALREADY_IN_USE') > -1) return t.usEmailTaken;
  if (m === 'NO_AUTH') return t.usNeedSignIn;
  return t.usEmailFail + ' ' + m;
}
function addEmail() {
  var t = T();
  var say = function (msg, bad) {
    var el = $('s-emsg');
    if (!el) return;
    el.className = 'setnote ' + (bad ? 'bad' : 'ok');
    el.textContent = msg || '';
  };
  if (!ME.uid) { say(t.usNeedSignIn, true); return Promise.resolve(false); }
  /* this path only ever fills an empty address; it never replaces one */
  if (ME.email) { say(t.usEmailHas, true); return Promise.resolve(false); }
  var em = String(($('s-email') || {}).value || '').replace(/\s+/g, '').toLowerCase();
  var p1 = String(($('s-ep1') || {}).value || ''), p2 = String(($('s-ep2') || {}).value || '');
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) { say(t.usEmailBad, true); return Promise.resolve(false); }
  if (p1.length < 6) { say(t.errWeak, true); return Promise.resolve(false); }
  if (p1 !== p2) { say(t.errPassMatch, true); return Promise.resolve(false); }
  say(t.working, false);
  return token().then(function (tk) {
    if (!tk) throw new Error('NO_AUTH');
    return fetch(IDP + 'update?key=' + encodeURIComponent(FIREBASE.apiKey), {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken: tk, email: em, password: p1, returnSecureToken: true })
    });
  }).then(function (r) {
    return r.json().then(function (j) {
      if (!r.ok) throw new Error(String((j && j.error && j.error.message) || ('HTTP ' + r.status)));
      return j;
    });
  }).then(function (j) {
    ME.email = j.email || em;
    if (j.idToken) { ME.idToken = j.idToken; ME.exp = Date.now() + (parseInt(j.expiresIn, 10) || 3600) * 1000; }
    if (j.refreshToken) ME.refresh = j.refreshToken;
    saveSession();
    return savePrivateAccount();
  }).then(function () {
    updateAuthUI();
    viewSettings();
    say(T().usEmailDone, false);
    return true;
  }).catch(function (e) {
    say(emailErrText(e), true);
    return false;
  });
}
function doSignOut() { clearSession(); state.list = []; try { localStorage.removeItem('kader.list'); } catch (e) {} }

/* ---------- account view ---------- */
function authFormHtml() {
  var t = T(), m = AUTH.mode;
  return '<div class="auth"><div class="frame">' +
      '<div class="authtabs">' +
        '<button type="button" data-auth-tab="in" class="' + (m === 'in' ? 'on' : '') + '">' + esc(t.signIn) + '</button>' +
        '<button type="button" data-auth-tab="up" class="' + (m === 'up' ? 'on' : '') + '">' + esc(t.signUp) + '</button>' +
      '</div>' +
      '<div class="in">' +
        (m === 'up'
          ? '<div class="field"><label for="f-name">' + esc(t.nameField) + '</label><input id="f-name" type="text" autocomplete="name" maxlength="40"></div>'
          : '') +
        '<div class="field"><label for="f-email">' + esc(t.emailField) + '</label>' +
          '<input id="f-email" type="email" autocomplete="email" inputmode="email" dir="ltr"></div>' +
        '<div class="field"><label for="f-pass">' + esc(t.passField) + '</label>' +
          '<input id="f-pass" type="password" autocomplete="' + (m === 'up' ? 'new-password' : 'current-password') + '" dir="ltr"></div>' +
        (m === 'up'
          ? '<div class="field"><label for="f-pass2">' + esc(t.pass2Field) + '</label>' +
            '<input id="f-pass2" type="password" autocomplete="new-password" dir="ltr"></div>'
          : '') +
        '<button class="btn solid" type="button" id="auth-go">' + esc(m === 'up' ? t.signUp : t.signIn) + '</button>' +
        (AUTH.msg ? '<p class="msg ' + (AUTH.ok ? 'ok' : 'bad') + '">' + esc(AUTH.msg) + '</p>' : '') +
        (AUTH.code ? '<p class="sync-err" dir="ltr">' + esc(AUTH.code) + '</p>' : '') +
        '<div class="orsep"><span>' + esc(t.orLine) + '</span></div>' +
        '<button class="btn ghost gbtn" type="button" id="auth-google"' + (AUTH.busy ? ' disabled' : '') + '>' +
          '<span class="gbadge" aria-hidden="true">G</span>' +
          '<span>' + esc(AUTH.gBusy ? t.gWorking : t.googleBtn) + '</span></button>' +
        '<div class="alt">' + (m === 'in'
          ? '<button type="button" id="auth-reset">' + esc(t.resetPass) + '</button>'
          : esc(t.authNote)) + '</div>' +
      '</div></div></div>';
}
function displayName() {
  if (DOC && DOC.name) return DOC.name;
  if (ME.email) return ME.email.split('@')[0];
  return T().noName;
}
function accountHtml() {
  var t = T();
  if (!ME.uid) return '<div class="lbl" style="margin-top:16px"><b>' + esc(t.accountLabel) + '</b></div>' + authFormHtml() +
    '<a class="btn ghost" href="' + L('/settings') + '" style="margin-top:12px">' + esc(t.usOpen) + '</a>';
  var ini = displayName().trim().charAt(0).toUpperCase();
  var ph = photoShown();
  var since = DOC && DOC.createdAt ? String(DOC.createdAt).slice(0, 10) : '';
  var n = ((DOC && DOC.lists) ? DOC.lists : (state.list || [])).length;
  return '<div class="lbl" style="margin-top:16px"><b>' + esc(t.accountLabel) + '</b></div>' +
    '<div class="frame" style="margin-top:12px"><div class="who">' +
      '<span class="av' + (ph ? ' has' : '') + '">' + (ph ? '<img src="' + esc(ph) + '" alt="">' : esc(ini)) + '</span>' +
      '<span><b>' + esc(displayName()) + roleChip(selfUser()) + '</b>' +
        ((DOC && DOC.handle) ? '<small class="hnd" dir="ltr">@' + esc(DOC.handle) + '</small>' : '') +
        '<small>' + esc(ME.email) + '</small>' +
        (since ? '<small>' + esc(t.memberSince) + ' ' + esc(since) + '</small>' : '') + '</span>' +
      '<span class="acts"><button class="btn ghost" type="button" id="auth-out">' + esc(t.signOut) + '</button></span>' +
    '</div></div>' +
    ((DOC && DOC.handle)
      ? '<div class="prof-c acc-c">' +
          '<a class="prof-cn" href="' + L('/followers') + '"><b class="n" dir="ltr">' + esc(num((DOC && DOC.followersCount) || 0)) + '</b>' + esc(t.followers) + '</a>' +
          '<a class="prof-cn" href="' + L('/following') + '"><b class="n" dir="ltr">' + esc(num((DOC && DOC.followingCount) || 0)) + '</b>' + esc(t.followingCount) + '</a>' +
        '</div>'
      : '<div class="frame state sm hprompt"><b>' + esc(t.handleChoose) + '</b><p>' + esc(t.handleChooseLine) + '</p>' +
        (suggestHandle(displayName())
          ? '<button class="btn solid sm" type="button" data-claim="' + esc(suggestHandle(displayName())) + '">' +
            '<span dir="ltr">@' + esc(suggestHandle(displayName())) + '</span></button>'
          : '') +
        '<a class="btn ghost sm" href="' + L('/settings') + '">' + esc(t.usOpen) + '</a></div>') +
    bioBlockHtml({ bio: (DOC && DOC.bio) || '' }, true) +
    (BIRTH.date
      ? '<p class="acc-bd">' + esc(t.birth) + ' <span class="n" dir="ltr">' + esc(BIRTH.date) + '</span> · ' +
        esc(String(birthAge(BIRTH.date))) + ' ' + esc(t.birthYears) + ' · ' + esc(BIRTH.pub ? t.birthPublic : t.birthHidden) + '</p>'
      : '<div class="frame state sm hprompt"><b>' + esc(t.birthChoose) + '</b><p>' + esc(t.birthChooseLine) + '</p>' +
        '<a class="btn ghost sm" href="' + L('/settings') + '">' + esc(t.birthChoose) + '</a></div>') +
    profileContinueHtml() +
    '<div class="lbl" style="margin-top:22px"><b>' + esc(t.listsLabel) + '</b>' +
      (n ? ' <span class="chip" style="pointer-events:none">' + esc(num(n)) + '</span>' : '') + '</div>' +
    '<p style="color:var(--dim);font-size:12.5px;margin-top:8px">' + esc(t.listsHint) + '</p>' +
    '<a class="btn ghost" href="' + L('/settings') + '" style="margin-top:12px">' + esc(t.usOpen) + '</a>' +
    '<a class="btn ghost" href="' + L('/lists') + '" style="margin-top:12px">' + esc(t.openLists) + '</a>' +
    '<a class="btn ghost" href="' + L('/following') + '" style="margin-top:12px">' + esc(t.followTitle) + '</a>' +
    (isAdmin() ? '<a class="btn solid" href="' + L('/admin') + '" style="margin-top:12px">' + esc(t.adminTitle) + '</a>' : '') +
    profileListsHtml({ lists: (DOC && DOC.lists) || [] }, true) +
    '<div class="lbl sec"><b>' + esc(t.profComments) + '</b></div>' +
    '<div data-pcmts="1"></div>' +
    (state.syncErr
      ? '<p class="msg bad" style="margin-top:14px">' + esc(t.syncFail) + '</p>' +
        '<p class="sync-err" dir="ltr">' + esc(state.syncErr) + '</p>' +
        '<button class="btn solid sm" type="button" data-reload="1" style="margin-top:10px">' + esc(t.reloadBtn) + '</button>'
      : (state.noSync ? '<p class="msg bad" style="margin-top:14px">' + esc(t.syncLocal) + '</p>' : ''));
}
function viewAccount() {
  $('view-account').innerHTML = accountHtml();
  if (ME.uid) {
    loadProfileComments(ME.uid);
    if (!BIRTH.loaded) loadBirth().then(function () { viewAccount(); }, function () {});
  }
}

/* ============================================================
   members: a profile page, follow and unfollow, who I follow
   Follow is two documents plus a counter, matching the live rules:
   the follower writes users/<me>/following/<them> and
   users/<them>/followers/<me>, and only the follower counts on the
   target document are touched, one at a time.
   ============================================================ */
var SOC = { uid: '', user: null, busy: true, fail: false, err: '' };
var FLW = { busy: true };
var FOLLOWING = {};
var FOLB = {};
/* a profile is addressed by @handle when there is one, and the raw uid keeps
   working so nothing shared before handles existed breaks */
/* the address carries a literal @: #/ar/u/@Omar_Shadow */
function U(x) {
  var v = String(x || '');
  return L('/u/' + encodeURI(v.charAt(0) === '@' ? v : (HANDLE_RE.test(v) ? '@' + v : v)));
}
function profilePath(u) { return U((u && u.handle) ? u.handle : (u && u.id) || ''); }
var HANDLE_RE = /^[A-Za-z][A-Za-z0-9_]{2,19}$/;
function handleKey(h) { return String(h || '').replace(/^@/, '').toLowerCase(); }
/* a first suggestion from the display name: Omar Shadow -> Omar_Shadow */
function suggestHandle(nm) {
  var v = String(nm || '').trim().split(/\s+/).filter(Boolean)
    .map(function (w) { return w.charAt(0).toUpperCase() + w.slice(1).toLowerCase(); })
    .join('_').replace(/[^A-Za-z0-9_]/g, '');
  if (!v) return '';
  if (!/^[A-Za-z]/.test(v)) v = 'u' + v;
  if (v.length < 3) v = v + '_kader';
  return v.slice(0, 20);
}
var HANDLE_RESERVED = { admin: 1, kader: 1, support: 1, root: 1, api: 1, www: 1, help: 1, system: 1,
  mod: 1, owner: 1, staff: 1, official: 1, me: 1, settings: 1, account: 1, profile: 1, login: 1, signup: 1 };
function validHandle(h) {
  var v = String(h || '').replace(/^@/, '');
  return HANDLE_RE.test(v) && !HANDLE_RESERVED[handleKey(v)];
}
function fsCreateId(coll, id, fields) {
  return token().then(function (tk) {
    if (!tk) throw new Error('NO_AUTH');
    return fetch(fsDocs(coll) + '?documentId=' + encodeURIComponent(id) + '&key=' + encodeURIComponent(FIREBASE.apiKey), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tk },
      body: JSON.stringify({ fields: fields })
    });
  }).then(function (r) {
    if (!r.ok) return r.text().then(function (b) { throw new Error(fsErr(r.status, b)); });
    return r.json();
  });
}
function getUsername(h) {
  return token().then(function (tk) {
    if (!tk) return null;
    return fetch(fsDocs('usernames/' + encodeURIComponent(handleKey(h))) + '?key=' + encodeURIComponent(FIREBASE.apiKey),
      { headers: { Authorization: 'Bearer ' + tk } });
  }).then(function (r) {
    if (!r || r.status === 404) return null;
    if (!r.ok) return null;
    return r.json();
  }).then(function (j) {
    if (!j) return null;
    var f = j.fields || {};
    return { uid: f.uid ? f.uid.stringValue : '', handle: f.handle ? f.handle.stringValue : '' };
  });
}
/* one document per handle, created with a document id, so the database itself
   refuses a second person taking the same one */
function claimHandle(h) {
  var v = String(h || '').replace(/^@/, '').trim();
  var t = T();
  if (!validHandle(v)) return Promise.reject(new Error(t.handleBad));
  var q = handleQuota();
  if (!q.unlimited && q.left <= 0) return Promise.reject(new Error(t.hqNone));
  var now = new Date(), key = monthKey(now), count = q.used + 1;
  var endIso = nextMonthStart(now).toISOString();
  return fsCreateId('usernames', handleKey(v), { uid: fstr(ME.uid), handle: fstr(v), at: fstr(now.toISOString()) })
    .then(function () {
      return fsWrite('users/' + encodeURIComponent(ME.uid), {
        handle: fstr(v),
        handleChanges: fmap({ period: fstr(key), count: fInt(count), periodEnd: fts(endIso) })
      }, ['handle', 'handleChanges']);
    })
    .then(function () {
      DOC = DOC || {};
      DOC.handle = v;
      DOC.handleChanges = { period: key, count: count, periodEnd: endIso };
      return v;
    });
}
/* ---- monthly handle changes, counted by role ---- */
var HANDLE_LIMITS = { admin: 0, mod: 6, publisher: 4, member: 2 };
function roleLimit(role) {
  var r = String(role || '');
  return HANDLE_LIMITS.hasOwnProperty(r) ? HANDLE_LIMITS[r] : 2;
}
function monthKey(d) {
  var x = d || new Date();
  return x.getFullYear() + '-' + (x.getMonth() < 9 ? '0' : '') + (x.getMonth() + 1);
}
function nextMonthStart(d) {
  var x = d || new Date();
  return new Date(x.getFullYear(), x.getMonth() + 1, 1, 0, 0, 0, 0);
}
function handleQuota() {
  var me = selfUser() || {};
  var role = (me && me.role) || (DOC && DOC.role) || '';
  var lim = roleLimit(role), unlimited = lim === 0;
  var now = new Date(), key = monthKey(now);
  var hc = (DOC && DOC.handleChanges) || {};
  var same = String(hc.period || '') === key;
  var used = same ? Number(hc.count || 0) || 0 : 0;
  var end = (same && hc.periodEnd) ? new Date(hc.periodEnd) : nextMonthStart(now);
  if (isNaN(end.getTime())) end = nextMonthStart(now);
  return { role: role, limit: lim, unlimited: unlimited, used: used,
    left: unlimited ? Infinity : Math.max(0, lim - used), period: key, periodEnd: end };
}
function quotaOf(u) {
  var lim = roleLimit(u && u.role), hc = (u && u.handleChanges) || {}, key = monthKey(new Date());
  var used = String(hc.period || '') === key ? (Number(hc.count || 0) || 0) : 0;
  return { limit: lim, unlimited: lim === 0, used: used, left: lim === 0 ? Infinity : Math.max(0, lim - used) };
}
function quotaLine(q) {
  var t = T();
  if (q.unlimited) return t.hqUnlimited;
  if (q.left <= 0) return t.hqNone + ' ' + t.hqBack.replace('{d}', fmtDay(q.periodEnd));
  if (q.left === 1) return t.hqOne;
  if (q.left === 2) return t.hqTwo;
  return t.hqMany.replace('{n}', String(q.left));
}
var BIRTH = { date: '', pub: true, loaded: false, busy: false };
function birthAge(str) {
  var m = String(str || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return 0;
  var b = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  if (isNaN(b.getTime())) return 0;
  var now = new Date(), a = now.getFullYear() - b.getFullYear();
  var md = now.getMonth() - b.getMonth();
  if (md < 0 || (md === 0 && now.getDate() < b.getDate())) a--;
  return a < 0 ? 0 : a;
}
function checkBirth(y, m, d) {
  var t = T();
  y = parseInt(y, 10); m = parseInt(m, 10); d = parseInt(d, 10);
  if (!y || !m || !d || m < 1 || m > 12 || d < 1 || d > 31) return { ok: false, msg: t.birthBad };
  var dt = new Date(y, m - 1, d);
  if (dt.getFullYear() !== y || dt.getMonth() !== m - 1 || dt.getDate() !== d) return { ok: false, msg: t.birthBad };
  var now = new Date();
  if (dt.getTime() > now.getTime()) return { ok: false, msg: t.birthFuture };
  var age = birthAge(y + '-' + (m < 10 ? '0' : '') + m + '-' + (d < 10 ? '0' : '') + d);
  if (age < 13) return { ok: false, msg: t.birthYoung };
  if (age > 100) return { ok: false, msg: t.birthOld };
  return { ok: true, date: y + '-' + (m < 10 ? '0' : '') + m + '-' + (d < 10 ? '0' : '') + d, age: age };
}
/* the owner's own date, read from the private document when it is not public */
function loadBirth() {
  if (!ME.uid) { BIRTH = { date: '', pub: true, loaded: true, busy: false }; return Promise.resolve(BIRTH); }
  if (DOC && DOC.birthDate) { BIRTH = { date: DOC.birthDate, pub: true, loaded: true, busy: false }; return Promise.resolve(BIRTH); }
  return fsGet(fsDocs('users/' + encodeURIComponent(ME.uid) + '/private/birth') + '?key=' + encodeURIComponent(FIREBASE.apiKey))
    .then(function (j) {
      var d = j && j.fields && j.fields.date ? fieldVal(j.fields.date) : '';
      BIRTH = { date: d || '', pub: false, loaded: true, busy: false };
      return BIRTH;
    }, function () { BIRTH = { date: '', pub: false, loaded: true, busy: false }; return BIRTH; });
}
function birthLine(u, self) {
  var t = T(), d = self ? (BIRTH.date || (u && u.birthDate) || '') : ((u && u.birthDate) || '');
  if (!d) return self ? '<span class="bday none">' + esc(t.birthNone) + '</span>' : '';
  return '<span class="bday">' + esc(t.birth) + ' <span class="n" dir="ltr">' + esc(d) + '</span>' +
    ' · ' + esc(t.birthAge) + ' <span class="n" dir="ltr">' + esc(String(birthAge(d))) + '</span> ' + esc(t.birthYears) + '</span>';
}
function birthFieldsHtml() {
  var t = T(), d = String(BIRTH.date || '').split('-');
  var y = d[0] || '', m = d[1] || '', dd = d[2] || '';
  function num(id, label, val, max) {
    return '<label class="bf"><span>' + esc(label) + '</span>' +
      '<input id="' + id + '" type="text" inputmode="numeric" maxlength="' + max + '" dir="ltr" value="' + esc(val) + '"></label>';
  }
  return '<div class="brow">' + num('s-bd-d', t.day, dd, 2) + num('s-bd-m', t.month, m, 2) + num('s-bd-y', t.year, y, 4) + '</div>';
}
function fmtDay(d) {
  if (!d || isNaN(d.getTime())) return '';
  var t = T(), m = d.getMonth() + 1, day = d.getDate();
  return state.lang === 'ar'
    ? String(day) + '/' + String(m) + '/' + String(d.getFullYear())
    : String(day) + '/' + String(m) + '/' + String(d.getFullYear());
}
/* a handle in the address resolves to its owner; anything else is a uid */
function resolveProfile(x) {
  var v = String(x || ''), bare = v.replace(/^@/, '');
  if (!HANDLE_RE.test(bare)) return Promise.resolve(v);
  return getUsername(bare).then(function (r) { return (r && r.uid) ? r.uid : v; }, function () { return v; });
}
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
var ROLES = ROLE_DEFS.map(function (r) { return r.id; });
function roleDef(id) {
  for (var i = 0; i < ROLE_DEFS.length; i++) if (ROLE_DEFS[i].id === id) return ROLE_DEFS[i];
  return ROLE_DEFS[ROLE_DEFS.length - 1];
}
function effRole(u) {
  if (!u) return 'member';
  var r = String(u.role || '');
  if (ROLES.indexOf(r) > -1) return r;
  /* the account the panel already trusts is the owner, with nothing to set */
  if (u.id && ME.uid && u.id === ME.uid && String(ME.email || '').toLowerCase() === ADMIN_EMAIL) return 'admin';
  return 'member';
}
function roleName(r) {
  var d = roleDef(r);
  return state.lang === 'en' ? d.en : d.ar;
}
function roleWhat(r) {
  var d = roleDef(r);
  return state.lang === 'en' ? d.enWhat : d.arWhat;
}
/* every permission decision reads the role from the account document, never
   from anything the browser could set on its own */
function myRole() { return effRole(selfUser()); }
function canModerate() { var r = myRole(); return r === 'admin' || r === 'mod'; }
function canPublish() { var r = myRole(); return r === 'admin' || r === 'publisher'; }
function canPanel() { return isAdmin() || myRole() === 'publisher'; }
function roleChip(u) {
  var r = effRole(u);
  if (r === 'member') return '';
  return '<span class="rl rl-' + r + '">' + esc(roleName(r)) + '</span>';
}
function selfUser() {
  return {
    id: ME.uid, name: displayName(), email: ME.email || '',
    role: (DOC && DOC.role) || '', photoUrl: photoShown(),
    followersCount: (DOC && DOC.followersCount) || 0,
    followingCount: (DOC && DOC.followingCount) || 0
  };
}
function setRole(uid, role) {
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
function getUser(uid) {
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
function loadFollowing() {
  if (!ME.uid) { FOLLOWING = {}; FLW.busy = false; return Promise.resolve(FOLLOWING); }
  return token().then(function (tk) {
    if (!tk) return { documents: [] };
    return fetch(fsDocs('users/' + encodeURIComponent(ME.uid) + '/following') +
        '?pageSize=300&key=' + encodeURIComponent(FIREBASE.apiKey),
      { headers: { Authorization: 'Bearer ' + tk } })
      .then(function (r) { return r.ok ? r.json() : { documents: [] }; });
  }).then(function (j) {
    var m = {};
    (j.documents || []).forEach(function (d) {
      var id = String(d.name || '').split('/').pop();
      if (id) m[id] = true;
    });
    FOLLOWING = m; FLW.busy = false;
    return m;
  }).catch(function () { FLW.busy = false; return FOLLOWING; });
}
function followCount() {
  return Object.keys(FOLLOWING).filter(function (k) { return FOLLOWING[k]; }).length;
}
function followUser(uid, on) {
  var t = T();
  if (!ME.uid) { toast(t.followSignIn); return; }
  if (blockedNow()) { toast(blockedNote()); return; }
  if (!uid || uid === ME.uid || FOLB[uid]) return;
  FOLB[uid] = true;
  var was = !!FOLLOWING[uid];
  FOLLOWING[uid] = !!on;
  paintFollow();
  var me = 'users/' + encodeURIComponent(ME.uid);
  var them = 'users/' + encodeURIComponent(uid);
  /* changed (build 32): the link documents and the counter are ONE commit. The
     rules check that the caller's followers document is absent before the commit
     and present after it for the +1, and the reverse for the -1, so a counter
     written on its own is refused. Read the target first: a counter that already
     reads zero has nothing to take away, and sending -1 there would fail the
     whole commit and leave the follow link in place. */
  var chain = getUser(uid).then(function (u) {
    var cur = (u && typeof u.followersCount === 'number') ? u.followersCount : 0;
    var at = new Date().toISOString();
    var writes;
    if (on) {
      writes = [
        fsWUpdate(me + '/following/' + encodeURIComponent(uid), { uid: fstr(uid), at: fstr(at) }),
        fsWUpdate(them + '/followers/' + encodeURIComponent(ME.uid), { uid: fstr(ME.uid), at: fstr(at) }),
        fsWInc(them, 'followersCount', 1)
      ];
      if (u) { u.followersCount = cur + 1; if (SOC.uid === uid) SOC.user = u; }
    } else {
      writes = [
        fsWDelete(me + '/following/' + encodeURIComponent(uid)),
        fsWDelete(them + '/followers/' + encodeURIComponent(ME.uid))
      ];
      if (cur > 0) writes.push(fsWInc(them, 'followersCount', -1));
      if (u) { u.followersCount = Math.max(0, cur - 1); if (SOC.uid === uid) SOC.user = u; }
    }
    return fsCommitAll(writes);
  });
  return chain.then(function () {
    /* my own count is recounted from my following subcollection, not guessed */
    return recountMine();
  }).then(function () {
    if (on) {
      notifyUser(uid, 'follow_' + ME.uid, {
        type: fstr('follow'), from: fstr(ME.uid), fromName: notifName(), fromPhoto: notifPhoto(),
        at: fstr(new Date().toISOString()), read: fBool(false)
      });
    }
  }).then(function () {
    FOLB[uid] = false; paintFollow();
  }).catch(function () {
    FOLLOWING[uid] = was; FOLB[uid] = false;
    toast(t.followFail);
    paintFollow();
  });
}
/* ---------- stage 17: blocking and permanent delete ----------
   A block is one boolean on the account document: the member can still sign in
   and read, but the app refuses to comment, like or follow, and says so.
   A permanent delete is a cascade the panel runs step by step and reports on:
   comments across every title, both sides of every follow link, then the account
   document, then a tombstone so the app never quietly rebuilds a profile for it. */
function iAmBanned() { return !!(DOC && DOC.banned); }
function iAmDeleted() { return !!(DOC && DOC.deleted); }
function blockedNow() { return iAmBanned() || iAmDeleted(); }
function blockedNote() { return iAmDeleted() ? T().deletedNote : T().bannedNote; }
function listDocs(path) {
  return token().then(function (tk) {
    if (!tk) throw new Error('NO_AUTH');
    return fetch(fsDocs(path) + '?pageSize=300&key=' + encodeURIComponent(FIREBASE.apiKey),
      { headers: { Authorization: 'Bearer ' + tk } });
  }).then(function (r) {
    if (r.status === 404) return { documents: [] };
    if (!r.ok) return r.text().then(function (b) { throw new Error(fsErr(r.status, b)); });
    return r.json();
  }).then(function (j) {
    return (j.documents || []).map(function (d) {
      return { id: String(d.name || '').split('/').pop(), data: d };
    });
  });
}
function setBanned(uid, on) {
  if (!isAdmin() || !uid || uid === ME.uid) return;
  fsWrite('users/' + encodeURIComponent(uid), { banned: fBool(!!on) }, ['banned']).then(function () {
    for (var i = 0; i < ADU.list.length; i++) if (ADU.list[i].id === uid) ADU.list[i].banned = !!on;
    ADU.open = '';
    renderAdminUsers();
    toast(on ? T().banSaved : T().unbanSaved);
  }).catch(function (e) {
    toast(T().banFail + ' ' + String((e && e.message) || e));
  });
}
function purgeMember(uid) {
  var rep = { comments: 0, following: 0, followers: 0, doc: false, tomb: false, fails: [] };
  var fail = function (what, e) { rep.fails.push(what + ': ' + String((e && e.message) || e)); };
  var me = 'users/' + encodeURIComponent(uid);
  var chain = Promise.resolve();
  (state.titles || []).forEach(function (x) {
    var tid = x.id;
    chain = chain.then(function () {
      return listDocs('titles/' + encodeURIComponent(tid) + '/comments').then(function (list) {
        var mine = list.filter(function (c) {
          var f = (c.data.fields || {}).uid;
          return f && f.stringValue === uid;
        });
        return mine.reduce(function (p, c) {
          return p.then(function () {
            return fsDelete('titles/' + encodeURIComponent(tid) + '/comments/' + encodeURIComponent(c.id))
              .then(function () { rep.comments++; }, function (e) { fail('comment ' + c.id, e); });
          });
        }, Promise.resolve());
      }, function (e) { fail('comments of ' + tid, e); });
    });
  });
  chain = chain.then(function () {
    return listDocs(me + '/following').then(function (list) {
      return list.reduce(function (p, d) {
        return p.then(function () {
          return fsDelete('users/' + encodeURIComponent(d.id) + '/followers/' + encodeURIComponent(uid))
            .then(function () { rep.followers++; }, function (e) { fail('their followers entry ' + d.id, e); })
            .then(function () { return fsDelete(me + '/following/' + encodeURIComponent(d.id)); })
            .then(function () { rep.following++; }, function (e) { fail('following ' + d.id, e); });
        });
      }, Promise.resolve());
    }, function (e) { fail('following list', e); });
  });
  chain = chain.then(function () {
    return listDocs(me + '/followers').then(function (list) {
      return list.reduce(function (p, d) {
        return p.then(function () {
          return fsDelete(me + '/followers/' + encodeURIComponent(d.id))
            .then(function () { rep.followers++; }, function (e) { fail('follower ' + d.id, e); });
        });
      }, Promise.resolve());
    }, function (e) { fail('followers list', e); });
  });
  chain = chain.then(function () {
    return fsDelete(me).then(function () { rep.doc = true; }, function (e) { fail('account document', e); });
  }).then(function () {
    return fsWrite(me, {
      uid: fstr(uid), deleted: fBool(true), banned: fBool(true), deletedAt: fstr(new Date().toISOString())
    }, ['uid', 'deleted', 'banned', 'deletedAt']).then(function () { rep.tomb = true; }, function (e) { fail('tombstone', e); });
  }).then(function () {
    ADU.list = ADU.list.filter(function (u) { return u.id !== uid; });
    ADU.open = '';
    renderAdminUsers();
    return rep;
  });
  return chain;
}
function confirmPurge(uid) {
  if (!isAdmin() || !uid || uid === ME.uid) return;
  confirmBox({
    title: T().purgeTitle, body: T().purgeBody, ok: T().purgeOk, danger: true,
    done: function () {
      toast(T().purgeWorking);
      purgeMember(uid).then(function (rep) {
        var line = T().purgeDone.replace('{c}', num(rep.comments)).replace('{f}', num(rep.following)).replace('{r}', num(rep.followers));
        toast(rep.fails.length ? line + ' ' + T().purgeFail + ' ' + rep.fails.slice(0, 2).join(' | ') : line);
      });
    }
  });
}

/* ---------- stage 18: honest counters, and two kinds of notification ----------
   The follower counter is the one number a non-owner may touch, and only by one
   at a time, so it drifts: a target with no followersCount field, or a write the
   rules refuse, leaves it at zero while the follow link is real. The followers
   subcollection is the truth, and only its owner may read it, so the owner's own
   client recounts it on every load and writes the real number. */
function countAll(path) {
  var total = 0;
  var page = function (next) {
    return token().then(function (tk) {
      if (!tk) throw new Error('NO_AUTH');
      return fetch(fsDocs(path) + '?pageSize=300&key=' + encodeURIComponent(FIREBASE.apiKey) +
        (next ? '&pageToken=' + encodeURIComponent(next) : ''),
        { headers: { Authorization: 'Bearer ' + tk } });
    }).then(function (r) {
      if (r.status === 404) return { documents: [] };
      if (!r.ok) return r.text().then(function (b) { throw new Error(fsErr(r.status, b)); });
      return r.json();
    }).then(function (j) {
      total += (j.documents || []).length;
      if (j.nextPageToken && total < 3000) return page(j.nextPageToken);
      return total;
    });
  };
  return page('');
}
var RECOUNTING = false;
function recountMine() {
  if (!ME.uid || RECOUNTING || (DOC && DOC.deleted)) return Promise.resolve(false);
  RECOUNTING = true;
  return Promise.all([countAll('users/' + encodeURIComponent(ME.uid) + '/followers'),
                      countAll('users/' + encodeURIComponent(ME.uid) + '/following')])
    .then(function (n) {
      RECOUNTING = false;
      DOC = DOC || {};
      var f = n[0], g = n[1];
      var wasF = Number(DOC.followersCount || 0), wasG = Number(DOC.followingCount || 0);
      DOC.followersCount = f; DOC.followingCount = g;
      if (f === wasF && g === wasG) return false;
      return fsWrite('users/' + encodeURIComponent(ME.uid),
        { followersCount: fnum(f), followingCount: fnum(g) }, ['followersCount', 'followingCount'])
        .then(function () {
          var v = document.body.getAttribute('data-view');
          if (v === 'user' && SOC.uid === ME.uid) viewUser(ME.uid);
          else if (v === 'following') viewFollowing();
          return true;
        }, function () { return false; });
    }, function () { RECOUNTING = false; return false; });
}
/* added (build 32): the notice carries a bounded snapshot of the sender. The rules
   refuse an oversized one, and an old account can still hold a data-URL photo, so
   both fields are cut to what the rules allow before they are sent. */
function notifName() { return fstr(String(displayName() || '').slice(0, 120)); }
function notifPhoto() { return fstr(String(photoShown() || '').slice(0, 300)); }
function notifyUser(uid, id, fields) {
  if (!uid || !ME.uid || !id) return Promise.resolve(false);
  /* changed (build 32): the document id is the event, so the same event cannot be
     written twice. A repeat lands on a document that already exists and is
     refused; that refusal is swallowed on purpose, because the like or the follow
     that caused it must not fail over a notice that is already delivered. */
  return fsCreateId('users/' + encodeURIComponent(uid) + '/notifications', id, fields)
    .then(function () { return true; }, function () { return false; });
}
/* one collection read for the whole member list, then one write per list owner */
function notifyListOwners(titleId, titleName, chapterName, chapterId) {
  if (!ME.uid) return Promise.resolve(0);
  return listDocs('users').then(function (users) {
    var owners = users.filter(function (u) {
      if (u.id === ME.uid) return false;
      var f = u.data.fields || {};
      var vals = f.lists && f.lists.arrayValue ? (f.lists.arrayValue.values || []) : [];
      var lists = vals.map(function (v) { return v.stringValue; });
      var gone = (f.deleted && f.deleted.booleanValue) || (f.banned && f.banned.booleanValue);
      return !gone && lists.indexOf(titleId) > -1;
    });
    var at = new Date().toISOString();
    return owners.reduce(function (p, u) {
      return p.then(function () {
        return notifyUser(u.id, 'chapter_' + titleId + '_' + chapterId, {
          type: fstr('chapter'), from: fstr(ME.uid), fromName: notifName(), fromPhoto: notifPhoto(),
          titleId: fstr(titleId), titleName: fstr(titleName || ''),
          chapterId: fstr(chapterId || ''), chapterName: fstr(chapterName || ''),
          at: fstr(at), read: fBool(false)
        });
      });
    }, Promise.resolve()).then(function () { return owners.length; });
  }).catch(function () { return 0; });
}
/* a deleted title must not stay in anyone's list: the same fan-out shape the
   chapter notice uses, one write per member whose array still holds the id */
function sweepTitleFromLists(id) {
  var rep = { lists: 0, fails: [] };
  return listDocs('users').then(function (users) {
    var owners = users.filter(function (u) {
      var f = u.data.fields || {};
      var vals = f.lists && f.lists.arrayValue ? (f.lists.arrayValue.values || []) : [];
      return vals.some(function (v) { return v.stringValue === id; });
    });
    return owners.reduce(function (p, u) {
      return p.then(function () {
        var f = u.data.fields || {};
        var vals = f.lists && f.lists.arrayValue ? (f.lists.arrayValue.values || []) : [];
        var kept = vals.map(function (v) { return v.stringValue; }).filter(function (x) { return x !== id; });
        return fsWrite('users/' + encodeURIComponent(u.id), { lists: farr(kept) }, ['lists'])
          .then(function () { rep.lists++; },
                function (e) { rep.fails.push(u.id + ': ' + String((e && e.message) || e)); });
      });
    }, Promise.resolve()).then(function () { return rep; });
  }, function (e) {
    rep.fails.push('users: ' + String((e && e.message) || e));
    return rep;
  });
}
var NOTIF = { list: [], busy: true, fail: false, unread: 0 };
function loadNotifs() {
  if (!ME.uid) { NOTIF = { list: [], busy: false, fail: false, unread: 0 }; return Promise.resolve([]); }
  NOTIF.busy = true;
  return listDocs('users/' + encodeURIComponent(ME.uid) + '/notifications').then(function (rows) {
    NOTIF.list = rows.map(function (r) {
      var f = r.data.fields || {};
      var o = { id: r.id, read: false };
      Object.keys(f).forEach(function (k) {
        if (k === 'read') o.read = !!f[k].booleanValue;
        else o[k] = f[k].stringValue || '';
      });
      return o;
    }).sort(function (a, b) { return String(b.at || '').localeCompare(String(a.at || '')); });
    NOTIF.unread = NOTIF.list.filter(function (n) { return !n.read; }).length;
    NOTIF.busy = false; NOTIF.fail = false;
    paintBell();
    return NOTIF.list;
  }).catch(function () { NOTIF.busy = false; NOTIF.fail = true; paintBell(); return []; });
}
function paintBell() {
  var btn = $('bell-btn'), n = $('bell-n');
  if (!btn) return;
  if (!ME.uid) { btn.setAttribute('hidden', ''); return; }
  btn.removeAttribute('hidden');
  btn.setAttribute('aria-label', T().notifBell);
  if (!n) return;
  if (NOTIF.unread > 0) { n.removeAttribute('hidden'); n.textContent = NOTIF.unread > 99 ? '99+' : String(NOTIF.unread); }
  else n.setAttribute('hidden', '');
}
function markAllRead() {
  var unread = NOTIF.list.filter(function (n) { return !n.read; });
  if (!unread.length || !ME.uid) return Promise.resolve(0);
  unread.forEach(function (n) { n.read = true; });
  NOTIF.unread = 0; paintBell();
  var box = $('notif-rows');
  if (box) box.innerHTML = notifRows();
  return unread.reduce(function (p, n) {
    return p.then(function () {
      return fsWrite('users/' + encodeURIComponent(ME.uid) + '/notifications/' + encodeURIComponent(n.id),
        { read: fBool(true) }, ['read']).catch(function () {});
    });
  }, Promise.resolve()).then(function () { return unread.length; });
}
function notifText(n) {
  var t = T();
  if (n.type === 'follow') return (n.fromName || t.member) + ' ' + t.notifFollow;
  if (n.type === 'reply') return (n.fromName || t.member) + ' ' + t.notifReply + (n.titleName ? ' · ' + n.titleName : '');
  if (n.type === 'comment_like') return (n.fromName || t.member) + ' ' + t.notifCommentLike + (n.titleName ? ' · ' + n.titleName : '');
  return t.notifChapter + (n.titleName ? ' · ' + n.titleName : '') + (n.chapterName ? ' · ' + n.chapterName : '');
}
function notifHref(n) {
  if (n.type === 'follow' && n.from) return U(n.from);
  if ((n.type === 'reply' || n.type === 'comment_like') && n.titleId) return titleHref(n.titleId);
  if (n.type === 'chapter' && n.titleId) return L('/title/' + encodeURIComponent(n.titleId));
  return L('/notifications');
}
function notifRows() {
  var t = T();
  if (NOTIF.busy) {
    return '<div class="skelgrid">' + [0, 1, 2].map(function () { return '<div class="urow skel"><i></i></div>'; }).join('') + '</div>';
  }
  if (NOTIF.fail) return '<div class="frame state" style="margin-top:12px"><span class="kick">ERR</span><b>' + esc(t.notifFail) + '</b></div>';
  if (!NOTIF.list.length) {
    return '<div class="frame state" style="margin-top:12px"><span class="kick">EMPTY</span><b>' + esc(t.notifEmpty) +
      '</b><p>' + esc(t.notifEmptyLine) + '</p></div>';
  }
  return '<div class="nlist">' + NOTIF.list.map(function (n) {
    var icon = n.type === 'follow' ? '#i-user' : (n.type === 'chapter' ? '#i-book' : '#i-heart');
    var gone = !!(n.titleId && state.loaded && !state.failed && !byId(n.titleId));
    return '<a class="nrow' + (n.read ? '' : ' unread') + (gone ? ' gone' : '') + '" href="' + (gone ? L('/') : notifHref(n)) + '">' +
      '<span class="n-ic"><svg class="ico" aria-hidden="true"><use href="' + icon + '"/></svg></span>' +
      '<span class="n-tx"><b>' + esc(notifText(n)) + '</b>' +
        '<small class="n">' + esc(String(n.at || '').slice(0, 10)) + (gone ? ' · ' + esc(t.notifTitleGone) : '') + '</small></span>' +
      (n.read ? '' : '<span class="n-dot" aria-hidden="true"></span>') +
    '</a>';
  }).join('') + '</div>';
}
function viewNotifications() {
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

/* Anything keyed by a title id is checked against the titles that actually came
   back. A stale entry disappears on the next open even if no fan-out ever
   reached this member, which is what makes a delete feel immediate. */
function pruneStale() {
  /* only against a catalogue that actually came back: an empty or failed read is
     not evidence that a title was deleted, and must never wipe saved data */
  if (!state.loaded || state.failed || !(state.titles || []).length) return false;
  var ids = {}, changed = false;
  (state.titles || []).forEach(function (t) { ids[t.id] = true; });
  var keep = function (id) { return !!ids[id]; };
  if (isArr(state.list)) {
    var kept = state.list.filter(keep);
    if (kept.length !== state.list.length) { state.list = kept; changed = true; lsSet('kader.list', JSON.stringify(kept)); }
  }
  if (DOC && isArr(DOC.lists)) {
    var dl = DOC.lists.filter(keep);
    if (dl.length !== DOC.lists.length) { DOC.lists = dl; changed = true; }
  }
  if (DOC && DOC.progress) {
    Object.keys(DOC.progress).forEach(function (k) { if (!ids[k]) { delete DOC.progress[k]; changed = true; } });
  }
  var last = lsJSON('kader.last', null, isObj);
  if (last && last.id && !ids[last.id]) { lsDel('kader.last'); changed = true; }
  if (changed && ME.uid) syncDoc();
  return changed;
}

/* repaint the follow controls that are on screen without rebuilding the page */
function paintFollow() {
  var t = T(), v = document.body.getAttribute('data-view');
  if (v === 'user' && SOC.uid) {
    var box = $('view-user');
    if (box && SOC.user) box.innerHTML = userHtml(SOC.user, SOC.uid);
  }
  if (v === 'following') viewFollowing();
  var chips = document.querySelectorAll('[data-follow]');
  for (var i = 0; i < chips.length; i++) {
    var b = chips[i], id = b.getAttribute('data-follow'), on = !!FOLLOWING[id];
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
    if (b.className.indexOf('cmt-f') > -1) {
      b.className = 'cmt-f' + (on ? ' on' : '');
      b.textContent = on ? t.following : t.follow;
    } else if (b.id === 'prof-follow') {
      b.className = 'btn ' + (on ? 'ghost' : 'solid');
      b.textContent = on ? t.unfollow : t.follow;
    } else if (b.className.indexOf('sm') > -1) {
      b.textContent = on ? t.unfollow : t.follow;
    }
  }
}
var PROF = { uid: '', cmts: null, busy: false, bioEdit: false, cache: {} };
function fetchCommentsFor(id) {
  return token().then(function (tk) {
    if (!tk) return [];
    return fetch(commentsUrl(id), { headers: { Authorization: 'Bearer ' + tk } })
      .then(function (r) { return r.ok ? r.json() : { documents: [] }; })
      .then(function (j) { return (j.documents || []).map(mapComment); });
  }).catch(function () { return []; });
}
/* the newest few titles only: a profile shows a handful of recent comments,
   it does not page the whole catalogue */
function loadProfileComments(uid) {
  var hit = PROF.cache[uid];
  if (hit) { PROF.cmts = hit; PROF.busy = false; paintProfileComments(); return Promise.resolve(hit); }
  PROF.cmts = null; PROF.busy = true;
  paintProfileComments();
  var titles = (state.list || []).slice().sort(function (a, b) {
    return String(b.updated || '').localeCompare(String(a.updated || ''));
  }).slice(0, 6);
  return Promise.all(titles.map(function (t) {
    return fetchCommentsFor(t.id).then(function (cs) {
      return cs.map(function (c) { c._t = t; return c; });
    });
  })).then(function (groups) {
    var all = [];
    groups.forEach(function (g) { all = all.concat(g); });
    PROF.cmts = all.filter(function (c) { return c.uid === uid; })
      .sort(function (a, b) { return String(b.at || '').localeCompare(String(a.at || '')); })
      .slice(0, 5);
    PROF.cache[uid] = PROF.cmts;
    PROF.busy = false;
    paintProfileComments();
    return PROF.cmts;
  }, function () { PROF.busy = false; paintProfileComments(); return []; });
}
function paintProfileComments() {
  var t = T(), boxes = document.querySelectorAll('[data-pcmts]');
  if (!boxes.length) return;
  var html;
  if (PROF.busy) {
    html = '<div class="skelgrid">' + [0, 1].map(function () { return '<div class="urow skel"><i></i></div>'; }).join('') + '</div>';
  } else if (!PROF.cmts || !PROF.cmts.length) {
    html = '<div class="frame state sm"><b>' + esc(t.profNone) + '</b></div>';
  } else {
    html = PROF.cmts.map(function (c) {
    var id = c._t ? c._t.id : '', ttl = c._t ? name(c._t) : '';
    return '<a class="pcmt" href="' + titleHref(id) + '">' +
      '<b class="pcmt-t">' + esc(ttl) + '</b>' +
      '<p>' + esc(String(c.text || '').slice(0, 140)) + '</p>' +
      '<small class="n">' + esc(fmtDate(c.at) || '') + '</small></a>';
    }).join('');
  }
  for (var i = 0; i < boxes.length; i++) boxes[i].innerHTML = html;
}
function paintOwnViews() {
  var v = document.body.getAttribute('data-view');
  if (v === 'account' && $('view-account')) viewAccount();
  if (v === 'user' && SOC.user && $('view-user')) $('view-user').innerHTML = userHtml(SOC.user, SOC.uid);
  paintProfileComments();
}
function bioBlockHtml(u, self) {
  var t = T();
  if (PROF.bioEdit && self) {
    return '<div class="prof-bio edit"><textarea id="prof-bio" rows="3" maxlength="160">' + esc(u.bio || '') + '</textarea>' +
      '<p class="fcount" id="prof-bio-count" dir="ltr">' + esc(String(String(u.bio || '').length)) + '/160</p>' +
      '<div class="prof-bbar"><button class="btn solid sm" type="button" data-bio-save="1">' + esc(t.usSave) + '</button>' +
      '<button class="btn ghost sm" type="button" data-bio-cancel="1">' + esc(t.cCancel) + '</button></div>' +
      '<p class="setnote">' + esc(t.bioHint) + '</p></div>';
  }
  if (u.bio) {
    return '<p class="prof-bio">' + esc(u.bio) + '</p>' +
      (self ? '<button class="btn ghost sm prof-bio-edit" type="button" data-bio-edit="1">' + esc(t.bioEdit) + '</button>' : '');
  }
  return self
    ? '<button class="btn ghost sm prof-bio-add" type="button" data-bio-edit="1">' + esc(t.bioEdit) + '</button>'
    : '<p class="prof-bio dim">' + esc(t.bioEmpty) + '</p>';
}
function profileListsHtml(u, self) {
  var t = T(), ids = (self ? (DOC && DOC.lists) : u.lists) || [], known = [];
  ids.forEach(function (id) { var x = byId(id); if (x) known.push(x); });
  var head = '<div class="lbl sec"><b>' + esc(t.profLists) + '</b>' +
    '<span class="chip">' + esc(num(ids.length)) + '</span></div>';
  if (!ids.length) return head + '<div class="frame state sm"><b>' + esc(t.profNone) + '</b></div>';
  if (!known.length) {
    return head + '<div class="frame state sm"><b>' + esc(num(ids.length)) + ' ' + esc(t.profLists) + '</b></div>';
  }
  return head + '<div class="plists">' + known.slice(0, 6).map(function (x) {
    var img = x.cover || x.wide || '';
    return '<a class="plist" href="' + titleHref(x) + '">' +
      '<span class="tile">' + (img ? '<img src="' + esc(img) + '" alt="" loading="lazy" width="46" height="69">' : '') + '</span>' +
      '<span class="plist-b"><b>' + esc(name(x)) + '</b>' +
        '<small>' + esc(x.type === 'novel' ? t.kindNovel : t.kindManga) + '</small></span></a>';
  }).join('') + '</div>';
}
function profileContinueHtml() {
  var t = T(), last = lastRead(), item = last && byId(last.id);
  if (!item) return '';
  var ch = last.chapter || 1, pg = last.page || 1, total = last.total || 0;
  return '<div class="lbl sec"><b>' + esc(t.profContinue) + '</b></div>' +
    '<a class="pcont" href="' + L('/read/' + encodeURIComponent(item.id) + '/' + encodeURIComponent(ch)) + '">' +
      '<span class="tile">' + ((item.cover || item.wide) ? '<img src="' + esc(item.cover || item.wide) + '" alt="" loading="lazy" width="46" height="69">' : '') + '</span>' +
      '<span class="pcont-b"><b>' + esc(name(item)) + '</b>' +
        '<small>' + esc(t.chapter) + ' <span class="n">' + esc(String(ch)) + '</span>' +
          (total ? ' · <span class="n">' + esc(String(pg)) + '/' + esc(String(total)) + '</span>' : '') + '</small></span>' +
      '<svg class="ico flip" aria-hidden="true"><use href="#i-chev"/></svg></a>';
}
function userHtml(u, uid) {
  var t = T(), self = !!ME.uid && uid === ME.uid;
  var back = '<a class="back" href="' + L('/') + '">' +
    '<svg class="ico flip" aria-hidden="true"><use href="#i-chev"/></svg>' + esc(t.back) + '</a>';
  if (!u) return back + '<div class="frame state" style="margin-top:12px"><span class="kick">404</span><b>' +
    esc(t.profGone) + '</b><p>' + esc(t.profGoneLine) + '</p></div>';
  var nm = u.name || t.member;
  var ini = String(nm).trim().charAt(0).toUpperCase() || '?';
  var since = u.createdAt ? String(u.createdAt).slice(0, 10) : '';
  var on = !!FOLLOWING[uid];
  var handleLine = u.handle
    ? '<a class="prof-h" dir="ltr" href="' + U(u.handle) + '">@' + esc(u.handle) + '</a>'
    : (self ? '<a class="prof-h none" href="' + L('/settings') + '">' + esc(t.handleChoose) + '</a>' : '');
  var bioHtml = bioBlockHtml(u, self);
  var fw = num(u.followersCount || 0), fg = num(u.followingCount || 0);
  return back +
    '<div class="prof">' +
      '<span class="av big' + (u.photoUrl ? ' has' : '') + '">' +
        (u.photoUrl ? '<img src="' + esc(u.photoUrl) + '" alt="">' : esc(ini)) + '</span>' +
      '<b class="prof-n">' + esc(nm) + roleChip(u) + (u.banned ? '<span class="rl rl-ban">' + esc(t.bannedChip) + '</span>' : '') + '</b>' +
      handleLine +
      (since ? '<small class="prof-s">' + esc(t.memberSince) + ' ' + esc(since) + '</small>' : '') +
      ((self || u.birthDate) ? '<small class="prof-bd">' + birthLine(u, self) + '</small>' : '') +
      '<div class="prof-c">' +
        (self
          ? '<a class="prof-cn" href="' + L('/followers') + '"><b class="n" dir="ltr">' + esc(fw) + '</b>' + esc(t.followers) + '</a>' +
            '<a class="prof-cn" href="' + L('/following') + '"><b class="n" dir="ltr">' + esc(fg) + '</b>' + esc(t.followingCount) + '</a>'
          : '<span class="prof-cn"><b class="n" dir="ltr">' + esc(fw) + '</b>' + esc(t.followers) + '</span>' +
            '<span class="prof-cn"><b class="n" dir="ltr">' + esc(fg) + '</b>' + esc(t.followingCount) + '</span>') +
      '</div>' +
      bioHtml +
      (self
        ? '<a class="btn ghost" href="' + L('/following') + '" style="margin-top:14px">' + esc(t.followTitle) + '</a>'
        : (!ME.uid
            ? '<a class="btn solid" href="' + L('/account') + '" style="margin-top:14px">' + esc(t.follow) + '</a>'
            : '<button class="btn ' + (on ? 'ghost' : 'solid') + '" type="button" id="prof-follow" data-follow="' + esc(uid) +
              '" aria-pressed="' + (on ? 'true' : 'false') + '" style="margin-top:14px">' + esc(on ? t.unfollow : t.follow) + '</button>')) +
    '</div>' +
    (self ? profileContinueHtml() : '') +
    profileListsHtml(u, self) +
    '<div class="lbl sec"><b>' + esc(t.profComments) + '</b></div>' +
    '<div data-pcmts="1"></div>';
}
function viewUser(addr) {
  var box = $('view-user');
  if (!box) return;
  if (HANDLE_RE.test(String(addr || '').replace(/^@/, ''))) {
    /* changed (build 34): the same rule as the title routes. A handle that does not
       resolve while the first load is still running is not a missing member: wait,
       ask once more, and only then show the empty state. */
    var pseq = ++VIEW_SEQ;
    box.innerHTML = '<div class="prof"><span class="av big"></span><span class="skel-line"><i></i><i></i></span></div>';
    resolveProfile(addr).then(function (uid) {
      if (pseq !== VIEW_SEQ) return;
      if (!HANDLE_RE.test(String(uid || '').replace(/^@/, ''))) { viewUser(uid); return; }
      loadWait().then(function () {
        if (pseq !== VIEW_SEQ) return;
        resolveProfile(addr).then(function (uid2) {
          if (pseq !== VIEW_SEQ) return;
          if (HANDLE_RE.test(String(uid2 || '').replace(/^@/, ''))) { viewUser(''); return; }
          viewUser(uid2);
        }, function () { if (pseq === VIEW_SEQ) viewUser(''); });
      });
    }, function () { if (pseq === VIEW_SEQ) viewUser(''); });
    return;
  }
  var uid = addr;
  SOC.uid = uid; SOC.addr = String(addr || ''); SOC.user = null; SOC.busy = true; SOC.fail = false;
  box.innerHTML = '<div class="prof"><span class="av big"></span><span class="skel-line"><i></i><i></i></span></div>';
  if (!ME.uid) {
    /* a profile is members-only, so a visitor gets the invitation, not a dead page */
    box.innerHTML = '<div class="frame state" style="margin-top:12px"><span class="kick">MEMBERS</span><b>' +
      esc(T().followSignIn) + '</b><p>' + esc(T().cmtSignIn) + '</p>' +
      '<a class="btn solid" href="' + L('/account') + '">' + esc(T().accountLabel) + '</a></div>';
    return;
  }
  var need = ME.uid ? loadFollowing() : Promise.resolve({});
  need.then(function () { return getUser(uid); }).then(function (u) {
    SOC.user = u; SOC.busy = false;
    PROF.uid = uid;
    /* an old uid link lands on the handle address once the account has one */
    if (u && u.handle && !/^@/.test(String(SOC.addr || ''))) {
      var h = '#/' + (parseRoute().lang || state.lang) + '/u/@' + encodeURI(u.handle);
      if (location.hash !== h) { try { history.replaceState(null, '', h); } catch (e) { location.replace(h); } }
    }
    var r = parseRoute();
    if (r.view === 'user') {
      box.innerHTML = userHtml(u, uid);
      loadProfileComments(uid);
      if (uid === ME.uid && !BIRTH.loaded) loadBirth().then(function () { box.innerHTML = userHtml(u, uid); }, function () {});
    }
  }, function (e) {
    SOC.busy = false; SOC.fail = true; SOC.err = String((e && e.message) || e);
    box.innerHTML = '<div class="frame state" style="margin-top:12px"><span class="kick">ERR</span><b>' +
      esc(T().profFail) + '</b><p dir="ltr">' + esc(SOC.err) + '</p></div>';
  });
}
function viewFollowers() {
  var box = $('view-followers'), t = T();
  if (!box) return;
  var lbl = '<div class="lbl" style="margin-top:16px"><b>' + esc(t.followersTitle) + '</b></div>';
  if (!ME.uid) { box.innerHTML = lbl + authFormHtml(); return; }
  box.innerHTML = lbl + '<div id="flwr-rows"><div class="skelgrid">' +
    [0, 1, 2].map(function () { return '<div class="urow skel"><i></i></div>'; }).join('') + '</div></div>';
  var rows = $('flwr-rows');
  fsGet(fsDocs('users/' + encodeURIComponent(ME.uid) + '/followers') + '?pageSize=100&key=' + encodeURIComponent(FIREBASE.apiKey))
    .then(function (j) {
      var ids = (j.documents || []).map(function (d) { return String(d.name || '').split('/').pop(); }).filter(Boolean);
      if (!ids.length) {
        rows.innerHTML = '<div class="frame state" style="margin-top:12px"><span class="kick">EMPTY</span><b>' +
          esc(t.followersEmpty) + '</b><p>' + esc(t.followersEmptyLine) + '</p></div>';
        return;
      }
      return Promise.all(ids.map(function (id) { return getUser(id).catch(function () { return null; }); }))
        .then(function (us) {
          rows.innerHTML = us.map(function (u, i) {
            if (!u) return '';
            var id = ids[i], ini = String(u.name || '?').trim().charAt(0).toUpperCase() || '?';
            return '<div class="urow">' +
              '<a class="ur-l" href="' + U(u.handle || id) + '">' +
                '<span class="av' + (u.photoUrl ? ' has' : '') + '">' +
                  (u.photoUrl ? '<img src="' + esc(u.photoUrl) + '" alt="">' : esc(ini)) + '</span>' +
                '<span><b>' + esc(u.name || t.member) + roleChip(u) + '</b><small>' +
                  (u.handle ? '<span class="hnd" dir="ltr">@' + esc(u.handle) + '</span> · ' : '') +
                  '<span dir="ltr">' + esc(num(u.followersCount || 0)) + '</span> ' + esc(t.followers) + '</small></span></a>' +
              '<button class="btn ghost sm" type="button" data-follow="' + esc(id) + '" aria-pressed="' +
                (FOLLOWING[id] ? 'true' : 'false') + '">' + esc(FOLLOWING[id] ? t.unfollow : t.follow) + '</button>' +
            '</div>';
          }).join('');
        });
    })
    .catch(function (e) {
      rows.innerHTML = '<div class="frame state" style="margin-top:12px"><span class="kick">ERR</span><b>' +
        esc(t.profFail) + '</b><p dir="ltr">' + esc(String((e && e.message) || e)) + '</p></div>';
    });
}
function viewFollowing() {
  var box = $('view-following'), t = T();
  if (!box) return;
  if (!ME.uid) {
    box.innerHTML = '<div class="lbl" style="margin-top:16px"><b>' + esc(t.followTitle) + '</b></div>' + authFormHtml();
    return;
  }
  box.innerHTML = '<div class="lbl" style="margin-top:16px"><b>' + esc(t.followTitle) + '</b></div>' +
    '<div id="flw-rows"><div class="skelgrid">' + [0, 1, 2].map(function () {
      return '<div class="urow skel"><i></i></div>';
    }).join('') + '</div></div>';
  var rows = $('flw-rows');
  loadFollowing().then(function () {
    var ids = Object.keys(FOLLOWING).filter(function (k) { return FOLLOWING[k]; });
    if (!ids.length) {
      rows.innerHTML = '<div class="frame state" style="margin-top:12px"><span class="kick">EMPTY</span><b>' +
        esc(t.followEmpty) + '</b><p>' + esc(t.followEmptyLine) + '</p></div>';
      return;
    }
    return Promise.all(ids.map(function (id) { return getUser(id).catch(function () { return null; }); }))
      .then(function (us) {
        rows.innerHTML = us.map(function (u, i) {
          var id = ids[i];
          if (!u) return '';
          var ini = String(u.name || '?').trim().charAt(0).toUpperCase() || '?';
          return '<div class="urow">' +
            '<a class="ur-l" href="' + U(u.handle || id) + '">' +
              '<span class="av' + (u.photoUrl ? ' has' : '') + '">' +
                (u.photoUrl ? '<img src="' + esc(u.photoUrl) + '" alt="">' : esc(ini)) + '</span>' +
              '<span><b>' + esc(u.name || t.member) + roleChip(u) + '</b><small>' +
                (u.handle ? '<span class="hnd" dir="ltr">@' + esc(u.handle) + '</span> · ' : '') +
                '<span dir="ltr">' + esc(num(u.followersCount || 0)) + '</span> ' + esc(t.followers) + '</small></span>' +
            '</a>' +
            '<button class="btn ghost sm" type="button" data-follow="' + esc(id) + '" aria-pressed="true">' +
              esc(t.unfollow) + '</button></div>';
        }).join('');
      });
  });
}

/* ============================================================
   settings: the visitor's own page
   Account details, the reader's three preferences, and the two
   things that used to sit in the header. Language lives here now.
   ============================================================ */
var SETX = { msg: '', bad: false };
function setProvider(p) { try { localStorage.setItem('kader.provider', p); } catch (e) {} }
function provider() { return lsGet('kader.provider', ''); }
function photoUrl() { return lsGet('kader.photo', ''); }
/* the account document owns the avatar; localStorage is only a fast first paint,
   so the same photo follows the member to every device and shows on the profile,
   the members screen and the comments they write */
function photoDoc() { return (DOC && DOC.photoUrl) || ''; }
function photoShown() { return photoDoc() || photoUrl(); }
function setPhoto(v) {
  try { if (v) localStorage.setItem('kader.photo', v); else localStorage.removeItem('kader.photo'); } catch (e) {}
  updateAuthUI();
}
function savePhoto(url) {
  var v = url || '';
  DOC = DOC || {};
  var prev = DOC.photoUrl || '';
  DOC.photoUrl = v;
  if (!ME.uid) return Promise.resolve(true);
  var p = DOC_EXISTS
    ? fsWrite('users/' + encodeURIComponent(ME.uid), { photoUrl: fstr(v) }, ['photoUrl'])
    : putDoc();
  return p.then(function () {
    setPhoto(v);
    return true;
  }, function (e) {
    DOC.photoUrl = prev;
    throw e;
  });
}
/* an avatar that only ever lived on this device gets pushed up once, so a member
   who picked a photo before this build sees it on their profile */
var PHOTO_MIGRATED = false;
function migratePhoto() {
  if (PHOTO_MIGRATED || !ME.uid) return;
  var local = photoUrl();
  if (!local || (DOC && DOC.photoUrl)) return;
  PHOTO_MIGRATED = true;
  savePhoto(local).then(function () {
    var v = document.body.getAttribute('data-view');
    if (v === 'settings') viewSettings();
    else if (v === 'account') viewAccount();
    else if (v === 'user' && SOC.uid === ME.uid) viewUser(ME.uid);
  }, function () { PHOTO_MIGRATED = false; });
}
function switchLang(v) {
  if (v === state.lang) return;
  var y = window.pageYOffset || 0;
  state.lang = v;
  var r = parseRoute();
  r.lang = state.lang;
  canon(r);
  applyLang(); render();
  requestAnimationFrame(function () { window.scrollTo(0, y); });
}
/* one control for a short list of choices: no native select, no picker sheet */
function segHtml(key, cur, opts) {
  return '<div class="seg">' + opts.map(function (o) {
    var on = o.v === cur;
    return '<button class="seg-b' + (on ? ' on' : '') + '" type="button" data-set="' + esc(key) +
      '" data-val="' + esc(o.v) + '" aria-pressed="' + (on ? 'true' : 'false') + '">' + esc(o.t) + '</button>';
  }).join('') + '</div>';
}
function setOption(k, v) {
  if (k === 'theme') { state.theme = v === 'light' ? 'light' : 'dark'; applyTheme(); }
  else if (k === 'lang') { switchLang(v === 'en' ? 'en' : 'ar'); }
  else if (k === 'rddir') { RDS.dir = v === 'ltr' ? 'ltr' : 'rtl'; applyReaderSet(); }
  else if (k === 'rdsize') { if (RDS_OK.size.indexOf(v) > -1) RDS.size = v; applyReaderSet(); }
  else if (k === 'rdmode') { if (RDS_OK.mode.indexOf(v) > -1) RDS.mode = v; applyReaderSet(); }
  SETX.msg = ''; SETX.bad = false;
  viewSettings();
}
function saveName() {
  var el = $('s-name'), t = T();
  var v = el ? el.value.replace(/\s+/g, ' ').trim() : '';
  if (!v) { SETX.msg = t.usNameBad; SETX.bad = true; viewSettings(); return; }
  ME.name = v;
  DOC = DOC || {};
  DOC.name = v;
  saveSession();
  updateAuthUI();
  SETX.msg = t.usNameOk; SETX.bad = false;
  if (ME.uid) syncDoc();
  viewSettings();
}
function savePass() {
  var t = T(), a = $('s-p1'), b = $('s-p2');
  var p1 = a ? a.value : '', p2 = b ? b.value : '';
  if (!p1 || p1.length < 6) { SETX.msg = t.errWeak; SETX.bad = true; viewSettings(); return; }
  if (p1 !== p2) { SETX.msg = t.errPassMatch; SETX.bad = true; viewSettings(); return; }
  SETX.msg = t.working; SETX.bad = false; viewSettings();
  token().then(function (tk) {
    if (!tk) throw new Error('NO_TOKEN');
    return idp('update', { idToken: tk, password: p1 });
  }).then(function () {
    SETX.msg = t.usPassOk; SETX.bad = false; viewSettings();
  }).catch(function (e) {
    var code = String((e && e.message) || e);
    SETX.bad = true;
    SETX.msg = code === 'CREDENTIAL_TOO_OLD_LOGIN_AGAIN' ? t.usPassRelogin
      : code === 'NO_TOKEN' ? t.usNeedSignIn : authErr(code);
    viewSettings();
  });
}
function signOutHere() {
  doSignOut();
  SETX.msg = ''; SETX.bad = false;
  updateAuthUI(); render(); toast(T().signOut);
  go(L('/account'));
}
function settingsHtml() {
  var t = T(), out = '<div class="lbl" style="margin-top:16px"><b>' + esc(t.usTitle) + '</b></div>';
  /* ---- account ---- */
  out += '<div class="lbl sec"><b>' + esc(t.usAccount) + '</b></div>';
  if (!ME.uid) {
    out += '<div class="frame state" style="margin-top:12px"><span class="kick">AUTH</span><b>' + esc(t.usNeedSignIn) +
      '</b><a class="btn solid" href="' + L('/account') + '">' + esc(t.accountLabel) + '</a></div>';
  } else {
    var ph = photoShown(), ini = displayName().trim().charAt(0).toUpperCase(), google = provider() === 'google';
    var hq = handleQuota(), hqOut = !hq.unlimited && hq.left <= 0;
    out += '<div class="frame setpane">' +
      '<div class="who">' +
        '<span class="av' + (ph ? ' has' : '') + '">' + (ph ? '<img src="' + esc(ph) + '" alt="">' : esc(ini)) + '</span>' +
        '<span><b>' + esc(displayName()) + roleChip(selfUser()) + '</b><small>' + esc(ME.email) + '</small></span>' +
      '</div>' +
      (ghHas()
        ? '<div class="setfield"><span class="setlbl">' + esc(t.usPhoto) + '</span>' +
            '<div class="upctl">' +
              '<input type="file" id="set-pf" accept="image/*" hidden>' +
              '<label class="btn ghost sm" for="set-pf">' + esc(t.usPhotoPick) + '</label>' +
              '<button class="btn ghost sm" type="button" data-photo-clear="1"' + (ph ? '' : ' hidden') + '>' +
                esc(t.usPhotoClear) + '</button>' +
            '</div>' +
            '<div class="upbar" id="set-pbar" hidden><i></i></div>' +
            '<p class="upmsg" id="set-pmsg"></p>' +
            '<p class="setnote">' + esc(t.usPhotoNote) + '</p></div>'
        : '<p class="setnote">' + esc(t.usPhotoLocked) + '</p>') +
      '<div class="field"><label for="s-name">' + esc(t.usName) + '</label>' +
        '<input id="s-name" type="text" maxlength="40" value="' + esc(displayName()) + '"></div>' +
      '<button class="btn solid" type="button" id="set-name">' + esc(t.usSave) + '</button>' +
      /* added (build 35): only an account with no address sees this, and it goes away
         the moment the account has one */
      (!ME.email
        ? '<div class="lbl sec"><b>' + esc(t.usAddEmail) + '</b></div>' +
          '<div class="field"><label for="s-email">' + esc(t.usEmailField) + '</label>' +
            '<input id="s-email" type="email" dir="ltr" inputmode="email" autocomplete="email" spellcheck="false"></div>' +
          '<div class="field"><label for="s-ep1">' + esc(t.usPassNew) + '</label>' +
            '<input id="s-ep1" type="password" autocomplete="new-password"></div>' +
          '<div class="field"><label for="s-ep2">' + esc(t.usPassAgain) + '</label>' +
            '<input id="s-ep2" type="password" autocomplete="new-password"></div>' +
          '<button class="btn solid" type="button" id="set-email">' + esc(t.usAddEmailSave) + '</button>' +
          '<p class="setnote" id="s-emsg">' + esc(t.usAddEmailNote) + '</p>'
        : '') +
      '<div class="field hfield"><label for="s-handle">' + esc(t.handle) + '</label>' +
        '<div class="hwrap"><span class="hpre" dir="ltr">@</span>' +
          '<input id="s-handle" type="text" dir="ltr" maxlength="20" autocomplete="off" spellcheck="false"' + (hqOut ? ' disabled' : '') +
            ' value="' + esc((DOC && DOC.handle) || suggestHandle(displayName())) + '"></div>' +
        '<p class="setnote" id="s-hmsg">' + esc(hqOut ? quotaLine(hq) : t.handleHint) + '</p></div>' +
      '<button class="btn solid" type="button" id="set-handle"' + (hqOut ? ' disabled' : '') + '>' + esc(t.usSave) + '</button>' +
      '<p class="setnote quota">' + esc(quotaLine(hq)) + '</p>' +
      '<div class="field"><label for="s-bio">' + esc(t.bioLabel) + '</label>' +
        '<textarea id="s-bio" rows="3" maxlength="160">' + esc((DOC && DOC.bio) || '') + '</textarea>' +
        '<p class="fcount" id="s-bio-count" dir="ltr">' + esc(String(((DOC && DOC.bio) || '').length)) + '/160</p>' +
        '<p class="setnote">' + esc(t.bioHint) + '</p></div>' +
      '<button class="btn ghost" type="button" id="set-bio">' + esc(t.bioLabel) + '</button>' +
      '<div class="field"><label>' + esc(t.birth) + '</label>' + birthFieldsHtml() +
        '<p class="setnote" id="s-bmsg">' +
          (BIRTH.date ? esc(t.birth) + ' <span class="n" dir="ltr">' + esc(BIRTH.date) + '</span> · ' + esc(String(birthAge(BIRTH.date))) + ' ' + esc(t.birthYears)
            : esc(t.birthNone)) +
          ' · ' + esc(BIRTH.pub ? t.birthPublic : t.birthHidden) + '</p>' +
        '<p class="setnote">' + esc(BIRTH.pub ? t.birthHint : t.birthHideNote) + '</p></div>' +
      '<button class="btn ghost" type="button" id="set-birth">' + esc(t.usSave) + '</button>' +
      '<button class="btn ghost" type="button" id="set-birth-priv">' + esc(BIRTH.pub ? t.birthHide : t.birthShow) + '</button>' +
      (google
        ? '<p class="setnote">' + esc(t.usPassGoogle) + '</p>'
        : '<div class="field"><label for="s-p1">' + esc(t.usPassNew) + '</label>' +
            '<input id="s-p1" type="password" autocomplete="new-password"></div>' +
          '<div class="field"><label for="s-p2">' + esc(t.usPassAgain) + '</label>' +
            '<input id="s-p2" type="password" autocomplete="new-password"></div>' +
          '<button class="btn ghost" type="button" id="set-pass">' + esc(t.usPass) + '</button>') +
      '<button class="btn ghost" type="button" id="set-out">' + esc(t.signOut) + '</button>' +
    '</div>';
  }
  /* ---- reader ---- */
  out += '<div class="lbl sec"><b>' + esc(t.usReader) + '</b></div>' +
    '<div class="frame setpane">' +
      '<div class="setfield"><span class="setlbl">' + esc(t.usDir) + '</span>' +
        segHtml('rddir', RDS.dir, [{ v: 'rtl', t: t.usDirRtl }, { v: 'ltr', t: t.usDirLtr }]) + '</div>' +
      '<div class="setfield"><span class="setlbl">' + esc(t.usSize) + '</span>' +
        segHtml('rdsize', RDS.size, [{ v: 'width', t: t.usSizeWidth }, { v: 'height', t: t.usSizeHeight },
          { v: 'medium', t: t.usSizeMedium }]) + '</div>' +
      '<div class="setfield"><span class="setlbl">' + esc(t.usMode) + '</span>' +
        segHtml('rdmode', RDS.mode, [{ v: 'webtoon', t: t.rdmWebtoon }, { v: 'vertical', t: t.rdmVertical },
          { v: 'rtl', t: t.rdmRtl }]) + '</div>' +
      '<p class="setnote">' + esc(t.usReaderNote) + '</p>' +
      '<p class="setnote dim">' + esc(t.usPageHint) + '</p>' +
    '</div>';
  /* ---- look and language ---- */
  out += '<div class="lbl sec"><b>' + esc(t.usLook) + '</b></div>' +
    '<div class="frame setpane">' +
      '<div class="setfield"><span class="setlbl">' + esc(t.usTheme) + '</span>' +
        segHtml('theme', state.theme, [{ v: 'dark', t: t.usThemeDark }, { v: 'light', t: t.usThemeLight }]) + '</div>' +
      '<div class="setfield"><span class="setlbl">' + esc(t.usLang) + '</span>' +
        segHtml('lang', state.lang, [{ v: 'ar', t: t.usLangAr }, { v: 'en', t: t.usLangEn }]) + '</div>' +
    '</div>';
  if (SETX.msg) out += '<p class="msg' + (SETX.bad ? ' bad' : '') + '" style="margin-top:14px">' + esc(SETX.msg) + '</p>';
  return out;
}
function viewSettings() {
  var box = $('view-settings');
  if (!box) return;
  if (ME.uid && !BIRTH.loaded) {
    box.innerHTML = settingsHtml();
    loadBirth().then(function () { viewSettings(); }, function () {});
    return;
  }
  box.innerHTML = settingsHtml();
  bindPhoto();
}
function bindPhoto() {
  var f = $('set-pf');
  if (!f) return;
  f.addEventListener('change', function () {
    var file = f.files && f.files[0];
    if (!file) return;
    var bar = $('set-pbar'), msg = $('set-pmsg'), fill = bar ? bar.querySelector('i') : null;
    if (bar) bar.hidden = false;
    if (msg) { msg.textContent = T().working; msg.classList.remove('bad'); }
    uploadFile(file, 'avatars', function (pct) { if (fill) fill.style.width = pct + '%'; })
      .then(function (url) {
        return savePhoto(url).then(function () {
          SETX.msg = T().usSaved; SETX.bad = false;
          viewSettings();
        }, function (e) {
          SETX.msg = T().usPhotoFail + ' ' + String((e && e.message) || e);
          SETX.bad = true;
          viewSettings();
        });
      })
      .catch(function (e) {
        if (bar) bar.hidden = true;
        if (msg) { msg.textContent = String((e && e.message) || e); msg.classList.add('bad'); }
      });
  });
}
function saveBio() {
  var el = $('prof-bio');
  if (!el || !ME.uid) return;
  var v = String(el.value || '').replace(/\s+/g, ' ').trim().slice(0, 160);
  var t = T();
  fsWrite('users/' + encodeURIComponent(ME.uid), { bio: fstr(v) }, ['bio']).then(function () {
    DOC = DOC || {}; DOC.bio = v;
    if (SOC.user) SOC.user.bio = v;
    PROF.bioEdit = false;
    PROF.cache = {};
    paintOwnViews();
    toast(t.bioSaved);
  }, function (e) {
    toast(t.bioFail + ' ' + String((e && e.message) || e));
  });
}
function saveBirth(makePublic) {
  var t = T(), y = $('s-bd-y'), m = $('s-bd-m'), d = $('s-bd-d');
  if (!y || !m || !d) return;
  var chk = checkBirth(y.value, m.value, d.value);
  if (!chk.ok) { SETX.msg = chk.msg; SETX.bad = true; viewSettings(); return; }
  var uid = encodeURIComponent(ME.uid), pub = (typeof makePublic === 'boolean') ? makePublic : BIRTH.pub;
  var step = pub
    ? fsWrite('users/' + uid, { birthDate: fstr(chk.date) }, ['birthDate'])
    : fsWrite('users/' + uid + '/private/birth', { date: fstr(chk.date) }, ['date'])
        .then(function () { return fsWrite('users/' + uid, {}, ['birthDate']); });
  step.then(function () {
    DOC = DOC || {};
    if (pub) DOC.birthDate = chk.date; else delete DOC.birthDate;
    BIRTH = { date: chk.date, pub: pub, loaded: true, busy: false };
    SETX.msg = t.birthSaved; SETX.bad = false;
    viewSettings();
  }, function (e) {
    SETX.msg = t.birthFail + ' ' + String((e && e.message) || e); SETX.bad = true;
    viewSettings();
  });
}
function resetQuota(uid) {
  var t = T();
  if (!isAdmin() || !uid) return;
  fsWrite('users/' + encodeURIComponent(uid), {
    handleChanges: fmap({ period: fstr(''), count: fInt(0), periodEnd: fts('1970-01-01T00:00:00Z') })
  }, ['handleChanges']).then(function () {
    toast(t.hqResetOk);
    if (ADU.list && ADU.list.length) { viewAdmin(); }
  }, function (e) { toast(t.hqResetFail + ' ' + String((e && e.message) || e)); });
}
/* build 31: the email button only appears when there really is a private copy.
   It used to show for every member, which read as a state that did not exist. */
function mailCell(u) {
  var t = T();
  if (u.hasPriv === true) {
    return '<button class="btn ghost sm" type="button" data-mail-show="' + esc(u.id) + '">' +
      esc(t.mailShow) + '</button><span class="au-mailv n" dir="ltr"></span>';
  }
  if (u.hasPriv === false) return '<span class="au-mailv dim">' + esc(t.mailNone) + '</span>';
  return '<span class="au-mailv dim">\u2026</span>';
}
/* one cheap read per member, in order, filling each row as the answer arrives */
function probePrivate() {
  var list = (ADU.list || []).slice(0, 80), i = 0;
  function next() {
    if (i >= list.length) return;
    var u = list[i++];
    if (u.hasPriv !== undefined) return next();
    privRead(u.id).then(function (r) { u.hasPriv = !!r.email; }, function () { u.hasPriv = false; })
      .then(function () {
        var row = document.querySelector('[data-mrow="' + u.id + '"]');
        if (row) {
          var cell = row.querySelector('.au-mailrow');
          if (cell) cell.innerHTML = mailCell(u);
        }
        next();
      });
  }
  next();
}
function showMemberMail(btn) {
  var uid = btn.getAttribute('data-mail-show');
  var row = btn.parentNode, cell = row ? row.querySelector('.au-mailv') : null;
  btn.disabled = true;
  loadPrivateAccount(uid).then(function (e) {
    if (cell) cell.textContent = e || '—';
    btn.hidden = true;
    btn.disabled = false;
  }, function () { btn.disabled = false; });
}
function showMemberBirth(btn) {
  var uid = btn.getAttribute('data-birth-show'), t = T();
  var cell = btn.parentNode.querySelector('.au-bday');
  btn.disabled = true;
  fsGet(fsDocs('users/' + encodeURIComponent(uid) + '/private/birth') + '?key=' + encodeURIComponent(FIREBASE.apiKey))
    .then(function (j) {
      var d = j && j.fields && j.fields.date ? fieldVal(j.fields.date) : '';
      if (cell) cell.textContent = d ? (d + ' · ' + birthAge(d) + ' ' + t.birthYears) : t.birthNone;
      btn.hidden = true;
    }, function () {
      if (cell) cell.textContent = t.birthNone;
      btn.disabled = false;
    });
}
/* Move every public email into the owner's private document, then drop the
   public field. Order is the whole point: write, read back, and only then
   delete. A member whose private write fails is left exactly as they were.
   Safe to run again: a member with no public email is skipped. */
/* added (build 29.1): the private account read, with the error kept. The migration
   has to be able to say why it failed, not only that it did. */
function privRead(uid) {
  var url = fsDocs('users/' + encodeURIComponent(uid) + '/private/account') + '?key=' + encodeURIComponent(FIREBASE.apiKey);
  return token().then(function (tk) {
    if (!tk) throw new Error('NO_AUTH');
    return fetch(url, { headers: { Authorization: 'Bearer ' + tk } });
  }).then(function (r) {
    if (r.status === 404) return { email: '', missing: true };
    if (!r.ok) return r.text().then(function (b) { throw new Error(fsErr(r.status, b)); });
    return r.json().then(function (j) {
      return { email: (j && j.fields && j.fields.email) ? fieldVal(j.fields.email) : '' };
    });
  });
}
/* build 29.1: the same migration, but it names every member it touched and says
   exactly which step failed and what Firebase answered. Three counters told nobody
   anything when it failed twice in a row on the live site. */
function migrateEmails() {
  var t = T();
  if (!isAdmin() && !isOwner()) return;
  if (ADU.busy) return;
  ADU.busy = true;
  ADU.msg = t.working; ADU.msgBad = false;
  MIGREP = {
    at: nowIso(),
    me: { uid: ME.uid, email: ME.email || '', role: (DOC && DOC.role) || '' },
    rows: []
  };
  viewAdmin();
  var list = (ADU.list || []).slice(), i = 0, moved = 0, skipped = 0, failed = 0;
  function step() {
    if (i >= list.length) return Promise.resolve();
    var u = list[i++];
    var r = { id: u.id, name: u.name || '', handle: u.handle || '', pub: !!u.email, priv: '',
      outcome: '', step: '', err: '' };
    MIGREP.rows.push(r);
    var uid = encodeURIComponent(u.id);
    var fail = function (st, e) { failed++; r.outcome = t.migFailed; r.step = st; r.err = String((e && e.message) || e); };
    return privRead(u.id).then(function (pr) {
      r.priv = pr.email || '';
      if (!u.email) {
        skipped++; r.outcome = t.migSkipped; r.step = t.migWhySkip;
        return;
      }
      var w = pr.email === u.email ? Promise.resolve()
        : fsWrite('users/' + uid + '/private/account', { email: fstr(u.email) }, ['email']);
      return w.then(function () {
        r.step = t.migStepVerify;
        return privRead(u.id).then(function (back) {
          if (!back.email) { fail(t.migStepVerify, new Error(t.migEmptyBack)); return; }
          r.priv = back.email;
          r.step = t.migStepDelete;
          return fsWrite('users/' + uid, {}, ['email']).then(function () {
            moved++; r.outcome = t.migMoved; r.step = ''; r.pub = false;
          }, function (e) { fail(t.migStepDelete, e); });
        }, function (e) { fail(t.migStepVerify, e); });
      }, function (e) { fail(t.migStepWrite, e); });
    }, function (e) {
      fail(t.migStepRead, e);
    }).then(step, step);
  }
  return step().then(function () {
    ADU.busy = false;
    ADU.msg = t.mailMigrated.replace('{m}', String(moved)).replace('{s}', String(skipped)).replace('{f}', String(failed));
    ADU.msgBad = failed > 0;
    viewAdmin();
    return { moved: moved, skipped: skipped, failed: failed, rows: MIGREP.rows };
  }, function (e) {
    ADU.busy = false;
    ADU.msg = String((e && e.message) || e); ADU.msgBad = true;
    viewAdmin();
  });
}
/* the report block: plain text, one member per paragraph, selectable so a screenshot
   carries everything */
function migRepHtml() {
  var t = T();
  if (!MIGREP) return '';
  var head = 'signed in: ' + MIGREP.me.uid + (MIGREP.me.email ? ' · ' + MIGREP.me.email : '') +
    (MIGREP.me.role ? ' · role: ' + MIGREP.me.role : '') + '\n' + MIGREP.at;
  var rows = MIGREP.rows.map(function (r) {
    var who = (r.name || r.handle || r.id) + ' · ' + (r.handle ? '@' + r.handle + ' · ' : '') + r.id;
    var facts = 'public email: ' + (r.pub ? 'present' : 'none') + ' · private email: ' + (r.priv ? 'present' : 'none');
    var verdict = r.outcome + (r.step ? ' · ' + r.step : '') + (r.err ? '\n  error: ' + r.err : '');
    return who + '\n  ' + facts + '\n  ' + verdict;
  });
  return '<div class="frame state sm migrep"><b>' + esc(t.migRepTitle) + '</b>' +
    '<pre class="migrep-pre" dir="ltr">' + esc([head].concat(rows).join('\n\n')) + '</pre></div>';
}

function saveSettingsBio() {
  var el = $('s-bio');
  if (!el || !ME.uid) return;
  var v = String(el.value || '').replace(/\s+/g, ' ').trim().slice(0, 160), t = T();
  fsWrite('users/' + encodeURIComponent(ME.uid), { bio: fstr(v) }, ['bio']).then(function () {
    DOC = DOC || {}; DOC.bio = v;
    if (SOC.user && SOC.uid === ME.uid) SOC.user.bio = v;
    SETX.msg = t.bioSaved; SETX.bad = false;
    viewSettings();
  }, function (e) {
    SETX.msg = t.bioFail + ' ' + String((e && e.message) || e); SETX.bad = true;
    viewSettings();
  });
}
function saveHandle() {
  var el = $('s-handle');
  if (!el || !ME.uid) return;
  var v = String(el.value || '').replace(/^@/, '').trim(), t = T();
  if (!validHandle(v)) { SETX.msg = t.handleBad; SETX.bad = true; viewSettings(); return; }
  if (DOC && DOC.handle && handleKey(DOC.handle) === handleKey(v)) { SETX.msg = t.handleSaved; SETX.bad = false; viewSettings(); return; }
  var btn = $('set-handle');
  if (btn) { btn.disabled = true; btn.textContent = t.working; }
  claimHandle(v).then(function () {
    SETX.msg = t.handleSaved; SETX.bad = false;
    viewSettings();
  }, function (e) {
    var m = String((e && e.message) || e);
    SETX.msg = /409|ALREADY_EXISTS|already exists/i.test(m) ? t.handleTaken
      : (/403|PERMISSION_DENIED/i.test(m) ? t.handleNeedsRules : t.handleFail + ' ' + m);
    SETX.bad = true;
    viewSettings();
  });
}
/* one read per typed pause: the answer is the usernames document itself */
var HCHK = { t: 0, v: '' };
function checkHandle(v) {
  var msg = $('s-hmsg'), t = T();
  if (!msg) return;
  v = String(v || '').replace(/^@/, '').trim();
  HCHK.v = v;
  if (!v) { msg.textContent = t.handleHint; msg.className = 'setnote'; return; }
  if (!validHandle(v)) { msg.textContent = t.handleBad; msg.className = 'setnote bad'; return; }
  if (DOC && DOC.handle && handleKey(DOC.handle) === handleKey(v)) { msg.textContent = '@' + DOC.handle; msg.className = 'setnote'; return; }
  msg.textContent = t.working; msg.className = 'setnote';
  clearTimeout(HCHK.t);
  HCHK.t = setTimeout(function () {
    getUsername(v).then(function (r) {
      if (HCHK.v !== v) return;
      var cur = $('s-hmsg');
      if (!cur) return;
      if (r) { cur.textContent = t.handleTaken; cur.className = 'setnote bad'; }
      else { cur.textContent = t.handleFree; cur.className = 'setnote ok'; }
    }, function () {
      var cur = $('s-hmsg');
      if (cur && HCHK.v === v) { cur.textContent = t.handleHint; cur.className = 'setnote'; }
    });
  }, 450);
}
function claimFromCard(h) {
  var t = T();
  if (!ME.uid) return;
  var btn = document.querySelector('[data-claim]');
  if (btn) { btn.disabled = true; btn.textContent = t.working; }
  claimHandle(h).then(function () {
    toast(t.handleSaved);
    paintOwnViews();
  }, function (e) {
    var m = String((e && e.message) || e);
    var why = /409|ALREADY_EXISTS|already exists/i.test(m) ? t.handleTaken
      : (/403|PERMISSION_DENIED/i.test(m) ? t.handleNeedsRules : t.handleFail + ' ' + m);
    if (btn) { btn.disabled = false; btn.textContent = '@' + h; }
    toast(why);
    var box = document.querySelector('.hprompt');
    if (box) {
      var p = box.querySelector('.hmsg');
      if (!p) { p = document.createElement('p'); p.className = 'hmsg bad'; box.appendChild(p); }
      p.textContent = why;
    }
  });
}
function bindProfile() {
  document.addEventListener('click', function (e) {
    var el = e.target.closest ? e.target.closest('[data-bio-edit],[data-bio-save],[data-bio-cancel],[data-claim]') : null;
    if (!el) return;
    e.preventDefault();
    if (el.hasAttribute('data-claim')) { claimFromCard(el.getAttribute('data-claim')); return; }
    if (el.hasAttribute('data-bio-edit')) {
      PROF.bioEdit = true;
      paintOwnViews();
      var ta = $('prof-bio');
      if (ta) ta.focus();
      return;
    }
    if (el.hasAttribute('data-bio-cancel')) {
      PROF.bioEdit = false;
      paintOwnViews();
      return;
    }
    if (el.hasAttribute('data-bio-save')) saveBio();
  });
  document.addEventListener('input', function (e) {
    var el = e.target;
    if (!el) return;
    if (el.id === 's-handle') checkHandle(el.value);
    /* a field with a limit shows how much of it is used */
    var counter = { 's-bio': 's-bio-count', 'prof-bio': 'prof-bio-count', 'cmt-text': 'cmt-count', 'cr-text': 'cr-count' }[el.id];
    if (counter) {
      var box = $(counter);
      if (box) {
        var max = Number(el.getAttribute('maxlength')) || 0;
        var n = String(el.value || '').length;
        box.textContent = max ? n + '/' + max : String(n);
        box.className = 'fcount' + (max && n >= max ? ' full' : '');
      }
    }
  });
}
function bindSettings() {
  document.addEventListener('click', function (e) {
    var el = e.target.closest ? e.target.closest('[data-set],#set-name,#set-pass,#set-out,#set-handle,#set-bio,#set-birth,#set-birth-priv,#set-email,[data-photo-clear],[data-hreset],[data-birth-show],[data-mail-show],[data-mail-migrate],[data-reload]') : null;
    if (!el) return;
    e.preventDefault();
    if (el.hasAttribute('data-set')) { setOption(el.getAttribute('data-set'), el.getAttribute('data-val')); return; }
    if (el.id === 'set-name') { saveName(); return; }
    if (el.id === 'set-email') { addEmail(); return; }
    if (el.id === 'set-handle') { saveHandle(); return; }
    if (el.id === 'set-bio') { saveSettingsBio(); return; }
    if (el.id === 'set-birth') { saveBirth(); return; }
    if (el.id === 'set-birth-priv') { saveBirth(!BIRTH.pub); return; }
    if (el.hasAttribute('data-hreset')) { resetQuota(el.getAttribute('data-hreset')); return; }
    if (el.hasAttribute('data-mail-show')) { showMemberMail(el); return; }
    if (el.hasAttribute('data-mail-migrate')) { migrateEmails(); return; }
    if (el.hasAttribute('data-reload')) { location.reload(); return; }
    if (el.hasAttribute('data-birth-show')) { showMemberBirth(el); return; }
    if (el.id === 'set-pass') { savePass(); return; }
    if (el.id === 'set-out') { signOutHere(); return; }
    if (el.hasAttribute('data-photo-clear')) {
      savePhoto('').then(function () {
        SETX.msg = T().usSaved; SETX.bad = false; viewSettings();
      }, function (e) {
        SETX.msg = T().usPhotoFail + ' ' + String((e && e.message) || e);
        SETX.bad = true; viewSettings();
      });
      return;
    }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter') return;
    var id = e.target && e.target.id;
    if (id === 's-name') { e.preventDefault(); saveName(); }
    if (id === 's-p1' || id === 's-p2') { e.preventDefault(); savePass(); }
  });
}
function readForm() {
  var e = $('f-email'), p = $('f-pass'), n = $('f-name'), p2 = $('f-pass2');
  return { email: e ? e.value.trim() : '', pass: p ? p.value : '', name: n ? n.value.trim() : '', pass2: p2 ? p2.value : '' };
}
function submitAuth() {
  if (AUTH.busy) return;
  var f = readForm(), t = T();
  if (!f.email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.email)) { AUTH.msg = t.errBadEmail; AUTH.ok = false; viewAccount(); return; }
  if (!f.pass || f.pass.length < 6) { AUTH.msg = t.errWeak; AUTH.ok = false; viewAccount(); return; }
  if (AUTH.mode === 'up' && f.pass2 !== f.pass) { AUTH.msg = t.errPassMatch; AUTH.ok = false; viewAccount(); return; }
  AUTH.busy = true; AUTH.msg = t.working; AUTH.ok = true; viewAccount();
  var p = AUTH.mode === 'up' ? doSignUp(f.email, f.pass, f.name) : doSignIn(f.email, f.pass);
  p.then(function () {
    AUTH.busy = false; AUTH.msg = ''; AUTH.ok = false;
    setProvider('password');
    updateAuthUI(); render(); route();
  }).catch(function (err) {
    AUTH.busy = false; AUTH.ok = false;
    AUTH.msg = authErr(String(err.message || err));
    viewAccount();
  });
}
function submitReset() {
  var f = readForm(), t = T();
  if (!f.email) { AUTH.msg = t.errBadEmail; AUTH.ok = false; viewAccount(); return; }
  AUTH.busy = true; AUTH.msg = t.working; AUTH.ok = true; viewAccount();
  doReset(f.email).then(function () {
    AUTH.busy = false; AUTH.ok = true; AUTH.msg = t.resetSent; viewAccount();
  }).catch(function (err) {
    AUTH.busy = false; AUTH.ok = false; AUTH.msg = authErr(String(err.message || err)); viewAccount();
  });
}

/* ---------- my lists ---------- */
function listsHtml() {
  var t = T();
  var ids = (DOC && DOC.lists) ? DOC.lists : (state.list || []);
  var items = ids.map(function (id) { return byId(id) || TCACHE[id]; }).filter(Boolean);
  var head = '<div class="lbl" style="margin-top:16px"><b>' + esc(t.listsLabel) + '</b>' +
    (items.length ? ' <span class="chip" style="pointer-events:none">' + esc(num(items.length)) + '</span>' : '') + '</div>';
  if (!items.length) {
    return head + '<div class="frame state" style="margin-top:12px"><span class="kick">EMPTY</span><b>' + esc(t.listsEmpty) +
      '</b><p>' + esc(t.listsEmptyLine) + '</p><a class="btn ghost" href="' + L('/') + '">' + esc(t.backHome) + '</a></div>';
  }
  var cards = items.map(function (it) {
    return '<div class="card3">' +
        '<a href="' + titleHref(it) + '"><span class="art">' + (it.cover ? '<img src="' + esc(it.cover) + '" alt="' + esc(name(it)) + '" loading="lazy" width="300" height="450">' : '') + '</span>' +
          '<span class="nm">' + esc(name(it)) + '</span></a>' +
        '<button class="rm" type="button" data-act="list" data-id="' + esc(it.id) + '" aria-label="' + esc(t.remove + ' ' + name(it)) + '">' +
          '<svg class="ico" aria-hidden="true"><use href="#i-x"/></svg><span>' + esc(t.remove) + '</span></button>' +
      '</div>';
  }).join('');
  return head + '<div class="grid3" style="margin-top:12px">' + cards + '</div>';
}
function viewLists() {
  pruneStale();
  $('view-lists').innerHTML = listsHtml();
}
function updateAuthUI() {
  var b = $('user-btn');
  if (!b) return;
  var on = !!ME.uid;
  b.classList.toggle('on', on);
  b.setAttribute('aria-label', on ? displayName() : T().accountLabel);
  paintBell();
  var ph = on ? photoShown() : '';
  $('user-mark').innerHTML = !on
    ? '<svg class="ico" aria-hidden="true"><use href="#i-user"/></svg>'
    : ph ? '<img class="ini-img" src="' + esc(ph) + '" alt="">'
    : '<span class="ini">' + esc(displayName().trim().charAt(0).toUpperCase()) + '</span>';
}

/* ---------- page title + share card ---------- */
var META0 = { title: 'كادر / KADER', desc: 'كادر: منصة مانجا عربية. KADER: an Arabic manga library.' };
function setMeta(title, desc) {
  document.title = title || META0.title;
  var put = function (sel, val) {
    var e = document.querySelector(sel);
    if (e) e.setAttribute('content', val);
  };
  put('meta[property="og:title"]', title || 'كادر — KADER');
  put('meta[name="twitter:title"]', title || 'كادر — KADER');
  put('meta[property="og:description"]', desc || META0.desc);
  put('meta[name="twitter:description"]', desc || META0.desc);
  put('meta[name="description"]', desc || META0.desc);
}

/* ---------- routing ---------- */
function setView(name) {
  document.body.setAttribute('data-view', name);
  show('main', name === 'home');
  show('view-title', name === 'title');
  show('view-lists', name === 'lists');
  show('view-account', name === 'account');
  show('view-user', name === 'user');
  show('view-following', name === 'following');
  show('view-notifs', name === 'notifications');
  show('view-followers', name === 'followers');
  show('view-settings', name === 'settings');
  show('view-explore', name === 'explore');
  show('view-search', name === 'search');
  show('view-admin', name === 'admin');
  if (name !== 'read' && RD) { RD = null; $('rd-pages').innerHTML = ''; }
}
function route() {
  /* a real title path wins only on a cold open; once there is a hash, the hash is the route */
  var hh = String(location.hash || '');
  var r = (!hh || hh === '#' || hh === '#/') ? (pathRoute() || parseRoute()) : parseRoute();
  if (r.lang) state.lang = r.lang;
  applyLang();
  renderNav();
  if (r.view === 'home') {
    if (r.genre) state.genre = r.genre;
    setMeta(null, null);
    setView('home');
    if (!state.loaded) load(); else render();
    if (r.anchor) {
      var el = $(r.anchor);
      if (el && !el.hasAttribute('hidden')) setTimeout(function () { el.scrollIntoView({ block: 'start' }); }, 30);
    }
  } else if (r.view === 'title') {
    setView('title');
    viewTitle(r.id);
  } else if (r.view === 'read') {
    setView('read');
    viewReader(r.id, r.ch);
  } else if (r.view === 'lists') {
    setView('lists');
    viewLists();
  } else if (r.view === 'account') {
    setView('account');
    viewAccount();
  } else if (r.view === 'user') {
    setMeta(T().profTitle, T().profTitle);
    setView('user');
    viewUser(r.id);
  } else if (r.view === 'followers') {
    setMeta(T().followersTitle, T().followersTitle);
    setView('followers');
    viewFollowers();
  } else if (r.view === 'notifications') {
    setMeta(T().notifTitle, T().notifTitle);
    setView('notifications');
    viewNotifications();
  } else if (r.view === 'following') {
    setMeta(T().followTitle, T().followTitle);
    setView('following');
    viewFollowing();
  } else if (r.view === 'settings') {
    setMeta(T().usTitle, T().usTitle);
    setView('settings');
    viewSettings();
  } else if (r.view === 'explore') {
    state.ex = r.ex || { genre: '', status: '', sort: 'update' };
    setMeta(T().exploreTitle, T().exploreDesc);
    setView('explore');
    if (!state.loaded && !state.failed) load(); else viewExplore();
  } else if (r.view === 'search') {
    state.sq = r.sq || '';
    setMeta(T().searchTitle, T().searchDesc);
    setView('search');
    if (!state.loaded && !state.failed) load(); else viewSearch();
  } else if (r.view === 'admin') {
    setMeta(T().adminTitle, T().adminTitle);
    setView('admin');
    if (!state.loaded && !state.failed) load(); else viewAdmin();
  }
  closeChSheet();
  canon(r);
}
function renderActive() {
  var r = parseRoute();
  if (r.view === 'title') viewTitle(r.id, true);
  else if (r.view === 'read') viewReader(r.id, r.ch, true);
  else if (r.view === 'lists') viewLists();
  else if (r.view === 'account') viewAccount();
  else if (r.view === 'settings') viewSettings();
  else if (r.view === 'explore') viewExplore();
  else if (r.view === 'search') viewSearch();
  else if (r.view === 'admin') viewAdmin();
}
function openReader(id) {
  getChapters(id).then(function (chs) {
    if (!chs.length) { toast(T().noChapters); go(titleHref(id)); return; }
    var last = lastFor(id), num = null;
    if (last && findChapter(chs, String(last.chapter))) num = String(last.chapter);
    if (!num) num = chs[0].num;
    go(L('/read/' + encodeURIComponent(id) + '/' + encodeURIComponent(num)));
  }).catch(function () { toast(T().noChapters); });
}
function go(hash) {
  /* callers pass L('/...'), which is a full url: keep only the fragment */
  var h = String(hash || '');
  var i = h.indexOf('#');
  if (i > -1) h = h.slice(i);
  if (!h) return;
  if (String(location.hash) === h) route(); else location.hash = h;
}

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
function saveCommentEdit(cid) {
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

/* ---------- stage 19: reports ----------
   The collection is reports/, the one the SRS already names, so nothing is
   forked. Any signed-in member files one; only مسئول reads them back, which is
   also what keeps the reporter's identity private. */
var REPORTED = {};
try { REPORTED = JSON.parse(localStorage.getItem('kader.reported') || '{}') || {}; } catch (e) { REPORTED = {}; }
var REP = { list: [], busy: true, fail: false };
/* the collection the project already has, not a parallel one */
var REPORTS = 'bug_reports';
function formBox(html, okLabel, cancelLabel, done) {
  MODAL = { done: done, ok: okLabel, cancel: cancelLabel };
  MODAL_BACK = document.activeElement;
  var t = T();
  $('modal-title').textContent = t.repTitle;
  $('modal-body').innerHTML = html;
  $('modal-acts').innerHTML =
    '<button class="btn ghost" type="button" id="modal-no">' + esc(cancelLabel || t.adminCancel) + '</button>' +
    '<button class="btn solid" type="button" id="modal-yes">' + esc(okLabel) + '</button>';
  $('modal').setAttribute('data-open', '1');
}
function reportFormHtml() {
  var t = T();
  var reasons = [['insult', t.repInsult], ['rights', t.repRights], ['data', t.repData], ['other', t.repOther]];
  return '<div class="repform">' +
    '<span class="setlbl">' + esc(t.repReason) + '</span>' +
    '<div class="rep-opts">' + reasons.map(function (r, i) {
      return '<label class="rep-opt"><input type="radio" name="rep" value="' + r[0] + '"' + (i === 0 ? ' checked' : '') + '>' +
        '<span>' + esc(r[1]) + '</span></label>';
    }).join('') + '</div>' +
    '<div class="field" style="margin-top:12px"><label for="rep-note">' + esc(t.repNote) + '</label>' +
      '<textarea id="rep-note" rows="3" maxlength="300"></textarea></div>' +
  '</div>';
}
function openCommentReport(cid) {
  var t = T();
  if (!ME.uid) { toast(t.repSignIn); location.hash = '#/' + state.lang + '/account'; return; }
  if (blockedNow()) { toast(blockedNote()); return; }
  if (REPORTED['c:' + cid]) { toast(t.repAlreadyC); return; }
  var c = null;
  for (var i = 0; i < CMT.list.length; i++) if (CMT.list[i].id === cid) c = CMT.list[i];
  if (!c) return;
  formBox(reportFormHtml(), t.repSend, t.adminCancel, function () {
    var picked = document.querySelector('input[name="rep"]:checked');
    var note = document.getElementById('rep-note');
    var tt = byId(CMT.id) || {};
    fsCreate(REPORTS, {
      uid: fstr(ME.uid),
      titleId: fstr(CMT.id),
      titleName: fstr(state.lang === 'en' ? (tt.en || tt.ar || '') : (tt.ar || tt.en || '')),
      commentId: fstr(cid),
      commentText: fstr(String(c.text || '').slice(0, 240)),
      commentUid: fstr(c.uid || ''),
      reason: fstr(picked ? picked.value : 'other'),
      note: fstr(note ? String(note.value || '').slice(0, 300) : ''),
      at: fstr(new Date().toISOString()),
      status: fstr('open')
    }).then(function () {
      REPORTED['c:' + cid] = true;
      try { localStorage.setItem('kader.reported', JSON.stringify(REPORTED)); } catch (e) {}
      toast(t.repDone);
    }).catch(function (e) { toast(t.repFail + ' ' + String((e && e.message) || e)); });
  });
}
function openReport(titleId) {
  var t = T();
  if (!ME.uid) { toast(t.repSignIn); location.hash = '#/' + state.lang + '/account'; return; }
  if (blockedNow()) { toast(blockedNote()); return; }
  if (REPORTED[titleId]) { toast(t.repAlready); return; }
  formBox(reportFormHtml(), t.repSend, t.adminCancel, function () { submitReport(titleId); });
}
function submitReport(titleId) {
  var t = T();
  var picked = document.querySelector('input[name="rep"]:checked');
  var note = document.getElementById('rep-note');
  var tt = byId(titleId) || {};
  var fields = {
    uid: fstr(ME.uid),
    titleId: fstr(titleId),
    titleName: fstr(state.lang === 'en' ? (tt.en || tt.ar || '') : (tt.ar || tt.en || '')),
    reason: fstr(picked ? picked.value : 'other'),
    note: fstr(note ? String(note.value || '').slice(0, 300) : ''),
    at: fstr(new Date().toISOString()),
    status: fstr('open')
  };
  fsCreate(REPORTS, fields).then(function () {
    REPORTED[titleId] = true;
    try { localStorage.setItem('kader.reported', JSON.stringify(REPORTED)); } catch (e) {}
    toast(t.repDone);
  }).catch(function (e) {
    toast(t.repFail + ' ' + String((e && e.message) || e));
  });
}
function reasonLabel(r) {
  var t = T();
  return r === 'insult' ? t.repInsult : r === 'rights' ? t.repRights : r === 'data' ? t.repData : t.repOther;
}
function loadReports() {
  REP.busy = true;
  return listDocs(REPORTS).then(function (rows) {
    REP.list = rows.map(function (r) {
      var f = r.data.fields || {}, o = { id: r.id };
      Object.keys(f).forEach(function (k) { o[k] = f[k].stringValue || (f[k].booleanValue ? true : ''); });
      return o;
    }).sort(function (a, b) { return String(b.at || '').localeCompare(String(a.at || '')); });
    REP.busy = false; REP.fail = false;
    return REP.list;
  }).catch(function () { REP.busy = false; REP.fail = true; return []; });
}
function openReports() { return REP.list.filter(function (r) { return r.status !== 'resolved'; }).length; }
function repRowsHtml() {
  var t = T();
  if (REP.busy) return '<div class="skelgrid">' + [0, 1].map(function () { return '<div class="urow skel"><i></i></div>'; }).join('') + '</div>';
  if (REP.fail) return '<div class="frame state" style="margin-top:12px"><span class="kick">ERR</span><b>' + esc(t.reportsFail) + '</b></div>';
  if (!REP.list.length) return '<div class="frame state" style="margin-top:12px"><span class="kick">EMPTY</span><b>' + esc(t.reportsEmpty) + '</b><p>' + esc(t.reportsEmptyLine) + '</p></div>';
  return '<div class="replist">' + REP.list.map(function (r) {
    var person = (REP.people && REP.people[r.uid]) || null;
    var who = (person && person.name) || t.repUnknown;
    var ini = String(who).trim().charAt(0).toUpperCase() || '?';
    var photo = person && person.photoUrl ? person.photoUrl : '';
    var known = r.titleId && state.loaded && !state.failed ? byId(r.titleId) : null;
    var titleName = r.titleName || (known ? name(known) : '');
    var gone = !!(r.titleId && state.loaded && !state.failed && !known);
    return '<div class="rep-row' + (r.status === 'resolved' ? ' done' : '') + '">' +
      '<div class="rep-who">' +
        '<span class="av' + (photo ? ' has' : '') + '"' + (r.uid ? ' title="' + esc(r.uid) + '"' : '') + '>' +
          (photo ? '<img src="' + esc(photo) + '" alt="">' : esc(ini)) + '</span>' +
        '<span class="rep-wn"><b>' + esc(who) + (person && person.handle ? '<span class="hnd" dir="ltr">@' + esc(person.handle) + '</span>' : '') + '</b>' +
          '<small>' + esc(reasonLabel(r.reason)) + ' · <span class="n">' + esc(String(r.at || '').slice(0, 10)) + '</span></small></span>' +
        (r.status === 'resolved' ? '<span class="rl">' + esc(t.reportsResolved) + '</span>' : '') +
      '</div>' +
      (titleName || gone
        ? '<div class="rep-t">' + (titleName ? esc(titleName) : '') +
          (gone ? (titleName ? ' ' : '') + '<span class="rl rl-ban">' + esc(t.notifTitleGone) + '</span>' : (titleName ? '' : esc('—'))) + '</div>'
        : '') +
      (r.commentText ? '<p class="rep-quote">' + esc(r.commentText) + '</p>' : '') +
      (r.note ? '<p class="rep-note">' + esc(r.note) + '</p>' : '') +
      '<div class="rep-acts">' +
        (r.status === 'resolved' ? '' : '<button class="btn ghost sm" type="button" data-repres="' + esc(r.id) + '">' + esc(t.reportsResolve) + '</button>') +
        '<button class="btn ghost sm danger" type="button" data-repdel="' + esc(r.id) + '">' + esc(t.reportsDelete) + '</button>' +
      '</div></div>';
  }).join('') + '</div>';
}
function loadReportPeople() {
  REP.people = REP.people || {};
  var uids = {};
  REP.list.forEach(function (r) { if (r.uid && !REP.people[r.uid]) uids[r.uid] = true; });
  var list = Object.keys(uids);
  if (!list.length) return Promise.resolve(REP.people);
  return Promise.all(list.map(function (u) {
    return getUser(u).then(function (p) { REP.people[u] = p || { name: '', photoUrl: '' }; },
                           function () { REP.people[u] = { name: '', photoUrl: '' }; });
  })).then(function () { return REP.people; });
}
function viewAdminReports() {
  var box = $('view-admin'), t = T();
  if (!box) return;
  if (!isAdmin()) { box.innerHTML = adminGateHtml(); return; }
  box.innerHTML = '<a class="back" href="' + L('/admin') + '">' +
      '<svg class="ico flip" aria-hidden="true"><use href="#i-chev"/></svg>' + esc(t.adminTitle) + '</a>' +
    '<div class="lbl" style="margin-top:16px"><b>' + esc(t.reportsTitle) + '</b>' +
      '<span class="chip" style="pointer-events:none">' + esc(num(openReports())) + '</span></div>' +
    '<div id="rep-rows" style="margin-top:12px">' + repRowsHtml() + '</div>';
  loadReports().then(function () {
    return loadReportPeople();
  }).then(function () {
    var rows = $('rep-rows');
    if (rows) rows.innerHTML = repRowsHtml();
    var chip = box.querySelector('.lbl .chip');
    if (chip) chip.textContent = num(openReports());
    paintReportsLink();
  });
}
function resolveReport(id) {
  fsPatch(REPORTS + '/' + encodeURIComponent(id), { status: fStr('resolved') }, ['status']).then(function () {
    for (var i = 0; i < REP.list.length; i++) if (REP.list[i].id === id) REP.list[i].status = 'resolved';
    var rows = $('rep-rows'); if (rows) rows.innerHTML = repRowsHtml();
    paintReportsLink();
    toast(T().reportsDone);
  }).catch(function (e) { toast(String((e && e.message) || e)); });
}
function deleteReport(id) {
  fsDelete(REPORTS + '/' + encodeURIComponent(id)).then(function () {
    REP.list = REP.list.filter(function (r) { return r.id !== id; });
    var rows = $('rep-rows'); if (rows) rows.innerHTML = repRowsHtml();
    paintReportsLink();
    toast(T().reportsDeleted);
  }).catch(function (e) { toast(String((e && e.message) || e)); });
}
function paintReportsLink() {
  var n = openReports();
  var el = $('rep-n-chip');
  if (el) {
    if (n > 0) { el.removeAttribute('hidden'); el.textContent = String(n); } else el.setAttribute('hidden', '');
  }
  var head = document.querySelector('#view-admin .lbl .chip');
  if (head && document.body.getAttribute('data-view') === 'admin') head.textContent = num(n);
}

/* ---------- likes and comments ---------- */
var CMT = { id: '', list: [], busy: false, fail: false, draft: '', editing: '', reply: null, open: {} };
function mapComment(doc) {
  var f = doc.fields || {}, o = {}, k;
  for (k in f) o[k] = fieldVal(f[k]);
  o.id = String(doc.name || '').split('/').pop();
  o.likes = isArr(o.likes) ? o.likes : [];
  return o;
}
function commentsUrl(id) {
  return fsDocs('titles/' + encodeURIComponent(id) + '/comments') + '?pageSize=50&key=' + encodeURIComponent(FIREBASE.apiKey);
}
function loadComments(id) {
  CMT = { id: id, list: [], busy: true, fail: false, draft: CMT.id === id ? CMT.draft : '', editing: '', reply: CMT.id === id ? CMT.reply : null, open: CMT.id === id ? CMT.open : {} };
  renderComments();
  fsGet(commentsUrl(id)).then(function (j) {
    if (CMT.id !== id) return;
    CMT.list = (j.documents || []).map(mapComment).sort(function (a, b) {
      return String(b.at || '').localeCompare(String(a.at || ''));
    });
    CMT.busy = false;
    renderComments();
  }, function () {
    if (CMT.id !== id) return;
    CMT.busy = false; CMT.fail = true;
    renderComments();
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
function renderComments() {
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
function toggleTitleLike(id) {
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
function toggleCommentLike(cid) {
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
function postReply() {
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
function postComment() {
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
function deleteComment(cid) {
  confirmBox({
    title: T().cmtDelQ, body: T().cmtDelLine, ok: T().cmtDelete, danger: true, done: function () {
      fsDelete('titles/' + encodeURIComponent(CMT.id) + '/comments/' + encodeURIComponent(cid)).then(function () {
        CMT.list = CMT.list.filter(function (c) { return c.id !== cid; });
        renderComments();
      }, function () { toast(T().cmtFail); });
    }
  });
}

function viewTitle(addr, keepScroll) {
  var box = $('view-title');
  if (!byId(addr) && !TCACHE[addr]) {
    /* changed (build 34): the address may be a slug, and on a cold open the list it
       is resolved against has not arrived yet. Wait for it before calling the key
       missing, and let only the newest view answer. */
    var seq = ++VIEW_SEQ;
    if (!keepScroll) box.innerHTML = '<div class="frame state"><span class="kick">' + esc(T().loading) + '</span></div>';
    titleKeyReady(addr).then(function (id) {
      if (seq !== VIEW_SEQ) return;
      if (!id) { box.innerHTML = goneCardHtml(false); return; }
      viewTitle(id, keepScroll);
    }, function () {});
    return;
  }
  var id = addr;
  var mine = ++VIEW_SEQ;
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

/* ---------- the reader's preferences ----------
   Three settings, kept on this device, and the reader really honours them:
   the page box (width / height / medium), one page at a time with scroll
   snapping, and which side of a page moves the story forward. */
/* build 30: three ways to read, and the choice is kept per title. webtoon is one
   long strip, vertical is one page per screen scrolling down, rtl is the horizontal
   manga order where the first page sits on the right. */
var RD_MODES = ['webtoon', 'vertical', 'rtl'];
var RDS = { dir: 'rtl', size: 'width', mode: 'vertical' };
var RDS_OK = { dir: ['rtl', 'ltr'], size: ['width', 'height', 'medium'], mode: RD_MODES };
var OLD_MODES = { scroll: 'vertical', page: 'rtl' };
function loadReaderSet() {
  var j = lsJSON('kader.rd', {}, isObj), k;
  for (k in RDS) {
    var v = j[k];
    if (k === 'mode' && OLD_MODES[v]) v = OLD_MODES[v];
    if (typeof v === 'string' && RDS_OK[k].indexOf(v) > -1) RDS[k] = v;
  }
}
function rdTitleMap() { return lsJSON('kader.rdt', {}, isObj); }
function rdModeFor(id) {
  var m = rdTitleMap()[id];
  return RD_MODES.indexOf(m) > -1 ? m : RDS.mode;
}
function applyReaderSet() {
  var d = document.documentElement;
  d.setAttribute('data-rd-dir', RDS.dir);
  d.setAttribute('data-rd-size', RDS.size);
  d.setAttribute('data-rd-mode', (RD && RD.mode) || RDS.mode);
  try { localStorage.setItem('kader.rd', JSON.stringify(RDS)); } catch (e) {}
}
/* the mode belongs to the title: switch it in one title and the others keep theirs */
function setRdMode(mode) {
  if (RD_MODES.indexOf(mode) < 0 || !RD) return;
  document.documentElement.removeAttribute('data-rd-auto');
  RD.mode = mode;
  var m = rdTitleMap(); m[RD.id] = mode;
  try { localStorage.setItem('kader.rdt', JSON.stringify(m)); } catch (e) {}
  applyReaderSet();
  autoStop();
  restorePage(RD.page || 1);
  rdSheet();
}
/* the page that fills most of the screen right now */
function rdPageAt() {
  var box = $('rd-pages'), imgs = box.children, i;
  /* manga order scrolls sideways, so the page that fills the screen is the one
     nearest the middle of the strip, not the one above the middle of the window */
  if (RD && RD.mode === 'rtl') {
    var mid = box.getBoundingClientRect().left + box.clientWidth / 2, best = 1, bestD = Infinity;
    for (i = 0; i < imgs.length; i++) {
      var r = imgs[i].getBoundingClientRect();
      var d = Math.abs((r.left + r.width / 2) - mid);
      if (d < bestD) { bestD = d; best = i + 1; }
    }
    return best;
  }
  var line = window.innerHeight * 0.45, idx = 1;
  for (i = 0; i < imgs.length; i++) if (imgs[i].getBoundingClientRect().top <= line) idx = i + 1;
  return idx;
}
function rdTurn(step) {
  if (!RD) return;
  var imgs = $('rd-pages').children;
  if (!imgs.length) return;
  var cur = Math.max(1, Math.min(imgs.length, rdPageAt()));
  var to = Math.max(1, Math.min(imgs.length, cur + step));
  if (to === cur) return;
  if (RD.mode === 'rtl') {
    var box = $('rd-pages'), r = imgs[to - 1].getBoundingClientRect(), br = box.getBoundingClientRect();
    box.scrollLeft += (r.left - br.left) - (br.width - r.width) / 2;
  } else {
    imgs[to - 1].scrollIntoView({ block: 'start', inline: 'start' });
  }
  RD.page = to;
  $('rd-count').textContent = to + ' / ' + RD.total;
  saveProgress();
}
/* build 30: auto-scroll, for the two vertical modes only. It stops the moment a
   finger touches the page or the wheel moves, and picks up from wherever it stopped. */
var AUTO = { on: false, speed: 45, raf: 0, last: 0 };
function autoTick(ts) {
  if (!AUTO.on) return;
  var dt = AUTO.last ? Math.min(64, ts - AUTO.last) : 16;
  AUTO.last = ts;
  var before = window.pageYOffset;
  window.scrollBy(0, (AUTO.speed * dt) / 1000);
  if (window.pageYOffset === before) { autoStop(); return; }
  AUTO.raf = requestAnimationFrame(autoTick);
}
function autoStart() {
  if (AUTO.on || !RD) return;
  /* snapping is what makes a page-by-page mode feel like a page, and it is also what
     turns a 0.7px scroll step into a full-page jump. While auto-scroll runs, the
     reader scrolls freely; the snap comes back when the mode or the chapter changes. */
  document.documentElement.setAttribute('data-rd-auto', '1');
  AUTO.on = true; AUTO.last = 0;
  AUTO.raf = requestAnimationFrame(autoTick);
  rdSheet();
}
function autoStop() {
  if (!AUTO.on) return;
  AUTO.on = false;
  try { cancelAnimationFrame(AUTO.raf); } catch (e) {}
  var sh = $('rdsheet');
  if (sh && sh.getAttribute('data-open') === '1') rdSheet();
}
function autoSpeed(d) {
  AUTO.speed = Math.max(10, Math.min(200, AUTO.speed + d));
  try { localStorage.setItem('kader.rdspeed', String(AUTO.speed)); } catch (e) {}
  rdSheet();
}
/* build 30: a bookmark inside the chapter. Kept on this device, per title and
   chapter, so it works signed out too. */
function bmMap() { return lsJSON('kader.bm', {}, isObj); }
function bmKey() { return RD ? RD.id + '/' + RD.ch.num : ''; }
function bmGet() { var m = bmMap(); return (RD && m[bmKey()]) || null; }
function bmSet() {
  if (!RD) return;
  var m = bmMap();
  m[bmKey()] = { page: Math.max(1, RD.page || 1), at: Date.now() };
  try { localStorage.setItem('kader.bm', JSON.stringify(m)); } catch (e) {}
  toast(T().bmSaved);
  rdSheet();
}
function bmClear() {
  if (!RD) return;
  var m = bmMap();
  delete m[bmKey()];
  try { localStorage.setItem('kader.bm', JSON.stringify(m)); } catch (e) {}
  rdSheet();
}
function bmGo() {
  var b = bmGet();
  if (!b || !RD) return;
  restorePage(b.page);
  toast(T().bmAt.replace('{p}', String(b.page)));
}
function rdSheetHtml() {
  var t = T(), mode = (RD && RD.mode) || RDS.mode, bm = bmGet();
  var modes = [['webtoon', t.rdmWebtoon], ['vertical', t.rdmVertical], ['rtl', t.rdmRtl]];
  var html = '<div class="lbl"><b>' + esc(t.rdModeTitle) + '</b></div>' +
    '<div class="seg">' + modes.map(function (m) {
      var on = mode === m[0];
      return '<button class="seg-b' + (on ? ' on' : '') + '" type="button" data-rdm="' + esc(m[0]) +
        '" aria-pressed="' + (on ? 'true' : 'false') + '">' + esc(m[1]) + '</button>';
    }).join('') + '</div>' +
    '<p class="upmsg dim">' + esc(t.rdModeNote) + '</p>';
  if (mode === 'webtoon' || mode === 'vertical') {
    html += '<div class="lbl sec"><b>' + esc(t.rdAutoTitle) + '</b></div>' +
      '<div class="rdauthor">' +
        '<button class="btn ' + (AUTO.on ? 'solid' : 'ghost') + ' sm" type="button" data-rdauto="' +
          (AUTO.on ? 'off' : 'on') + '">' + esc(AUTO.on ? t.rdAutoStop : t.rdAutoStart) + '</button>' +
        '<button class="btn ghost sm" type="button" data-rdspd="-10" aria-label="-">&minus;</button>' +
        '<span class="n" dir="ltr">' + esc(String(AUTO.speed)) + '</span>' +
        '<button class="btn ghost sm" type="button" data-rdspd="10" aria-label="+">+</button>' +
      '</div><p class="upmsg dim">' + esc(t.rdAutoNote) + '</p>';
  }
  html += '<div class="lbl sec"><b>' + esc(t.bmTitle) + '</b></div>' +
    (bm
      ? '<p class="upmsg">' + esc(t.bmAt.replace('{p}', String(bm.page))) + '</p>' +
        '<div class="rdauthor"><button class="btn solid sm" type="button" data-bmgo="1">' + esc(t.bmGo) + '</button>' +
        '<button class="btn ghost sm" type="button" data-bmclear="1">' + esc(t.bmClear) + '</button></div>'
      : '<p class="upmsg dim">' + esc(t.bmNone) + '</p>') +
    '<button class="btn ghost sm" type="button" data-bmset="1" style="margin-top:8px">' + esc(t.bmSet) + '</button>';
  return html;
}
function rdSheet() {
  var body = $('rdsheet-body');
  if (!body) return;
  body.innerHTML = rdSheetHtml();
  var h = $('rdsheet-title');
  if (h) h.textContent = T().rdSheetTitle;
}
function openRdSheet() {
  if (!RD) return;
  rdSheet();
  $('rdsheet').setAttribute('data-open', '1');
}
function closeRdSheet() {
  var el = $('rdsheet');
  if (el) el.setAttribute('data-open', '0');
}
function setChrome(on) {
  if (!RD) return;
  RD.chrome = on;
  $('rdtop').classList.toggle('off', !on);
  $('rd-count').classList.toggle('off', !on);
}
function saveProgress() {
  if (!RD || !RD.ch) return;
  clearTimeout(RD.saveT);
  RD.saveT = setTimeout(function () {
    if (!RD || !RD.ch) return;
    var rec = { id: RD.id, title: name(RD.t), cover: RD.t.cover || '', chapter: RD.ch.num, page: RD.page || 1, total: RD.total || 0, at: Date.now() };
    try { localStorage.setItem('kader.last', JSON.stringify(rec)); } catch (e) {}
    setRead(RD.id, RD.ch.num, RD.page || 1);
    if (ME.uid) {
      DOC = DOC || {}; DOC.progress = DOC.progress || {};
      DOC.progress[RD.id] = { chapter: RD.ch.num, page: RD.page || 1, total: RD.total || 0, at: rec.at };
      syncDoc();
    }
  }, 300);
}
/* added (build 30): keep the pages just ahead and just behind already fetching, so
   turning a page does not wait on the network. Everything else stays lazy. */
function rdPreload() {
  if (!RD) return;
  var imgs = $('rd-pages').children, cur = RD.page || 1, i;
  for (i = 0; i < imgs.length; i++) {
    var near = i >= cur - 3 && i <= cur + 2;
    if (near && imgs[i].getAttribute('loading') === 'lazy') imgs[i].removeAttribute('loading');
  }
}
function rdScroll() {
  if (!RD || document.body.getAttribute('data-view') !== 'read') return;
  /* the manga strip scrolls inside its own box, so progress and the page number
     come from that box, not from the window */
  if (RD.mode === 'rtl') {
    var bx = $('rd-pages');
    if (bx) {
      var maxX = bx.scrollWidth - bx.clientWidth;
      var px = maxX > 0 ? Math.min(1, Math.max(0, Math.abs(bx.scrollLeft) / maxX)) : 0;
      $('rd-prog').style.width = (px * 100).toFixed(2) + '%';
      var ix = rdPageAt();
      if (ix && ix !== RD.page) {
        RD.page = ix;
        $('rd-count').textContent = ix + ' / ' + RD.total;
        saveProgress();
        rdPreload();
      }
    }
    return;
  }
  var y = window.pageYOffset || document.documentElement.scrollTop || 0;
  var max = document.documentElement.scrollHeight - window.innerHeight;
  var pct = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
  $('rd-prog').style.width = (pct * 100).toFixed(2) + '%';
  var imgs = $('rd-pages').children, line = window.innerHeight * 0.45, idx = 0;
  for (var i = 0; i < imgs.length; i++) {
    if (imgs[i].getBoundingClientRect().top <= line) idx = i + 1;
  }
  if (idx && idx !== RD.page) {
    RD.page = idx;
    $('rd-count').textContent = idx + ' / ' + RD.total;
    saveProgress();
    rdPreload();
  }
  var dy = y - RD.lastY;
  if (Math.abs(dy) > 8) {
    if (dy > 0 && y > 40) setChrome(false);
    else if (dy < 0) setChrome(true);
    RD.lastY = y;
  }
}
function restorePage(n) {
  var pages = $('rd-pages').children;
  if (!pages.length || n < 2 || n > pages.length) return;
  var tries = 0;
  var tick = function () {
    var el = pages[n - 1];
    if (!el) return;
    var top = el.getBoundingClientRect().top + (window.pageYOffset || 0);
    window.scrollTo(0, Math.max(0, top - 8));
    if (++tries < 12) setTimeout(tick, 140);
  };
  tick();
}
function viewReader(addr, chKey, keepScroll) {
  var box = $('rd-pages');
  if (!byId(addr) && !TCACHE[addr]) {
    /* changed (build 34): this is the cold shared-link case. The key is resolved
       against the title list, which has not arrived yet on a fresh tab, so the view
       waits for it instead of painting the 404 card over data still on its way. */
    var seq = ++VIEW_SEQ;
    if (!keepScroll) box.innerHTML = '<div class="frame state" style="margin:70px 16px 0"><span class="kick">' + esc(T().loading) + '</span></div>';
    titleKeyReady(addr).then(function (id) {
      if (seq !== VIEW_SEQ) return;
      if (!id) { box.innerHTML = goneCardHtml(true); return; }
      viewReader(id, chKey, keepScroll);
    }, function () {});
    return;
  }
  var id = addr;
  var mine = ++VIEW_SEQ;
  if (!keepScroll) box.innerHTML = '';
  Promise.all([getTitle(id), getChapters(id)]).then(function (res) {
    if (mine !== VIEW_SEQ) return;
    var t = res[0], chs = res[1], ch = findChapter(chs, chKey);
    moveToSlug(t);
    if (!ch) {
      box.innerHTML = '<div class="frame state" style="margin:70px 16px 0"><span class="kick">404</span><b>' + esc(T().chMissing) +
        '</b><p>' + esc(T().chMissingLine) + '</p><a class="btn ghost" href="' + titleHref(id) + '">' + esc(T().chaptersLabel) + '</a></div>';
      $('rd-name').innerHTML = '<b>' + esc(name(t)) + '</b><span>' + esc(T().chMissing) + '</span>';
      $('rd-nav').innerHTML = '';
      return;
    }
    var idx = chs.indexOf(ch), prev = idx > 0 ? chs[idx - 1] : null, next = idx < chs.length - 1 ? chs[idx + 1] : null;
    var saved = readState()[id] && readState()[id][ch.num];
    document.documentElement.removeAttribute('data-rd-auto');
    RD = { id: id, t: t, ch: ch, chs: chs, total: ch.pages.length, page: 0, lastY: 0, chrome: true, saveT: null,
      mode: rdModeFor(id) };
    applyReaderSet();
    $('rd-name').innerHTML = '<b>' + esc(name(t)) + '</b><span>' + esc(chLabel(ch)) + '</span>';
    $('rd-back').setAttribute('href', titleHref(id));
    $('rd-count').textContent = '1 / ' + (ch.pages.length || 0);
    $('rd-prog').style.width = '0%';
    setChrome(true);
    if (ch.pages.length) {
      box.innerHTML = ch.pages.map(function (u, i) {
        return '<img src="' + esc(u) + '" alt="" ' + (i < 2 ? '' : 'loading="lazy" ') + 'decoding="async">';
      }).join('');
      /* hold the page box at the first page's ratio so lazy pages do not jump the layout */
      var first = box.querySelector('img');
      var ratio = function () {
        if (first && first.naturalWidth && first.naturalHeight) {
          box.style.setProperty('--pgr', (first.naturalWidth / first.naturalHeight).toFixed(4));
          rdScroll();
        }
      };
      if (first) { if (first.complete) ratio(); else first.addEventListener('load', ratio); }
      RD.page = RD.page || 1;
      rdPreload();
    } else {
      box.innerHTML = '<div class="frame state" style="margin:70px 16px 0"><span class="kick">EMPTY</span><b>' + esc(T().noPages) +
        '</b><p>' + esc(T().noPagesLine) + '</p><a class="btn ghost" href="' + titleHref(id) + '">' + esc(T().chaptersLabel) + '</a></div>';
    }
    var nav = '';
    nav += prev ? '<a class="btn ghost" href="' + L('/read/' + encodeURIComponent(id) + '/' + encodeURIComponent(prev.num)) + '">' + esc(T().prevCh) + '</a>'
                 : '<span class="btn ghost off">' + esc(T().prevCh) + '</span>';
    nav += next ? '<a class="btn solid" href="' + L('/read/' + encodeURIComponent(id) + '/' + encodeURIComponent(next.num)) + '">' + esc(T().nextCh) + '</a>'
                : '<span class="btn ghost off">' + esc(T().nextCh) + '</span>';
    nav += '<button class="btn ghost" type="button" data-act="copy" data-path="/' + esc(state.lang) + '/read/' + esc(encodeURIComponent(id)) + '/' + esc(encodeURIComponent(ch.num)) + '">' +
      '<svg class="ico" aria-hidden="true"><use href="#i-copy"/></svg>' + esc(T().copyLink) + '</button>';
    nav += '<a class="btn ghost" href="' + titleHref(id) + '">' + esc(T().chaptersLabel) + '</a>';
    $('rd-nav').innerHTML = nav;
    setRead(id, ch.num, 1);
    if (!keepScroll) {
      window.scrollTo(0, 0);
      if (saved && saved > 1) restorePage(saved);
    }
    rdScroll();
  }).catch(function () {
    if (mine !== VIEW_SEQ) return;
    box.innerHTML = '<div class="frame state" style="margin:70px 16px 0"><span class="kick">OFFLINE</span><b>' + esc(T().errTitle) +
      '</b><p>' + esc(T().errLine) + '</p><a class="btn ghost" href="' + L('/') + '">' + esc(T().backHome) + '</a></div>';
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
function openChSheet() {
  renderChSheet();
  $('chsheet').setAttribute('data-open', '1');
}
function closeChSheet() {
  var el = $('chsheet');
  if (el) el.setAttribute('data-open', '0');
}

/* ============================================================
   native surfaces
   Nothing here may look like the browser's own UI: no system
   context menu on the app's controls, one confirm dialog in the
   site's frame, custom checkboxes and switches, a stepper instead
   of a number spinner, styled focus rings and scrollbars.
   ============================================================ */
var MODAL = null, MODAL_BACK = null;

/* ---------- the context menu ----------
   Suppressed on every control, so a long press on a card, a row, a button, a
   tab or a reader page does nothing. Left alone on reading text and inside
   fields, where the system menu is the only way to copy, select all, paste or
   share. */
/* Is the thing under the finger text the visitor is meant to select? The
   stylesheet already answers that: reading text is user-select:text, every
   control is user-select:none. Ask the same question here instead of keeping a
   second list, so a long press on a description, a title, a genre label, the
   chapter name or an empty-state line opens the system menu with copy, select
   all and share, while a press on a card, a row, a button, a tab, a dropdown,
   an upload control or the reader's pages stays a press. */
function textAt(el) {
  if (!el || !el.closest) return false;
  if (el.closest('input,textarea,select,[contenteditable="true"],[contenteditable=""]')) return true;
  var n = el, hops = 0;
  while (n && n.nodeType === 1 && n !== document.documentElement && hops++ < 12) {
    var cs = window.getComputedStyle(n);
    var us = cs.userSelect || cs.webkitUserSelect || '';
    if (us === 'text') return true;
    if (us === 'none') return false;
    n = n.parentElement;
  }
  return false;
}
function bindNative() {
  document.addEventListener('contextmenu', function (e) {
    /* touch only: on a fine pointer the browser menu stays, so a right-click
       can still open a card in a new tab */
    if (!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches)) return;
    if (textAt(e.target)) return;
    e.preventDefault();
  });
  document.addEventListener('selectstart', function (e) {
    /* a stray drag inside a control must not start a selection either */
    if (textAt(e.target)) return;
    e.preventDefault();
  });
}

/* ---------- one confirm dialog, in the site's frame ---------- */
function confirmBox(o) {
  MODAL = o || {};
  MODAL_BACK = document.activeElement;
  var t = T();
  $('modal-title').textContent = MODAL.title || t.confirmTitle;
  $('modal-body').innerHTML = '<p class="mtext">' + esc(MODAL.body || '') + '</p>' +
    (MODAL.detail ? '<p class="mdetail" dir="ltr">' + esc(MODAL.detail) + '</p>' : '');
  $('modal-acts').innerHTML =
    '<button class="btn ghost" type="button" id="modal-no">' + esc(MODAL.cancel || t.adminCancel) + '</button>' +
    '<button class="btn solid' + (MODAL.danger ? ' danger' : '') + '" type="button" id="modal-yes">' +
      esc(MODAL.ok || t.adminConfirm) + '</button>';
  var el = $('modal');
  el.setAttribute('data-open', '1');
  var no = $('modal-no');
  if (no) setTimeout(function () { try { no.focus({ preventScroll: true }); } catch (e) { no.focus(); } }, 30);
}
function closeModal(ok) {
  var el = $('modal');
  if (!el || el.getAttribute('data-open') !== '1') return;
  el.setAttribute('data-open', '0');
  var cb = MODAL && MODAL.done;
  MODAL = null;
  if (MODAL_BACK && MODAL_BACK.focus) { try { MODAL_BACK.focus({ preventScroll: true }); } catch (e) {} }
  MODAL_BACK = null;
  if (ok && cb) cb();
}
function bindModal() {
  var el = $('modal');
  if (!el) return;
  el.addEventListener('click', function (e) {
    if (e.target === el) { closeModal(false); return; }
    var b = e.target.closest ? e.target.closest('#modal-no,#modal-yes') : null;
    if (!b) return;
    e.preventDefault();
    closeModal(b.id === 'modal-yes');
  });
  document.addEventListener('keydown', function (e) {
    var open = el.getAttribute('data-open') === '1';
    if (!open) return;
    if (e.key === 'Escape') { e.preventDefault(); closeModal(false); return; }
    if (e.key !== 'Tab') return;
    var f = [].slice.call(el.querySelectorAll('button')).filter(function (b) { return !b.disabled; });
    if (!f.length) return;
    var i = f.indexOf(document.activeElement);
    e.preventDefault();
    if (e.shiftKey) f[i <= 0 ? f.length - 1 : i - 1].focus();
    else f[i === f.length - 1 || i < 0 ? 0 : i + 1].focus();
  });
}

/* ---------- skeletons ---------- */
function skelHtml(n) {
  var out = '';
  for (var i = 0; i < n; i++) out += '<div class="skel"><i></i></div>';
  return '<div class="grid3 skelgrid">' + out + '</div>';
}

/* ---------- the chapter number: a stepper, not a number spinner ---------- */
function stepNum(d) {
  var el = $('ch-num');
  if (!el) return;
  var v = parseInt(el.value, 10);
  if (isNaN(v)) v = 1;
  v = Math.max(1, Math.min(9999, v + d));
  el.value = String(v);
  ADX.dirty = true;
}
function bindStepper() {
  var box = $('view-admin');
  if (!box) return;
  box.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('[data-num]') : null;
    if (!b) return;
    e.preventDefault();
    stepNum(parseInt(b.getAttribute('data-num'), 10) || 0);
  });
  box.addEventListener('input', function (e) {
    var id = e.target && e.target.id;
    if (id === 'ch-num') {
      var v = String(e.target.value).replace(/[^\d]/g, '');
      if (v !== e.target.value) e.target.value = v;
    }
    if (id === 'ad-gq') filterGenres(e.target.value);
    ADX.dirty = true;
  });
  box.addEventListener('change', function (e) {
    var el = e.target;
    if (!el || !el.getAttribute) return;
    if (el.getAttribute('data-adg')) {
      var k = el.getAttribute('data-adg'), at = AD.genres.indexOf(k);
      if (el.checked && at < 0) AD.genres.push(k);
      if (!el.checked && at > -1) AD.genres.splice(at, 1);
      var gn = $('ad-gn'); if (gn) gn.textContent = String(AD.genres.length);
      ADX.dirty = true;
    }
    if (el.id === 'ad-feat') { AD.feat = !!el.checked; ADX.dirty = true; }
  });
}

/* ============================================================
   the dropdown: one control for every list of choices
   A native <select> opens the system picker, which is a grey dialog
   outside the site's design. This draws the list in the site's own
   frame instead, and keeps the closed control looking the same.
   ============================================================ */
var DDS = {}, DDOPENAT = 0;

/* opts: [{v, t}]; label is the small kicker above the control (may be '') */
function ddHtml(id, label, opts, val, extra) {
  var cur = null, i;
  for (i = 0; i < opts.length; i++) if (String(opts[i].v) === String(val)) cur = opts[i];
  if (!cur) cur = opts[0];
  DDS[id] = { opts: opts, val: String(val == null ? '' : val), cb: DDS[id] ? DDS[id].cb : null };
  return '<div class="dd' + (extra ? ' ' + extra : '') + '" data-dd="' + esc(id) + '">' +
    (label ? '<span class="dd-lab">' + esc(label) + '</span>' : '') +
    '<button class="dd-btn" type="button" id="ddb-' + esc(id) + '" aria-haspopup="listbox" aria-expanded="false" aria-controls="ddm-' + esc(id) + '">' +
      '<span class="dd-val">' + esc(cur ? cur.t : '') + '</span>' +
      '<svg class="ico" aria-hidden="true"><use href="#i-down"/></svg>' +
    '</button>' +
    '<div class="dd-menu" id="ddm-' + esc(id) + '" role="listbox" tabindex="-1" hidden>' +
      opts.map(function (o) {
        var on = String(o.v) === String(val);
        return '<div class="dd-opt' + (on ? ' on' : '') + '" role="option" data-ddopt="' + esc(o.v) + '"' +
          ' aria-selected="' + (on ? 'true' : 'false') + '" tabindex="-1">' +
          '<span class="dd-mk" aria-hidden="true"></span><span class="dd-t">' + esc(o.t) + '</span></div>';
      }).join('') +
    '</div></div>';
}
function ddOn(id, cb) { if (DDS[id]) DDS[id].cb = cb; }
function ddSet(id, val) {
  var s = DDS[id];
  if (!s) return;
  s.val = String(val);
  var box = document.querySelector('[data-dd="' + id + '"]');
  if (!box) return;
  var opts = box.querySelectorAll('.dd-opt'), i, o, on;
  for (i = 0; i < opts.length; i++) {
    o = opts[i];
    on = String(o.getAttribute('data-ddopt')) === s.val;
    o.classList.toggle('on', on);
    o.setAttribute('aria-selected', on ? 'true' : 'false');
    if (on) {
      var v = box.querySelector('.dd-val');
      if (v) v.textContent = o.querySelector('.dd-t').textContent;
    }
  }
}
function ddIsOpen(id) { var m = $('ddm-' + id); return !!(m && !m.hidden); }
function ddOpen(id) {
  ddCloseAll();
  var m = $('ddm-' + id), b = $('ddb-' + id);
  if (!m || !b) return;
  m.hidden = false;
  b.setAttribute('aria-expanded', 'true');
  var box = b.parentNode;
  if (box) box.classList.add('open');
  DDOPENAT = Date.now();
  var sel = m.querySelector('.dd-opt.on') || m.querySelector('.dd-opt');
  if (sel) { try { sel.focus({ preventScroll: true }); } catch (e) { sel.focus(); } }
  /* no room below: open upward instead of running off the screen */
  var r = m.getBoundingClientRect();
  if (r.bottom > window.innerHeight - 8 && r.top > window.innerHeight / 2) m.classList.add('up');
}
function ddClose(id) {
  var m = $('ddm-' + id), b = $('ddb-' + id);
  if (!m || m.hidden) return;
  m.hidden = true;
  m.classList.remove('up');
  if (b) {
    b.setAttribute('aria-expanded', 'false');
    if (b.parentNode) b.parentNode.classList.remove('open');
  }
}
function ddCloseAll() { for (var id in DDS) ddClose(id); }
function ddScrollClose() {
  if (Date.now() - DDOPENAT < 320) return;
  ddCloseAll();
}
function ddPick(id, val) {
  var s = DDS[id];
  if (!s) return;
  ddSet(id, val);
  ddClose(id);
  var b = $('ddb-' + id);
  if (b) b.focus();
  if (s.cb) s.cb(String(val));
}
function ddMove(id, dir) {
  var m = $('ddm-' + id);
  if (!m) return;
  var opts = [].slice.call(m.querySelectorAll('.dd-opt'));
  if (!opts.length) return;
  var at = opts.indexOf(document.activeElement);
  var to = at < 0 ? (dir > 0 ? 0 : opts.length - 1)
    : Math.min(opts.length - 1, Math.max(0, at + dir));
  opts[to].focus();
}
function ddType(id, ch) {
  var m = $('ddm-' + id);
  if (!m) return false;
  var want = normStr(ch);
  if (!want) return false;
  var opts = [].slice.call(m.querySelectorAll('.dd-opt'));
  var at = opts.indexOf(document.activeElement);
  for (var k = 1; k <= opts.length; k++) {
    var o = opts[(at + k) % opts.length];
    if (normStr(o.querySelector('.dd-t').textContent).charAt(0) === want.charAt(0)) {
      o.focus();
      return true;
    }
  }
  return false;
}
function bindDd() {
  document.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('.dd-btn') : null;
    if (b) {
      e.preventDefault();
      var id = b.parentNode.getAttribute('data-dd');
      if (ddIsOpen(id)) ddClose(id); else ddOpen(id);
      return;
    }
    var o = e.target.closest ? e.target.closest('.dd-opt') : null;
    if (o) {
      e.preventDefault();
      ddPick(o.closest('.dd').getAttribute('data-dd'), o.getAttribute('data-ddopt'));
      return;
    }
    ddCloseAll();
  });
  document.addEventListener('keydown', function (e) {
    var b = e.target.closest ? e.target.closest('.dd-btn') : null;
    if (b) {
      var id = b.parentNode.getAttribute('data-dd');
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        ddOpen(id);
        if (e.key === 'ArrowUp') ddMove(id, -1);
      }
      return;
    }
    var o = e.target.closest ? e.target.closest('.dd-opt') : null;
    if (!o) return;
    var did = o.closest('.dd').getAttribute('data-dd');
    if (e.key === 'ArrowDown') { e.preventDefault(); ddMove(did, 1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); ddMove(did, -1); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); ddPick(did, o.getAttribute('data-ddopt')); }
    else if (e.key === 'Escape') {
      e.preventDefault();
      ddClose(did);
      var bb = $('ddb-' + did);
      if (bb) bb.focus();
    } else if (e.key === 'Tab') { ddClose(did); }
    else if (e.key.length === 1) { if (ddType(did, e.key)) e.preventDefault(); }
  });
  window.addEventListener('scroll', ddScrollClose, { passive: true, capture: true });
}

/* ============================================================
   stage 4: the admin panel
   create / edit / delete a title, and its chapters, with the two
   images uploaded separately and the pages uploaded in order.
   The gate is the account's email, never a uid: the new Firebase
   account has a different uid from the old site's admin.
   ============================================================ */
var ADMIN_EMAIL = 'remysan102030@gmail.com';
var FS_DOCS = 'https://firestore.googleapis.com/v1/projects/' + FIREBASE.projectId +
              '/databases/(default)/documents';

var AD = null;                                  /* the draft on screen */
var ADX = { busy: false, msg: '', bad: false, del: '' };
var UPQ = [], UPRUN = 0, UPMAX = 3, UPKEY = 0;

function isAdmin() {
  return !!ME.uid && String(ME.email || '').toLowerCase() === ADMIN_EMAIL;
}
function fStr(v) { return { stringValue: String(v == null ? '' : v) }; }
function fInt(v) { return { integerValue: String(Math.round(Number(v) || 0)) }; }
function fBool(v) { return { booleanValue: !!v }; }
function fArr(a) {
  return { arrayValue: { values: (a || []).map(function (x) { return { stringValue: String(x) }; }) } };
}
function nowIso() { return new Date().toISOString(); }
function adMsg(msg, bad) {
  ADX.msg = msg || ''; ADX.bad = !!bad;
  var el = $('ad-msg');
  if (el) { el.className = 'msg' + (bad ? ' bad' : ''); el.textContent = ADX.msg; }
}
function chMsg(msg, bad) {
  var el = $('ch-msg');
  if (el) { el.className = 'msg' + (bad ? ' bad' : ''); el.textContent = msg || ''; }
}

/* ---------- Firestore writes ---------- */
function fsSend(method, url, body) {
  return token().then(function (tk) {
    var o = { method: method, headers: { 'Content-Type': 'application/json' } };
    if (tk) o.headers.Authorization = 'Bearer ' + tk;
    if (body) o.body = JSON.stringify(body);
    return fetch(url, o);
  }).then(function (r) {
    return r.text().then(function (b) {
      if (!r.ok) {
        /* added (build 32): a refused write must say so. This build tightens the
           rules, so a tab left open on an older build would otherwise fail
           silently; a refusal now shows the plain reload prompt. */
        if (r.status === 403) deniedSay();
        throw new Error(fsErr(r.status, b));
      }
      try { return JSON.parse(b || '{}'); } catch (e) { return {}; }
    });
  });
}
function fsCreate(path, fields) {
  return fsSend('POST', FS_DOCS + '/' + path + '?key=' + encodeURIComponent(FIREBASE.apiKey), { fields: fields });
}
function fsPatch(path, fields, mask) {
  var u = FS_DOCS + '/' + path + '?key=' + encodeURIComponent(FIREBASE.apiKey) +
    (mask && mask.length ? '&' + mask.map(function (k) {
      return 'updateMask.fieldPaths=' + encodeURIComponent(k);
    }).join('&') : '');
  return fsSend('PATCH', u, { fields: fields });
}
function fsDelete(path) {
  return fsSend('DELETE', FS_DOCS + '/' + path + '?key=' + encodeURIComponent(FIREBASE.apiKey));
}

/* ---------- images: the repository, not Firebase Storage ----------
   Firebase Storage needs a billing account on this project, so the panel puts
   the files in the site's own repository through the GitHub Contents API and
   reads them back from the Pages domain. The token is a fine-grained one with
   Contents: read and write on this repository only, and it lives in this
   browser's localStorage: never in the repo, never in Firestore, never logged. */
var GH = {
  owner: 'ADGWV',
  repo: 'kader',
  branch: 'main',
  dir: 'assets/uploads/',
  /* where a stored URL points: raw serves the file the moment the commit lands,
     where Pages only has it after a rebuild. Same repo path either way. */
  raw: 'https://raw.githubusercontent.com/ADGWV/kader/main/',
  pages: 'https://adgwv.github.io/kader/',
  max: 3 * 1024 * 1024,
  key: 'kader.gh'
};
var GHX = { busy: false };

function ghToken() { return lsGet(GH.key, ''); }
function ghSetToken(v) {
  try { if (v) localStorage.setItem(GH.key, v); else localStorage.removeItem(GH.key); } catch (e) {}
}
function ghHas() { return !!ghToken(); }
function ghApi(path) {
  return 'https://api.github.com/repos/' + GH.owner + '/' + GH.repo + '/contents/' +
    String(path).split('/').map(encodeURIComponent).join('/');
}
/* path is the full repo path (assets/uploads/...), and GH.raw already ends at
   the branch, so the stored URL is the repo path on the raw host */
function ghRawUrl(path) {
  return GH.raw + String(path || '').replace(/^\/+/, '');
}
/* the same file on the Pages domain: the fallback for a raw URL that fails */
function ghTwin(url) {
  var u = String(url || '');
  return u.indexOf(GH.raw) === 0 ? GH.pages + u.slice(GH.raw.length) : '';
}
/* one listener for every <img> in the app: a raw URL that does not load swaps to
   the same path on the site's own domain instead of showing a broken icon.
   data-fb stops it from looping if that fails too. */
function imgFallback(e) {
  var t = e.target;
  if (!t || t.tagName !== 'IMG' || t.getAttribute('data-fb')) return;
  var alt = ghTwin(t.getAttribute('src'));
  if (!alt) return;
  t.setAttribute('data-fb', '1');
  t.setAttribute('src', alt);
}
function upErrText(code, status, body) {
  var t = T();
  if (code === 'notoken') return t.upNoToken;
  if (code === 'big') return t.upTooBig;
  if (code === 'read') return t.upRead;
  if (code === 'deny') return t.upDeny + (status ? ' (' + status + ')' : '');
  if (code === 'net') return t.upNet;
  var m = '';
  try { var j = JSON.parse(body); m = (j && j.message) || ''; } catch (e) {}
  return t.upFail + (status ? ' ' + status : '') + (m ? ': ' + m : '');
}
/* the percent sign sits on the wrong side of the number in Arabic */
function pctText(p) { return String(p) + (state.lang === 'ar' ? '٪' : '%'); }
function extOf(name) {
  var m = String(name || '').match(/\.([a-z0-9]+)$/i);
  return m ? m[1].toLowerCase() : 'jpg';
}
/* the file as base64, which is what the Contents API takes */
function fileB64(file) {
  return new Promise(function (resolve, reject) {
    var r = new FileReader();
    r.onload = function () {
      var s = String(r.result || ''), i = s.indexOf(',');
      resolve(i > -1 ? s.slice(i + 1) : '');
    };
    r.onerror = function () { reject(new Error(upErrText('read'))); };
    r.readAsDataURL(file);
  });
}
/* timestamp + random, so two photos taken in the same second never collide */
function ghName(file, n) {
  return Date.now() + '-' + Math.random().toString(36).slice(2, 7) + (n ? '-' + n : '') + '.' + extOf(file.name);
}
/* one PUT per file, straight to the Contents API, so the bar reports real progress */
function ghPut(path, b64, onp) {
  return new Promise(function (resolve, reject) {
    var x = new XMLHttpRequest();
    x.open('PUT', ghApi(path), true);
    x.setRequestHeader('Authorization', 'Bearer ' + ghToken());
    x.setRequestHeader('Accept', 'application/vnd.github+json');
    x.setRequestHeader('Content-Type', 'application/json');
    x.setRequestHeader('X-GitHub-Api-Version', '2022-11-28');
    x.upload.onprogress = function (e) {
      if (e.lengthComputable && onp) onp(Math.round(e.loaded / e.total * 100));
    };
    x.onload = function () {
      if (x.status >= 200 && x.status < 300) { resolve(path); return; }
      var code = (x.status === 401 || x.status === 403 || x.status === 404) ? 'deny' : 'fail';
      var err = new Error(upErrText(code, x.status, x.responseText));
      err.code = code; err.status = x.status;
      reject(err);
    };
    x.onerror = function () {
      var err = new Error(upErrText('net', 0, ''));
      err.code = 'net';
      reject(err);
    };
    x.send(JSON.stringify({
      message: 'kader: upload ' + path,
      content: b64,
      branch: GH.branch
    }));
  });
}
/* added (build 29): a readable size for the before/after line */
function fileSize(n) {
  n = Number(n) || 0;
  if (n < 1024) return n + ' B';
  if (n < 1048576) return Math.round(n / 1024) + ' KB';
  return (Math.round(n / 104857.6) / 10) + ' MB';
}
/* added (build 29): every image is re-encoded as WebP in the browser before it is
   uploaded. Scans are the heaviest thing the site stores and WebP is usually a
   third of the same JPEG at a quality nobody sees on a phone. If the re-encode
   comes out bigger, the original is uploaded instead: the smaller file always
   wins. Nothing is resized, so the page the reader gets is the same art. */
function webpBlob(file) {
  var keep = { blob: file, before: (file && file.size) || 0, after: (file && file.size) || 0, webp: false };
  if (!file || !window.HTMLCanvasElement || !window.URL || !URL.createObjectURL) return Promise.resolve(keep);
  if (!/^image\//.test(file.type || '') || /svg|gif|webp/.test(file.type || '')) return Promise.resolve(keep);
  return new Promise(function (res) {
    var url = URL.createObjectURL(file), img = new Image();
    var done = function (v) { try { URL.revokeObjectURL(url); } catch (e) {} res(v); };
    img.onload = function () {
      try {
        var w = img.naturalWidth, h = img.naturalHeight;
        if (!w || !h) { done(keep); return; }
        var c = document.createElement('canvas');
        c.width = w; c.height = h;
        c.getContext('2d').drawImage(img, 0, 0, w, h);
        c.toBlob(function (b) {
          if (!b || b.size >= file.size) { done(keep); return; }
          var name = String(file.name || 'page').replace(/\.[^.\/]+$/, '') + '.webp';
          var out;
          try { out = new File([b], name, { type: 'image/webp' }); }
          catch (e) { out = b; out.name = name; }
          done({ blob: out, before: file.size, after: b.size, webp: true });
        }, 'image/webp', 0.86);
      } catch (e) { done(keep); }
    };
    img.onerror = function () { done(keep); };
    img.src = url;
  });
}
/* uploadFile(file, dir, onProgress) -> the absolute Pages URL that goes into Firestore */
function uploadFile(file, dir, onp, oninfo) {
  if (!ghHas()) return Promise.reject(new Error(upErrText('notoken')));
  if (!file || !file.size) return Promise.reject(new Error(upErrText('read')));
  if (file.size > GH.max) return Promise.reject(new Error(upErrText('big')));
  var d = String(dir || 'misc').replace(/^\/+|\/+$/g, '');
  return webpBlob(file).then(function (w) {
    if (oninfo) { try { oninfo(w); } catch (e) {} }
    var out = w.blob;
    return fileB64(out).then(function (b64) {
      var put = function (n) {
        var path = GH.dir + d + '/' + ghName(out, n);
        return ghPut(path, b64, onp).then(function () {
          return ghRawUrl(path);
        }).catch(function (e) {
          /* a name collision, or the branch head moved while we were writing: one more go */
          if (!n && (e.status === 409 || e.status === 422 || e.status === 502 || e.status === 504)) return put(1);
          throw e;
        });
      };
      return put(0);
    });
  });
}
/* ---------- drafts ---------- */
function newDraft() {
  return { mode: 'new', id: '', ar: '', en: '', dAr: '', dEn: '', author: '', authorUid: '',
    genres: [], status: 'جاري', cover: '', wide: '', chs: [], feat: false };
}
function editDraft(t, chs) {
  return { mode: 'edit', id: t.id, ar: t.ar, en: t.en, dAr: t.dAr, dEn: t.dEn, author: t.author, authorUid: t.authorUid || '',
    genres: (t.genres || []).slice(),
    status: normStr(t.status) === 'مكتمل' ? 'مكتمل' : 'جاري',
    cover: t.cover, wide: t.wide, chs: chs || [], feat: !!t.feat };
}
function snapForm() {
  if (!AD || (AD.mode !== 'new' && AD.mode !== 'edit')) return;
  var g = function (id) { var el = $(id); return el ? el.value : null; };
  if (document.getElementById('ad-ar')) AD.ar = g('ad-ar');
  if (document.getElementById('ad-en')) AD.en = g('ad-en');
  if (document.getElementById('ad-author')) AD.author = g('ad-author');
  if (document.getElementById('ad-author-uid')) AD.authorUid = g('ad-author-uid');
  if (document.getElementById('ad-desc')) AD.dAr = g('ad-desc');
  if (document.getElementById('ad-descen')) AD.dEn = g('ad-descen');
}
function snapChapter() {
  if (!AD || AD.mode !== 'chapter') return;
  if (document.getElementById('ch-num')) AD.num = document.getElementById('ch-num').value;
  if (document.getElementById('ch-name')) AD.name = document.getElementById('ch-name').value;
}

/* ---------- the panel ---------- */
function adminGateHtml() {
  var t = T();
  var head = '<div class="lbl" style="margin-top:16px"><b>' + esc(t.adminTitle) + '</b></div>';
  if (!ME.uid) {
    return '<div class="adm">' + head +
      '<div class="frame state" style="margin-top:12px"><span class="kick">AUTH</span><b>' + esc(t.adminGate) +
      '</b><p>' + esc(t.adminGateLine) + '</p>' +
      '<a class="btn solid" href="' + L('/account') + '">' + esc(t.adminSignInBtn) + '</a></div></div>';
  }
  return '<div class="adm">' + head +
    '<div class="frame state" style="margin-top:12px"><span class="kick">403</span><b>' + esc(t.adminNo) +
    '</b><p>' + esc(t.adminNoLine) + '</p>' +
    '<a class="btn ghost" href="' + L('/account') + '">' + esc(t.accountLabel) + '</a></div></div>';
}
function adminDash() {
  var t = T();
  var head = '<div class="lbl" style="margin-top:16px"><b>' + esc(t.adminTitle) + '</b>' +
    '<span class="chip" style="pointer-events:none">' + esc(num(state.titles.length)) + '</span></div>';
  if (!state.loaded && !state.failed) {
    return '<div class="adm">' + head + '<p class="loadline">' + esc(t.loading) + '</p></div>';
  }
  if (state.failed && !state.titles.length) {
    return '<div class="adm">' + head + '<div style="margin-top:12px">' + offlineCard() + '</div></div>';
  }
  var list = sortTitles(state.titles.slice(), 'update');
  var rows = list.map(function (x) {
    return '<div class="adm-row">' +
      '<span class="aart">' + (x.cover ? '<img src="' + esc(x.cover) + '" alt="">' : '') + '</span>' +
      '<span class="atx"><b>' + esc(x.ar || x.en || x.id) + '</b>' +
        '<small>' + esc(x.en || '') + '</small>' +
        '<small class="n"><span class="mn">' + esc(num(x.ch)) + '</span> ' + esc(t.chapters) + '</small></span>' +
      '<span class="aact">' +
        '<a class="btn ghost sm" href="' + L('/admin/title/' + encodeURIComponent(x.id)) + '">' + esc(t.adminEdit) + '</a>' +
        (isAdmin() ? '<button class="btn ghost sm danger" type="button" data-admdel="' + esc(x.id) + '">' + esc(t.adminDelete) + '</button>' : '') +
      '</span></div>';
  }).join('');
  return '<div class="adm">' + head +
    '<a class="btn solid" style="margin-top:12px" href="' + L('/admin/title/new') + '">' +
      '<svg class="ico" aria-hidden="true"><use href="#i-plus"/></svg>' + esc(t.adminNew) + '</a>' +
    '<div class="admbar">' +
      (isAdmin() ? '<a class="btn ghost sm" href="' + L('/admin/users') + '">' + esc(t.adminUsers) + '</a>' : '') +
      (isAdmin() ? '<a class="btn ghost sm" href="' + L('/admin/reports') + '">' + esc(t.reportsTitle) +
        ' <span class="chip" id="rep-n-chip" style="pointer-events:none" hidden>0</span></a>' : '') +
      (isAdmin() ? '<a class="btn ghost sm" href="' + L('/admin/settings') + '">' + esc(t.setTitle) + '</a>' : '') +
      '<span class="ghstat' + (ghHas() ? ' ok' : '') + '">' + esc(t.upStatusLbl) + ' · ' +
        esc(ghHas() ? t.upStatusOk : t.upStatusNo) + '</span>' +
    '</div>' +
    (list.length
      ? '<div class="rows admrows" style="margin-top:14px">' + rows + '</div>'
      : '<div class="frame state" style="margin-top:12px"><span class="kick">EMPTY</span><b>' + esc(t.emptyTitle) +
        '</b><p>' + esc(t.emptyLine) + '</p></div>') +
    '</div>';
}

/* ---------- title form ---------- */
function upBoxHtml(slot) {
  var t = T(), url = AD[slot] || '', isCover = slot === 'cover', has = ghHas();
  return '<div class="frame upbox" data-slot="' + slot + '">' +
    '<div class="uplbl"><b>' + esc(isCover ? t.upCover : t.upWide) + '</b>' +
      '<small class="n">' + (isCover ? '2:3 · 600×900' : '16:9 · 1600×900') + '</small></div>' +
    '<div class="upprev ' + (isCover ? 'p23' : 'p169') + '" id="upv-' + slot + '">' +
      (url ? '<img src="' + esc(url) + '" alt="">' : '<span class="quiet">' + esc(t.upNone) + '</span>') +
    '</div>' +
    (has
      ? '<div class="upctl">' +
          '<input type="file" id="upf-' + slot + '" accept="image/*" hidden>' +
          '<label class="btn ghost sm" for="upf-' + slot + '">' + esc(url ? t.upReplace : t.upPick) + '</label>' +
          '<button class="btn ghost sm" type="button" data-updel="' + slot + '"' + (url ? '' : ' hidden') + '>' +
            esc(t.upClear) + '</button>' +
        '</div>' +
        '<div class="upbar" id="upb-' + slot + '" hidden><i></i></div>' +
        '<p class="upmsg" id="upm-' + slot + '"></p>' +
        '<p class="upmsg dim">' + esc(t.upDelay) + '</p>'
      : '<div class="upnote" id="upn-' + slot + '">' + esc(t.upNeedToken) + ' ' +
          '<a href="' + L('/admin/settings') + '">' + esc(t.setTitle) + '</a></div>' +
        '<button class="btn ghost sm" type="button" data-updel="' + slot + '"' + (url ? '' : ' hidden') + '>' +
          esc(t.upClear) + '</button>' +
        '<p class="upmsg" id="upm-' + slot + '"></p>') +
    '<div class="uplink">' +
      '<label class="uplink-l" for="upl-' + slot + '">' + esc(t.upLinkLbl) + '</label>' +
      '<div class="uplink-r">' +
        '<input id="upl-' + slot + '" type="url" dir="ltr" inputmode="url" autocomplete="off" spellcheck="false"' +
          ' placeholder="' + esc(t.upLinkPh) + '" value="' + esc(url) + '">' +
        '<button class="btn ghost sm" type="button" data-uplink="' + slot + '">' + esc(t.upLinkUse) + '</button>' +
      '</div>' +
      '<p class="upmsg" id="uplm-' + slot + '"></p>' +
    '</div>' +
  '</div>';
}
function paintPrev(slot) {
  var box = $('upv-' + slot);
  if (box) {
    var url = AD[slot] || '';
    box.innerHTML = url ? '<img src="' + esc(url) + '" alt="">'
      : '<span class="quiet">' + esc(T().upNone) + '</span>';
  }
  var del = document.querySelector('[data-updel="' + slot + '"]');
  if (del) del.hidden = !AD[slot];
  var lbl = document.querySelector('label[for="upf-' + slot + '"]');
  if (lbl) lbl.textContent = AD[slot] ? T().upReplace : T().upPick;
  var lk = $('upl-' + slot);
  if (lk) lk.value = AD[slot] || '';
}
function chaptersSectionHtml() {
  var t = T(), chs = AD.chs || [];
  var rows = chs.slice().reverse().map(function (c) {
    return '<div class="adm-row chrow">' +
      '<span class="arn n">' + esc(c.num) + '</span>' +
      '<span class="atx"><b>' + esc(chName(c) || chLabel(c)) + '</b>' +
        '<small class="n"><span class="mn">' + esc(num(c.pages.length)) + '</span> ' + esc(t.pageWord) + '</small></span>' +
      '<span class="aact">' +
        '<a class="btn ghost sm" href="' + L('/admin/title/' + encodeURIComponent(AD.id) + '/chapter/' + encodeURIComponent(c.id)) + '">' + esc(t.adminEdit) + '</a>' +
        '<button class="btn ghost sm danger" type="button" data-admchdel="' + esc(c.id) + '">' + esc(t.adminDelete) + '</button>' +
      '</span></div>';
  }).join('');
  return '<div class="lbl" style="margin-top:26px"><b>' + esc(t.chSec) + '</b>' +
      '<span class="chip" style="pointer-events:none">' + esc(num(chs.length)) + '</span></div>' +
    (chs.length
      ? '<div class="rows admrows">' + rows + '</div>'
      : '<div class="frame state" style="margin-top:10px"><span class="kick">EMPTY</span><b>' + esc(t.chEmpty) +
        '</b><p>' + esc(t.chEmptyLine) + '</p></div>') +
    '<a class="btn solid" style="margin-top:12px" href="' +
      L('/admin/title/' + encodeURIComponent(AD.id) + '/chapter/new') + '">' +
      '<svg class="ico" aria-hidden="true"><use href="#i-plus"/></svg>' + esc(t.chNew) + '</a>';
}
function titleFormHtml() {
  var t = T(), isNew = AD.mode === 'new';
  var ck = function (k) {
    return '<label class="ck"><input class="ck-in" type="checkbox" data-adg="' + esc(k) + '"' +
      (AD.genres.indexOf(k) > -1 ? ' checked' : '') + '>' +
      '<span class="ck-box" aria-hidden="true"></span>' +
      '<span class="ck-t">' + esc(gname(k)) + '</span></label>';
  };
  var chips = GENRE_GROUPS.map(function (g) {
    return '<div class="cksec"><div class="cksec-h"><b>' + esc(gLabel(g)) + '</b></div>' +
      '<div class="ckgrid">' + g.keys.map(ck).join('') + '</div></div>';
  }).join('');
  var stDd = ddHtml('ad-status', t.fStatus, [
    { v: 'جاري', t: t.statusOngoing },
    { v: 'مكتمل', t: t.statusCompleted }
  ], AD.status);
  ddOn('ad-status', function (v) { AD.status = v; });
  return '<div class="adm">' +
    '<a class="back" href="' + L('/admin') + '"><svg class="ico flip" aria-hidden="true"><use href="#i-chev"/></svg>' +
      esc(t.back) + '</a>' +
    '<div class="lbl" style="margin-top:10px"><b>' + esc(isNew ? t.adminNew : t.adminEdit) + '</b></div>' +
    '<div class="frame admpane">' +
      '<div class="field"><label for="ad-ar">' + esc(t.fAr) + '</label>' +
        '<input id="ad-ar" type="text" value="' + esc(AD.ar) + '" maxlength="120"></div>' +
      '<div class="field"><label for="ad-en">' + esc(t.fEn) + '</label>' +
        '<input id="ad-en" type="text" dir="ltr" value="' + esc(AD.en) + '" maxlength="120"></div>' +
      '<p class="hint ad-slug" id="ad-slug">' + esc(t.adSlug) + ' <span dir="ltr">' +
        esc('#/' + state.lang + '/title/' + encodeURI(slugifyTitle(AD.ar || AD.en) || (AD.id || '...'))) + '</span>' +
        (AD.slug ? ' <span class="dim">(' + esc(AD.slug) + ')</span>' : '') + '</p>' +
      '<p class="hint">' + esc(t.adSlugNote) + '</p>' +
      '<div class="field"><label for="ad-author">' + esc(t.fAuthor) + '</label>' +
        '<input id="ad-author" type="text" value="' + esc(AD.author) + '" maxlength="80"></div>' +
      '<div class="field"><label for="ad-author-uid">' + esc(t.fAuthorUid) + '</label>' +
        '<input id="ad-author-uid" type="text" dir="ltr" value="' + esc(AD.authorUid || '') + '" maxlength="120">' +
        '<p class="hint">' + esc(t.fAuthorUidHint) + '</p></div>' +
      '<div class="field"><label for="ad-desc">' + esc(t.fDesc) + '</label>' +
        '<textarea id="ad-desc" rows="3" maxlength="900">' + esc(AD.dAr) + '</textarea></div>' +
      '<div class="field"><label for="ad-descen">' + esc(t.fDescEn) + '</label>' +
        '<textarea id="ad-descen" rows="2" dir="ltr" maxlength="900">' + esc(AD.dEn) + '</textarea></div>' +
      '<div class="field"><label for="ad-gq">' + esc(t.fGenres) + '</label>' +
        '<div class="adgbar">' +
          '<svg class="ico" aria-hidden="true"><use href="#i-search"/></svg>' +
          '<input id="ad-gq" type="text" autocomplete="off" enterkeyhint="search" placeholder="' + esc(t.genSearch) + '">' +
          '<span class="adgn"><em id="ad-gn">' + esc(num(AD.genres.length)) + '</em></span>' +
        '</div>' +
        '<div class="adg" id="ad-genres">' + chips + '</div>' +
        '<p class="adgempty" id="ad-gempty" hidden>' + esc(t.genNone) + '</p></div>' +
      '<div class="field">' + stDd + '</div>' +
      '<div class="field"><label class="sw"><input class="sw-in" type="checkbox" id="ad-feat"' +
        (AD.feat ? ' checked' : '') + '><span class="sw-tr" aria-hidden="true"><i></i></span>' +
        '<span class="sw-t">' + esc(t.fFeat) + '</span></label></div>' +
    '</div>' +
    '<div class="lbl" style="margin-top:20px"><b>' + esc(t.admImages) + '</b></div>' +
    '<div class="ups">' + upBoxHtml('cover') + upBoxHtml('wide') + '</div>' +
    '<p class="msg' + (ADX.bad ? ' bad' : '') + '" id="ad-msg">' + esc(ADX.msg) + '</p>' +
    '<button class="btn solid admwide" type="button" id="ad-save">' + esc(t.adminSave) + '</button>' +
    (isNew ? '' : '<div class="frame" style="margin-top:14px">' +
      '<div class="lbl"><b>' + esc(t.lkFix) + '</b></div>' +
      '<p class="setnote">' + esc(t.lkFixNote) + '</p>' +
      '<button class="btn ghost sm" type="button" id="ad-likes-fix">' + esc(t.lkFixBtn) + '</button>' +
      '<p class="msg" id="ad-likes-msg"></p></div>') +
    (isNew ? '' : chaptersSectionHtml()) +
    '</div>';
}
function bindTitleForm() { /* inputs are read on save; nothing to wire */ }

/* the picker holds fifty genres, so it is searchable; a search never changes
   what is ticked, it only hides the rows that do not match */
function filterGenres(v) {
  var box = $('ad-genres');
  if (!box) return;
  var q = normStr(v), secs = box.querySelectorAll('.cksec'), shown = 0, i, j;
  for (i = 0; i < secs.length; i++) {
    var cks = secs[i].querySelectorAll('.ck'), any = 0;
    for (j = 0; j < cks.length; j++) {
      var k = cks[j].querySelector('input').getAttribute('data-adg');
      var g = GENRES[k] || { ar: k, en: k };
      var hit = !q || normStr(g.ar).indexOf(q) > -1 || normStr(g.en).indexOf(q) > -1 || normStr(k).indexOf(q) > -1;
      cks[j].hidden = !hit;
      if (hit) any++;
    }
    secs[i].hidden = any === 0;
    shown += any;
  }
  var em = $('ad-gempty');
  if (em) em.hidden = shown > 0;
}

/* added (build 36): the like counter can drift away from the array - his title read
   4 while one name was in it, left over from the years when any member could write
   the number. This recounts it from the array itself and writes that one field and
   nothing else. Re-runnable: a second press reports that it was already right. */
function recountTitleLikes(id) {
  var t = T();
  var say = function (msg, bad) {
    var el = $('ad-likes-msg');
    if (!el) return;
    el.className = 'msg' + (bad ? ' bad' : '');
    el.textContent = msg || '';
  };
  if (!canPanel() || !id) return Promise.resolve(false);
  say(t.working, false);
  return getTitleLikes(id).then(function (l) {
    if (!l) throw new Error(t.admSaveFail);
    var want = l.likedBy.length, was = l.likesCount;
    if (was === want) { say(t.lkFixSame.replace('{n}', String(want)), false); return false; }
    return fsWrite('titles/' + encodeURIComponent(id), { likesCount: fInt(want) }, ['likesCount'])
      .then(function () {
        var tt = byId(id) || TCACHE[id];
        if (tt) tt.likesCount = want;
        say(t.lkFixDone.replace('{a}', String(was)).replace('{b}', String(want)), false);
        return true;
      });
  }).catch(function (e) {
    say(t.lkFixFail + ' ' + String((e && e.message) || e), true);
    return false;
  });
}
function viewAdminTitle(id) {
  var box = $('view-admin');
  if (id === 'new') {
    if (!AD || AD.mode !== 'new') { AD = newDraft(); ADX.msg = ''; ADX.bad = false; ADX.dirty = false; }
    box.innerHTML = titleFormHtml();
    return;
  }
  if (!AD || AD.mode !== 'edit' || AD.id !== id) {
    box.innerHTML = '<p class="loadline" style="margin-top:16px">' + esc(T().loading) + '</p>';
    Promise.all([getTitle(id), getChapters(id).catch(function () { return []; })]).then(function (res) {
      if (document.body.getAttribute('data-view') !== 'admin') return;
      AD = editDraft(res[0], res[1]);
      ADX.msg = ''; ADX.bad = false; ADX.dirty = false;
      box.innerHTML = titleFormHtml();
    }).catch(function () {
      box.innerHTML = '<div class="frame state" style="margin-top:16px"><span class="kick">404</span><b>' +
        esc(T().notFound) + '</b><p>' + esc(T().notFoundLine) + '</p><a class="btn ghost" href="' +
        L('/admin') + '">' + esc(T().adminTitle) + '</a></div>';
    });
    return;
  }
  box.innerHTML = titleFormHtml();
}

/* ---------- chapter form ---------- */
function stripHtml() {
  var t = T();
  if (!AD.pages.length) return '<p class="quiet">' + esc(t.chEmptyPages) + '</p>';
  return AD.pages.map(function (p, i) {
    var st = p.err ? 'err' : (p.url ? 'ok' : 'up');
    return '<div class="ptile ' + st + '" data-pk="' + esc(p.key) + '">' +
      '<div class="tart">' + (p.url ? '<img src="' + esc(p.url) + '" alt="">' : '') +
        (st === 'up' ? '<span class="tpct n">' + esc(pctText(p.pct || 0)) + '</span>' : '') +
        (st === 'err' ? '<span class="tbad">!</span>' : '') + '</div>' +
      '<div class="tctl">' +
        '<button type="button" data-pmv="' + esc(p.key) + '" data-dir="-1" aria-label="' + esc(t.moveBack) + '"' +
          (i === 0 ? ' disabled' : '') + '>&#8249;</button>' +
        '<span class="tn n">' + esc(i + 1) + '</span>' +
        '<button type="button" data-pmv="' + esc(p.key) + '" data-dir="1" aria-label="' + esc(t.moveFwd) + '"' +
          (i === AD.pages.length - 1 ? ' disabled' : '') + '>&#8250;</button>' +
        '<button type="button" class="tdel" data-pdel="' + esc(p.key) + '" aria-label="' + esc(t.upClear) + '">&times;</button>' +
      '</div>' +
      (p.err ? '<p class="terr">' + esc(p.err) + '</p>' : '') +
      (p.sz ? '<p class="tsz n" dir="ltr">' + esc(p.sz) + '</p>' : '') +
    '</div>';
  }).join('');
}
function repaintStrip() {
  var s = $('ch-strip');
  if (s) s.innerHTML = stripHtml();
  var c = $('ch-pcount');
  if (c) c.textContent = num(AD.pages.length);
}
function chapterFormHtml() {
  var t = T(), isNew = AD.cid === 'new';
  return '<div class="adm">' +
    '<a class="back" href="' + L('/admin/title/' + encodeURIComponent(AD.id)) + '">' +
      '<svg class="ico flip" aria-hidden="true"><use href="#i-chev"/></svg>' + esc(t.back) + '</a>' +
    '<div class="lbl" style="margin-top:10px"><b>' + esc(isNew ? t.chNew : t.chEdit) + '</b>' +
      (isNew ? '' : '<span class="chip" style="pointer-events:none">' + esc(AD.num) + '</span>') + '</div>' +
    '<div class="frame admpane">' +
      '<div class="frow2">' +
        '<div class="field"><label for="ch-num">' + esc(t.chNumF) + '</label>' +
          '<div class="num">' +
            '<button type="button" data-num="-1" aria-label="' + esc(t.numDown) + '">&minus;</button>' +
            '<input id="ch-num" type="text" inputmode="numeric" pattern="[0-9]*" autocomplete="off" value="' + esc(AD.num) + '">' +
            '<button type="button" data-num="1" aria-label="' + esc(t.numUp) + '">+</button>' +
          '</div></div>' +
        '<div class="field"><label for="ch-name">' + esc(t.chNameF) + '</label>' +
          '<input id="ch-name" type="text" value="' + esc(AD.name) + '" maxlength="120"></div>' +
      '</div>' +
      '<div class="field"><label>' + esc(t.chPagesF) + ' <em class="n" id="ch-pcount">' +
        esc(num(AD.pages.length)) + '</em></label>' +
        (ghHas()
          ? '<input type="file" id="ch-files" accept="image/*,.zip,.cbz" multiple hidden>' +
            '<label class="btn ghost sm" for="ch-files">' + esc(t.chAdd) + '</label>' +
            '<p class="upmsg dim">' + esc(t.upDelay) + ' ' + esc(t.upZipHint) + '</p>' +
            '<p class="upmsg" id="ch-zipmsg"></p>'
          : '<div class="upnote">' + esc(t.upNeedToken) + ' ' +
            '<a href="' + L('/admin/settings') + '">' + esc(t.setTitle) + '</a></div>') +
      '</div>' +
      '<div class="field"><label for="ch-link">' + esc(t.chLinkLbl) + '</label>' +
        '<div class="uplink-r">' +
          '<input id="ch-link" type="url" dir="ltr" inputmode="url" autocomplete="off" spellcheck="false"' +
            ' placeholder="' + esc(t.upLinkPh) + '">' +
          '<button class="btn ghost sm" type="button" data-chlink="1">' + esc(t.chLinkAdd) + '</button>' +
        '</div>' +
        '<p class="upmsg" id="ch-link-msg"></p>' +
      '</div>' +
      '<div class="strip" id="ch-strip">' + stripHtml() + '</div>' +
      '<p class="msg" id="ch-msg"></p>' +
      '<button class="btn solid admwide" type="button" id="ch-save">' + esc(t.chSave) + '</button>' +
    '</div></div>';
}
function viewAdminChapter(id, cid) {
  var box = $('view-admin');
  if (!AD || AD.mode !== 'chapter' || AD.id !== id || AD.cid !== cid) {
    box.innerHTML = '<p class="loadline" style="margin-top:16px">' + esc(T().loading) + '</p>';
    getChapters(id).then(function (chs) {
      if (document.body.getAttribute('data-view') !== 'admin') return;
      var found = cid === 'new' ? null : findChapter(chs, cid);
      if (cid !== 'new' && !found) {
        box.innerHTML = '<div class="frame state" style="margin-top:16px"><span class="kick">404</span><b>' +
          esc(T().chMissing) + '</b><p>' + esc(T().chMissingLine) + '</p><a class="btn ghost" href="' +
          L('/admin/title/' + encodeURIComponent(id)) + '">' + esc(T().chSec) + '</a></div>';
        return;
      }
      var next = 1;
      chs.forEach(function (c) { if (c.v >= next) next = Math.floor(c.v) + 1; });
      AD = {
        mode: 'chapter', id: id, cid: cid,
        num: found ? found.num : String(next),
        name: found ? (found.name || '') : '',
        at: found ? found.at : '',
        pages: found ? found.pages.map(function (u, i) {
          return { key: 'p' + (++UPKEY), name: 'p' + (i + 1), url: u, pct: 100, err: '' };
        }) : []
      };
      box.innerHTML = chapterFormHtml();
    }).catch(function () {
      box.innerHTML = '<div class="frame state" style="margin-top:16px"><span class="kick">OFFLINE</span><b>' +
        esc(T().errTitle) + '</b><p>' + esc(T().errLine) + '</p></div>';
    });
    return;
  }
  box.innerHTML = chapterFormHtml();
}
function viewAdmin() {
  var box = $('view-admin');
  if (!box) return;
  if (!canPanel()) { box.innerHTML = adminGateHtml(); return; }
  var r = parseRoute();
  if (!isAdmin() && (r.aview === 'users' || r.aview === 'settings' || r.aview === 'reports')) {
    /* a publisher edits titles and chapters; roles and the upload token stay with مسئول */
    box.innerHTML = '<a class="back" href="' + L('/admin') + '">' +
      '<svg class="ico flip" aria-hidden="true"><use href="#i-chev"/></svg>' + esc(T().adminTitle) + '</a>' +
      '<div class="frame state" style="margin-top:12px"><span class="kick">ROLE</span><b>' +
      esc(T().rolePanelOnly) + '</b></div>';
    return;
  }
  if (r.aview === 'users') return viewAdminUsers();
  if (r.aview === 'reports') return viewAdminReports();
  if (r.aview === 'settings') return viewAdminSettings();
  if (r.aview === 'title') return viewAdminTitle(r.id);
  if (r.aview === 'chapter') return viewAdminChapter(r.id, r.cid);
  box.innerHTML = adminDash();
  if (isAdmin()) loadReports().then(paintReportsLink);
}

/* ---------- uploads on the title form ---------- */
function adUpload(slot, file) {
  var t = T();
  var dir = 'titles/' + (AD.id || '_new');
  var bar = $('upb-' + slot), msg = $('upm-' + slot);
  if (bar) { bar.hidden = false; bar.firstChild.style.width = '0%'; }
  if (msg) { msg.className = 'upmsg'; msg.textContent = t.upWorking + ' ' + pctText(0); }
  var shrunk = null;
  uploadFile(file, dir, function (p) {
    if (bar) bar.firstChild.style.width = p + '%';
    if (msg) msg.textContent = t.upWorking + ' ' + pctText(p);
  }, function (info) { shrunk = info; }).then(function (url) {
    AD[slot] = url;
    if (bar) { bar.hidden = true; bar.firstChild.style.width = '0%'; }
    if (msg) {
      msg.className = 'upmsg ok';
      msg.textContent = t.upDone + ' · ' + (shrunk && shrunk.webp
        ? fileSize(shrunk.before) + ' \u2192 ' + fileSize(shrunk.after) + ' WEBP'
        : fileSize(shrunk ? shrunk.after : file.size));
    }
    paintPrev(slot);
  }).catch(function (e) {
    if (bar) bar.hidden = true;
    if (msg) { msg.className = 'upmsg bad'; msg.textContent = String((e && e.message) || e); }
  });
}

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
function isArchive(f) { return !!f && /\.(zip|cbz)$/i.test(String(f.name || '')); }
/* -> Promise<File[]> in reading order */
function unzipPages(file) {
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
      UPRUN++;
      uploadFile(job.file, job.dir, function (p) { setPagePct(job.key, p); },
                 function (info) { setPageInfo(job.key, info); })
        .then(function (url) { setPageDone(job.key, url); })
        .catch(function (e) { setPageErr(job.key, String((e && e.message) || e)); })
        .then(function () { UPRUN--; pumpUp(); });
    })(UPQ.shift());
  }
}
/* a pick can be loose images, archives, or both: loose ones queue at once, and each
   archive is opened in turn so the page order is the archive's order */
function addPicked(list) {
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
    var f = files[i], key = 'p' + (++UPKEY);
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
function movePage(k, dir) {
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
function dropPage(k) {
  for (var i = 0; i < AD.pages.length; i++) {
    if (AD.pages[i].key === k) { AD.pages.splice(i, 1); break; }
  }
  repaintStrip();
}

/* ---------- saves ---------- */
function refreshTitles() {
  TCACHE = {};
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
function adSaveTitle() {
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
      AD = null; ADX.msg = ''; ADX.bad = false; ADX.dirty = false;
      toast(t.adminSaved);
      go(L('/admin/title/' + encodeURIComponent(id)));
    });
  }).catch(function (e) {
    ADX.busy = false;
    adMsg(t.admSaveFail + ' ' + String((e && e.message) || e), true);
  });
}
function adDeleteTitle(id) {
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
    ADX.busy = false; AD = null;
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
function adDeleteChapter(id, cid) {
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
    ADX.busy = false; AD = null;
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
function adSaveChapter() {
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
      AD = null;
      toast(t.adminSaved);
      go(L('/admin/title/' + encodeURIComponent(id)));
    });
  }).catch(function (e) {
    ADX.busy = false;
    chMsg(t.admSaveFail + ' ' + String((e && e.message) || e), true);
  });
}

/* ---------- upload settings: the token ----------
   One field, one test, one clear. The token is read from localStorage and put
   straight into the request header; it is never rendered back into the page. */
function ghMsg(msg, bad) {
  var el = $('gh-msg');
  if (el) { el.className = 'msg' + (bad ? ' bad' : ''); el.textContent = msg || ''; }
}
function adminSettingsHtml() {
  var t = T(), has = ghHas();
  var steps = [t.setStep1, t.setStep2, t.setStep3, t.setStep4].map(function (s) {
    return '<li>' + esc(s) + '</li>';
  }).join('');
  return '<div class="adm">' +
    '<a class="back" href="' + L('/admin') + '"><svg class="ico flip" aria-hidden="true"><use href="#i-chev"/></svg>' +
      esc(t.adminTitle) + '</a>' +
    '<div class="lbl" style="margin-top:10px"><b>' + esc(t.setTitle) + '</b></div>' +
    '<div class="frame admpane">' +
      '<p class="ghlead">' + esc(t.setLead) + '</p>' +
      '<div class="ghrow"><span class="kick">' + esc(t.setRepo) + '</span>' +
        '<b dir="ltr">' + esc(GH.owner + '/' + GH.repo) + '</b></div>' +
      '<div class="ghrow"><span class="kick">' + esc(t.setDir) + '</span>' +
        '<b dir="ltr">' + esc(GH.dir) + '</b></div>' +
      '<div class="ghrow wide"><span class="kick">' + esc(t.setHost) + '</span>' +
        '<b dir="ltr">' + esc(GH.raw.replace(/^https:\/\//, '')) + '</b></div>' +
      '<div class="ghrow"><span class="kick">' + esc(t.upStatusLbl) + '</span>' +
        '<b class="' + (has ? 'okline' : 'badline') + '">' + esc(has ? t.setTokSaved : t.setTokNone) + '</b></div>' +
      '<div class="field" style="margin-top:16px"><label for="gh-tok">' + esc(t.setTokLbl) + '</label>' +
        '<input id="gh-tok" type="password" dir="ltr" autocomplete="new-password" spellcheck="false"' +
          ' placeholder="' + esc(has ? t.setTokChange : t.setTokPh) + '"></div>' +
      '<div class="upctl">' +
        '<button class="btn solid sm" type="button" id="gh-save">' + esc(t.setSave) + '</button>' +
        '<button class="btn ghost sm" type="button" id="gh-test">' + esc(t.setTest) + '</button>' +
        '<button class="btn ghost sm danger" type="button" id="gh-clear"' + (has ? '' : ' hidden') + '>' +
          esc(t.setClear) + '</button>' +
      '</div>' +
      '<p class="msg" id="gh-msg"></p>' +
      '<div class="lbl" style="margin-top:24px"><b>' + esc(t.setSteps) + '</b></div>' +
      '<ol class="ghsteps">' + steps + '</ol>' +
      '<p class="ghwarn">' + esc(t.setWarn) + '</p>' +
      '<p class="ghdim">' + esc(t.setHostNote) + '</p>' +
    '</div></div>';
}
/* ============================================================
   stage 14: the members screen
   Every member with their name, photo, email, join date and counts,
   searchable over name and email and sortable three ways. Reading the
   users collection only needs a signed-in member, which the admin
   already is, so this needs no rules change.
   ============================================================ */
var ADU = { list: [], busy: true, loading: false, fail: false, err: '', q: '', sort: 'joined', open: '', msg: '', msgBad: false };
/* added (build 29.1): what the last email migration actually did, member by member */
var MIGREP = null;
function loadUsers() {
  if (ADU.loading) return Promise.resolve(ADU.list);
  ADU.busy = true; ADU.loading = true; ADU.fail = false; ADU.err = '';
  return token().then(function (tk) {
    if (!tk) throw new Error('NO_AUTH');
    return fetch(fsDocs('users') + '?pageSize=300&key=' + encodeURIComponent(FIREBASE.apiKey),
      { headers: { Authorization: 'Bearer ' + tk } });
  }).then(function (r) {
    if (!r.ok) return r.text().then(function (b) { throw new Error(fsErr(r.status, b)); });
    return r.json();
  }).then(function (j) {
    ADU.list = (j.documents || []).map(function (d) {
      var u = mapUser(d);
      u.id = String(d.name || '').split('/').pop();
      return u;
    });
    ADU.busy = false; ADU.loading = false;
    return ADU.list;
  }).catch(function (e) {
    ADU.busy = false; ADU.loading = false; ADU.fail = true; ADU.err = String((e && e.message) || e);
    return ADU.list;
  });
}
function auList() {
  var q = normAr(ADU.q || '').trim();
  var out = ADU.list.filter(function (u) {
    if (!q) return true;
    return normAr([u.name, u.handle].join(' ')).indexOf(q) > -1;
  });
  out.sort(function (a, b) {
    if (ADU.sort === 'name') return String(a.name || a.email || '').localeCompare(String(b.name || b.email || ''));
    if (ADU.sort === 'followers') return (b.followersCount || 0) - (a.followersCount || 0);
    return String(b.createdAt || '').localeCompare(String(a.createdAt || ''));
  });
  return out;
}
function auRowsHtml() {
  var t = T(), list = auList();
  if (ADU.busy) {
    return '<div class="skelgrid">' + [0, 1, 2, 3].map(function () {
      return '<div class="urow skel"><i></i></div>';
    }).join('') + '</div>';
  }
  if (ADU.fail) {
    return '<div class="frame state" style="margin-top:12px"><span class="kick">ERR</span><b>' + esc(t.auFail) +
      '</b><p dir="ltr">' + esc(ADU.err) + '</p></div>';
  }
  if (!list.length) {
    return '<div class="frame state" style="margin-top:12px"><span class="kick">EMPTY</span><b>' + esc(t.auEmpty) +
      '</b><p>' + esc(t.auEmptyLine) + '</p></div>';
  }
  return '<div class="urows">' + list.map(function (u) {
    var nm = u.name || t.member;
    var ini = String(nm).trim().charAt(0).toUpperCase() || '?';
    var since = u.createdAt ? String(u.createdAt).slice(0, 10) : '';
    return '<div class="urow" data-mrow="' + esc(u.id) + '">' +
      '<a class="ur-l" href="' + U(u.handle || u.id) + '">' +
        '<span class="av' + (u.photoUrl ? ' has' : '') + '">' +
          (u.photoUrl ? '<img src="' + esc(u.photoUrl) + '" alt="">' : esc(ini)) + '</span>' +
        '<span class="au-tx"><b>' + esc(nm) + roleChip(u) + (u.banned ? '<span class="rl rl-ban">' + esc(t.bannedChip) + '</span>' : '') + '</b>' +
          '<small dir="ltr">' + (u.handle ? '@' + esc(u.handle) : esc(t.member)) + '</small>' +
          '<small class="au-m au-mailrow">' + mailCell(u) + '</small>' +
          '<small class="au-m">' +
            '<span class="n" dir="ltr">' + esc(num(u.followersCount || 0)) + '</span> ' + esc(t.followers) +
            ' · <span class="n" dir="ltr">' + esc(num(u.followingCount || 0)) + '</span> ' + esc(t.followingCount) +
            (since ? ' · ' + esc(t.memberSince) + ' <span class="n" dir="ltr">' + esc(since) + '</span>' : '') +
          '</small>' +
          '<small class="au-m au-bd">' + esc(t.birth) + ': <span class="au-bday n" dir="ltr">' +
            (u.birthDate ? esc(u.birthDate) + ' · ' + esc(String(birthAge(u.birthDate))) + ' ' + esc(t.birthYears) : esc(t.birthHidden)) +
            '</span>' +
            (!u.birthDate ? ' <button class="btn ghost sm" type="button" data-birth-show="' + esc(u.id) + '">' + esc(t.birthShowAdmin) + '</button>' : '') +
          '</small>' +
          '<small class="au-m au-hq">' + esc(t.handle) + ': <span class="n" dir="ltr">' +
            (quotaOf(u).unlimited ? '∞' : esc(String(quotaOf(u).left)) + '/' + esc(String(quotaOf(u).limit))) + '</span>' +
            (isAdmin() && u.id !== ME.uid
              ? ' <button class="btn ghost sm" type="button" data-hreset="' + esc(u.id) + '">' + esc(t.hqReset) + '</button>' : '') +
          '</small></span>' +
      '</a>' +
      (isAdmin() && u.id !== ME.uid
        ? '<button class="btn ghost sm rl-btn" type="button" data-urole-open="' + esc(u.id) + '" aria-expanded="' +
          (ADU.open === u.id ? 'true' : 'false') + '">' + esc(t.manage) + '</button>'
        : '') +
      '</div>' +
      (ADU.open === u.id && isAdmin()
        ? '<div class="rl-pick">' + ROLES.filter(function (r) { return r !== 'admin'; }).map(function (r) {
            var on = effRole(u) === r;
            return '<button class="rl-b' + (on ? ' on' : '') + '" type="button" data-urole="' + esc(u.id) + ':' + r +
              '" aria-pressed="' + (on ? 'true' : 'false') + '"><b>' + esc(roleName(r)) + '</b>' +
              '<small>' + esc(roleWhat(r)) + '</small></button>';
          }).join('') + '</div>' +
          '<div class="au-acts">' +
            '<button class="btn ghost sm" type="button" data-ban="' + esc(u.id) + '">' +
              esc(u.banned ? t.unban : t.ban) + '</button>' +
            '<button class="btn ghost sm danger" type="button" data-purge="' + esc(u.id) + '">' + esc(t.purge) + '</button>' +
          '</div>'
        : '');
  }).join('') + '</div>';
}
function renderAdminUsers() {
  var box = $('au-rows');
  if (box) box.innerHTML = auRowsHtml();
  var n = $('au-n');
  if (n) n.textContent = String(auList().length);
}
function viewAdminUsers() {
  var box = $('view-admin'), t = T();
  if (!box) return;
  var seg = [['joined', t.auSortJoined], ['name', t.auSortName], ['followers', t.auSortFollowers]].map(function (o) {
    var on = ADU.sort === o[0];
    return '<button class="seg-b' + (on ? ' on' : '') + '" type="button" data-aus="' + o[0] +
      '" aria-pressed="' + (on ? 'true' : 'false') + '">' + esc(o[1]) + '</button>';
  }).join('');
  box.innerHTML = '<a class="back" href="' + L('/admin') + '">' +
      '<svg class="ico flip" aria-hidden="true"><use href="#i-chev"/></svg>' + esc(t.adminTitle) + '</a>' +
    '<div class="lbl" style="margin-top:16px"><b>' + esc(t.adminUsers) + '</b>' +
      '<span class="chip" style="pointer-events:none" id="au-n">' + esc(num(ADU.list.length)) + '</span></div>' +
    '<div class="srchbar" style="margin-top:12px">' +
      '<svg class="ico" aria-hidden="true"><use href="#i-search"/></svg>' +
      '<input id="au-q" type="text" value="' + esc(ADU.q) + '" placeholder="' +
        esc(t.auSearch) + '" aria-label="' + esc(t.auSearch) + '" autocomplete="off"></div>' +
    '<div class="seg" style="margin-top:10px">' + seg + '</div>' +
    ((isAdmin() || isOwner())
      ? '<div class="frame state sm mailmove"><b>' + esc(t.mailMigrate) + '</b><p>' + esc(t.mailMigrateNote) + '</p>' +
        '<button class="btn ghost sm" type="button" data-mail-migrate="1">' + esc(t.mailMigrate) + '</button></div>'
      : '') +
    (ADU.msg ? '<p class="msg' + (ADU.msgBad ? ' bad' : '') + '" id="au-msg">' + esc(ADU.msg) + '</p>' : '') +
    migRepHtml() +
    '<div id="au-rows" style="margin-top:12px">' + auRowsHtml() + '</div>';
  probePrivate();
  if (!ADU.list.length && !ADU.loading && !ADU.fail) {
    loadUsers().then(function () { if (parseRoute().aview === 'users') renderAdminUsers(); });
  }
}

function viewAdminSettings() {
  var box = $('view-admin');
  if (box) box.innerHTML = adminSettingsHtml();
}
function ghSaveTok() {
  var t = T(), el = $('gh-tok');
  var v = el ? String(el.value || '').trim() : '';
  if (!v) { ghMsg(t.upNoToken, true); return; }
  ghSetToken(v);
  viewAdminSettings();          /* the field is rebuilt empty: the token stays out of the page */
  ghMsg(t.setSavedMsg, false);
}
function ghTestTok() {
  var t = T(), tk = ghToken();
  if (!tk) { ghMsg(t.upNoToken, true); return; }
  if (GHX.busy) return;
  GHX.busy = true;
  ghMsg(t.setTesting, false);
  fetch('https://api.github.com/repos/' + GH.owner + '/' + GH.repo, {
    headers: { Authorization: 'Bearer ' + tk, Accept: 'application/vnd.github+json' }
  }).then(function (r) {
    if (r.status === 401) throw { kind: 'bad' };
    if (r.status === 404) throw { kind: 'repo' };
    if (!r.ok) throw { kind: 'net' };
    return r.json();
  }).then(function (j) {
    GHX.busy = false;
    var can = !!(j && j.permissions && j.permissions.push);
    ghMsg(can ? t.setOk : t.setNoPush, !can);
  }).catch(function (e) {
    GHX.busy = false;
    var k = e && e.kind;
    ghMsg(k === 'bad' ? t.setBad : k === 'repo' ? t.setNoRepo : t.setNet, true);
  });
}
function ghClearTok() {
  var t = T();
  confirmBox({
    title: t.setClear, body: t.setClearQ, ok: t.setClear, danger: true,
    done: function () {
      ghSetToken('');
      viewAdminSettings();
      ghMsg(t.setClearedMsg, false);
    }
  });
}
/* a pasted link, used instead of an upload */
function linkOk(v) { return /^https:\/\/[^\s]+$/i.test(String(v || '').trim()); }
function applyImageLink(slot) {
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
function addPageLink() {
  var t = T(), el = $('ch-link'), msg = $('ch-link-msg');
  var v = el ? String(el.value || '').trim() : '';
  if (!linkOk(v)) {
    if (msg) { msg.className = 'upmsg bad'; msg.textContent = t.upLinkBad; }
    return;
  }
  AD.pages.push({ key: 'p' + (++UPKEY), name: 'link', url: v, pct: 100, err: '' });
  if (el) el.value = '';
  repaintStrip();
  if (msg) { msg.className = 'upmsg ok'; msg.textContent = t.chLinkOk; }
}

/* ---------- pull to refresh ----------
   overscroll-behavior-y:none keeps the browser's own indicator away, so this is
   the site's: a mono strip under the header that fills as you pull and reloads
   the view you are on. It never runs in the reader, never while a horizontal
   strip or a sheet has the touch, and never while an admin form is on screen:
   a pull must not throw away typing. */
var PTR = { on: false, y0: 0, x0: 0, d: 0, axis: '', busy: false, seq: 0, th: 64, max: 96 };

function ptrMount() {
  if (document.getElementById('ptr')) return;
  var el = document.createElement('div');
  el.id = 'ptr';
  el.className = 'ptr';
  el.setAttribute('aria-hidden', 'true');
  /* one line, in the member's language: the old strip put an English REFRESH label
     next to a calque of "release to refresh", which read as broken Arabic */
  el.innerHTML =
    '<span class="ptr-a"><svg class="ico" aria-hidden="true"><use href="#i-down"/></svg></span>' +
    '<span class="ptr-t" id="ptr-t"></span>' +
    '<i class="ptr-bar"><b></b></i>';
  document.body.appendChild(el);
  ptrMeasure();
  window.addEventListener('resize', ptrMeasure);
  window.addEventListener('load', ptrMeasure);
}
/* the strip hangs just under the header. A pull only starts at the very top of
   the page, where the status strip above the brand is still on screen, so the
   brand's bottom edge in viewport coordinates is the right number to use. */
function ptrMeasure() {
  var b = document.querySelector('.brand');
  if (!b) return;
  var top = Math.round(b.getBoundingClientRect().bottom);
  if (top > 0) document.documentElement.style.setProperty('--hdr-h', top + 'px');
}
function ptrBar(pct) {
  var el = $('ptr');
  var b = el && el.querySelector('.ptr-bar b');
  if (b) b.style.width = Math.round(pct * 100) + '%';
}
function ptrSet(d) {
  var el = $('ptr');
  if (!el) return;
  var h = el.offsetHeight || 40;
  var pct = Math.min(1, d / PTR.th);
  el.style.transform = 'translateY(' + (Math.min(d, h) - h) + 'px)';
  el.setAttribute('data-on', d > 0 ? '1' : '0');
  el.setAttribute('data-ready', pct >= 1 ? '1' : '0');
  ptrBar(pct);
  var t = $('ptr-t');
  if (t && !PTR.busy) t.textContent = pct >= 1 ? T().ptrRelease : T().ptrPull;
}
function ptrHide() {
  var el = $('ptr');
  if (!el) return;
  el.style.transform = '';
  el.setAttribute('data-on', '0');
  el.setAttribute('data-ready', '0');
  el.setAttribute('data-busy', '0');
  ptrBar(0);
}
/* what a pull actually reloads: the catalogue, and the document behind the
   account and the lists. The reader is left alone and an open form is never
   rebuilt under the person typing in it. */
function pullRefresh() {
  var r = parseRoute();
  if (r.view === 'read') return Promise.resolve(false);
  if (r.view === 'admin' && AD) return Promise.resolve(false);
  var first = (ME.refresh && (r.view === 'account' || r.view === 'lists'))
    ? loadDoc().catch(function () { return null; })
    : Promise.resolve(null);
  return first.then(function () { return refreshTitles(); }).then(function () { return true; });
}
function ptrRun() {
  var el = $('ptr'), t = $('ptr-t');
  var seq = ++PTR.seq;
  PTR.busy = true;
  if (el) { el.setAttribute('data-busy', '1'); el.setAttribute('data-on', '1'); el.style.transform = 'translateY(0)'; }
  if (t) t.textContent = T().ptrBusy;
  ptrBar(1);
  pullRefresh().then(function () {
    PTR.busy = false;
    if (seq !== PTR.seq) return;
    if (t) t.textContent = T().ptrDone;
    if (el) el.setAttribute('data-busy', '0');
    setTimeout(function () { if (seq === PTR.seq && !PTR.busy) ptrHide(); }, 900);
  });
}
function ptrNoTouch(t) {
  if (!t || !t.closest) return false;
  return !!t.closest('.fchips,.dd-menu,.sheet,#modal,.tabbar,.chsheet,.ptr,input,textarea,select,[contenteditable]');
}
function ptrStart(e) {
  PTR.on = false; PTR.d = 0; PTR.axis = '';
  if (PTR.busy || e.touches.length !== 1) return;
  if (document.body.getAttribute('data-view') === 'read') return;
  /* a form on screen: the gesture does not even start, so nobody sees a
     "refresh" that deliberately does nothing */
  if (document.body.getAttribute('data-view') === 'admin' && AD && AD.mode) return;
  if ((window.pageYOffset || document.documentElement.scrollTop || 0) > 0) return;
  if (ptrNoTouch(e.target)) return;
  ptrMeasure();
  PTR.on = true;
  PTR.y0 = e.touches[0].clientY;
  PTR.x0 = e.touches[0].clientX;
}
function ptrMove(e) {
  if (!PTR.on || PTR.busy || e.touches.length !== 1) return;
  var dy = e.touches[0].clientY - PTR.y0;
  var dx = e.touches[0].clientX - PTR.x0;
  if (!PTR.axis) {
    if (Math.abs(dy) < 8 && Math.abs(dx) < 8) return;
    /* a sideways drag belongs to whatever strip is under the finger */
    PTR.axis = Math.abs(dy) > Math.abs(dx) * 1.4 ? 'y' : 'x';
  }
  if (PTR.axis !== 'y') { PTR.on = false; return; }
  if (dy <= 0) { if (PTR.d) { PTR.d = 0; ptrHide(); } return; }
  if ((window.pageYOffset || 0) > 0) { PTR.on = false; ptrHide(); return; }
  PTR.d = Math.min(PTR.max, dy * 0.55);
  if (e.cancelable) e.preventDefault();
  ptrSet(PTR.d);
}
function ptrEnd() {
  if (!PTR.on) return;
  PTR.on = false;
  if (PTR.d >= PTR.th) ptrRun(); else ptrHide();
  PTR.d = 0;
}
function bindPtr() {
  ptrMount();
  document.addEventListener('touchstart', ptrStart, { passive: true });
  document.addEventListener('touchmove', ptrMove, { passive: false });
  document.addEventListener('touchend', ptrEnd, { passive: true });
  document.addEventListener('touchcancel', ptrEnd, { passive: true });
  document.addEventListener('error', imgFallback, true);
}

/* ---------- events ---------- */
function bindAdmin() {
  var box = $('view-admin');
  if (!box) return;
  box.addEventListener('click', function (e) {
    var el = e.target.closest ? e.target.closest(
      '[data-adg],[data-updel],[data-admdel],[data-admchdel],[data-admcancel],[data-pmv],[data-pdel],' +
      '[data-uplink],[data-chlink],#ad-save,#ad-likes-fix,#ch-save,#gh-save,#gh-test,#gh-clear'
    ) : null;
    if (!el) return;
    if (el.id === 'gh-save') { ghSaveTok(); return; }
    if (el.id === 'gh-test') { ghTestTok(); return; }
    if (el.id === 'gh-clear') { ghClearTok(); return; }
    if (el.hasAttribute('data-uplink')) { applyImageLink(el.getAttribute('data-uplink')); return; }
    if (el.hasAttribute('data-chlink')) { addPageLink(); return; }
    if (el.hasAttribute('data-updel')) {
      var slot = el.getAttribute('data-updel');
      AD[slot] = '';
      paintPrev(slot);
      var m = $('upm-' + slot);
      if (m) { m.className = 'upmsg'; m.textContent = ''; }
      return;
    }
    if (el.hasAttribute('data-admdel')) {
      var id = el.getAttribute('data-admdel');
      confirmBox({
        title: T().delTitleQ, body: T().delTitleLine, ok: T().yesDelete, danger: true,
        done: function () { adDeleteTitle(id); }
      });
      return;
    }
    if (el.hasAttribute('data-admchdel')) {
      var cid = el.getAttribute('data-admchdel'), tid = AD.id;
      confirmBox({
        title: T().delChQ, body: T().delChLine, ok: T().yesDelete, danger: true,
        done: function () { adDeleteChapter(tid, cid); }
      });
      return;
    }
    if (el.hasAttribute('data-pmv')) {
      movePage(el.getAttribute('data-pmv'), parseInt(el.getAttribute('data-dir'), 10));
      return;
    }
    if (el.hasAttribute('data-pdel')) { dropPage(el.getAttribute('data-pdel')); return; }
    if (el.id === 'ad-save') { adSaveTitle(); return; }
    if (el.id === 'ad-likes-fix') { recountTitleLikes(AD && AD.id); return; }
    if (el.id === 'ch-save') { adSaveChapter(); return; }
  });
  box.addEventListener('change', function (e) {
    var id = e.target && e.target.id;
    if (id === 'upf-cover' || id === 'upf-wide') {
      var f = e.target.files && e.target.files[0];
      e.target.value = '';
      if (f) adUpload(id === 'upf-cover' ? 'cover' : 'wide', f);
      return;
    }
    if (id === 'ch-files') {
      var picked = e.target.files ? [].slice.call(e.target.files) : [];
      e.target.value = '';          /* clearing the input empties the live FileList */
      if (picked.length) addPicked(picked);
    }
  });
}

/* ---------- boot ---------- */
/* A generated title page carries its own copy of the shell. If that copy came
   from an older build, this script would wire itself into markup that no longer
   matches. Send the visitor to the live app instead of a half-working page. */
function staleShell() {
  var pr = pathRoute();
  if (pr && !document.getElementById('view-explore')) {
    try { location.replace(BASE + '#/' + pr.lang + '/title/' + encodeURIComponent(pr.id)); return true; } catch (e) {}
  }
  return false;
}
/* ---------- build handshake ----------
   The page and the script must come from the same build. A browser that keeps an
   old index.html and fetches a new app.js gets a shell with elements the script
   does not expect; that used to abort the boot and leave skeletons up forever.
   Now it reloads once from the network, and if the reload cannot help, it draws
   what it can and says what broke. */
var BUILD = '37';
var SHELL_NEEDS = ['main', 'tabbar', 'view-account', 'view-settings'];
function shellMismatch() {
  var m = document.querySelector('meta[name="kader-build"]');
  var v = m ? String(m.getAttribute('content') || '') : '';
  if (v && v !== BUILD) return 'shell ' + v + ' / script ' + BUILD;
  for (var i = 0; i < SHELL_NEEDS.length; i++) {
    if (!document.getElementById(SHELL_NEEDS[i])) return 'shell missing #' + SHELL_NEEDS[i];
  }
  return '';
}
function selfHeal(why) {
  var last = 0;
  try { last = parseInt(sessionStorage.getItem('kader.heal') || '0', 10) || 0; } catch (e) {}
  /* one attempt a minute: a reload loop would be worse than the stale page */
  if (last && Date.now() - last < 60000) return false;
  try { sessionStorage.setItem('kader.heal', String(Date.now())); } catch (e) {}
  try {
    var u = location.href.split('#')[0];
    u += (u.indexOf('?') > -1 ? '&' : '?') + 'b=' + encodeURIComponent(BUILD) + location.hash;
    location.replace(u);
    return true;
  } catch (e) { return false; }
}
var BOOTERR = null;
function step(name, fn) {
  try { fn(); return true; }
  catch (e) {
    if (!BOOTERR) BOOTERR = { at: name, msg: String((e && e.message) || e) };
    return false;
  }
}
/* the page never stays on skeletons: whatever broke, it says so here */
function showBootError() {
  var t = {};
  try { t = T() || {}; } catch (e) {}
  var box = document.getElementById('empty') || document.getElementById('main');
  if (!box) return;
  box.innerHTML = '<div class="frame state"><span class="kick">BOOT</span><b>' +
    esc(t.errTitle || 'تعذّر تحميل الصفحة') + '</b><p>' + esc(t.errLine || '') + '</p>' +
    (BOOTERR ? '<p class="sync-err" dir="ltr">' + esc(BOOTERR.at + ': ' + BOOTERR.msg) + '</p>' : '') +
    '<button class="btn ghost" type="button" data-retry="1">' + esc(t.retry || 'إعادة المحاولة') + '</button></div>';
  box.removeAttribute('hidden');
}
function boot() {
  if (staleShell()) return;
  var why = shellMismatch();
  if (why && selfHeal(why)) return;
  STATIC_DOC = !!pathRoute();
  step('storage', function () {
    var th = lsGet('kader.theme', '');
    if (th === 'light' || th === 'dark') state.theme = th;
    state.lang = lsGet('kader.lang', 'ar') === 'en' ? 'en' : 'ar';
    state.list = lsJSON('kader.list', [], isArr);
  });
  step('session', function () { loadSession(); loadReaderSet(); AUTO.speed = parseInt(lsGet('kader.rdspeed', '45'), 10) || 45; });
  step('theme', function () { applyTheme(); applyReaderSet(); });
  step('bind', function () { bind(); });
  step('auth', function () { updateAuthUI(); });
  step('render', function () { render(); });   /* the chrome first, then the data */
  step('route', function () { route(); });     /* and whatever URL this page opened on */
  step('load', function () { load(); });
  if (BOOTERR) showBootError();
  if (ME.refresh) {
    step('doc', function () {
      loadDoc().then(function (d) {
        if (!d) return;
        DOC = d;
        ME.name = DOC.name || ME.name;
        state.list = isArr(DOC.lists) ? DOC.lists.slice() : [];
        lsSet('kader.list', JSON.stringify(state.list));
        updateAuthUI(); render(); route(); pruneStale(); migratePhoto();
        recountMine();
        loadNotifs();
      }).catch(function () { clearSession(); updateAuthUI(); });
    });
  }
}
/* a throw anywhere before the first render must not look like a slow network */
window.addEventListener('error', function (e) {
  if (state.loaded || state.failed) return;
  state.loaded = true; state.failed = true;
  if (!BOOTERR) BOOTERR = { at: 'script', msg: String((e && e.message) || 'error') };
  try { render(); } catch (err) {}
  showBootError();
});
window.addEventListener('unhandledrejection', function (e) {
  if (state.loaded || state.failed) return;
  state.loaded = true; state.failed = true;
  var r = e && e.reason;
  if (!BOOTERR) BOOTERR = { at: 'promise', msg: String((r && r.message) || r || 'rejected') };
  try { render(); } catch (err) {}
  showBootError();
});
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();
