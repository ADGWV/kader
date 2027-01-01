# رفع الصور على GitHub

الصور في كادر (أغلفة العناوين، البانرات، وصفحات الشابترات) مش على Firebase Storage: المشروع على خطة Spark، وStorage محتاج خطة Blaze وبطاقة. البديل: الصورة بتتكتب في مستودع الموقع نفسه على GitHub، وتُخدم من نفس دومين الموقع.

## إزاي بيشتغل

1. اللوحة تقرا الملف في المتصفح وتحوّله base64.
2. تبعته `PUT https://api.github.com/repos/ADGWV/kader/contents/assets/uploads/<path>` بتوكن الأدمن.
3. GitHub يعمل commit على `main`، والملف يبقى على `https://raw.githubusercontent.com/ADGWV/kader/main/assets/uploads/<path>` — الرابط ده بيقرا الملف لحظة ما الـcommit يتسجل، مش بعد إعادة بناء Pages.
4. الرابط المطلق ده بيتحفظ في Firestore: `coverUrl`، `coverWideUrl`، أو مصفوفة `pages` في الشابتر.

**الاحتياطي:** أي `<img>` في الموقع بيراقب فشل التحميل (listener واحد على `document` بوضع capture). لو رابط `raw` مافتحش — بعض الشبكات بتحجبه — الصورة بتتبدّل لوحدها بنفس المسار على `https://adgwv.github.io/kader/assets/uploads/…`، واللي بتبقى موجودة هناك بعد دقيقة من الـcommit. علامة `data-fb="1"` بتمنع أي حلقة لو الاتنين فشلوا. العناوين المحفوظة قبل كده بروابط دومين الموقع مش بتتغيّر وبتشتغل زي ما هي.

مسار الملف: `assets/uploads/titles/<titleId>/<timestamp>-<rand>.<ext>`، وصفحات الشابتر: `assets/uploads/titles/<titleId>/chapters/<chapterNumber>/<timestamp>-<rand>.<ext>`. العنوان الجديد اللي لسه مش محفوظ بيستخدم `titles/_new`.

## التوكن

- النوع: fine-grained personal access token، مش كلاسيكي.
- Repository access: **Only select repositories** ← `ADGWV/kader` بس.
- Permissions: **Contents: Read and write**، والباقي No access.
- Expiration: حط مدة (٩٠ يوم مثلًا) بدل «No expiration».
- مكانه: `localStorage` بمفتاح `kader.gh` على جهاز الأدمن. مش في الكود، مش في المستودع، مش في Firestore، ومش بيتكتب في أي سجل.

الخطوات دي مكتوبة جوه اللوحة نفسها في `#/ar/admin/settings`، ومعاها زر «اختبار» بيتأكد إن التوكن شايف المستودع وعنده صلاحية كتابة، وزر «مسح».

### لو التوكن اتكشف

1. GitHub ← Settings ← Developer settings ← Personal access tokens ← Fine-grained tokens ← التوكن ← Revoke.
2. اعمل توكن جديد والصقه في `#/ar/admin/settings`.

التوكن محفوظ في متصفح الجهاز، فأي حد يفتح الجهاز ويقرا `localStorage` يقدر يكتب على المستودع. عشان كده: مدة انتهاء قصيرة، والتوكن على المستودع ده بس.

## الحدود

- 3 ميجابايت للصورة الواحدة. الملف الأكبر بيترفض في المتصفح قبل أي رفع، والسبب مكتوب على الصورة نفسها.
- كل صورة = commit واحد على `main`. رفع عشر صفحات = عشرة commits. ده مقصود: كل ملف مستقل، وفشل واحد مش بيوقف الباقي.
- الصورة بتظهر فورًا بعد الرفع. لو `raw` اتأخر أو اتحجب عند حد، الاحتياطي على دومين الموقع بيغطي بعد دقيقة من الـcommit.
- GitHub بيحذّر عند 1 جيجابايت في المستودع، وحد GitHub Pages حوالي 5 جيجابايت. صور مضغوطة بحجم 200–600 كيلو تكفي سنين.
- الـworkflow `refresh-title-pages.yml` بيعمل commit لـ`ar` و`en` بس، فمش بيتعارض مع `assets/uploads`.

## بديل الرفع: لينك صورة

كل صورة في اللوحة جنبها خانة «لينك صورة». لو الصورة موجودة على رابط `https://` جاهز، الصقه واضغط «استخدم اللينك» — بيتحفظ زي ما هو في نفس الحقل، ومفيش commit ولا انتظار لإعادة البناء.

## ملفات ذات صلة

- `assets/js/app.js` — قسم `images: the repository, not Firebase Storage` (إعدادات `GH`، `uploadFile`، شاشة الإعدادات).
- `docs/storage-rules-stage4.txt` — قواعد Storage، محفوظة للمرجع بس ومش مستخدمة.
