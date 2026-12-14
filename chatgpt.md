## 2026-12-12 — إضافة مصدر احتياطي موثّق لقائمة المساجد

- **الملاحظة الواردة من المستخدم:** البحث عن «مسجد في الجزائر العاصمة» يعرض بطاقة الخريطة العامة فقط، دون قائمة مساجد؛ زر Google Maps العام لا يعوّض روابط كل مسجد.
- **التشخيص من الكود:** بعد فشل Overpass أو عودته بلا عناصر، كان المسار ينتقل مباشرةً إلى الحالة العامة. كان هناك بحث Nominatim للأسماء المحددة فقط، ولم يكن هناك fallback لنوع POI العام (المساجد).
- **التعديل على فرع العمل فقط:** `modules/dz-maps/index.js` يعيد المحاولة عبر Nominatim بعبارات عربية وفرنسية/إنجليزية للمدينة المحلولة عندما يكون النوع مسجدًا ولا تعود نتائج Overpass. يقبل fallback فقط عناصر `amenity=place_of_worship` أو `mosque`، أو أسماء تتضمن مؤشرات مسجد معروفة، ويزيل التكرار حسب الإحداثيات. أضيف تسجيل تحذير Overpass دون كشف بيانات حساسة.
- **اختبار الانحدار:** أضيفت assertions للتحقق من fallback وتصنيف النتائج.
- **Commits:** `72dbd84748b17cbe80a68a8a887809e02509b6c8` (الكود)، `a2db5cfb0612748fe4b1495c794a9f4f144ae991` (الاختبارات).
- **ما لم يتحقق بعد:** لم يتم بعد نجاح build جديد أو اختبار endpoint/واجهة Preview بعد هذا التعديل. لا يُعد وجود fallback في الكود دليلًا على أن Nominatim سيعيد نتائج في كل مرة.
- **حدود النشر:** التغيير على `feature/mosque-google-maps-option` فقط. لا دمج لـPR #241 ولا نشر إنتاجي ولا تغيير Cloudflare/Vercel. يجب فحص Preview الجديد قبل أي قرار آخر.


### تحديث متابعة — 2026-12-12
- تصحيح assertion الاختبار ليطابق قالب بحث المدينة، commit: `12628aec893826edeae236ab57bf048f96da5d23`.
- Workers Build المرتبط بهذا الـSHA: `690ad43e-7cc7-410b-a501-12be3c06f2b7`، الحالة عند آخر فحص: `queued`؛ لا توجد نتيجة build أو Preview جديدة مؤكدة بعد.
- أول build للـfallback `72dbd84748b17cbe80a68a8a887809e02509b6c8` والاختبارات الوسيطة لم تكن قد اكتملت بعد؛ اعتمد build الـSHA الأحدث أعلاه عند التحقق.

### الخطوة التالية
1. تحقق من تشغيل واكتمال Workers Build على commit الاختبارات أعلاه.
2. إذا نجح البناء، اختبر «مسجد في الجزائر العاصمة» في Preview الجديد؛ يجب أن تظهر أسماء المساجد، ولكل نتيجة OSM وGoogle Maps بإحداثياتها.
3. إذا بقيت القائمة فارغة، افحص سجل تحذير Overpass ونتيجة Nominatim الفعلية قبل إضافة مصدر ثالث؛ لا تُنشئ أسماء مساجد تخمينية.
4. لا تدمج ولا تنشر للإنتاج دون موافقة منفصلة صريحة.

---

# DZ-GPT — دليل الوكيل السريع (ابدأ من هنا)

> **تعليمات إلزامية لأي وكيل/مساعد يواصل العمل على المشروع:** اقرأ هذا القسم أولاً، ثم افتح فقط سجل المهمة ذات الصلة في هذا الملف. لا تبدأ باستكشاف المستودع من الصفر، ولا تطلب من المستخدم إعادة معلومات موجودة هنا. حدّث هذا الملف بعد كل مرحلة مع SHA والاختبارات والنشر وما بقي غير متحقق.

## تعليمات المستخدم الدائمة للوكلاء

- اعتبر هذا المستودع وملف `chatgpt.md` ذاكرة المشروع المشتركة والدليل المرجعي الأساسي بين الوكلاء والجلسات.
- عند بدء أي مهمة: افتح [المستودع](https://github.com/Nadirinfograph23/DZ-GPT) و[هذا الدليل](https://github.com/Nadirinfograph23/DZ-GPT/blob/devin/1774405518-init-dz-gpt/chatgpt.md) أولاً، ثم افحص HEAD الحالي وسجل المهمة المرتبط بها. لا تطلب من المستخدم إعادة عنوان المستودع أو الفرع أو معلومات المشروع المسجلة هنا.
- لا تبدأ استكشافاً شاملاً من الصفر: استخدم «خريطة البدء السريع» و«فهرس سجلات التسليم» أعلاه، واقرأ فقط الملفات والمقاطع اللازمة للمهمة الحالية.
- اعتبر السجل الأحدث الخاص بالمهمة هو الحالة التشغيلية، والسجلات الأقدم تاريخاً فقط. عند التعارض، قدّم الكود وHEAD ونتائج CI والإنتاج على أي وصف قديم.
- بعد كل مرحلة ذات قيمة، سجّل ما تم وما لم يتم، وروابط commits وActions، وأوامر/نتائج الاختبار، وحالة النشر، وأول خطوة تالية قابلة للتنفيذ.
- لا تعتبر تحديث `chatgpt.md` وحده تغييراً في التطبيق أو دليلاً على النشر. حافظ على سجل التسليم قابلاً للاستمرار، ولا تضع أسراراً أو رموز وصول فيه.

## هوية المشروع والوصول

- **اسم المشروع:** DZ-GPT / DZ Agent.
- **المستودع:** [Nadirinfograph23/DZ-GPT](https://github.com/Nadirinfograph23/DZ-GPT)
- **عنوان GitHub المباشر:** https://github.com/Nadirinfograph23/DZ-GPT
- **ملف تسليم الوكلاء:** https://github.com/Nadirinfograph23/DZ-GPT/blob/devin/1774405518-init-dz-gpt/chatgpt.md
- **الفرع النشط للعمل:** `devin/1774405518-init-dz-gpt`
- **الموقع الحي:** https://dzagent.app/
- **واجهة DZ Agent:** https://dzagent.app/dz-agent
- **Cloudflare Worker الإنتاج:** `dzagent` على النطاق `dzagent.app`.
- **مصدر الحقيقة لحالة العمل:** هذا الملف + أحدث HEAD للفرع + GitHub Actions + علامات نسخة الإنتاج. لا تعتمد على ملخص محادثة قديم إذا تعارض مع هذه المصادر.

## آخر حالة مؤكدة — 2026-11-28

- **HEAD الحالي للفرع عند تحديث هذا الدليل:** `9707bc3cfac3eb0078347103acfc347cfa066258` (تحديث توثيق فقط).
- **آخر commit تطبيق منشور:** `6e9ba7a60e9bd6c3e059db7a235c631e88cc31f1`.
- **عملية CI والنشر:** [GitHub Actions run 46147644535](https://github.com/Nadirinfograph23/DZ-GPT/actions/runs/46147644535) — النتيجة `success`.
- **Cloudflare deployment:** `df514b45-fa78-40f1-839b-8618e3f70993`، Worker version `b2cfdcac-6f75-43ca-b91f-fc379e0bdcc4`، وقت النشر المسجل `2026-11-28T13:04:20Z`.
- **تطابق الإصدار:** فحوص CI لـ `/api/version` و`/version.json` نجحت مع SHA التطبيق أعلاه.
- **آخر تحديث لهذا الدليل:** commit `9707bc3cfac3eb0078347103acfc347cfa066258`، توثيق فقط ولا يغيّر التطبيق المنشور.
- **مهم جداً:** بطاقة الدوري الجزائري موصولة الآن بمسار البيانات الحقيقي، لكن استجابة endpoint الحية والعرض المرئي لم يتسنّ التحقق منهما من متصفح فعلي في جلسة الإصلاح. لا تكتب أن البيانات الحية أو العرض المرئي تأكدا قبل اختبارهِما.
- **إشعار التحديث المقصود:** شريط مثبت أعلى الصفحة يتضمن زر «تحديث الآن» وعداً تنازلياً 15 ثانية ثم تحديثاً تلقائياً. تمت استعادة هذا السلوك في `src/utils/versionChecker.ts`، لكن ظهوره وتفاعله لم يُفحصا بصرياً في متصفح حقيقي بعد النشر.

## خريطة البدء السريع

ابدأ من هذه الملفات بحسب نوع المهمة، ولا تتصفح كل المشروع بلا داعٍ:

| المسار | الغرض المعروف |
|---|---|
| `server.js` | مدخل تشغيل الخادم؛ `npm run dev` و`npm start` يشغّلان هذا الملف |
| `src/pages/DZAgent.tsx` | صفحة DZ Agent وتجميع الواجهة |
| `src/components/DZDashboard.tsx` | لوحة المعلومات وبطاقاتها، ومنها بطاقة الدوري الجزائري |
| `src/utils/versionChecker.ts` | فحص الإصدارات وإشعار التحديث العلوي وزر التحديث والعد التنازلي |
| `src/lib/lfp-dashboard.js` | تطبيع بيانات مباريات LFP القادمة من API |
| `tests/lfp-dashboard.test.js` | اختبارات تطبيع بيانات بطاقة الدوري |
| `lib/news-answer.js` | تنسيق/تنقية إجابات الأخبار وبيانات المصادر؛ راجع سجلات الأخبار أدناه |
| `src/pages/DZTube.tsx` | واجهة DZ Tube |
| `src/lib/dz-tube-download-fallback.js` | fallback تنزيل DZ Tube |
| `scripts/generate-build-info.js` | توليد بيانات الإصدار/البناء |
| `package.json` | أوامر التطوير والبناء والاختبارات |
| `.github/workflows/deploy-cloudflare-worker.yml` | مسار CI ونشر Cloudflare Worker |

هذه خريطة توجيه وليست ادعاءً بأنها تشمل كل ملفات المشروع. ابحث عن المسار الفعلي في الكود عند الحاجة، وتحقق من HEAD قبل اعتماد أي ملاحظة قديمة.

## دورة العمل القياسية لأي وكيل

1. **استلام المهمة:** اقرأ هذا الدليل، ثم استخدم البحث داخل الملف عن عنوان آخر سجل مرتبط مباشرة بالمهمة (مثل `LFP` أو `DZ Tube` أو `version notification`). اقرأ السجل كاملاً وخطوات الاستمرار فيه.
2. **تثبيت الحالة:** افحص الفرع وHEAD وملفات المهمة الحالية قبل التعديل. قارن مع سجل آخر commit؛ لا تفترض أن SHA المسجل هنا ما زال HEAD إذا ظهرت commits أحدث.
3. **تحديد السبب:** تتبع مصدر البيانات → API/Worker → تحويل البيانات → مكوّن الواجهة → حالة العرض. افحص payload الفعلي إن أمكن، ولا تخلط بين وجود route ونجاح بياناته.
4. **أصغر تغيير ممكن:** غيّر أقل عدد من الملفات، وحافظ على التصميم والسلوك غير المرتبط بالمهمة. لا تعِد كتابة مكوّن أو خدمة كاملة دون ضرورة مثبتة.
5. **اختبار الانحدار:** أضف اختباراً مركزاً للحالة التي أصلحتها، وأدرجه في سلسلة البناء عند ملاءمة ذلك. شغّل الاختبار المستهدف ثم `npm run build`.
6. **التوثيق:** حدّث هذا الملف في commit مستقل أو ضمن التغيير، مع: السبب، الملفات، SHA، الأوامر والنتائج، ما تحقق في الإنتاج، وما بقي غير متحقق.
7. **النشر:** الدفع إلى فرع العمل قد يشغّل Workflow النشر تلقائياً. **لا تدفع تغييراً سيُنشر إلى الإنتاج ولا تطلق نشرًا مباشراً قبل موافقة المستخدم الصريحة للمهمة/الإصدار.** لا تعتبر commit وحده نشراً.
8. **إثبات النشر:** راقب GitHub Actions للـSHA المحدد، تحقق من نجاح البناء والنشر، ثم طابق `/api/version` و`/version.json` مع SHA المنشور. اختبر endpoint الخاص بالمهمة، ثم افحص الصفحة بمتصفح فعلي إن كان المطلوب إثبات الشكل أو التفاعل.
9. **تقرير صادق:** افصل دائماً بين «الكود تغيّر»، «الاختبارات نجحت»، «نُشر»، «endpoint الحي نجح»، و«تم الفحص البصري». لا ترفع مستوى الادعاء دون دليل.
10. **التسليم للوكيل التالي:** أضف عنواناً مؤرخاً في هذا الملف، واذكر أول خطوة تالية بالضبط. لا تترك قائمة عامة مثل «تابع الفحص».

## أوامر المشروع المعروفة

- التطوير: `npm run dev`
- البناء الكامل (يشمل اختبارات الانحدار المضافة ثم TypeScript وVite): `npm run build`
- التشغيل الإنتاجي محلياً: `npm start`
- فحص ESLint: `npm run lint`
- اختبارات مستقلة معروفة: `npm run test:build-info`, `npm run test:version-check-state`, `npm run test:build-announcement`, `npm run test:news-answer`, `npm run test:dz-tube-download-fallback`.
- بناء المشروع حالياً يشغّل أيضاً اختبارات image prompt translation وimage loading phase وLFP dashboard وDZ Tube fallback وbuild info.
- راجع `package.json` قبل استخدام اسم أمر غير مذكور؛ لا تخترع scripts أو تفترض مدير حزم مختلفاً.

## النشر والتحقق — قواعد ثابتة

- مسار النشر المعتمد: `.github/workflows/deploy-cloudflare-worker.yml`.
- الدفع إلى فرع العمل أو `main` يمكن أن يطلق النشر وفق إعدادات الـworkflow؛ تحقق من triggers الفعلية قبل كل عملية.
- لا تستخدم تعديل Cloudflare اليدوي بديلاً عن Workflow، ولا تغيّر DNS أو إعدادات Zone أو Secrets خارج نطاق المهمة.
- لا تطلب من المستخدم أي token أو password ولا تطبع الأسرار في السجلات.
- قد تمنع حماية anti-bot طلبات curl إلى بعض مسارات `/api/*`. لا تتجاوزها ولا تنتحل User-Agent متصفح. استخدم مسار تحقق مسموحاً أو متصفحاً حقيقياً، وسجّل القيد كما هو.
- فحوص version markers لا تثبت وحدها أن كل endpoint أو تفاعل UI يعمل. اختبر كل مسار وظيفي على حدة.
- أي إصدار إنتاجي جديد يتطلب موافقة صريحة من المستخدم قبل النشر.

## فهرس سجلات التسليم التفصيلية

استخدم البحث داخل هذا الملف للانتقال إلى هذه العناوين، واقرأ أحدث سجل خاص بالمهمة قبل لمس الكود:

- `2026-12-07 — تثبيت مجمّع الأخبار الجزائرية ونافذة قراءة المقال`: RSS متعدد المصادر، التخزين المستمر، واستخراج المقالات.
- `2026-11-28 — إصلاح ربط مباريات الدوري واستعادة إشعار التحديث التلقائي`: آخر إصلاح LFP وإشعار التحديث، SHA النشر، CI، Cloudflare deployment، وحدود التحقق الحي.
- `2026-11-28 — متابعة إصلاح بطاقة الدوري الجزائري الفارغة (LFP)`: التشخيص السابق وخطة الاستمرار.
- `2026-11-09 — DZ Tube download fallback recovery`: مسار fallback التنزيل، الاختبارات، النشر، وما بقي للفحص.
- `2026-10-20 — Image-generation loading and deployment announcement`: تحميل توليد الصور وإعلانات الإصدار.
- `2026-10-11 — Version notification race and stale-client detection`: منطق اكتشاف النسخة وإشعار التحديث وحالات السباق.
- `2026-10-22 / 2026-10-23 — إصلاح بطاقة الأخبار وتوحيد أخبار DZ Agent`: مصدر الأخبار، polling، تنقية العناوين وعرض المصادر.
- `2026-10-20 — Restore iOS theme and manual robot launcher` و`2026-10-21 — DZ Agent iOS glass theme handoff`: تصميم الصفحة والروبوت اليدوي وحدود التحقق.
- بقية العناوين المؤرخة في هذا الملف هي سجل تاريخي؛ لا تفترض أن كل قرار قديم ما زال سارياً إذا خالف سجلاً أحدث أو الكود الحالي.

---

## 2026-10-23 — توحيد أخبار DZ Agent وإزالة إشعار العاجل

- **النطاق:** `Nadirinfograph23/DZ-GPT`، الفرع `devin/1774405518-init-dz-gpt`؛ HEAD قبل التعديل `4680d88394172abe2763753804b57f9ee6566c3f`.
- **الطلب:** إزالة شريط الأخبار المثبت أعلى DZ Agent، وملء بطاقة الأخبار من مصدر الأخبار نفسه، مع عدم عرض المحتوى المصنف صراحةً إعلانياً.
- **ما تحقق قبل التعديل:** `https://dzagent.app/api/dz-agent/news?limit=8` أعاد HTTP 200 وحقلاً `items` بعناوين ومصادر وروابط وتواريخ؛ البطاقة كانت تجلب عناوينها من RSS مختلفة مباشرةً في المتصفح، بينما كانت الصفحة تعرض `BreakingNewsBanner`.
- **التغيير في هذا الإصدار:** حذف استيراد/عرض `BreakingNewsBanner`، توصيل بطاقة أخبار DZ Agent بواجهة `/api/dz-agent/news?limit=8` نفسها، وإبقاء مصادر الرياضة والتقنية كما هي. يزيل الفلتر العناوين والمصادر ذات العلامات الترويجية الصريحة، لكنه يبقي الإعلان/البلاغ الرسمي المحايد. أضيفت اختبارات انحدار للتمييز بينهما.
- **النشر:** الدفع إلى هذا الفرع يشغّل `.github/workflows/deploy-cloudflare-worker.yml` وينشر Worker الإنتاج تلقائياً؛ لا توجد حاجة لتغيير إعدادات Cloudflare يدوياً. يجب تأكيد نجاح البناء والنشر ومطابقة نسخة الإنتاج للـSHA قبل ادعاء اكتمال النشر.

### متابعة التحقق بالترتيب
1. افحص نتيجة `npm run build` في GitHub Actions المرتبط بـSHA التغيير، وأصلح أي فشل قبل اعتبار المهمة مكتملة.
2. تحقق من نجاح خطوة نشر Cloudflare وخطوتي مطابقة `/api/version` و`/version.json` لنفس SHA.
3. افحص `/api/dz-agent/news?limit=8` وأن الاستجابة تحتوي عناوين، ثم تحقق بصرياً من `/dz-agent` في متصفح عند توفره.
4. لا تدّعِ تحققاً بصرياً أو نجاحاً إنتاجياً إلا إذا ظهرت أدلتهما فعلاً.

---

## 2026-10-22 — إصلاح بطاقة أخبار DZ Agent وعرض المصادر

- **النطاق:** `Nadirinfograph23/DZ-GPT`، الفرع `devin/1774405518-init-dz-gpt`؛ HEAD قبل الإصلاح `34bdb7acb284cb8d3143a194f54743a5aa867e89`.
- **ما تحقق مباشرة:** `/api/dz-agent/news?limit=8` على الإنتاج أعاد HTTP 200 وعناوين RSS جزائرية حديثة. لذلك لم يكن تعطل البطاقة بسبب توقف مصادر RSS نفسها.
- **سبب تعطل بطاقة الصفحة:** `src/components/BreakingNewsBanner.tsx` كان يعتمد حصريًا على `/api/breaking-news/stream` (SSE). مسار Cloudflare Worker يمر عبر `handleWithExpress` الذي يجمع chunks ولا ينشئ `Response` إلا عند `res.end()`، بينما SSE اتصال مفتوح لا ينتهي؛ كما أن `flushHeaders()` في الجسر لا يرسل الرؤوس. طلب الإنتاج لم يُرجع استجابة البث خلال مهلة التحقق. الحل المعتمد: polling دوري لواجهة الأخبار القائمة بدل SSE، مع منع تكرار العناوين.
- **مصادر خارجية:** `Nadirinfograph23/dz-news` يحتوي README فقط، و`Nadirinfograph23/news-algeria` يحتوي README و`index.html` فقط؛ لا يوجد في أي منهما جامع RSS إنتاجي. لا تضفهما اعتمادًا.
- **سبب ظهور الروابط داخل الإجابة:** `/api/dz-agent-chat` كان يبني كل عنوان بصيغة Markdown `[العنوان](الرابط)` ويضيف اسم المصدر بجانب كل خبر، ولم يمرر `newsItems`. الواجهة `DZChatBox` تملك بالفعل دعم `newsItems` وشريط أيقونات المصادر أسفل الرسالة.
- **التعديل:** البطاقة تجلب `/api/dz-agent/news?limit=8` كل 5 دقائق وتعرض آخر العناوين أولًا ثم الجديد فقط. `lib/news-answer.js` ينظف العناوين من الروابط والترميز وMarkdown، ويعيد نصًا مرتبًا مع `newsItems` metadata لتوليد favicon chips أسفل الرد. المساران المباشر والاحتياطي في Worker يستخدمان formatter نفسه. أضيفت regression tests إلى `npm run build`.
- **Cloudflare:** قراءة zone وWorker نجحت عبر التكامل، لكن `GET /v4/user/tokens/verify` أعاد HTTP 401 `Invalid API Token`؛ لا تُجرِ تغييرات يدوية على Cloudflare بهذا الاتصال. مسار الإنتاج المصرح به هو GitHub Actions في `.github/workflows/deploy-cloudflare-worker.yml`.
- **التفويض:** وافق المستخدم في 2026-10-22 على مواصلة هذه المهمة حتى الإنتاج؛ الدفع إلى هذا الفرع يشغّل النشر تلقائيًا.

### الاستمرار بالترتيب
1. اقرأ هذا القسم، ثم تحقق من HEAD الفرع و`/api/version` قبل أي تعديل.
2. لإصلاح/توسيع بطاقة الأخبار، استخدم polling إلى `/api/dz-agent/news?limit=8`؛ لا تعد SSE من خلال جسر Worker الحالي. غيّر RSS engine فقط إذا فشل endpoint نفسه.
3. لردود الأخبار، استخدم `buildNewsAnswer()` وأرسل `newsItems`; لا تضع روابط المقالات أو أسماء المصادر داخل نص العناوين. الواجهة تعرض الأيقونات من metadata.
4. شغّل `npm run test:news-answer` و`npm run build`، ثم راقب GitHub Actions للـSHA الذي دفعته. لا تدّع النشر قبل نجاح الـworkflow وتطابق `/api/version`.
5. بعد النشر، افحص `/api/dz-agent/news?limit=8` واطلب خبرًا عبر `/api/dz-agent-chat`; يجب أن يخلو `content` من روابط Markdown/HTTP وأن يحتوي `newsItems`. التحقق البرمجي لا يثبت شكل الأيقونات بصريًا؛ افحص صفحة `/dz-agent` بمتصفح حقيقي عند توفره.
6. إذا احتجت تغييرات مباشرة في إعدادات Cloudflare، أصلح/حدّث مفتاح التكامل من Replit أولًا ثم أعد التحقق؛ لا تطلب المفتاح في المحادثة.

**حالة هذه التذكرة:** الكود والاختبار والتوثيق قيد التحديث؛ لم يُتحقق بعد من نتيجة نشر هذا الـSHA.

---

## 2026-10-21 — DZ Agent iOS glass theme handoff

- Target: Nadirinfograph23/DZ-GPT, branch devin/1774405518-init-dz-gpt. Baseline HEAD before this task: 0a98dcc707331d281f734f9fdb657b49c955f5f2.
- Added a route-scoped iOS glass visual layer in src/styles/dz-agent-ios.css and imported it from src/pages/DZAgent.tsx. The style follows the homepage palette (dark slate, blue/indigo highlights), adds translucent surfaces, larger touch targets, safe-area spacing, visible keyboard focus and reduced-motion handling. Existing six accent choices still map to their own colors.
- No chat handlers, API calls, control logic, button behavior, routes, or links were changed. Direct source comparison confirms src/pages/DZAgent.tsx differs from baseline only by the new stylesheet import. CSS brace/comment/string balance passed, and every selector is scoped under .dza-layout.
- Source commits: 5e3cc233fc4a32759b8384857b91b22f3e7b414d (CSS) and 2fae6c3c5608ae8e97ae5afe3ab5f0c47630aef4 (page import). Both messages include [skip ci]. Exact-SHA Actions queries returned no runs for either commit; no build or browser visual check has been run for these changes.
- Production path: .github/workflows/deploy-cloudflare-worker.yml deploys the Worker on pushes to this branch or main. The current live /api/version still reports b182ccd8f9fde0144814e6f433ad4902dbe0d75e; this UI change is not deployed. Do not dispatch a production workflow without explicit user approval.
- Cloudflare REST check: the zone listing succeeded and returned the dzagent.app zone permission metadata, but GET /v4/user/tokens/verify returned HTTP 401 / Invalid API Token. Full API credential validity is therefore not confirmed. No DNS, Worker, cache, secret, or zone setting was changed. Update the Cloudflare API token/permissions in the existing Replit connection before direct control-plane changes; never paste the key into chat.

### Ordered continuation
1. Ask for explicit approval before releasing to production; this branch’s push workflow deploys the Worker.
2. If approved, run npm run build for the exact branch head and inspect the resulting Actions run. Fix any build failure before deployment.
3. After a successful approved deployment, verify /api/version and /version.json against the exact deployed SHA, then visually check /dz-agent on desktop and mobile. Do not claim visual verification until a browser rendering is inspected.
4. If direct Cloudflare account/zone changes become necessary, update the existing Cloudflare API connection and verify the token before writing.

---

## 2026-10-20 — Restore iOS theme and manual robot launcher

- Root cause confirmed: production before the direct release served `ui/dz-home-amoled` (`7f63e04`). The released `devin/1774405518-init-dz-gpt` source was still at the older `8ac0d404` base and did not include the draft PR #62 visual changes, replacing the homepage, announcement and PWA styling.
- Corrective patch restores the visual theme plus requested robot behavior from PR #62: `src/App.css`, `src/styles/dz-home.css`, `src/styles/site-announcement.css`, `src/styles/global-robot.css`, `src/pages/DZHome.tsx`, and `src/components/GlobalRobot.tsx`. The robot remains hidden by default on the homepage, with the bottom-left restore button opening it manually. Existing certificate and QuickNav fixes are preserved.
- Production deployment verified on 2026-10-20 for source SHA `b182ccd8f9fde0144814e6f433ad4902dbe0d75e`: GitHub Actions run [39455982861](https://github.com/Nadirinfograph23/DZ-GPT/actions/runs/39455982861) succeeded. Build, Worker deploy, production version checks, static version fallback, and production smoke-test steps all passed.
- Live checks on `https://dzagent.app`: `/api/version` and `/version.json` both returned HTTP 200 and the exact source SHA plus target branch; `/` returned HTTP 200. The served stylesheet returned HTTP 200 and contains the restored home, announcement, PWA, and robot-restore selectors. This confirms deployment markers and assets, not real-browser rendering or click-through.
- Real-browser visual QA remains outstanding for the iOS homepage, announcement, PWA prompt, bottom-left robot restore button, and certificate link. Do not claim those interactions were visually verified.
- Cloudflare REST connector again returned HTTP 403 / code 9109 (invalid API-key credential). No Cloudflare account, zone, DNS, or Worker settings were read or changed. Update the existing Replit Cloudflare connection credential/permissions before direct account-level checks; never paste the key into chat.

## 2026-10-20 — Direct production: certificate navigation and global QuickNav iOS finish

- Target: `Nadirinfograph23/DZ-GPT`, branch `devin/1774405518-init-dz-gpt`. The user explicitly authorized direct production for this change.
- Fix the standalone certificate page's Home entry: replace the hard-coded `https://dz-gpt.vercel.app/` destination with same-origin `/`, so it returns to the current site instead of a different host. The same one-line correction was already present in open draft PR #62, but the release branch still had the old URL.
- Restyle the global React QuickNav FAB in `src/styles/quick-nav.css` with a dark iOS glass surface, blue/cyan accent, raised bevel and shadow, safe-area spacing, open/hover/focus states, and reduced-motion support. Give the certificate page's standalone `.qnav-fab-cert` the matching treatment because that static page does not use the React QuickNav component.
- Update only these three files: `public/dz-agent-certificate.html`, `src/styles/quick-nav.css`, and this handoff file. Keep the existing menu items, routes, handlers, and drawer behavior unchanged.
- Cloudflare REST connector reads returned HTTP 403 / 9109 (Invalid access token); no direct Cloudflare control-plane settings were changed. The repository's production workflow builds, deploys the Worker, verifies `/api/version` and `/version.json`, and runs a production smoke test. A Cloudflare bot also reported a production deployment from a prior review-branch commit; treat GitHub Actions and Cloudflare Git integration as separate deployment paths.
- Production verification completed on 2026-10-20 for source commit `bbd9836314eea8df70e8d6e35d8cbc194910569a`. GitHub Actions run [39451819904](https://github.com/Nadirinfograph23/DZ-GPT/actions/runs/39451819904) completed successfully; all job steps passed, including `npm run build`, Worker deployment, `/api/version`, `/version.json`, and the production smoke test.
NaN
- No real-browser click-through or visual QA was performed. Cloudflare API connector access remains invalid (`403` / `9109`); no direct Cloudflare control-plane settings were read or changed. The live release was verified through the repository workflow and production version endpoints.

### Ordered continuation
1. If visual behavior needs further confirmation, open the production homepage and certificate page in a real browser at desktop and phone widths; verify the menu opens, closes, routes correctly, and the raised iOS treatment is visible.
2. For future source changes, inspect the resulting GitHub Actions run and verify both production version endpoints against the exact source commit SHA before calling the change deployed.
3. Cloudflare API credential remains invalid; update it in the existing Replit connection before any direct account, zone, or deployment-configuration inspection.

---

## 2026-10-20 — User decision: keep image generation free

- The user declined Flaq's billable GPT Image 2 API and chose to keep the existing free image models. Do not add Flaq/OpenAI paid routes, request a paid-provider key, or incur third-party image costs without a new explicit approval.
- The requested MiniGPT/HeyDream endpoint scraping is not implemented: the pages do not publish integration endpoints. Do not reverse-engineer their private routes or bypass browser verification/quota controls.
- No image-generation source code was changed; existing models and routing remain as they were. Cloudflare MCP read access was verified separately; no Cloudflare writes were made.

### Ordered continuation
1. Preserve current free models.
2. Add any future provider only through a published API that permits application integration, respecting its rate/quota limits and making any billing clear to the user.
3. If a supported provider is added, test both DZ Agent and DZ Media for a completed task and non-empty image result, then run the image tests/build and verify the exact deployment SHA.

---

## 2026-10-20 — GPT Image 2 official API option found

- User's requested UX: make MiniGPT and HeyDream first-priority image routes in both DZ Agent and DZ Media, verify a successful generated image, then automatically fall back to existing providers when quota/exhaustion or generation failure occurs. Preserve the current models.
- The two no-login web pages still do not publish integration endpoints. Their pages link to a separate Flaq AI API. Flaq's public docs do document GPT Image 2: submit with `POST https://api.flaq.ai/api/v1/image/task` using `model_name: gpt-image-2`, then poll `GET /api/v1/image/{task_id}` until `task_status=succeed` and an image URL is present. Requests require a Bearer API key. The provider requires an account and charges per image; this is not the free no-login website service.
- No Flaq key, account, provider billing consent, or integration authorization was supplied. Do not request secrets in chat or silently route prompts to this third party. No application code was changed.

### Ordered continuation
1. Ask whether the user accepts the separate, billable Flaq API (and that prompts/images will be processed by Flaq) as the first-priority GPT Image 2 provider; otherwise keep existing free providers and do not scrape MiniGPT/HeyDream.
2. If approved, collect the API key through the project secrets flow, never chat or Git; implement the documented submit/poll endpoints in both existing image flows.
3. Confirm generation only on terminal success plus a non-empty image URL; classify quota/auth/provider failures and fall back to current providers without removing models.
4. Add request/poll/fallback tests, run the build and CI, then verify each app route with a controlled smoke test and exact production SHA.

---

## 2026-10-20 — Cloudflare MCP read verification and endpoint clarification

- After the separate Cloudflare REST API-key route returned HTTP 403 / code 9109, Cloudflare MCP connected. Read-only checks succeeded: authenticated identity, one account, active unpaused zone `dzagent.app`, and Worker script `dzagent`. This confirms MCP read access only; it does not prove full/write permissions. The REST API-key failure is separate and remains unresolved. No DNS, Worker, deployment, or account settings were changed.
- The user clarified that the requested MiniGPT/HeyDream integration should POST prompts to endpoints and retrieve generated images. Their public pages did not expose documented endpoints; do not reverse-engineer private APIs or bypass browser verification. Await official API documentation or authorization before adding a provider.
- No application-code changes or image-provider tests/deployments were made. Preserve all current image models.

### Ordered continuation
1. Obtain a published API specification or explicit authorization for the exact image-generation endpoint and response format. Never request or store secrets in chat or Git.
2. If no supported free endpoint is available, ask before substituting an official credentialed API; state its pricing/tier requirements first.
3. Once approved, integrate through the existing DZ Agent and DZ Media paths, preserve current model IDs, add request/response tests and bounded retries, then run the focused tests, build, CI and exact-SHA production checks.
4. Treat Cloudflare MCP read success as read-only verification; request explicit approval before any DNS, Worker, or production mutation.

---

## 2026-10-20 — GPT Image 2 no-login site-provider request (review only)

- Target: `Nadirinfograph23/DZ-GPT`, branch `devin/1774405518-init-dz-gpt`; branch HEAD at review: `86a4baaa4400739a9b548337aedf9acea6d0257e`.
- Reviewed the requested MiniGPT and HeyDream GPT Image 2 pages. Their public page content describes free, no-registration browser generation, but did not expose a documented public integration API; the fetched pages also returned Cloudflare browser-verification content. This does not establish that their terms forbid automation, but it is not a supported API contract. Do not automate those browser flows or bypass their verification.
- Existing image routing is already present: the shared DZ Agent provider registry has automatic fallback providers, and DZ Media has separate provider/model selection. Preserve the existing models and route behavior. Do not extend integrations based on undocumented endpoints.
- OpenAI documents GPT Image 2 at `v1/images/generations`; its model page says the Free tier is not supported. Do not silently replace the requested no-login flow with a paid/credentialed provider. If approved, keep the API key server-side in the project secret store and never commit it.
- Cloudflare read checks in this session returned HTTP 403 / code 9109 (Invalid access token) for both account and zone listing. No Cloudflare settings, DNS, Worker, or secrets were changed. Update the existing Replit Cloudflare API credential/permissions before any account-level verification; do not paste keys into chat.

### Ordered continuation
1. Restore Cloudflare API access by updating the credential/permissions in the existing Replit connection, then verify the intended account and zone with read-only requests.
2. Choose an authorized generation interface: the official OpenAI GPT Image 2 API (not available on its Free tier), or another provider with published API documentation and permission for application integration. Do not reverse-engineer or automate the two browser-only pages.
3. After that choice, add a shared provider adapter to the existing DZ Agent and DZ Media flows, retaining all current model IDs and adding bounded timeouts, explicit rate handling, and fallback tests.
4. Run the focused image tests and full build, inspect the exact commit's CI/deploy result, then verify both production version endpoints and one generated-image smoke test for each route. Record exact SHAs and outcomes here before claiming production success.

---

## 2026-10-20 — General multilingual image-translation fallback (production verified)

- Reproduced on production: a generic Arabic prompt outside the static phrase map returned HTTP 503 with code IMAGE_PROMPT_TRANSLATION_FAILED before an image provider was called. The earlier black-car/Algiers smoke prompt was covered by a static mapping and did not exercise general translation.
- Root cause in the active routes: the shared translator tried one Groq model and then MyMemory; it did not use the existing application-wide multilingual model fallback chain. Language detection also missed Franco-Darija and many non-Latin scripts.
- Change in this commit: add lib/image-prompt-translator.js; use the current Groq model, then safeGenerateAI(taskHint=multilingual), then MyMemory; detect Arabic, Franco-Darija, French, several Latin languages and common non-Latin scripts; do not append generic visual details; cache only complete translations; keep failing closed if translated text is still non-English.
- Regression coverage: English pass-through; exact Arabic mapping; generic Arabic; mixed-output recovery through the existing model chain; Franco-Darija; French; Spanish; Russian; Japanese; language-specific MyMemory pair; unresolved translation remains rejected; English café loanword does not trigger translation. The focused test is now included in npm run build.
- Cloudflare connector read returned HTTP 403 / code 9109 (Invalid access token). The user reports the account key has full permissions, but the connected credential is still rejected. No Cloudflare control-plane settings were changed. Direct account verification remains blocked until the active API token is updated in the existing Replit connection; never paste it into chat.
- Verified on 2026-10-20: GitHub Actions run 39389698843 succeeded for source SHA 25f77d7d989cc737d263a82e22e1a385247aa16e; production /api/version and /version.json both returned that exact SHA. The 8 image-prompt translation regression groups and the full npm build passed in CI.
- Live image smoke tests on /api/tools/img-gen returned status 200 and English prompts preserving the subject, setting, colors, and lighting for Arabic, Algerian Franco-Darija, and French. All three generation jobs reached done=true and returned imageBase64. The API translation text was checked; generated pixels were not manually reviewed.
- Representative prompts: Arabic: ارسم قطة بيضاء تجلس قرب نافذة مفتوحة، وخلفها جبال خضراء عند الغروب، بإضاءة ناعمة وألوان دافئة. Darija: rani nheb tswira ta3 qetta bayda jalssa 9rib men chobak maftouh, w jbel khdar fel ghroub, daw na3em w alwan dafiya. French: Un chat blanc assis près d'une fenêtre ouverte, avec des montagnes vertes au coucher du soleil, lumière douce et couleurs chaudes.

### Ordered continuation
1. Before account-level Cloudflare checks, update the active API token in the existing Replit Cloudflare connection; its current credential returned 403 / code 9109. Do not send tokens in chat.
2. For future source changes, require a successful CI build/deploy and exact commit match on /api/version and /version.json.
3. Smoke-test /api/tools/img-gen with a generic Arabic prompt, Franco-Darija, French, and any new language added to the detector; inspect englishPrompt for preserved requested details and poll the returned job until done.
4. The DZ Media routes share the translator in code but were not live-smoke-tested in this release; test /api/chatimg/generate and /api/dz-media/providers/generate before relying on route-specific behavior.
5. If a prompt still returns IMAGE_PROMPT_TRANSLATION_FAILED, inspect the translation provider/runtime logs after the Cloudflare connection is repaired; do not send mixed-language prompts to the English-only image provider.

---

## 2026-10-20 — Image generation prompt fidelity (production verified)

- Target: `Nadirinfograph23/DZ-GPT`, branch `devin/1774405518-init-dz-gpt`.
- Production routing: `workers/entry.js` sends non-native API requests through the Express bridge, which imports `server.js`; DZ Agent uses `POST /api/tools/img-gen`, while DZ Media default uses `POST /api/chatimg/generate`.
- Verified issue and correction: the first deploy (`ffd4ac43ebff2aa0a8e75c1cf6c36fa055c80936`) still returned mixed/original Arabic. The follow-up centralizes translation for all image routes, adds an exact Arabic mapping for the reported black-car/Algiers prompt, falls back from Groq to MyMemory, rejects unresolved Arabic/French instead of generating from mixed text, disables Pollinations prompt rewriting, and hashes complete prompts for caches.
- Deployment verified: GitHub Actions run `39384595011` succeeded for code commit `6ef95df7a1249ff9b13f8e9388c0466d0eac86fe`; production `/api/version` reported that exact SHA on `devin/1774405518-init-dz-gpt`.
- Live tests: both endpoints returned `a black car driving through the streets of Algiers, Algeria, high quality, detailed, sharp focus`. DZ Agent completed via Stable Horde after two polls; DZ Media returned a Pollinations image URL that fetched as `image/jpeg` (HTTP 200). Both generated images were visually inspected: black cars on urban streets. The images do not independently prove the exact city, but the model received the Algiers location in its prompt.
- The documentation-only update is committed with `[skip ci]`; production code remains at `6ef95df7a1249ff9b13f8e9388c0466d0eac86fe`.
- Cloudflare integration read still returns `403` / code `9109` (invalid API token). No Cloudflare account settings were changed; the deployed release succeeded through the repository's GitHub Actions credentials. Direct account-level verification remains blocked until the Cloudflare token is updated in the existing Replit connection.

### Continuation (in order)
1. Update the Cloudflare API token in the existing Replit connection (do not paste it into chat), then verify account/Worker access directly.
2. For future image-provider changes, test both DZ Agent and DZ Media with Arabic prompts; check the translated prompt and visually inspect at least one rendered result.
3. If an image is still visually unrelated while its English prompt is correct, compare/change the selected provider and document the provider outcome here.
## 2026-10-18 — Same-size centered DZ robot head

- Repository/target branch: `Nadirinfograph23/DZ-GPT` / `devin/1774405518-init-dz-gpt`. The branch already contained the head-only robot from `e0c2d72976e0ed0b221750a97c9576b6e297aa70`; this follow-up restores the previous visual footprint and centers it.
- Change: preserve the antenna/face/side-pod head, drag bounds, hide/restore, holiday animation and responsive two-line Arabic message bubble; restore SVG dimensions to 72×90 desktop and 60×75 mobile; center the widget on initial load; keep a dragged widget within the viewport after resizing; keep the bubble immediately above the robot, horizontally clamped, and move it below only near the top edge.
- Commit: `10825e3ee1fd1a4df48945f33494bf99ef79f00c` (`fix: center and restore robot head size`) was pushed to the requested branch. GitHub Actions run [39147415641](https://github.com/Nadirinfograph23/DZ-GPT/actions/runs/39147415641), run #415, completed successfully for this exact SHA; the workflow builds the app, deploys the dzagent Worker, checks both production version endpoints, and runs the production smoke test.
- Production checks: raw HTTP probes returned 200 for `/api/version`, `/version.json`, and `/`; both version endpoints report the exact app SHA and `devin/1774405518-init-dz-gpt`. This verifies deployment/version markers and page availability, not visual appearance in a real browser.
- No real-browser visual check was performed. Do not claim the centered placement, original footprint, drag, or bubble behavior has been visually verified until checked on desktop and a phone-width viewport.
- Cloudflare REST connector returned HTTP 403 / 9109 (Invalid access token; API-key credential). No direct Cloudflare control-plane, DNS, Worker, cache, or secret changes are authorized or needed; update the Cloudflare key in the existing Replit connection before any account-level operation.
- Existing draft PR #60 is an earlier compact-size proposal targeting this branch. It was not changed or duplicated; review its status separately before any cleanup.

### Ordered continuation
1. If visual QA becomes available, inspect the homepage at desktop and phone widths; confirm the head's original footprint, centered first position, drag bounds, hide/restore, and bubble placement/line clamp. Record screenshots or exact viewport dimensions for any mismatch.
2. If a mismatch is found, patch only the reproduced UI issue and run the normal build/deploy workflow for the resulting exact SHA; recheck both production version endpoints.
3. Cloudflare REST account-level access remains blocked by HTTP 403 / 9109 (Invalid access token; API-key credential). If account/DNS/Worker control-plane work becomes necessary, update the key in the existing Replit connection; never paste it into chat. No Cloudflare settings were changed directly.
4. Keep the older draft PR #60 separate; do not open a duplicate PR for this target-branch change.
---
## 2026-10-18 — Draggable robot head and compact message bubble

- Repository/target branch: `Nadirinfograph23/DZ-GPT` / `devin/1774405518-init-dz-gpt`. Work on this branch as requested; keep the existing PR #60 context in view and do not create a duplicate PR.
- Baseline branch HEAD before this change: `878f4e50d1f21e4ccac1a9d49dbd8c48918a5779`. The existing PR #60 commit `c47b96e43f227eb20ea2b823219c2fe4300ce83e` only shrinks the full-body floating robot. Its Cloudflare bot comment and both public version endpoints show that feature branch is currently serving production; that is not evidence that this requested head-only design is live.
- Requested implementation: replace the floating robot torso/arms with a compact animated head (antenna, side pods, eyes, and mouth); keep drag, hide/restore, holiday colors and celebration; keep the movable head inside viewport bounds; clamp the Arabic RTL message bubble horizontally and show no more than two text lines.
- Build-security remediation: `package-lock.json` updates Express's transitive `proxy-addr` from 2.0.7 to 2.0.8; Express requires `~2.0.7`, so 2.0.8 satisfies the declared range. GHSA-jqcg-44mw-7w3h / CVE-2026-90711 affects versions below 2.0.8. Do not bypass the package firewall.
- The Cloudflare REST integration currently returns 9109 Invalid access token (API-key credential); direct account-level access is not verified. The public endpoints and GitHub Actions can be used for read-only deployment verification and the normal release path. Do not claim Cloudflare account access until the user updates the existing Replit connection.
- Verification is pending the GitHub Actions run for the exact application commit and live `/api/version` plus `/version.json` checks. No visual browser check has been performed.

### Ordered continuation
1. Confirm the target branch accepted this commit and inspect the exact SHA's GitHub Actions run; require install, build, Cloudflare deploy, production version checks and smoke tests to pass.
2. Verify both public version endpoints report the exact source SHA and `devin/1774405518-init-dz-gpt`; check `/` returns HTTP 200.
3. On a real desktop and a phone-width browser, visually confirm a head-only robot, functional drag/hide/restore, and all normal/angry/holiday messages fit within one or two horizontal lines. Record any visual mismatch before changing CSS.
4. After exact-SHA verification, update this handoff with run link and deployment result. Treat open draft PR #60 as superseded only after confirming the target branch contains the requested fix.

---
## 2026-10-14 — Flight schedule tool routing (latest)

- Repository/branch: `Nadirinfograph23/DZ-GPT`, `devin/1774405518-init-dz-gpt`. Application commit: `a7427557a68caeff79e42dc7a3c99bc56c3ebfd2` (`fix: route flight schedule requests to tools`). Regression cases were added in preceding test commit `5708cacba4da9f0239f4d565416415f7d444e445` (`[skip ci]`).
- Gap: the flights tool already existed in the shared registry for all 22 tools, but bare timetable requests such as `مواعيد رحلات الخطوط الجوية الجزائرية` lacked an explicit search verb and fell through to the assistant.
- Change: recognize timetable/schedule/time phrases for Arabic, Algerian Darija, French, and English, then reuse the existing localized redirect card and `/tools?tool=flights` destination. Direct schedule questions such as `ما هي مواعيد رحلات الخطوط الجوية الجزائرية؟` also route; definition/explanation prompts remain with the assistant. No tool catalog item or destination was added.
- Regression verification: the complete `tests/tool-redirect-intents.test.js` source was executed in the JS sandbox with an `assert` shim against the candidate source and real tools-page allowlist: 59 legacy positives, 88 multilingual routes across 22 tools, 25 negatives, existing safeguards, plus 5 schedule-positive and 4 schedule-negative cases passed. The shell did not provide a `node` executable, so this was not an `npm run test:tool-redirect-intents` run.
- Release: GitHub Actions run [38639948123](https://github.com/Nadirinfograph23/DZ-GPT/actions/runs/38639948123) succeeded for exact app SHA `a7427557a68caeff79e42dc7a3c99bc56c3ebfd2`: install, compatibility patches, app asset build, Worker deployment, both version checks, and production smoke test passed. Existing open PR [#53](https://github.com/Nadirinfograph23/DZ-GPT/pull/53) now includes this source SHA; no duplicate PR was opened.
- Production: `/api/version` and `/version.json` returned HTTP 200 and exact app SHA `a7427557a68caeff79e42dc7a3c99bc56c3ebfd2`; runtime `cloudflare-workers`. `/dz-agent` and `/tools?tool=flights` returned HTTP 200. Served DZ Agent bundle `/assets/dz-agent-nH0KS120.js` returned 200 and contains `flightSchedule`, `وقتاش`, and `مواعيد`. These checks verify the deployed bundle and deep link, not a real browser click-through.
- No Cloudflare control plane, DNS, Worker settings, secrets, or cache were changed.

### Ordered continuation
1. In a real browser/phone, submit `مواعيد رحلات الخطوط الجوية الجزائرية`, `وقتاش كاين رحلات الخطوط الجوية الجزائرية؟`, `Horaires des vols Air Algérie`, and `Air Algérie flight schedule`; verify each localized card and CTA.
2. Click each CTA and verify `/tools?tool=flights` opens with the flights tool selected; confirm explanation prompts still stay with the assistant.
3. If another tool-page capability has a missing natural-language request form, add its phrase to the same registry and regression suite, update PR #53, then wait for the release checks before verifying production.

---

## 2026-10-12 — Mobile Arabic tool-redirect card fix (latest)

- Repository/branch: `Nadirinfograph23/DZ-GPT`, `devin/1774405518-init-dz-gpt`. Application fix commit: `32018c2ae82117a7dcc8c490793e0f66c86b85bb` (`fix: keep Arabic tool cards readable on mobile`). The route classifier and tool destination were unchanged.
- Cause from the current source: the shared `.dz-tool-redirect-card` used a horizontal flex row with non-shrinking icon/button and no mobile layout. At narrow chat widths, that left the Arabic tool name/description too little room, making the response/card appear as a vertical column.
- Fix: at viewport widths up to 520px, render the card as a two-column grid for icon + text and put the full-width, wrapping action button on its own row. Applies to the shared tool card; desktop layout and `/tools?tool=<id>` navigation are unchanged.
- GitHub Actions run [38245079652](https://github.com/Nadirinfograph23/DZ-GPT/actions/runs/38245079652) succeeded for exact SHA `32018c2ae82117a7dcc8c490793e0f66c86b85bb`: dependency install, compatibility patches, application asset build, Worker deploy, production dynamic/static version checks, and YouTube smoke test all passed.
- Production verification: `/api/version` and `/version.json` both returned HTTP 200 and exact SHA `32018c2ae82117a7dcc8c490793e0f66c86b85bb`; `/dz-agent` returned HTTP 200. The served DZ Agent stylesheet `/assets/dz-agent-kxLuHJGq.css` returned HTTP 200 and contains the emitted `max-width:520px` grid and full-row button rules. This verifies the deployed asset, not visual appearance in a real browser.
- A real mobile browser submission/card click-through was not available in this session. No Cloudflare control-plane, DNS, Worker settings, cache, or secrets were changed.

### Ordered continuation
1. On a real phone or browser viewport <=520px, submit `أنشئ سيرة ذاتية`; verify the assistant sentence and CV name/description read normally, and the button spans a separate full-width row.
2. Tap the button and verify `/tools?tool=cv` opens with the CV tool selected; confirm the normal desktop card layout remains intact.
3. If any text still stacks vertically, record the viewport width, screenshot, and resulting URL before changing the card CSS.

---
## 2026-10-12 — CV routing and production follow-up (current session)

- Repository/branch: Nadirinfograph23/DZ-GPT / devin/1774405518-init-dz-gpt. Source HEAD inspected: 88952ffd7473d93eab59e890453b25358240def5 (fix: correct English CV routing and language detection). No application-source edit was needed in this session; the CV fix and all-tools routing were already present on the branch.
- Routing chain verified in source: src/App.tsx calls getToolRedirectIntent for DZ Agent before any LLM request; src/lib/tool-redirect-intents.js returns localized tool text and /tools?tool=<catalog-id>; the chat renderer displays the redirect button; src/pages/DZTools.tsx resolves the allowlisted ID. The catalog and regression suite cover all 22 existing tools.
- Root cause: the historical Arabic report cannot be tied to a specific old source revision—the Arabic failure did not reproduce on the deployed baseline, and the failing historical source is unavailable. The verified current follow-up did fix two reproducible English CV edge cases: the French-language detector treated bare “CV” as a French cue (wrong button/response language), and JavaScript \b did not delimit the accented final é in “résumé” (missed intent). The patch uses a Unicode-aware end boundary and removes CV/resume terms as standalone French cues. Arabic CV routing is covered and intercepts before the LLM; Arabic information/guidance negatives remain unredirected.
- Regression tests: checked out exact source HEAD 88952ffd7473d93eab59e890453b25358240def5 from the required branch and ran npm run test:tool-redirect-intents successfully: 59 legacy positives, 88 multilingual routes across 22 tools, 25 negatives, and QR/image safeguards. The task’s 15 CV prompts and CV information/guidance negatives are in the test file. This is a real Node test run, not a session harness.
- QR/CV browser evidence: prior project notes record real Chromium CV and QR redirect-card/click-through checks on the deployed baseline ed431630b1d1f31f3e51e97509653d1d1dedfe30; QR and Arabic/Darija/French CV flows passed there. The current session did not have browser interaction available, so the final SHA 88952ffd’s interactive submission/card click-through is not newly verified. Latest deep-link HTTP checks do not substitute for a click-through.
- Release: GitHub Actions run 38224487236 for exact app SHA 88952ffd7473d93eab59e890453b25358240def5 completed successfully. Install, Cloudflare compatibility patches, app assets build, Worker deploy, production /api/version and /version.json checks, and production smoke test all passed. Release path remains .github/workflows/deploy-cloudflare-worker.yml → Wrangler → Cloudflare Worker dzagent. Open release PR #53 is already updated to source HEAD 88952ffd; no duplicate PR created.
- Live check on 2026-10-12 ~08:57 UTC: /api/version and /version.json both returned HTTP 200 and exact app SHA 88952ffd7473d93eab59e890453b25358240def5, branch devin/1774405518-init-dz-gpt, runtime cloudflare-workers; /dz-agent, /tools?tool=cv, and /tools?tool=qrcode returned HTTP 200. This proves the production app and direct tool URLs are deployed, not an interactive browser click-through.
- Local build limitation: npm ci was attempted from the exact branch checkout and failed with HTTP 403 because Replit’s package firewall blocked proxy-addr@2.0.7 due to a Critical CVE. The shell uses Node v24.13.0 while package.json requires Node 20.x. Therefore no local build is claimed; the exact-SHA GitHub Actions build/deployment passed. Do not bypass the package policy or change dependencies merely to force a local build.
- No app code, Cloudflare settings, DNS, Worker config, cache, or secrets were changed during this session. This note is a documentation-only checkpoint and should use a [skip ci] commit to avoid an unnecessary deployment.

### Remaining UI verification

When a real browser session is available, submit representative Arabic/Darija, French, and English CV requests plus a QR request on /dz-agent, confirm each localized redirect card, click it, and verify the correct tool is selected. Capture the exact prompt/response/URL if any case fails. Do not report current-SHA browser click-through as verified until observed.

---

# DZ Agent — ChatGPT Continuation Notes

## Tool-routing continuation — 2026-10-12 (read first)

- Follow-up verification found and patched two English CV edge cases in the local working tree (not yet pushed): the French language detector treated the ambiguous token `CV` as sufficient evidence for French, and JavaScript `\b` did not recognize the accented final `é` in `résumé` as a word boundary. The CV target now uses a Unicode-aware ending check, and ambiguous `cv`/`résumé` tokens were removed from French-only language cues.
- Added regression coverage for all 15 CV phrases in the task brief, localized labels/responses, and the Arabic definition/guidance negatives. Local `npm run test:tool-redirect-intents`, `node --check src/lib/tool-redirect-intents.js`, and `git diff --check` pass; the suite reports 59 legacy positives, 88 routes across 22 tools, and 25 negative cases, in addition to the 15 explicit CV cases.
- Live baseline was verified before this follow-up patch: `/api/version` and `/version.json` both report `ed431630b1d1f31f3e51e97509653d1d1dedfe30`; workflow run `38219779992` succeeded through build, Worker deploy, version checks, and production smoke. A real Chromium run on `/dz-agent` confirmed Arabic CV and QR cards navigate to `/tools?tool=cv` and `/tools?tool=qrcode` and activate the matching tabs; Darija, French, and English CV card/button/click-through also passed on that deployed baseline.
- The original Arabic failure does not reproduce on the deployed baseline; the historical failing source was not available to prove its original cause. The current deployed client classifies CV requests before the API/LLM fallback. The additional English failures were reproduced locally and are fixed only in the unpushed working tree.
- No full build was run locally for this follow-up patch. The deployed baseline build passed in GitHub Actions. The target branch push triggers the production Cloudflare workflow, so do not push this follow-up until the user confirms the production release. Existing PR #53 should be updated rather than opening a duplicate.

- Repository/branch: `Nadirinfograph23/DZ-GPT`, `devin/1774405518-init-dz-gpt`. Routing implementation and tests were pushed in commit `d89406c03ff369a834f9b2efdf986e79c36539d8` (`feat: route requests to all existing tools`).
- Preserved the QR-routing architecture: `src/lib/tool-redirect-intents.js` classifies explicit tool requests; `src/components/DZChatBox.tsx` and `src/App.tsx` render the localized button; `src/pages/DZTools.tsx` validates `?tool=<id>` and mounts the chosen tool. Destinations remain `/tools?tool=<id>`, including the original `/tools?tool=qrcode`.
- Inventory: 22 actual tools—CV/resume, project planner, business documents, job search, health/doctor finder, image AI, OCR, business plan, invoice, tax, zakat, hashtags, Excel, pension, QR, business card, data analysis, text-to-speech, website screenshot, file sharing, file conversion, and flights. Each ID matches the tools-page allowlist and component switch; no unlisted tool or destination was added.
- Implemented registry-driven Arabic, Algerian Darija/Franco-Darija, French, and English intents, responses, and button names for all 22 tools. Explicit-task matching and question guards keep ordinary informational questions from triggering unrelated tool cards; OCR/image handling remains distinct. QR’s Arabic response and button behavior remain unchanged.
- Local verification: `node tests/tool-redirect-intents.test.js` passed (59 legacy positives, 88 multilingual positives—four per tool—23 negatives, registry parity, and safeguards). `npx tsc -b`, `node --check src/lib/tool-redirect-intents.js`, and `git diff --check` passed. The classifier and test file pass ESLint; full-file lint on the two touched UI files reports 91 findings outside the changed lines.
- Local `npm run build` could not finish: Vite was killed with exit 137 under this workspace’s memory limit. The GitHub Actions Node 20 production workflow subsequently completed the full build successfully.
- Production: GitHub Actions run `38141923381` (Cloudflare Worker deployment workflow) succeeded, including asset build, Worker deploy, `/api/version`, `/version.json`, and existing smoke steps. The live `/api/version` and `/version.json` both reported commit `d89406c03ff369a834f9b2efdf986e79c36539d8` on the target branch.
- Live browser verification: all 22 `/tools?tool=<id>` links selected the corresponding active tab. All 22 tools also passed an Arabic chat→localized card→button click→matching active tool check. CV and QR each additionally passed Arabic, Darija, French, and English live chat/card/button/click-through tests (8 more cases; 28 live chat navigations total).
- Remaining scope: navigation was tested end-to-end; actual generation, payment, upload, or third-party operation flows inside each tool were not exercised. Do not describe those tool workflows as end-to-end tested. The production source uses `.github/workflows/deploy-cloudflare-worker.yml`; do not use the stale Vercel `scripts/deploy.py` workflow for this branch.

## Current handoff — 2026-10-05 (read first; supersedes older snapshots)

- Repository: Nadirinfograph23/DZ-GPT. Work only on branch devin/1774405518-init-dz-gpt. Current branch HEAD is 84473ecc26a631a763afa934ac1466da6b7ef271 (documentation-only); latest application-code commit is 6617b2093bd925cbd8a84d73bdf1c1acf7b12177. Existing release PR #53 targets main; update it rather than opening a duplicate.
- Goal: when a user asks for a Tools service, DZ Agent presents a clickable card that opens the matching tool. QR creation and CV generation are priority examples; audit all tools.
- Source path: src/lib/tool-redirect-intents.js classifies explicit intents; src/components/DZChatBox.tsx emits richType tool-redirect and the card button assigns window.location.href to toolRedirect.toolUrl; src/pages/DZTools.tsx validates ?tool= against the catalog and selects the requested ID. All 22 catalog IDs match redirect specs.
- Regression test source passed in the session JavaScript harness: 32 positive cases, 19 negative cases, plus image-attachment and QR safeguards. This was not a Node.js execution. Production route /tools?tool=qrcode returned HTTP 200. Live assets DZAgent-DlQUE1uy.js and DZTools-CsJ6fzpZ.js returned HTTP 200 and contain the card click handler, /tools?tool= destination, query parsing, and catalog validation. No real browser click-through was performed.
- GitHub Actions run #400 / 37280350141 was for application SHA 6617b209. Install, asset build, Worker deployment, and workflow version checks passed. Its final YouTube smoke failed because query “شرح أدوات الفوتوشوب” returned zero youtubeResults; separate from redirects. Cloudflare Workers Builds also reported success for the current code commit.
- Cloudflare read access is verified: account, active dzagent.app zone, custom-domain binding to Worker dzagent in production, deployments. The latest control-plane deployment is 100% on version 5ef54bc3-e391-4706-8b84-ce292323aa4c; the GitHub Actions Wrangler version was d76b4a7c-86e5-44bf-9467-6b5f1bed0d9b. No DNS, routes, Worker settings, or secrets were changed; write access was not tested.
- Live version marker discrepancy: independent POP ORD checks at 2026-10-05 08:21 UTC returned old SHA 86d45f591cbf97083cdc43fdac68ec78a913be26 from /api/version on both dzagent.app and dzagent.nadirfortest44.workers.dev; /version.json returned the same old SHA. This SHA matches the committed data/build-info.json and public/version.json files on the branch (same Git blob 34c92c6404a21a2e95665a16119ee14914511fd9). workers/entry.js imports data/build-info.json and uses it for both version endpoints. The GitHub Actions workflow explicitly regenerates both JSON files from GITHUB_SHA before building/deploying. This strongly suggests the later Workers Builds deployment path did not run that metadata-generation step; its exact build commands/source metadata have not been verified, so treat that final causal link as likely, not proven. The live JS assets do contain the redirect/deep-link logic; do not claim the version endpoint proves the served code SHA.
- The documentation commit 84473ecc contains only this handoff update and [skip ci]; its Cloudflare Workers Builds check was skipped, so it did not start another production deployment. No application-source or Cloudflare configuration changes have been made.

### Ordered continuation steps
1. In a real browser, submit an Arabic/Darija QR creation request and a CV creation request; verify each shows the redirect card, clicking opens the correct tool, and the selected tool is correct. Record the browser result; HTTP 200 alone is not click-through proof.
2. Read the Cloudflare Workers Build record for version 5ef54bc3 and capture build_trigger_metadata.commit_hash, branch, trigger and build/deploy commands. Compare those with the GitHub workflow's metadata-generation step. Then make metadata generation common to both deployment paths, or propose a Cloudflare build-setting change; do not alter production settings without explicit approval.
3. After any metadata fix/deploy, verify both live version endpoints and actual browser QR/CV flows against the exact new commit.
4. Track the empty YouTube smoke result separately; do not conflate it with tool redirects.
5. Append exact commits, checks, and browser/deployment evidence here.

---
## Current objective
Make DZ Agent understand and speak natural Algerian Darija, including Arabic-script Darija, Franco-Arabic, mixed French/English technical speech, spelling variants, and regional vocabulary.

## Production source of truth
- Repository: `Nadirinfograph23/DZ-GPT`.
- Production source branch: `devin/1774405518-init-dz-gpt` (treat as effective production/main for project work).
- Live site: `https://dzagent.app/`.
- Primary deployment: GitHub Actions `.github/workflows/deploy-cloudflare-worker.yml` → `npm install` → YouTube intent patch → `npm run build` → `cloudflare/wrangler-action@v4` → `wrangler deploy --config wrangler.toml` → `/api/version` + `/version.json` verification → production feature smoke tests.
- Do not use Vercel as the production path. A Vercel status on recent commits reports `Account is blocked`; Cloudflare Worker is the intended production runtime.
- Secrets: `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`; never store or print their values.
- A commit is not considered deployed until the exact SHA is observed from the live version endpoint and the relevant production smoke test passes.

## YouTube root-cause investigation — 2026-09-24
- The visible message `🔍 لم أجد نتائج ... على YouTube` means the request reached the YouTube response path but `youtubeResults` ended empty; the update banner only proves that version metadata changed.
- `wrangler.toml` aliases `youtube-sr` to `workers/stubs/youtube-sr.js`, so the Worker does not use the normal Node `youtube-sr` implementation.
- The Worker stub now has direct YouTube HTML search first, then multiple Invidious instances, Jina Reader, and Google site-search, with hard timeouts, an overall deadline, YouTube ID validation, and result normalization.
- The production Worker intent detector historically contained `شرح .*فيديو|tutorial|how to`; this does NOT match a normal request such as `شرح أدوات الفوتوشوب`.
- The workflow had a build-time patch for that regex, but it was previously fail-open: if the source changed, the script could silently skip the patch. This was a major reliability weakness because the deployment could proceed with the old intent detector.
- The latest source of truth is the actual branch content, not historical commit notes: the branch was found at `f39db30ec68754a32f0eb605a7db2f1753783d45` before the latest repair, and the Worker source still contained the old intent detector. This explains why earlier claimed hardening was not visible on the live path.
- The accidental placeholder write to `workers/entry.js` was immediately reverted by moving the branch ref back to `f39db30ec68754a32f0eb605a7db2f1753783d45`; no application source was left corrupted by that mistake.
- The intent patch was then hardened to validate the exact regression queries before Wrangler deployment: `شرح أدوات الفوتوشوب`, `شرح فوتوشوب للمبتدئين`, `دروس الفوتوشوب`, and `Photoshop tutorial`.
- Latest intent-test commits: `a05d4a2bd93125b3fa8b1d0ddd86aa14e46566bb` followed by `ce22d690b7d9ec9f7a9e216e0e6320bac89918d3`, with the latter correcting JavaScript RegExp escaping in the regression test.

## Latest hardening commits
- `ae01670e7a4fd64148ade5ec699234ee78e1f178` — `fix: fail closed when YouTube intent patch is missing`.
- `ab9afe7feaba88b08f93e9db40594d1b43b71c7f` — `ci: fail deployment when YouTube intent is not actually patched`.
- `a05d4a2bd93125b3fa8b1d0ddd86aa14e46566bb` — added exact regression-query validation.
- `ce22d690b7d9ec9f7a9e216e0e6320bac89918d3` — corrected the regression-test escaping.
- The current production branch HEAD is `ce22d690b7d9ec9f7a9e216e0e6320bac89918d3`.
- A previous Cloudflare run `35896761561` was cancelled, so it cannot be treated as proof of deployment. The current HEAD has not yet been verified by a completed Cloudflare run in the available GitHub workflow-run query.

## YouTube selected-video flow
- Existing frontend supports multiple YouTube result cards, thumbnails, selected-video preview, and `تحليل و مناقشة الفيديو`.
- Selected-video context must remain tied to the selected video through `youtubeContext` and `handleVideoDiscussion`; never turn a selected-video follow-up into a fresh keyword search.
- Thumbnail strategy: stable `https://i.ytimg.com/vi/<ID>/hqdefault.jpg` fallback rather than expiring signed thumbnail URLs.
- Preview strategy: standard YouTube embed with the current site origin and `playsinline`.

## Update banner / version chain
- The previous 15-second update banner with `🚀 تحديث الآن` remains part of `src/utils/versionChecker.ts`.
- Production version chain: Cloudflare deployment → generated `public/version.json` → Worker `GET /api/version` → `versionChecker`/Service Worker → update countdown.
- `/api/version` is Cloudflare-native and uses `no-store` headers; it reads the deployed `version.json` through the `ASSETS` binding.
- The banner alone is never proof that the YouTube backend is healthy.

## Verification checklist for every future YouTube fix
1. Read this file first.
2. Work only from `devin/1774405518-init-dz-gpt` unless explicitly instructed otherwise.
3. Inspect current branch SHA and preserve newer changes.
4. Verify the Worker YouTube intent source before modifying provider code.
5. Verify `wrangler.toml` still aliases `youtube-sr` to the intended Worker adapter.
6. Run/build the exact query `شرح أدوات الفوتوشوب` through production smoke test.
7. Require non-empty `youtubeResults`, valid IDs, titles, thumbnails.
8. Verify `/api/version` and `/version.json` expose the exact deployed SHA.
9. Test the browser flow: search → cards → thumbnails → select → preview → `تحليل و مناقشة الفيديو` → follow-up.
10. Record commit SHA, CI result, Cloudflare deployment result, and live verification here.

## Security / credentials
- Never request or store Cloudflare Global API Keys, API tokens, GitHub tokens, or other secrets in repository files or chat notes.
- Existing GitHub Actions secrets are sufficient for Cloudflare deployment.

## Critical live-debug finding — 2026-09-27
- The live failure persists because the update banner and the YouTube feature are separate verification domains: the banner can detect a new version while the YouTube Worker route remains old or the deployment can be cancelled before Cloudflare serves the new Worker.
- The branch was explicitly verified at `f39db30ec68754a32f0eb605a7db2f1753783d45` and the actual `workers/entry.js` still contained the old YouTube intent regex. This is stronger evidence than earlier notes claiming later hardening commits were on the branch.
- Current branch HEAD is now `ce22d690b7d9ec9f7a9e216e0e6320bac89918d3`. The latest change is in the exact build-time intent patch and includes source-level regression tests for the user's failing query.
- GitHub status still reports an unrelated Vercel failure (`Account is blocked`); this must not be used as Cloudflare deployment proof.
- Cloudflare deployment proof is still pending: a completed successful Cloudflare Actions run must serve the exact HEAD through `/api/version`, followed by the production YouTube smoke test. Until that happens, do not report the live YouTube fix as complete.

## Doctor search restoration — 2026-09-27
- The current branch checkout was verified at 37b5b65 before this repair; older SHA notes above are historical and must not be treated as the current branch state.
- The Node/Express YouTube and doctor engines both work locally: the Photoshop-tools query returned 8 valid YouTube results, and the dentist-in-Annaba query returned 7 doctor records with profile/source URLs.
- Root cause found in the Cloudflare path: workers/entry.js returned doctor search as Markdown plus doctorSearch: true, but omitted the structured richType doctor-results, doctors, dirs, and metadata consumed by DZChatBox. Production therefore could not render the interactive doctor table even when the search succeeded.
- Repair: the Worker doctor response now includes the same structured doctor payload as the Express path (richType, real doctors, directory links, specialty/city metadata, cache/GPS flags, and the existing dua). Existing Markdown remains as a fallback.
- Verification completed before the workspace restart: node tests/basic.test.js → 32/32 passed; direct YouTube controller search → 8 results with valid IDs/titles/thumbnails; direct doctor search → 7 results; Express routes → YouTube 8 results and doctor 7 results using a browser User-Agent. node --check workers/entry.js also passed before the restart.
- The full npm run build could not be completed in the local environment: the TypeScript process was killed with exit code 137 (resource exhaustion), with no TypeScript diagnostic emitted. This is an environment verification failure, not evidence of a source compile error.
- Pending after commit: run the Cloudflare workflow, confirm the deployed SHA via /api/version and /version.json, then run the production YouTube and doctor smoke tests. Do not call the live repair complete before those checks pass.

## Deployment follow-up — 2026-09-28
- Repair commit: ce06fc1208dea47ee3cbc143bf63a4e21f9de718 (ce06fc1), pushed to devin/1774405518-init-dz-gpt. It changes only workers/entry.js and this documentation file.
- Cloudflare workflow run 36370737180 was triggered for that exact SHA but completed with failure in Build application assets; Deploy Worker and all live smoke tests were skipped. The run URL is https://github.com/Nadirinfograph23/DZ-GPT/actions/runs/36370737180.
- Local npm run build was also killed with exit code 137 during TypeScript compilation in the restarted verification environment. No TypeScript diagnostic was emitted, so the source build remains unproven rather than proven broken.
- Live version check at 2026-09-28 02:43 UTC still served version.json commit 36c35fa1223431de09b3d1ee07f9aeb0b02157d2 from 2026-08-14; /api/version reported commit unknown. This confirms the doctor repair is not deployed to production yet.
- Next action: diagnose the Build application assets failure, get a successful Cloudflare deployment for ce06fc1 (or a follow-up fix), then require /api/version, /version.json, and production doctor/YouTube smoke tests before marking the repair complete.


## Doctor table UI update — 2026-09-28
- User selected option #2 (shadcn-data-table style) for the doctor-results interface and requested support for long result lists.
- Kept the existing DoctorResultsPanel data model and phone/Google Maps/source actions intact.
- Added client-side pagination to `src/components/DoctorResultsPanel.tsx`: 20 results per page by default, selectable 20/50/100, previous/next controls, and a visible range/total counter.
- Added responsive pagination styling to `src/styles/doctor-results.css`; the existing horizontal mobile table behavior remains intact.
- Commits: `63fc7be2b550898a40937d000cb43956ef74f023` (component pagination), `b42162296aeba36e6795179d8747eeb9371b045f` (pagination styling).
- This is a UI-only improvement; the doctor search backend and structured `doctor-results` payload are preserved.
- Deployment is still pending until the Cloudflare build succeeds and the exact deployed SHA is verified through `/api/version` and live doctor smoke tests.


## Doctor table rendering fix — 2026-09-28
- User reported that a query such as `طبيب أسنان في عنابة` was returning only the query/date text instead of the doctor table.
- Root cause found in `src/components/DZChatBox.tsx`: the Vercel AI SDK streaming fast-path could consume the request and return plain text before the full `/api/dz-agent-chat` response with `richType: 'doctor-results'` reached the existing `DoctorResultsPanel` renderer.
- Fix: structured doctor searches now bypass the generic streaming fast-path and continue through the full response path, where `doctor-results` is converted into `DoctorResultsPanel` with doctors, sources, phone links, Google Maps links, and pagination.
- Fix commit: `cda3d48e41af0519c3bb25487389f6518fbdb9d7` on `devin/1774405518-init-dz-gpt`.
- Deployment is still subject to the established Cloudflare production workflow and must be verified by the exact deployed SHA plus a live doctor search smoke test.


## 2026-09-28 — فرض نشر آخر تحديثات الفرع + الجداول للقوائم
- الفرع الإنتاجي المعتمد: `devin/1774405518-init-dz-gpt`.
- تم الحفاظ على جميع التحديثات الأخيرة وعدم الرجوع إلى commit `36c35fa1223431de09b3d1ee07f9aeb0b02157d2`؛ هذا الـcommit مرجع لمسار النشر الناجح فقط.
- آخر إصلاح بحث الأطباء: `35f51ca9b88aaadb514d77a4e10d6c449347ecef`، لإرجاع نتائج Docteur360 كبيانات منظمة (اسم، تخصص، هاتف، عنوان، رابط الملف).
- قاعدة واجهة النتائج: عند وجود قائمة منظمة (أطباء، أخبار، نتائج بحث، خدمات، عناصر متعددة...) يجب عرضها في جدول منظم ومتجاوب على الهاتف بدلاً من نص/روابط مصادر فقط. عند عدم توفر بيانات حقيقية فقط يُستخدم fallback.
- يجب أن تبقى بيانات الجدول مرتبطة بالـrich payload الموجود في الواجهة، وألا يتم تمريرها إلى مسار streaming النصي العام الذي يحوّلها إلى نص فقط.
- يجب أن يمر النشر من آخر HEAD للفرع، مع التحقق من SHA المنشور بعد البناء؛ لا يجوز نشر commit قديم مكان آخر التحديثات.


## 2026-09-28 — Cloudflare CI dependency-install repair
- Latest production branch: `devin/1774405518-init-dz-gpt`.
- The Cloudflare deployment workflow was failing during dependency installation with `npm error Exit handler never called!`, followed by missing `react`, `vite`, `lucide-react`, etc. because dependencies were incomplete.
- Minimal repair committed as `cc4ad1d806273b3d86392e31168481bac15d8c89`: changed the workflow dependency step from `npm install --no-audit --no-fund` to `npm ci --no-audit --no-fund`.
- This keeps the existing lockfile-based dependency tree and the current deployment path; no reset to `36c35fa1223431de09b3d1ee07f9aeb0b02157d2` was performed.
- Next verification requirement: confirm the new GitHub Actions run completes install/build/deploy, then verify the deployed SHA through `/api/version` and `/version.json`, followed by the production doctor-search/table smoke test.


## Cloudflare CI repair — 2026-09-28
- Verified GitHub Actions run #343 / ID 36391376622 on `devin/1774405518-init-dz-gpt` failed during `npm run build` because the previous `npm ci` reported `Exit handler never called!` and left required packages such as React/Vite unavailable.
- Commit `6a5ccaaf3bc6989ff5b5c6d4e075bf091f93e79e` hardens the install path: upgrades npm to 10.9.3, installs with `npm ci --ignore-scripts --prefer-online`, verifies critical modules exist, then runs the Cloudflare compatibility postinstall explicitly.
- Do not reset to the historical successful commit `36c35fa1223431de09b3d1ee07f9aeb0b02157d2`; preserve all newer work.
- Next verification: GitHub Actions must complete Build + Deploy, then production SHA checks and YouTube smoke test must pass.

## 2026-09-29 — Feature providers and automatic update handoff

### قواعد العمل
- العمل فقط داخل Nadirinfograph23/DZ-GPT وعلى الفرع devin/1774405518-init-dz-gpt، وعدم الرجوع إلى commits قديمة أو تعديل main.
- قراءة chatgpt.md أولًا، ثم فحص SHA الحالي والكود الفعلي قبل الاعتماد على الملاحظات التاريخية.
- مسار الإنتاج هو GitHub Actions ثم Cloudflare Worker باسم dzagent؛ وجود commit أو رسالة تحديث لا يثبت وحده اكتمال النشر.

### خريطة المزودات والميزات
- أسعار الصرف: workers/entry.js يقدّم currency intent قبل news intent، ويستخدم open.er-api.com ثم exchangerate-api.com لأسعار DZD؛ src/components/CurrencyWidget.tsx يعرض الجدول المنظم.
- الأطباء: lib/doctorSearch.js يبحث في الأدلة الجزائرية المهيأة؛ Worker يعيد doctor-results منظمة؛ src/components/DoctorResultsPanel.tsx يعرض الجدول والبطاقات، الهاتف والمصدر، pagination، ورابط Google Maps من خلال https://www.google.com/maps/search/?api=1&query=.
- YouTube: workers/stubs/youtube-sr.js يستخدم YouTube HTML ثم Invidious وJina وGoogle كبدائل؛ modules/youtube_insight_module/controller.js يتولى metadata وcaptions وdiscussion؛ يجب الحفاظ على selected-video context وتحليل الفيديو المختار. الهدف المرئي 8 بطاقات، مع قبول smoke test لنتيجة صحيحة واحدة على الأقل.
- التحديث التلقائي: src/utils/versionChecker.ts يفحص /api/version و/version.json، يقارن deployedAt، ويعرض banner أعلى الصفحة بعدّاد 15 ثانية وزر 🚀 تحديث الآن، ويمسح caches وService Workers ثم يعيد التحميل. public/sw.js يرسل NEW_VERSION وSW_UPDATED.

### ما تم إنجازه في 2026-09-29
- HEAD الحالي عند وقت التوثيق هو c22de834efe9c0e8b78bac01977e13ab7b9ca0ff.
- b89ba1c55e776e202e645430f2621922a8fb50ce normalized 106 رابطًا داخليًا من Replit في package-lock.json إلى https://registry.npmjs.org/، وأصلح تثبيت الحزم في Cloudflare CI دون تغيير dependencies التطبيق.
- c22de834efe9c0e8b78bac01977e13ab7b9ca0ff حصّن versionChecker ليقرأ المصدرين ويختار أحدث deployedAt، حتى لا يخفي رد API قديم banner الخاص بالنسخة الجديدة.
- GitHub Actions run 36539103201 / run 354: Install dependencies وpatches وBuild application assets وDeploy Worker وVerify production deployment version نجحت.
- /api/version و/version.json يعرضان SHA c22de834efe9c0e8b78bac01977e13ab7b9ca0ff في الموقع الحي.
- run 354 فشل فقط في Verify production static version fallback، ولذلك تم تخطي Smoke test YouTube؛ عند الفحص اللاحق كان /version.json الحي يعرض SHA الصحيح، فالمشكلة تبدو عدم اتساقًا/تأخرًا عابرًا في لحظة التحقق وليس فشلًا في deployment نفسه.

### المهام التالية
1. إعادة تشغيل أو متابعة run جديد بعد آخر commit، والتأكد من نجاح static version fallback ثم Smoke test YouTube.
2. اختبار أسعار الصرف فعليًا، ثم بحث طبيب مع تحقق من الجدول ورابط Google Maps.
3. اختبار بحث YouTube بإظهار 8 بطاقات، اختيار فيديو، preview، ثم تحليل ومناقشة الفيديو المختار.
4. تسجيل SHA المنشور ونتائج الاختبارات الحية هنا؛ لا تعتبر المهمة مكتملة قبل تطابق SHA في /api/version و/version.json ونجاح smoke tests.
5. إذا تكرر فشل npm، افحص hosts داخل package-lock.json قبل تعديل كود الميزات.


## 2026-10-01 — إصلاح بحث الأطباء وصور YouTube المصغّرة

### ما أُنجز
- تفعيل سبعة مصادر مفيدة لبحث الأطباء وتوسيع التغطية متعددة المصادر.
- في اختبار محلي مباشر: 15 نتيجة طبيب من خمسة مصادر، وكلها تضمنت التخصص والعنوان. Docteur360 أعاد HTTP 404 في هذا الاختبار، ويظهر فشل المصدر ضمن بيانات الاستجابة.
- تحميل CSS الخاص بجدول الأطباء، إظهار حالة المصادر، فتح روابط الأدلة عند غياب سجلات الأطباء، وإضافة العنوان الكامل إلى بحث Google Maps.
- استخدام صورة YouTube التي يعيدها الخادم مع بدائل مختلفة وصورة احتياطية محلية، مع الحفاظ على اختيار فيديو قبل طلب تحليله.
- بناء الإنتاج نجح، واختبارات `node tests/basic.test.js` نجحت (32/32).

### النشر والتحقق
- مسار النشر الصحيح هو GitHub Actions ثم Cloudflare Worker `dzagent`؛ لا تستخدم Vercel.
- أحدث أساس لفرع GitHub هو `6f77696b4ff419f99a8e1d512e9567204e41c2d1`. النسخة الحية قبل النشر كانت تعرض SHA `86d45f591cbf97083cdc43fdac68ec78a913be26`.
- سجل الإصلاح السابق على الفرع شمل commits `02d9e66` و`de9f896` و`866a689`؛ تبعتها محاولات استعادة تركت ملفات stub. تفاصيل التسلسل في `RECOVERY_STATUS.md`.
- GitHub Actions run 381 فشل عند `Patch and verify Cloudflare YouTube intent` لأن `workers/entry.js` على الفرع كان stub من 97 سطراً بلا markers المطلوبة؛ لم يبدأ build أو deploy. سيُستعاد الملف الكامل مع بقية الإصلاحات من دون تغيير النطاق أو التوجيه.
- PR #53 سيبقى مفتوحاً؛ لا تدمجه ضمن هذا التحديث.
- النشر والتحقق من النسخة الجديدة قيد التنفيذ. لا تعتبر المهمة مكتملة حتى يتطابق SHA الجديد في `/api/version` و`/version.json` وينجح smoke test لبحث الطبيب وYouTube.
- لم يتم تغيير النطاق أو إعدادات التوجيه. لا ترفع تعديلات `.replit` أو بيانات `data/eddirasa_index.json` التي ولّدها التشغيل المحلي.

## 2026-10-02 — Doctor search and YouTube production verification

### Code fix
- Repair commit: `dd2d2b6a2c2c49a971d537b53d12eb08262c8f70` on `devin/1774405518-init-dz-gpt`.
- Root cause: `wrangler.toml` aliased `cheerio` to a lightweight Worker stub. Removing that alias restored the real multi-source parser in `lib/doctorSearch.js`; a local Worker-bundle check returned 15 doctors and 3 directory links across 7 sources.
- The Worker now returns the structured doctor-results payload, source count, and source errors; `DZChatBox` passes those details to the existing doctor panel.
- `scripts/compact-version-json.js` compacts the generated `public/version.json` during `npm run postinstall`. This preserves compatibility with the current workflow's grep-based static-version check. The GitHub connection has `repo` scope but not `workflow` scope, so the workflow-file update could not be committed; no production domain or routing settings were changed.

### Verification
- `npm run build` passed locally (existing large-chunk warning only); `node tests/basic.test.js` passed 32/32; `node --check workers/entry.js` passed.
- GitHub Actions run 383 attempt 1 completed successfully, including Worker deployment, both version checks, and the YouTube production smoke test. Attempt 2 redeployed the same SHA and passed the API version check, but its static-version check ran before Cloudflare cache propagation and failed; the production endpoints subsequently converged.
- Current `/api/version` and `/version.json` responses both serve `dd2d2b6a2c2c49a971d537b53d12eb08262c8f70` with `deployedAt` `2026-10-02T12:52:03.752Z`.
- Production doctor smoke (`طبيب أسنان في عنابة`): 11 records, 7 complete records, 7 configured sources; `docteur360` and `sahadoc` reported source errors.
- Production YouTube smoke (`شرح أدوات الفوتوشوب`): 8 results, all 8 with valid IDs, titles, and thumbnails.
- Follow-up: add a doctor-search smoke test and retry the static-version check in the deployment workflow when workflow-file access is available.

## 2026-10-03 — YouTube response rendering handoff

### Current source of truth
- Repository: Nadirinfograph23/DZ-GPT; production work branch: devin/1774405518-init-dz-gpt.
- Branch HEAD observed: 51684308c476e27d0f03bc6243c1dbfc49ca3ec1 (fix: render YouTube search cards from Worker responses). Parent: 2d414ebecbcdf10e0c5177942afcdedb7a94e8bd.
- The latest commit changes src/components/DZChatBox.tsx, adds src/lib/youtube-response.js and its declaration, and adds response-classification coverage to tests/youtube-insight.test.js. The UI now recognizes Worker payloads identified by richType: youtube as well as the legacy isYouTube flag.

### Deployment evidence (do not conflate deploy with verification)
- GitHub Actions run 384 (ID 37127763706) completed successfully for 2d414ebecbcdf10e0c5177942afcdedb7a94e8bd, including Worker deploy, production version checks, and YouTube smoke test.
- Run 385 (ID 37128319126) targets the current HEAD 51684308c476e27d0f03bc6243c1dbfc49ca3ec1. Install, compatibility patches, YouTube intent patch, build, and Deploy Worker all succeeded; Verify production deployment version failed. Static version fallback and YouTube smoke test were skipped.
- Therefore, the deployment step ran, but production serving the exact current HEAD is NOT yet verified. Do not mark this commit deployed or the YouTube UI fix complete based on the deploy step alone.
- Run 385: https://github.com/Nadirinfograph23/DZ-GPT/actions/runs/37128319126. Run 384: https://github.com/Nadirinfograph23/DZ-GPT/actions/runs/37127763706.

### Ordered continuation steps
1. Inspect run 385 logs for the exact reason Verify production deployment version failed; establish whether this is stale propagation/cache, a version payload mismatch, or a real deploy issue.
2. Query the live /api/version and /version.json endpoints and record the returned SHA and deployedAt. Compare both values with 51684308c476e27d0f03bc6243c1dbfc49ca3ec1; do not infer the result from GitHub's Deploy Worker step.
3. If production serves the exact HEAD, run the production YouTube search smoke test and confirm multiple cards render from the Worker richType payload, with valid IDs, titles, and thumbnails.
4. Select a returned video and ask a follow-up question; confirm the conversation remains attached to that selected video and its hydrated metadata/captions. Recheck the doctor search/table smoke test if deployment or adjacent Worker behavior changed.
5. If any verification fails, fix only the demonstrated cause on this branch, preserve all newer commits, then repeat the workflow and relevant live checks.
6. Append the verified deployed SHA, run URL/result, endpoint values, and smoke-test results here. Mark the work complete only when the live SHA matches and required smoke tests pass.

## Pinterest image search and doctor results table — initial work snapshot (2026-10-03; superseded by Current handoff above)

### Verified starting point
- Target: `devin/1774405518-init-dz-gpt`. Starting HEAD was verified as `c8e9fe8771d5f162276ea5c903c4ac4ed0f1b409` before edits.
- `lib/image-search/index.js` previously made Pinterest one of several merged providers, and the cache key did not include the selected source.
- `src/components/DoctorResultsPanel.tsx` combined address and phone in a three-column results table.

### Changes prepared
1. Resolve the selected image source before cache lookup and include it in the cache key. Explicit/classified Pinterest searches return only Pinterest image URLs; empty results retain a Pinterest search link rather than directing users to Wikimedia.
2. Warm up the Pinterest search page before requesting its search resource. The request sequence was informed by the MIT-licensed `iamatulsingh/pinscrape` project. Cookies are request-scoped and are not hard-coded or persisted. This endpoint behavior remains an implementation hypothesis until a real Pinterest request is verified.
3. Split doctor table fields into number, doctor, specialty, address/map, and phone columns, retaining RTL, profile/map/phone links and pagination.
4. Add `tests/image-search.test.js` and the `npm run test:image-search` script.

### Verification status and ordered next steps
- Changes are prepared but not yet pushed or verified. Local JavaScript syntax checks could not run because Node.js is unavailable in the conversation execution environment. Do not describe the build or deployment as successful until CI and live checks pass.
1. Commit these changes directly to this branch, then record the resulting commit SHA and GitHub Actions run.
2. Run `npm run test:image-search` and `npm run build`; inspect the complete workflow result for the exact pushed HEAD.
3. Verify the production version endpoint(s) against the exact deployed HEAD; a successful Worker deploy step alone is insufficient.
4. Smoke-test a Pinterest-selected search: returned image URLs should be from `i.pinimg.com`, with no Wikimedia results, and the empty-state link should lead to Pinterest. Confirm the actual Pinterest endpoint responds rather than treating the mocked regression test as proof of live access.
5. Smoke-test the doctor results table in RTL and on a narrow viewport; check all five headers, profile/map/phone actions, and pagination.
6. Append commit, CI, production version, Pinterest and doctor smoke-test evidence here. If a check fails, record the demonstrated cause and fix only that issue before repeating verification.


## DZ Radio — Cloudflare playback repair (2026-10-04)

### Confirmed live findings
- GET https://dzagent.app/api/radio/browser/algeria and GET https://dzagent.app/api/radio/stream/chaine1 both returned HTTP 200 with Content-Length: 0 and no Content-Type; the expected station JSON/audio payload was absent.
- Cloudflare account worker dzagent had 100% traffic on version 9e87a725-909b-438a-a277-569b2dfa58e6, deployed 2026-10-03 23:51 UTC. The deployed Worker bundle contains Express radio handlers, while workers/entry.js did not handle radio paths natively and forwarded them through the Express bridge.
- GET https://dzagent.app/api/version reported commit 86d45f591cbf97083cdc43fdac68ec78a913be26 and deployedAt 2026-09-21, so its version marker is older than the active Worker deployment; verify the exact post-deploy commit rather than assuming the marker is current.
- Radio Browser returned 75 Algerian station records; the main official stream records were marked lastcheckok=1. Fetch failures from the diagnostic sandbox are not evidence that those streams fail in a user's browser.
- RadioPlayerContext played url_resolved/url directly; Promise rejection could try station.url, but a later media error stopped playback immediately. Built-in official channels did not use the existing same-origin stream path.

### Changes in this repair
- Added Worker-native Radio Browser Algeria/search endpoints with explicit JSON and 503 responses when provider mirrors are unavailable.
- Added a fixed allowlist streaming proxy for seven official channel keys (eight built-in station IDs), passing audio/range headers and streaming the upstream body without buffering. Unknown keys return 404.
- Updated RadioPlayerContext to try the same-origin proxy for the built-in national stations, then retry resolved/direct station URLs on either play() rejection or media error; generation guards ignore failures from a previous selection.
- No Cloudflare zone route, domain, or Worker settings were changed.

### Deployment and verification
- The deploy-cloudflare-worker workflow runs on every push to devin/1774405518-init-dz-gpt and deploys production after build. The requested change is being delivered as one atomic commit to avoid deploying an intermediate state.
- Local Node.js is unavailable in the conversation execution environment; Worker source and the extracted player callback passed syntax checks here, but no local build has been claimed. The GitHub workflow build/deploy result and live smoke tests remain authoritative.
- After the workflow, verify its exact commit SHA against /api/version; verify the Algeria endpoint returns a non-empty JSON array; verify /api/radio/stream/chaine1 returns an audio response (not JSON/empty); and test playback in a browser if available. A successful deploy alone does not prove a user's specific device/network can play every station.


## 2026-10-04 — Radio Browser refresh and DZ Chat secret status

### Radio repair — verified state
- The upstream `segler-alex/radiobrowser-api-rust` README says the project moved to GitLab and identifies the official hosted API at `https://api.radio-browser.info`; the service regularly checks station availability. DZ-GPT consumes the Radio Browser JSON API through its Cloudflare Worker.
- Commit `49f87081424a535d5dd27801d6978c55c524dc42` updates `RadioPlayerContext.tsx`: when the API returns current stations, those records now replace the static Algerian station list; the static list is retained for API outage fallback. The normalized station name prevents static entries from overriding refreshed records. Playback now tries `url_resolved`/`url` before the legacy Worker proxy.
- GitHub Actions run #391 (`37171676001`) completed successfully for the exact commit, including application asset build, Worker deployment, production version checks, static-version fallback check, and YouTube production smoke test: https://github.com/Nadirinfograph23/DZ-GPT/actions/runs/37171676001
- Live `/api/version` and `/version.json` both report commit `49f87081424a535d5dd27801d6978c55c524dc42`. `/api/radio/browser/algeria` returns HTTP 200 with 75 records; all 75 had `lastcheckok=1` at verification time.
- `/api/radio/stream/chaine1` still returns HTTP 502. The current browser-first player no longer blocks on this proxy before trying the direct catalog URL. Five representative direct station URLs on distinct hosts returned HTTP 200 with `audio/mpeg` on bounded Range probes; response bodies were cancelled after headers.
- The Radio Browser entry for `Algérie Chaine 1` is marked healthy (`lastcheckok=1`), but a direct diagnostic fetch to its host from this execution environment failed with a network `TypeError`; this does not prove playback fails in a user's browser. End-to-end browser playback, especially Chaine 1, remains unverified.

### DZ Chat admin credential — verified configuration
- On 2026-10-04, Cloudflare Worker `dzagent` received a `DZ_CHAT_ADMIN_PASSWORD` `secret_text` binding. Cloudflare returned success and a name-only secret listing confirmed it exists. Never read, print, commit, or store its value.
- The current server code reads this runtime setting (legacy fallback `CHAT_ADMIN_SECRET`), derives a `scrypt` hash, and uses a timing-safe comparison. No password was added to source or docs. `DEPLOY_ADMIN_TOKEN` was not changed.
- No production admin-login test was run because `/api/chat-room/join` creates a session and broadcasts a join event. Verify owner login in a controlled browser/non-broadcast path and verify a guest cannot obtain admin privileges.

### Ordered continuation
1. Refresh the live radio page and play several fresh catalog entries; pay special attention to Chaine 1 because its proxy still returns 502 even though Radio Browser marks the station healthy.
2. If direct playback fails in a normal browser, inspect that station's current Radio Browser record and choose a working catalog entry or an authorized alternative stream; do not claim all stations play based only on API health checks.
3. Verify DZ Chat admin login and guest denial in a controlled path that does not create an unintended public join event; record the outcome without exposing the password.
4. Keep this file as the continuation map; never store the secret value here.


## 2026-10-04 — Radio all-station catalog and official stream repair

### Verified before the patch
- Target repository and branch remained Nadirinfograph23/DZ-GPT and devin/1774405518-init-dz-gpt; branch HEAD was 80af198208d402acafe7c923f2589e5d07eef5c3, and existing PR #53 is still the release PR. Update that PR; do not create a duplicate.
- The live Algeria Radio Browser endpoint returns 75 station records. A global healthy-station query with hidebroken=true and limit=250 returned 250 stations. The user's Online World Radio API endpoints remained unavailable and returned 404 HTML, so it is not used as a production dependency.
- The official Radio Algérie Chaine 1 page embeds my.radioalgerie.dz/player/chaine1.html. Its audio source, and the corresponding official Chaine 2, Chaine 3 and Quran player pages, point to TDA hosts under webradio1/2.tda.dz:8001. Bounded HEAD checks returned 200 audio/mpeg for all four official channels, plus the TDA Jil candidate.
- The deployed /api/radio/stream/chaine1 endpoint returned 502 before the patch. The Worker allowlist had only older Infomaniak/webcast candidates, not the current TDA sources. The tests support replacing the stale fallbacks; the post-deploy Worker response still needs verification.
- Cloudflare read-only inspection confirmed the active dzagent.app zone and dzagent Worker. No DNS, route, Worker setting or secret was read or changed during this repair.

### Implementation in this change
- Add a Worker-native /api/radio/browser/all endpoint for the top 250 healthy Radio Browser stations; continue loading the dedicated Algeria feed so the global cap does not omit the Algerian catalog.
- Merge both feeds with built-in fallbacks, classify Algerian records by DZ country code/country/category, and keep stream relay aliases for refreshed API station names so national records can use the fixed allowlisted Worker proxy after direct playback fails.
- Update the DZ Radio page to open on the All view and provide explicit All and Algeria-only tabs. Search stays available; clearing a search returns to All.
- Put current TDA stream URLs first in the fixed Worker fallback list for Chaine 1, 2, 3, Quran and Jil, retaining previous candidates behind them.
- No production configuration or secret changes. Push was authorized and triggers the existing Cloudflare deployment workflow automatically. The implementation and this handoff entry are in the same atomic commit.

### Ordered post-push verification
1. Resolve the exact new branch HEAD and its GitHub Actions run; do not cite the older 49f87081424a535d5dd27801d6978c55c524dc42 run as verification for this change.
2. Require the workflow's application build/tests and Worker deploy to pass for this exact SHA. Then compare /api/version and /version.json with the committed SHA.
3. Check /api/radio/browser/all returns a non-empty JSON array (up to 250 healthy stations) and /api/radio/browser/algeria still returns Algerian entries with countrycode DZ.
4. Send a bounded Range GET to /api/radio/stream/chaine1. Confirm the response has an audio content type and is not the previous JSON 502; cancel the body without downloading the stream.
5. In a real browser, check direct and proxy playback for Chaine 1/2/3 and a few fresh global records. API health and a proxy response do not prove playback in every user's browser/network.
6. Append the exact commit, workflow run and live smoke results when this handoff is next updated. If any check fails, capture the observed response and repair only that issue.


### Follow-up: first deployment result and cache-safe version markers (2026-10-04)
- Initial radio fix commit: 6fa346c81abdeabff0eb0adeb91b35efffacbd5e; existing PR #53 still targets this branch. GitHub Actions run 37185651926 built assets and deployed Worker successfully, but failed only at the production version-marker check.
- Live checks after deployment: /api/radio/browser/all returned 250 stations (250 reported healthy); /api/radio/browser/algeria returned 75 stations, all countrycode DZ; a bounded Range request to /api/radio/stream/chaine1 returned 206 audio/mpeg. The new DZRadio-Dq-TN3VG.js asset contains the added All/Algeria labels. Browser playback itself remains unverified.
- Cause: /version.json returned the old 86d45f591cbf97083cdc43fdac68ec78a913be26 marker with CF-Cache-Status: HIT even after unique query strings. The completed Wrangler log showed /version.json and the new radio asset were uploaded, so this is a reused static-path CDN cache issue, not a missing build output.
- Follow-up changes route /version.json through the Worker and serve both version endpoints from CI-generated data/build-info.json embedded in the Worker, with no-store headers. The CI already writes this metadata before building; wrangler.toml now sends /version.json through the Worker first.
- Follow-up verification was completed on 2026-10-04 after the subsequent radio commit; see the chronological result below. Browser playback remains unverified.


## 2026-10-04 — Official Algerian radio stream repair verification

### Code and deployment
- Commit be31f9875c1ce6c681b67d059acf9c5e26da9ad7 was pushed only to Nadirinfograph23/DZ-GPT branch devin/1774405518-init-dz-gpt. It updates workers/entry.js with current official TDA stream sources/aliases and src/context/RadioPlayerContext.tsx to map recognized Algerian station names to the Worker proxy before attempting the station's direct URL. No main merge, Cloudflare configuration change, DNS change, or secret change was made.
- GitHub Actions run #394 (37189297037) completed successfully for that exact SHA; both “Build and deploy dzagent” and Cloudflare “Workers Builds: dzagent” checks succeeded.
- Name matching covered all 56 station records in the supplied JSON against the Worker route keys. The JSON's sampled old source URLs returned 404 and were not adopted. Separately, 59 current official TDA stream URLs/aliases passed bounded direct Range checks with 206 audio/mpeg before deployment. Official player reference: https://radioalgerie.dz/player/fr/live-player.

### Live post-deploy smoke results
- Range probes through https://dzagent.app/api/radio/stream/ returned audio/mpeg for 13 checked keys after retry: bahdja, alger_chaines, culture, oumelbouaghi, relizane, jijel, bejaia, tiziouzou, coran, jil, chaine1, chaine2, chaine3. bahdja, alger_chaines, culture, oumelbouaghi, relizane, jijel, bejaia, and tiziouzou returned 200 audio/mpeg; coran, jil, chaine2, and chaine3 returned 206 audio/mpeg. chaine1 returned one initial 502, then three consecutive requests returned 206 audio/mpeg. These are HTTP stream checks with the response body canceled after a tiny Range request; they do not prove playback in a browser.
- A direct bounded check of Chaine 1's primary TDA URL https://webradio1.tda.dz:8001/Chaine1_64K.mp3 returned 206 audio/mpeg. Its legacy Infomaniak fallback returned 404 and the old HTTP webcast candidate failed to fetch. The initial Worker 502 was transient in the subsequent probes, but its exact cause is unconfirmed.
- Version markers remain a separate unresolved issue: after the successful new deployment, both /api/version and /version.json still report commit 86d45f591cbf97083cdc43fdac68ec78a913be26 rather than the deployed radio commit; /version.json reports CF-Cache-Status: HIT. This does not undo the verified radio routes; do not claim version consistency.
- Real-browser audio playback was not tested. Do not claim all radios are playable on the user's device from these HTTP responses alone.

### Ordered next actions
1. In a real browser, hard-refresh and play Chaine 1, Bahdja, Algeria International, and one local station; record whether audio actually starts.
2. If Chaine 1 still fails in the browser, capture the browser network/console result and investigate the Worker/origin intermittency; do not change Cloudflare settings manually.
3. Diagnose the stale /api/version and /version.json commit markers separately, and verify both report the intended deployed SHA before closing that issue.
4. Keep main untouched and continue recording checks here in chronological order.

## 2026-10-04 — Radio country and category filters

### Change in this commit
- Repository: Nadirinfograph23/DZ-GPT; branch: devin/1774405518-init-dz-gpt. Confirm the current branch SHA before any follow-up; this handoff is written in the same commit as the application change.
- Separate the country selector (all stations / Algeria only) from the category selector. Country filtering uses one shared station classifier (countrycode DZ, normalized country Algeria, or category algeria); All resets to the full catalog and clears search/category state.
- Add category filters derived from station name, tags, and language: Quran/religion, news, music, sports, culture/Amazigh, and talk/programs. Category counts are scoped to the selected country. Search results honor both country and category.
- Add node tests for All, Algeria-only, category matching, combined filters, and country normalization; expose npm run test:radio-filters.
- Update the radio filter layout to two horizontally scrollable rows with accessible pressed-state buttons.

### Deployment and access notes
- The user explicitly approved committing to this production-source branch; the existing push workflow may deploy to Cloudflare automatically. Wait for the exact commit's Actions result and live version markers before saying it is deployed.
- Cloudflare MCP token verification returned Error 1000 (Invalid API Token); full Cloudflare access is not verified. No Cloudflare resources or settings were changed manually. Do not print or request credential values.

### Ordered continuation
1. Confirm the exact branch commit and matching GitHub Actions run; distinguish the code commit from handoff-only updates and older deployments.
2. Require the build and npm run test:radio-filters to pass; record failures without treating a queued or skipped run as success.
3. After deployment, check /api/version and /version.json against the exact commit SHA. If either is stale, investigate the version-marker path; do not manually change Cloudflare routes, bindings, or secrets.
4. Verify the radio page: All shows global and Algerian stations, Algeria shows only stations classified as DZ, category chips filter the current country view, and search intersects with both filters.
5. Append exact commit/run IDs and verification results here.


## 2026-10-04 — Radio filters: production verification

- Code commit `8bb9a920bf27c04f1e9b3ff2c390e56f92ec20e7` on `devin/1774405518-init-dz-gpt`.
- GitHub Actions run [37190176292](https://github.com/Nadirinfograph23/DZ-GPT/actions/runs/37190176292) completed with `success` for that exact SHA. Install, application build, Worker deploy, production version checks, and the YouTube search smoke step all succeeded.
- Live GET `/api/version` returned HTTP 200 and the exact commit SHA `8bb9a920bf27c04f1e9b3ff2c390e56f92ec20e7`; deployedAt was `2026-10-04T08:49:55.883Z`.
- Live GET `/version.json` returned HTTP 200 and the same exact commit SHA. Cloudflare reported `CF-Cache-Status: HIT`, but the cached content matched the deployed SHA.
- The pure radio-filter helper passed 8 synthetic assertions in the assistant JavaScript runtime. The GitHub workflow did not include a `npm run test:radio-filters` step, and the local shell lacks Node.js, so the committed Node test file was not run by Node. The full Vite/TypeScript build did pass.
- Browser interaction testing of the radio filter buttons was not performed; do not claim manual UI verification.


## 2026-10-04 — QR tool redirect and Quran assistant recovery

### Changes on `devin/1774405518-init-dz-gpt`
- Keep the existing QR generator in `src/pages/DZTools.tsx` and its direct route `/tools?tool=qrcode`; broaden the DZ Agent trigger to recognize common Arabic, Algerian Darija, English, and French creation requests and keep the existing clickable redirect card.
- In `src/pages/AIQuran.tsx`, treat the SSE `error` event and an empty stream as a failed primary response, then use the existing chat fallback. Preserve the Quran system prompt and verified tafsir context in that fallback, and surface the connection message only if fallback also fails.
- Retain the Quran page’s source guardrails: use Quran text and approved tafasir; do not invent citations, verses, or rulings; state when the provided sources are insufficient.

### Ordered verification
1. Run `npm run build` and relevant QR/Quran regression checks on this exact branch commit.
2. Inspect the matching Cloudflare GitHub Actions result; a push to this production-source branch may deploy automatically.
3. Verify the live commit SHA, test QR requests in Arabic/Darija/English/French and confirm the card opens the QR tool, then test an ayah-based Quran question and confirm approved tafsir context is preserved through fallback.
4. Record exact test, workflow, and live-smoke results here; do not claim deployment or live behavior until verified.


### Verification result — 2026-10-04
- Application commit `ae66b654104ea373efaa88296e20d3e9dd655c97` passed GitHub Actions run [37200348416](https://github.com/Nadirinfograph23/DZ-GPT/actions/runs/37200348416) for that exact SHA: install, build, Worker deploy, both production version checks, and YouTube production smoke all succeeded.
- Live `/api/version` and `/version.json` returned HTTP 200 with commit `ae66b654104ea373efaa88296e20d3e9dd655c97`, deployedAt `2026-10-04T11:55:33.619Z`.
- Live Quran context for 1:1 returned HTTP 200 with tafsirs ابن كثير and التفسير الميسر. A bounded live `/api/chat/stream` probe returned HTTP 200 but emitted `فشل الاتصال بالنموذج` and no tokens, reproducing the empty-stream failure path. The same ayah question through `/api/dz-agent-chat`, with the source context and Quran rules included, returned HTTP 200 and a 658-character answer naming both tafsir sources.
- QR request-trigger assertions passed for Arabic, Algerian Darija, English, and French creation requests; the informational query `ما هو QR code؟` did not trigger. The live `/tools?tool=qrcode` deep link returned HTTP 200. No browser click-through was performed.
- The React UI interaction itself remains pending browser verification; do not claim it was manually tested. No Cloudflare zones, routes, settings, or secrets were changed.

### Remaining focused checks
1. In a browser, submit a QR creation prompt and click the redirect card; confirm the QR generator opens selected.
2. In the Quran page, submit an ayah question and verify the empty/error SSE case invokes the fallback and renders the source-grounded answer; if provider error persists, the UI should show the fallback result or the Arabic connection message, not `حدث خطأ، حاول مجدداً.`
3. The following branch update is documentation-only and uses `[skip ci]`; the app build deployed SHA remains `ae66b654104ea373efaa88296e20d3e9dd655c97`.

### Verification — tool-intent redirect rollout (2026-10-05)

- Commit `734f395daefc2f492a0c7f5475b7d1e59a575eb3` adds conservative redirects for the catalog tools while leaving image-related requests, informational questions, and how-to requests on the normal chat path. The diff is limited to five files.
- The committed regression test source passed in the conversation JavaScript harness: 30 positive cases, 18 negative cases, image and QR safeguards, 81 assertions total.
- GitHub Actions run [37213863456](https://github.com/Nadirinfograph23/DZ-GPT/actions/runs/37213863456) completed successfully for that exact SHA: dependency install, asset build, Cloudflare Worker deploy, production API/static version checks, and production YouTube smoke test.
- Cloudflare read-only API state maps `dzagent.app` to Worker `dzagent` in `production`; its latest deployment is 100% on version 299. Cloudflare version metadata does not expose the source commit.
- The deployment workflow logged `/api/version` serving the new SHA at 2026-10-04 15:41:15Z. However, an independent probe at Cloudflare POP `ORD` on 2026-10-05 07:15:28Z returned old commit `86d45f591cbf97083cdc43fdac68ec78a913be26` from both `dzagent.app` and `dzagent.nadirfortest44.workers.dev`. `/api/version` had a fresh `serverTime` and `no-store` headers; `/version.json` returned the same old commit with `CF-Cache-Status: HIT`.
- No later GitHub deployment run was found. Therefore the build and deployment workflow succeeded, but the live runtime and Cloudflare control-plane state disagree at the checked POP. Do not claim the new SHA is consistently live until the mismatch is resolved and production `/api/version` returns `734f395daefc2f492a0c7f5475b7d1e59a575eb3`.
- No Cloudflare routes, DNS, Worker settings, or cache configuration were changed. This handoff update is documentation-only and its commit message uses `[skip ci]`.

## 2026-10-08 — QR/CV and catalog tool redirects: current verification

### Current implementation
- No source-code patch was needed: `src/components/DZChatBox.tsx` calls `getToolRedirectIntent()` before the normal chat fallback; the returned card's `فتح الأداة` button navigates to `/tools?tool=<id>`. `src/pages/DZTools.tsx` accepts the deep link and selects the requested tool.
- All 22 tool IDs in the DZ Tools catalog match the redirect-intent catalog, including `qrcode` and `cv`.

### Ordered continuation and evidence
1. Regression check on this branch: run `npm run test:tool-redirect-intents`. The checked-in test source was executed against the current helper: 32 positive cases, 19 negative cases, image/QR safeguards, 86 assertions passed.
2. Current HEAD is `a07cdb86fe549cdfe407cd5b1e918f25a9ec0dac`. GitHub Actions run [37429380529](https://github.com/Nadirinfograph23/DZ-GPT/actions/runs/37429380529) passed dependency install, asset build, Worker deployment, and `/api/version` verification; the static-version check failed because `/version.json` returned an empty object at that time, so the workflow skipped its YouTube smoke step. Do not label that workflow run fully successful.
3. Read-only live verification on 2026-10-08: `/api/version` and `/version.json` both returned HTTP 200 with the exact HEAD SHA above. `/tools?tool=qrcode` and `/tools?tool=cv` each returned HTTP 200. The static-version discrepancy was not present in this later probe.
4. Remaining browser-only check: submit a QR creation request and a CV creation request in DZ Agent, click each card, and confirm the matching tool opens selected. This UI click-through was not available in this session; do not claim it was manually verified.
5. No Cloudflare zone, DNS, Worker configuration, cache, or secret settings were changed. For any later source edits, inspect the exact branch SHA first, run the focused test and build, then verify both version endpoints against the deployed SHA and record the exact run result.


## 2026-10-10 — QR/CV tool redirects: production re-check

- Repository: Nadirinfograph23/DZ-GPT; target branch: devin/1774405518-init-dz-gpt. Current branch HEAD when checked: bafca67110425adffa352d5a05b8c9825ea5419e. The application deployment SHA remains a07cdb86fe549cdfe407cd5b1e918f25a9ec0dac; the newer branch commits are documentation-only.
- No application-code change was needed for the reported QR/CV redirect behavior: src/components/DZChatBox.tsx invokes getToolRedirectIntent() and renders the clickable فتح الأداة card; src/pages/DZTools.tsx recognizes ?tool=<id> and selects the requested tool. The redirect catalog covers all 22 current DZ Tools IDs.
- Regression verification: executed the checked-in redirect helper and test cases in the session JavaScript harness (not a local Node/npm run): 32 positive cases, 19 negative cases, existing image/QR safeguards, plus the exact Arabic prompts إنشاء كود QR and إنشاء سيرة ذاتية; 88 assertions passed.
- Production check on 2026-10-10: https://dzagent.app/api/version returned HTTP 200 and commit a07cdb86fe549cdfe407cd5b1e918f25a9ec0dac, branch devin/1774405518-init-dz-gpt. /tools?tool=qrcode rendered the QR generator selected; /tools?tool=cv rendered the CV generator selected. This verifies the live deep links, not an interactive DZ Agent browser click-through.
- GitHub Actions run 37429380529 for a07cdb86fe549cdfe407cd5b1e918f25a9ec0dac: Worker deployment and production /api/version check succeeded; the static /version.json fallback check failed, and the YouTube smoke step was skipped. The app SHA is live despite the later static-fallback failure; do not report that workflow as fully successful.
- Cloudflare: read-only zone listing returned active zone dzagent.app and permissions metadata including Worker and DNS read/write. A follow-up token verification returned HTTP 401 / code 1000 (Invalid API Token); the connected credential type is api_key, so full Cloudflare credential validity is not confirmed. Update the Cloudflare API key/permissions in the existing Replit connection (never paste keys in chat), then verify again. No DNS, Worker, cache, or secret settings were changed.

### Ordered continuation
1. Update/reconnect the Cloudflare API key in the existing Replit connection; verify the token and intended account/zone access before any Cloudflare change.
2. Diagnose why the current /version.json endpoint serves the SPA page / fails the workflow's static-version fallback check; fix only the version path, then require the exact deployed SHA from both version endpoints and a fully green Actions run. Keep DNS and unrelated Cloudflare settings untouched.
3. When a real browser is available, submit QR and CV creation prompts in DZ Agent and click each redirect card to confirm the tool opens selected.


### 2026-10-10 — Cloudflare credential retest after user update

- The user reported updating the Cloudflare credential in the existing Replit connection. Retest: GET /v4/user/tokens/verify still returned HTTP 401, code 1000, Invalid API Token; GET /v4/zones?name=dzagent.app returned HTTP 200 and the active, unpaused zone.
- This mismatch means full credential validity and Cloudflare write access remain unconfirmed. Do not attempt DNS, Worker, cache, or secret changes until the credential is verified; the user must not paste the token into chat or project Secrets.


### 2026-10-10 — Cloudflare MCP read access and Worker rollout

- A separate Cloudflare MCP connection became ready. Its identity, account list, zone list, Worker-script list, and deployment list were read successfully. Account/zone resolved to the active, unpaused dzagent.app zone; the account exposes one Worker script, dzagent.
- Worker deployment history reports 302 total deployments. The latest returned deployment is source=wrangler, strategy=percentage, with one version at 100%; created 2026-10-06T07:24:57.202443Z. Its Cloudflare version UUID is 75345880-42b4-452a-ad68-67f8ec405951. The live /api/version check separately reports application SHA a07cdb86fe549cdfe407cd5b1e918f25a9ec0dac. Do not infer a source-SHA mapping from the Cloudflare version UUID.
- This verifies current Cloudflare MCP read access only; no write was needed or attempted. No Worker, DNS, cache, or secret setting was changed. The separate REST connector's token verification had returned 401, so prefer the working MCP connection for further read-only Cloudflare inspection and recheck before any future writes.

## 2026-10-10 — Tool redirect audit: live asset and intent checks

- Repository/branch: Nadirinfograph23/DZ-GPT / devin/1774405518-init-dz-gpt. Current branch HEAD at this audit: c5057293cf97e8f90bae38dbae3d6f8080d49ace (handoff/documentation update); deployed application SHA: a07cdb86fe549cdfe407cd5b1e918f25a9ec0dac.
- Verified the current source chain: src/lib/tool-redirect-intents.js matches the version at deployed app SHA; src/components/DZChatBox.tsx calls the intent helper before normal chat fallback and renders a tool-redirect card whose button navigates to the intent URL; src/pages/DZTools.tsx validates ?tool= against the catalog and selects the tool.
- Catalog audit: all 22 tool IDs in DZTools.tsx have matching redirect specs. The checked-in redirect cases were exercised in the session JavaScript harness (not Node/npm): 32 positive, 19 negative, image-attachment safeguard, and QR suggestion safeguard; no failures. Exact Arabic prompts إنشاء كود QR, انشاء كود QR, and إنشاء سيرة ذاتية resolve to /tools?tool=qrcode or /tools?tool=cv as appropriate.
- Production checks at 2026-10-10 12:32 UTC: /api/version and /version.json both returned HTTP 200 and the same deployed app SHA above. The live entry bundle lazy-import map references DZAgent-DlQUE1uy.js and DZTools-CsJ6fzpZ.js; both files returned HTTP 200. The DZAgent asset contains redirect intent/card code and the DZTools asset contains the 22-item catalog/deep-link parser. /tools?tool=qrcode and /tools?tool=cv returned HTTP 200 SPA documents. These checks do not simulate a real browser click; interactive click-through remains unverified.
- No application source, Cloudflare Worker configuration, DNS, cache, or secrets were changed. This is a documentation-only continuation record; its commit uses [skip ci].
- Cloudflare REST read probes in this session returned HTTP 403 / error 9109 (Invalid access token); connection type is API key. Cloudflare account/zone access and write access are therefore not verified. Update the Cloudflare key/permissions in the existing Replit connection; never paste the key into chat or this file.

### Next steps
1. If QR/CV redirect still fails for a user, reproduce in a real browser with إنشاء كود QR and إنشاء سيرة ذاتية; verify the card appears, click it, and confirm the matching tool is selected. Capture browser console/network evidence if it fails.
2. Renew the existing Cloudflare API-key connection before any Cloudflare control-plane inspection or write. Do not alter DNS/Worker/cache settings unless the exact failure and required change are established.
3. Keep source unchanged if the browser flows work; record exact browser result and date here.
## 2026-10-10 — Cloudflare MCP access verified after browser connection

- After the user connected Cloudflare from the browser, Cloudflare MCP became available and read-only checks succeeded: identity lookup returned an authenticated profile; GET /accounts returned one account; GET /zones?name=dzagent.app returned the active, unpaused dzagent.app zone.
- The zone response reports the relevant permissions #worker:edit, #dns_records:edit, and #zone:edit. GET /accounts/{account_id}/workers/scripts returned the dzagent Worker script, modified 2026-10-06T07:24:58Z.
- GET /accounts/{account_id}/workers/scripts/dzagent/deployments returned HTTP 200 with an empty result in this query. Do not infer that the Worker is undeployed from this alone; the public production version endpoints already report app SHA a07cdb86fe549cdfe407cd5b1e918f25a9ec0dac.
- The separate Cloudflare REST API-key connection still returns HTTP 403 / error 9109 Invalid access token. Cloudflare MCP now works for authorized reads; no Cloudflare settings, DNS records, deployments, or secrets were changed in this session.
- Remaining product check: interactive QR and CV card click-through in a real browser is still not verified. If a Cloudflare mutation becomes necessary, inspect its exact target/state, explain the change, and obtain approval before writing.
## 2026-10-10 — Cloudflare production hostname mapping confirmed

- Cloudflare MCP read-only check: GET /accounts/{account_id}/workers/domains returned dzagent.app mapped to Worker service dzagent in the production environment. This is the active Workers Custom Domain mapping for the zone.
- This explains why GET /zones/{zone_id}/workers/routes returned an empty list: the app is attached by Worker Custom Domain, not by a zone Worker Route. GET /accounts/{account_id}/pages/projects also returned an empty list; do not diagnose the app as Pages based on this account.
- Workers versions/deployments list endpoints returned HTTP 200 with empty result sets in these queries, but the custom-domain mapping plus live /api/version and /version.json checks confirms the current public Worker serves the app SHA a07cdb86fe549cdfe407cd5b1e918f25a9ec0dac.
- No Cloudflare changes were made. Remaining verification is real-browser click-through of the QR and CV redirect cards; no source change is indicated unless that reproduces a failure.

## 2026-10-10 — Tool redirect re-check (current session)

### Verified findings
- Repository: Nadirinfograph23/DZ-GPT; work branch: devin/1774405518-init-dz-gpt. Branch HEAD at this check: f1cb4ec0b8fce1e8d553ad2f176c3263710e64da; the latest application-code commit remains a07cdb86fe549cdfe407cd5b1e918f25a9ec0dac. The later branch commits are documentation-only.
- Source inspection confirms src/pages/DZAgent.tsx mounts src/components/DZChatBox.tsx; that component calls getToolRedirectIntent before the normal chat fallback and renders the tool-redirect card button to the returned toolUrl. src/pages/DZTools.tsx reads ?tool= and selects only catalog IDs.
- Executed the checked-in tests/tool-redirect-intents.test.js cases against the current helper in the session JavaScript harness (not a local npm/Node run): 32 positive, 19 negative, zero failures. Exact requests إنشاء كود QR / انشاء كود QR route to /tools?tool=qrcode; إنشاء سيرة ذاتية / انشاء سيرة ذاتية route to /tools?tool=cv. All 22 DZ Tools catalog IDs have redirect specifications; no missing or extra IDs.
- Production probes at 2026-10-10 13:15 UTC: /api/version and /version.json both returned HTTP 200 and the same app SHA a07cdb86fe549cdfe407cd5b1e918f25a9ec0dac. /tools?tool=qrcode, /tools?tool=cv, and live DZAgent/DZTools JavaScript assets returned HTTP 200; the live DZAgent bundle contains the tool-redirect handler, /tools?tool navigation, and QR/CV IDs. These probes do not simulate a browser click-through.
- GitHub Actions list shows the latest workflow run for app SHA a07cdb86 ended with conclusion failure (run 37429380529); the previously recorded failure was the static-version fallback check. The two live version endpoints are currently consistent, but the workflow run is not green.
- Cloudflare API token verification returned HTTP 401 (Invalid API Token); zone read returned HTTP 403 (Invalid access token). Connected credential type is api_key. No Cloudflare write, deployment, DNS, Worker, cache, or secret changes were attempted.
- No application source change was made because the inspected source, checked-in regression cases, deployed bundle, and live route probes all include the requested behavior. A real browser click-through remains unverified.

### Ordered continuation
1. In a real browser at /dz-agent, submit the exact prompts إنشاء كود QR and إنشاء سيرة ذاتية; confirm each displays the matching redirect card, click it, and confirm the corresponding tool opens selected.
2. If either card is absent or opens the wrong tool, capture the exact prompt, assistant response, resulting URL, and browser console/network error; patch only the reproduced failure and add that prompt to the regression suite.
3. Update the Cloudflare API-key connection in Replit with a valid credential/permissions (never paste a key into chat), then recheck token validity before any Cloudflare control-plane action.
4. If a source commit is later required, run npm run test:tool-redirect-intents and npm run build, inspect the matching GitHub Actions run, then verify the exact deployed SHA from both live version endpoints and repeat the browser click-through.


## 2026-10-10 — Fix LLM bypass for DZ Agent tool requests in /chat

- The user reported that exact QR/CV tool requests received an LLM answer instead of a redirect. This supersedes the earlier source-only/browser-unverified conclusion above.
- A concrete bypass was confirmed in the route map and send handlers: /dz-agent uses DZChatBox and has local tool-intent interception, while /chat uses src/App.tsx and its sendMessage can call fetchAIResponse without a tool-intent check or redirect-card renderer when modelId is dz-agent. The exact browser path from the user’s reproduction is not available, so the bypass is fixed defensively rather than claimed as the only path involved.
- Fix prepared: for modelId dz-agent, src/App.tsx now checks getToolRedirectIntent before starting the LLM request, appends a dedicated assistant tool card with a Tools link, and returns without calling fetchAIResponse. The new-message history is preserved. The other models remain unchanged.
- Added exact regression prompts for إنشاء كود QR / انشاء كود QR and إنشاء سيرة ذاتية / انشاء سيرة ذاتية. The existing 22-tool catalog mapping and no-redirect informational cases remain intact.
- Verification completed for app commit 140879efa9f9f01927c3a5724cf5c28ab528fe7d: GitHub Actions installed dependencies; `npm run build` passed TypeScript and Vite; Worker deployment and the production API-version verification passed. At 2026-10-10 13:31 UTC, both live version endpoints reported 140879ef. The `/version.json` response was a Cloudflare cache HIT, but its JSON content carried the new SHA.
- Run 38055976124 is marked failure only at `Verify production static version fallback`: the response is pretty-printed JSON with spaces, while the workflow used grep for the compact string `\"commit\":\"...`. The run log confirms the parsed response itself contained the correct commit; the dynamic Worker version check passed. Updated that workflow step to parse JSON and compare `.commit`; the new check is not rerun in this handoff-only commit to avoid an unnecessary duplicate Worker deployment.
- Regression harness executed against the exact prompts: 36 positive and 19 negative cases, zero failures. `npm run build` and `tsc -b` succeeded in GitHub Actions. Real-browser click-through remains unverified; ask the user to test from the original chat path.

### Ordered continuation
1. Ask the user to test إنشاء كود QR and إنشاء سيرة ذاتية in the same chat path that previously returned the LLM answer, then click each card and confirm the selected Tools panel.
2. If the original path was /dz-agent and either exact prompt still reaches the LLM, capture that URL and exact prompt/response; the repo helper already runs before stream and normal LLM requests in that component.
3. On the next normal deployment, confirm the repaired static-version workflow check passes in addition to the Worker version check.
4. Do not alter Cloudflare control-plane settings; no Cloudflare configuration was changed during this fix.


## 2026-10-11 — Version notification race and stale-client detection

- Baseline branch HEAD before this change: `62314811777ce122c63e774338f8e8fd1c105e49`. `startVersionChecker()` starts an async fetch before assigning `_pollTimer`; using `_pollTimer === null` to detect the first response therefore skipped first-visit initialization when the network replied later. The banner also auto-reloaded the page after 15 seconds.
- The build already generates a full commit SHA in `data/build-info.json`; the server version endpoints expose `commit`. The client bundle now embeds the generated SHA and compares it with the server SHA, so a missing localStorage marker cannot silently hide an older loaded bundle.
- Change: use explicit first-successful-check state and a single-flight guard; remove the automatic reload/countdown but retain manual update and dismissal; remember dismissal by a server-version fingerprint; only show Service Worker lifecycle prompts after verifying the server version.
- Added `src/lib/version-check-state.js` and `tests/version-check-state.test.js`; added the focused `npm run test:version-check-state` script. JSON metadata imports are enabled for the frontend TypeScript build.
- The QR/CV and other tool-routing fix is already present on this branch in `src/App.tsx` and `src/components/DZChatBox.tsx`: tool intents are intercepted before the LLM, and the card button opens `/tools?tool=<id>`. The exact Arabic QR/CV prompts are already covered in `tests/tool-redirect-intents.test.js`; no duplicate routing patch was made.
- Cloudflare REST read access did not validate: the connected API-key integration returned HTTP 400 with `Invalid format for Authorization header`. No Cloudflare resources were changed. The branch is the effective production source; after this source commit, check its GitHub Actions/Cloudflare result and verify the exact SHA from both live version endpoints before reporting deployment.
- Verification status at handoff: run `npm run test:version-check-state`, `npm run test:tool-redirect-intents`, `npm run build`, inspect the exact commit's Actions run, then perform browser click-through for the tool card if available. Do not claim a live deployment or browser click-through until observed.


## Follow-up 2026-10-11 — CI failure and narrow compile fix

- Commit 39d0a7d5d8e2fbe9ddffdfe624d71e3c5e266924 was pushed to devin/1774405518-init-dz-gpt after the user approved updating the production branch.
- The version-state logic was checked against 12 cases. GitHub Actions then failed at tsc -b with TS7016 because TypeScript could not find a declaration for src/lib/version-check-state.js. The deploy step was skipped; live /api/version and /version.json both still report 140879efa9f9f01927c3a5724cf5c28ab528fe7d.
- Narrow fix: add src/lib/version-check-state.d.ts with the four helper signatures, then rerun CI and verify the live SHA before reporting production success.
- Tool routing already exists: src/App.tsx intercepts DZ Agent tool intents before the LLM; src/lib/tool-redirect-intents.js maps QR, CV, and other tools to /tools?tool=<id>, and tests/tool-redirect-intents.test.js covers Arabic and English inputs. Avoid duplicate routing changes; still verify the card click-through when a browser is available.
- Cloudflare REST returned HTTP 400, Invalid format for Authorization header, for the connected API-key integration. No Cloudflare resources were changed; the key must be updated in Replit, never pasted into chat.


## 2026-10-11 — QR/CV tool redirects: current branch and production verification

- Repository/branch: Nadirinfograph23/DZ-GPT / devin/1774405518-init-dz-gpt. Verified branch HEAD: 2357237e1bc460907afe0dfdd5ea63cc6d841987 (fix: add TypeScript declarations for version state). No duplicate application patch was needed: the redirect behavior is already present on this branch.
- Source chain verified at HEAD: src/App.tsx runs getToolRedirectIntent for DZ Agent before the LLM request; src/components/DZChatBox.tsx renders the tool-redirect card and its button navigates to the returned toolUrl; src/lib/tool-redirect-intents.js maps catalog IDs to /tools?tool=<id>; src/pages/DZTools.tsx validates the query ID and selects the matching catalog tool. The catalog contains 22 IDs.
- Regression coverage: executed the checked-in tests/tool-redirect-intents.test.js against the current helper in the session JavaScript harness: 36 positive cases, 19 negative cases, plus image/QR safeguards; all passed. This was not a local npm/Node test run.
- Production deployment: GitHub Actions run 38122741045 for the exact HEAD SHA completed successfully. Install, application build, Worker deploy, production /api/version check, static /version.json check, and YouTube smoke test all passed. The configured release path is .github/workflows/deploy-cloudflare-worker.yml → Wrangler → Cloudflare Worker dzagent; the live version endpoint identifies runtime=cloudflare-workers.
- Live checks at 2026-10-11 08:03 UTC: /api/version and /version.json both returned HTTP 200 and commit 2357237e1bc460907afe0dfdd5ea63cc6d841987. /tools?tool=qrcode and /tools?tool=cv both returned HTTP 200. The live DZ Agent bundle contains the redirect-card handler and button navigation; the live DZ Tools bundle contains the QR catalog ID and query parameter parser. This verifies production assets and deep-link routes, not a real browser interaction/click-through; that remains untested.
- No Cloudflare control-plane settings, DNS, Worker configuration, cache, or secrets were changed. No local checkout was available, so local git status was not run; remote branch HEAD and the target file version were read from GitHub.
- Next step only if user needs stronger UI proof: in a real browser, submit QR and CV creation requests on /dz-agent, click each card, and confirm the matching tool opens selected.


## 2026-10-11 — Multilingual tool-intent matching

- Expanded tool request detection on Nadirinfograph23/DZ-GPT / devin/1774405518-init-dz-gpt for English, French, Modern Standard Arabic, and Algerian Darija. Added common French/Darija create, open, search, calculate, analyze, convert, upload/share, capture, plan, and read-aloud forms, plus French tool terms (employment, health, business plan, spreadsheet, retirement, data analysis, OCR reader, website capture, file sharing, formats, and flights). Existing Arabic/English behavior and image safeguards remain.
- Commits: 60ff0b5a022702f66e6f2768ee09d5e834e11e6a (intent rules, [skip ci]) and db9bfe3fab01802839ec7ddef1183a10ef04e377 (French/Darija regression tests; final app commit).
- Regression verification: executed tests/tool-redirect-intents.test.js against the current helper in the session JavaScript harness. 57 positive cases, 23 negative cases, plus image/QR safeguards passed. This was not a local npm/Node test run.
- GitHub Actions run 38123951789 completed successfully for app SHA db9bfe3fab01802839ec7ddef1183a10ef04e377: dependency install, Cloudflare compatibility patches, application build, Worker deployment, both production version checks, and production smoke test all passed.
- Live verification at 2026-10-11 08:13 UTC: /api/version and /version.json both returned HTTP 200 and the exact app SHA above. /tools?tool=qrcode and /tools?tool=cv returned HTTP 200. The live DZ Agent assets returned HTTP 200 and contained the compiled French/Darija intent terms and redirect-card navigation code. Direct route/assets were verified; real browser submission and click-through were not tested.
- No Cloudflare control-plane, DNS, Worker, cache, or secret settings were changed. No local checkout was available, so local git status was not run; the branch and files were checked through GitHub.
- Next check if needed: test representative French and Darija prompts in a real browser and click the generated tool cards.

## 2026-10-11 — Recovered-session live verification (08:21 UTC)

- Recovered state from GitHub on `devin/1774405518-init-dz-gpt`: the branch HEAD before this note was `764d942a0a41c64fedcae791d2f0dfab7f47d89c` (documentation-only). The latest application commit remains `db9bfe3fab01802839ec7ddef1183a10ef04e377`; tool-intent matching and French/Darija regression coverage were already implemented. No duplicate source change was needed.
- GitHub Actions run `38123951789` for app SHA `db9bfe3fab01802839ec7ddef1183a10ef04e377` is completed with conclusion `success`. The existing continuation note records install, compatibility patches, app build, Cloudflare Worker deploy, both version checks, and production smoke test passing. Existing release PR [#53](https://github.com/Nadirinfograph23/DZ-GPT/pull/53) remains open against `main`; no duplicate PR was opened.
- Fresh live checks at 2026-10-11 08:21 UTC: `/api/version` and `/version.json` both returned HTTP 200 and the exact app SHA above; runtime is Cloudflare Workers. `/dz-agent`, `/tools?tool=qrcode`, and `/tools?tool=cv` each returned HTTP 200.
- The regression record for the shipped app reports 57 positive and 23 negative tool-intent cases, including French and Algerian Darija, plus image/QR safeguards; CI passed for the app SHA. This verifies detector coverage and deployment, not live natural-language model responses. A real-browser QR/CV card submission and click-through remains unverified because no browser interaction was available in this session.
- This checkpoint update changes documentation only and uses `[skip ci]`; no app source, Cloudflare configuration, DNS, secrets, or production settings were changed. No local checkout was available, so local `git status` was not run.
- Next action: in a real browser at `/dz-agent`, submit representative Arabic/Darija, French, and English QR/CV requests; confirm the matching redirect cards, click them, and verify the corresponding tool opens selected. If a flow fails, capture its exact prompt, response, URL, and console/network error before changing source.

## 2026-10-11 — QR shorthand routing hotfix

- User-reported input: `كود qr في جيبه` reached DZ Agent's normal answer path and received a QR definition instead of a QR tool card. Root cause confirmed in `src/lib/tool-redirect-intents.js`: QR matching required an action verb or a narrower implicit-request form, so this shorthand returned no intent and `src/App.tsx` fell through to the LLM.
- Narrow fix on `devin/1774405518-init-dz-gpt`: recognize Arabic QR pocket shorthand variants (جيبي/جيبك/جيبه/جيبها/الجيب) as an implicit QR tool request. Added explanation-prefix guards (اشرح/شرح/عرّف/عرف/تعريف) so explanation requests remain normal answers. Regression cases cover the reported phrase and the guarded explanation forms.
- Commits: `c07f5b0b145f3f0cd8e6ae4c2b88b02d2fa782c3` (tests, [skip ci]); `3e8ad383a6ba6841c5363d5d0cdcb0d018d6dda4` (source hotfix).
- Verification: checked-in intent regression suite executed in the session JavaScript harness: 58 positive and 25 negative cases passed, including image/QR safeguards. This was not a local Node/npm test. GitHub Actions run [38124995329](https://github.com/Nadirinfograph23/DZ-GPT/actions/runs/38124995329) completed successfully for the exact source SHA: install, compatibility patches, application build, Cloudflare Worker deploy, both version checks, and production smoke test passed.
- Live verification after deploy (~2026-10-11 08:31 UTC): `/api/version` and `/version.json` both returned HTTP 200 and exact commit `3e8ad383a6ba6841c5363d5d0cdcb0d018d6dda4`; `/tools?tool=qrcode` and `/tools?tool=cv` returned HTTP 200.
- No Cloudflare control-plane, DNS, Worker settings, secrets, or unrelated source were changed. Real-browser submission of `كود qr في جيبه` and card click-through remains unverified; verify the card appears and opens QR Code selected.
- Next action: in a real browser at `/dz-agent`, submit `كود qr في جيبه`, click the tool card, and confirm the QR generator opens selected. If it still answers with a definition, capture the exact response and browser console/network error.


## 2026-10-20 — Image-generation loading and deployment announcement

- Target: `Nadirinfograph23/DZ-GPT`, branch `devin/1774405518-init-dz-gpt`. Branch HEAD before this task: `460f59ef0913717ce1c4d0e1bc1499609740601e`; public production `/api/version` and `/version.json` both reported application SHA `25f77d7d989cc737d263a82e22e1a385247aa16e`.
- Diagnosis: `src/components/DZChatBox.tsx` selected prayer-time loading phases before considering image-generation intent. Image prompts mentioning prayer/location terms could display unrelated status. The existing DZ Media generator sends the user's prompt, selected model and dimensions to the image-generation endpoint; keep that payload and all free image models/providers unchanged.
- Planned fix: make image intent win in a shared, tested loading-phase helper; scope both image loaders to the user description. Generate the built-in site announcement from `/version.json` commit metadata, with task-specific wording, no link, and no GitHub mention. Preserve admin announcements.
- Production `/api/site-announcement` returned `announcement: null`, so the old fixed banner is the client fallback. `.github/workflows/deploy-cloudflare-worker.yml` deploys to production on pushes to this branch; stage this change with `[skip ci]` and do not dispatch the production workflow without explicit confirmation.
- The connected Cloudflare API credential returned HTTP 401/403 (invalid API token/access token); no Cloudflare control-plane settings were changed. Use the existing GitHub Actions release workflow only after approval.

### Ordered continuation
1. Run `npm run build`, including the new image-loading and announcement regression tests; do not add paid image providers or undocumented endpoints.
2. Obtain explicit production-deployment confirmation, then run the existing `Deploy Cloudflare Worker` workflow for the exact approved commit.
3. Require a successful run, verify `/api/version` and `/version.json` report the exact SHA, and smoke-test an image request mentioning prayer/location terms plus a normal prayer question.
4. Record the exact code SHA, Actions run, deployed SHA, and smoke outcomes here; do not claim visual image quality without inspecting the returned image.

- Validation follow-up: the first build confirmed the prompt-translation tests pass, then the new loading test failed because its weather example also matched the existing broader news rule. The example is being made unambiguous; no production code change to weather/news classification is intended. The deploy step was skipped after build failure, and production still serves the previous SHA.
\n## Task 1792542962938 — 2026-10-21T00:36:03.816Z\n- **Status:** started\n- **Task:** أنشئ موقع مطعم جزائري احترافي\n- **Rule:** This task was persisted automatically by DZ Agent.\n

## 2026-11-09 — DZ Tube download fallback recovery

- Target: `Nadirinfograph23/DZ-GPT`, branch `devin/1774405518-init-dz-gpt`; baseline HEAD `698fe60d9e1b7f28c3ff6c0f30f911a617de304b`. The code/test change is committed as `4643aa9d6e89456fcb9b64f2cf6f786ecf3507a6`; deployed branch HEAD is `7577f1f635a01adb9ac0f5ad975311c17f71566e`.
- Seal reference checked: Seal is an Android downloader built around yt-dlp, not a hosted download API. This repository already includes `bin/yt-dlp` version `2026.07.04` and its own server download pipelines; no Seal Android code was copied.
- Confirmed frontend gap in `src/pages/DZTube.tsx`: Cobalt fallback ran only for HTTP 500/503; XHR network errors stopped immediately. The page now tries the existing fallback for network status 0 and HTTP 5xx, while leaving 4xx (including 403/404/429) untouched. Added `src/lib/dz-tube-download-fallback.js`, its declaration and regression tests; the new test is included in `npm run build`.
- Verification: the new fallback tests passed (12 assertions), existing regression tests and a targeted TypeScript check passed. The local full build timed out, but production workflow run `43129231958` completed its dependency install, build, deploy, version checks and YouTube-search smoke test successfully.
- Production: `/api/version` and `/version.json` both report deployed SHA `7577f1f635a01adb9ac0f5ad975311c17f71566e`. The repository anti-bot middleware blocks curl User-Agents on `/api/*`; a curl request to `/api/dz-tube/info` returned 403. Do not spoof a browser or bypass this protection. The workflow smoke-tested YouTube search, not a real-browser video download; that remains unverified.
- The Cloudflare API integration is read-only. Cloudflare MCP reports broad edit permissions for active zone `dzagent.app`, including `#worker:edit`, `#dns_records:edit`, `#zone:edit`, and `#zone_settings:edit`; this does not establish unrestricted access to every Cloudflare account/product. Production Worker deployment occurred through the approved GitHub Actions workflow; no direct DNS or zone-setting changes were made.
- The production deployment was explicitly approved and completed via GitHub Actions run `43129231958`. Future production releases still require explicit approval.

### Ordered continuation
1. Ask the user to test one real download from `/dz-tube` in a normal browser; the workflow verified search and version, not the full download path.
2. If download still fails, capture the browser's status/error and trace the exact backend route; do not bypass the anti-bot middleware.
3. Preserve newer branch work; any further production release requires explicit approval and should use the existing workflow.

## 2026-11-28 — متابعة إصلاح بطاقة الدوري الجزائري الفارغة (LFP)

- **الحالة عند نقطة التسليم:** لم يُنفّذ الإصلاح بعد، ولم يتغير أي ملف من ملفات التطبيق أو إعدادات Cloudflare لهذا الطلب. لا تدّعِ أن البطاقة أُصلحت أو أن تحديثاً نُشر.
- **النطاق الثابت:** المستودع `Nadirinfograph23/DZ-GPT`، الفرع `devin/1774405518-init-dz-gpt`، الموقع `https://dzagent.app/dz-agent`. المطلوب إصلاح بطاقة الدوري الجزائري فقط، دون تغيير تصميمها أو سلوك بقية البطاقات/الموقع.
- **التشخيص الأولي السابق:** `src/components/DZDashboard.tsx` يستدعي `fetchLfpFree()` داخل `loadDashboard()`، لكن هذه الدالة لا توفر رزنامة LFP حقيقية؛ كما أن `fetchStandingsFree()` قد يعيد `standings: []`. لذلك لا تفترض أن تغيير مصدر واحد يكفي قبل فحص البيانات الحية ومسار العرض.
- **Cloudflare:** Worker الإنتاج اسمه `dzagent`، والنطاق `dzagent.app` نشط. كود Worker يحتوي المسار `GET /api/dz-agent/lfp` ويستدعي `fetchAlgerianLeague({ bypassCache })`. وجود المسار لا يثبت أن مصدره يعيد مباريات حالياً؛ يجب فحص الاستجابة الفعلية ومصدر البيانات والتحقق من شكل JSON.
- **فرضية الربط المرشحة، وليست إصلاحاً مؤكداً:** إذا أثبت الاختبار أن `/api/dz-agent/lfp` يعيد مباريات صحيحة، افحص ربط `DZDashboard.tsx` به مع تطبيع بنية الاستجابة، والإبقاء على fallback الحالي. لا تغيّر Worker أو مصادر أخرى إلا إذا أثبتت الأدلة أن الخلل هناك.
- **خطة الاستمرار الإلزامية:**
  1. اقرأ هذا الملف أولاً، ثم تحقق من HEAD الفرع ونسخة الإنتاج عبر `/api/version` و`/version.json` قبل أي تعديل.
  2. افحص الاستجابة الحية لـ `/api/dz-agent/lfp`، بما فيها `matches` و`status` و`sourcesAttempted`، وافحص `?refresh=1` عند الحاجة. سجّل نتيجة HTTP وشكل البيانات ووقت الفحص.
  3. تتبّع دوال `fetchAlgerianLeague` ومصادرها والتحقق/التنقية داخل Worker، ثم تتبّع `visibleMatches` وبنية البيانات في `DZDashboard.tsx`. حدّد موضع الخلل بدليل قبل التعديل.
  4. نفّذ أصغر تغيير لازم في أقل عدد ممكن من الملفات. لا تغيّر تصميم البطاقة أو أي بطاقة/ميزة أخرى. أضف اختبار انحدار يغطي البيانات الفعلية/البنية الفارغة وحالة عدم وجود مباريات.
  5. شغّل الاختبارات و`npm run build`. لا تنشر إذا فشل أي اختبار أو البناء.
  6. قبل النشر المباشر، احصل على موافقة صريحة لهذا الإصلاح؛ النشر يتم عبر مسار GitHub Actions المعتمد `.github/workflows/deploy-cloudflare-worker.yml`، ولا تُجرِ تعديلات يدوية غير لازمة على Cloudflare.
  7. بعد الموافقة، راقب نجاح GitHub Actions، وطابق SHA المنشور في `/api/version` و`/version.json`، واختبر endpoint والبطاقة على `/dz-agent`. لا تدّعِ تحققاً بصرياً دون فحص متصفح فعلي.
  8. حدّث هذا الملف بنتيجة كل مرحلة: الملفات المتغيرة، commit SHA، الاختبارات، رقم Actions run، SHA الإنتاج، نتائج endpoint، وما بقي غير متحقق.
- **إعلان التحديث أعلى الموقع:** عند اكتمال الإصلاح ونشره فعلياً فقط، استخدم آلية الإعلان المبرمجة الموجودة مسبقاً والمبنية على بيانات `/version.json` لعرض وصف قصير خاص بهذا الإصلاح في الشريط العلوي. لا تُنشئ شريطاً جديداً ولا تغيّر الإعلانات الإدارية. لا تعرض إعلان نجاح قبل مطابقة نسخة الإنتاج للـSHA؛ وإذا كانت الآلية الحالية لا تعرض رسالة لكل إصدار تلقائياً، افحص تنفيذها واختبره قبل تعديلها بأضيق نطاق.
- **آخر ما تحقق في هذه الجلسة:** تمت قراءة `chatgpt.md` من الفرع أعلاه والتأكد من وجود قواعد التسليم والإعلان. لم يُنفّذ تعديل التطبيق أو اختبار حي لـ endpoint أو نشر. هذه الإضافة توثيقية فقط.


## 2026-11-28 — إصلاح ربط مباريات الدوري واستعادة إشعار التحديث التلقائي

- **التغييرات في هذا الإصدار:** ربط `DZDashboard.tsx` مباشرةً بـ `/api/dz-agent/lfp` بدلاً من الاعتماد على Google News وإرجاع `matches: []` دائماً. زر التحديث السريع يستعمل `?refresh=1` لتجاوز الكاش. تمت إضافة تطبيع آمن لحقول المباريات والمقالات، مع إبقاء RSS كاحتياطي للأخبار فقط.
- **إشعار تحديث النسخة:** استُعيد شريط `dz-update-banner` الأصلي في أعلى الصفحة، مع زر «تحديث الآن» وعد تنازلي 15 ثانية ثم تحديث تلقائي. إغلاق الشريط يوقف المؤقت ويحفظ تجاهل الإصدار الحالي؛ الضغط اليدوي يوقف العد التنازلي وينفذ التحديث فوراً.
- **الملفات المعدلة:** `src/components/DZDashboard.tsx`, `src/utils/versionChecker.ts`, `src/lib/lfp-dashboard.js`, `src/lib/lfp-dashboard.d.ts`, `tests/lfp-dashboard.test.js`, `package.json`, وملف التسليم.
- **اختبار الانحدار:** أضيف `tests/lfp-dashboard.test.js` إلى سلسلة `npm run build` للتحقق من المباريات القادمة والمنتهية، تنقية السجلات غير الصالحة، والمصفوفات الفارغة.
- **مهم:** هذا commit يطلق مسار GitHub Actions الحالي للنشر إلى Cloudflare Worker. لا تعتبر الإصلاح منشوراً حتى نجاح الـworkflow ومطابقة SHA في `/api/version` و`/version.json`، ثم فحص endpoint والبطاقة. لم يُجرَ تحقق بصري حتى الآن.


### نتيجة التنفيذ والتحقق — 2026-11-28

- **إصلاح التطبيق:** commit `6e9ba7a60e9bd6c3e059db7a235c631e88cc31f1`.
- **النطاق الفعلي للتغيير:** الملفات السبعة المسجلة أعلاه فقط؛ المقارنة مع نقطة التسليم السابقة أكدت عدم تغيير ملفات أخرى.
- **الاختبارات والبناء:** GitHub Actions run [46147644535](https://github.com/Nadirinfograph23/DZ-GPT/actions/runs/46147644535) انتهى `success`. خطوة Build application assets نجحت، وظهر في سجل CI `LFP dashboard payload tests passed (10 assertions)`.
- **النشر:** خطوة Deploy Worker نجحت، وتم رفع 59 ملفاً. Cloudflare API أكد نشر Worker `dzagent` في 2026-11-28T13:04:20Z، deployment `df514b45-fa78-40f1-839b-8618e3f70993`، version `b2cfdcac-6f75-43ca-b91f-fc379e0bdcc4`.
- **تطابق الإنتاج:** خطوتا `/api/version` و`/version.json` نجحتا في CI مع SHA `6e9ba7a60e9bd6c3e059db7a235c631e88cc31f1`. اختبار الإنتاج المضمن للبحث في YouTube نجح وأعاد 8 نتائج.
- **إشعار التحديث:** أعيد عداد 15 ثانية وزر التحديث في `src/utils/versionChecker.ts`، والبناء والنشر تضمنا الملف. لم يتوفر متصفح حقيقي في هذه الجلسة لإثبات ظهوره بصرياً أو الضغط عليه.
- **قيد التحقق المتبقي:** لا يمكن تنفيذ طلب HTTP مباشر من بيئة الأدوات إلى `dzagent.app` (مرفوض بسياسة الوصول)، لذلك لم تُفحص استجابة `/api/dz-agent/lfp?refresh=1` الحية ولا عدد المباريات المعادة بعد النشر. ربط الواجهة بالـ endpoint المنشور مؤكد من الكود والبناء، لكن لا تدّعِ أن قائمة المباريات الحية تأكدت بصرياً حتى يُفحص endpoint/المتصفح من جلسة متصفح فعلية.
- **حالة التسليم:** الإصلاح البرمجي منشور على Cloudflare، واختبارات CI وفحوص نسخة الإنتاج ناجحة. الفحص الحي لبيانات LFP والظهور المرئي لإشعار التحديث هما نقطتا QA المتبقيتان فقط.


## 2026-11-28 — تشخيص فراغ بطاقات LFP والعالمي والتقنية والصرف + تقييم مصادر البيانات العربية

- **المستودع/الفرع:** `Nadirinfograph23/DZ-GPT` / `devin/1774405518-init-dz-gpt`. افحص HEAD قبل المتابعة؛ هذا السجل بحث وتشخيص للمصادر فقط، وليس إصلاحاً منشوراً.
- **تشخيص مؤكد من كود الواجهة في `src/components/DZDashboard.tsx`:**
  1. `fetchStandingsFree()` ترجع صراحةً `standings: []` دائماً؛ لذلك جدول الترتيب سيبقى فارغاً كلما لم يُرجع `/api/dz-agent/standings` بيانات.
  2. `fetchGlobalLeaguesFree()` ترجع `null` دائماً؛ لذا لا يوجد fallback حقيقي لبطاقة الدوريات العالمية إذا كانت `/api/dz-agent/global-leagues` فارغة/فاشلة.
  3. بطاقة التقنية تعتمد على `TECH_NEWS_FEEDS` من Google News RSS عبر CORS proxies عامة من المتصفح؛ هذا اعتماد هش، وبعض استعلامات Google News الحالية تبدو غير دقيقة. الأفضل نقل جلب RSS إلى Worker وتجميعها من مزودين عرب مباشرين.
  4. بطاقة الصرف تحاول `/api/dz-dollar` ثم `@fawazahmed0/currency-api`؛ يجب اختبار الاستجابات الفعلية وحقول JSON. لا تخلط السعر المرجعي الرسمي بسعر السوق الموازي، ولا تعرض تاريخ تحديث API على أنه وقت رصد سوق السكوار.
  5. `fetchLfpFree()` يقرأ `/api/dz-agent/lfp`، لكن fallback عند الفشل يجلب أخباراً فقط ولا يعيد مباريات أو ترتيباً. `fetchStandingsFree` منفصلة ولا تستهلك بيانات LFP.
- **مصادر عربية/مناسبة مرشحة، ودرجة ملاءمتها:**
  - **أخبار العالم:** RSS صحيفة الإخبارية `https://www.alikhbariya.net/feeds/all.xml`، والعاجل `https://www.alikhbariya.net/feeds/breaking.xml`، أو قسم السياسة/العالم `https://www.alikhbariya.net/feeds/topics/politics.xml`. كما يوجد RSS العربية `https://www.alarabiya.net/feed/rss2/ar/arab-and-world.xml`، وRSS الجزيرة نت `https://www.aljazeera.net/aljazeerarss/a7c186be-1baa-4bd4-9d80-a84db769f779/73d0e1b4-532f-45ef-b135-bfdff8b8cab9`. استخدم عنوان الخبر والرابط والناشر والتاريخ فقط، مع إسناد واضح للمصدر.
  - **أخبار التقنية والذكاء الاصطناعي:** RSS الإخبارية للتقنية `https://www.alikhbariya.net/feeds/topics/technology.xml` والذكاء الاصطناعي `https://www.alikhbariya.net/feeds/topics/ai.xml`؛ RSS العربية للتقنية `https://www.alarabiya.net/feed/rss2/ar/technology.xml`. يمكن استخدام المصدر العربي للتقنية من الإخبارية عبر `/feeds/sources/4e240c64-9b3f-4b11-a725-4a1114b9fd2b.xml` (عالم التقنية) أو `/feeds/sources/fb98f343-1c7e-4082-aa66-df9ff9f99242.xml` (البوابة العربية للأخبار التقنية).
  - **بث أخبار مع API/MCP:** Ajel Wire `https://wire.ajel.sa/openapi.json` وMCP `https://wire.ajel.sa/mcp`؛ يتطلب مفتاح API، ويعلن 1,000 طلب/ساعة لكل مفتاح ويدعم العربية. RSS الرسمي `https://ajel.sa/rss.xml` متاح كخيار أبسط. صفحة سياسة التوزيع تشترط إسناد «صحيفة عاجل» ورابط المقال.
  - **الدوري الجزائري + الدوريات العالمية:** API-Football / API-Sports `https://www.api-football.com/` هو مرشح API المنظم الأفضل: endpoints للـleagues/standings/fixtures/livescore، وتغطية منشورة لـAlgeria Ligue 1 وLigue 2. الخطة المجانية المعلنة 100 طلب/يوم؛ يلزم مفتاح مخزن في Worker فقط، لا في المتصفح. يجب أولاً استدعاء `leagues?country=Algeria&season=<season>` وفحص `coverage.standings` و`coverage.fixtures` قبل اعتماد league ID/الموسم. توثيق المزود يذكر تحديث standings كل ساعة وfixtures كل 15 ثانية، مع اختلاف التغطية والتأخر حسب المسابقة. تعريب أسماء الفرق يتم عبر قاموس أسماء محلي موثوق.
  - **مراجع عربية للتحقق لا تعتبر API تلقائياً:** 365Scores صفحة الدوري الجزائري `https://www.365scores.com/ar/football/league/algerian-ligue-1-560` تعرض جدولاً عربياً ونتائج؛ ولحظات سبورت `https://sports.nl7za.com/league/186.html?tab=matches` تعرض مباريات ونتائج. لا يوجد في البحث الحالي توثيق API عام لهذين الموقعين؛ لا تعتمد scraping أو endpoints داخلية قبل التحقق من شروط الاستخدام والاستقرار.
  - **Whistle / صفارة** `https://saffara.app/en/about.html` يذكر صراحةً أنه يعرض ترتيب ونتائج الدوري الجزائري بالعربية، وأن البيانات الأساسية تأتي من API-Football وأسماء الأندية تُراجع يدوياً؛ لكنه ليس API عاماً موثقاً ولا مصدراً رسمياً.
  - **الصرف الرسمي:** بنك الجزائر `https://www.bank-of-algeria.dz/ar/سعر-الصرف-اليومي/` يعرض أسعار العملات الرسمية اليومية مقابل DZD. يمكن جلب الصفحة من Worker وتخزينها مؤقتاً بعد فحص HTML وتاريخ النشر؛ لم يُعثر في البحث على API JSON رسمي موثق من البنك.
  - **الصرف المرجعي العالمي:** Frankfurter `https://frankfurter.dev/ar/` يقدم REST API مجانياً بلا مفتاح وأسعاراً مرجعية من بنوك مركزية؛ تحقّق أولاً من وجود DZD ومصدره قبل استخدامه. لا يصلح بديلاً عن سعر السكوار أو سعر التداول اللحظي.
  - **السوق الموازي (السكوار):** `https://dzadmin.com/currency` و`https://www.exchangedz.com/rates` يعرضان أرقاماً للسوق الموازي مع بيانات يدوية/تقديرية بحسب المصدر؛ لا يوجد API عام موثق مثبت في هذا البحث. لا تستخدم القيم المشتقة كأنها عروض شراء/بيع مرصودة، ولا تسمها live ما لم يتوفر timestamp ورصد موثق. الأفضل عرض الرسمي من بنك الجزائر منفصلاً، وإظهار الموازي كـ«استرشادي» فقط إذا تحققنا من المصدر وتاريخ تحديثه.
- **ملاحظات التحقق من المصادر:** نتائج البحث أثبتت وجود صفحات/تغذيات RSS ومعلومات التغطية، لكنها لا تثبت أن كل endpoint متاح من بيئة Cloudflare أو أن CORS يسمح للمتصفح. بعض محاولات فتح RSS مباشرة في أداة البحث رجعت 403/تعذر جلب؛ هذا لا يثبت توقف RSS. اختبر كل مصدر من Worker/Cloudflare قبل اعتماده.
- **التصميم التقني الموصى به:** اجعل Worker هو جامع البيانات الوحيد: جلب RSS العربي من الخادم، توحيد العناصر (title/url/source/publishedAt/category)، إزالة التكرار، cache 5–10 دقائق للأخبار؛ API-Football بمفتاح server-side وcache 60 ثانية للمباريات الحية و60 دقيقة للترتيب؛ بنك الجزائر cache يومي؛ سعر السوق الموازي مستقل مع source timestamp وتصنيف «استرشادي». أضف timeout وfallback لكل مصدر، وحقول `status`, `source`, `fetchedAt`, `stale`, `error` في كل payload. الواجهة تعرض حالة عدم التوفر ومصدر/آخر تحديث بدلاً من بطاقة فارغة بلا تفسير.
- **خطة الاستمرار العملية للوكيل التالي:**
  1. افحص HEAD الحالي ونسخة الإنتاج، ثم اختبر مباشرةً `/api/dz-agent/lfp`, `/api/dz-agent/standings`, `/api/dz-agent/global-leagues`, `/api/dz-dollar` وسجل HTTP + شكل JSON + عدد العناصر + timestamps.
  2. اختبر RSS الإخبارية/العربية من Worker، وليس من متصفح العميل، وسجل HTTP/content-type وعدد العناصر.
  3. تحقق من API-Football عبر المفتاح الموجود في إعدادات المشروع إن كان متاحاً دون كشفه؛ استخرج Algeria league ID والموسم وcoverage. لا تطلب من المستخدم لصق الأسرار في المحادثة.
  4. افحص وجود DZD في Frankfurter وقارن تاريخ السعر بموقع بنك الجزائر؛ لا تخلط الرسمي بالموازي.
  5. نفّذ أصغر إصلاح server-side مع tests لكل adapter واختبار empty/error/stale، ثم `npm run build`.
  6. لا تنشر قبل موافقة صريحة. بعد النشر طابق SHA في `/api/version` و`/version.json` واختبر endpoints والبطاقات فعلياً.
- **حالة هذا السجل:** بحث المصادر وتشخيص الكود فقط؛ لم تتغير ملفات التطبيق، ولم تُختبر جميع RSS/API من بيئة Worker، ولم يحدث نشر جديد.


## 2026-11-28 — إصلاح بيانات بطاقات DZ Agent (فرع منفصل، دون نشر إنتاج)

- **المستودع:** `Nadirinfograph23/DZ-GPT`
- **فرع الإصلاح:** `fix/dashboard-data-cards-2026-11-28`
- **نقطة الانطلاق:** `700533504bdeca5fe99300463041006c83e2afe3`
- **آخر تحقق CI ناجح:** GitHub Actions run [46166574559](https://github.com/Nadirinfograph23/DZ-GPT/actions/runs/46166574559)، commit `b9c793dcd83e439776daa18e13f560c09f023ca6`. اختبارات الانحدار وTypeScript وVite build نجحت.
- **تأكيد النشر:** لم يتم الدمج إلى فرع النشر، ولم يحدث أي نشر Cloudflare/Production من هذا الفرع. ملف النشر الحالي يستمع إلى `devin/1774405518-init-dz-gpt` و`main` فقط؛ فرع الإصلاح مستقل.

### التغييرات المنفذة

1. **ترتيب الدوري الجزائري**
   - إضافة `lib/dz-dashboard-data.js` مع `parse365ScoresStandings` لقراءة جدول 365Scores والتحقق من صفوفه.
   - `server.js` يحاول 365Scores عبر Jina Reader بعد مصدر Kooora، ثم API-Football إذا توفر المفتاح؛ يكتشف Ligue 1 والموسم الحالي ويفحص `coverage.standings` قبل استدعاء standings. لا يفترض league ID ثابتاً.
   - يظل cache السابق متاحاً عند تعطل المصادر. لا يُعرض جدول مستنتج من مباريات جزئية بوصفه ترتيباً رسمياً.

2. **بطاقة التقنية**
   - إضافة `GET /api/dz-agent/tech-news` في `server.js`؛ تستخدم `TECH_FEEDS_DASHBOARD` العربية/التقنية الحالية، مع إزالة التكرار والتصنيف والترتيب وcache خمس دقائق وstale fallback.
   - الواجهة `DZDashboard.tsx` تجلب التقنية من الخادم بدلاً من Google News عبر CORS proxies في المتصفح.

3. **الدوريات العالمية**
   - عند خلو جدول اليوم، يبحث الخادم بالتوازي في الأيام الثلاثة التالية عن أقرب مباريات JDWEL، ويضيف `scheduleDate` و`matchDate`.
   - يحافظ محول JDWEL على المصدر الحقيقي حتى لا تُنسب نتائج fallback من Kooora إلى JDWEL. تظهر الواجهة تاريخ المباريات القادمة بوضوح.

4. **الصرف**
   - إزالة طلب EUR غير المستخدم الذي كان يسبق طلب DZD ويستطيع تعطيل fallback كله.
   - تفضيل `/api/currency/latest` في الواجهة ثم استخدام مزود DZD-base المجاني كاحتياط.
   - إضافة تجاوز cache لطلبات التحديث اليدوي في أسعار الصرف والدولار.
   - حذف الأسعار الثابتة الوهمية 248/268/312 من fallback. السعر المحسوب من المرجعي الرسمي موسوم بأنه تقدير (+22%)، ومرجع CoinGecko موسوم بأنه سعر مرجعي للعملات الرقمية لا عرض نقدي في السوق الموازية.

5. **إشعار الإصدار**
   - `versionChecker.ts` يفضّل SHA الكامل من `/version.json` عندما تتساوى أوقات الإصدار مع `/api/version` ذي SHA المختصر، كي يكتشف اختلاف bundle حتى عند غياب التخزين المحلي.
   - اختبار انحدار يثبت poll كل 20 ثانية، وعداً تنازلياً 15 ثانية، زر `تحديث الآن`، تنظيف cache وService Workers وإعادة تحميل بعنوان cache-busted.
   - أزرار retry اليدوية للترتيب والعملات تتجاوز cache.

### الاختبارات

- إضافة `tests/dashboard-data.test.js` لاختبار محلل 365Scores.
- إضافة `tests/dashboard-release-flow.test.js` للتحقق من ربط المصادر وتدفق التحديث.
- تضمين هذه الاختبارات واختبار `version-check-state` في `npm run build`.
- إضافة `.github/workflows/validate-dashboard-fix.yml` لتشغيل الاختبارات والبناء على فرع الإصلاح وطلبات الدمج إلى فرع التطوير، دون أي خطوة Deploy.
- CI run `46166574559` انتهى `success`: كل اختبارات المشروع، TypeScript، وVite build نجحت.

### ما لم يُثبت بعد / QA المتبقي

- لا يمكن اعتبار البيانات الحية على الإنتاج قد تأكدت؛ لم يتم نشر هذا الفرع، كما أن الوصول المباشر من أدوات هذه الجلسة إلى endpoints `dzagent.app` غير متاح.
- بعد موافقة مستقلة على النشر: افحص HTTP/JSON/count/timestamps لكل من `/api/dz-agent/standings`, `/api/dz-agent/global-leagues`, `/api/dz-agent/tech-news`, `/api/currency/latest`, `/api/dz-dollar`، ثم اختبر الواجهة في متصفح فعلي وإشعار النسخة الجديدة وزر التحديث.
- لا تدمج أو تنشر قبل موافقة المستخدم الصريحة. إذا تعذر أي مصدر خارجي، اعرض حالة unavailable/stale ومصدره بدلاً من اختلاق بيانات.


## 2026-11-28 — توسيع التعريب والتحقق بعد الإنتاج

- وسّع `lib/dz-dashboard-data.js` قاموس أسماء الأندية العربية للدوريات الأوروبية والسعودية، ووسّع أسماء مصادر الأخبار. أسماء الأندية/الدوريات/المصادر الإنجليزية غير المعروفة تُنقل صوتياً إلى العربية بدلاً من تركها باللاتينية.
- تم تغيير أسماء المصادر الظاهرة مثل Google News وAPI-Football و365Scores إلى صيغ عربية.
- وسّع `TECH_FEEDS_DASHBOARD` بمصادر عربية إضافية: الإخبارية للذكاء الاصطناعي، عالم التقنية، والبوابة العربية للأخبار التقنية.
- وسّع `NEWS_FEEDS_DASHBOARD` بمصادر الإخبارية والعربية وصحيفة عاجل.
- ترتيب الدوري يفضّل الآن صفحة 365Scores العربية قبل fallback قارئ كووورة، ثم API-Football بعد التحقق من التغطية.
- أزيل fallback غير صالح من `fetchLfpFree` كان يستدعي `fetchRssFeed` غير معرّفة؛ لا نخلط أخباراً رياضية عامة مع بيانات الدوري الجزائري.
- أضيف `lib/dz-dashboard-data.d.ts` لحل تعريفات TypeScript لوحدة أدوات التعريب.
- اختبارات `dashboard-data.test.js` أصبحت تتحقق من تعريب شبيبة القبائل ومولودية وهران ومانشستر سيتي والهلال والدوري الإنجليزي ومصدر أخبار غوغل.
- أضيفت خطوة Smoke Test في workflow النشر تسجل عدد العناصر ونسبة العناوين العربية لكل بطاقة (الأخبار، الرياضة، التقنية، الترتيب، الدوريات العالمية، العملات، الدولار). لا توقف النشر عند انقطاع مصدر مؤقت، لكنها تسجل تحذيراً واضحاً بدلاً من إخفاء البطاقة الفارغة.
- لا تزال حدود التحقق الحي كما هي: لا يمكن من بيئة المحادثة الاتصال مباشرة بـ `dzagent.app`; التحقق الفعلي بعد النشر سيكون عبر GitHub Actions ونسخة الإنتاج.


## 2026-11-28 — الإنتاج: إصلاح البطاقات وتعريب البيانات

### النشر الأول
- PR #63 دُمج إلى `devin/1774405518-init-dz-gpt` في commit `5e646ee1fac998296c019d8f152128866c511c66`.
- نجح Deploy workflow run `46176355097`; تحقق `/api/version` و`/version.json` من SHA نفسه.
- Smoke test بعد النشر:
  - الأخبار: 20 عنصراً، 20 عنواناً عربياً.
  - الأخبار الرياضية: 8 عناصر، 8 عناوين عربية.
  - التقنية: 20 عنصراً، 20 عنواناً عربياً.
  - ترتيب الدوري الجزائري: 16 فريقاً، 16 اسماً عربياً.
  - الدوريات العالمية: 0؛ مصدر البيانات السابق كان غير متاح. لذلك لم يعتبر الإصلاح مكتملاً.

### إصلاح الدوريات العالمية ثم النشر الثاني
- PR #64 أضاف ESPN public soccer scoreboard بلا مفتاح، مع المسابقات الست: الإنجليزي، الإسباني، الإيطالي، الألماني، الفرنسي، ودوري أبطال أوروبا.
- أضيف `parseEspnScoreboard` في `lib/dz-dashboard-data.js` مع تعريب أسماء الأندية والدوريات، الحالات والنتائج والأوقات. تمت إضافة اختبارات بيانات قادمة/حية/منتهية.
- أصبح ESPN المصدر الأول السريع، ثم JDWEL وAPI-Football وSofaScore وكووورة كبدائل، مع البحث في الأيام الثلاثة التالية عند خلو جدول اليوم.
- أصبح Smoke Test الإنتاج يفشل إذا ظلت بطاقة الدوريات العالمية بلا مباريات.
- PR #64 دُمج في commit `0ef3b9f769c5dc7c84095991e59ecf2881844a75`.
- Deploy workflow run `46177208652` انتهى `success`; تحقق `/api/version` و`/version.json` من SHA نفسه.
- Cloudflare Worker `dzagent`: deployment `5b1cee92-234a-4daa-bc56-3b480adee908`, version `285ce54d-2891-4ee6-9528-a36d2fa39a39`, version number 381, 100%.
- Smoke test الإنتاج النهائي:
  - الأخبار: 20، نسبة العناوين العربية 100%.
  - الرياضة: 8، نسبة العناوين العربية 100%.
  - التقنية: 20، نسبة العناوين العربية 100%.
  - ترتيب الدوري الجزائري: 16، نسبة أسماء الفرق العربية 100%.
  - الدوريات العالمية: 20 مباراة، المصدر إي إس بي إن.
  - العملات: 15 عملة.
  - أسعار الدولار/اليورو/الجنيه المرجعية: 3 أسعار.
  - النتيجة: `Dashboard smoke test passed with populated data.`
- رابط تشغيل النشر والتحقق: https://github.com/Nadirinfograph23/DZ-GPT/actions/runs/46177208652
- ملاحظة للمستخدم: إذا ظلت الصفحة مفتوحة على bundle قديم، استخدم زر إشعار «تحديث الآن» أو أعد تحميل الموقع. تم التحقق من إصدار API والملف الثابت، واختبارات بيانات endpoints بعد النشر، وليس من لقطة شاشة لمتصفح المستخدم.

---

## 2026-11-29 — DZ Tube: تحسين محاولات التحميل المجانية (غير منشور)

- **المستودع:** `Nadirinfograph23/DZ-GPT`.
- **فرع المهمة:** `codex/dztube-free-download-reliability`.
- **الفرع الأساسي:** `devin/1774405518-init-dz-gpt`.
- **HEAD الأساسي الذي بدأت منه المهمة:** `f18cce6ac1e6ed6ff1fced18008d59156b103a94`.
- **قرار المستخدم:** الأولوية لنجاح تنزيل الفيديو أو الصوت، حتى مع جودة منخفضة؛ لا يشترط أعلى جودة. الحل يجب أن يبقى مجانياً وعلى Cloudflare Free. لا تغيّر واجهة DZTube أو البحث أو سجل التحميلات أو المفضلة أو المشغل أو التشغيل في الخلفية.
- **حالة النشر:** لم يحدث دمج إلى فرع الإنتاج ولم يحدث نشر إلى `dzagent.app`. التغييرات موجودة على فرع المهمة فقط.

### التشخيص والقيود التقنية

- خدمة `services/download/mount.js` تشغّل `yt-dlp` عبر `node:child_process.spawn`؛ هذا الأسلوب لا يعمل داخل Cloudflare Workers Runtime. لا تحاول نقل تشغيل yt-dlp أو FFmpeg إلى Worker أو الادعاء بأن `nodejs_compat` يوفر نظام تشغيل Linux/child process فعلياً.
- الخدمة الحالية تعتمد كذلك على `ffmpeg` لبعض التحويلات والدمج. لذلك لا يمكن ضمان تجربة MeTube كاملة على Worker Free فقط.
- المسار الاحتياطي الموجود في واجهة DZTube يستعمل عدة Cobalt-compatible endpoints عامة. هذه خدمات خارجية مستقلة وليست جزءاً مضموناً من Cloudflare أو المشروع. وثائق Cobalt الرسمية تنبّه إلى أن واجهات الاستضافة العامة ليست للاستخدام من مشاريع أخرى دون إذن مالك المثيل، كما لا تعرض حالياً API مستضافاً عاماً مضموناً: https://github.com/imputnet/cobalt/blob/main/docs/api.md و https://github.com/imputnet/cobalt/blob/main/api/README.md.
- لذلك لا تعد المستخدم بضمان 100% أو باستمرار كل endpoint. الهدف هو زيادة فرص نجاح التنزيل عبر تعدد المحاولات والتحقق من الاستجابات، مع توضيح أن انقطاع جميع الخدمات الخارجية قد يوقف fallback.

### التغييرات على فرع المهمة

1. `src/pages/DZTube.tsx`
   - توحيد قائمة مزوّدي fallback عبر helper بدلاً من تكرارها في الصفحة.
   - تجربة مزوّدي fallback الخمسة بالتوازي، مع خفض الجودة تدريجياً لكل مزوّد: الجودة المطلوبة ثم الدرجات الأدنى حتى 144p.
   - طلب H.264/MP4 للفيديو لتفضيل توافق الهاتف، وطلب الصوت فقط عند اختيار الصوت.
   - استعمال `alwaysProxy` لزيادة فرصة تمرير الملف عبر tunnel بدلاً من رابط CDN خارجي مباشر.
   - قبول استجابات Cobalt الحديثة (`tunnel`/`redirect`) وبعض استجابات الإصدارات الأقدم (`stream`/`success`) مع رابط HTTPS.
   - تجربة تنزيل الملف من كل مرشح على حدة؛ إذا فشل النقل أو CORS أو كان الرد فارغاً/HTML/JSON، ينتقل إلى المرشح التالي.
   - مهلة تنزيل 180 ثانية، مع عدم تجاوز أخطاء المصادقة أو الحظر أو rate-limit (401/403/429).
   - تشغيل fallback أيضاً عند 404 لأن مسار الخادم القديم قد لا يكون موجوداً في Worker، إضافة إلى network failure و408/425 و5xx.
   - لم يتم تعديل تصميم الصفحة أو مكونات البحث والمفضلة والسجل والمشغل.

2. `src/lib/dz-tube-download-fallback.js` و `src/lib/dz-tube-download-fallback.d.ts`
   - سياسة موحدة لتحديد أخطاء الشبكة/الخادم/المسار المفقود التي تسمح بمحاولة fallback.
   - التحقق من استجابة Cobalt: status وHTTPS فقط.
   - قائمة جودة تنازلية لا تعود إلى جودة أعلى من الجودة المطلوبة.

3. `tests/dz-tube-download-fallback.test.js`
   - توسيع اختبارات حالات HTTP، والتحقق من استجابة Cobalt، وروابط HTTPS، وقائمة مزوّدي الخدمة، وتسلسل خفض الجودة.
   - العدد المتوقع: 30 assertion.

4. `scripts/check-dz-tube-providers.mjs`
   - فحص خفيف لمزودي الخدمة؛ يجرب عقد Cobalt v10 على `/` ثم عقد v7 على `/api/json` برابط غير مدعوم كي يتحقق من استجابة API المنظمة ولا يبدأ تنزيل ملف فيديو.
   - يفشل الفحص إذا لم يستجب أي مزوّد بالعقد المتوقع.

5. `.github/workflows/dz-tube-free-download-verification.yml`
   - Workflow منفصل لتشغيل اختبار DZTube والبناء على فرع المهمة وعند فتح PR إلى فرع العمل.
   - لا يحتوي على خطوة Deploy ولا يغيّر إعدادات Cloudflare.

6. `.github/workflows/dz-tube-provider-health.yml`
   - مراقبة أسبوعية لمزودي الخدمة (الاثنين 06:23 UTC) مع إمكانية التشغيل اليدوي.
   - لا تنشر الموقع ولا تعدّل قائمة المزوّدين تلقائياً؛ تنبّه إلى انقطاع جميع الواجهات المختبرة.
   - لا توجد قائمة رسمية موثوقة يمكن منها اكتشاف مزوّدين جدد وإضافتهم بأمان. لا تضف endpoints عشوائية أو تتجاوز مصادقة/حدود أي مالك خدمة.

### الاختبارات والتحقق

- أُضيفت اختبارات الانحدار إلى السكربت الموجود `npm run test:dz-tube-download-fallback)، كما أن `npm run build` يشغّل اختبار DZTube.
- **لم يتم تشغيل build محلياً من خلال أدوات GitHub في هذه الجلسة.** يجب انتظار Workflow التحقق المستقل بعد فتح PR؛ لا تسجل نجاح الاختبارات قبل ظهور نتيجة GitHub Actions.
- لم يتم اختبار تنزيل حقيقي من هاتف أو متصفح. نجاح اختبار API health لا يثبت أن تنزيل كل فيديو يعمل؛ يلزم اختبار فيديو عام مسموح به، ثم اختبار صوت، ثم اختبار فيديو يتطلب خفض الجودة.
- لا تعتبر ظهور رسالة «تم التحميل» وحدها دليلاً على سلامة الملف؛ تحقق من فتح MP4 وتشغيل الصوت فعلياً.
- لا يوجد commit إنتاجي أو Cloudflare deployment لهذا التغيير حتى الآن.

### الخطوة التالية للوكيل

1. افتح PR من `codex/dztube-free-download-reliability` إلى `devin/1774405518-init-dz-gpt`، ثم راقب Workflow `DZ Tube Free Download Verification`.
2. إذا فشل البناء أو الاختبارات، أصلح السبب على فرع المهمة وأعد التحقق.
3. بعد نجاح CI، اختبر تنزيل فيديو وصوت فعلياً من متصفح هاتف، مع تسجيل endpoint الذي نجح والصيغة الفعلية.
4. لا تدمج PR ولا تنشر إلى الإنتاج إلا بعد موافقة صريحة منفصلة من المستخدم.
5. عند المتابعة، لا تعِد بناء DZTube من الصفر؛ ابدأ من هذا السجل ومن HEAD الحالي للفرع.

### متابعة PR والتحقق — 2026-11-29

- **PR مفتوح:** https://github.com/Nadirinfograph23/DZ-GPT/pull/66 — من `codex/dztube-free-download-reliability` إلى `devin/1774405518-init-dz-gpt`.
- **آخر commit في فرع المهمة وقت التحديث:** `1bf8611c0c6b4e33dc120acdcc213ef77a89ac11` (تحديث توثيق CI). **Commit التطبيق الذي اختُبر:** `db4b4dafbf4e3dac21d79b165b61791ae5940391`.
- **CI:** Workflow `DZ Tube Free Download Verification` run `46243508862` اكتمل `success`: تثبيت الحزم، تطبيق ترقيعات البناء، اختبار DZTube، و`npm run build` كاملة نجحت. Workflow `Validate dashboard data fix` run `46243508873` اكتمل `success` أيضاً على نفس commit التطبيق `db4b4dafbf4e3dac21d79b165b61791ae5940391`. check منفصل باسم `Vercel` بقي `failure` ورابطه يشير إلى حظر نشر Vercel على مستوى الحساب؛ هذا ليس فشل npm build ولا يثبت فشل Cloudflare Worker.
- **لا يوجد نشر Cloudflare:** الـPR مفتوح وغير مدموج. لا تدمجه دون موافقة المستخدم.
- **توافق إضافي:** أضيفت محاولة لعقد Cobalt v7 عبر `/api/json` بعد عقد v10 `/`، وقبول حالات `stream` و`success` القديمة إلى جانب `tunnel` و`redirect` الحديثة.
- **عدد الاختبارات المتوقع:** 30 assertion في `npm run test:dz-tube-download-fallback`.


---

## 2026-11-29 — إصلاح تنزيل DZTube بعد فشل تجربة الإنتاج (PR #67)

- **الفرع:** `codex/dztube-download-proxy-fix`.
- **الفرع المستهدف:** `devin/1774405518-init-dz-gpt`.
- **PR:** https://github.com/Nadirinfograph23/DZ-GPT/pull/67
- **آخر commit موثق:** `9d9f994e0a22f1a52d7a23b48f54f9490bd43958`.

### التشخيص

- واجهة DZTube كانت تعتبر استجابة HTTP 200 نجاحاً حتى عندما يكون الجسم فارغاً أو صفحة HTML/JSON خطأ؛ بالتالي لا يبدأ fallback في هذه الحالة.
- طلبات Cobalt API وروابط الملفات كانت تُطلب مباشرة من المتصفح، ما يجعل نجاحها معتمداً على CORS لكل مزوّد.

### الإصلاح

1. إضافة Worker-native route لتمرير طلبات Cobalt API من نفس نطاق DZ Agent، مع السماح بخمسة مضيفين محددين ومساري API المعروفين فقط.
2. إضافة مسار بث للملفات عبر Worker، مع تمرير Range وContent-Type وContent-Disposition وContent-Range، ورفض الروابط خارج مضيفي Cobalt المسموحين ورفض التحويلات الخارجية. لا يتحول هذا إلى open proxy عام.
3. تعديل DZTube لاستخدام المسارين الداخليين بدلاً من الاتصالات المباشرة إلى Cobalt.
4. التحقق من حجم الملف وContent-Type وبدايته قبل حفظه. إذا أعاد المسار الأساسي HTTP 200 غير صالح، يبدأ fallback بدلاً من حفظ ملف خطأ.
5. تحديث تعريفات TypeScript واختبارات fallback إلى 38 assertion.
6. تحديث workflow التحقق ليشمل الفرع الجديد وملف Worker.

### التحقق والحالة

- PR #67: https://github.com/Nadirinfograph23/DZ-GPT/pull/67
- Workflow DZ Tube Free Download Verification run **46244830531**: `success`، بما فيه الاختبارات والبناء.
- Workflow Test and build (no production deployment) run **46244834126**: `success`.
- CI على commit `9d9f994e0a22f1a52d7a23b48f54f9490bd43958` اجتاز اختبار DZTube (38 assertions) وTypeScript وVite build.
- **الدمج والنشر:** تم دمج PR #67 بنجاح عبر squash في commit الإنتاج `e4df6cba44c782d0bf4892645e24e06c273541b0`. Cloudflare Worker `dzagent` نُشر بالإصدار رقم **396**، Version ID `3cfc8fe1-f47d-4789-a635-441786f35aed`، وDeployment ID `84c3357e-a561-4c6c-a194-4ec38a121ec9` بتاريخ `2026-11-29T10:42:07Z`، مع توجيه **100%** من الحركة إلى هذا الإصدار.
- **ما لم يُثبت بعد:** لم يُنفذ تنزيل فيديو/صوت حقيقي من هاتف المستخدم، كما تعذر فتح endpoint من أداة الفحص الخارجية. نجاح CI ونشر Worker لا يثبتان أن مزوداً خارجياً بعينه متاح وقت الاستخدام. الخطوة التالية: اختبار MP4 ثم الصوت على الموقع الحي من جهاز المستخدم.
- حافظ على واجهة DZTube والبحث والسجل والمفضلة والمشغل دون تعديل بصري أو وظيفي.


## 2026-11-29 — DZ Tube: إصلاح روابط CDN والتحويلات الآمنة

- **النطاق:** `Nadirinfograph23/DZ-GPT`، فرع العمل `fix/dztube-cobalt-cdn-redirects`، الأساس `devin/1774405518-init-dz-gpt`.
- **سبب الخلل المثبت من الكود:** fallback كان يقبل فقط روابط Cobalt، بينما API الرسمي يميز بين `tunnel` و`redirect` ويذكر أن رابط `redirect` قد يكون رابط الخدمة المباشر. كما أن Worker كان يستخدم `redirect: 'manual'` ثم يرفض كل استجابة 3xx، ويرفض أي host خارج قائمة Cobalt؛ بالتالي كان يحجب روابط YouTube CDN المباشرة حتى لو نجح استخراجها.
- **التعديل:** قبول HTTPS من مثيلات Cobalt المحددة و`*.googlevideo.com` فقط؛ متابعة التحويلات يدوياً مع التحقق من كل قفزة لمنع SSRF/open-proxy؛ الإبقاء على streaming وRange headers؛ وتعطيل Cobalt local-processing لأن الواجهة لا تنفذ remux محلياً.
- **الملفات:** `workers/entry.js`, `src/pages/DZTube.tsx`, `src/lib/dz-tube-download-fallback.js`, ملف الأنواع، واختبارات fallback.
- **الاختبارات:** أضيفت حالات سماح/رفض لروابط CDN، مع رفض credentials والمنافذ غير الافتراضية وHTTP والمضيفات المموهة. يجب تشغيل Workflow `DZ Tube Free Download Verification` ثم البناء الكامل قبل الدمج.
- **الحالة:** تم دمج PR #71 في الفرع التشغيلي بالـmerge commit `ae1d0bc335e33ed09e065e2e0575334400d444fd`. شغّلت محلياً 33 assertion لاختبارات fallback وفحصت صياغة proxy في Worker؛ لم أتمكن من تشغيل `npm run build` الكامل في بيئة العمل الحالية لغياب `node_modules`. بعد الدمج ظهر Cloudflare deployment جديد: deployment ID `9eb4fed2-237a-4987-9c28-0f86f346b7b4`، Worker version `405`، وتوجيه `100%`، بتاريخ `2026-11-29T13:05:49Z` (بعد merge commit بنحو 31 ثانية). هذا يثبت نشر نسخة Worker جديدة، لكنه لا يثبت وحده أن MP4 وMP3 يعملان end-to-end. فحص `/api/version` وتنزيل ملف حقيقي من بيئة المتصفح لم يتاحا بعد.
- **قيد الخدمة:** وثائق Cobalt الرسمية تقول إن المثيلات المستضافة قد تستخدم حماية bots وليست مخصصة للاستخدام في مشاريع أخرى دون إذن مالكها؛ لذا لا يمكن ضمان توفر المثيلات العامة. لا تدّعِ أن التحميل مضمون 100%.
- **الخطوة التالية:** تحقق من GitHub Actions للـPR، أصلح أي فشل، ثم بعد الدمج/النشر المصرح به اختبر تنزيل MP4 وMP3 فعلياً من `https://dzagent.app`، مع مطابقة `/api/version` للـSHA المنشور.


---

## 2026-11-29 — مرجع متابعة المشروع بعد التراجع التشخيصي + حالة DZTube (PR #76)

### قاعدة اختيار الفرع قبل أي عمل

- المستودع: `Nadirinfograph23/DZ-GPT` — الموقع: `https://dzagent.app`.
- الفرع المرجعي الحالي للمشروع: `devin/1774405518-init-dz-gpt`، وكان HEAD عند توثيق هذا السجل هو `c8b1676566730b0e3c7261f74f2a54c028821511`.
- لا تبدأ إصلاحات الموقع من `main` تلقائياً؛ افحص هذا الدليل والفرع المرجعي أولاً. لا تبدّل الفروع ولا تنقل تغييرات بينهما دون مقارنة واضحة للملفات والـcommits.
- لا تعتبر PR مفتوحاً أو فرع مهمة جزءاً من الموقع الحي. افصل دائماً بين: كود الفرع، حالة PR، ونسخة Cloudflare المنشورة.

### DZTube — أحدث قرار واجهة التحميل

- PR #76: https://github.com/Nadirinfograph23/DZ-GPT/pull/76
- عنوانه: `Simplify DZ Tube downloads to external video and audio providers`.
- فرع المهمة: `feat/dztube-external-video-audio-only`.
- الفرع الأساسي للـPR: `devin/1774405518-init-dz-gpt`.
- آخر HEAD للـPR وقت التوثيق: `5da080315d1064aa63314687c910dec25527b232`.
- الحالة وقت التوثيق: PR مفتوح، `merged=false`؛ لم يتم دمجه في الفرع الأساسي، ولا يوجد في هذا السجل ما يثبت نشره على Cloudflare أو ظهوره على الموقع الحي. قيمة `merge_commit_sha` التي قد تظهر في بيانات PR لا تعني أن PR مدمج ما دام `merged=false`.
- ملف الواجهة المتغير في PR: `src/pages/DZTube.tsx`؛ نسخة الملف في فرع PR كان blob SHA الخاص بها `2ee5690009c0406d9e7b55d4ceeef61b2766da2e`.
- سلوك التحميل المطلوب في PR #76:
  1. اختيار **فيديو** يفتح SSYouTube على `https://www.ssyoutube.com/watch?v=VIDEO_ID`.
  2. اختيار **صوت** يفتح AudioFetcher على `https://audiofetcher.com/watch?v=VIDEO_ID`.
  3. استخدام YouTube video ID بعد التحقق من أنه 11 حرفاً صالحاً، سواء كان رابط مشاهدة أو رابطاً مختصراً.
  4. إزالة التنزيل الداخلي وخيارات الجودة والتنزيل الجماعي من واجهة DZTube؛ التحويل والتنزيل يجريان لدى الموقع الخارجي.
  5. توجيه إجراء MP3 في المفضلة إلى AudioFetcher أيضاً.
  6. الحفاظ على البحث، التشغيل العادي والخلفي، قائمة التشغيل، المفضلة، وسجل التحميلات السابقة. لا تعِد تصميم DZTube ولا تحذف هذه الوظائف أثناء تطبيق هذا التغيير.
- AudioFetcher قد يفرض حدوداً على طول الفيديو والسعة المجانية اليومية؛ لا تعد المستخدم بتوفر الخدمة دائماً. استخدم الخدمات لتنزيل المحتوى الذي يملكه المستخدم أو لديه إذن بتنزيله.
- فرع الأساس `devin/1774405518-init-dz-gpt` يحتوي على مسار SS القديم، لكنه لا يحتوي على AudioFetcher في `src/pages/DZTube.tsx`. لذلك لا تخلط محتوى فرع الأساس مع التغيير المكتمل في فرع PR #76.

### تعليمات الوكيل التالي

- إذا طُلب استعادة نظام SS + AudioFetcher، ابدأ بمراجعة PR #76 وفرق ملف `src/pages/DZTube.tsx` مع HEAD الحالي للفرع المرجعي؛ لا تعِد كتابة الصفحة من الصفر.
- لا تدمج PR #76 ولا تنشره لمجرد وجوده؛ يلزم قرار صريح منفصل بالدمج/النشر، ثم تحقق من CI والبناء ومراجعة أثر التغيير على البحث والتشغيل الخلفي والمفضلة والسجل.
- لا تفترض أن rollback Cloudflare يعيد تلقائياً نسخة GitHub معينة. إصدارات Worker مستقلة عن رؤوس الفروع حتى تتم مطابقة محتوى الحزمة أو SHA البناء.
- عند أي تراجع أو نشر، سجل رقم Worker version وVersion ID وDeployment ID والوقت ونسبة التوجيه، واحتفظ بمعرّف النسخة السابقة للرجوع الآمن.
- لا تغيّر DNS أو الاستضافة أو إعدادات Vercel لمعالجة هذا الخلل؛ الموقع يعمل على Cloudflare Worker وفق سجل المشروع.

---


---

## 2026-11-29 — تسليم الحالة بعد استقرار الموقع: DZTube الخارجي + وكيل الصحة

### قرار التشغيل وحماية الموقع الحي

- أفاد المستخدم في 2026-11-29 أن الموقع عاد للعمل بصورة جيدة وأن الوظائف الأساسية مستقرة.
- لذلك هذا التحديث **توثيقي فقط**: لا تغيّر أي ملف تطبيق أو Worker، ولا تدمج PR، ولا تنشر، ولا تغيّر DNS أو Vercel أو إعدادات Cloudflare.
- الفرع المرجعي الوحيد لمتابعة المشروع هو `devin/1774405518-init-dz-gpt`. كان HEAD قبل هذا التحديث التوثيقي `302f3557a5445bed5fedc5e47f6957d3ad3f2648`.
- هذا السجل لا يثبت أن تغييرات PRs المفتوحة أصبحت جزءاً من الموقع الحي. افصل دائماً بين تقرير المستخدم عن استقرار الموقع، وكود الفرع، وPR، وإصدار Worker المنشور.

### DZTube — سياسة التحميل الخارجي فقط

- التغيير المقصود موثق في [PR #76](https://github.com/Nadirinfograph23/DZ-GPT/pull/76)، بعنوان `Simplify DZ Tube downloads to external video and audio providers`.
- فرع PR: `feat/dztube-external-video-audio-only`، والفرع الأساسي الصحيح: `devin/1774405518-init-dz-gpt`.
- HEAD المسجل للـPR: `5da080315d1064aa63314687c910dec25527b232`.
- حالة PR عند هذا التحديث: مفتوح وغير مدمج (`state=open`, `merged=false`). لذلك لا تكتب أن هذا الكود موجود في الفرع المرجعي أو منشور على الإنتاج قبل تحقق جديد.
- السلوك المطلوب عند اعتماد التغيير:
  1. **فيديو:** فتح SSYouTube عبر `https://www.ssyoutube.com/watch?v=VIDEO_ID`.
  2. **صوت:** فتح AudioFetcher عبر `https://audiofetcher.com/watch?v=VIDEO_ID`.
  3. استخراج YouTube video ID والتحقق من صلاحيته (11 محرفاً) من روابط المشاهدة والروابط المختصرة قبل بناء رابط المزود.
  4. عدم استخدام أي تنزيل داخلي أو Cobalt/Worker proxy من واجهة DZTube، وعدم إظهار خيارات الجودة أو التنزيل الجماعي.
  5. توجيه إجراء MP3 في المفضلة إلى AudioFetcher.
  6. الحفاظ على البحث والتشغيل العادي والخلفي وقائمة التشغيل والمفضلة والسجل؛ لا تمس هذه الوظائف عند تطبيق مسار التحميل.
- فحص PR #76 المعلن يثبت إزالة مسارات التنزيل الداخلي واختيار الجودة والتنزيل الجماعي من ملف `src/pages/DZTube.tsx` في فرع PR؛ لكنه لا يثبت نجاح مزودي SSYouTube وAudioFetcher على كل فيديو أو جهاز. مزودو الخدمة خارجيون وقد يفرضون قيوداً أو حدود استخدام.
- لا تعِد PP أو `youtubepp.com`؛ المسار المعتمد هنا هو SS للفيديو وAudioFetcher للصوت.
- لا تدمج PR #76 قبل فحص قابلية الدمج والـCI ومقارنة أثره على الوظائف المحفوظة. حالة GitHub الأخيرة أظهرت `mergeable=false`، لذا أعد فحصها قبل أي إجراء.

### وكيل الصحة — ما هو موجود وما لم يثبت بعد

- يوجد منطق وكيل الصحة في `lib/dz-health-agent.js` (blob SHA على الفرع المرجعي: `24de79eb6f354de85b50f280cdc41c9998833500`)، كما يوجد تعريف `health_agent` في `config/agents.json` (blob SHA: `0b4eaf8d6b41417b1d077aee2ce2b4abff30ab7b`).
- المنطق يتضمن تصنيف نية الاستفسار الصحي، واستخراج الأعراض، والتعامل مع أسئلة الأدوية والطوارئ، وصياغة الرد، وقاعدة معرفة صحية جزائرية. البحث عن الأطباء منفصل عنه ويجب ألا يختلط بمسار تحليل الأعراض.
- **الإصلاح المقترح في PR #77**: إضافة استيراد دوال وكيل الصحة الخمس إلى `server.js`:
  `detectHealthIntent`, `buildHealthSystemPrompt`, `parseHealthResponse`, `buildKBFallbackResponse`, `getRelatedDZKnowledge`.
- PR #77: [Fix DZ Health Agent endpoint missing imports](https://github.com/Nadirinfograph23/DZ-GPT/pull/77)، فرعه `fix/health-agent-missing-imports-2026-11-29`، HEAD `0d1069f5f28efd7973c694aab05ffaafb77a38b7`، وحالته مفتوح وغير مدمج.
- **تنبيه حاسم بشأن الفروع:** PR #77 يستهدف `main` وليس فرع العمل المرجعي. لا تدمج PR #77 ولا تنقل فرعه كاملاً إلى `devin/1774405518-init-dz-gpt`. المقارنة بين الفرعين تظهر تباعداً كبيراً؛ التغيير المعلن في PR #77 هو سطر import واحد في `server.js`، لكن ذلك لا يثبت وحده أن مسار الصحة كاملاً موجود في الفرع المرجعي.
- فحص الفرع المرجعي في هذا التحديث وجد ملف منطق الصحة وتعريف الوكيل، لكنه لم يجد استيرادات دوال الصحة أو مسار `POST /api/dz-agent/health` في `server.js` أو `api/index.js` أو `api/chat.js`. لذلك لا تصف وكيل الصحة بأنه مفعّل بالكامل على هذا الفرع أو الإنتاج اعتماداً على PR #77 وحده.
- الخطوة الصحيحة لاحقاً، إذا طلب المستخدم تفعيل وكيل الصحة، هي بناء إصلاح مستقل صغير **مبني على الفرع المرجعي الحالي**: تتبع مكان تسجيل مسارات API أولاً، ثم توصيل endpoint بالمنطق الموجود، وإضافة اختبارات مركزة لمسار الأعراض والطوارئ وأسئلة الأدوية، مع التأكد من عدم تغيير Doctor Search أو بقية الوكلاء. يجب أن يبقى العمل في PR منفصل وألا يُدفع إلى فرع يطلق نشر الإنتاج قبل موافقة المستخدم الصريحة.
- أي إجابة صحية يجب أن تكون معلومات عامة لا تشخيصاً مؤكداً أو وصفة شخصية، مع توجيه الحالات الطارئة إلى خدمات الطوارئ ومراجعة مختص عند الحاجة.

### إجراء الاستمرار الآمن

1. اقرأ هذا السجل ثم افحص HEAD الحالي للفرع المرجعي قبل أي تغيير.
2. لا تعمل على `main` تلقائياً، ولا تنقل فرع PR كاملًا بسبب اختلاف الأساس.
3. لا تلمس ملفات DZTube أو Health Agent أو Worker أثناء تحديث التوثيق.
4. لا تدمج PR #76 أو #77 ولا تطلق نشر Cloudflare دون موافقة صريحة منفصلة.
5. بعد أي تعديل مستقبلي: اختبر التغيير المحدد، ثم اختبارات البناء والانحدار، وافحص GitHub Actions؛ افصل بين نجاح الاختبارات ونجاح النشر والتحقق الفعلي على الموقع.
6. لا تعتبر تحديث `chatgpt.md` تغييراً في التطبيق أو دليلاً على أن الميزة أصبحت حية.


---

## 2026-11-29 — تفعيل مسار وكيل الصحة مباشرة على الفرع المرجعي

- بطلب وموافقة صريحة من المستخدم، تم تطبيق إصلاح Worker مباشرة على الفرع المرجعي السليم `devin/1774405518-init-dz-gpt`، وليس على `main` أو فرع PR منفصل.
- Commit التطبيق: `e44e07583212cac5bc298cd8d90ec104725d7ce3`.
- التغيير البرمجي محصور في `workers/entry.js`: إضافة معالج مباشر لـ `POST /api/dz-agent/health` مع `OPTIONS`، رفض الطرق الأخرى بـ405، التحقق من JSON والمدخلات، توصيل المنطق الموجود في `lib/dz-health-agent.js` إلى AI Router، والرجوع إلى قاعدة المعرفة المحلية عند تعذر مزود AI.
- الاستجابة تعيد `{ ok: true, healthData, model }` المتوافقة مع واجهة `src/pages/DZTools.tsx`. حالات الطوارئ تفرض `triage_level=HIGH` وتضيف إرشاداً للتوجه الفوري للاستعجالات/الاتصال بالحماية المدنية (14).
- لم يتم تعديل Doctor Search أو DZTube أو البطاقات أو CSS أو DNS أو Vercel أو إعدادات Cloudflare.
- هذا الدفع إلى الفرع المرجعي يشغّل مسار GitHub Actions المعتاد لنشر Cloudflare Worker تلقائياً. يجب التحقق من نتيجة الـworkflow ثم إجراء اختبار فعلي لـendpoint على `dzagent.app`. نجاح الدفع أو البناء وحده لا يثبت نجاح الاستجابة الصحية على الموقع الحي.


## 2026-11-29 — DZ Tube external-only downloads (current base)

- **Target:** `Nadirinfograph23/DZ-GPT`; working branch `fix/dztube-external-only-current-base`, based directly on `devin/1774405518-init-dz-gpt` at `e0772bdfd0e9e8b842c4565eb1b6cd264a4d6219`. The earlier PR #76 branch had diverged and was four commits behind the agreed base, so its patch was reapplied to a fresh branch rather than merging the stale branch or changing the production branch.
- **Requested behavior:** remove DZ Tube's internal download flow; video opens SSYouTube; audio opens AudioFetcher; keep search, in-app playback, background playback, queue and favorites.
- **Implementation:** `src/pages/DZTube.tsx` now builds provider URLs from validated 11-character YouTube IDs. Video uses `https://www.ssyoutube.com/watch?v=VIDEO_ID`; audio uses `https://audiofetcher.com/watch?v=VIDEO_ID`. The download choice dialog only presents these two external providers; the MP3 action in Favorites also opens AudioFetcher. No internal media-download endpoint is called from this page. Search/info endpoints remain for finding video metadata, not downloading media.
- **Source checks:** verified both provider URLs, retained the search endpoint and background-playback handler, and checked that no internal download endpoint strings remain in the page. External provider conversion must still be checked in a real browser.
- **Release status:** this is a feature branch only. No push was made to the agreed production branch and no Cloudflare deployment was triggered. Do not merge/release without the user's explicit approval; run `npm run build` and the DZ Tube regression test first.
- **Next step:** open/update a PR targeting `devin/1774405518-init-dz-gpt`, run the build and inspect the exact Actions result. After approval, merge and verify the deployment SHA plus DZ Tube behavior on the live site.



## 2026-11-29 — DZ Tube audio provider changed to SnapVid

- **User request:** replace AudioFetcher, which the user found to have restrictive free usage, while keeping the external-only download design.
- **Base:** `5cf8715c0b2cc53c668d805ab69f6d3716acb3c8` on `devin/1774405518-init-dz-gpt`; isolated branch `fix/dztube-snapvid-audio-20261129`.
- **Video provider unchanged:** SSYouTube at `https://www.ssyoutube.com/watch?v=VIDEO_ID`.
- **Audio provider:** SnapVid MP3 tool at `https://snapvid.live/youtube-to-mp3`. SnapVid's public page instructs users to paste a YouTube URL and then choose MP3. The DZTube click handler copies the source video URL to the clipboard (best effort) and opens the MP3 tool; the user may need to paste it manually if clipboard access is unavailable.
- **Favorites MP3 action** also opens SnapVid. Search, in-page playback, background playback, favorites, history and queue logic are otherwise unchanged.
- **Important verification limit:** SnapVid's own site advertises free/no-signup use and no daily cap, but no end-to-end MP3 conversion was independently completed during this code change. Do not promise unlimited availability or claim a real download was tested.
- **Release:** isolated change only until CI/build checks pass and the PR is reviewed. Do not modify DNS, Cloudflare bindings, Worker routes, or Vercel.



## 2026-11-29 — DZ Tube audio provider changed from SnapVid to YTMP3

- **User report:** SnapVid did not work; user requested another free and simple source.
- **Base:** `70b1dded6689981c6250b222aac705c58b90e977` on `devin/1774405518-init-dz-gpt`; isolated branch `fix/dztube-ytmp3-audio-20261129`.
- **Video provider unchanged:** SSYouTube at `https://www.ssyoutube.com/watch?v=VIDEO_ID`.
- **Audio provider:** YTMP3 at `https://ytmp3.nz/`. The public site advertises free browser-based conversions, no account, and no daily cap. These are provider claims and may change; no end-to-end conversion was independently verified during this code change.
- **Flow:** on audio action, DZTube best-effort copies the selected YouTube URL to clipboard and opens YTMP3; user may need to paste manually if clipboard access is unavailable.
- **Preserved:** YouTube search, in-page playback, background playback, favorites, history, and queue logic; only external audio destination and related labels/help text changed.
- **Release:** isolated change pending checks/merge/deploy. No DNS, Cloudflare Worker routing/bindings, or Vercel settings changed.


## 2026-11-29 — DZ Tube background audio resilience

- Base: devin/1774405518-init-dz-gpt at 3b819a5cf1c8d584ef26e74af0efba9173c5914f; isolated work branch fix/dztube-background-audio-resilience-20261129.
- Inspection: DZTube already uses a persistent HTMLAudioElement, HLS.js on browsers without native HLS, and Media Session metadata/actions for lock-screen controls. A hidden YouTube iframe is also retained as a playback/foreground fallback. Background audio support existed, but its state could become inconsistent when the OS suspended the iframe while the independent audio element kept playing.
- Fixes in this branch:
  1. Add a source-generation guard around asynchronous HLS.js loading/attachment. If a user changes tracks or stops playback while the HLS module is still loading, a stale request can no longer attach the previous track over the current one or restart after Stop.
  2. When the YouTube iframe reports PAUSED, derive the mini-player state from the independent audio element. This avoids falsely showing playback as stopped and avoids publishing a paused Media Session state while the audio element is still audible.
  3. Remove the Screen Wake Lock request and its UI badges. A screen wake lock deliberately prevents automatic screen dimming/locking; it is not a background-audio solution and conflicts with the expected ability to let the phone screen turn off.
  4. Add tests/background-audio-resilience.test.js to the production build checks.
- Unchanged: DZTube search, external-only downloads (SSYouTube video / YTMP3 audio), favorites, history, queue, player layout, and existing audio-stream/audio-proxy routes.
- Verification limits: Static regression assertions are added. The actual audio stream still depends on upstream YouTube extraction/stream endpoints and browser/OS background policies. Media Session controls are supported conditionally by the browser; this is not a guarantee against OS task killing, aggressive battery optimization, network loss, or upstream stream expiry. A real device test with screen locked is still required after deployment.
- Release status: feature branch only until PR/CI review. Do not claim the live site is fixed until the branch is merged, GitHub Actions succeeds, Cloudflare shows the new deployment at 100% traffic, and the user confirms a real locked-screen playback test.


## Background audio research — 2026-11-29 (Android)

- Removed the instructional modal shown after tapping the headphones/background-play button, and removed its immediate loading toast. The button still invokes the same synchronous player.play() path; error reporting for invalid track data remains.
- Research conclusion: the current DZ Agent deployment is a web app served by a Cloudflare Worker. A web page cannot start an Android foreground service or keep its JavaScript execution alive after Android/Chrome suspends or kills the page. Media Session API supplies lock-screen metadata and controls, but is not itself a background execution service.
- The strongest reliable Android architecture is a native Android playback service using AndroidX Media3 `MediaSessionService` + ExoPlayer, declared with `FOREGROUND_SERVICE` and `FOREGROUND_SERVICE_MEDIA_PLAYBACK` and `foregroundServiceType="mediaPlayback"`. Android's official guide explicitly recommends this for music that continues with the app in the background or screen locked: https://developer.android.com/media/media3/session/background-playback
- A possible bridge for the existing React UI is Capacitor plus a native Android media-session/background-audio plugin. Candidate project: https://github.com/jofr/capacitor-media-session . Its README explains that Android WebView does not provide the same Media Session support and that a foreground service is needed for reliable background operation: https://github.com/jofr/capacitor-media-session#readme . This needs a native Android project/build/signing/release; it does not magically upgrade the existing website in Chrome.
- Browser-only improvement remains possible if playback uses a stable direct audio URL on a single native `<audio>` element (rather than depending on JS-driven HLS segment fetching while hidden), with `navigator.mediaSession` metadata and action handlers. It is a best-effort web approach, not a guarantee against Android vendor battery management or browser process termination. Hls.js itself has an open feature discussion about switching video to audio-only in mobile background: https://github.com/video-dev/hls.js/issues/3480 .
- Do not add a service worker keep-alive loop, silent audio loop, Wake Lock, or periodic timer as a claimed fix: these do not provide a supported indefinite media foreground service and can worsen battery use.
- Next architecture step, if the user wants dependable lock-screen playback: build a small Capacitor Android shell with a native Media3 playback service and keep dzagent.app as the web frontend. Before that, determine how the current Worker stream endpoint can supply a stable audio URI consumable by ExoPlayer; do not assume its current HLS/proxy response is compatible. Keep current web player as fallback.


## 2026-11-29 — DZ Radio international catalog and fixed player (work in progress)

- Target branch: `feat/radio-global-catalog-player-20261129`, based on the agreed production branch `devin/1774405518-init-dz-gpt` after the DZ Tube background-audio merge.
- User request: add free French-language, English-language, and US radio stations with genre categories; keep Algerian stations as the default view; improve the radio player and its position.
- Implementation plan: keep Algeria as the initial country/language filter; load separate Radio Browser feeds for Algeria, France, English-language stations, and the United States through Cloudflare Worker proxy routes; retain the existing global popular feed and built-in fallback catalog. Radio Browser is a free public-domain community directory with a public API (https://www.radio-browser.info/ and https://docs.radio-browser.info/). Stations stream from their broadcasters; availability/geoblocking can change.
- UI plan: country/language tabs for all, Algeria, French-language, English-language, and USA; expand genre chips; place the now-playing player in a fixed, safe-area-aware dock at the bottom while keeping list scrolling clear of it.
- Scope: radio page, radio catalog proxy endpoints, filters/types, focused regression tests, build script, and this handoff file only. Do not alter DZTube, DZ Agent health, dashboards, DNS, Vercel, or Worker bindings.
- Release rule: feature branch only until tests/build and review pass. Do not merge or deploy without a separate explicit user approval.

- Follow-up: failed stations are removed from the current user's visible catalog only after all candidate stream URLs fail or time out (12 seconds per source); their UUIDs are persisted locally so they stay hidden on subsequent visits. Radio Browser catalog requests also use `hidebroken=true`. A stream may be temporarily offline; clearing the site's local data resets the hidden list. No arbitrary third-party stream URL is proxied through the Worker.


## 2026-11-29 — DZ Tube mobile width and Live TV

- **Base:** `devin/1774405518-init-dz-gpt` at `bc0928d15a3f207ee7fdc6f2d0854a861935a1b8` (after merged PR #84 and successful Cloudflare deployment workflow #46314177014).
- **Request:** fix horizontal overflow on phone and move the clipped floating navigation button inward; replace the left header back button with a pulsing Live button showing Arabic, French and English official news streams, including beIN SPORTS NEWS.
- **Changes:** constrain DZ Tube to viewport width, enforce local box sizing/min-width safeguards, adjust the global QuickNav safe-area inset, add a responsive Live TV modal with language tabs and official YouTube live channel embeds. beIN SPORTS NEWS is linked to the official beIN CONNECT service rather than embedding a third-party stream; beIN states it has free-to-air beIN SPORTS and beIN SPORTS NEWS, but online access can depend on account/region.
- **Files:** `src/pages/DZTube.tsx`, `src/styles/dz-tube.css`, `src/styles/quick-nav.css`, `src/lib/dz-tube-live.ts`, `tests/dz-tube-live.test.js`, `package.json`.
- **Important:** this is a proposed branch change only. Do not merge/deploy without explicit user approval. Verify build/CI, then check production only after a separately approved deployment. YouTube streams may be unavailable by region or when a broadcaster is not live; never claim all streams work until checked.

### Next verification
1. Run `npm run build` and confirm the exact branch workflow passes.
2. Review phone-width layout and Live modal in a real browser; test language tabs, Arabic Al Jazeera, France 24 Arabic/French/English, Al Jazeera English, and official beIN CONNECT handoff.
3. Ask for explicit approval before merging/publishing.


## 2026-11-29 — DZ Tube Arabic Direct button and refreshed live TV sources

- **Base:** production branch `devin/1774405518-init-dz-gpt` at `a07012f645ef9c4a16a2ff6e07eeb9f3cf928618`.
- **Request:** remove the download-history button and replace it with an Arabic `مباشر` button that opens the Live TV panel; repair Al Jazeera and beIN access; add official Makkah Quran and Madinah Sunnah streams and refresh links.
- **Implementation:** remove the history panel/state from DZTube; move the pulsing Live action to the header action slot and label it `مباشر`; retain Arabic/French/English language tabs; add official Al Jazeera Arabic and Al Jazeera Mubasher channels, Saudi Quran TV (Makkah), Saudi Sunnah TV (Madinah), France 24 Arabic/French/English, and Al Jazeera English. All YouTube-embedded channels include an official external fallback link. beIN SPORTS NEWS opens the official beIN CONNECT service because no public embeddable stream is offered.
- **Verified official sources:** Al Jazeera live page `https://www.aljazeera.net/live`; Saudi Quran TV channel ID `UCos52azQNBgW63_9uDJoPDA`; Saudi Sunnah TV channel ID `UCROKYPep-UuODNwyipe6JMw`; beIN's FAQ confirms SPORTS NEWS is an FTA channel and says it can be watched through beIN CONNECT.
- **Caveats:** YouTube live stream availability, embed permissions, and geoblocking may change. beIN CONNECT may require sign-in or region entitlement. Never claim every stream is playable in Algeria until tested on the user's device.
- **Scope:** DZTube component, live channel catalog, regression test, and this handoff only. No DNS, Worker binding, other product page, or unrelated dashboard changes.
- **Prior deployment note:** workflow #46316477713 deployed Worker version `34e94bed-8782-46a3-8a02-0fb9141c150f` and `/api/version` returned commit `a07012f645ef9c4a16a2ff6e07eeb9f3cf928618`; its final static `/version.json` check failed because the endpoint still returned old commit `d510e02d`. Treat Worker deploy and static fallback verification as separate checks and fix the stale static version verification before declaring future workflows fully green.


## 2026-11-29 — DZ Tube: user-supplied official YouTube live video IDs

- **Base:** `devin/1774405518-init-dz-gpt` at `975b291f41a9f9c562345397bec657c7e803222a`.
- **Request:** use the user-provided live YouTube watch URLs for Al Jazeera, beIN SPORTS, and beIN SPORTS NEWS.
- **Changes:** live channel model supports a direct `videoId` embed as well as the existing channel-ID live embed. Al Jazeera now embeds video `bNyUyrR0PHo`; beIN SPORTS embeds `ekMxMIexsJ8`; beIN SPORTS NEWS embeds `2lJZPT6OljI`. Added beIN SPORTS as a separate Arabic channel; retained all other existing channels and the official watch-page fallbacks.
- **Files:** `src/lib/dz-tube-live.ts`, `src/pages/DZTube.tsx`, `tests/dz-tube-live.test.js`.
- **Verification limit:** the supplied links resolve to videos published by the verified Al Jazeera Arabic and beIN SPORTS YouTube accounts. This confirms source ownership, not continuous live status, iframe embed permission, or availability in Algeria. A YouTube live video may become unavailable or end; its watch-page fallback remains available.
- **Release:** isolated branch `fix/dztube-user-live-video-ids-20261129`; PR/CI/deployment status must be checked before treating this as live. Do not merge or deploy without explicit approval.


## 2026-11-29 — DZ Tube: remove Al Jazeera Mubasher channel

- **User request:** remove `الجزيرة مباشر` completely and keep the working `الجزيرة` channel.
- **Change:** removed the `aljazeera-mubasher` entry from the Live TV catalog. Kept `aljazeera-ar` and its supplied video ID `bNyUyrR0PHo` unchanged; all other channels remain unchanged.
- **Regression coverage:** the live catalog test now asserts that neither the Mubasher ID nor its Arabic label appears, while continuing to assert the working Al Jazeera video ID.
- **Files:** `src/lib/dz-tube-live.ts`, `tests/dz-tube-live.test.js`, this handoff.
- **Release:** update is on the existing PR #88 branch `fix/dztube-aljazeera-mubasher-official-live-20261129`. It has not been merged or deployed.


## 2026-11-29 — DZ Tube: expand official Arabic/French/English live channels

- **User request:** add more live channels in Arabic, French, and English while preserving the working Al Jazeera entry and the prior removal of Al Jazeera Mubasher.
- **Added Arabic:** Sky News Arabia (official livestream page), BBC News Arabic (verified official YouTube channel), and DW Arabic (verified official YouTube channel).
- **Added French:** Euronews Français (official live page) and ARTE (official direct page).
- **Added English:** BBC News and DW News (verified official YouTube channels), plus Euronews English (official live page).
- **UI behavior:** channels with official YouTube channel IDs use the existing YouTube live embed; official website-only streams open via the existing external-source panel. The panel now shows each channel's description when no special note is provided.
- **Regression coverage:** added assertions for all eight new channel IDs and official source URLs; kept the Al Jazeera Arabic video ID assertion and the no-Mubasher assertion.
- **Files:** `src/lib/dz-tube-live.ts`, `src/pages/DZTube.tsx`, `tests/dz-tube-live.test.js`, this handoff.
- **Source checks:** official Sky News Arabia live page, BBC News Arabic verified YouTube channel (currently showing a live stream), DW Arabic verified YouTube channel (currently showing a live stream), BBC News verified YouTube channel (currently showing a live stream), DW News verified channel, Euronews English/French live pages, and ARTE direct page. Sources and playback availability may change; regional rights and YouTube embed permissions can affect playback in Algeria.
- **Release:** changes are on the existing PR #88 branch `fix/dztube-aljazeera-mubasher-official-live-20261129`, targeting `devin/1774405518-init-dz-gpt`. Not merged or deployed. Wait for CI and explicit user approval before release.


## 2026-11-29 — Quick navigation FAB: draggable position

- **User request:** make the floating quick-navigation menu button movable.
- **Implementation:** added pointer-based dragging (mouse and touch), viewport-bound clamping so the button stays on-screen, a small movement threshold to preserve normal taps, and localStorage persistence under `dz-qnav-fab-position`.
- **Files:** `src/components/QuickNav.tsx`, `src/styles/quick-nav.css`.
- **Release:** included in the existing PR #88 branch `fix/dztube-aljazeera-mubasher-official-live-20261129`; no merge or production deployment without explicit approval.


## DZ Tube — user-provided live video sources (2026-11-29)
- Replaced the Makkah Quran channel's channel-live embed with the user-provided YouTube video `cNu2GaK8eNU`.
- Replaced Sky News Arabia's external broadcaster page with the user-provided YouTube video `ppgTP8xQQsM`.
- Added the Arabic-language Al Arabiya channel using the user-provided YouTube video `n7eQejkXbnM`.
- Each entry uses `videoId` for the embedded player and the matching mobile YouTube watch URL as its external fallback.

## 2026-11-30 — DZ Agent response latency and loading UX

- **User request:** make DZ Agent feel faster and replace the answer-search/loading animation with a polished modern AI-chat style, without changing answers, programmed responses, routing, tools, or agent behavior.
- **Base:** `devin/1774405518-init-dz-gpt` at `ba80c6b40392fe07b4de8fb2b63253322e8186fb`. Work is isolated on `perf/dz-agent-response-ux-20261130`.
- **Critical-path improvement:** the optional `/api/dz-agent/thinking-trace` request previously ran in parallel with the main answer request but was awaited with `Promise.all`, delaying the fallback answer until the trace completed (up to the 10-second safety timeout). The main answer now proceeds as soon as its own request completes; thinking-trace metadata is attached asynchronously to the exact assistant message when ready. Streaming behavior remains unchanged.
- **Loading UI:** replaced the old rotating ring/dots with a compact dark glass status capsule, animated accent orb, contextual phase label, subtle activity dots, and a slim shimmer progress line. Added mobile sizing, accessible status semantics, and reduced-motion support. Existing `getLoadingPhases` labels and all specialized operation panels remain in use.
- **Strict scope:** no changes to Worker/API endpoints, prompts, response text, answer generation, programmed answer branches, data sources, retry policy, or tool routing.
- **Regression test:** `tests/dz-agent-response-ux.test.js`, included in `npm run build`.
- **Release:** isolated branch only until tests/build pass and the user explicitly approves merge/deployment. No Cloudflare or Vercel configuration changes.


## 2026-11-30 — DZ Agent dashboard league filters and Arabic news RSS resilience

- **User request:** repair the Global Leagues card filters (Premier League, La Liga, Champions League, Bundesliga, Serie A, and others) so selecting a competition changes the card contents; repair the empty news/newspapers card and make headlines load faster.
- **Base:** devin/1774405518-init-dz-gpt at 662e98dec8f8ad50f1b02d652ac3bf9c698e0c7f (after DZ Agent response UX PR #91). Work branch: fix/dz-agent-league-filters-news-rss-20261130.
- **Confirmed league-filter bug:** the competition chips in src/components/DZDashboard.tsx were wired to onSend("مباريات ... اليوم"); they did not filter the loaded league data. Added local selected-competition state, active-chip styling and actual filtering of the current match payload. Added an all-competitions chip and the French Ligue 1 chip. If the selected competition has no fixture in the current provider payload, the card explains that state and offers a one-tap return to all competitions. Existing match cards still open the same DZ Agent question when the user taps a match.
- **Confirmed news-card failure path:** Cloudflare Worker intercepts GET /api/dz-agent/news before Express and served a separate Worker-only implementation with just four RSS sources. It cached empty results for 15 minutes, did not bypass cache on ?refresh=1, had no last-good fallback, and its parser only understood RSS <item> records. The richer Express /api/dz-agent/news aggregator was therefore bypassed on production.
- **News repair:** replaced the narrow Worker feed list with Algerian and pan-Arab Arabic publishers (El Nahhar, El Bilad, Echorouk, El Khabar, APS, Algerie360, El Fadjr, El Massa, Alikhbariya, Al Arabiya, Al Jazeera, BBC Arabic, Sky News Arabia, Ajel and Google News Algeria topic feeds). Feed fetches run in parallel with a 4.5-second per-source timeout; failed publishers do not block successful ones. Added a tested parser module lib/worker-news-rss.js supporting RSS 2.0 and Atom, CDATA, namespaced dates, Atom link attributes, HTML/entity decoding, and safe HTTP(S) article URLs.
- **Speed and resilience:** successful snapshots are cached for 3 minutes; an existing good snapshot is returned immediately while stale-while-revalidate refresh runs in the background, and last-good data can be served stale for up to 6 hours. Empty refreshes never overwrite good cached data. ?refresh=1 bypasses the fresh-cache fast path. The dashboard's manual refresh now passes this flag and uses cache: no-store; news request timeout is reduced to 7 seconds.
- **Files:** src/components/DZDashboard.tsx, src/styles/dz-dashboard.css, workers/entry.js, lib/worker-news-rss.js, tests/dashboard-league-filters.test.js, tests/worker-news-rss.test.js, tests/worker-news-endpoint.test.js, package.json, and this handoff file.
- **Regression tests:** added parser fixtures for RSS/Atom, CDATA, namespaced dates, Atom link hrefs, unsafe URLs, plus static contract tests for cache policy, refresh behavior, feed registry, and interactive league filtering. The new tests are part of npm run build.
- **Scope exclusions:** no changes to agent prompts, answer generation, programmed replies, tool routing, LFP Algerian league data, currency, weather, or other dashboard cards. No DNS, Vercel, or Cloudflare binding changes.
- **Release rule:** this is a feature branch only. Wait for CI/build and Worker dry-run validation, then create/review a PR. Do not merge or deploy without the user's explicit approval. After an approved deployment, verify Cloudflare Worker deployment and production /api/version, /version.json, /api/dz-agent/news?limit=8, /api/dz-agent/global-leagues, and the visible card behavior. CI cannot guarantee every external RSS publisher remains reachable at runtime; the endpoint must continue to show partial results and stale last-good data rather than a blank card.


## 2026-11-30 — تخصيص بطاقة الأخبار للمصادر الجزائرية

- **النطاق:** الفرع المرجعي `devin/1774405518-init-dz-gpt`؛ HEAD قبل التغيير `dfb1c96c7f3255f5c02bfcafc6d623bb70222349`.
- **الطلب:** عرض الأخبار الجزائرية في بطاقة الأخبار من مؤسسات إعلامية جزائرية فقط، دون خلطها بمصادر عربية/عالمية أو نتائج بحث عامة عن الجزائر.
- **التغيير المقترح:** حصر قائمتي RSS في Worker (المسار الأساسي ومسار cold-start الاحتياطي) في نطاقات جزائرية محددة: APS، إذاعة الجزائر، الشروق، النهار، الخبر، البلاد، الفجر، المساء، والحياة. تستخدم Google News كناقل RSS فقط مع `site:` مقيد لكل ناشر، وليس كمصدر بحث عام.
- **الحفاظ على النطاق:** لا تغيير في مصادر بطاقات الرياضة أو التقنية، ولا تغيير في واجهة البطاقة أو آلية التخزين المؤقت/التحديث.
- **التحقق:** إضافة اختبارات تثبت وجود قائمة الناشرين الجزائرية وغياب مصادر الجزيرة/العربية/BBC/Sky News/عاجل من قائمة الأخبار الجزائرية.
- **حالة النشر:** التغيير على فرع إصلاح مستقل؛ Workflow الإنتاج يعمل فقط عند الدفع إلى الفرع المرجعي أو main، لذلك لا يتغير الموقع الحي من هذا الفرع. لم يتم الدمج أو النشر بعد.
- **الخطوة التالية:** تشغيل اختبارات الأخبار والبناء، مراجعة PR، ثم انتظار موافقة المستخدم الصريحة قبل الدمج والنشر.


## 2026-11-30 — إصلاح تعذر تحميل الأخبار (قنوات RSS مباشرة واحتياط)

- **المشكلة المرصودة:** بطاقة الأخبار الجزائرية تعتمد في جميع مصادرها على Google News RSS المقيد بـ site:، ما يجعلها بلا مصدر مباشر إذا تعذر الوصول إلى Google News من Cloudflare.
- **التعديل على فرع مستقل:** إضافة RSS مباشر موثق لوكالة الأنباء الجزائرية APS (https://www.aps.dz/?format=feed&type=rss) والنهار أونلاين (https://www.ennaharonline.com/feed/) مع الإبقاء على Google News كمسار احتياطي مقيد بنطاق كل ناشر جزائري.
- زيادة مهلة كل مصدر من 4.5 إلى 7.5 ثانية، مع استمرار الجلب المتوازي وعزل فشل كل مصدر عن البقية، والحفاظ على آخر لقطة ناجحة.
- لم تتغير واجهة البطاقة ولا بقية البطاقات أو مصادرها.
- يلزم تشغيل الاختبارات والبناء والتحقق من endpoint الإنتاج بعد موافقة الدمج والنشر.


## 2026-11-30 — توسيع مصادر الأخبار الجزائرية وإزالة التكرار

- **المشكلة:** استمرار ظهور «تعذر جلب عناوين الصحف» بعد نشر الإصلاح السابق؛ مسار البطاقة المباشر كان يعتمد فعلياً على مصدرين مباشرين فقط (APS والنهار)، بينما بقية الناشرين يمرون عبر Google RSS.
- **الإصلاح على فرع مستقل:** إضافة RSS مباشر لـ APS، إذاعة الجزائر، الشروق، النهار، الخبر، والبلاد؛ مع إبقاء Google RSS احتياطياً ومقيداً بنطاق الناشر لكل من المصادر التسعة، وليس مصدراً عاماً.
- **التعامل مع التكرار:** إضافة dedupe مركزي يعتمد الرابط بعد إزالة معاملات التتبع، ثم عنوان الخبر بعد توحيد Unicode والتشكيل والترقيم، مع كشف تشابه صارم للعناوين الطويلة بين مصادر الصحف وGoogle RSS. تعطى الأولوية لنسخة الناشر المباشر بسبب ترتيب المصادر.
- **تحسين سلامة التغذية:** رفض استجابة HTML/غير RSS حتى لو كانت HTTP 200، وتسجيل أسماء المصادر الناجحة والفاشلة دون تكرار.
- **التحقق المطلوب:** اختبارات parser وdedupe وendpoint/build، ثم مراجعة PR. لا دمج أو نشر قبل موافقة المستخدم الصريحة.


## 2026-11-30 — تبويبا مباريات الدوري وربط المصدر الرسمي LFP

- **النطاق:** بطاقة «الدوري» في لوحة DZ Agent فقط، المستودع `Nadirinfograph23/DZ-GPT`، الفرع المرجعي `devin/1774405518-init-dz-gpt`.
- **المصدر الأساسي:** فحص `server.js` أثبت أن `fetchLFPData()` يجلب المباريات أولاً من `https://lfp.dz/ar/calendar`، ثم يستخدم `jdwel.com` فقط كاحتياط عند عدم توفر مباريات من المصدر الرسمي. لم نبدّل أولوية المصدر.
- **المشكلة في التبويبات:** زرا «القادمة» و«النتائج» كانا يرسلان أسئلة إلى المحادثة بدلاً من تصفية قائمة المباريات؛ وكانت البطاقة تعرض النوعين معاً.
- **التغييرات:**
  - تحويل «القادمة» و«النتائج» إلى تبويبين محليين فعليين يفلتران نفس قائمة مباريات LFP.
  - الإبقاء على «الترتيب» كإجراء مستقل يفتح طلب الترتيب في المحادثة.
  - إضافة مظهر نشط واضح للتبويب المختار وحالة `aria-pressed`.
  - تحسين تصنيف المباراة كـ«نتيجة»: لا تُعد منتهية إلا عند توفر نتيجتي الفريقين؛ الحقول الفارغة أو الناقصة لا تُصنف خطأً كنتيجة.
  - إضافة اختبارات لتصفية التبويبين، والحالات الفارغة/الجزئية للنتائج، وأولوية مصدر LFP الرسمي على fallback.
- **الملفات:** `src/components/DZDashboard.tsx`, `src/lib/lfp-dashboard.js`, `src/lib/lfp-dashboard.d.ts`, `src/styles/dz-dashboard.css`, `server.js`, `tests/lfp-dashboard.test.js`.
- **التحقق:** لم تُشغّل اختبارات GitHub Actions بعد اكتمال التغييرات. لم يُجر اختبار حي لصفحة LFP أو فحص بصري للبطاقة بعد. لا تعتبر هذه التغييرات منشورة.
- **الفرع الحالي:** `fix/lfp-official-calendar-match-tabs-20261130`.
- **الخطوة التالية:** شغّل CI واختبارات البناء؛ إذا نجحت افتح PR إلى `devin/1774405518-init-dz-gpt). لا تدمج ولا تنشر دون موافقة صريحة من المستخدم.


## 2026-11-30 — إزالة بطاقة الدوري من لوحة DZ Agent
- أزيل تبويب/بطاقة «الدوري» من شريط بطاقات الصفحة الرئيسية في `src/components/DZDashboard.tsx`.
- أبقيت بطاقة «الترتيب» مستقلة كما هي، وكذلك بطاقات «عالمي» و«تقنية» وبقية اللوحة. لم تُحذف بيانات LFP أو واجهاتها الخلفية أو وظائف ترتيب الدوري.
- التغيير واجهي محدود، ولا يغيّر مصادر الأخبار أو نتائج المباريات أو منطق بقية البطاقات.


## 2026-12-01 — تثبيت إجابة هوية النموذج ومصادر DZ Agent
- إضافة كاشف مستقل لأسئلة النموذج اللغوي والمزوّدين ومصدر الإجابة بالعربية والدارجة والفرنسية والإنجليزية.
- عند هذه الأسئلة فقط، يقدّم DZ Agent إجابة هوية موحّدة تصف الأساس بأنه LLM وتوضح دور المزوّدين في البحث عبر الإنترنت وجلب البيانات، مع منع ذكر أسماء نماذج أو مزوّدين آخرين أو اختلاقها.
- عزل المسار عن تقرير القدرات العام؛ أسئلة «من أنت؟» والقدرات والخدمات والأسئلة العادية تواصل المسار السابق دون تغيير.
- إضافة اختبارات للكشف متعدد اللغات، وثبات النص المعتمد، وعدم تأثر الاستفسارات العامة، وإدراجها في فحص البناء.
- هذا التعديل يصف هوية المشروع كما طلبها مالكه؛ لا يعني بحد ذاته تدريب نموذج أساسي من الصفر أو تغيير مزوّدي التشغيل الفعليين.

## 2026-12-01 — DZ Agent: فهم الدارجة الجزائرية والتكيّف الحواري
- **الهدف:** تحسين فهم الدارجة الجزائرية المكتوبة بالعربية والفرانكو، مع تكييف النبرة حسب أسلوب المستخدم، وإضافة وعي بالتواريخ وطلبات المعلومات الحديثة.
- **التنفيذ المحدود:** توسيع قاموس أسئلة الدارجة وFranco-DZ (مثل wesh/wach، kifach، 3lach، win، chkoun، chhal، wa9tach)، وإضافة أمثلة على اختلاف اللهجات والمزج مع الفرنسية/الإنجليزية دون تحويل نص المستخدم أو فرض لهجة منطقة بعينها.
- **السلوك الحواري:** إضافة نبرات مرحة وجادة إلى جانب الإحباط/القلق/الفرح/التعب، مع استنتاج نبرة سابقة من آخر رسائل المستخدم عند غياب إشارة صريحة في الرسالة الحالية. المزاح يبقى خفيفاً ولا يُستخدم في الصحة أو الطوارئ أو المواضيع الحساسة، ولا يدّعي الوكيل امتلاك مشاعر بشرية.
- **التاريخ والأخبار:** إضافة مرجع زمني محلي لمنطقة Africa/Algiers فقط عند وجود تعبير زمني/تاريخي، مع تفسير اليوم/غدوة/البارح، والتنبيه إلى غموض صيغ التاريخ. إضافة تلميح لطلبات الأخبار والمعلومات المتغيرة زمنياً لاختبار البحث الحي المتاح، دون ادعاء البحث ودون تغيير اختيار الأدوات أو مزوديها.
- **حماية السلوك الحالي:** كتلة الفهم تُضاف فقط إلى مسار الذكاء الاصطناعي المعتاد. تبقى الإجابات المبرمجة/إجابات المالك مستثناة كما هي، ولا تتغير إجابات الهوية أو التوجيه أو واجهات الأدوات. لا تعديل على مصادر البيانات أو إعدادات النماذج أو مزودي التشغيل.
- **الملفات:** `lib/dz-understanding.js`, `lib/dz-unified-pipeline.js`, `tests/dz-agent-darija-adaptive.test.js`, `package.json`, وهذا الملف.
- **الاختبارات:** اختبار Franco-DZ، النبرات المرحة والجادة والقلقة، الاستمرار الحواري، التاريخ المحلي، طلبات الأخبار الحديثة، وحماية إجابات المالك والإجابات الثابتة. يضاف الاختبار إلى `npm run build`.
- **الفرع:** `fix/dz-agent-darija-adaptive-20261201` مبني على المرجع `devin/1774405518-init-dz-gpt` عند commit `176d740df0c6e0da77f0560abdf5575d1df07bb9`.
- **التحقق والإطلاق:** لم يُدمج ولم يُنشر. يجب تشغيل CI والبناء ومراجعة أن التغيير لا يؤثر في الإجابات المبرمجة. لا دمج أو نشر دون موافقة صريحة من المستخدم.


## 2026-12-01 — التحقق الحي من شاغلي المناصب الحالية

- **المشكلة:** صياغات مثل «الرئيس الحالي للولايات المتحدة الأمريكية» لم تكن تُصنّف دائماً كطلب بحث حي؛ كاشف البحث كان يعتمد غالباً على كلمات مثل «اليوم/الآن» أو current، ولا يغطي صيغ «الحالي» مع أسماء المناصب العربية. كما أن بعض صيغ «من هو...» كانت تُعامل كمعرفة ثابتة.
- **الإصلاح:** إضافة كاشف مستقل متعدد اللغات لأسئلة شاغلي المناصب الحالية (رئيس دولة/حكومة، رئيس وزراء، وزير، ملك، حاكم، عمدة، رئيس برلمان، وغيرها) مع تمييز الصياغات التاريخية/السابقة.
- **سلوك التحقق:** تفعيل البحث الحي حتى دون كلمة «اليوم»، ترتيب المصادر الحكومية/الرسمية قبل المصادر الصحفية، وإلزام مسار الإجابة بالتحقق من أن الشخص يتولى المنصب فعلياً الآن لا أنه شغله سابقاً أو فاز ولم يتسلم بعد. يتضمن السياق تاريخ إجراء التحقق، ويميّز تاريخ النشر عنه.
- **منع الإجابة القديمة:** إذا فشل البحث أو لم ينتج إجابة موثوقة، لا يسقط هذا النوع من الأسئلة إلى نموذج المعرفة أو الذاكرة الدلالية؛ يعيد رسالة واضحة بأنه لم يتمكن من التحقق بدلاً من التخمين.
- **حماية إجابات المطور:** لم يتم تعديل `lookupStaticFact` أو ملف `lib/static-facts.js`. يظل مسار الإجابات الثابتة قبل البحث الحي كما هو، ولا يتم تطبيق الحارس الجديد إلا بعد فحص الإجابات المبرمجة الموجودة.
- **النطاق:** `lib/worker-live-search.js`, `workers/entry.js`, اختبار `tests/worker-live-search.test.js`, وسكربت البناء.
- **الفرع:** `fix/current-officeholder-live-verification-20261201`، مبني على `devin/1774405518-init-dz-gpt`.
- **النشر:** لم يتم الدمج أو النشر؛ ينتظر نتائج CI ومراجعة المستخدم.


## 2026-12-01 — DZ Agent client-side Image Search & Visual Studio

- **Starting point:** branch `devin/1774405518-init-dz-gpt` after merged PR #106 (merge commit `401b3ae52fc795bcf28245e83f96aff0045b1409`). Work is isolated on `feat/client-image-search-studio-20261201`.
- **Existing implementation found:** `lib/image-search/index.js` already contains a server-oriented image search engine and `src/pages/DZMediaStudio.tsx` has a separate Pinterest-focused gallery. The new feature does not replace or edit either implementation.
- **Client-only search module:** added `lib/image-search/client.js`. It performs browser-side anonymous search against Wikimedia Commons and Openverse, applies safe HTTP(S) URL checks, deduplicates results, preserves source pages/licensing and dimensions, and returns the requested structured payload (`original_query`, `translated_query_en`, `detected_style`, `target_sources`, `results`). Query translation is deterministic and dictionary-based; unknown Arabic words are not silently guessed.
- **Source availability:** Pinterest, Unsplash, Pexels and Pixabay are offered as direct search links. No private API keys are embedded. The official Unsplash/Pexels/Pixabay APIs require credentials; anonymous direct browser scraping is intentionally not used. Pinterest's private search endpoint is not called from the browser because it is not a supported public CORS API.
- **Visual Studio UI:** added `src/components/ImageSearchStudio.tsx` and `src/styles/image-search-studio.css`: responsive masonry gallery, source badges, dimensions, license metadata, full-screen preview, zoom controls, previous/next navigation, original-source links, and Blob download with a safe direct-link fallback when CORS blocks fetching.
- **Static-answer protection:** the normal user message is still sent through the existing DZ Agent route first. The gallery is attached only after the existing response is recognizable as an image-search response (Markdown image result or explicit image-search result wording). It does not intercept messages, alter prompts, change worker routing, or replace any programmed/static response text. Developer and other fixed-answer paths remain untouched.
- **Files:** `lib/image-search/client.js`, `lib/image-search/client.d.ts`, `src/components/ImageSearchStudio.tsx`, `src/styles/image-search-studio.css`, `src/App.tsx`, `tests/client-image-search.test.js`, `package.json`, and this file.
- **Regression coverage:** explicit image-search intent vs generation/chat, Arabic/French query translation, style/color/resolution extraction, source preference, structured result fields, public endpoint URL isolation, and the chat integration contract. Added to `npm run build`.
- **Non-production CI:** added `.github/workflows/client-image-search-ci.yml`, scoped only to pushes on this feature branch. It runs the targeted test and complete application build, and has no deploy step or production secrets. The first full build caught an incorrect relative CSS import in the new component; corrected it to `../styles/image-search-studio.css`. The targeted regression suite and all pre-Vite regression scripts passed in that run; the full build is being rerun after the path correction.
- **Release status:** PR #107 is open against the agreed reference branch. The GitHub PR check currently reports only the Vercel account-level deployment block; the repository's Cloudflare workflow runs only on pushes to the reference branch or main, so it was intentionally not triggered from this feature branch to avoid production deployment. No PR merge, Cloudflare Worker deployment, Vercel deployment, or production changes. Targeted/full build execution remains to be verified by CI or a safe non-production runner. Do not merge or deploy without explicit approval.


## 2026-12-01 — توسيع التحقق من شاغلي المناصب الحالية (مصر والدول الأخرى)

- **تسليم سابق:** تم دمج PR #107 الخاص بمهارة البحث عن الصور إلى الفرع المرجعي عبر squash commit `87f5fc50897fa0135de7632eb328172d9cfe0c41`. بدأ النشر التلقائي نتيجة إعداد push workflow، واكتمل GitHub Actions run `46607175958` بنجاح؛ اجتازت خطوات نشر Cloudflare والتحقق من نسخة الإنتاج واختبارات smoke للبطاقات وYouTube.
- **سبب حالة مصر:** البحث كان يرسل صيغة المستخدم كما هي إلى محركات عامة، ولا يبني استعلامات خاصة بالدولة والمنصب، ولا يربط سؤال «المصري» بكيان الدولة مصر؛ كما كان معيار الدليل يعتمد على وجود نطاق رسمي/صحفي دون التحقق من تطابق اسم الشخص والمنصب.
- **إعادة استخدام الموجود:** إضافة دالتين مساعدتين فقط إلى `lib/wikidata.js` للبحث المتعدد عن الكيانات وجلب claims الخام، دون تغيير دوال Wikidata الموجودة. أُعيد استخدام Wikidata Action API المجاني، مع SearXNG الحالي وGoogle News RSS وWikipedia، وإضافة GDELT DOC API كطبقة أخبار حديثة مجانية دون مفتاح.
- **تحليل السؤال:** إضافة محلل للمنصب والدولة يدعم العربية والدارجة والفرنسية والإنجليزية، مع أسماء الدول وصفاتها الشائعة، مثل «المصري/المصرية» وEgyptian وÉgyptien. للدول غير الموجودة في قائمة الأسماء الأولية، يبحث في Wikidata عن كيان دولة بدلاً من التخمين أو طلب التوضيح مباشرة.
- **استخراج شاغل المنصب:** للرئاسة يستخدم Wikidata property `P35` (head of state)، ولرئيس الحكومة/الوزراء يستخدم `P6` (head of government). تُفحص qualifiers الخاصة ببداية/نهاية المنصب وتُفضّل statements المصنفة preferred. لا تُعامل ويكيبيديا أو Wikidata وحدهما كمصدر إثبات نهائي.
- **توسيع البحث:** بناء استعلامات أصلية ومترجمة للإنجليزية مع اسم المنصب والدولة واسم المرشح، وإضافة استعلام خاص بنطاق المؤسسة الرسمية المستخرج من Wikidata أو قائمة نطاقات رسمية معروفة، إلى جانب Google News وSearXNG وGDELT.
- **بوابة الإثبات:** يجب أن يطابق اسم المرشح والمنصب معاً في مصدر رسمي، أو في مصدرين إخباريين مستقلين حديثين (180 يوماً). عند عدم كفاية الأدلة لا يُسمح للنموذج باستخدام ذاكرته القديمة. يُمرّر إلى نموذج الإجابة Prompt مقيّد بمرشح Wikidata وبالمصادر غير الموثوقة كبيانات فقط؛ ويُرفض الرد إذا لم يذكر المرشح الصحيح أو عاد إلى التخمين، ثم يُستخدم رد احتياطي حتمي مبني على بيانات التحقق.
- **التعامل مع سؤال ناقص:** إذا سأل المستخدم عن «الرئيس الحالي» دون تحديد دولة، يطلب الوكيل تحديد الدولة بدلاً من بحث مبهم.
- **حماية إجابات المطور:** يبقى `lookupStaticFact(lastUser)` قبل أي بحث أو تصنيف حي. لا تعديل على `lib/static-facts.js` ولا على إجابات المطور المبرمجة أو المسارات المتخصصة الأخرى. التعديل محدود بمسار current-officeholder فقط.
- **الملفات المعدّلة:** `lib/wikidata.js`, `lib/worker-live-search.js`, `workers/entry.js`, `tests/worker-live-search.test.js`, `chatgpt.md`، وإضافة workflow CI مستقل لا ينشر إلى الإنتاج.
- **الاختبارات:** تغطية «الرئيس الحالي المصري»، صيغ عربية وفرنسية وإنجليزية، استخراج الدولة غير المدرجة، اختيار claim حالي بدلاً من claim منتهي، مطابقة الاسم والمنصب، الدليل الرسمي والصحفي الحديث، والتحقق من أن بوابة الإجابات الثابتة ما زالت سابقة لمسار البحث.
- **الفرع:** `fix/current-officeholder-evidence-coverage-20261201` مبني على الفرع المرجعي بعد دمج PR #107.
- **النشر:** هذا الإصلاح لم يُدمج ولم يُنشر. يجري التحقق منه عبر `.github/workflows/current-officeholder-verification-ci.yml` الذي يشغّل الاختبارات والبناء وCloudflare dry-run فقط، دون نشر إنتاجي.


## 2026-12-01 — إصلاح جلب الأدلة المباشرة وتشخيص التحقق من شاغلي المناصب

- **السبب الجذري المعالج:** كان مسار التحقق يعتمد على فهرسة Google News/SearXNG/GDELT لإظهار صفحات المؤسسة الرسمية؛ تعذر ظهور الصفحة في نتائج الفهرسة كان يؤدي إلى رفض الإجابة حتى عندما يكون الموقع الرسمي متاحاً.
- **جلب رسمي مباشر:** أضيف جلب HTTPS مباشر من النطاقات الرسمية المستخرجة من Wikidata أو قائمة نطاقات الدولة، مع قراءة الصفحة الرئيسية وملف sitemap وروابط الصفحات ذات الصلة بالاسم. لا يتبع المسار روابط خارج النطاق الرسمي، ويستمر في استخدام محركات البحث كمصادر تكميلية.
- **بديل Wikidata:** عند تعذر Action API أو عدم إرجاع الكيان، يجرب مسار Special:EntityData/QID.json قبل اعتبار الكيان غير متاح.
- **التشخيص:** إضافة سجلات مرحلية واضحة لفشل حل الدولة، أو جلب كيان شاغل المنصب، أو تعذر الموقع الرسمي، أو عدم كفاية الأدلة. لا تسجل محتوى محادثة المستخدم أو بيانات شخصية.
- **التحقق:** إضافة اختبار بمحاكاة موقع رسمي وصفحة خبر حديثة وملف sitemap، والتأكد من أن الصفحة الرسمية المباشرة تكفي عند تطابق الاسم والمنصب. تبقى اختبارات أولوية lookupStaticFact قبل البحث الحي كما هي.
- **حماية النطاق:** التغييرات محصورة في lib/worker-live-search.js وlib/wikidata.js واختباراتهما وهذا الملف. لا تغيير على إجابات المطور الثابتة أو DZTube أو البطاقات أو وكلاء الصحة/الرياضة أو مزودي الذكاء الاصطناعي.
- **الفرع:** fix/officeholder-live-source-fallback-20261201، مبني على الفرع المرجعي devin/1774405518-init-dz-gpt.
- **الحالة:** التعديل على فرع منفصل للمراجعة؛ لم يتم دمجه أو نشره إلى الإنتاج.


## 2026-12-01 — Current-officeholder RAG retrieval and confidence hardening (review branch)

- Scope: lib/worker-live-search.js, workers/entry.js, tests/worker-live-search.test.js on fix/current-officeholder-rag-confidence-20261201; based on production commit 01f1d169fc342d0d32e78dc93e1cdaa249b149a0.
- Diagnosis: ranked results were truncated to eight before evidence evaluation, so later independent sources could be discarded. SearXNG returned the first non-empty public instance rather than aggregating. Undated official pages could count as current proof.
- Changes: aggregate free SearXNG instances; search several query formulations and all known official hosts; evaluate the complete retrieval pool before bounding model context; require recent dates for official-page proof; retain the two-independent-publisher route; expose confidence and non-sensitive diagnostics; strengthen specialized System Prompt and delimit retrieved content as untrusted RAG data; add confidence wording to deterministic verified fallback.
- Safety: lookupStaticFact(lastUser) remains ahead of live research and is unchanged. No fixed developer answers, AI providers, DZTube, cards, health, sports, or UI routes are changed. No paid provider or runtime dependency is added.
- Free references: Wikidata entity/API and SPARQL docs; OWASP RAG Security; installed Cloudflare Workers best-practices and Vercel verification skills.
- Regression coverage: undated official-only evidence is insufficient; two independent recent publishers remain sufficient; evidence beyond the eight-result prompt context still counts; static-answer precedence remains tested.
- Status: isolated review branch only. No merge or production deployment without separate approval; CI and live end-to-end verification remain required.


## 2026-12-01 — توحيد تحميل إجابات DZ Agent بتصميم أحادي اللون

- **النطاق:** `src/components/DZChatBox.tsx` و`src/styles/dz-chatbox.css` فقط ضمن واجهة DZ Agent.
- **الطلب:** إزالة ازدواجية لوحات التحميل التي تظهر قبل الإجابة، خصوصاً SearchStepsPanel مع SmartLoadingPhases، والإبقاء على مؤشر واحد أنيق بالأبيض والأسود مع أيقونات صغيرة توحي بالبحث والتحليل والاستنتاج.
- **التغيير:** توحيد مسار التحميل العادي والبحث والاستعلام على SmartLoadingPhases واحد؛ إيقاف عرض SearchStepsPanel وAgentStepsPanel داخل فقاعة انتظار الإجابة، مع إبقاء منطق الطلبات والبحث الفعلي كما هو. مسار GitHub ReAct المتخصص بقي كما هو لأنه يعرض حالة تنفيذ أدوات GitHub وليس لوحة بحث عادية. أضيفت أيقونات صغيرة متغيرة داخل مؤشر التحميل، مع طبقة CSS أحادية اللون.
- **حدود التغيير:** لا تغيير في API أو البحث أو صياغة الإجابات أو البطاقات أو DZTube أو الوكلاء الآخرين. لم يُنشر هذا التغيير إلى الإنتاج.
- **التحقق المطلوب:** تشغيل `npm run build` واختبارات الواجهة، ثم مراجعة شكل التحميل على الهاتف وسطح المكتب قبل طلب موافقة النشر.

## 2026-12-01 — إصلاح قارئ RSS وإضافة اختبار إنتاج حقيقي لشاغل المنصب المصري

- **الفرع المرجعي:** `devin/1774405518-init-dz-gpt`؛ فرع الإصلاح مشتق منه مباشرة: `fix/officeholder-rss-parser-e2e-20261201`.
- **التحقيق:** تأكد أن PRs #108 و#109 و#110 و#111 مدمجة جميعها في الفرع المرجعي، وأن Workflow النشر يستهدف هذا الفرع تحديداً. المشكلة ليست فقدان الدمج أو العمل على `main`.
- **الخلل المؤكد:** `parseRss` في `lib/worker-live-search.js` كان يبني تعبيراً منتظماً ديناميكياً بتهريب زائد للشرطة العكسية. اختبار Node مباشر أثبت أنه لا يستخرج `<title>` أو `<link>` حتى من RSS صغير صالح؛ بالتالي Google News RSS كان يرجع صفراً من العناصر لمسار التحقق.
- **الإصلاح:** تصحيح استخراج عناصر RSS مع الحفاظ على الناشر ورابط الناشر وتاريخ النشر؛ وتصدير parser لاختباره مباشرة. إضافة اختبار لصيغة السؤال الحرفية `الرئيس المصري الحالي` إضافة إلى الصيغة السابقة.
- **التشخيص الآمن:** تمرير عدادات `diagnostics` غير الحساسة إلى رد عدم التحقق، مع رمز عام لحالة الاستثناء، لتحديد مرحلة الفشل في أي اختبار إنتاجي دون تسجيل نص المحادثة.
- **حماية النطاق:** لم يتم تخفيف معيار الإثبات، ولم يتغير `lookupStaticFact` أو أولوية إجابات المطور الثابتة. لا تغييرات على واجهة المستخدم أو البطاقات أو DZTube أو وكلاء الصحة والرياضة أو مزودي AI.
- **اختبار الإنتاج الجديد:** بعد النشر، يرسل GitHub Actions السؤال الحرفي إلى `/api/dz-agent-chat` ويتأكد أن الرد يسمي المرشح الصحيح ويعيد مراجع مصادر؛ وعند الفشل يطبع مرحلة التشخيص وأعداد المصادر دون نص المستخدم أو أسرار.
- **الحالة:** فرع مراجعة فقط؛ لم يُدمج ولم يُنشر. يلزم نجاح اختبارات CI وموافقة المستخدم قبل الدمج والنشر.


## 2026-12-01 — تسريع البحث الحي وتحسين أيقونات المصادر

- **الفرع:** `ui/faster-research-source-popover-20261201` مشتق من الفرع المرجعي `devin/1774405518-init-dz-gpt`.
- **السرعة:** خفض مهلة طلبات البحث الحي من 6500 إلى 5000 مللي ثانية، وتقليل عدد مثيلات SearXNG المتوازية الافتراضية من 4 إلى 3. تبقى Google News وWikipedia وبقية المصادر بالتوازي؛ لا حذف لمزود بحث أو تغيير لمنطق الإجابات الثابتة.
- **المصادر المرئية:** أيقونات favicon فقط أسفل الإجابة. الضغط على الأيقونة يفتح بطاقة صغيرة باسم المصدر ونطاقه، مع رابط مستقل لفتح المصدر وزر إغلاق؛ لا يفتح الموقع مباشرة بمجرد الضغط على الأيقونة.
- **الحماية:** لم تتغير الأولوية بين الإجابات المبرمجة والبحث الحي، ولم تُمس البطاقات أو DZTube أو وكلاء الصحة والرياضة أو مزودو AI.
- **الاختبارات:** إضافة assertions لشكل تفاعل أيقونات المصادر ولمهلة البحث وعدد مثيلات SearXNG. يلزم اجتياز CI وفحص الإنتاج قبل الدمج والنشر.
- **تنبيه متزامن:** PR #113 الخاص بمسار Bing News ما زال مفتوحاً في GitHub؛ هذه التغييرات مستقلة ولا تدمجه أو تنشره تلقائياً.


## 2026-12-01 — إصلاح قراءة إجابات DZ Agent وتلطيف مؤشر التحميل

- **الفرع:** `fix/dz-agent-arabic-tts-loader-gray-20261201`، مبني على commit الدمج `76ecf344e55a95524c3fbc1d3d3d5243a116bf62` من الفرع المرجعي المتفق عليه.
- **تشخيص الصوت:** زر مكبر الصوت كان يستدعي `/api/tts/edge`، لكن مدخل Vercel `api/index.js` لم يكن يحتوي مساراً لهذا العنوان؛ لذلك كان الطلب يفشل بصمت ويعود الزر إلى حالته العادية دون تشغيل صوت.
- **الإصلاح:** إضافة مسار POST فعلي باستخدام الاعتمادية الموجودة مسبقاً `msedge-tts` دون إضافة خدمة مدفوعة أو مفتاح API. الصوت العربي الافتراضي أصبح `ar-DZ-IsmaelNeural`، مع دعم `ar-DZ-AminaNeural`، وأصوات فرنسية وإنجليزية مناسبة. أضيفت حدود لطول النص وقائمة سماح للأصوات، وإخراج MP3.
- **الواجهة:** تنظيف Markdown والروابط قبل القراءة، إيقاف الصوت عند الضغط مجدداً، وإضافة `speechSynthesis` كخطة بديلة من أصوات الجهاز عند تعذر الخدمة الشبكية.
- **بحث اللهجة الجزائرية:** النموذج المفتوح `algerian-nlp/EL-HARRACHI-Lite` مرشح متخصص للدارجة الجزائرية بثلاث شخصيات صوتية؛ لكنه يحتاج تشغيل نموذج PyTorch/ملفات أوزان تقارب 0.3GB، لذلك لم يُحمّل داخل Cloudflare Worker أو يضاف كمصدر غير مضمون. ترخيص الأوزان Apache-2.0، مع التنبيه إلى أن بيانات التدريب الأصلية لها شروط منفصلة.
- **مؤشر التحميل:** استبدال اللمسات البيضاء/الخضراء الساطعة بتدرجات رمادية خفيفة متناسقة مع ثيم المحادثة الداكن، دون تعديل مراحل التحميل أو منطق الإجابة.
- **الحماية والاختبارات:** لا تغيير على البحث أو الإجابات الثابتة أو DZTube أو البطاقات أو وكلاء الصحة/الرياضة. إضافة assertions لمسار TTS والأصوات والبديل المحلي واللون الرمادي.
- **الحالة:** فرع مراجعة فقط؛ لم يتم إنشاء PR أو دمج أو نشر هذه التغييرات. يجب اجتياز CI ثم فحص الصوت فعلياً على الهاتف. كما أن نشر واجهة Vercel كان يعيد حالة account blocked وقت إعداد هذا الإصلاح.


## YouTube video analysis / discussion reliability — 2026-12-01

- **Reference branch:** `devin/1774405518-init-dz-gpt`; work branch: `fix/youtube-first-video-analysis-discussion-20261201`, created from merged audio/loading commit `01a343426e4f1c2e1fd15468fef21c5976e14a57`.
- **Root cause of ordinal suggestion failure:** the generated suggestion text was `شرح لي الفيديو الأول`, while `public/dz-youtube-ordinal-fix.js` only intercepted `اشرح لي الفيديو`; `حلّل الفيديو الثاني` was also not covered. The bridge now routes the supported Arabic analysis verbs and ordinal positions (1–8) through the actual result card and its native `تحليل و مناقشة الفيديو` action, preserving selected-video state.
- **Transcript retrieval:** native YouTube caption tracks remain first choice. Added a free Invidious captions fallback using the documented `/api/v1/captions/:id` endpoint, parallelized across a small set of existing public instances with timeouts and Arabic → English → French preference. WebVTT is normalized with timestamps.
- **Grounded context:** retained transcript window increased from 3,500 to 12,000 characters; analysis/discussion prompts can now use up to 10,000 transcript characters. If no transcript is available, the model is explicitly forbidden from pretending it watched the video or inventing scenes/quotes; the user is told the analysis is limited to metadata.
- **Open-source research (reference only; no unreviewed dependency copied into runtime):**
  - `khou/watch-video` (MIT): yt-dlp + native captions / whisper.cpp fallback + FFmpeg frame extraction; practical agent-skill pattern, but designed for local machine execution.
  - `dewdad/media-ingest` (fork of claude-video): YouTube and other URLs, frame extraction, transcript acquisition and timestamped evidence; useful workflow reference, not a drop-in serverless package.
  - `shepnerd/vidify` (Apache-2.0): ASR-first video understanding, searchable Q&A, OCR/frame descriptions and reports; requires a separate service-oriented backend.
  - `dazzie/momentsearch` (Apache-2.0): transcript + CLIP frame fusion and grounded visual RAG; requires embeddings/vector database and a vision model.
  - Invidious API documentation confirms the captions endpoint and VTT response; used as a best-effort fallback only because public instances can be rate-limited or unavailable.
- **Architecture limitation:** this patch improves transcript-grounded analysis and selected-video routing; it does not yet provide full visual scene understanding. True visual analysis needs a controlled frame-extraction service (yt-dlp/FFmpeg) and a vision-capable model. Do not claim the current text-only AI router has watched or visually inspected every frame.
- **Regression tests:** ordinal wording variants, Invidious VTT fallback for discussion, and explicit no-caption honesty are added to `tests/youtube-insight.test.js`, now included in `npm run build`.
- **Scope safeguards:** no changes to DZTube search/download behavior, general AI providers, static-answer precedence, dashboards, health/sports agents, or existing video search providers. This work is PR review only until user approval.


## 2026-12-01 — Tunisia officeholder verification + Algerian TTS integration preparation

- Working branch: `fix/officeholder-tunisia-algerian-tts-20261201`, created from reference-branch HEAD `cdbe2dcab5c332f60273c4be8a05a41e00089c8c`.
- Tunisia diagnosis: `COUNTRY_ALIASES` recognized Tunisia (`Q948`) but omitted the Presidency domain and direct bulletin/profile paths; the official-domain classifier also did not recognize `carthage.tn`. This could discard fresh Carthage Presidency evidence and trigger the generic unverified response.
- Proposed fix: add `carthage.tn`, fetch the official Arabic profile and bulletin paths directly, preserve those paths through Wikidata resolution, and require dated official evidence matching both candidate and role. No country-specific hardcoded answer is added. Static-answer lookup remains first in `workers/entry.js`.
- Regression coverage: parse `الرئيس التونسي الحالي` as Tunisia/P35 and verify a mocked dated November 2026 Carthage bulletin; existing static-answer priority assertions remain.
- Algerian TTS status before this branch: PR #115 merged Microsoft Edge TTS (`ar-DZ-IsmaelNeural`) and browser fallback only. `EL-HARRACHI-Lite/rawi` was documented as a future self-hosted candidate, not a running production service.
- Proposed integration: add a self-hostable FastAPI/Docker inference service using the upstream model-card path and fixed `rawi` voice. Cloudflare Worker and Vercel API prefer it only when `ALGERIAN_TTS_URL` and optional token are configured; Vercel retains Edge fallback. The Worker returns controlled 503/502 responses when the optional service is unavailable so the browser speech fallback can run.
- Upstream facts: 82M parameters, 24 kHz WAV, `rawi` recommended speed 0.88x, weights/card Apache-2.0, no Hugging Face Inference Provider deployment, and no formal MOS/ASR intelligibility benchmark. https://huggingface.co/algerian-nlp/EL-HARRACHI-Lite
- Deployment limitation: this branch prepares service and proxy wiring only. It does not provision hosting, create a public URL, configure Cloudflare/Vercel secrets, or prove actual audio output. Do not call the Algerian voice live until `/health` and a sample WAV are verified on the hosted service.
- Scope safeguards: no change to fixed/static answer lookup order, existing AI providers, DZTube, dashboard cards, health/sports agents, or video analysis.
- Status: review branch only; no PR merge or production deployment authorized.


## 2026-12-01 — Follow-up: official-source-first officeholder recovery

- Branch: `fix/officeholder-tunisia-algerian-tts-20261201`; base remains `devin/1774405518-init-dz-gpt`.
- Root-cause refinement: Tunisia alias/domain/profile support and a mocked direct-fetch test already existed in the base commit. Re-adding `carthage.tn` would not fix the production failure. The weakness was that direct institutional retrieval and official-site search were gated by a successful Wikidata officeholder candidate.
- Implemented in `lib/worker-live-search.js`:
  - Always attempt direct first-party profile/bulletin retrieval from the country's configured official host and paths, even when Wikidata cannot resolve P35/P6.
  - Run official-domain search queries independently of the candidate name, in addition to SearXNG, Google News RSS, Wikipedia and GDELT paths already present.
  - Recover a candidate from a dated official page or an official publisher result when the page explicitly states the role and name; still require matching role, country, official host/publisher and a publication date within the evidence window.
  - Treat Wikidata as a structured starting point, not a hard prerequisite. Do not let a search-engine outage alone force the generic refusal.
  - Keep the existing evidence policy: dated official evidence or two recent independent trusted news publishers; no stale-memory fallback.
- Regression tests in `tests/worker-live-search.test.js` now cover recovery of the Tunisia president's name from a dated official Carthage bulletin / official publisher result when Wikidata is absent. Existing test continues to assert static-answer lookup precedes live research.
- Tunisia live reference checked on 2026-12-01: the official Presidency website's Arabic home and bulletins identify Kaïs Saïed as President; its bulletin list includes a dated 23 November 2026 item naming him. The UN protocol list independently lists him as Tunisia's head of state. Sources: https://www.carthage.tn/ar and https://www.carthage.tn/ar/بلاغات ; https://www.un.org/dgacm/sites/www.un.org.dgacm/files/Documents_Protocol/hspmfmlist.pdf
- TTS status clarification:
  - The repository already contains `services/algerian-tts/app.py`, Dockerfile, requirements, Worker route and Vercel proxy for `EL-HARRACHI-Lite/rawi`; this is prepared code, not proof of a hosted service.
  - Cloudflare Worker `/api/tts/edge` requires `ALGERIAN_TTS_URL` (and optional matching token). If missing or unavailable, it returns a controlled error and the client uses device `speechSynthesis`. The separate Vercel route's Microsoft Edge fallback does not prove production behavior because the Worker owns the live domain route.
  - Added Hugging Face Docker Space deployment and smoke-test instructions to `services/algerian-tts/README.md`.
  - No Hugging Face Space was created, no public inference URL was provisioned, and no Cloudflare production secret/variable was changed. Therefore `rawi` is not confirmed active on dzagent.app. Activation requires hosting the service, verifying `/health` reports `loaded: true`, synthesizing a real WAV, setting Worker variables/secrets, and deploying the Worker.
- No changes to DZTube, dashboards, medical/sports agents, YouTube analysis, AI provider selection, or programmed static answers.
- Status: implementation branch only; PR/CI review pending; no merge or production deployment authorized.

- Additional resilience added after the first CI pass: a keyless Bing News RSS fallback now runs alongside Google News RSS for officeholder, candidate, and official-domain queries. Its parser unwraps Bing click-through URLs, preserves publisher URLs and publication dates, and feeds the same strict evidence evaluator. Bing's `format=rss` endpoint is an undocumented/best-effort feed, so it is supplemental and never treated as the sole basis when publisher provenance/date cannot be established.


## 2026-12-01 — Browser-local Arabic male voice (Piper Kareem)

- Branch: `feature/browser-kareem-arabic-tts-20261201`; base: `devin/1774405518-init-dz-gpt`; base application commit: `b9bcbada48eee6e02de3d1207f6ae41122c91227`.
- User-approved direction: replace the need for a separately hosted Algerian TTS service with a male Arabic neural voice loaded directly by the user's browser.
- Implementation:
  - Added `src/lib/dz-browser-tts.ts`, which lazy-loads `@realtimex/piper-tts-web@1.1.1` and creates a Piper `TtsSession` for `ar_JO-kareem-medium`.
  - Piper model/runtime assets are fetched from their public repositories/CDN on first Arabic playback and model data is cached in browser OPFS by the library. Inference runs client-side; no `ALGERIAN_TTS_URL`, HF Space, Docker service, Cloudflare Container, or new Worker secret is required for the primary Arabic voice.
  - `DZChatBox` now tries local Kareem first for Arabic; on failure it retains the existing Edge endpoint and then the device `speechSynthesis` fallback. French and English continue using the existing Edge route.
  - Arabic preprocessing only removes tatweel and invisible direction marks; it does not rewrite user text or alter meaning.
- Voice/model caveat: Kareem is a male Jordanian Arabic voice, not Algerian Darija. The Piper voice collection repository and the web runtime package identify MIT licensing; however, model-specific dataset provenance/voice-data rights should be checked in the upstream model card before commercial use. The runtime downloads a medium model on first use; expect a substantial first download (roughly 60+ MB) and browser/device performance depends on the phone. Do not describe it as a native Algerian accent or claim a listening-quality test until tested on the target phone.
- No changes to static answers, AI routing, DZTube, dashboard cards, medical/sports agents, or YouTube features. Existing server-side EL-HARRACHI service files/routes are left intact but are no longer the primary Arabic playback path.
- Verification status: source-level regression assertions updated; no local npm build, browser playback, mobile audio quality, or production deployment has yet been verified. This feature branch does not trigger the production Worker deploy workflow. Open a PR for CI/review; merge/deploy requires a separate explicit approval.


## 2026-12-01 — Nabra browser-local Arabic TTS and real source icon previews

- Branch: `feature/nabra-browser-tts-source-icons-20261201`; base: `devin/1774405518-init-dz-gpt`.
- Replaces the disliked Piper Kareem voice as the primary Arabic answer TTS with Nabra-7M-Distill via the `nabra-tts` browser package.
- Runtime and model load lazily from public CDN/Hugging Face assets; FP16 model is about 16 MB, plus ONNX Runtime Web assets. The browser caches assets; inference uses WebGPU when available and WASM otherwise. Arabic synthesis does not call the project's Edge TTS endpoint; if local Nabra fails, browser speechSynthesis is used. French/English continue using the existing Edge path.
- Nabra provides one female Modern Standard Arabic voice; it is not a dialect voice. Correct pronunciation benefits from diacritics. No real-device quality test has yet been completed.
- Source icons now come only from actual `newsItems` URLs or explicit Markdown/source-footer links. Removed heuristic provider icons inferred merely from words such as weather, currency, sport, or Wikipedia.
- Source icon row is explicitly left-aligned and LTR at the bottom of the answer. Tapping an icon opens its source preview, including an available news snippet/title and a separate open-source link.
- No changes to fixed answers, AI routing, search providers, DZTube, dashboard cards, health/sports agents, or Cloudflare Worker.
- Verification status: regression tests updated; build/CI and browser playback still need verification. No production deployment is claimed.


## 2026-12-01 — Public officeholder verification and icon-only citations

- Reference branch: `devin/1774405518-init-dz-gpt`; work branch: `fix/officeholder-evidence-source-icons-20261201`.
- Tunisia current-president retrieval now fetches the Arabic Presidency homepage `https://www.carthage.tn/ar` in addition to the official profile and bulletin paths. This supplements Wikidata with the institution's latest dated presidential activity; the same strict official-source/date/role evidence checks remain in force.
- Added regression coverage for the Arabic Presidency homepage and dated November 2026 evidence. Static/developer-programmed answers remain ahead of live research in `workers/entry.js`.
- Reference links are no longer appended as Markdown lines to verified officeholder answers. The live-research system instructions now direct the model to keep references out of answer text and return them through the structured `sources` field.
- The chat client now maps structured `data.sources` to its existing source-icon row when `newsItems` are not supplied, so retrieved citations remain inspectable from the icons without showing raw reference URLs in the answer.
- No changes to DZTube, AI provider selection, fixed-answer priority, dashboards, or health/sports agents.
- Production status: source changes only until CI, merge, and Cloudflare deployment are verified.


## 2026-12-01 — Officeholder retrieval and evidence corroboration hardening

- Work branch: `fix/officeholder-evidence-retrieval-20261201`, based on `devin/1774405518-init-dz-gpt`.
- Root cause in the current-officeholder pipeline: a source icon only proves a URL was retrieved. Verification separately requires the result text to match the candidate and role, a parseable recent publication date for official evidence, or two recent trusted independent publishers. A current official profile page with no timestamp was discarded even when a live active Wikidata claim existed; candidate-name retrieval was also too narrow and mostly used one preferred label.
- Changes: broaden exact-name search using Arabic, English, French labels and Wikidata aliases; add targeted Google News searches in Arabic and English and expand SearXNG/Bing identity queries; retain the existing date/role/name safeguards; allow an undated live official profile to corroborate an active Wikidata claim only when at least one recent independent trusted publisher confirms the same name and role.
- Regression tests: exact Arabic/English identity queries, undated official profile + recent independent report, and existing controls rejecting undated official-only evidence and duplicate single-publisher articles.
- Static programmed-answer priority and DZTube/UI/provider paths are untouched. CI/build and production deployment remain pending.


## 2026-12-01 — Free Wikimedia lookup skill and citation UI ordering

- Added `skills/wiki-lookup/SKILL.md`, adapting the MIT-licensed zedxter/utility-belt wiki-lookup skill for Cloudflare Workers. The upstream Python CLI is not run in Workers; the runtime uses the official Wikidata/MediaWiki APIs directly through native fetch, with a descriptive User-Agent and no API key/hosting.
- Wikipedia lookup now fetches current article leads and revision timestamps in Arabic, English and French; search snippets alone are not treated as evidence. A recent matching Wikipedia article may corroborate an active Wikidata P35/P6 statement, but Wikipedia alone cannot establish a current officeholder and is not counted as independent news.
- Source references are ranked: official institution, Wikidata, Wikipedia, trusted press, then other references. Live-research answer text strips visible Markdown citation URLs and standalone source lines while structured references remain available to the icon row.
- Static programmed answers remain first. DZTube, AI providers, and unrelated agents are untouched. CI and deployment pending.


## 2026-12-01 — Local male Arabic TTS research and skill

- Researched browser-local Arabic male TTS options. Selected oddadmix/tiny-voca-arabic-v2.1 as the best current fit for no API/no inference hosting: Apache-2.0, ~21 MB ONNX, 24 kHz, 4.53M parameters, with male assistant voice am6 (voice index 1), male story sm3 (5), male news nm2 (3), and male promo pm2 (7).
- Added skills/arabic-local-male-tts/SKILL.md with model selection, licensing, browser-only architecture, punctuation/pause shaping, caching, fallback, and test requirements.
- Important integration blocker: this ONNX model is not plug-compatible with Nabra. Its Arabic frontend (CATT diacritization, phonemization, number expansion) must be ported accurately and checked against the upstream config and Python golden outputs. The n4ze3m/tiny-voca JS port is English-only; do not reuse it for Arabic or fake the phoneme IDs.
- Nabra remains the current production code path on the base branch and has one female MSA voice; no audio engine switch was made in this skill-only change. No Worker, Vercel, Cloudflare binding, or API was added. No claim is made that the speaker-button bug is fixed or that male speech has been tested on a phone.
- Next implementation gate: port and validate the exact Arabic frontend, then integrate ONNX Runtime Web with WebGPU/WASM fallback and pause-aware chunk playback. Keep all inference local to the browser.


## 2026-12-01 — DZ Agent mobile TTS playback reliability and male Arabic model selection

- Work branch: `fix/dz-agent-tts-playback-and-male-voice-20261201`, based on the current production reference branch plus the Arabic local male TTS skill.
- Playback root cause addressed: the client awaited local model download/synthesis and only then called `HTMLAudioElement.play()`. On mobile browsers, the original speaker-button user activation can expire during that wait, causing playback to be rejected even when a valid audio blob was generated.
- The speaker handler now creates and resumes `AudioContext` synchronously inside the click handler, then decodes the generated blob and starts an `AudioBufferSourceNode`. Stop/restart closes the prior context and stops the prior source. Device speech fallback is retained when local synthesis/playback fails.
- Speech cleanup preserves sentence punctuation and paragraph breaks rather than collapsing all whitespace, so the synthesizer can use natural phrase boundaries. Device fallback prefers Arabic voices with male-like names when exposed by the OS, but browser voice metadata is inconsistent and cannot guarantee a male voice.
- Male model research: `oddadmix/tiny-voca-arabic-v2.1`, voice `am6` (index 1), Apache-2.0, 21 MB ONNX, 24 kHz, is the preferred future neural male assistant voice. The model's CATT diacritization + Arabic phonemizer frontend is Python-based and not yet ported/validated in browser JS. Do NOT replace Nabra with a guessed phoneme map or the English tiny-voca JS frontend. Nabra remains current neural Arabic fallback until an exact browser frontend with golden token parity is integrated.
- Added regression assertions for synchronous AudioContext unlock, blob decode/playback, stop/start references, male device-voice preference, and punctuation preservation.
- No Cloudflare Worker, API, TTS secret, inference hosting, DZTube, source icons, static answers, or other agent behavior changed. All Arabic inference remains browser-local.
- Status at handoff: code PR pending CI; no merge, production deployment, or Android device listening test claimed. Next gate: CI/build, then integrate the exact upstream Arabic frontend and ONNX model before switching neural production voice to `am6`.


## 2026-12-01 — Browser-local Arabic male Piper voice (Miro V2)

- Branch: `fix/dz-agent-local-arabic-male-piper-tts-20261201`; base: `devin/1774405518-init-dz-gpt`.
- Replaces the female Nabra Arabic synthesis path with Piper VITS Miro V2 (int8), a male Arabic voice classified as high quality; model file is about 18.6 MB at 22.05 kHz.
- Browser-only inference: ONNX Runtime Web/WASM and Piper's espeak-ng phonemizer run on the user's device. Arabic text/audio are not sent to an inference API or Cloudflare Worker. Model/runtime assets are fetched from their public repositories and the model is cached in Cache Storage.
- Preserves Arabic punctuation and paragraph boundaries; inserts silence pauses after commas, semicolons/colons, sentences, and paragraphs. Existing AudioContext tap-unlock and stop/restart handling remains in DZChatBox.
- Model attribution: `csukuangfj/vits-piper-ar_JO-SA_miro_V2-high-int8`, pinned revision `15a171fca97c8adc743963c6fa993bcffcd6d563`. The model is licensed CC BY-NC-SA 4.0: non-commercial use only, attribution and share-alike obligations apply. Do not use for a commercial/monetized DZ Agent deployment without obtaining separate permission or changing the model.
- Runtime components: `@diffusionstudio/piper-wasm` 1.0.0 (MIT wrapper; bundled espeak-ng components retain their upstream GPL-3.0-or-later terms) and ONNX Runtime Web 1.22.0. No new TTS API, token, Worker route, or server inference requirement is added.
- Not yet claimed: browser/Android audio quality or production playback until CI/build and real-device tests pass.


## 2026-12-01 — Piper phonemizer input bug fix

- Investigation of unintelligible/mismatched Arabic playback found a concrete integration defect: the browser wrapper was passing an unsupported `--input` argument and JSON text as a command-line argument, while Piper phonemize reads newline-delimited input from stdin. The JSON input mode flag was also missing.
- Updated the Emscripten wrapper to feed UTF-8 JSONL through its stdin callback and invoke Piper with `--json_input`; now checks the phonemizer exit code and fails over to the existing device voice instead of synthesizing from invalid/empty tokens.
- Added regression assertions for stdin wiring, JSONL mode, and absence of the unsupported `--input` option.
- This is a code-level correction only. It has not yet been built, exercised in a browser, merged, or deployed. Arabic tashkeel/model quality and real Android playback remain separate validation gates.


## 2026-12-01 — Piper output schema and runtime lifecycle correction

- Source review of upstream `piper-phonemize` revealed that the JSON output field is spelled `phonemes_ids` (plural), not `phoneme_ids`. The previous browser wrapper was reading the wrong property and therefore could not reliably obtain the model's phoneme token sequence.
- Corrected the output parser to read `phonemes_ids`.
- Also changed the wrapper to feed all sentence JSONL records through stdin in one `callMain` invocation per speech request. A fresh Emscripten module instance is created for each request, avoiding repeated CLI entry into a runtime that may have exited after `main`.
- Added regression assertions for the upstream output field and batched invocation.
- This corrects a concrete token handoff defect. It does not yet prove word-for-word audio quality: Arabic tashkeel is still not supplied by the current phonemizer build, and Android browser playback remains unverified. No merge or production deployment has been performed.


## 2026-12-01 — Switch Arabic speech to public no-key Algerian male API

- Replaced the unreliable local Piper Arabic path as the primary Arabic reader with Nutq's documented public API: `POST https://nutq.online/api/generate`.
- Selected `ar-DZ-IsmaelNeural`, the male Algerian voice listed by Nutq for Algerian Darija and Arabic.
- No API key or account is required according to the provider's API documentation; browser CORS is documented.
- The API accepts up to 3,000 characters per request. Long answers are split at punctuation/word boundaries into 2,800-character chunks, fetched sequentially, decoded locally, and joined with short pauses; no answer truncation is intended.
- Existing non-Arabic TTS route and device speech fallback remain unchanged.
- Privacy note: Arabic text sent for reading is transmitted to Nutq's third-party API for synthesis. Only use this mode for content the user is comfortable sending to that provider.
- Provider uptime, rate limits, and Android playback still require real-device testing. No production merge or deployment performed.

## 2026-12-01 — تمرير وصف فيديو YouTube المختار إلى التحليل والمناقشة

- النطاق: Nadirinfograph23/DZ-GPT، الفرع الأساسي devin/1774405518-init-dz-gpt، فرع الإصلاح fix/youtube-selected-video-description-20261201، نقطة البداية 786a9de087a0e6ccd404485454b6d8878bdd98fc.
- السبب المثبت: واجهة نتائج YouTube كانت تعرّف بيانات البطاقة دون description، كما أن Worker كان يحذف الوصف عند تحويل نتائج البحث إلى youtubeResults. لذلك كان زر تحليل ومناقشة الفيديو يرسل العنوان والمعرّف فقط في بعض الحالات، رغم أن وحدة التحليل تدعم العنوان والوصف والترجمة.
- التغيير المحدود: إضافة الوصف اختيارياً إلى نوع نتيجة الفيديو، وتمريره من Worker إلى البطاقة ثم إلى youtubeContext عند اختيار الفيديو. عند النقاش، يُفضّل الوصف الأطول بين بيانات البطاقة والبيانات الوصفية المسترجعة.
- حماية الدقة: إذا لم تتوفر ترجمة أو تفريغ، تبقى الإجابة مقيدة بالعنوان والوصف ولا تدّعي مشاهدة مشاهد أو سماع تصريحات غير متاحة.
- الاختبارات المضافة: التحقق من أن الوصف لا يُسقط في تسلسل Worker أو واجهة البطاقة، وأن وصف البطاقة المختارة يصل إلى prompt المناقشة.
- حالة التحقق: التغييرات على فرع إصلاح منفصل؛ لم يتم الدمج أو النشر. لا تعتبر الميزة منشورة حتى اكتمال CI وموافقة المستخدم على الدمج والنشر.


## 2026-12-01 — YouTube analysis/discussion recovery when all AI providers fail

- Branch: `fix/youtube-discussion-last-resort-fallback-20261201`, based on `devin/1774405518-init-dz-gpt` at `2ae44a6de35b2f77859d79e422df66cd0c9b97a1`.
- Root cause: the AI router returns its emergency response as a normal result object (`model: last-resort`, `isLastResort: true`) instead of throwing. The YouTube controller previously treated that object as a successful video answer, so its catch/fallback path never ran.
- Fix: explicitly recognize the router's last-resort result in video analysis, selected-video discussion, and AI-generated follow-up suggestions. When model generation is unavailable, produce a structured deterministic response from the selected video's actual title, description, and any transcript already retrieved. Transcript evidence is preferred; without it, responses stay limited to metadata and never claim to have watched scenes or heard dialogue.
- Added regression tests for both analysis and discussion, including verification that the generic provider-busy message is not exposed as the video answer.
- Scope is limited to YouTube Insight controller/tests/documentation. No changes to AI provider order/configuration, static programmed answers, DZTube, dashboard cards, or other agents. No merge or production deployment has been performed yet.


## 2026-12-01 — جعل مناقشة فيديو YouTube معتمدة على العنوان والوصف دون اشتراط الترجمة

- الفرع: `fix/youtube-discussion-title-description-first-20261201`، انطلاقاً من `devin/1774405518-init-dz-gpt`.
- مناقشة الفيديو تعتمد أساساً على عنوان الفيديو ووصفه، ولا تنتظر مشاهدة المحتوى أو استخراج captions.
- أزيل جلب الترجمة الإجباري من مسار المناقشة، بما في ذلك محاولة Invidious؛ هذا يقلل التأخير ويمنع تعطل النقاش عندما تكون الترجمة غير متاحة.
- إذا وصلت ترجمة جاهزة ضمن سياق الفيديو، يمكن استخدامها كمعلومة إضافية اختيارية، لكنها ليست شرطاً.
- أضيفت تعليمات واضحة للنموذج: لا يخترع مشاهد أو تصريحات أو تفاصيل زمنية لا يسندها العنوان والوصف، ويصرّح عندما لا تكفي البيانات للإجابة عن تفصيل محدد.
- أضيفت اختبارات تؤكد تمرير العنوان والوصف إلى prompt وعدم إجراء أي طلبات captions أثناء المناقشة.
- النطاق محصور في وحدة YouTube Insight واختباراتها وملف التوثيق؛ لا تغيير على DZTube أو مزودي AI أو الإجابات المبرمجة أو بقية الوكلاء.
- هذه التغييرات على فرع منفصل بانتظار CI وموافقة الدمج؛ لم يتم النشر بعد.


## 2026-12-01 — مناقشة الفيديو عبر الترجمة المجانية وتحويلها إلى العربية

- الفرع: `feat/free-youtube-subtitles-ar-20261201` انطلاقاً من `devin/1774405518-init-dz-gpt`.
- عند بدء مناقشة فيديو محدد، يحاول DZ Agent استخراج مسارات الترجمة المجانية من صفحة YouTube، ويطلب الترجمة العربية الآلية من مسار YouTube عندما يكون متاحاً.
- إذا تعذر جلب ترجمة YouTube، ينتقل إلى مسارات WebVTT المجانية من خوادم Invidious العامة.
- إذا كانت الترجمة بلغة أخرى، يستخدم النظام موجه الترجمة في مزود DZ Agent الحالي (دون إضافة API أو مفتاح ترجمة خارجي) لتحويل التفريغ إلى العربية، ثم يعتمد النص العربي في الإجابة والمتابعة.
- يتم إرجاع نص الترجمة العربية ضمن سياق الفيديو حتى لا يعيد النظام جلبه عند كل سؤال متابعة.
- إذا لم تتوفر ترجمة/تفريغ مجاني قابل للاستخدام، يصرح النظام بذلك ويقصر الإجابة على العنوان والوصف؛ لا يدّعي سماع الكلام أو مشاهدة المشاهد.
- لا تتم إضافة Cloudflare Workers AI أو Whisper API مدفوعة أو أي خدمة تتطلب اشتراكاً/مفتاحاً مدفوعاً. لا يوجد حالياً مسار تفريغ صوتي مجاني مضمون للفيديوهات التي لا تحتوي على captions؛ لا يُستبدل ذلك بخدمة مدفوعة أو تخمين.
- النطاق: وحدة YouTube Insight، اختباراتها، تمرير لغة النص في Worker، وهذا التوثيق فقط. لا تغيير على DZTube أو ترتيب مزودي AI أو الإجابات المبرمجة أو بقية الوكلاء.


## 2026-12-02 — إصلاح استخراج ترجمة YouTube للفيديو المختار

- الفرع: `fix/youtube-caption-extraction-robust-20261202`، الأساس `devin/1774405518-init-dz-gpt`.
- السبب: مسار مناقشة الفيديو كان يتجاوز جلب صفحة YouTube إذا كانت بطاقة الفيديو تحتوي بالفعل على العنوان والوصف والقناة، حتى لو لم تتضمن `captionTracks`. لذلك لا يصل إلى مسارات الترجمة المضمّنة في Player Response.
- الإصلاح: يطلب النظام بيانات الصفحة عند غياب نص الترجمة أو مساراتها، حتى عندما تكون بيانات البطاقة مكتملة. استبدل استخراج JSON الهش بمحلل متوازن يحترم السلاسل والـ escapes والبنية المتداخلة، ويقرأ `ytInitialPlayerResponse` و`captionTracks`، مع الحفاظ على بيانات ASR واسم اللغة والرابط.
- أضيف اختبار تكاملي يحاكي رابط Shorts `yH14qE9MmDk` مع وصف مسبق ومسار ترجمة عربي متداخل، ويتأكد من أن الصفحة تُجلب وأن التفريغ يصل إلى prompt المناقشة.
- لا يوجد Whisper أو API مدفوع أو خدمة خارجية جديدة. لا تغيير على DZTube أو TTS أو ترتيب مزودي الذكاء الاصطناعي أو الإجابات المبرمجة أو الوكلاء الآخرين.
- حالة التحقق: بانتظار CI. لا يُدّعى أن رابط الفيديو الحقيقي أعاد ترجمة قابلة للاستخراج حتى الآن؛ الاختبار يستخدم استجابة YouTube محاكية. لا نشر إنتاجي قبل نجاح CI وموافقة الدمج.


## 2026-12-02 — نسخ أسئلة المستخدم المرسلة من المحادثة
- عند النقر على نص رسالة المستخدم المرسلة داخل المحادثة، يتم نسخ نص السؤال إلى الحافظة دون إعادة إرساله أو تشغيل الوكيل.
- تظهر رسالة Toast صغيرة مؤقتة: «تم نسخ السؤال».
- يقتصر السلوك على رسائل المستخدم داخل المحادثة؛ لا يتغير سلوك اقتراحات الأسئلة أو خانة الإدخال أو رسائل المساعد.
- استخدام Clipboard API مع fallback محلي للمتصفحات التي لا تدعمه.


## 2026-12-02 — إصلاح نسخ السؤال وتحسين نقاش الفيديو دون ترجمة
- إصلاح نسخ رسائل المستخدم المرسلة: إذا رفض المتصفح Clipboard API رغم وجودها، ينتقل التنفيذ إلى textarea + `execCommand('copy')` بدلاً من إنهاء المحاولة بصمت.
- عرض Toast نجاح بعد النسخ الفعلي، وToast فشل واضح إذا تعذرت الطريقتان؛ إضافة دعم لوحة المفاتيح للرسالة القابلة للنقر.
- عند عدم توفر ترجمة للفيديو، تُصاغ أسئلة المتابعة صراحةً من العنوان والوصف فقط، مع منع الإيحاء بمعرفة المشاهد أو الحوار. تبقى الاقتراحات قابلة للنقر داخل بطاقة الفيديو وترسل السؤال إلى نقاش الفيديو النشط.
- إضافة اختبارات انحدار لنسخ الرسائل وللتأكد من أن اقتراحات الفيديو في وضع metadata-only مفيدة ومقيدة بالمعلومات المتاحة.
- لا تغيير على مسارات DZTube أو ترتيب مزودي AI أو الإجابات المبرمجة أو الوكلاء الآخرين.
\n## Task 1796221614394 — 2026-12-02T14:26:54.993Z\n- **Status:** started\n- **Task:** أنشئ موقع مطعم جزائري احترافي\n- **Rule:** This task was persisted automatically by DZ Agent.\n

## 2026-12-02 — Orion Android App Finder (feature branch)

- Added a dedicated DZ Agent skill for searching Orion-Data's live Android catalog by app name or natural-language description in Arabic, Algerian Darija, French and English.
- Added an independent Android app agent early route in the main chat. It returns structured app cards rather than a generic LLM answer.
- Added a server-side Orion catalog/release resolver for direct Orion URLs and public GitHub, GitLab and Codeberg release assets. No APK URL is invented; unavailable assets are shown as unavailable.
- Added an allowlisted download proxy and a chat result panel with app icons, version/category/publisher metadata, source link and real streamed download progress when Content-Length is provided. If the upstream omits size, the UI shows an indeterminate animated bar instead of a false percentage.
- Downloads are user-triggered; the agent never installs an app automatically. The card warns users to inspect source and permissions.
- Validation: added tests for Arabic normalization, search-intent routing and semantic matching. Build and deployment are pending; this feature branch is not production.


## 2026-12-02 — إصلاح أولوية Orion على بحث YouTube في Cloudflare Worker

- السبب المثبت: مسار المحادثة الإنتاجي في `workers/entry.js` كان يلتقط كلمات «فيديو/فيديوهات» مباشرةً قبل المرور إلى منطق Orion الموجود في `server.js`. لذلك كان طلب «أريد تطبيقاً لتحميل الفيديوهات» يُعامل كبحث فيديو بدلاً من بحث تطبيق.
- الإصلاح: ربط مهارة Orion نفسها بمسار Cloudflare Worker، وتشغيلها قبل مساري مناقشة/بحث YouTube. عند اكتشاف نية البحث عن تطبيق، يعيد Worker بطاقة `android-apps` المنظمة ويوقف المسارات اللاحقة. تبقى طلبات إنشاء التطبيقات خارج Orion، وطلبات البحث عن الفيديو وتحليله ضمن YouTube.
- الاختبارات: طلب التطبيق بالعربية مع التنوين، الدارجة، الفرنسية والإنجليزية؛ بحث الفيديو وتحليله؛ طلب إنشاء تطبيق؛ وترتيب أولوية Orion قبل YouTube في Worker.
- النطاق محصور في `workers/entry.js` والاختبار الجديد وسكربت البناء وسجل `chatgpt.md`. لا تغيير على وحدة YouTube أو DZTube أو مزودي AI أو الإجابات الثابتة أو بقية الوكلاء.
- حالة التنفيذ: فرع إصلاح مستقل؛ لم يتم الدمج أو النشر الإنتاجي.


## 2026-12-02 — إصلاح تنزيل تطبيقات Orion على Cloudflare

- السبب: روابط GitHub Release الأصلية تنتهي بامتداد APK، لكن GitHub يحوّلها إلى رابط CDN موقّع على `release-assets.githubusercontent.com` قد لا يحتوي مساره على امتداد الملف. كان التحقق يعيد تطبيق شرط امتداد APK على الرابط النهائي أيضاً، فيرفض رابط CDN صحيحاً ويُفشل التنزيل.
- سبب إضافي: جسر Express داخل Cloudflare Worker يجمع الاستجابة كاملة في الذاكرة، وواجهة التطبيق كانت تجمع الملف مرة أخرى داخل Blob؛ ما يعرّض ملفات APK الكبيرة للفشل على الهواتف.
- الإصلاح: فصل التحقق من امتداد الملف الأصلي عن التحقق من مضيف التحويل النهائي؛ إضافة مسار Worker مباشر يمرّر جسم الاستجابة كتدفق دون Buffer؛ وتحويل الواجهة إلى تنزيل المتصفح الأصلي دون Blob.
- النطاق: Orion Android App Finder فقط. بقي كتالوج Orion-Data الحي، بحث التطبيقات، DZTube، مشغل الخلفية، الإجابات المبرمجة وبقية الوكلاء دون تغيير.
- الاختبارات: توسيع `tests/orion-worker-intent-priority.test.js` للتحقق من روابط CDN الموقعة، رفض المضيف غير المسموح، تجاوز جسر Express، والتنزيل الأصلي دون Blob.
- الحالة: التعديلات على الفرع النشط؛ يلزم نجاح CI واختبار التنزيل الفعلي على الإنتاج قبل إعلان اكتمال الإصلاح.


## 2026-12-02 — تحسين البحث الدلالي متعدد اللغات في DZ AGENT STORE

- السبب: البحث كان يوسّع بعض الفئات فقط، لكنه لا يترجم طلبات مثل «تطبيق لمشاهدة الأفلام والمسلسلات» إلى مفردات الكتالوج الإنجليزي؛ لذلك قد لا تظهر تطبيقات بث موجودة فعلاً في Orion-Data.
- الإصلاح: إضافة توسيع نية متعدد اللغات لطلبات مشاهدة الأفلام والمسلسلات والأنمي والتلفزيون والبث المباشر، مع مرادفات إنجليزية دلالية مثل streaming وmovies وseries وTV وentertainment وVOD. لا يعتمد الحل على ترجمة خارجية أو API مدفوع.
- يبقى ترتيب النتائج معتمداً على بيانات التطبيق الفعلية (الاسم والوصف والتصنيف والحزمة) ولا تُنشأ تطبيقات أو روابط تنزيل وهمية. لم تتغير آلية التنزيل أو مصادر الكتالوج أو مسارات YouTube.
- اختبارات الانحدار: إضافة حالات بالعربية والدارجة والفرنسية والإنجليزية، واختبار أن تطبيقاً مثل NetMirror في كتالوج تجريبي يتصدر نتائج طلب مشاهدة الأفلام والمسلسلات.
- الملفات: `lib/skills/orion-android-app-skill.js` و`tests/orion-worker-intent-priority.test.js`.
- الحالة: التعديلات محفوظة على فرع العمل؛ يلزم نجاح CI، ثم اختبار بحث حي فعلي من واجهة DZ Agent قبل اعتبار جودة النتائج مؤكدة. لا ادعاء بنشر الإنتاج في هذه المرحلة.

- استكمال إصلاح التوجيه: قبول الصياغة المختصرة «تطبيق لمشاهدة الأفلام والمسلسلات» كطلب بحث عن تطبيق حتى دون فعل «ابحث/أريد»، لأن وجود وصف وظيفة بعد كلمة تطبيق يكفي لتحديد النية. أضيفت الحالة إلى اختبارات أولوية Orion، دون تحويل طلبات الفيديو العادية إلى بحث تطبيقات.

- تحسين إضافي للترتيب: رفع وزن تطابق التصنيف الدلالي حتى لا يُستبعد التطبيق الذي يحمل تصنيف Entertainment/Video حتى عندما يكون وصفه قصيراً أو لا يحتوي كلمات البحث الموسعة. أضيف اختبار لتصنيف Entertainment وحده.


## 2026-12-02 — إصلاح مطابقة NetMirror الفعلية في تصنيف Orion Media
- تم فحص كتالوج Orion الحي: سجل `netflix-mod` اسمه `Netflix Mod`، ووصفه يذكر NetMirror وNetflix والمشاهدة، لكن تصنيفه العام هو `Media` وليس `Movies` أو `Entertainment`.
- أضيف مسار ترتيب دلالي خاص بطلبات مشاهدة الأفلام والمسلسلات: يقبل تصنيف `Media` عندما تؤكد بيانات التطبيق نفسها أنه تطبيق بث/مشاهدة (مثل Netflix وNetMirror وwatch وstream)، بدلاً من اشتراط تصنيف فرعي غير موجود في الكتالوج.
- أضيف اختبار انحدار يستخدم سجل NetMirror الفعلي كما يظهر في Orion، مع الاسم والوصف والحزمة والتصنيف `Media`، ويختبر نص المستخدم «أبحث عن تطبيق لمشاهدة الأفلام و المسلسلات».
- هذا إصلاح محدود لمطابقة نتائج البحث؛ لا يغيّر تنزيل APK ولا يعرض تطبيقات غير موجودة في الكتالوج ولا يمس بقية الوكلاء.
- حالة النشر: لم يتم تأكيد تشغيل CI أو نشر Worker الإنتاجي بعد هذا التغيير.


## 2026-12-02 — إصلاح اختبار البحث الفرنسي في Orion
- فشل CI في `tests/orion-worker-intent-priority.test.js` لأن مرادف `films et séries` الفرنسي يحتوي حرفاً مشكولاً لم يكن مشمولاً في تعبيرات نية البث وتوسيع المرادفات.
- تم توسيع التعبيرات لتقبل `série/séries` بصيغتها الفرنسية المشكولة، مع إبقاء التطابقات العربية والإنجليزية السابقة.
- سبب التغيير محصور في التعرف على طلبات البث متعددة اللغات؛ لا تغيير في التنزيل أو الكتالوج أو التوجيه إلى بقية الوكلاء.
- CI السابق `46930799906` فشل عند الاختبار المذكور بعد نجاح اختباري Orion الأولين؛ لذلك لم تُنفذ خطوات البناء والنشر. يلزم تشغيل CI جديد والتحقق من نجاحه قبل إعلان النشر.
- PR #53 لديه تعارضات معلنة مع `main`، كما يذكر وصفه عدم دمجه قسرياً فوق تاريخ `main` الأحدث. لا يتم الدمج قبل مراجعة التعارضات وحلها بأمان.


## 2026-12-02 — تطوير مباريات اليوم في الوكيل الرياضي وبطاقات النتائج

- النطاق: `lib/sports-data-router.js`, `lib/football-context-builder.js`, `tests/sports-matchday.test.js`، وإضافة اختبار النية إلى سلسلة build.
- أضيف `getAllMatchesForDate` لتجميع مباريات التاريخ المطلوب بالتوازي من 365scores وFotMob وSofaScore وKooora وAPI-Football، مع مهلة مستقلة لكل مصدر، وتوحيد المباريات المتكررة حسب الفريقين والتاريخ.
- تُحفظ مصادر كل مباراة في `_sources` وتُفضّل حالة المباراة المباشرة ثم النتيجة النهائية ثم القادمة، مع دمج الشعارات والوقت والنتيجة عند توافرها. لا تُنشأ مباريات أو نتائج من الذاكرة.
- أضيف كشف نية «مباريات اليوم» بالعربية والدارجة والإنجليزية والفرنسية، ويُستخدم التجميع متعدد المصادر لهذا الطلب فقط. بقية أنواع الاستعلامات الرياضية تحتفظ بمساراتها السابقة.
- عرض النتائج على شكل بطاقات نصية داكنة مبنية من مجموعات حسب البطولة، مع شعار النادي إن أعاده المصدر، النتيجة/التوقيت، حالة المباراة، ورابط التفاصيل. توقيت عرض المصدر 365scores/FotMob/SofaScore يُحوّل إلى Africa/Algiers.
- اختبارات انحدار جديدة لصيغ «مباريات اليوم»، «ماتشات اليوم»، وعبارات إنجليزية وفرنسية، مضافة إلى سلسلة build.
- الحالة: فرع ميزة مستقل `feat/general-football-matchday-cards-20261202` انطلاقاً من commit `703a788aeb24d3a68f972f0e8cb1da70e8bc7915`. لم يتم الدمج أو النشر بعد. يلزم نجاح CI ومراجعة المخرجات قبل الإنتاج.
- ملاحظة: شعارات الأندية تعتمد على توفر رابط الشعار من المصدر؛ لا يتم اختلاق شعار بديل. بعض المصادر العامة قد تحجب الطلبات أو تغيّر واجهاتها، ولذلك يُعرض فقط ما تم استرجاعه والتحقق منه.


## 2026-12-02 — إصلاح استرجاع مباريات الدوريات المحددة وبطاقات الشعارات

- السبب: تجميع مباريات اليوم كان يعيد مباريات جميع المسابقات دون فلترة حسب الدوري الذي ذكره المستخدم؛ لذلك طلب «مباريات اليوم في الدوري الإسباني» قد لا ينتج سياقاً صحيحاً خاصاً بلا ليغا، ويترك المجال لرد عام من البحث الحي. كذلك كان FotMob يصنّف المباراة اعتماداً على وجود status.utcTime، وهو وقت الانطلاق وليس مؤشراً على أن المباراة لم تبدأ، فتظهر بعض المباريات المباشرة/المنتهية كقادمة.
- الإصلاح: إضافة فلترة صارمة للمسابقة المطلوبة قبل بناء الإجابة، مع دعم معرفات FotMob المعروفة (LaLiga 87، Premier League 47، Bundesliga 54، Serie A 55، Ligue 1 53، Champions League 42) ومعرفات API-Football وأسماء البطولات. لا تُخلط مباريات كأس الملك أو دوري آخر بنتائج لا ليغا.
- إذا لم تُرجع المصادر مباراة من المسابقة المحددة، يعرض السياق تصريحاً واضحاً بعدم توفر بيانات مؤكدة بدلاً من إدراج مباريات من مسابقات أخرى أو اختلاق إجابة.
- تحسين FotMob: تحديد الحالة من finished ثم started، وعدم إظهار نتيجة صفرية للمباريات التي لم تبدأ، وإضافة شعارات الفرق من معرفات الأندية. تحسين SofaScore بإضافة روابط شعارات الفرق، ورفع دقة شعارات 365Scores.
- تحسين التعرف على صياغات «الدوري الإسباني/الاسباني/لا ليغا/LaLiga» وضمان اعتبار أسئلة المباريات والدوري أسئلة كرة قدم، مع استخدام تاريخ الجزائر المحلي في pipeline لتجنب اختلاف التاريخ قرب منتصف الليل.
- اختبارات انحدار: نية مباريات اليوم في الدوري الإسباني، تعرف الدوري، وعدم تسرب مباريات Premier League أو Copa del Rey إلى نتائج LaLiga.
- النطاق: وحدة توجيه بيانات كرة القدم وبناء السياق والاختبارات والتوثيق فقط؛ لا تغيير على DZTube أو Orion أو بقية الوكلاء أو الإجابات الثابتة.
- الحالة: فرع إصلاح مستقل fix/laliga-matchday-retrieval-20261202؛ بانتظار CI ومراجعة الدمج. لا يُعلن النشر حتى نجاح بناء Cloudflare والتحقق من النسخة الحية.


## 2026-12-02 — قاعدة إلزامية لمزامنة إجابات DZ Agent مع التاريخ الحالي

- إضافة قاعدة عامة إلى سياق النظام الموحد في `lib/dz-unified-pipeline.js` تُحقن قبل إجابات LLM، وليس في الوكيل الرياضي وحده.
- التاريخ المرجعي ديناميكي وفق توقيت `Africa/Algiers`، مع عرض التاريخ بصيغته العربية ورقمياً.
- تلزم القاعدة باسترجاع معلومات حديثة عند الأسئلة المتعلقة بالحاضر والمستقبل والأحداث والمناسبات المتغيرة: الأخبار، المناصب، المباريات، الجداول، النتائج، الأسعار، الطقس، الإصدارات والفعاليات.
- تمنع تقديم بيانات التدريب أو معلومات 2023 أو غيرها من السنوات السابقة باعتبارها الحالة الحالية، وتلزم بتمييز تاريخ الحدث عن تاريخ نشر المصدر وآخر تحديث.
- عند غياب مصدر حديث موثوق، يجب التصريح بعدم القدرة على التحقق بدلاً من التخمين أو الادعاء ببحث لم يحدث.
- أضيف اختبار انحدار لقاعدة التاريخ إلى `tests/sports-matchday.test.js`، وتم توسيع مسارات تشغيل Workflow لتشمل ملف pipeline.
- لا تغيير في مصادر البيانات أو مفاتيح API أو DZTube أو Orion أو الإجابات الثابتة المقصودة.
- الحالة: التعديلات محفوظة على فرع إصلاح مباريات LaLiga، وتنتظر نجاح GitHub Actions للبناء واختبار Worker dry-run قبل الدمج والنشر.


## 2026-12-02 — تصحيح فشل التحقق الآلي

- أظهر GitHub Actions أن اختبار `sports-matchday.test.js` توقف بسبب صياغة regex غير صالحة عند فحص `Africa/Algiers`.
- تصحيح regex، وتصحيح فاصل أسطر تعليمات التاريخ حتى تُحقن كأسطر فعلية بدلاً من محارف backslash-n.
- إعادة تشغيل build واختبار Worker dry-run مطلوبة قبل الدمج أو النشر؛ لم يتم نشر هذا الإصلاح بعد.


- استكمال إصلاح CI: بعد تصحيح regex للمنطقة الزمنية، كشف الاختبار أن عبارة `today's football matches` غير مغطاة في نمط النية الإنجليزي؛ تمت إضافة كلمة `football` الاختيارية بين today's وmatches دون تغيير توجيه الاستعلامات الأخرى.


## 2026-12-02 — إصلاح مسار مباريات اليوم في Cloudflare Worker

- السبب الجذري: مسار المحادثة الإنتاجي في workers/entry.js كان يشغّل البحث الحي العام قبل أن يستدعي أي سياق رياضي؛ لذلك كان يمكن أن يعيد مقالات تاريخية عن لاعبين بدلاً من جدول المباريات. تمت إضافة مسار اعتراض مخصص لطلبات «مباريات اليوم» قبل البحث العام، مع إبقاء الإجابات الثابتة والحراس السابقة قبله دون تغيير.
- ربط Worker مباشرةً بـ buildFootballContext، وتمرير المباريات المنظّمة إلى واجهة المحادثة في الحقل matches مع _sportsAgent وعنوان دوري مناسب. عند فشل الاسترجاع، لا يُسمح لمسار البحث العام باستبدال جدول المباريات بمقالات غير مرتبطة.
- إضافة دعم شعارات الأندية homeLogo وawayLogo في بطاقة المباريات العامة، مع تعطيل polling الخاص بكأس العالم للبطاقات الخاصة بالدوريات.
- إضافة مصدر احتياطي مجاني open-matchday لجدول LaLiga عبر ملفات CSV للموسم الحالي، دون مفتاح API. يُدمج مع FotMob وSofaScore و365Scores وKooora وAPI-Football؛ مصادر النتائج الحية تبقى أسبق عند توفرها. يتم تحويل توقيت إسبانيا إلى توقيت الجزائر وفق المنطقة الزمنية الفعلية، وتُعرض النتائج فقط إذا كانت موجودة في ملف النتائج.
- مصدر open-matchday يعلن تحديثاً يومياً، والترخيص/الاستخدام المجاني المذكور للمشاريع غير التجارية فقط؛ مشروع DZ Agent يستخدمه كمصدر احتياطي غير تجاري، وليس بديلاً عن التحقق الحي. عند غياب تغطية مباشرة، لا يتم اختلاق حالة «مباشر».
- إضافة اختبارات لقراءة CSV بما في ذلك الحقول المقتبسة، وللتأكد من أن Worker يوجّه طلب مباريات اليوم إلى الوكيل الرياضي قبل البحث العام.
- تحديث Workflow لاستخدام Node 22.12.0 في خطوة Wrangler فقط؛ فشل dry-run السابق كان بسبب أن Wrangler الحالي يتطلب Node >=22.12 بينما كانت خطوة التحقق تعمل على Node 20. يظل بناء التطبيق واختباراته على Node 20 كما يحدد المشروع.
- النطاق لا يغيّر DZTube أو Orion Store أو الخرائط أو الطبيب أو الأخبار أو الإجابات الثابتة. لم يتم النشر بعد؛ يلزم نجاح CI وWorker dry-run ثم مراجعة الدمج.


## 2026-12-02 — استعادة النسخ بضغطة واحدة لفقاعات DZ Agent
- السبب: الإصلاح السابق أضاف النسخ إلى `src/App.tsx`، بينما صفحة `/dz-agent` الفعلية تستخدم `src/pages/DZAgent.tsx` و`src/components/DZChatBox.tsx`. لذلك لم يصل الإصلاح إلى واجهة المحادثة التي يستخدمها المستخدم.
- أُعيد توصيل النقر المباشر على فقاعة نص رسالة المستخدم وفقاعة إجابة المساعد المكتملة بنسخ النص إلى الحافظة؛ لا يتم النسخ أثناء بث الإجابة.
- تظهر Toast «تم النسخ» عند النجاح و«تعذّر النسخ» عند الفشل. أضيف fallback باستخدام textarea و`document.execCommand('copy')` للمتصفحات التي ترفض Clipboard API.
- النقر على الروابط والأزرار وعناصر التحكم والبطاقات التفاعلية داخل الإجابة لا يشغّل النسخ ولا يعطّل وظائفها. أزيل اعتماد سؤال المستخدم على الضغط المطوّل.
- أضيفت اختبارات انحدار مركزة إلى `tests/question-copy.test.js`، وهو موجود بالفعل ضمن أمر `npm run build`.
- النطاق مقتصر على `DZChatBox.tsx` و`dz-chatbox.css` واختبار النسخ وسجل المشروع؛ لا تغيير على منطق الإجابات أو الوكلاء أو DZTube أو Orion Store.
- التغيير على فرع إصلاح منفصل وPR للمراجعة؛ لم يُنشر إلى الإنتاج في هذه المرحلة.


## 2026-12-02 — شعارات الأندية في نتائج المباريات والترتيب
- بطاقة نتائج المباريات العامة تستخدم homeLogo وawayLogo التي يوفرها FotMob وSofaScore و365Scores وAPI-Football؛ لم تتم إضافة روابط شعارات مخمّنة أو تغيير مصادر النتائج.
- توسيع عرض لوحة DZ Dashboard لقراءة teamLogo/logo/crest/badge أو شعار كائن الفريق في بيانات الترتيب، وعرضه بجانب اسم النادي.
- إظهار شعارات الفريقين في بطاقات نتائج الرابطة الجزائرية والدوريات العالمية عندما يرسلها المصدر، مع شارة حرفية محايدة إذا غاب الشعار أو تعذّر تحميله.
- دعم النسخ بالنقرة الواحدة في DZChatBox مشترك بين المحادثات المحفوظة في صفحة DZ Agent؛ اختبارات الانحدار تتحقق من استخدام DZAgent للمكوّن المشترك، ومن استثناء الروابط والأزرار أثناء النسخ.
- التغيير محصور في عرض الشعارات والنسخ وملف التوثيق والاختبارات. لم يتم تعديل مسارات جلب النتائج أو ترتيب الفرق أو بيانات المباريات، ولم يتم الدمج أو النشر.


## 2026-12-02 — مسار متخصص لأخبار الذكاء الاصطناعي بالعربية
- السبب: بطاقة «آخر أخبار الذكاء الاصطناعي» كانت تصل إلى مسار الأخبار العام الموجّه أساساً إلى الأخبار الجزائرية، فتظهر عناوين محلية لا تتعلق بالذكاء الاصطناعي.
- الإضافة: مسار مستقل يلتقط أسئلة أخبار الذكاء الاصطناعي قبل مسار الأخبار العام، ويستمد العناوين من البوابة التقنية AITnews وتك عربي والتقني، مع Google News RSS المقيّد بمواقع تقنية/استعلامات AI عربية.
- التصفية: يشترط ارتباط العنوان أو الوصف مباشرة بالذكاء الاصطناعي/النماذج/ChatGPT/Gemini/Claude، وحداثة النشر خلال آخر 7 أيام، وإزالة التكرار. عند عدم وجود نتائج لا يعود إلى الأخبار المحلية كبديل.
- التحديث الدوري: تحديث RSS عند الطلب مع cache لمدة 5 دقائق، والاحتفاظ بآخر نتائج صالحة مؤقتاً عند تعطل المصادر. لا مفاتيح API أو خدمات مدفوعة.
- المحافظة على المسارات: لا تغيير في مسار الأخبار الجزائرية العام أو الرياضة أو العملات أو الإجابات الثابتة أو DZTube أو Orion Store.
- الاختبارات: تغطية توجيه سؤال «ما هي أبرز أخبار الذكاء الاصطناعي هذا الأسبوع؟»، واستبعاد الأخبار المحلية والقديمة، والتحقق من عنوان الإجابة المتخصص.
- الحالة: فرع ميزة مستقل للمراجعة؛ لم يتم الدمج أو النشر على الإنتاج.


## 2026-12-03 — ترتيب جدول نتائج البحث عن الأطباء فقط
- تعديل العرض الجدولي في `src/components/DoctorResultsPanel.tsx` ليقتصر على ثلاثة أعمدة مرتبة: اسم الطبيب، موقعه عبر رمز Google Maps، ورقم الهاتف.
- رمز الموقع قابل للضغط ويفتح رابط Google Maps المبني على إحداثيات الطبيب إن توفرت، وإلا يبحث باسم الطبيب والعنوان والمدينة. يظهر وصف الموقع أيضاً في تلميح الوصول لقارئ الشاشة.
- إبقاء تنسيق الاتصال الهاتفي، النسخ، واتساب، وتقسيم الصفحات كما كانت. لم يتم تغيير البحث أو المصادر أو جمع النتائج أو ترتيبها أو بيانات الأطباء. لم يتم تغيير عرض البطاقات.
- تعديل CSS الخاص بالجدول فقط لتقليل عرضه وتحسين وضوح الأعمدة على الهاتف.
- التغيير على فرع مستقل للمراجعة؛ لم يتم الدمج أو النشر. يلزم نجاح فحوصات البناء قبل الدمج.


## 2026-12-03 — إظهار عنوان الطبيب نصياً في جدول الهاتف
- تعديل جدول نتائج الأطباء ليعرض البيانات المطلوبة مباشرة: اسم الطبيب، العنوان كنص مقروء، ورقم الهاتف. رمز الخريطة إجراء إضافي لفتح الموقع وليس بديلاً عن العنوان.
- جعل الأعمدة الثلاثة مضغوطة بعرض مرن دون حد أدنى يفرض تمريراً أفقياً على الهاتف، مع السماح بالتفاف العناوين الطويلة.
- لم يتم تغيير تدفق «نحوس على طبيب»، أو اختيار تحديد الموقع/البحث اليدوي، أو طلب الاختصاص والمكان عند نقصهما، أو منطق البحث ومصادره والنتائج. لا تخمين لبيانات غير متوفرة؛ تعرض الشرطة عند غياب العنوان أو الهاتف.
- لم يتم تعديل أداة الصحة أو أي وكيل آخر. التعديل على فرع PR #149 فقط ولم يتم دمجه أو نشره.

## 2026-12-03 — اعتماد بطاقات نتائج الأطباء بدلاً من جدول الأعمدة
- تم تصحيح طريقة العرض لتطابق مسار الاستخدام المطلوب: بطاقة مستقلة لكل طبيب، والاسم في الأعلى، ثم العنوان كنص ظاهر بجانب أيقونة Google Maps، ثم رقم الهاتف أسفلها عند توفره.
- أيقونة Maps تفتح إحداثيات الطبيب عند وجودها، وإلا تفتح بحثاً عن اسم الطبيب وعنوانه وبلديته. لا يُخفى العنوان خلف الرابط ولا يتم إنشاء بيانات غير متوفرة.
- حُذفت تفاصيل المصدر والملف الشخصي والتخصص من جسم بطاقة النتيجة حتى تبقى مركزة على الاسم والعنوان والهاتف. تبقى معلومات التخصص والمدينة في عنوان مجموعة النتائج.
- تم اعتماد تخطيط بطاقات متراص قابل للالتفاف على شاشات الهاتف الصغيرة؛ لا يوجد جدول عريض يحتاج إلى تمرير أفقي.
- لا تغيير في اختيار GPS/العنوان اليدوي، ولا في سؤال التخصص، أو مصادر البحث، أو ترتيب/استرجاع النتائج، أو أداة الصحة. هذا التغيير عرض فقط.
- الحالة: التعديلات على فرع PR #149؛ لم يتم الدمج أو نشر Worker الإنتاجي. يلزم نجاح CI وفحص واجهة الهاتف قبل الدمج.

## 2026-12-03 — منع اقتراح أداة الصحة عند طلب البحث عن طبيب
- حارس نية مستقل لعبارات البحث عن طبيب، بما فيها نص الزر «تحوس على طبيب» وصيغ الدارجة والعربية والفرنسية والإنجليزية؛ يمنع تحويلها إلى بطاقة اقتراح أداة الصحة.
- الإبقاء على فتح أداة الصحة الصريح واستفسارات الأعراض في مسار الصحة. تم تعديل وصف البطاقة ليقتصر على الاستفسارات الصحية العامة وتحليل الأعراض.
- إضافة اختبارات انحدار للبحث عن طبيب، مع الإبقاء على اختبار فتح أداة الصحة صراحةً.
- لا تغيير على تدفق GPS/الإدخال اليدوي أو مصادر البحث عن الأطباء أو منطق التحليل الطبي أو بقية الوكلاء.
- هذا الفرع مبني على دمج عرض بطاقات الأطباء (PR #149)، ولم يتم دمجه أو نشره بعد.


## 2026-12-03 — DZ Radio: أخبار عربية وتقنية وبودكاست وتصميم iOS

- إضافة محطات الجزيرة الصوتية والعربية FM وFrance 24 العربية، مع مصادر HLS وروابط الشعارات الرسمية/المتاحة. رابط France 24 بث HLS مباشر؛ جودة التشغيل تعتمد على استجابة المصدر والتوافق مع HLS.
- إضافة DEF CON Radio كقناة تقنية، وتصنيفين مستقلين للتكنولوجيا والبودكاست، مع توسيع كلمات تصنيف الأخبار.
- إضافة مسار Worker للبودكاست يجلب أحدث الحلقات من RSS عامة لتِكّاست و#BrainUP وCaptain Overfit وAI VFX بالعربية، ويحوّل روابط enclosure الصوتية إلى عناصر قابلة للتشغيل.
- تحميل حلقات البودكاست في الخلفية بعد ظهور كتالوج المحطات الأساسي حتى لا يتأخر فتح الجزائر الافتراضية عند تعطل RSS.
- إضافة HLS.js لتشغيل روابط m3u8، مع الإبقاء على مسارات MP3/AAC وآلية fallback والمحطات المخفية غير المستجيبة.
- إظهار favicon في بطاقات المحطات ومشغل «يُبث الآن» والمشغل المصغر، والعودة إلى الرمز التعبيري عند غياب الشعار أو فشل تحميله.
- تحسين بصري iOS: أسطح شفافة وضبابية، زوايا مستديرة، أزرار تشغيل بارزة، ومساحات آمنة للهاتف. الجزائر تبقى الفلتر الافتراضي.
- الاختبارات تغطي التصنيفات الجديدة، المحطات المضافة، ومسار RSS ودعم HLS.
- النطاق مقتصر على ملفات الراديو وWorker radio route والاختبارات وهذا السجل؛ لا تغيير على DZTube أو Orion Store أو الصحة أو الأطباء أو بقية الوكلاء أو DNS/Vercel.
- التراجع: استعادة الملفات المعدلة من commit الأساس bbb50c25b6afb012e9ffae0013af5242b7d85684 يعيد سلوك الراديو السابق. لا تغيير في secrets أو bindings.
- الحالة: فرع مراجعة مستقل؛ لم يتم الدمج أو النشر الإنتاجي.


## 2026-12-03 — استثمار Google Gemini DemoLab داخل DZ Agent بصورة معزولة

- المصدر المرجعي: `google-gemini/demolab`، مهارتا `deep-research` و`gemini-frontend-design`، برخصة Apache-2.0. لم يتم نسخ المشروع أو إضافة اعتماد تشغيل خارجي؛ تم تكييف مبادئ العمل فقط.
- Web Builder: أضيفت معايير تصميم وجودة إلى مطالبة الإنشاء والاستنساخ داخل صفحة Web Builder وحدها: هوية بصرية غير نمطية، تسلسل بصري، mobile-first، دلالات وإتاحة، تفاعلات حقيقية، حالات تحميل/فراغ/خطأ، احترام تقليل الحركة، وفحص نهائي.
- البحث الحي الفعلي: أضيفت وحدة قراءة فقط `lib/demolab-research-audit.js` إلى `lib/worker-live-search.js`، وهو المسار الذي يستدعيه `workers/entry.js` بعد التحقق من الإجابات الثابتة. تسجل عدد النتائج والمراجع والنطاقات المختلفة، وتضيف `researchAudit` إلى استجابات البحث الحي. أضيفت كذلك قواعد مقارنة المصادر المستقلة والتفريق بين المؤكد والاستنتاج وحدود الأدلة إلى مطالبة البحث الحي فقط؛ قد تحسّن طريقة عرض الثقة والتعارض وحدود الأدلة في الإجابة الحية، دون تغيير محركات الاسترجاع أو ترتيب النتائج. الإجابات الثابتة لا تمر بهذا المسار.
- أضيف اختبار مستقل `tests/demolab-research-audit.test.js` وأُدرج ضمن فحوصات `npm run build`.
- حدود الأمان: لا تغيير على الإجابات الثابتة أو توجيه النوايا أو مزودي البحث أو الذكاء الاصطناعي أو مفاتيح البيئة أو DNS/Vercel/Cloudflare. قواعد الجودة الجديدة تعمل فقط بعد اجتياز حارس الإجابات الثابتة وفي طلبات Web Builder الصريحة؛ لا استدعاءات شبكة إضافية ولا مهام خلفية جديدة.
- التراجع: يمكن إلغاء هذا التغيير وحده عبر Revert لدمج PR الخاص بهذا الفرع؛ الملفات المضافة هي `lib/demolab-research-audit.js` و`tests/demolab-research-audit.test.js`، والملفات المعدلة هي `lib/worker-live-search.js` و`workers/entry.js` و`src/pages/DZWebBuilder.tsx` و`package.json` وهذا السجل. لا حاجة إلى التراجع عن دمج DZ Radio السابق.
- الحالة: التعديلات على فرع مستقل للمراجعة؛ لم يتم دمجها أو نشرها إلى الإنتاج.


## 2026-12-03 — وكيل مشاهدة القنوات التلفزيونية داخل DZ Agent (قيد الاختبار)

- أضيف مسار نية مستقل في src/lib/live-tv-catalog.js لطلبات مشاهدة التلفزيون والقنوات. يميّز بين طلب كتالوج القنوات وطلب قناة بالاسم، ويدعم أسماء عربية وإنجليزية ودارجة.
- عند طلب مشاهدة القنوات، تعرض المحادثة كتالوجاً بأربعة تصنيفات: جزائرية، تونسية، إخبارية عربية، ورياضية. وعند ذكر قناة مع طلب المشاهدة، تُفتح بطاقة القناة المحددة مباشرة داخل المحادثة.
- مصدر الصفحات هو دليل Elahmad Mobile Live TV. أُضيفت صفحات القنوات الأصلية كمصادر iframe؛ لم يتم استخراج روابط HLS أو نسخ البث أو إعادة استضافته أو تجاوز قيود المصدر. زر ملء الشاشة يكبّر إطار المشغّل، ويوجد رابط مباشر للمصدر كخيار احتياطي إذا منع الموقع التضمين أو تعذر تشغيل القناة.
- التغييرات محصورة في src/lib/live-tv-catalog.js وsrc/lib/live-tv-catalog.d.ts وsrc/components/DZChatBox.tsx وsrc/styles/dz-chatbox.css وtests/live-tv.test.js وpackage.json و.github/workflows/dz-agent-live-tv-ci.yml وهذا السجل. لا تعديل على DZTube أو DZ Radio أو Worker أو مزودي البحث أو الإجابات المبرمجة أو مسارات الصحة والأطباء.
- أضيف اختبار tests/live-tv.test.js إلى npm run build للتحقق من عبارات التوجيه الإيجابية والسلبية، القنوات والتصنيفات، حصر الروابط في نطاق Elahmad، ووجود مشغّل iframe مع ملء الشاشة في المحادثة.
- حدود التحقق: اختبارات الكود تستطيع التحقق من التوجيه والبنية والروابط، لكنها لا تضمن أن كل قناة تبث حالياً أو تسمح بالتضمين؛ ذلك يعتمد على توافر البث وقيود Elahmad لكل صفحة. يجب اختبار قنوات فعلية على الهاتف قبل الدمج.
- التراجع: Revert لطلب الدمج الخاص بهذه الميزة يعيد الملفات المعدلة والمضافة إلى حالتها السابقة. لا حاجة للمساس بأي ميزة أخرى.
- الحالة: فرع مستقل للاختبار والمراجعة؛ لم يتم الدمج أو النشر الإنتاجي.


## 2026-12-03 — إصلاح تشغيل قنوات Elahmad عند ظهور تحقق Cloudflare

- السبب: تحميل صفحات Elahmad تلقائياً داخل إطار iframe قد يعرض تحدي Cloudflare داخل إطار مضمّن؛ قيود المتصفح تمنع DZ Agent من التفاعل مع صفحة التحقق أو إظهار زر Play الموجود في الصفحة الأصلية.
- الإصلاح: أصبح زر «تشغيل القناة الآن» يفتح صفحة القناة الأصلية في تبويب مستقل كمسار التشغيل الأساسي، لتعمل الصفحة في سياق علوي وتُظهر عناصر التحقق والتشغيل التي يوفّرها المصدر. تم جعل iframe اختيارياً عبر «محاولة العرض داخل المحادثة» للقنوات التي تسمح بالتضمين. إعادة اختيار قناة أو تصنيف تعيد إخفاء iframe.
- لا يوجد تجاوز لتحدي Cloudflare، ولا استخراج أو proxy أو إعادة استضافة للبث. لا يمكن ضمان أن القناة متاحة أو أن المصدر لن يطلب تحققاً حتى في التصفح المباشر.
- أضيفت اختبارات تثبت أن فتح صفحة المصدر هو الخيار الأساسي وأن iframe ليس افتراضياً. لا تغيير على مسارات البحث أو الإجابات المبرمجة أو DZTube أو الراديو أو الصحة أو بقية الوكلاء.
- التراجع: Revert لالتزام هذا الإصلاح وحده يعيد سلوك iframe السابق؛ لا حاجة للتراجع عن بقية ميزة القنوات.
- الحالة: تحديث على فرع PR #156 للمراجعة والاختبار؛ لم يتم الدمج أو النشر الإنتاجي.


## 2026-12-03 — تجربة تكبير مشغّل القنوات داخل المحادثة
- اعتماد العرض داخل المحادثة افتراضياً عند طلب قناة محددة، وعند اختيار قناة من الكتالوج؛ لم يعد اختيار القناة يفتح تبويباً جديداً تلقائياً.
- تكبير مساحة iframe إلى ارتفاع مرن بين 340 و480 بكسل بدلاً من الاكتفاء بارتفاع 190 بكسلاً، بهدف إظهار عناصر التحكم وزر Play في واجهة الهاتف. يبقى زر فتح صفحة المصدر متاحاً كخيار احتياطي صريح.
- زر ملء الشاشة يبقى متاحاً لتوسيع الإطار. لم يتم تغيير روابط القنوات أو استخراج روابط بث أو تجاوز Cloudflare.
- أضيفت اختبارات بنيوية للتحقق من تفعيل iframe عند اختيار القناة ومن ارتفاع المشغّل. هذه الاختبارات لا تثبت أن Cloudflare يسمح بالتضمين أو أن البث يعمل فعلياً؛ يلزم اختبار مباشر على هاتف المستخدم.
- النطاق محصور في بطاقة Live TV وCSS واختبارها وهذا السجل. لا تغيير على DZTube أو الراديو أو Orion Store أو الإجابات المبرمجة أو بقية الوكلاء.
- الحالة: تحديث فرع PR #156 فقط؛ لم يتم الدمج أو النشر الإنتاجي.


## 2026-12-03 — مشغّل Live TV عائم داخل DZ Agent
- عند طلب قناة مباشرة أو اختيار قناة من الكتالوج، تظهر صفحة المصدر داخل نافذة عائمة مستقلة عبر React portal فوق واجهة DZ Agent، دون عرض شريط عنوان/رأس خاص بالمصدر من طرف DZ Agent.
- أضيف زر إغلاق واضح، والإغلاق بالنقر على خلفية النافذة أو مفتاح Escape، مع استعادة تمرير الصفحة بعد الإغلاق.
- حجم النافذة متجاوب: عرض أقصى 960px، نسبة فيديو 16:9، حدود ارتفاع مناسبة للهاتف، ودعم ملء الشاشة من عناصر التحكم التي يوفّرها المصدر.
- أبقينا رابط المصدر الأصلي كخيار احتياطي إذا رفض الموقع التضمين. النافذة لا تتجاوز تحديات Cloudflare ولا تخفي واجهة يفرضها المصدر داخل iframe؛ ظهور 403 أو حظر التضمين يبقى تحت تحكم المصدر.
- التغيير محصور في مكوّن بطاقة Live TV وCSS الخاص بها واختبارات Live TV وهذا السجل؛ لم يتم تعديل الكتالوج أو روابط القنوات أو منطق البحث والتوجيه أو DZTube أو الراديو أو Orion Store أو الإجابات المبرمجة.
- الاختبارات البنيوية تتحقق من portal والإغلاق ومقاس الفيديو والروابط الاحتياطية. لا تثبت أن كل بث يعمل فعلياً؛ يجب اختبار قناة فعلية على هاتف بعد النشر.
- التراجع: Revert لالتزام هذا التغيير يعيد بطاقة Live TV إلى مشغّل iframe السابق داخل المحادثة دون التأثير على بقية الميزة.
- الحالة: فرع مستقل للمراجعة؛ لم يتم الدمج أو النشر.


## 2026-12-03 — فتح قنوات Live TV عبر المشغّل الخارجي مباشرة
- بناءً على طلب المستخدم، أزيلت نافذة المشغّل العائمة وكل iframe/portal من بطاقة Live TV داخل DZ Agent.
- أصبحت كل قناة رابطاً مباشراً إلى رابط المصدر المسجل في الكتالوج، ويفتح في تبويب/صفحة خارجية جديدة مع `noopener noreferrer`. عند طلب قناة محددة، يظهر رابط مباشر بارز لفتح مشغّلها الخارجي.
- أُبقيت بطاقة التصنيفات والكتالوج داخل المحادثة فقط؛ لا يتم تشغيل الفيديو أو احتواء صفحة المصدر داخل DZ Agent.
- الهدف هو السماح للمصدر بعرض تحقق Cloudflare وأزرار التشغيل ضمن صفحته الأصلية، دون محاولة تجاوز أي حماية. نجاح التشغيل يعتمد على المصدر نفسه وتوفر القناة.
- التغيير محصور في مكوّن بطاقة Live TV واختباراته وCSS الخاص بها وهذا السجل. لا تغيير على الكتالوج أو intent routing أو DZTube أو الراديو أو Orion Store أو الإجابات المبرمجة.
- أضيفت اختبارات تثبت عدم وجود modal/portal وأن روابط القنوات تفتح المصدر خارجياً.
- الحالة: تعديل مقترح على فرع مستقل؛ لم يتم الدمج أو النشر. يلزم اختبار الروابط على هاتف Android بعد النشر.


## 2026-12-04 — مشغلات داخل المحادثة لقنوات الجزيرة وMBC Server 1

- **النطاق:** إضافة معزولة لكتالوج Live TV في DZ Agent، مبنية على commit `c75b27a5498a69de654ffd6e6a614c14cf70bd0f`.
- **التصنيفات:** أضيف `MBC Group` بعد القنوات الجزائرية والتونسية وقبل الأخبار والرياضة.
- **المشغلات داخل المحادثة فقط:**
  - الجزيرة: رابط HLS الذي زوده المستخدم، باستخدام `hls.js` مع دعم HLS الأصلي عند توفره.
  - الجزيرة مباشر: صفحة Elahmad `mobiletv/glarb.php?id=aljazeer_ar2` داخل iframe.
  - MBC: إدخال واحد فقط هو `MBC Server 1` من `mbc-stream.php` داخل iframe؛ لا تُضاف خوادم MBC 2/3/4/USA.
- **بقية القنوات:** تظل روابطها الخارجية كما هي. لا تغيير في توجيه النوايا أو DZTube أو الراديو أو Orion Store أو الإجابات المبرمجة.
- **التحقق المطلوب:** اختبارات `tests/live-tv.test.js` والبناء الكامل، ثم فحص تشغيل فعلي من Android. قد تمنع سياسة المصدر/Cloudflare التضمين أو بث HLS في بعض الشبكات؛ لا يوجد تجاوز للحماية.
- **النشر:** هذا التغيير ينتظر مراجعة وموافقة المستخدم على دمج PR. لا يُعد إنشاء الفرع أو PR نشراً إلى Cloudflare Worker.


## 2026-12-04 — تصحيح كتالوج MBC Group إلى قنوات مستقلة من Server 1

- استبدال الإدخال الواحد الذي كان يعرض صفحة MBC Server 1 كاملة بـ12 قناة مستقلة مأخوذة من قائمة Server 1 في صفحة المصدر: MBC 1 و2 و3 و4 و5، MBC Drama، Drama +2، MBC Masr، MBC Masr +2، MBC Max، MBC Action، MBC Variety.
- كل قناة لها اسم ومعرّفات بحث عربية/إنجليزية ورابط مشغّل فردي وفق نمط الروابط الذي زوّده المستخدم `live/shahid_shaka.php?id=...`، وتفتح داخل مشغّل المحادثة عبر iframe.
- لا نضيف Server 2 أو Server 3 أو Server 4 أو USA، ولا نعرض صفحة mbc-stream.php الكاملة داخل المشغّل حتى لا تظهر روابط الخوادم الأخرى.
- طلب «مشاهدة MBC» أو «قنوات MBC» يعرض تصنيف MBC Group؛ وطلب قناة محددة يفتح مشغّلها مباشرة.
- النطاق محصور في كتالوج Live TV واختباراته ونص بطاقة المشغّل وسجل التغيير. لا تغيير على DZTube أو الراديو أو Orion Store أو الصحة أو الأطباء أو الإجابات المبرمجة أو بقية الوكلاء.
- قيود المصدر تبقى قائمة: قد يمنع Elahmad التضمين أو يطلب تحققاً؛ لا تجاوز للحماية. يجب اختبار القنوات فعلياً على Android بعد النشر.
- التراجع: Revert لدمج هذا التعديل يعيد إدخال MBC Server 1 السابق وحده.
- الحالة: فرع مراجعة مستقل؛ لم يتم الدمج أو نشر Worker الإنتاجي.


## 2026-12-04 — إعادة قنوات MBC إلى التشغيل الخارجي

- إزالة خصائص المشغّل الداخلي `embedUrl` و`embedType` من قنوات MBC الاثنتي عشرة مع الإبقاء على روابط كل قناة الأصلية كما هي تحت `url`.
- فرض استثناء إضافي في بطاقة Live TV: قنوات التصنيف `mbc` لا تُعرض كمشغلات داخل المحادثة حتى لو أضيفت لها خصائص تضمين مستقبلاً؛ تظهر كروابط خارجية تفتح صفحة المصدر في تبويب جديد.
- الإبقاء على مشغلي الجزيرة والجزيرة مباشر داخل المحادثة دون تغيير، وعلى تصنيف MBC Group والأسماء والروابط والـ aliases.
- تحديث اختبارات الانحدار للتحقق من بقاء روابط MBC الفردية ومنع تضمينها، مع استمرار اختبار مشغلي الجزيرة.
- النطاق محصور في كتالوج Live TV ومكوّن بطاقة المحادثة واختباراته وتعليقات CSS وسجل التغيير؛ لا تغيير على DZTube أو الراديو أو Orion Store أو الصحة أو الأطباء أو الإجابات المبرمجة.
- التراجع: Revert لهذا الالتزام يعيد خصائص التضمين السابقة لقنوات MBC دون الحاجة إلى التراجع عن بقية ميزات Live TV.
- الحالة: فرع مستقل للمراجعة؛ لم يتم الدمج أو نشر Worker الإنتاجي.


---

## 2026-12-04 — إضافة Cloudflare Workers AI إلى تدوير نماذج DZ Agent

- **النطاق:** `Nadirinfograph23/DZ-GPT`، الفرع `feat/cloudflare-workers-ai-rotation-20261204`، الأساس `e6b5151a39348f11973a09d0e34b0e87a1cba7a2`.
- **التصميم:** أضيف مزود اختياري `cloudflare-workers-ai` إلى `lib/ai-router/index.js` عبر واجهة Cloudflare Workers AI المتوافقة مع OpenAI. يعتمد على `CF_ACCOUNT_ID` و`CF_API_TOKEN` (مع aliases `CLOUDFLARE_ACCOUNT_ID` و`CLOUDFLARE_API_TOKEN`) ويُتخطى تلقائياً عند غياب بيانات الاعتماد.
- **التدوير:** يبدأ كل طلب من نموذج مختلف بالتناوب، ويحاول بقية النماذج عند فشل النموذج الحالي. أضيف المزود كخيار احتياطي قبل مزودات keyless في ترتيب المهام؛ لم يُحذف أو يُستبدل أي مزود سابق ولم تتغير مفاتيح/ترتيبات التدوير الحالية.
- **النماذج الافتراضية:** `@cf/meta/llama-3.3-70b-instruct-fp8-fast`، `@cf/qwen/qwen3.8-27b`، `@cf/openai/gpt-oss-120b`. يمكن تخصيصها بمتغير `CF_AI_MODELS` (أو `CLOUDFLARE_AI_MODELS`) كقائمة مفصولة بفواصل.
- **الأمان:** لا تُعرض قيمة التوكن في التشخيصات. أضيف مؤشر توفر غير حساس في `routes/admin.js`. يجب ضبط `CF_API_TOKEN` كـ Worker Secret و`CF_ACCOUNT_ID` كمتغير في Cloudflare Dashboard؛ صلاحية التوكن المطلوبة لواجهة Workers AI هي Account → Workers AI → Read. لا تُرسل الأسرار في Git أو المحادثة.
- **الاختبارات:** أضيف `tests/cloudflare-workers-ai-rotation.test.js` إلى `npm run build` للتحقق من توفر المزود، ترتيب النماذج، تدوير نقطة البداية بين الطلبات، وعدم كشف التوكن.
- **حدود التنفيذ:** الكود مضاف على فرع مستقل ولم يُدمج أو يُنشر. لا توجد أسرار Cloudflare مضافة أو مؤكدة على Worker حتى الآن، لذلك لا يمكن إثبات اتصال الحساب أو نجاح inference الفعلي قبل ضبطها. فحوص CI لم تُشغّل بعد.
- **GitHub Models:** أعلنت GitHub إيقاف GitHub Models بالكامل في 30 يوليو 2026، بما في ذلك Model Catalog وInference API وBYOK. لذلك لا يمكن إضافة تكامل فعلي مع الخدمة المتقاعدة. يلزم اختيار بديل حي مثل Azure AI Foundry قبل إضافة مزود ثانٍ؛ لا تستبدل GitHub Models تلقائياً دون تأكيد المستخدم.

### المتابعة
1. شغّل CI على PR الخاص بهذا الفرع، وأصلح أي فشل دون توسيع نطاق التعديل.
2. بعد نجاح الاختبارات، اطلب من المستخدم إضافة `CF_ACCOUNT_ID` و`CF_API_TOKEN` و(اختياريًا) `CF_AI_MODELS` إلى Worker secrets/vars في Cloudflare.
3. اختبر endpoint فعليًا بعد توفر الأسرار، مع مراقبة fallback وعدم تغيير الإجابات المبرمجة أو المسارات المتخصصة.
4. اطلب موافقة منفصلة قبل دمج PR والنشر إلى الإنتاج.
5. لا تنفذ تكامل Azure AI Foundry بدلاً من GitHub Models إلا بعد موافقة المستخدم على البديل.


## 2026-12-04 — Native Cloudflare AI and Gemini model lifecycle

- The native Workers AI binding is enabled in Wrangler as `[ai] binding = "AI"`. The Worker entry copies `env.AI` into `globalThis.__DZ_CF_AI` for server-side use only; no API token is required for the native binding. The REST token path remains for other hosting environments.
- Default Cloudflare models now favor 8B and 3B models before 70B to reduce daily neuron consumption.
- Gemini defaults updated from retired legacy model IDs to `gemini-3.8-flash` and `gemini-3.1-flash-lite`, which are documented as stable models and available in the free tier. Added rotation and fallback tests.
- Added a build test for Gemini model rotation and failure fallback. No changes to deterministic agent routes, programmed answers, sports/news/maps/doctor/image/Orion/DZTube/Radio behavior.
- No production deployment. PR #164 must pass all regression and Worker dry-run checks before separate merge/deploy approval.


## 2026-12-04 — Native Cloudflare AI and Gemini model lifecycle

- Enabled native Workers AI binding in Wrangler as `[ai] binding = "AI"`. The Worker entry exposes `env.AI` to the server-side router only; the native binding does not require a separate Cloudflare API token. The REST token path remains for non-Worker compatibility.
- Default Cloudflare models favor smaller 8B/3B models before the 70B fallback to reduce daily neuron consumption. Workers AI Free includes 10,000 neurons/day; exceeding the daily allowance returns errors, after which the existing router falls back to other providers.
- Gemini defaults updated from legacy model IDs to `gemini-3.8-flash` and `gemini-3.1-flash-lite`, with configurable model rotation and failover tests.
- No production deployment. All changes remain on PR #164 until checks pass and separate merge/deploy approval is received.


## 2026-12-04 — Cloudflare AI Gateway rate protection

- Created Cloudflare AI Gateway `dzagent-ai` on the connected account. It uses a sliding limit of 120 requests per 60 seconds, cache TTL 0, and log collection disabled.
- Native Workers AI binding calls use this gateway with `skipCache:true` and `collectLog:false`, avoiding storage of private conversation prompts/responses. Gateway rate-limit errors are caught by the provider and the existing router proceeds to other providers.
- This gateway resource is configured but will not receive traffic until PR #164 is merged and the Worker version with the binding integration is deployed.


## 2026-12-04 — Per-user API rate limiting correction

- The Cloudflare Worker-to-Express bridge previously set every bridged socket's remote address to `127.0.0.1`. Express rate limiters therefore could count all visitors as one client.
- Added `lib/trusted-client-ip.js`, which prefers Cloudflare's `CF-Connecting-IP` header, validates the value, and falls back safely when missing. The Worker now uses that value for `socket.remoteAddress`, `connection.remoteAddress`, and normalized forwarded headers.
- Added `tests/trusted-client-ip.test.js` to cover Cloudflare header precedence, IPv4, IPv6, spoofed/invalid values, and missing headers.
- This is isolated to the Worker-to-Express request bridge. It does not change agent intent, prompts, provider order, programmed answers, or non-API features.


## 2026-12-04 — NVIDIA NIM model rotation

- Expanded the existing NVIDIA provider from a single legacy Llama endpoint to a rotating pool of NVIDIA free API endpoints: Nemotron 3.5 Lightning 30B A3B, Nemotron 3 Ultra 550B A55B, and Nemotron 3.5 Bolt E4B.
- Added optional `NVIDIA_MODELS` override, per-request model cursor rotation, retry across configured models on failure/empty content, and accurate actual model reporting.
- Added `tests/nvidia-model-rotation.test.js` for rotation and failure fallback. Reuses the already-configured `NVIDIA_API_KEY`; no new key or account is required.
- Free endpoint quotas, model availability and NVIDIA trial terms remain provider-controlled; this is a fallback pool, not guaranteed unlimited capacity.


## 2026-12-04 — Cloudflare multilingual model tuning

- Replaced the Cloudflare 70B default with `@cf/zai-org/glm-4.7-flash` as the first native Workers AI model, followed by Google Gemma 4 26B A4B.
- GLM-4.7 Flash is Cloudflare-hosted, multilingual (100+ languages), has 131K context, function calling, reasoning, and zero data retention. The request disables thinking (`chat_template_kwargs.enable_thinking=false`) to avoid burning the free neuron budget on hidden reasoning when the router needs a visible chat answer.
- Tested the GLM endpoint directly with a synthetic prompt: it returned the exact expected response when thinking was disabled. With thinking left on and a short output budget, it returned reasoning without visible content; the router now avoids that condition.
- Workers AI free quota is 10,000 neurons/day shared across the account. The Cloudflare AI Gateway rate limit remains 120 requests/60 seconds; cache and logs are disabled.


## 2026-12-04 — Scheduled production health monitor

- Added `.github/workflows/dzagent-production-health-monitor.yml` with a 15-minute schedule and manual dispatch.
- It checks the live homepage, `/api/system-health`, and `/api/ai-router/health`, requires the native Cloudflare AI binding and at least two available providers, and logs only non-secret health metrics.
- It makes no inference requests and performs no deployments. It will begin running automatically after the workflow is merged into the default branch (`devin/1774405518-init-dz-gpt`).


- Updated NVIDIA request parameters: thinking disabled for Nemotron 3.5 Lightning and Bolt; Ultra uses `reasoning_effort: none`. This prevents hidden reasoning from consuming the free endpoint output budget for ordinary chat.


## 2026-12-04 — OpenRouter free quota conservation and data policy

- Refreshed the OpenRouter free model catalog to current model IDs.
- The automatic `openrouter/free` route makes one request; the explicit free-model route selects one model per request and rotates the starting model on subsequent requests. A failed request no longer fans out across every model, conserving the provider's limited daily quota.
- OpenRouter's Free plan does not include data-policy-based routing. The integration therefore avoids sending an unsupported routing parameter; confidential data should not be sent through free-model endpoints unless their individual provider terms have been reviewed.
- Added regression tests verifying auto-free routing, model rotation, data policy, and one-attempt failure behavior.


- Corrected the Gemini fallback model ID to the official `gemini-3.1-flash-lite` (not the unsupported `gemini-3.5-flash-lite`). Google's official pricing page lists Gemini 3.8 Flash and 3.1 Flash-Lite as free-tier models, with project-specific quotas. Google also states that free-tier content may be used to improve products, so confidential data should not be sent through a free-tier Gemini project.


- Removed deprecated Llama 3.2 3B from the default Cloudflare pool after Cloudflare's November 20, 2026 deprecation notice. The current pool is GLM-4.7 Flash and Gemma 4 26B A4B; both are available on Workers Free and support zero data retention. Both run with thinking disabled for ordinary chat.
- Enabled Cloudflare's `rejectIfBusy:true` option. When the model is temporarily at capacity, the provider returns promptly and the existing fallback chain can answer instead of waiting in a capacity queue.
- Synthetic inference tests passed for both GLM-4.7 Flash and Gemma 4 26B A4B using the connected Cloudflare account.


## 2026-12-04 — Free-plan limits documented

- Cloudflare Workers Free: 100,000 Worker requests/day. Workers AI Free: 10,000 neurons/day shared across all account models; usage above the free allocation fails with a daily-allocation error. The router catches this and falls back.
- OpenRouter Free: 20 requests/minute and 50 requests/day for free model variants on an unfunded account. Failed attempts count toward the daily cap. OpenRouter routes now limit each provider attempt to one model request and rotate on subsequent requests.
- Gemini Free tier provides free tokens for eligible models but has project/model quota and may be restricted by account/region. Google states free-tier content may be used to improve products.
- Existing Worker settings already contain the native `AI` binding and `CF_AI_GATEWAY_ID=dzagent-ai`; no new Cloudflare API token is required for the binding path.


## 2026-12-04 — Azure AI Foundry excluded by user decision

- The user explicitly chose not to use Azure AI Foundry because it may require paid usage. Azure was removed from the active router, provider catalog, admin diagnostics, build test list, and setup instructions.
- The Azure-only test file was deleted. No Azure credentials or deployments are required.
- Keep the provider pool limited to existing configured services and genuinely free/keyless fallbacks. Do not add paid or trial-only services as free capacity.
- This removal is isolated to the unmerged PR branch. No production deployment was made.


## 2026-12-04 — تطوير البحث عن الكتب والتنزيل القانوني

- **الفرع:** `feat/book-finder-agent-20261204`، مبني على رأس PR #164 لتجنب خلط العملين.
- **النطاق:** تطوير مسار البحث الموجود `GET /api/tools/books` دون إنشاء وكيل موازٍ أو تعديل الإجابات المبرمجة.
- **المصادر:** Internet Archive Advanced Search، Gutendex/Project Gutenberg، Open Library؛ كلها بلا API key. تُعرض روابط المصدر عند غياب تنزيل مباشر.
- **التنزيل:** لا يُعرض زر مباشر من Internet Archive إلا إذا كانت بيانات العنصر تشير صراحةً إلى رخصة ملكية عامة أو Creative Commons مع وجود ملف PDF/EPUB عام. Gutendex يعرض صيغ EPUB/TXT التي يوفرها الكتالوج.
- **واجهة المحادثة:** توسيع نية البحث لتشمل أمثلة «كتاب الحيوان»، «قاموس عربي إنجليزي»، «تفسير ابن كثير»، وإضافة مصدر الكتاب والصيغة وحالة الوصول وزر التحميل إلى بطاقة الكتب الحالية.
- **حماية الانحدار:** اختبار نية مستقل `tests/book-search-skill.test.js` مضاف إلى `npm run build`. يجب اجتياز كامل build/TypeScript/Vite قبل الدمج.
- **الحدود:** الخدمات العامة بلا مفاتيح لكنها ليست مضمونة التوفر أو غير محدودة. Open Library قد يعرض استعارة أو معاينة فقط. لا يوجد ضمان أن كل عنوان عربي سيملك ملف تنزيل مباشر.
- **التراجع:** إزالة اعتراض `/api/tools/books` من `workers/entry.js` يعيد استخدام مسار Express السابق؛ إعادة `src/components/DZChatBox.tsx` إلى النسخة السابقة تلغي أزرار التنزيل وتوسعة نية الكتب. حذف `lib/skills/book-search-skill.js` وملف الاختبار بعد إزالة الاستيراد.
- **النشر:** هذا الفرع ليس ضمن فروع نشر Cloudflare التلقائي. لم يحدث دمج أو نشر إنتاجي؛ لا تنشر قبل مراجعة نتائج CI ودمج PR #164 أولاً.


### إضافة وصف موجز للكتاب قبل زر التنزيل (متابعة PR #165)
- تمرير وصف الكتاب الذي يوفره المصدر (Internet Archive metadata/description أو Open Library first_sentence/description) إلى بطاقة الكتب.
- اختصار الوصف إلى جملة واحدة وبحد أقصى 260 حرفاً، مع تنظيف HTML.
- ترتيب البطاقة: العنوان والمؤلف والبيانات، الوصف الموجز، رابط المصدر، ثم زر التحميل المباشر عند توفره قانونياً.
- لا يُختلق وصف عند غياب بيانات موثوقة من المصدر؛ يمكن أن يظهر الكتاب بعنوانه وبياناته مع رابط المصدر فقط.


## 2026-12-04 — حماية الإجابات المبرمجة وتقوية التوجيه والتحقق الديناميكي

- إضافة طبقة توجيه ديناميكية تستخدم `lib/dz-intent-router.js` الموجود مع تحميل كسول؛ لا تنشئ موجهاً منافساً ولا تغير نصوص الإجابات المبرمجة.
- تشغيل الطبقة في مسار البحث الحي والذكاء الاصطناعي العام فقط بعد إتاحة مسارات الإجابات الحتمية والوكلاء المتخصصين للرد أولاً.
- تدقيق روابط المصادر، إزالة التكرار، وقياس النطاقات المستقلة، مع توضيح أن تعدد النطاقات لا يثبت صحة الادعاء وحده.
- إبقاء التحقق الصارم لشاغلي المناصب الحالية كما هو.
- اختبار ترتيب المسارات، النوايا الديناميكية، وحدود الأدلة في `tests/dynamic-router-verification.test.js`.
- التراجع: إزالة استيراد `dynamic-answer-guard.js` من `workers/entry.js` وحذف الاختبار من build وإزالة الملفات المضافة؛ لا حاجة للمساس بأي جواب ثابت.
- لا نشر ضمن PR؛ يتطلب اجتياز CI ثم دمجاً ونشر Worker منفصلين.


## 2026-12-04 — قارئ PDF وتنزيل الكتب داخل DZ Agent

- إضافة `BookAccessPanel` لزر معاينة PDF وزر تنزيل منفصل داخل بطاقة الكتاب.
- قارئ PDF عائم يستخدم `pdfjs-dist` الموجود مسبقاً: رقم الصفحة، العدد الإجمالي، التنقل، التكبير/التصغير وملء الشاشة.
- التنزيل عبر Worker proxy محدود بنطاقات مصادر الكتب، مع دعم Range/206 وشريط تقدم.
- لا تظهر روابط المعاينة والتنزيل المباشرة إلا لملفات Internet Archive التي تحمل بيانات ملكية عامة أو Creative Commons. لا تجاوز للاستعارة أو DRM أو قيود الوصول، وروابط المصدر تبقى كما هي.
- التراجع: إزالة `BookAccessPanel.tsx` و`book-pdf-viewer.css` و`book-file-access.js` والاختبار، واسترجاع تعديلات `DZChatBox.tsx` و`workers/entry.js` و`book-search-skill.js` و`package.json` من commit السابق.
- هذا الفرع غير مدمج وغير منشور؛ يلزم CI ناجح ثم موافقة المستخدم على الدمج والنشر.

## سجل إضافة تصنيفات Elahmad Live TV — 2026-12-04

- الطلب: إضافة بقية تصنيفات صفحة https://www.elahmad.ru/tv/mobile-live-stream/ بعد القنوات الرياضية، مع أعلام الدول/رموز المجموعات، دون تغيير طريقة تشغيل القنوات الحالية.
- التنفيذ في هذا الفرع: إضافة تصنيفات الدول العربية المتبقية، القنوات العربية العالمية، الصومالية، التركية، الإيرانية، الكردية، المجد، الأطفال، رؤيا، روتانا، ART، والقنوات الإضافية. العناصر الجديدة روابط دليل تفتح صفحة التصنيف الأصلية على Elahmad؛ لا ندّعي أنها روابط بث فردية.
- حماية قائمة التشغيل: لا تتغير روابط القنوات الحالية ولا حقول embedType أو embedUrl. الجزيرة والجزيرة مباشر فقط يظلان مشغّلين داخل المحادثة، وقنوات MBC الـ12 تظل روابط خارجية فردية كما في PR #162.
- الشعارات: استُخدمت أعلام/رموز تصنيفية في بطاقات الدليل؛ لم يتم اختلاق روابط صور لشعارات غير متاحة من المصدر في فهرس الصفحة. لا تزال إضافة صور الشعارات الأصلية لكل قناة بحاجة لاستخراج روابط الصور الفعلية والتحقق منها.
- ملاحظة النطاق: هذه الإضافة توسّع تصنيفات الاستعراض عبر صفحات المصدر، وليست إدراجاً فردياً لكل قناة في كل بلد؛ صفحة المصدر تحتوي قوائم كبيرة وروابط بث متغيرة، ويجب التحقق من كل رابط قبل عرضه كرابط تشغيل مستقل.


## إصلاح عزل أحداث قارئ PDF — 2026-12-04

- المشكلة: لمس/النقر داخل معاينة PDF كان يتسرب عبر React portal إلى معالج النقر العام لفقاعات محادثة DZ Agent، فيُنسخ نص الإجابة بدلاً من الاقتصار على التنقل في الكتاب.
- الإصلاح: إيقاف انتشار click وtouchstart وtouchend عند حدود نافذة قارئ PDF، مع إيقاف انتشار النقر على زري السابق/التالي بعد تنفيذ التنقل. تبقى أحداث السحب داخل منطقة العرض فعالة، ولا تتغير خاصية نسخ فقاعات المحادثة خارج القارئ.
- تصحيح تركيب JSX لمنطقة العرض وأزرار التلميح أثناء تعديل معالجات اللمس.
- النطاق محدود إلى `BookAccessPanel.tsx` وهذا السجل؛ لا تغيير في منطق الإجابات أو بقية أدوات DZ Agent.
- يلزم نجاح CI ونشر Cloudflare Worker قبل اعتبار الإصلاح متاحاً على الموقع.


## 2026-12-04 — تنزيل YouTube داخل محادثة DZ Agent

- أُضيف توجيه صريح لطلبات تنزيل فيديو YouTube أو صوته فقط؛ الرابط المجرد يظل ضمن YouTube Insight كما كان، وطلبات البحث عن فيديوهات لا تُحوّل إلى تنزيل.
- الإجابات الثابتة تُفحص قبل مسار التنزيل في Worker وVercel، كما يبقى وكيل Orion Store قبل هذا المسار لمنع الخلط بين طلب تطبيق وطلب تنزيل فيديو.
- أُضيفت بطاقة داخل المحادثة بخياري فيديو وصوت MP3، ولا يُطلب رابط التنزيل إلا بعد ضغط المستخدم على الخيار.
- أُعيد استخدام Cobalt API instances الموجودة في Worker بدلاً من تضمين yt-dlp/ffmpeg أو binaries داخل Cloudflare/Vercel. تحقق الروابط صارم بنطاقات YouTube الرسمية ومعرّف فيديو صحيح، وتُرفض روابط الخروج غير المسموح بها.
- Worker الإنتاجي يمرر تنزيل الملفات عبر cobalt media proxy الحالي مع فحص مضاد لـ SSRF والتحقق من كل redirect hop؛ مسار Vercel يعيد رابط المزود بعد التحقق.
- لا حاجة إلى MEDIA_DOWNLOADER_URL أو DOWNLOADER_API_KEY في هذا التنفيذ لأن الخدمة الحالية Cobalt عامة وموجودة مسبقاً؛ لا تُخزّن مفاتيح في الواجهة.
- حدود معروفة: توافر Cobalt ومصادر YouTube متغير؛ قد يفشل التنزيل لبعض الفيديوهات أو البلدان أو المحتوى المحمي/الخاص. لا يوجد تجاوز DRM أو قيود وصول، ويجب تنزيل المحتوى المملوك للمستخدم أو المصرّح به فقط.
- اختبارات جديدة: تحقق نطاقات وروابط YouTube، اكتشاف نية التنزيل، ورفض SSRF/الروابط غير الآمنة، مع اختبار مزود وهمي. أُضيف أيضاً حد أقصى لحجم جسم طلب Worker (4KB) وطول رابط المصدر (2KB)، مع مهلة قصيرة لكل مزود بديل. طلبات «تحميل تطبيق يوتيوب» تبقى خارج نية تنزيل الفيديو.
- التراجع: إزالة lib/media/youtube-download.js وsrc/components/YouTubeDownloadCard.tsx وtests/youtube-download.test.js، وإرجاع تغييرات Worker وVercel وDZChatBox وCSS وpackage.json وchatgpt.md إلى commit السابق.
- لم يتم تفعيل النشر المباشر من هذا التعديل؛ يلزم اجتياز CI ثم دمج PR والتحقق من Cloudflare Worker deployment.

## 2026-12-04 — فصل معاينة رابط YouTube عن المناقشة والتحليل

- إرسال رابط YouTube وحده يعرض معاينة الفيديو وبياناته فقط؛ لا ينشئ ملخصاً ولا يشغّل التحليل تلقائياً.
- أسفل المعاينة تظهر خيارات تنزيل الفيديو والصوت MP3، وزرا «مناقشة الفيديو» و«تحليل الفيديو».
- استخراج الترجمة النصية والمناقشة مؤجلان حتى اختيار المستخدم؛ مسار المناقشة يعيد استخدام `handleVideoDiscussion` ويعتمد على العنوان والوصف والترجمة المتاحة، مع التصريح بحدود البيانات عند غيابها.
- طلب البحث مثل «فوتوشوب بالفيديو» يبقى في YouTube Insight ويعرض حتى 8 نتائج.
- التغيير محدود إلى Worker/controller/بطاقة المحادثة، دون تغيير Orion Store أو DZTube أو الإجابات الثابتة.
- التراجع: استرجاع الملفات الثلاثة من commit السابق وإزالة هذا القسم من `chatgpt.md`.
- لا تعتبر الميزة منشورة قبل نجاح CI ونشر Cloudflare Worker والتحقق من نسخة الإنتاج.


## 2026-12-05 — توحيد مناقشة وتحليل فيديو YouTube وتحسين نقص البيانات

- دمج الإجراءين في زر واحد: «مناقشة وتحليل الفيديو»؛ يبدأ عند ضغط المستخدم فقط، ولا يتغير سلوك المعاينة التلقائية للرابط.
- تسلسل مصادر المعرفة: ترجمة/CC المتاحة من YouTube (بما فيها الترجمة التلقائية)، ثم التفريغ العام عبر Invidious، ثم وصف الفيديو، ثم العنوان وحده كآخر حل.
- عند غياب الترجمة والوصف، يواصل DZ Agent مناقشة موضوع العنوان بالمعرفة العامة بصياغة صريحة مثل «نظراً لعدم توفر معطيات كافية، لكن حسب عنوان الفيديو…» مع الفصل بين استنتاج موضوع العنوان والمحتوى الفعلي غير المعروف.
- يمنع الادعاء بمشاهدة الفيديو أو نسبة مشاهد/تصريحات/خطوات إليه دون نص يدعمها. يمكن للمستخدم تزويد الوصف أو CC/التفريغ لتحسين الدقة.
- الإضافة محصورة في واجهة YouTube ومسار المناقشة؛ لا تغيير في بحث الفيديوهات ذي النتائج الثماني، التنزيل، Orion Store، DZTube أو الإجابات المبرمجة.
- أضيف اختبار انحدار لحالة توفر العنوان فقط وتعطل الذكاء الاصطناعي، واختبار استمرار سلوك البحث عن 8 نتائج والمعاينة دون تحليل تلقائي.
- التراجع: إعادة الملفات `modules/youtube_insight_module/controller.js` و`src/components/DZChatBox.tsx` و`src/styles/dz-chatbox.css` و`tests/youtube-insight.test.js` و`chatgpt.md` إلى commit السابق لهذا التعديل.
- لم يحدث نشر إنتاجي؛ يلزم نجاح CI ثم دمج PR والتحقق من نشر Cloudflare Worker وفحص `https://dzagent.app`.


## 2026-12-05 — إصلاح عنوان Shorts وسياق المناقشة

- تحسين استخراج عنوان YouTube من وسوم meta حتى لو اختلف ترتيب `content` و`property`، مع الرجوع إلى وسم `title` أو `videoDetails.title` عند الحاجة.
- تثبيت عنوان الفيديو المختار في سياق المناقشة ورسالة البدء، ومنع ظهور شريط «نقاش حول» فارغاً؛ إذا تعذر الحصول على عنوان فعلي تظهر رسالة واضحة بدلاً من فراغ.
- توجيه المناقشة إلى موضوع عنوان الفيديو نفسه، ومنع الانحراف إلى شرح منصة YouTube Shorts ما لم يكن ذلك هو موضوع العنوان فعلاً.
- إضافة اختبار انحدار لرابط Shorts `Mts7_aIKa4c` يحاكي وسم `og:title` بترتيب خصائص مختلف.
- لم يتم دمج PR أو النشر إلى الإنتاج بعد؛ يلزم انتظار CI ثم التحقق من Cloudflare Worker و`dzagent.app`.

## 2026-12-05 — استكمال استخراج عنوان Shorts عبر YouTube oEmbed

- سبب استمرار المشكلة: عند فشل استخراج عنوان صفحة المشاهدة وتعذّر Invidious، كان المسار الاحتياطي يضع عنواناً عاماً «فيديو YouTube»، ثم يمرر هذا النص إلى شريط المناقشة ورسالة البدء.
- إضافة مصدر بيانات مستقل وخفيف عبر YouTube oEmbed لاستخراج العنوان واسم القناة عندما يكون عنوان الصفحة مفقوداً أو عاماً؛ تُدمج النتيجة مع البيانات الموجودة ولا تستبدل الوصف أو بقية البيانات المستخرجة.
- إذا تعذّر oEmbed أيضاً، يبقى النظام صريحاً بأن العنوان غير متاح ولا يخترع عنواناً، ولا يبدأ نقاشاً يدّعي معرفة موضوع الفيديو.
- إضافة اختبار يحاكي تعذّر صفحة المشاهدة ونجاح oEmbed، ويتحقق من ظهور العنوان واسم القناة في بيانات المعاينة.
- التغيير محصور في مصدر بيانات YouTube واختباراته؛ لا تغيير في بحث الفيديوهات ذي النتائج الثماني أو التنزيل أو Orion Store أو DZTube أو الإجابات المبرمجة.
- لم يتم دمج PR أو نشره إلى الإنتاج؛ يلزم اجتياز CI ثم التحقق من Worker وhttps://dzagent.app.

## 2026-12-05 — توحيد مناقشة رابط YouTube ونتائج البحث الثماني

- رابط YouTube المباشر والفيديو المختار من نتائج البحث الثماني يمران عبر معالج المناقشة نفسه (handleVideoDiscussion).
- ترتيب مصادر النقاش موحّد: CC/التفريغ المتاح وترجمته أولاً، ثم وصف الفيديو، ثم عنوانه وحده كحل أخير عند غياب التفريغ والوصف.
- عند اختيار فيديو من نتائج البحث، يستكمل المعالج بيانات الفيديو ومسارات CC من YouTube ثم Invidious عند الحاجة، ويترجم التفريغ إلى العربية قبل تمريره إلى نموذج المناقشة.
- تعديل نص زر المناقشة ليطلب تحليل الفيديو اعتماداً على الأدلة المتاحة وفق ترتيب الأولوية، بدلاً من توجيه النموذج إلى العنوان مباشرة.
- أضيفت اختبارات تثبت ترتيب الأدلة في مناقشة الفيديو المختار من نتائج البحث، مع الحفاظ على اختبار الرجوع إلى العنوان فقط عند غياب المصادر الأخرى.
- لا تغيير على عدد نتائج البحث (8) أو أزرار MP4/MP3 أو وظائف DZTube/Orion Store أو الإجابات المبرمجة.


---

## 2026-12-05 — متابعة إصلاح مناقشة YouTube والتنزيل داخل المحادثة

- **الفرع:** `fix/youtube-link-preview-explicit-discussion`، PR #176 إلى `devin/1774405518-init-dz-gpt`.
- **آخر commit كود/اختبارات معروف عند كتابة هذا السجل:** `72a91e035b4b98f5f453361e11b8237207e7cecb`.
- **الحالة:** PR مفتوح وغير مدمج. لا يوجد نشر إنتاجي لهذا التغيير، ولا يجوز وصفه بأنه وصل إلى `dzagent.app`.
- **تشخيص الاختبارات السابقة:** فشلت سلسلة البناء لأن اختبار ترتيب الأدلة كان يبحث عن عنوان heading غير مطابق للنص الفعلي. تم تصحيح موضعي assertion. أضيف اختبار عنوان عام `YouTube` للتأكد من استبداله بعنوان oEmbed الحقيقي قبل إرسال سياق النقاش.
- **تصحيح عنوان الفيديو:** `handleVideoDiscussion` لم يعد يعيد استخدام `source.title` إذا كان اسماً عاماً للمنصة؛ يعتمد عنواناً صالحاً من بطاقة الفيديو أو صفحة YouTube أو oEmbed، وإلا يصرّح بأن العنوان غير متاح. أضيف العنوان الحقيقي صراحةً إلى قسم سياق الفيديو في system prompt مع منع اعتبار اسم المنصة عنواناً.
- **تصحيح تسليم الملف:** بطاقة التنزيل تستخدم رابطاً من نفس النطاق مع خاصية `download`. Worker يرفق اسماً آمناً وامتداداً مناسباً، ويفرض `Content-Disposition: attachment` بدلاً من فتح ملف الفيديو/الصوت كمشغل inline.
- **قيد مزود التنزيل الذي لم يُحل بعد:** التنفيذ الحالي يعتمد على قائمة Cobalt العامة القديمة. وثائق Cobalt الحالية تقول إنه لا توجد واجهة API عامة مستضافة مسبقاً، وأن الواجهات المستضافة تخضع لحماية/مصادقة؛ ودليل cobalt.directory يعرض مثيلات مجتمع كثيرة تتطلب Turnstile. لذلك لا يمكن ضمان تنزيل MP4/MP3 مجهول ومستقر من Worker دون مزود يصرّح بالاستخدام أو مثيل Cobalt خاص بالمشروع ومفتاحه. لا تضف مثيلات مجتمع عشوائية أو تتجاوز Turnstile.
- **التحقق:** آخر CI مكتمل على commit `1a15479f461c2a30479a686249625f61ad4e797a` فشل عند اختبار جديد بسبب أن test callback استبدل system prompt برسالة اقتراحات لاحقة؛ عُدّل callback في commit `72a91e0...`، لكن لم يظهر بعد تشغيل Actions مرتبط بهذا SHA وقت تحديث السجل. يلزم إعادة تشغيل/تشغيل CI على HEAD الحالي قبل أي دمج.
- **الخطوة التالية الدقيقة:** تحقق من Actions على HEAD `72a91e0...`؛ أصلح أي فشل جديد، ثم احسم مزود تنزيل مصرحاً به قبل اعتبار MP4/MP3 مكتملين. لا تدمج ولا تنشر قبل نجاح الاختبارات وموافقة المستخدم الصريحة.

## YouTube preview PR validation follow-up — 2026-12-05
- Kept all work isolated on `fix/youtube-link-preview-explicit-discussion`; no merge or production deployment was performed.
- Corrected the regression assertion for the resolved YouTube title: the prompt formats the title label in Markdown bold, so the prior assertion incorrectly expected plain text.
- Added `.github/workflows/youtube-preview-pr-validation.yml`, a manual validation workflow that runs the complete `npm run build` regression/type-check/production build sequence and a Wrangler Worker dry-run only. It does not deploy.
- PR #175 and PR #176 overlap in YouTube intent/preview handling. Do not merge both without reconciling their diffs.
- The Render media API has passed its separate authenticated MP4 download smoke test, but it is not yet connected to this Worker. Current `/api/youtube-download` still uses the Cobalt provider/proxy path.
- Before any Render integration, add the existing Render secret value to Cloudflare Worker secrets under `MEDIA_API_SECRET`; never place it in source code, client bundles, logs, or GitHub commits.
- Preserve static response precedence, existing search/image/TTS/Orion/DZTube routes, and YouTube Insight behavior. Do not add yt-dlp or FFmpeg to the Worker/Vercel runtime.


## Render Media API integration (isolated branch)
- Branch: `integration/render-media-api-safe`, based on the exact PR #176 head commit `bf90b629b60bfd63c4015c3f2f29b622a3297e05`.
- Adds a Worker-side MP4 route using Render `POST /youtube/video`; the API secret is read only from Worker environment binding `MEDIA_API_SECRET` and is never returned to the browser.
- Audio downloads remain on the existing Cobalt path. If Render is absent or fails, MP4 downloads fall back to the existing Cobalt provider/proxy.
- Required Cloudflare Worker configuration before enabling: non-secret variable `MEDIA_API_BASE_URL=https://api-for-media-downloading-crbc.onrender.com` and secret `MEDIA_API_SECRET` with the same value as Render `API_SECRET`. Never put the secret in source control, client code, or chat.
- No production deployment, Cloudflare secret write, PR merge, or DZ Agent production change has been performed by this branch work.
- Validation includes `tests/render-media-api.test.js` in the normal build. A successful build validates code paths only; the live Worker integration still requires configuring the Cloudflare variables and a controlled post-deploy download test.


## DZTube download-start UX fix (review branch)
- Branch: `fix/dztube-download-start-after-ready`, based on the Render integration merge commit `a5b434343c0d679a1939869185b8e23030746469`.
- The YouTube download card now attempts to start the same-origin attachment download immediately after the API returns a valid `downloadUrl`.
- The visible manual download link remains available as a fallback if a mobile browser blocks the automatic click; its wording now clearly explains that it is a second-tap fallback.
- This change does not alter API routing, Render credentials, Cobalt provider selection, video search, YouTube analysis, or the player.
- Not merged or deployed. Verify both MP4 and MP3 downloads on Android after review; automatic downloads can be restricted by browser settings, in which case use the visible fallback link.


## YouTube metadata and Render MP3/MP4 follow-up (2026-12-05)
- Treat the Arabic generic platform title `يوتيوب` as unusable metadata, just like `YouTube`, so oEmbed fallback is attempted.
- If the watch-page title remains missing/generic, try Invidious metadata and preserve any usable scraped description, duration, view count, and caption tracks.
- Use a valid preloaded search-card title as a final title enrichment source; never replace a real title with a platform label.
- Route both MP4 and MP3 downloads through the authenticated Render service when `MEDIA_API_BASE_URL` and `MEDIA_API_SECRET` are configured. Render exposes `/youtube/video` and `/youtube/audio`; the Worker proxy validates the expected media content type and keeps the secret server-side.
- Retain the existing Cobalt fallback for either mode. No UI, search, unrelated media providers, or Vercel configuration is changed.


## 2026-12-05 — YouTube Render metadata fallback and mobile download activation

- **Scope:** `Nadirinfograph23/DZ-GPT`, working branch `fix/youtube-render-metadata-and-mobile-download`, based on production HEAD `1bedd274c09ca82285ee5e048c8af42b4fda60e8`.
- **Reported regression:** after PR #180 reached Cloudflare, the user observed no MP4/MP3 download and YouTube preview/discussion title reverted to the generic `YouTube` label.
- **Diagnosis from source review:** the Worker YouTube preview path used page scraping, oEmbed, and Invidious only; the Render service already exposes authenticated `POST /youtube/info` backed by yt-dlp, but the Worker did not call it. The download card opened its attachment only after awaiting an asynchronous prepare request; mobile browsers can block that delayed popup/navigation because the original tap activation has expired.
- **Changes on this branch (not merged or deployed):**
  1. Added `createRenderMetadataRequest()` to `lib/media/render-media-api.js`, keeping `MEDIA_API_SECRET` server-side and targeting the existing `/youtube/info` endpoint.
  2. Injected a bounded (12-second) Render metadata callback from `workers/entry.js` into the YouTube controller. It is used only as a final fallback when scraped/oEmbed/Invidious metadata is missing or has a generic title. It preserves the explicit-link preview-only behavior and does not start captions or AI analysis.
  3. Changed `YouTubeDownloadCard.tsx` to synchronously open its destination tab during the user's tap, then navigate that tab to the same-origin attachment route after the prepare response. The visible retry link remains when popups are blocked.
  4. Added focused tests for authenticated Render metadata request construction and recovery of a real Shorts title from Render metadata.
- **Files changed:** `lib/media/render-media-api.js`, `modules/youtube_insight_module/controller.js`, `workers/entry.js`, `src/components/YouTubeDownloadCard.tsx`, `tests/render-media-api.test.js`, `tests/youtube-insight.test.js`, and this log.
- **Important limits:** source-level reasoning does not prove that the Render service currently succeeds for the user's particular YouTube URL, nor does it prove an MP4/MP3 file downloads on Android. PR checks and a real device test are still required.
- **Deployment safety:** this branch is not one of the production deployment workflow's push branches (`devin/1774405518-init-dz-gpt` or `main`). Do not merge or dispatch a production deployment without the user's explicit release approval. Vercel is not part of this project's production deployment path.

### Next verification
1. Run the PR checks, especially `npm run build`, which includes `tests/render-media-api.test.js` and `tests/youtube-insight.test.js`.
2. Review the complete diff for unintended changes and confirm the PR targets `devin/1774405518-init-dz-gpt`.
3. If checks pass, leave the PR open for the user to review/approve before merge and production deployment.
4. After a separately approved release, test a pasted Shorts URL preview, then MP4 and MP3 download on Android Chrome. Record the exact observed result; do not infer success from the PR or deploy status.


## 2026-12-05 — إصلاح تهيئة Render ومصدر عنوان مناقشة الفيديو

- **التشخيص الإنتاجي:** فحص إعدادات Worker `dzagent` عبر Cloudflare أظهر أن `MEDIA_API_BASE_URL` و`MEDIA_API_SECRET` غير موجودين ضمن bindings الحالية. لذلك كان شرط Render في `handleYoutubeDownloadApi` و`handleRenderMediaProxy` غير متحقق، وكان مسار التنزيل يرجع إلى Cobalt. فحوص نشر SHA وحدها لم تكن تختبر اختيار مزود التنزيل.
- **السبب المرجح للمتغير النصي:** `wrangler.toml` هو ملف إعداد النشر الفعلي، لكنه لم يكن يعرّف `MEDIA_API_BASE_URL` ضمن `[vars]`. أضيف عنوان الخدمة إلى الملف حتى يبقى ضمن إعدادات النشر المصدريّة.
- **السر:** لا يُخزّن `MEDIA_API_SECRET` في المستودع أو ملف Wrangler. يجب إضافته كـ Worker Secret في إعدادات Worker `dzagent` بعد نشر هذا التغيير، ثم التحقق من ظهوره كـ `secret_text` دون قراءة قيمته أو مشاركتها.
- **مناقشة الفيديو:** أضيف تمرير callback metadata الآمن من Worker إلى `handleVideoDiscussion`، بحيث يستخدم yt-dlp من Render إذا كان عنوان بطاقة الفيديو عاماً أو مفقوداً وتعذّر عنوان YouTube وInvidious. لا يبدأ لصق الرابط وحده أي تحليل، وتبقى أولوية CC/التفريغ ثم الوصف ثم العنوان كما هي.
- **الاختبارات:** أضيف اختبار لاستعادة عنوان الفيديو الحقيقي أثناء المناقشة عندما تكون بيانات المصدر عامة. يجب تشغيل `npm run build` واختبارات YouTube قبل الدمج.
- **حدود التحقق:** لا يدّعي هذا التغيير نجاح تنزيل MP4/MP3 فعلياً أو نجاح المناقشة على الهاتف حتى ينجح اختيار Render في الإنتاج وتُختبر الوظائف على الموقع.
- **النطاق:** لا تعديل على DZTube العام أو Orion Store أو بحث الفيديوهات ذي النتائج الثماني أو أي إجابات مبرمجة أخرى.
- **الفرع:** `fix/render-worker-bindings-and-youtube-discussion-metadata`. لم يتم الدمج أو النشر في هذه المرحلة.


## 2026-12-05 — حماية هوية DZ Agent من تعريف مزود النموذج
- **المشكلة المرصودة:** عند إرسال رابط Facebook غير قابل للمعالجة، أعاد النموذج الاحتياطي تعريف نفسه باسم Nemotron/NVIDIA بدلاً من الحفاظ على هوية DZ Agent.
- **التشخيص:** تعليمات الهوية موجودة في system prompts، لكنها وحدها لا تمنع كل مزود من إنتاج مقدمة ذاتية مخالفة. كما أن مسار الإخراج الموحد في AI Router كان ينظّف النص شكلياً فقط ولا يتحقق من ادعاءات الهوية.
- **التغيير المقترح:** إضافة حارس إخراج مركزي يلتقط فقط الردود التي تبدأ بادعاء ذاتي صريح باسم مزود/نموذج خارجي وتصفه بأنه نموذج لغوي/ذكاء اصطناعي، ثم يستبدل هذا الرد برسالة ثابتة بهوية DZ Agent. لا يحظر ذكر أسماء المزودين في سياق معلوماتي عادي.
- **النطاق:** حارس بعد توليد الإجابة داخل AI Router، واختبارات للحالة العربية والإنجليزية وللذكر العادي. لا تغيير في ترتيب المزودين أو مفاتيح API أو توجيه روابط Facebook/YouTube أو الإجابات الثابتة.
- **التحقق المطلوب:** تشغيل اختبار الحارس ومرحلة build الكاملة قبل الدمج. لا يُعدّ الإصلاح منشوراً حتى نجاح نشر Cloudflare.


## 2026-12-05 — توسيع حارس الهوية لصيغ «اسمي» و«تم إنشائي»
- **المشكلة:** ظهر رد «اسمي نيموترون. تم إنشائي من قبل باحثين في إنفيديا» بعد إضافة الحارس الأول؛ الصيغة لم تكن تبدأ بـ«أنا» ولم تتضمن وصف «نموذج لغوي» الصريح.
- **التعديل المقترح:** توسيع كشف المقدمة الذاتية ليشمل «اسمي»، وإضافة صيغ عربية/إنجليزية لادعاء الإنشاء أو التطوير أو التدريب بواسطة مزود خارجي، مع إضافة تهجئة «إنفيديا».
- **الاختبارات:** أمثلة مباشرة للرد المبلغ عنه وصيغ قريبة، مع اختبارات تضمن بقاء ذكر NVIDIA/Nemotron في السياق المعلوماتي العادي دون تغيير، والحفاظ على روابط YouTube بصيغ watch وyoutu.be وm.youtube.com وShorts وembed وmusic.
- **النطاق:** حارس إخراج AI Router واختباراته والتوثيق فقط؛ لا تغيير في مزودي النماذج أو ترتيبهم أو توجيه روابط YouTube أو التنزيل أو التحليل.
- **الحالة:** فرع `fix/identity-guard-arabic-created-by-variant` قيد الاختبار؛ لا دمج أو نشر لهذا الإصلاح حتى الآن.


## 2026-12-05 — إعادة توجيه عمليات YouTube إلى المسار الغني في Worker
- **المشكلة:** مسار البث السريع العام في الواجهة كان يسبق طلب `/api/dz-agent-chat` ولا يستثني عمليات YouTube، فيمكن أن يستهلك رابط الفيديو ويرجع نصاً عاماً بدلاً من استجابة `richType: youtube` التي تعرض المعاينة وبطاقة التنزيل وزر المناقشة والتحليل.
- **الإصلاح:** جعل عمليات الفيديو/YouTube التي يحددها `_isYouTubeDirectOp` تتجاوز مسار البث النصي العام، وتصل إلى مسار Worker المتخصص. بقي استثناء بحث الأطباء كما هو.
- **النطاق:** `src/components/DZChatBox.tsx` واختبار YouTube الحالي والتوثيق فقط؛ لا تعديل في Render أو Cloudflare bindings أو أسرار أو وظائف التنزيل نفسها.
- **التحقق:** أضيفت اختبارات انحدار تؤكد تجاوز YouTube لمسار البث العام وبقاء استثناء الطبيب.


## 2026-12-05 — حماية مسار YouTube من السقوط إلى المحادثة العامة
- **الفرع:** `fix/youtube-worker-fail-closed-routing`، مبني على نسخة الإنتاج بعد PR #185.
- **التشخيص:** تعبير كشف الرابط في Worker كان يحتوي على تهريب غير صحيح للنقطة في `youtu.be`، كما أن فشل مسار YouTube المتخصص كان يُسجَّل فقط ثم يسمح للطلب بالوصول إلى مسار الذكاء الاصطناعي العام.
- **الإصلاح المعزول:** تصحيح كشف `youtu.be`، وإرجاع استجابة YouTube منظمة عند فشل معاينة/معالجة الرابط أو مناقشة فيديو محدد، بدلاً من تمرير الطلب إلى المحادثة العامة. رابط الفيديو وحده يبقى `metadataOnly` ولا يبدأ captions أو تحليل AI؛ المناقشة لا تعمل إلا بطلب صريح.
- **النطاق:** `workers/entry.js` واختبار انحدار YouTube وتوثيق `chatgpt.md` فقط. لا تغيير في تنزيل MP4/MP3 أو Render أو Cloudflare bindings/secrets أو بحث الفيديوهات الثماني أو Orion Store أو DZTube.
- **الحالة:** فرع مراجعة فقط؛ لم يتم الدمج أو النشر إلى Cloudflare.
- **التحقق المطلوب:** تشغيل اختبار YouTube والبناء الكامل وCI على PR قبل عرضه للمراجعة.


## 2026-12-05 — توسيع حارس الهوية لعبارة «كلا، أنا من تطوير NVIDIA»
- **المشكلة المرصودة:** أعاد DZ Agent بعد إرسال رابط YouTube: «كلا، أنا من تطوير باحثين من شركة NVIDIA». الحارس السابق كان يشترط أن تبدأ الإجابة مباشرة بـ«أنا/اسمي»، ولم يتعرف على «من تطوير» بعد مقدمة نفي قصيرة.
- **الإصلاح المقترح في هذا الفرع:** السماح بالتقاط «أنا/اسمي» داخل بداية الرد حتى لو سبقها «كلا/لا»، وإضافة صيغ «أنا من تطوير» و«من تطوير باحثين/فريق/شركة». يظل ذكر NVIDIA أو Nemotron في شرح معلوماتي عادي دون تغيير.
- **اختبارات الانحدار:** إضافة النص الحرفي الذي أبلغ عنه المستخدم وصيغة قريبة، وتصحيح اختبار مطابقة youtu.be ليطابق نقطة حرفية واحدة في تعبير Worker.
- **النطاق:** حارس الهوية واختباراته، اختبار YouTube الحالي، وسجل التسليم فقط. لا تغيير في إعدادات Cloudflare أو Render أو الأسرار أو منطق تنزيل الوسائط.
- **الحالة:** ما زال ضمن PR #186 للمراجعة. لم يتم الدمج أو النشر؛ يجب انتظار نجاح جميع فحوص CI أولاً.


## 2026-12-05 — تكامل TubePull داخل Cloudflare Worker (مراجعة معزولة)
- **سبب الاختيار:** اختبار MCP أثبت أن TubePull جهّز ملف MP4 فعلياً (video/mp4, 7,152,302 bytes)، وأن طلب الصوت أعاد حاوية M4A صحيحة (audio/x-m4a، وتوقيع ISO-BMFF يبدأ بـ ftypM4A). فشل smoke السابق كان بسبب افتراض MP3 فقط، وليس لأن الصوت فارغ.
- **قرار الصيغة:** اعتماد الصوت بصيغة M4A، مع إظهار الاسم والامتداد الصحيحين في الواجهة وعدم تسميته MP3.
- **التكامل المعزول:** إضافة lib/media/tubepull-mcp.js للتواصل مع MCP دون API key أو cookies، والتحقق من أن رابط التسليم HTTPS ومن نطاق ومسار Cloudflare R2 الخاصين بـ TubePull. يطلب Worker الملف ثم يمرّر البث إلى المتصفح من مسار داخلي على dzagent.app؛ لا يُرسل رابط R2 الموقّع إلى الواجهة.
- **المسارات:** POST /api/youtube-download يجهّز رابط DZ Agent داخلياً، وGET /api/dz-tube/tubepull-proxy يجلب الملف ويبثه. بقيت مسارات Render/Cobalt القديمة منفصلة وغير مستخدمة في المسار الجديد.
- **واجهة المستخدم:** تغيير تسمية زر الصوت إلى M4A. لا يرسل Worker معرفات عميل مصطنعة أو مفاتيح؛ يتصل بخطة MCP المجانية المجهولة كما هي.
- **الحماية:** تقييد روابط التسليم إلى *.r2.cloudflarestorage.com/tubepull-delivery/dl/، التحقق من نوع الملف، رفض الاستجابات الفارغة، حد أقصى 500MB، وعدم تمرير Content-Length غير موثوق. لا يدعم استكمال Range حالياً حتى لا يؤدي كل طلب استكمال إلى إنشاء مهمة جديدة واستهلاك حصة إضافية.
- **القيود المعروفة:** الحصة المجانية المعلنة هي 3 تنزيلات خلال 24 ساعة لكل شبكة للاستخدام المجهول؛ وبما أن الطلبات تمر عبر Worker فقد تتشارك حركة DZ Agent الحصة بحسب عنوان خروج المزود. يجب التحقق من سلوك الحصة الفعلي قبل الإطلاق. TubePull يذكر أنه يسجل رابط الطلب والعنوان والصيغة والجودة وعنوان IP والموقع التقريبي والتوقيت ونتيجة الطلب لأغراض الحد من الإساءة؛ يجب إظهار ذلك في سياسة الخصوصية قبل الإطلاق. لا توجد بعد نتيجة اختبار حي للمسار الكامل عبر Cloudflare Worker والهاتف.
- **الملفات:** workers/entry.js, lib/media/tubepull-mcp.js, src/components/YouTubeDownloadCard.tsx, tests/tubepull-mcp.test.js, package.json.
- **الفرع:** feature/tubepull-worker-download-2026-12-05. لا دمج ولا نشر إلى Cloudflare. يجب نجاح build وCI ومراجعة تدفق MP4/M4A قبل طلب موافقة الدمج.

## 2026-12-05 — إصلاح عنوان فيديو YouTube في المعاينة والمناقشة

- **المشكلة:** قد تعيد صفحة YouTube الجزئية عنوان المنصة نفسه (مثل YouTube) بدلاً من عنوان الفيديو، ثم يصل هذا النص إلى بطاقة المعاينة أو شريط سياق المناقشة.
- **الإصلاح:** تم توسيع التحقق من العناوين العامة، ورفض العناوين غير الصالحة القادمة من Invidious والبيانات المسبقة، ثم استخدام «عنوان الفيديو غير متاح» عند تعذر استخراج عنوان حقيقي. كما تم منع Worker وواجهة المناقشة من إعادة عرض اسم المنصة كعنوان.
- **الملفات:** modules/youtube_insight_module/controller.js, workers/entry.js, src/components/DZChatBox.tsx, tests/youtube-insight.test.js.
- **الاختبار:** أضيف اختبار انحدار يغطي عنوان صفحة عام YouTube عند فشل oEmbed، في المعاينة ومسار المناقشة، إضافة إلى تحقق من حماية Worker والواجهة.
- **الحالة:** تغييرات العنوان ضمن PR #190؛ لا تُعد منشورة حتى نجاح الدمج وWorkflow النشر والتحقق من نسخة الإنتاج. لا يوجد ادعاء باختبار بصري على الهاتف قبل إجرائه.

## 2026-12-05 — تنزيل DZTube داخل الصفحة مع شريط تقدم

- **الطلب:** إيقاف فتح نافذة/تبويب جديد عند الضغط على تنزيل الفيديو أو الصوت، وإظهار تقدم التنزيل داخل بطاقة DZTube.
- **التنفيذ في الفرع:** واجهة YouTubeDownloadCard تطلب تجهيز الملف ثم تجلب رابط Worker من نفس النطاق عبر fetch، وتقرأ ReadableStream داخل الصفحة، وتحسب البايتات المستلمة وتعرض شريط تقدم مع النسبة والحجم. عند اكتمال الاستلام تُنشئ Blob وتبدأ حفظه إلى تنزيلات المتصفح دون فتح نافذة جديدة.
- **Worker:** يمرر Content-Length فقط بعد التحقق من أنه عدد صحيح موجب ولا يتجاوز 500MB، حتى تستطيع الواجهة حساب نسبة حقيقية. إذا لم يرسل المزود الحجم، تعرض الواجهة شريطاً متحركاً مع عدد البايتات بدلاً من نسبة مختلقة.
- **الحماية والحدود:** لا يتغير مزود TubePull ولا حدود التحقق الحالية. نهج Blob قد يستهلك ذاكرة الهاتف بقدر حجم الملف تقريباً؛ يلزم اختبار عملي على الهاتف، خصوصاً مع الملفات الكبيرة. لا يوجد ادعاء بأن الاختبار على الهاتف قد تم.
- **الاختبارات:** أضيف tests/youtube-download-progress.test.js للتحقق من عدم فتح نافذة، والقراءة المتدفقة، وشريط التقدم، وتمرير الحجم؛ وأضيف إلى build.
- **الاستكشاف بشأن الحصة:** TubePull MCP المجاني 3 تنزيلات/24 ساعة لكل شبكة عند الاستخدام المجهول. وثائق MeTube مشروع AGPL-3.0 ذاتي الاستضافة ويحتاج خادماً يشغل Docker/yt-dlp؛ ليس خدمة مجانية مستضافة جاهزة، ولا يعمل تشغيل yt-dlp مباشرة داخل Cloudflare Worker. وثائق Cloudflare تذكر 128MB ذاكرة للـ Worker وخطة مجانية بحد CPU 10ms؛ لذلك لا نعتبر Worker نفسه محرك تنزيل/تحويل ذاتي الاستضافة.
- **خيار بديل يستحق تجربة معزولة:** Tunelio يعلن عن 100 رصيد تجريبي لمرة واحدة دون بطاقة، ثم خطة مدفوعة؛ ليس بديلاً مجانياً دائماً، ولم يتم اختباره أو دمجه. TubePull Developer API Sandbox يتيح 50 طلب بيانات وصفية لكن 0 تنزيلات مجانية.
- **قرار الحصة:** لا تدوير معرفات، ولا مفاتيح مصطنعة، ولا توزيع الطلبات على خدمات عامة لتجاوز حدودها. لا تغيير في مزود الإنتاج قبل اختبار موثق وموافقة المستخدم.
- **الفرع:** feature/dztube-internal-download-progress-2026-12-05. PR منفصل؛ لا دمج ولا نشر حتى نجاح CI وموافقة المستخدم.


## 2026-12-07 — تطوير صفحة الإحصائيات /stats

- **النطاق:** `src/pages/DZStats.tsx` و`src/styles/dz-stats.css` فقط، على الفرع `feature/ios-stats-dashboard-2026-12-07` انطلاقاً من HEAD `d79da8ac0cc6ba805234365f8e715ba0db2308c2`.
- **المشكلة:** صفحة الإحصائيات كانت تعتمد على بطاقات بسيطة وتخطيط قد لا يستغل عرض الهاتف جيداً؛ كما كانت تقرأ عداد الرموز دون عرضه، وتستخدم قيمة افتراضية مضللة لعدد المحادثات، وتعدّ أي قيمة تقييم غير up كتقييم سلبي.
- **التغيير:** إعادة تصميم مرن مستوحى من iOS الداكن، مع بطاقات ملخص، إحصاءات الطلبات المحفوظة، آخر 24 ساعة و7 أيام ضمن العينة المحلية، المحادثات والرموز عند توفر العدادات فقط، المواضيع، استخدام الميزات بأعدادها، التقييمات، سجل الطلبات، وآخر نشاط. إضافة مكوّن إحصاءات الزوار الموجود مسبقاً `VisitorAnalyticsCard` مع فصل واضح بين بيانات الزوار والإحصاءات المحلية.
- **دقة البيانات:** لا تُعرض المحادثات أو الرموز كصفر عند غياب العداد؛ لا تُعرض التقييمات غير المعروفة كـ down؛ يوضّح النص أن سجل الطلبات محلي ومحدود بآخر 30 طلباً وأن البيانات قد لا تنتقل بين الأجهزة. زر المسح يمسح الإحصاءات المحلية فقط ولا يمسح بيانات زوار الموقع.
- **الاختبارات:** نجح GitHub Actions في `npm run build` على هذا الفرع (اختبارات الانحدار، TypeScript `tsc -b`، وبناء Vite) ونجح فحص Worker الجاف `wrangler deploy --dry-run`. هذا يؤكد سلامة البناء، لكنه لا يغني عن الفحص البصري على هاتف وشاشة واسعة؛ لم يُجرَ اختبار بصري بعد.
- **النشر:** لم يتم الدمج أو النشر. التغيير معزول في فرع وPR Draft؛ لا تبدّل فرع الإنتاج ولا تنشر قبل موافقة المستخدم الصريحة.


---

## 2026-12-07 — تثبيت مجمّع الأخبار الجزائرية ونافذة قراءة المقال

- **النطاق:** \`Nadirinfograph23/DZ-GPT\`، الفرع \`feature/algeria-news-resilience-2026-12-07\`، نقطة البداية \`9d5bf1c1b7aa9cbffc99dd56ddd9ccc2c340cac9\`.
- **التشخيص:** واجهة البطاقة كانت تنهي طلب الأخبار بعد 7 ثوانٍ بينما مصدر Worker يسمح لكل موجز بـ7.5 ثوانٍ؛ أول زيارة/Cold start كانت تجمع موجزات كثيرة قبل توفر أي ذاكرة، والذاكرة السابقة محلية لنسخة Worker فقط. لذلك قد يظهر empty state رغم وجود مصادر تعمل.
- **اختيار التقنية:** RSSHub (DIYgod/RSSHub، AGPL-3.0) هو مشروع قوي لتوليد موجزات RSS من مواقع متعددة، لكنه خدمة Node مستقلة وليس مكتبة يمكن إدراجها مباشرة في Worker. FreshRSS (AGPL-3.0) يدعم العربية وWebSub وXPath/JSON scraping لكنه يحتاج خادم PHP 8.2+؛ لم ننشئ خدمة استضافة جديدة أو نربط مزوداً خارجياً. بدلاً من إضافة بنية تشغيل جديدة، استُخدمت مكتبات المشروع الموجودة \`fast-xml-parser\` لتحليل RSS/Atom المنظم و\`cheerio\` لاستخراج المقالات؛ وكلاهما موجود مسبقاً في \`package.json\`. \`trafilatura\` قوي لاستخراج المقالات لكنه Python وليس مناسباً مباشرة لبيئة Worker الحالية.
- **مصادر RSS:** أولوية للموجزات الرسمية المباشرة: APS، الإذاعة الجزائرية، الشروق، النهار، الخبر، البلاد. أضيفت بدائل Google News مقيدة بنطاق كل ناشر وباللغة العربية، وتشمل APS والإذاعة وENTV وAL24 وقناة الحياة والشعب والجمهورية والوطنية والفجر وغيرها. لا يوجد بحث عام غير مقيّد يجلب أخباراً غير جزائرية إلى البطاقة.
- **اعتمادية الخدمة:** أضيفت ذاكرة Cache API في Cloudflare لمدة تصل إلى 6 ساعات، مع ذاكرة Worker السريعة؛ تعرض الواجهة آخر نسخة جيدة فوراً وتحدّث المصادر في الخلفية. فشل مصدر منفرد لا يمنع المصادر الأخرى، والنتيجة الفارغة لا تستبدل آخر نسخة سليمة. خُفّض حد كل مصدر إلى 4.2 ثانية، وزيدت مهلة الواجهة إلى 13 ثانية.
- **قراءة المقال:** أضيف المسار \`GET /api/dz-agent/news/article?url=...\` مع allowlist لنطاقات الصحف والقنوات الجزائرية، وفحص رابط التحويل النهائي، واستخراج عنوان المقال وملخصه ونصه وفقراته وتاريخه وصورته واسم الكاتب. أضيفت نافذة قراءة كبيرة متجاوبة، زر إغلاق وEscape، شريط سفلي بأيقونة المصدر، ورابط العودة للمقال الأصلي عند تعذر استخراج النص.
- **الملفات:** \`workers/entry.js\`, \`lib/worker-news-rss.js\`, \`lib/worker-news-article.js\`, \`src/components/DZDashboard.tsx\`, \`src/styles/dz-dashboard.css\`, \`tests/worker-news-endpoint.test.js\`, \`tests/worker-news-article.test.js\`, \`tests/dashboard-news-modal.test.js\`, \`package.json\`, وهذا الملف.
- **الاختبارات على SHA `6c04ffd8afd08038897873273742a0840deb1300`:** جميع GitHub checks السبعة اكتملت `success`، بما فيها `npm run build` واختبارات الانحدار وTypeScript وVite، وCloudflare Worker bundle dry-run. لا يوجد نشر إنتاجي في هذه المهمة.
- **حالة النشر:** لم يُدمج هذا الفرع ولم يُنشر إلى الإنتاج. لا تدمج أو تنشر دون موافقة صريحة لاحقة. لا تغيّر Railway أو إعدادات Cloudflare أو خدمة التنزيل.
- **التحقق المتبقي:** الفحص البرمجي وWorker dry-run ناجحان؛ لم يتم فحص الصفحة بصرياً على هاتف فعلي أو اختبار endpoint الإنتاجي الجديد لأن التغيير لم يُنشر. بعد موافقة المستخدم على الإصدار، يدمج إلى \`devin/1774405518-init-dz-gpt\` وينشر عبر GitHub Actions إلى Cloudflare Worker. تحقق من \`/api/dz-agent/news?limit=20\` ومن \`/api/dz-agent/news/article?url=...\` ثم افحص نافذة القراءة على هاتف حقيقي. لا تدّعِ فحصاً بصرياً حتى يتم فعلاً.


## 2026-12-07 — ربط الأخبار الحية بالمحادثة وتحسين سرعة الاستجابة

- **الأساس المنشور:** PR #198 دُمج بنجاح في الفرع الأساسي، ونجح GitHub Actions run [47937114552](https://github.com/Nadirinfograph23/DZ-GPT/actions/runs/47937114552) بالكامل. اكتمل نشر Cloudflare Worker، ومطابقة `/api/version` و`/version.json`، واختبارات لوحة البيانات والتعريب وبحث YouTube والتحقق من شاغل المنصب.
- **طلب المتابعة:** عندما يسأل المستخدم عن حدث أو خبر آني، يجب أن يبحث DZ Agent عن الخبر ثم يجيب عنه في المحادثة، لا أن يعرض قائمة عناوين عامة فقط.
- **التغيير الجاري على فرع منفصل:** `feature/live-news-chat-context-2026-12-07`.
  - تضييق المسار المباشر لقائمة العناوين ليعمل مع طلبات العناوين فقط؛ الأسئلة التفسيرية عن حدث لا تُختزل إلى قائمة عناوين.
  - إضافة نية إخبارية عربية/جزائرية ودارجة: «ماذا حدث»، «ما آخر تطورات»، «ما الذي يحدث»، «وش صرا»، «هل صحيح»، «تفاصيل الخبر» وغيرها.
  - للأسئلة الحدثية: بحث متوازٍ في Google News RSS وBing News RSS ومثيلتي SearXNG، دون طلب Wikipedia غير الضروري في هذا النوع من الأسئلة.
  - تخزين مؤقت قصير لكل استعلام (90 ثانية) لتقليل زمن تكرار السؤال، مع الاحتفاظ ببيانات الناشر والرابط والتاريخ لتمريرها إلى نموذج الإجابة.
  - تمرير سياق الأخبار إلى AI Router كي يلخّص الحدث، يوضح اختلاف الروايات، ويصرّح بنقص التفاصيل إذا كانت النتائج مجرد عناوين؛ وإذا لم توجد نتائج لا يخمّن.
- **الملفات:** `workers/entry.js`, `lib/worker-live-search.js`, `tests/worker-live-search.test.js`.
- **الاختبارات النهائية:** نجحت مجموعة regression الكاملة، وTypeScript/Vite production build، وCloudflare Worker dry-run على SHA الكود `c9d7e5e48bcc0454c2367a896e815a59cb34326b`. نجحت workflows النهائية `47938879038`, `47938878853`, `47938878842`، كما نجحت ستة workflows أوسع على النسخة السابقة من الكود قبل إصلاح توجيه prompt. لم يُنشر هذا التغيير الإضافي إلى الإنتاج.
- **حدود التحقق:** لا توجد بعد نتيجة اختبار إنتاجي حية لأسئلة الأخبار التفصيلية؛ يجب أن تنجح اختبارات GitHub Actions على رأس الفرع ثم يُراجع PR قبل أي نشر.
- **أول خطوة تالية:** فتح PR Draft، مراجعة فحوص regression وTypeScript/Vite وCloudflare dry-run، ثم طلب موافقة مستقلة قبل الدمج والنشر.


---

## 2026-12-08 — GitHub Programming Engineering Mode (PR #203)

- Added `lib/programming/skill-engine.js`: task classification and programming system guidance for repository analysis, debugging, Android, web and deployment work.
- Integrated the programming guidance into ReAct and Claude-ReAct paths when a user's GitHub OAuth session is connected.
- Added repository selection to the GitHub builder using the authenticated user's OAuth repository list.
- Existing static-site repositories are inspected first; unsupported application manifests are rejected by the static builder instead of being overwritten. Supported updates use a separate `dz-agent/build-*` branch and a Pull Request; the default branch is not modified directly.
- New website repositories are created under the connected GitHub user and may use GitHub Pages for static hosting. Existing repository README files are preserved.
- Android build routes use the connected GitHub identity; existing repositories are not silently reused or overwritten.
- Added workflow-artifact inspection support for verifying generated APK/AAB artifacts.
- Added regression tests and `.github/workflows/programming-agent-ci.yml`.
- Open-source references used as engineering-practice guides (not embedded runtimes): OpenCode (MIT), OpenHands Software Agent SDK (MIT), Aider (Apache-2.0), Cline (Apache-2.0), Capacitor (MIT), and Expo (MIT).
- Safety: no forced pushes, no automatic PR merge, no production deployment from this change. GitHub Pages is static hosting and does not provide a backend/database runtime.
- Validation on PR head `1a295665ab62130d476ff2caaebbe39cf3606775`: programming-specific tests passed; full existing regression suite, TypeScript check and Vite production build passed; related repository CI checks (including Cloudflare Worker dry-run) passed. PR #203 remains open and unmerged pending review/approval.


## 2026-12-08 — GitHub OAuth workflow permission follow-up (PR #203)

- Requested the GitHub OAuth `workflow` scope in addition to `repo read:user`; GitHub documents that this scope is required to add or update GitHub Actions workflow files.
- `/dz-agent/github/oauth-status` now reports granted OAuth scopes from GitHub response headers and explicitly indicates whether `workflow` was granted.
- GitHub Builder displays a non-blocking re-authorization link when the account is connected but the workflow scope is missing. Existing repository listing remains available.
- Existing OAuth sessions may need the user to approve the newly requested scope again. No token is read from the browser or exposed to frontend JavaScript.


## 2026-12-08 — GitHub OAuth rotating-token support (PR #203)

- OAuth authorization now requests `offline_access` in addition to `repo read:user workflow`, allowing GitHub to issue short-lived access tokens with refresh tokens where expiring-token support is enabled.
- The OAuth cookie remains AES-256-GCM encrypted and now stores a versioned session object containing the access token, refresh token, and expiry timestamps. Tokens are never sent to frontend JavaScript or written to logs.
- Existing encrypted cookies containing only a raw access-token string remain readable for backward compatibility.
- The router refreshes an access token shortly before expiry, persists the newly rotated access/refresh token pair, and avoids attaching an expired token to API requests. Transient refresh failures do not erase the existing cookie; invalid refresh responses are handled without clearing a potentially newer cookie from a concurrent request.
- Refresh is performed using GitHub's documented `grant_type=refresh_token` flow. If a refresh token is revoked/expired, the user must reconnect GitHub.
- Security note: the requested `repo` OAuth scope grants broad repository access; users should approve it only when they intend DZ Agent to create and modify repositories. The `workflow` scope is needed to create/update Actions workflow files.
- Validation still required: run PR regression and Worker dry-run checks, then perform a real OAuth connection/refresh test using the user's own GitHub account. No merge or production deployment has been performed.


## 2026-12-08 — Programming-agent write authorization hardening (PR #203)

- Removed the coding-tool fallback to the developer's integration GitHub token. Every ReAct GitHub operation now requires the authenticated user's token; without it, the tool returns a connect-account error.
- Added a repository-default-branch check before file writes, batch commits, and file deletion. Existing-repository edits must target a non-default feature branch; the agent then opens a Pull Request for review.
- Removed branch deletion from the autonomous ReAct tool registry. Existing branches and repositories are not deleted by the agent.
- Added task routing for generic app creation and explicit run/build/test requests.
- Added regression assertions for user-token-only access, feature-branch-only edits, protected default branch, encrypted legacy-cookie compatibility, and rotating OAuth refresh.
- The first CI attempt exposed a literal escaped newline in the new task patterns; corrected the source line breaks and reran CI. Do not treat the earlier failed workflow as a final result.


## 2026-12-08 — Explicit GitHub Actions execution tool (PR #203)

- Added `run_workflow` to the GitHub tool executor and both ReAct tool schemas. It dispatches only existing workflows that expose GitHub's `workflow_dispatch` event, using the connected user's OAuth token and an explicit branch/tag ref.
- The agent is instructed to run workflows only when the user asks for execution, then inspect `get_actions` and `get_workflow_artifacts` before reporting build/test outcomes.
- Added a runtime regression test for dispatch request method, endpoint, ref and accepted response.
- No arbitrary shell execution is claimed inside the Cloudflare Worker; actual project commands run in GitHub Actions runners.


## 2026-12-08 — Legacy GitHub endpoint hardening (PR #203)

- Removed developer-token fallbacks from the legacy GitHub command executor, repository initializer, environment verifier, execution pipeline, and status route; these routes now require the current user's encrypted OAuth session.
- Existing-repository edits in the legacy command executor and execution pipeline reject writes to the repository's default branch.
- The website editor now creates a dedicated `dz-agent/edit-*` branch, commits the generated HTML there, and opens a Pull Request instead of changing the published default branch directly.
- The unified GitHub agent API now rejects direct edits/deletions on the default branch and no longer triggers Vercel production deployments.
- Added regression checks for legacy branch protection, OAuth-only access, and PR-based website editing.
- These changes are still in PR #203 and are not live. Production deployment remains controlled by the existing Cloudflare Worker workflow after an explicitly approved merge.


- Added dedicated intent detection for GitHub repository operations in Arabic and English, including creating a repository and listing the connected user's repositories; repository requests now activate the programming skill and its account/branch safety guidance.


## 2026-12-08 — إضافة مهارة UI/UX العربية وRTL ومراجع التطبيقات القرآنية

- **النطاق:** `lib/programming/uiux-skill.js`, `lib/programming/skill-engine.js`, `tests/programming-skills.test.js` على الفرع `feature/uiux-arabic-design-skill-2026-12-08`.
- **الهدف:** جعل مهندس البرمجة في DZ Agent قادراً على اختيار مكتبات UI/UX وقوالب مفتوحة المصدر مناسبة للمشروع، مع دعم عربي/RTL فعلي، دون إعادة بناء التطبيق أو فرض مكتبة جديدة على المشاريع الحالية.
- **مراجع UI/UX المضافة:** shadcn/ui (MIT، RTL رسمي)، TailAdmin Free Next.js Dashboard (MIT؛ التحقق من نسخة RTL)، Mantine (MIT)، MUI Core (MIT؛ MUI X له ترخيص منفصل)، Ant Design (MIT)، daisyUI (MIT)، Tremor (Apache-2.0)، Lucide (ISC)، Motion (MIT)، React Native Paper (MIT)، Android Compose Samples (Apache-2.0).
- **مراجع القرآن الكريم:** quran_android (GPL-3.0؛ يجب الالتزام بمتطلبات الترخيص عند الاشتقاق والتوزيع)، quran.com-frontend-next (التحقق من الترخيص قبل إعادة الاستخدام)، quran/qf-api-docs (مرجع لتوثيق API؛ مراجعة شروط الاستخدام الحالية).
- **قواعد RTL:** `lang="ar"` و`dir="rtl"`، CSS logical properties، خطوط عربية مناسبة، معالجة النص المختلط RTL/LTR، واختبار القوائم والجداول والرسوم والرموز والواجهات على الهاتف. دعم العربية لا يعني مجرد محاذاة النص إلى اليمين.
- **توقيع الإنتاج:** إضافة نسبة هادئة وقابلة للضبط باسم DZ AGENT في Footer/About/Credits للمواقع والتطبيقات المنتجة. لا توضع العلامة فوق محتوى المستخدم أو الصور أو الرسوم أو النص القرآني. يبقى اسم المستخدم/علامته التجارية هو الأساس، ويمكن تفعيل white-label بطلبه.
- **حماية المحتوى الديني:** عدم تغيير نص القرآن أو تشكيله/رسمه العثماني أو حدود الآيات، والفصل الواضح بين النص والترجمات والتفسير، وإبقاء العلامة خارج نص المصحف. لا نسخ تلقائي من مستودعات لا تسمح شروطها بذلك.
- **اختبارات الانحدار المضافة:** كشف نية UI/UX بالعربية والإنجليزية، وجود مراجع المكتبات، تعليمات RTL، علامة DZ AGENT، واحتياطات القرآن وGPL. أضيفت إلى `tests/programming-skills.test.js` الموجود بالفعل ضمن أمر البناء.
- **التبعيات:** لا حزم npm جديدة؛ المراجع Catalog/Guidance فقط، ويختار الوكيل ما يلائم التقنية والترخيص بدلاً من تثبيت كل المكتبات.
- **التحقق:** تم إنشاء الفرع من `feature/github-programming-engine-2026-12-08`، وأضيفت الملفات/التعديلات عبر commits مستقلة. لم يتم بعد إثبات نجاح GitHub Actions أو اختبار بصري أو نشر الإنتاج.
- **أول خطوة تالية:** مراجعة diff، تشغيل GitHub Actions على الفرع، إصلاح أي فشل، ثم فتح/تحديث PR مستقل. لا دمج ولا نشر إلى الإنتاج دون موافقة المستخدم الصريحة.


### متابعة تحقق PR #204 — 2026-12-08

- **مشكلة CI الموروثة:** أول تشغيل لـ `Programming Agent Regression` وصل إلى `npm run build` ونجح اختبار مهارات البرمجة وUI/UX الجديد، ثم توقف بسبب apostrophe غير مهرب داخل نص assertion في `tests/github-programming-builder.test.js` (رسالة تحتوي `user's`). لم يكن الخطأ من وحدة UI/UX.
- **الإصلاح:** استبدال delimiters للنص إلى double quotes دون تغيير منطق الاختبار. commit: `82cd91c39a72f62a4f02095f452f7132a26e995f`.
- **إعادة التحقق:** بدأ تشغيل جديد لـ `Programming Agent Regression` رقم 82، run ID `48045239377`. حالته عند التسجيل `in_progress`; لا تُعلن نجاح البناء قبل ظهور النتيجة النهائية.
- **ملاحظة Vercel:** حالة Vercel السابقة أظهرت `build-rate-limit`، وهي منفصلة عن GitHub Actions ولا تثبت فشل اختبار الكود.


### متابعة CI وتصحيح توافق OAuth — 2026-12-08

- انتهى تشغيل GitHub Actions رقم `48051526459` بالفشل في اختبار `github-programming-builder` قبل تشغيل بقية مجموعة الاختبارات والبناء.
- السبب المثبت من سجل CI: اختبار قديم كان يتوقع نطاق OAuth الحرفي `repo read:user workflow`، بينما مسار OAuth الحالي يطلب `repo read:user workflow offline_access` لتفعيل تجديد الجلسات. كان الاختبار يحتوي أيضاً على assertion أحدث يتحقق من النطاق الصحيح، لذلك أزلنا فقط assertion القديم المتعارض وأبقينا اختبار النطاق الحالي.
- التغيير محصور في `tests/github-programming-builder.test.js`، commit: `d70ed77bc2b2f8140fda3428117bbb9735be7ab3`. لم نغيّر منطق OAuth أو الصلاحيات أو التوكنات.
- مقارنة الفرعين أظهرت أن فرع UI/UX متأخر عن فرع محرك GitHub بcommit واحد ومتقدم بسبعة commits. يجب إعادة فحص المقارنة وCI بعد التعديل؛ لم يتم الدمج أو النشر.
- صفحات `/web-builder` و`/my-projects` موجودة بالفعل في المشروع. الفحص الأولي يبين أن الحفظ الحالي يستخدم `localStorage` على الجهاز ويحفظ `htmlCode` فقط، لذلك لا ينبغي وصفه بعد بأنه حفظ سحابي أو حفظ مشروع كامل متعدد الملفات. المرحلة القادمة ستفحص مولّد Web Builder ومساراته قبل توسيعه مع الحفاظ على استقلاله عن GitHub.
- روابط الموقع الحي لم تكن قابلة للفحص من أداة التصفح في هذه الجلسة؛ لم يتم إجراء اختبار إنتاجي للصفحات.

### فصل Web Builder عن GitHub وتحسين تصدير المشاريع — 2026-12-08

- **الاستقلال عن GitHub:** `/web-builder` يواصل إرسال طلبات البناء إلى `/api/dz-agent-chat` مع `source: 'web-builder'`، ولا يحتاج OAuth أو مستودع GitHub لإنشاء الموقع. ركن `/github-agent` يبقى مساراً منفصلاً لأعمال المستودعات والـ commits والـ PRs.
- **إعادة استخدام المهارات:** أضيف استدعاء `buildUIUXSystemPrompt({ taskType: 'web' })` إلى إنشاء الموقع وإعادة بنائه من رابط. بذلك يستفيد Web Builder من تعليمات التصميم المتجاوب وRTL والعربية وفحص التراخيص ونسبة DZ AGENT دون تحويله إلى GitHub Builder.
- **مشاريعي:** الحفظ الحالي في `DZMyProjects` محلي على متصفح الجهاز عبر `localStorage` ويحتفظ بنسخة HTML. أضيف تصدير ZIP من بطاقات المشاريع ومن نافذة المعاينة، ويحتوي حالياً على `index.html` و`README.md`. لا ندّعي أن التخزين سحابي أو متزامن بين الأجهزة.
- **فحص الكود:** تبويب كود HTML كان موجوداً في Web Builder قبل هذه التغييرات، وتم الحفاظ عليه. خيار ZIP الموجود في Web Builder نفسه محفوظ أيضاً.
- **اختبار جديد:** `tests/web-builder-isolation.test.js` يتحقق من أن Web Builder يستخدم المهارة المشتركة، يحتفظ بمصدره المستقل، ولا يستدعي GitHub OAuth/API، وأن My Projects يصدر ZIP. أضيف إلى `test:programming-skills` وإلى مسار build.
- **فشل CI إضافي موروث من تحديث فرع محرك GitHub:** اختبار حماية الفرع الرئيسي كان يتوقع رسالة قديمة `Direct edits to the default branch are disabled`، بينما المنفذ الحالي يعيد `Create a feature branch before changing repository files.` تم تحديث assertion فقط ليتحقق من الرسالة الحالية التي تعني رفض الكتابة المباشرة على الفرع الافتراضي.
- **Commits المرحلة:** Web Builder UI/UX `ec88b1576104fbdbce134a9b5769a0dc18841a72`؛ ZIP مشاريعي `619a8c42ceb87fd54721e9f27df2fc7b5c48aa01`؛ اختبار العزل `c737ae0c09ff6e343ab19ab19fd0ade80d7b1460`؛ تحديث اختبار الحماية `7ea5a26eb168013c1304705808c750962072300b`؛ آخر تحديث package scripts `7648404ee9f533c4461c833b38062d037d07ad6b`.
- **التحقق:** بعد تصحيح الاختبارين، بدأت GitHub Actions runs للأحداث الأخيرة؛ لا توجد نتيجة خضراء نهائية بعد. لم يتم الدمج أو النشر.

### اكتشاف مستودعات GitHub المفتوحة المصدر وقت الحاجة — 2026-12-08

- أضيفت `search_repositories` إلى `lib/tools/github-tools.js` وتسجيل `GITHUB_TOOLS`، مع تمرير توكن OAuth الخاص بالمستخدم المتصل فقط. تدعم الاستعلام، الترتيب حسب النجوم/التحديث/التفرعات، وحد أقصى 10 نتائج.
- تعيد الأداة اسم المستودع ووصفه ورابطه واللغة والنجوم والتفرعات وSPDX license وآخر push والفرع الافتراضي والمواضيع. وجود حقل license في نتيجة البحث ليس بديلاً عن فتح LICENSE وREADME والتحقق من الشروط الحالية قبل نسخ أو تثبيت أي كود.
- أُضيفت الأداة إلى مخططي ReAct وClaude ReAct، وأُضيفت تعليمات لمحرك البرمجة ومهارة UI/UX لاستخدامها عند عدم كفاية قائمة المراجع الثابتة، ثم فحص الصيانة والتوافق والأمان والترخيص قبل إعادة الاستخدام.
- أُضيف اختبار بمحاكاة GitHub Search API للتحقق من استخدام endpoint والنتائج وبيانات الترخيص، واختبارات للتحقق من تسجيل الأداة في مساري الوكيل.
- إصلاح توافق TypeScript: استيراد مهارة UI/UX المشتركة من Web Builder كشف غياب تعريف TypeScript لملف JavaScript؛ أضيف `lib/programming/uiux-skill.d.ts` دون تغيير تنفيذ المهارة.
- Commits البحث الحي: `1e3877603073744c62d24e3f17223ba63f72416c`؛ ReAct `e19bf239a6d2e57ff4dc1265050fc11e09a38cd4`؛ Claude ReAct `38bac8e5dce0890245e3885c2339611afef301f5`؛ توجيهات محرك البرمجة `3f0e5bff3ef24c99facb2a6b11ed1261b7845895`؛ توجيهات UI/UX `3d891e208357b3e9911466f39e852a9a782eaff9`؛ الاختبارات `e6a2f03ada172ded4a8e4036f289f6b9926b7f33`؛ تعريف الأنواع `701d140fa2cd795a62dc4fb891b7422d05d624ac`.
- التحقق الحالي: الاختبارات المتخصصة نجحت في تشغيل سابق شمل UI/UX وGitHub builder وWeb Builder isolation. فشل البناء الكامل بعد ذلك بسبب TypeScript declaration، وقد عولج بإضافة ملف .d.ts. تشغيل CI جديد للـ HEAD `701d140fa2cd795a62dc4fb891b7422d05d624ac` رقم `48053608415` في حالة queued؛ لا تُعلن النتيجة النهائية حتى يكتمل.
- PR #204 ما زال Draft ومرتبطاً بفرع محرك GitHub كـ base. لا دمج ولا نشر إنتاجي.

### فصل صلاحيات اكتشاف GitHub بين المسارين — 2026-12-08

- لأن Web Builder يستخدم مهارة UI/UX المشتركة لكنه مستقل عن GitHub، أضيف الخيار `allowGitHubDiscovery` إلى `buildUIUXSystemPrompt`. محرك البرمجة يبقيه مفعلاً افتراضياً ويستطيع استعمال `search_repositories` عبر جلسة GitHub المتصلة؛ أما Web Builder فيمرر `allowGitHubDiscovery: false` في مساري إنشاء الموقع وإعادة بنائه من رابط، وتُحقن تعليمات صريحة بعدم طلب OAuth أو أدوات GitHub.
- أضيف اختبار عزل يتحقق من تمرير هذا الخيار في المسارين، مع إبقاء فحص عدم وجود أي اعتماد مباشر على GitHub API/OAuth داخل صفحة Web Builder.
- أثناء CI ظهر خطأ اقتباس apostrophe في نص التوجيه الجديد؛ تم تصحيحه بصياغة لا تحتاج apostrophe في commit `fccc4d06ab9565dfe37e3b96efbb032e2812c2e2`. لا نعتبر CI أخضر حتى يكتمل تشغيل HEAD النهائي بعد هذا التصحيح.
- PR #204 ما زال Draft؛ لا دمج ولا نشر.

### توجيه طلبات البحث عن مستودعات إلى وكيل البرمجة — 2026-12-08

- أضيفت أنماط عربية وإنجليزية لاكتشاف طلبات البحث عن مستودعات GitHub ومكتبات/قوالب مفتوحة المصدر، بحيث تدخل وضع البرمجة وتستخدم `search_repositories` بدلاً من أن تبقى في الرد العام.
- أضيفت اختبارات لعبارات مثل «ابحث عن مستودعات GitHub مفتوحة المصدر لدعم RTL» و«Find open-source GitHub repositories for Arabic UI». commits: `660947cbabb65c54c8e0388336e765791d5e7400` و`37f57b3e2030298d80ac514d7d849f6505658909`.
- آخر CI مكتمل حتى الآن ليس على HEAD النهائي. التشغيل `48053904756` يفحص commit `fccc4d06ab9565dfe37e3b96efbb032e2812c2e2`، ويجب انتظار تشغيل أحدث للـ HEAD بعد تغييرات intent هذه قبل اعتماد النتيجة.

### آخر حالة تحقق قبل التسليم — 2026-12-08

- أُصلحت أخطاء تنسيق النص في مصفوفة تعليمات UI/UX التي كشفها CI (سطر التوجيه الشرطي وسطر فحص التراخيص). آخر كود على الفرع هو `a55ccb30f4cce00729814a97f6d8bf85a04e91b5`، وآخر PR head وقت التحديث هو نفسه.
- GitHub Actions run `48054205529` يفحص هذا الـ head، وحالته حالياً `in_progress` في خطوة تثبيت التبعيات؛ لم تبدأ بعد خطوات فحص JavaScript والاختبارات والبناء النهائي. لا تعتبر هذه المرحلة خضراء قبل اكتماله.
- PR #204 ما زال Draft، و`mergeable: true` حسب آخر قراءة. لم يتم دمجه ولم يتم نشر أي شيء إلى dzagent.app.

### تصدير Web Builder كمشروع متعدد الملفات — 2026-12-08

- أضيف `src/lib/web-project-export.js` وملف تعريف TypeScript. يبني الأرشيف من HTML المولّد ويستخرج CSS وJavaScript inline إلى ملفات مستقلة، ويحدّث `index.html` ليربطها من `assets/`. تبقى المعاينة في Web Builder مبنية على HTML الأصلي لضمان عدم تغيير العرض الحالي.
- يحافظ التصدير على ترتيب كتل JavaScript ويفصل classic scripts عن module scripts إلى ملفات مرتبة، ويتجنب تغيير semantics الخاصة بـ `type=module`. إذا لم توجد كتل inline لكنه وصل CSS/JS منفصل من API، يضيف روابطها إلى HTML shell.
- يمكن تضمين ملفات إضافية من `data.files` أو من بيانات المشروع المحفوظة، مع رفض المسارات المطلقة و`..` والمسارات غير الآمنة لمنع ZIP path traversal.
- وسّعت `BuildResult` و`SavedProject` لتخزين `cssCode` و`jsCode` و`files` الاختيارية، ومررتها عبر الحفظ التلقائي، الحفظ اليدوي، الاستعادة من My Projects، وتصدير ZIP من Web Builder وMy Projects. المشاريع القديمة التي تحتوي HTML فقط تظل مدعومة.
- أضيف `tests/web-project-export.test.js` لاختبار استخراج CSS، ترتيب classic/module scripts، ملفات إضافية، ومنع traversal. أضيف إلى `test:programming-skills` و`build`.
- Commits: helper `f68bee48ea4dff13ec0e6bab24c58dabc7499105`؛ types `0a1d41b8cc5f0f1611edc4d1ecf75145c3390c30`؛ ربط Web Builder `462a0be0957127715ca1b9fa812c9b347000fa43`؛ My Projects `4cbb3f5dcab7d993c648460a8bfe3c97a4e433a9`؛ test `29eab911701f15781a38060813cefaabb2572347`؛ package scripts `0a0a1023e4fa90e06ef182973638f4564c12ca55`؛ الحفاظ على module ordering `267d8f99f91e72a40f578340692e99925cab9da2`؛ tests update `abfa6e7e2e6cd0c66d69b7d760ea6150d54c18cc`؛ دمج تصحيحات base في test `d6767c7d6b9e2265564a00b73c616e43cddf9025` وpackage `fd6905d163fc02c3c49d0f09c8517ab9e1675a24`.
- PR #203: إصلاح assertions الخاصة برسالة حماية الفرع الافتراضي وOAuth scopes؛ آخر HEAD `2566c4ed071c62df92556239bdbdd579080015e6` واجتازت كل فحوصه الثمانية بنجاح.
- PR #204: بعد دمج تعديلات قاعدة الفرع داخل اختباراته وpackage scripts، عادت `mergeable: true`. آخر HEAD `fd6905d163fc02c3c49d0f09c8517ab9e1675a24`; CI `48066253233` لا يزال قيد التنفيذ وقت كتابة هذا السجل.
- لا دمج ولا نشر إنتاجي. Web Builder ومشاريعي لا يزال حفظهما محلياً في المتصفح؛ هذا التحديث لم يضف مزامنة سحابية أو backend persistence.

### تحسين استعراض ملفات المشروع وإصلاح اختبار التصدير — 2026-12-08

- أصلح اختبار العزل الذي كان يفحص تنفيذ ZIP داخل `DZMyProjects.tsx` بعد نقل منطق إنشاء بنية ZIP إلى `src/lib/web-project-export.js`. أصبح الاختبار يقرأ helper الصحيح ويتحقق من `index.html` وCSS وJavaScript ومسارات الملفات الآمنة. commit: `bec2bf056d00d509653fc5ef9b1d3a3c3a5a521e`.
- حسّنت تبويب الكود في Web Builder ليعرض قائمة ملفات المشروع الناتجة من `buildWebProjectFiles` (HTML وCSS وJS والملفات الإضافية) ويتيح اختيار كل ملف ونسخ محتواه بدلاً من عرض HTML وحده. commit: `5848b57ca9e98d057d3419a193bb49153e130bc2`.
- أضيفت اختبارات تؤكد أن تبويب الكود يسرد الملفات، وأن اختيار الملف يغيّر الملف المعروض، وأن زر النسخ ينسخ الملف المختار. commit: `dec1675330d92772b0ac1ac49bcf77ad4892df7c`.
- PR #203: جميع فحوصاته المرتبطة بالـ HEAD `2566c4ed071c62df92556239bdbdd579080015e6` ناجحة (بما فيها Programming Agent Regression وفحوص DZ Tube وLive TV والرياضة والبيانات). ما زال Draft ولم يدمج.
- PR #204: إصلاح اختبار ZIP جعل فحوص البرمجة المتخصصة تنجح على commit `bec2bf056d00d509653fc5ef9b1d3a3c3a5a521e`، لكن فحص build كان ما يزال جارياً وقت التسجيل. تشغيل جديد على آخر HEAD مطلوب لاعتماد كل التغييرات.
- مقارنة PR #204 مع قاعدته أظهرت تباعداً: الفرع الأساسي تقدّم 4 commits بعد نقطة التفرع، والفرع الحالي متقدم 53 commits. لم أجرِ rebase أو merge أو تغيير base لأن ذلك يحتاج معالجة آمنة للتباعد وتفادي فقد تغييرات الفرع الأساسي.
- لا دمج ولا نشر إنتاجي. التخزين في صفحة مشاريعي يبقى localStorage في المتصفح، وليس تخزيناً سحابياً.

### مراجعة أنواع عارض ملفات Web Builder — 2026-12-08

- أضيف تصريح نوع صريح `Record<string, string>` لقائمة ملفات المشروع المعروضة لتفادي التباس TypeScript بين الخريطة الفارغة وخريطة الملفات عند فهرستها باسم الملف. commit: `4218eede27f1e283504455d9f716c96d8773dbd8`.
- CI على commit `dec1675330d92772b0ac1ac49bcf77ad4892df7c` اكتمل بنجاح. CI على commit `a448bede1064bf506a08cd4b305b926aaa3f1213` اجتاز syntax والاختبارات المتخصصة، والبناء الكامل كان جارياً وقت الفحص. تشغيل أحدث على commit `4218eede27f1e283504455d9f716c96d8773dbd8` بدأ، ولا يعتمد اكتمال البناء إلا بعد نتيجة هذا التشغيل.


### محرر الكود المباشر وحفظ التعديلات في Web Builder — 2026-12-08

- تطوير تبويب ملفات المشروع ليصبح محرراً قابلاً للكتابة، مع الإبقاء على قائمة الملفات والنسخ للملف المحدد. يمكن تحرير `index.html` و`assets/styles.css` وملفات JavaScript والملفات الإضافية التي يولدها المشروع.
- ربط تحرير HTML/CSS/JS والملفات الإضافية بكائن المشروع الحالي، وإعادة تجهيز معاينة `srcDoc` بعد كل تعديل عبر `buildWebPreviewHtml` لحقن CSS وJavaScript المحليين في المعاينة بدلاً من الاعتماد على مسارات ملفات نسبية غير متاحة داخل iframe.
- إضافة زر «حفظ التعديل» إلى المحرر، وتحديث المشروع المحفوظ نفسه بواسطة معرف المشروع بدلاً من إنشاء نسخة مكررة عند كل حفظ. عند إنشاء مشروع جديد أو استنساخ موقع، يتم تصفير هوية المشروع السابق لمنع الكتابة فوق مشروع تمت استعادته.
- الإبقاء على النسخ من الملف المحدد، حفظ المشروع محلياً في المتصفح، تصدير ZIP، وميزة المعاينة. لا يوجد ربط GitHub مطلوب في Web Builder.
- إضافة اختبارات لمعاينة CSS/JavaScript، تحرير الملفات، حفظ المشروع الحالي، واستمرار عزل Web Builder عن OAuth GitHub.
- commits التنفيذ: `6e3cf84b0d78ee680d47aa51e93d8050cb1b4e22`, `7437e247f9e531a13771e5ac22396f7834ecccc3`, `e934d00777eb56dadea21bcba935b6ab29abc357`, `13f10ed5219937d22a17ecd8a087d66725347ef0`, `87a779ac7043f4c487670281c08606744e7e0b03`, `a647085c0ee00dcf7aed73250a0dc05688298d2b`, `5625b95f0dc5f5a49c0b757245f13a8d718c5d64`, `9de7d053303b51604e07c6a8d284859c28d0425b`, `606b41870bb1deb254742bdd6fe94dc6d0d0ff65`, `41ade2bc5847e7a97a3fa30c27b3f83712bfa271`, `ecb3cae4367f6e51304dd0efb9f5e09aaab6aa03`, `d36f2fdec6984e4fdcbcd0fe63a07d170729172b`.
- فشلا CI على commits أقدم بسبب assertion regex غير صالح في اختبار المعاينة؛ تم استبداله بفحوص `includes` مباشرة. آخر CI على HEAD الحالي `d36f2fdec6984e4fdcbcd0fe63a07d170729172b` قيد التنفيذ، ولا تعتبر الميزات مجتازة نهائياً حتى يكتمل regression + type-check + production build.
- محاولة Vercel Preview على HEAD الحالي رجعت حالة rate-limit: `Deployment rate limited — retry in 24 hours`. هذا ليس فشل GitHub Actions ولا نشر إنتاجي. لم أقم بدمج PR #204 أو نشره؛ ما زال Draft.
- تظل بيانات «مشاريعي» مخزنة في `localStorage` على الجهاز/المتصفح نفسه، وليست مزامنة سحابية. لا تغييرات على DZTube أو الأخبار أو الصحة أو الرياضة.


### إصلاح فحص TypeScript لمعاينة Web Builder — 2026-12-08

- كشف CI على commit `51bf4f2389c53242f4deabaa20806b7ddcf85364` أن TypeScript لا يرى export الجديد `buildWebPreviewHtml` من ملف JavaScript عند فحص TSX، رغم أن اختبار Node يستطيع استيراده.
- أضيف helper typed مستقل `src/lib/web-project-preview.ts`، وتم تحويل استيراد واجهة Web Builder إليه، مع إبقاء helper JavaScript والاختبارات الحالية متوافقة.
- أُصلح تركيب regex الخاص باستبدال ملفات JavaScript داخل المعاينة.
- آخر CI على commit `51bf4f2389c53242f4deabaa20806b7ddcf85364` فشل في TypeScript بسبب export helper؛ تشغيل جديد مطلوب على التغيير typed قبل اعتماد البناء.


### اعتماد محرر Web Builder وإخفاء نطاق Vercel القديم — 2026-12-08

- بعد فشل TypeScript على export JavaScript، نُقل helper المعاينة إلى ملف TypeScript مستقل `src/lib/web-project-preview.ts`، وأصبح TSX يستورده مباشرة. بقيت اختبارات helper JavaScript في مكانها.
- CI على commit `a060abea1db49eb47663eaf5f8b069a9368e8146` اكتمل بنجاح: Install dependencies، server syntax، programming regression، complete test suite، type-check وproduction build. لا يوجد فشل برمجي في هذا التشغيل.
- PR #204 ما زال Draft ولم يدمج ولم ينشر إلى الإنتاج. أي commit توثيق لاحق لا يغير ملفات التطبيق؛ آخر كود خضع لفحص أخضر هو `a060abea1db49eb47663eaf5f8b069a9368e8146`.
- طلب إخفاء الموقع القديم عولج على مشروع Vercel القديم فقط: المشروع `dz-gpt`، ID `prj_HxCYjJS18MnAX0M9Qp57OhY0rfC5` ضمن فريق `nadirinfograph23s-projects`. تم ضبط Vercel Authentication / SSO Protection إلى `deploymentType: all`، وأكدت قراءة المشروع بعد التغيير أن `enabled: true` و`deploymentType: all`. هذا يقيد الوصول إلى كل deployments التابعة للمشروع القديم بحساب Vercel مخوّل، بدلاً من النطاقات المسموح بها علناً.
- المشروع القديم كان أصلاً `live: false` وآخر deployment حالته `ERROR`. بقي النطاق `dz-gpt.vercel.app` مرتبطاً بالمشروع، ولم أحذف المشروع أو النطاق أو بياناته؛ الإخفاء هنا حماية وصول وليس حذفاً نهائياً.
- تحققت من `dzagent.app` منفصلاً: أسماء خوادمه `evelyn.ns.cloudflare.com` و`margo.ns.cloudflare.com`، ولا توجد project-domain associations له ضمن فريق Vercel الذي فُحص. لم أغيّر إعدادات هذا النطاق أو Cloudflare أو الموقع الحي.

### تحديث DZ Media إلى Puter.js وثيم Higgsfield — 2026-12-08

- استبدال قائمة مزودي الصور القديمة في واجهة التوليد (Pollinations/Turbo/Stable Horde/Perchance/Raphael/FreeForAI وغيرها) بقائمة حديثة عبر Puter.js: Gemini 3 Pro Image، GPT Image 2.6 Flare، Grok Imagine 2.0، FLUX.2 Pro، Ideogram 4.5، Seedream 4.5، وFLUX.2 Klein 9B.
- نقل طلب التوليد من مسارات Worker القديمة إلى `puter.ai.txt2img()` في المتصفح، مع تحميل SDK عند الحاجة ودون تخزين مفاتيح API.
- إضافة اختيار جودة مع تحويل الإعدادات بما يناسب نماذج Gemini/OpenAI/xAI/Seedream/FLUX، وإضافة حقول عرض وارتفاع مخصصة (256–3840) مع نسب أبعاد جاهزة.
- إعادة تصميم مولّد الصور بثيم داكن مستوحى من Higgsfield ولمسات ليمونية وتخطيط متجاوب للهاتف.
- الإبقاء على تبويب البحث عن الصور ومساراته كما هي؛ التغيير يخص مولّد الصور فقط.
- تنبيه وموافقة صريحة قبل كل عملية توليد: Puter يعمل بنموذج User-Pays، والتكلفة والحصص تختلف حسب النموذج وحساب المستخدم؛ لا نعد بأن كل النماذج مجانية أو بلا حدود.
- التنفيذ على الفرع `feature/dz-media-puter-higgsfield-2026-12-08`. لم يتم الدمج أو النشر؛ يلزم CI واختبار توليد فعلي عبر متصفح بعد الدمج.
- ضبط تحويل مستويات الجودة وفق حدود كل مزود؛ Grok Imagine يستخدم `auto` بدلاً من إرسال قيمة `high` غير مدعومة. تم تعديل التوثيق مع آخر مراجعة للواجهة.

- أضيف `tests/dz-media-puter.test.js` إلى أمر `npm run build` للتحقق من دمج Puter.js، قائمة النماذج الجديدة، موافقة التكلفة، ومقاييس الصور، والتأكد من أن واجهة التوليد لا تستدعي مسارات المحركات القديمة.

- تم تصحيح محددات اختبار Puter لتطابق استدعاء `window.puter!.ai!.txt2img` والتحقق من عدم استدعاء endpoints القديمة.

- اختبارات عدم استخدام واجهات التوليد القديمة أصبحت assertions مباشرة على المسارات، لتفادي أي التباس في regex داخل Node.js.


### تحسين الحصة المجانية والكريديت في DZ Media — 2026-12-08

- كان هناك اقتراح أولي لاكتشاف نسخ صور `:free`، لكنه ألغي بعد مراجعة التوثيق لأن كتالوج `listModels()` مخصص لنماذج المحادثة وليس الصور.
- إضافة قراءة `puter.auth.getMonthlyUsage()` وعرض الحصة الشهرية المتبقية والإجمالية عندما يكون المستخدم مسجلاً، مع توضيح أنها بيانات حساب Puter بالكامل وليست رصيداً داخلياً لـ DZ Agent.
- تحويل microcents إلى قيمة USD للعرض فقط وفق توثيق Puter؛ لا يتم تقدير عدد الصور الممكن توليدها لأن السعر يختلف حسب النموذج والطلب.
- توضيح أن حصة Puter المجانية شهرية، وأن نسخ `:free` تخضع لحصص يومية يحددها المزود وقد تتغير أو تختفي، وأن الكريديت المشترى يُستهلك بعد الحصة ولا تنتهي صلاحيته وفق توثيق Puter.
- إضافة معالجة خاصة لأخطاء نفاد الرصيد `402`، وحدود الطلبات `429`، والنماذج التي تتطلب اشتراكاً.
- تحديث اختبار DZ Media لتغطية اكتشاف المجاني وقراءة الرصيد ومعالجة الحدود، وتصحيح assertions لمسارات التوليد القديمة.
- لا يزال PR #205 Draft؛ لم يتم الدمج أو النشر إلى Worker الإنتاجي.


### تصحيح تكامل الحصة في DZ Media بعد مراجعة توثيق Puter الرسمي — 2026-12-08

- تصحيح افتراض سابق: `puter.ai.listModels()` يسرد نماذج المحادثة النصية ومزوديها، وليس كتالوج نماذج الصور؛ لذلك أزيل استخدامه لاكتشاف نسخ صور `:free` ولم نعد نعرض قائمة مجانية غير موثقة.
- الاستفادة من الحصة الشهرية المجانية العامة لكل حساب عبر `puter.auth.getMonthlyUsage()`، مع عرض المتبقي والإجمالي بوحدة الدولار بعد تحويل microcents حسب توثيق Puter.
- توضيح أن الحصة الشهرية تُستهلك أولاً ثم الكريديت المشترى، وأن الواجهة لا تدعي قراءة رصيد الكريديت المدفوع المنفصل.
- تحديث تأكيد المستخدم قبل التوليد ليذكر صراحةً أن التكلفة قد تخصم من الحصة المجانية أو الكريديت المدفوع، مع اختلاف السعر حسب النموذج والجودة والحجم.
- تحديث خيارات أبعاد الصورة لاستخدام `ratio: { w, h }` المدعوم في واجهة توليد الصور، بدلاً من افتراض أن كل مزود يتعامل مع `width/height` بالطريقة نفسها.
- تحديث الاختبارات لمنع عودة الاعتماد على `listModels()` لاكتشاف نماذج الصور المجانية، والتحقق من عرض الحصة والكريديت.
- اختبارات البناء على النسخة السابقة نجحت؛ يلزم إعادة CI بعد هذا التصحيح. PR #205 يبقى Draft ولم يُنشر.

- إزالة مراجع اختيار النماذج المجانية القديمة من واجهة اختيار النموذج، وتغيير زر التحديث إلى «تحديث الحصة» لتجنب الإيحاء بأنه يعرض الكريديت المدفوع.


### تحسينات DZ Media: قائمة النماذج، تعديل الصور، وحصة Puter وبحث Pinterest — 2026-12-08

- جعل بطاقة حصة Puter قابلة للإغلاق مع إبقاء تحديث الحصة وتسجيل الدخول متاحين عند فتحها.
- حذف الفقرة التي تشرح عدم وجود كتالوج مستقل للنماذج المجانية.
- تحويل اختيار النماذج إلى قائمة احترافية مختصرة، مع جعل NANO BANANA PRO 🍌 أول نموذج ومحدداً افتراضياً.
- إضافة رفع صورة مرجعية اختياري بحد أقصى 10MB؛ عند إرفاق صورة يمكن ترك البرومبت فارغاً لطلب تعديل عام، أو كتابة تعليمات دقيقة. يرسل العميل الصورة عبر input_images إلى نموذج Puter المختار؛ قبول تحرير الصور وتكلفته يظلان خاضعين لقدرات النموذج وحساب Puter.
- إظهار تقدير عدد الصور المتبقية فقط بعد رصد تكلفة فعلية لعملية ناجحة، مع توضيح أنه تقدير تقريبي لأن تكلفة الصور تختلف حسب النموذج والجودة والحجم.
- استبدال عداد الثواني المنقضية بعدّاد وقت متبقٍ تقديري خاص بالنموذج، مع توضيح استمرار الانتظار إذا تجاوز التقدير بدلاً من الادعاء بوجود نسبة إنجاز حقيقية.
- إصلاح AI DZ img PRO بترجمة الاستعلام العربي إلى الإنجليزية قبل بحث Pinterest، والإبقاء على كلمات الموضوع الأصلية وعدم إضافة توسعات عامة تشتت النتائج. أضيف fallback لأسماء/أماكن جزائرية مثل الأمير عبد القادر والقصبة.
- أضيفت اختبارات انحدار لبطاقة الحصة، النموذج الافتراضي، رفع الصور، العداد، وترجمة بحث Pinterest.
- التغييرات على الفرع `feature/dz-media-image-edit-pinterest-precision-2026-12-08`؛ لم يتم دمجها أو نشرها بعد. يلزم CI واختبار تحرير صورة فعلياً عبر Puter قبل اعتمادها للإنتاج.

### متابعة التحقق من DZ Media والنشر الآلي — 2026-12-08

- اكتمل بناء Cloudflare بنجاح على commit `e29338a262bad443e9826b2e155de85d7028a9f2`، وتم إنشاء Worker version `950` وتوجيه 100% من حركة Worker `dzagent` إليها. نطاق `dzagent.app` مربوط ببيئة `production` لهذا الـ Worker؛ لذلك هذه كانت عملية نشر إنتاجي آلية من فرع الميزة وليست Preview.
- تم تعديل Cloudflare Build trigger `2ca4712e-7e6a-4c9f-813c-5361d25cfc74` لإضافة فرع هذه المهمة إلى `branch_excludes`، لمنع أي push لاحق لهذا الفرع من إعادة نشر الإنتاج. لم يتغير trigger الفرع الرئيسي.
- تم تأكيد نجاح اختبارات regression وtype-check وproduction build على commit السابق، بما فيها اختبارات DZ Media Puter الحالية وDZTube والبحث عن الصور وترجمة أوصاف الصور.
- تم تصحيح Pinterest scraper: قيمة `options.query` ترسل كنص البحث الأصلي بدلاً من قيمة URL-encoded (كانت تسبب double encoding)، وإضافة X-CSRFToken عند توفره من cookie. كما أضيفت ترجمات ثابتة للأمير عبد القادر والقصبة وصيغ الوقوف.
- PR #206 ما زال Draft ومفتوحاً ولم يتم دمجه يدوياً. تغييرات إصلاح Pinterest الأخيرة تحتاج إعادة CI. تعذر اختبار طلب Pinterest المباشر وتوليد/تعديل صورة حقيقية عبر جلسة Puter من بيئة التحقق الحالية؛ دعم `input_images` مؤكد من وثائق Puter، لكن كلفة الاستخدام تتبع حساب المستخدم والنموذج.
- Follow-up commit `9baabb1702cebaf5f9ac172eb5d38dc8b64e9c21` passed all four GitHub workflows: programming regression, dashboard validation, current officeholder verification, and DZ Agent Live TV CI. The regression/type-check/production build check and the Cloudflare Worker dry-run validation both succeeded.
- Cloudflare's non-production trigger exclusion is active for this feature branch. No new Cloudflare build/deployment was created for the later Pinterest query/CSRF and quota-estimate refinements; production remains on the earlier Worker version `950` until the approved default-branch deployment.
- Static/unit regression checks cover the new Pinterest raw-query and CSRF behavior and DZ Media UI changes. Direct live Pinterest search-result relevance and a real Puter image-edit transaction remain unverified from this environment.

---

## 2026-12-08 — Arabic/Darija programming intent for DZ Agent, DZ GitHub and DZ Web Builder

- Added a shared, serverless-compatible intent layer in `lib/programming/skill-engine.js`: Arabic spelling normalization (diacritics, tatweel, alef/hamza variants, ya/maqsura), operation detection (create/design/add/edit/remove/debug/analyze/deploy/execute), target detection (web UI, mobile app, backend/API, code, repository), and explicit Darija command interpretation.
- Expanded programming-task routing so concrete Arabic/Darija changes such as `زيدلي زر تسجيل الدخول في الموقع`, `بدللي ألوان الواجهة`, `صمملي Dashboard`, `نحي القائمة القديمة`, and `صلحلي خطأ في كود React` activate the coding skill, while ordinary informational questions such as `ما هو موقع الجزائر؟` and non-programming design requests such as a cafe logo do not.
- Injected the parsed intent and original user wording into the existing ReAct and Claude-ReAct programming prompt through the shared skill engine. Existing GitHub OAuth, tool permissions, branch protection, PR workflow and AI provider routing are preserved.
- Improved `lib/programming/uiux-skill.js`: Arabic-script prompts activate Arabic/RTL guidance, and design changes are instructed to preserve existing business logic/API wiring unless the user explicitly requests logic changes.
- Connected `DZWebBuilder.tsx` to the same intent layer without adding GitHub OAuth or GitHub tool dependencies. When a restored/current project is loaded and the user asks to add/edit/design/remove/fix, the builder includes the current project files in the prompt (bounded context) and instructs the model to modify only the requested parts. Saving an edit updates the existing local project ID rather than creating a duplicate.
- Added focused regression assertions for Arabic normalization, Darija add/edit/design/remove/debug examples, non-programming false positives, and Web Builder in-place edit preservation.
- Free/open-source skill references are reused from the existing curated skill library (OpenCode MIT, OpenHands SDK MIT, Aider Apache-2.0, Cline Apache-2.0, plus existing UI component references). No new runtime dependency, paid provider, paid API, Vercel runtime, or Worker execution environment was added.
- Work branch: `feature/arabic-programming-intent-2026-12-08`; PR #208: https://github.com/Nadirinfograph23/DZ-GPT/pull/208. Latest PR head SHA: `d3fd2a8c92f8945ab917873fe757e1ae74448cf6`. Added `lib/programming/skill-engine.d.ts` after the first TypeScript run exposed TS7016 for importing the shared JS skill engine from the TSX Web Builder. The first intent test run also exposed a normalized hamza spelling mismatch (`أنشئ` → `انشي`); the classifier patterns were corrected and the tests passed on the final SHA.
- Final GitHub Actions validation on `d3fd2a8c92f8945ab917873fe757e1ae74448cf6`: all four workflows completed successfully — Programming Agent Regression (`48169386053`), Current Officeholder Verification (`48169386281`), Dashboard Validation (`48169386174`), and DZ Agent Live TV (`48169385952`). The programming workflow passed server-side syntax checks, programming-specific regressions, full `npm run build` (including TypeScript `tsc -b` and Vite production build). The other three workflows also passed their full regression/build steps and Cloudflare Worker dry-run checks.
- Remaining validation limits: there has been no real browser/session test of a user issuing Arabic commands through a live model and GitHub OAuth account, nor a production Worker deployment. Automated tests validate normalization, classification, prompt guidance, builder isolation and saved-project update behavior; live end-to-end execution still needs post-approval verification.
- Deployment boundary: this feature branch is not a push trigger in `.github/workflows/deploy-cloudflare-worker.yml` (production deploy triggers only on `devin/1774405518-init-dz-gpt` and `main`). No Worker production deployment was performed. The Vercel status check reported `build-rate-limit`; Vercel is not the Worker runtime or backend for `dzagent.app`, so this does not indicate a Cloudflare Worker failure.
- PR #208 is open, ready for review, mergeable, and not merged. Keep it unmerged until a separate explicit user approval. If approved later, deploy only through the Cloudflare Worker workflow and verify the Worker version/production behavior; do not treat a Vercel status as Worker deployment status.


### Follow-up validation — Arabic operation noun forms — 2026-12-08

- Extended the intent parser to recognize Arabic noun forms as well as imperative verbs: `تصميم/التصميم`, `إضافة/الإضافات`, `تعديل/التعديل`, `تحديث`, `حذف`, and `إصلاح`.
- Added focused tests for `أريد الإضافات في المشروع`, `التعديل على واجهة الموقع`, `تصميم واجهة جديدة`, and `حذف القائمة من الموقع`.
- Latest code/test SHA: `fd9f9f254f4149b9cdbb6779a90318ed26dfc44f`. Programming Agent Regression on this SHA completed server syntax checks, programming-specific regression tests, and the full test/build step successfully; its GitHub run remained in post-job cleanup at the last status poll. Dashboard Validation, Current Officeholder Verification and DZ Agent Live TV workflows completed successfully on the same SHA.
- The full regression/build jobs on the completed workflows passed, including TypeScript/Vite production build; Cloudflare Worker dry-run validation completed successfully in the completed dry-run jobs. No production deployment was triggered.
- Vercel's separate check continues to report `build-rate-limit`; this is a Vercel preview/check quota status, not a Cloudflare Worker deployment or runtime failure.
- PR #208 remains open, mergeable, and unmerged. No live authenticated GitHub-user session test or production browser test has been performed. Keep production unchanged pending explicit user approval.


## 2026-12-08 — DZ Agent programming intent deployment and sports matchday readability

- PR #208 (Arabic/Darija programming intent across DZ Agent and DZ Web Builder) was merged into the Worker deployment branch after explicit user approval. Squash commit: `60133920cf44791be63aa51b6c0557e5ec54ae80`.
- Cloudflare Worker deployment workflow `48172128662` completed successfully. All steps passed: dependency installation, Cloudflare compatibility patches, YouTube intent patch verification, application asset build, Worker deployment, production version verification, static version fallback verification, dashboard/Arabic localization smoke test, YouTube search smoke test, and current officeholder verification smoke test. Production deployment was successful; Vercel's separate domain/build status is not the Worker runtime.
- Follow-up issue: in the Arabic answer for broad requests such as “أهم مباريات اليوم من الدوريات”, Markdown club logos could render at their intrinsic image size and push team names/status text out of alignment. The league flag is already emitted separately in each league heading.
- Work branch: `fix/matchday-logo-layout-2026-12-08`, created from the successfully deployed commit above. Proposed fix is intentionally presentation-only: render team logos with empty alt text and constrain known FotMob, 365Scores, SofaScore and API-Football team badge images to 24×24 px within chat messages. Preserve the league flags, match data, source routing, colors, cards and existing overall design.
- Added regression assertions to `tests/sports-matchday.test.js` for empty logo alt text, supported logo hosts and fixed image dimensions. No changes to match retrieval providers, match filtering, scores, standings, Worker routing, or other DZTube/DZ Media functionality.
- This sports formatting fix is not yet merged or deployed. It must pass the sports regression and full build before PR review; do not describe it as live until the Cloudflare Worker deployment and production smoke tests succeed.

- First PR CI run caught a test-only regex escaping mistake in the new CSS dimension assertion (the logo styles themselves were present); corrected the assertion to inspect the dedicated style block directly. No application-code regression was reported by that failed test step, and production was not touched by PR CI.


## 2026-12-09 — Restore social-link download routing in DZ Agent chat (isolated branch)

- Branch: `fix/chat-social-download-routing-livebase-2026-12-09`, based on the active Worker branch `devin/1774405518-init-dz-gpt` at its current production source.
- Root cause: social download chat routing/card work existed only in unmerged branches (#194 and #196); the active Worker had no non-YouTube social-link interception, so TikTok/Instagram URLs could fall through to generic AI.
- Added a download-only route for public Facebook, TikTok, Instagram, and Pinterest video links. A bare supported link or explicit download request returns the existing-style download card; no summary, comments, translation, or content analysis is added.
- YouTube retains its independent download and Insight flows. The social card uses the blue button, white text, and byte-based progress UI.
- Precedence protection: the new chat interception is placed after the existing developer identity/fixed guards, static knowledge, specialist routes, YouTube, sports, and live/current-officeholder verification, immediately before the generic AI fallback. No canned-answer text or logic is changed.
- Added a same-origin Worker streaming endpoint `GET /api/social-download` using the existing Nadir Downloader test service host, with HTTPS platform URL validation, origin/fetch-site checks, bounded timeout, streaming response, and soft per-IP throttling.
- Added regression tests for all four platforms, lookalike URL rejection, bare-link/explicit-download intent, proxy forwarding, and fixed-answer precedence.
- Branch only: no merge, Cloudflare Worker deployment, production secret change, or live-site modification. Automated CI and real platform file-download smoke tests remain pending.
- Rollback: revert only the social downloader module/card, the social route and response mapping, social CSS, the test/build entry, and this log entry. No YouTube, DZTube, or fixed-answer code requires rollback.


### Validation update — 2026-12-09 08:37 Africa/Algiers

- PR #210 head `16bcf33ae0d64794970e311d95f9ffc415f30e0a`: all eight GitHub Actions workflows completed successfully:
  - Programming Agent Regression
  - DZ Tube Free Download Verification (including Worker bundle validation without deployment)
  - Dynamic Router and Evidence Guard CI
  - Validate dashboard data fix
  - Validate Football Matchday Feature
  - Current Officeholder Verification CI
  - DZ Agent Live TV CI
  - Book Finder Regression
- Railway account inspection confirmed the configured upstream host `nadir-downloader-test-test.up.railway.app` belongs to the live `nadir-downloader-test` service in the Railway test environment; latest deployment status is SUCCESS.
- Railway HTTP/runtime logs show a real `GET /api/proxy` request for a public TikTok short link returning HTTP 200 on 2026-12-09 07:38 UTC (08:38 Algeria local time). This confirms one real upstream TikTok proxy request, not an end-to-end test of the new DZ Agent Worker route or a verified downloaded file.
- No equivalent current log evidence was found for Facebook, Instagram, or Pinterest in the same time window. Their real end-to-end download checks remain outstanding.
- PR remains open and unmerged. Cloudflare production deployment and the live DZ Agent site are unchanged.


## 2026-12-09 — Synchronize developer social links and make chat links directly actionable

- Updated the Facebook destination to the currently configured developer page `https://www.facebook.com/share/1AM1jDkz8o/` in the legacy hardcoded response, static developer facts, home/header Facebook shortcut, and reusable DeveloperCard. This removes the previous `/nadir.infograph23` destination from these active source files.
- Kept the developer facts and programmed response content intact; only the Facebook URL changed.
- Updated the DZ Agent chat Markdown link renderer so normal links and source chips stop click propagation and open as external links in a new tab. This prevents parent message interactions from intercepting taps intended for Facebook, YouTube, Instagram, TikTok, and other linked destinations.
- Updated the general chat Markdown renderer with the same explicit external-link behavior.
- This is an additive follow-up on PR #210's isolated branch. No developer answer text, precedence guard, YouTube flow, downloader service, or production deployment was changed.
- Verification at this point: searched the edited source files and confirmed the old Facebook URL is absent; CI for the latest commit is running. Production behavior still requires deployment and a live mobile tap test.


## 2026-12-09 — Modern developer résumé card and canonical Facebook profile

- New developer Facebook URL supplied by the user: https://www.facebook.com/nadir.infograph.2025/ . This replaces the previous share URL in the static developer facts and DeveloperCard profile data.
- Rebuilt the compact developer strip as a responsive résumé-style card: profile identity, DZ AGENT creator role, existing expertise areas, national TV appearance link, Replit certificate, and Facebook/Instagram/TikTok/YouTube links.
- Developer-identity replies in the main chat now render the dedicated card instead of repeating a long plain-text bio; the existing identity keyword guard and response precedence remain unchanged.
- Static developer fallback retains the identity and directs the UI to the card. Existing specialist facts and media appearance routes remain intact; only the Facebook destination was synchronized.
- Branch: `feature/developer-profile-card-2026-12-09`, based on active Worker branch HEAD `0a176e61bbb3aa7890cea38de71688f48aa85bbf`.
- Commits: `4a105b47` (component), `6ef52c3d` (styles), `6534735a` (chat card rendering), `61560a39` (static facts).
- Not merged or deployed. CI/build and live UI verification are pending. No programmed developer facts outside the presentation/link updates were rewritten.


## 2026-12-09 — Correct DZ Agent header Facebook destination

- Root cause: the Facebook icon in the DZ Agent top bar used the old share URL `https://www.facebook.com/share/1AM1jDkz8o/` instead of the developer's canonical profile.
- Updated the Facebook destination in `src/pages/DZHome.tsx` (including its Android app deep-link fallback) and the corresponding Facebook link/deep-link in `src/App.tsx` to `https://www.facebook.com/nadir.infograph.2025/`.
- No changes to the icon appearance, layout, developer-card content, answer routing, download flows, or other platform links.
- Work branch: `fix/dzagent-header-facebook-profile-link-2026-12-09`, based on developer-card badge/social-button merge commit `853aaf7f54b1a07a4e130556e2d1c37f78a37c9a`.
- This header-link correction is isolated and not merged or deployed. CI and mobile tap verification are pending; production remains on the previous deployed version until explicit approval and successful Worker deployment.


## 2026-12-09 — Official DZ AGENT app icon and platform introduction

- User-selected official icon uploaded in GitHub issue #214 (original attachment: https://github.com/user-attachments/assets/e78780fd-0d6f-4e4c-a74d-afbe3f3aab81).
- Replaced the legacy `public/icon.svg` artwork with a scalable wrapper that renders the exact supplied image; the original artwork remains hosted by the GitHub issue attachment.
- Updated `index.html` browser favicon and Apple touch icon references, and bumped the manifest query version.
- Updated `public/manifest.webmanifest` so the installed PWA and shortcut icons use the new DZ AGENT mark.
- Bumped the service-worker shell cache to v14 and added the new icon to its precache list so stale app-shell icons are invalidated.
- Added a separate programmed platform-introduction fact in `lib/static-facts.js`, triggered by explicit “what is DZ AGENT?” style questions. Existing developer identity and creator-answer rules remain separate and unchanged.
- No YouTube, downloader, DZTube, developer-card identity, or other programmed-answer routing logic was changed.
- Validation and production deployment are pending PR checks and explicit user approval.


## 2026-12-09 — Official icon asset hosting correction

- Added `public/dz-agent-icon-192.png` as a real Git binary asset generated from the exact approved artwork in issue #214 (192×192 PNG).
- Updated `public/icon.svg` to reference the same-origin PNG, not a GitHub-hosted attachment.
- Updated browser favicon fallback, Apple home-screen icon, PWA manifest and PWA shortcuts to use the local PNG.
- Updated the service-worker shell cache to v15 and precached the local PNG.
- Updated the programmed platform introduction to display the local PNG. The GitHub attachment is retained only as provenance; production asset delivery no longer depends on it.
- PWA manifest currently declares the verified 192×192 icon; no unverified 512×512 asset is declared.
- CI and deployment checks remain pending; do not merge without explicit approval.


## 2026-12-09 — PWA status bar, reinstall detection and official-icon banner

- Extended PR #217 on branch `fix/pwa-android-status-bar-theme-2026-12-09`.
- Android/browser chrome color: HTML `theme-color` and manifest `theme_color` both use `#0d0d0d`, matching the PWA shell background. Manifest URL query was bumped to invalidate the prior cached manifest.
- PWA install banner and both platform guides now use the official local `/dz-agent-icon-192.png?v=2` asset instead of the legacy `/pwa-192x192.png` path.
- Redesigned the banner and guide surfaces with a dark navy/charcoal glass treatment, cool blue-indigo highlights, an ornamental frame/glow around the official app icon, and matching install/guide buttons. This is scoped to PWA install UI only.
- Reinstall behavior: the component no longer exits early solely because the persistent `dz_pwa_installed` marker exists. It continues listening for `beforeinstallprompt`; when Chrome makes the app installable again after uninstall, that event clears the old marker and reopens the banner. The banner remains hidden inside standalone display mode and after a fresh `appinstalled` event.
- Platform limitation: browsers do not expose a universal PWA-uninstall event. On Android/Chrome, showing the banner again depends on Chrome firing `beforeinstallprompt` after the app is uninstalled and install eligibility is restored; this cannot be guaranteed immediately by website code. iOS Safari does not expose the same install prompt event, so automatic uninstall detection is not available there.
- No production merge/deployment or real-device visual verification has been performed for these latest changes. Run the PR build checks, then test Android install → uninstall → revisit in Chrome.
- Scope exclusions: no chat routing, programmed answers, YouTube/DZTube, social download behavior, APIs, or backend logic changed.


## 2026-12-09 — About developer profile and social links

- Updated the About developer card to use the canonical Facebook profile URL already used by the main DZ Agent header.
- Added the requested blue verified-style check badge over the developer profile photo.
- Added the missing TikTok social link and retained the existing Instagram, YouTube, and GitHub links.
- Forced all About social-button labels to white with no underline, including visited, hover, and focus states.
- Changed Facebook navigation in both About and the main header to direct HTTPS navigation to avoid mobile deep-link fallback popups being blocked by browsers.
- Scope is limited to the developer profile/social-link presentation and Facebook navigation; no chat routing, programmed answers, backend APIs, or download handlers were changed.
- Build and production deployment checks are pending; verify the About page and Facebook handoff on Android before merging.


## 2026-12-09 — Vercel preview Node.js runtime compatibility

- Vercel rejected the PR #218 preview before running the app build because the repository declared Node.js `20.x`, which the current Vercel build platform reports as discontinued.
- Updated the root `package.json` Node.js engine declaration to `26.x`, matching the runtime version explicitly required by the Vercel build error.
- This is a build-runtime compatibility correction only; it does not change application routing, programmed answers, APIs, or downloader behavior.
- Re-run the PR build and Vercel preview before merging; production remains unchanged until the checks pass.


## 2026-12-09 — Algerian zellij homepage navbar

- Replaced the improvised circular navbar mark on the homepage with the approved local DZ AGENT icon asset (/dz-agent-icon-192.png?v=2), matching the favicon and installed PWA icon.
- Refined only the fixed homepage navbar surface with subtle eight-point star/diamond geometry inspired by Algerian zellij, using cool turquoise, blue, restrained gold and deep charcoal to complement the official icon and existing dark theme.
- Added a narrow geometric color band along the lower edge and a softly illuminated frame around the icon. Existing Facebook, certificate and DZ CHAT controls, destinations, dimensions, and click handlers remain intact.
- No chat routing, programmed answers, APIs, download handlers, PWA behavior, or other homepage cards were changed.
- Work branch: design/algerian-zellij-home-navbar-2026-12-09, based on merge commit ceb2303a0b2c1da1b057abf0e4c3b3af598cee89. Build and regression checks are pending; no production deployment has been made for this navbar refinement.


## 2026-12-09 — تلميح تحريك زر القائمة العائمة في الصفحة الرئيسية

- أضيفت فقاعة عربية قصيرة فوق زر QuickNav بالنص «يمكنك تحريك زر القائمة» لتوضيح إمكانية سحب الزر.
- تظهر الفقاعة عند فتح صفحة البداية `/`، بما في ذلك تحديث الصفحة، وتختفي تلقائياً بعد 4 ثوانٍ.
- لا تظهر في بقية الصفحات. وعند انتقال المستخدم إلى الصفحة الرئيسية داخل التطبيق تظهر من جديد؛ لا تُغيّر آلية السحب أو حفظ موضع الزر.
- التغيير محصور في `src/components/QuickNav.tsx` و`src/styles/quick-nav.css` مع هذا التوثيق. لا تغيير في مسارات التنقل أو الأجوبة المبرمجة أو API أو وظائف التحميل.
- فرع العمل: `feat/quicknav-drag-hint-home-only-2026-12-09`، مبني على `c4b09f4368c03023ac353e95e52daffb2356a7ef`. يلزم نجاح CI والبناء والنشر والتحقق من الإصدار قبل اعتبار التحديث حياً.


## قارئ PDF — إرشاد اتجاه الصفحات والتكبير باللمس (2026-12-09)

- في `src/components/BookAccessPanel.tsx` يظهر إرشاد أسهم السابق/التالي كل مرة يفتح فيها قارئ PDF، ثم يختفي تلقائياً بعد 3 ثوانٍ؛ لم يعد مرتبطاً بزيارة أولى محفوظة في localStorage.
- السحب الأفقي يظل للتنقل بين الصفحات: السحب إلى اليسار للصفحة التالية، وإلى اليمين للسابقة.
- أضيف تكبير/تصغير بإصبعين (pinch) يغيّر مقياس رسم صفحة PDF على canvas، وليس حجم نافذة القارئ أو الصفحة المحيطة. يبدأ العرض بملاءمة عرض الصفحة للقارئ، ويمكن التمرير أفقياً عند التكبير.
- أزيل `pinch-zoom` من `touch-action` حتى لا يستولي المتصفح على حركة الإصبعين لتكبير واجهة الصفحة؛ تبقى حركة التمرير العمودي متاحة.
- أزرار التكبير والتصغير اليدوية تبقى فعالة. لم يتم تغيير تحميل الكتب أو مسارات تنزيلها أو وظائف DZ Agent الأخرى.
- التغييرات على فرع `fix/pdf-reader-pinch-zoom-navigation-hint-2026-12-09`؛ لا تعتبر منشورة قبل نجاح CI ثم دمج PR والتحقق من نشر Cloudflare واختبارات الإنتاج.


## وكيل البحث عن الكتب — دعم كلمات «كتاب» و«رواية» (2026-12-09)

- في `lib/skills/book-search-skill.js` تم توسيع شرط نية البحث حتى تُوجّه عبارة تبدأ مباشرةً بـ«كتاب» أو «رواية» (مع مراعاة تطبيع العربية) إلى وكيل البحث عن الكتب، دون اشتراط فعل بحث صريح.
- تبقى صيغ الطلب الموجودة مثل «ابحث عن كتاب…» و«أريد رواية…» مدعومة، كما لم يتغير مسار الأسئلة العامة أو أوامر المحور المبرمجة.
- التعديل محدود بمطابقة نية وكيل الكتب؛ لا يغيّر مصادر البحث أو آلية النتائج أو تنزيل الملفات.
## 2026-12-09 — متابعة نشر قارئ PDF وإضافة معاينة ملفات Word

- PR #221: تم الدمج بنجاح في الفرع devin/1774405518-init-dz-gpt، merge commit: 8abe92fcc5a6933364925ded3ced6e9088479eca.
- الفحوصات قبل الدمج: Book Finder Regression وValidate dashboard data fix وDZ Agent Live TV CI وCurrent Officeholder Verification CI اكتملت جميعها بنجاح.
- نشر Cloudflare بعد الدمج: أظهر سجل Worker إصداراً أحدث في 2026-12-09T15:24:54Z مع توزيع 100%، version ID ea5b8a55-52fe-4936-b527-697a90bb38e4 (version number 1016). لا يحتوي سجل الإصدار على SHA المصدر، وتعذر الوصول إلى /api/version و/version.json عبر أداة التحقق الخارجية؛ لذلك لا تسجل مطابقة SHA أو تحققاً وظيفياً مباشراً على الموقع كأمر مؤكد.
- Vercel: لم يتوفر Preview بسبب حد النشر اليومي المجاني api-deployments-free-per-day.
- مهمة Word الحالية: فرع مستقل feat/book-search-word-docx-reader-2026-12-09 مبني على merge commit أعلاه.
- نطاق التغيير: إضافة دعم DOCX من Internet Archive عند عدم توفر PDF، مع أولوية PDF كما كانت؛ تفعيل رابط المعاينة والتنزيل من نفس النتيجة؛ إضافة امتداد DOCX إلى قائمة ملفات البروكسي المسموحة وتحديد MIME الصحيح؛ تمرير format إلى BookAccessPanel؛ استخدام docx-preview لعرض المستند داخل غلاف القارئ المشترك مع التنقل بين الصفحات والتكبير/التصغير بإصبعين وأزرار التكبير؛ الإبقاء على مسار PDF الحالي دون تغيير مقصود.
- الاعتماد: docx-preview@0.3.7 (Apache-2.0)، مثبت في package.json وpackage-lock.json، ويستخدم JSZip الموجود أصلاً في المشروع.
- الاختبارات المضافة: اختبار اختيار DOCX العام مع استبعاد الملف الخاص، وأولوية PDF عند توفره، واختبار قبول DOCX عبر البروكسي ووضع التنزيل.
- حالة هذه المهمة عند كتابة السجل: التعديلات على الفرع، ولم تُنشأ PR بعد. يجب التحقق من npm ci وnpm run build وCloudflare Worker dry-run، ثم مراجعة المخرجات قبل فتح PR. لا تدمج أو تعتبر معاينة Word منشورة قبل نجاح الفحوصات والتحقق من النشر.


## 2026-12-09 — إصلاح ربط أزرار معاينة وتحميل ملفات Word في نتائج الكتب

- سبب الخلل: مسار Express الاحتياطي `GET /api/tools/books` ظلّ يعرض نتائج Open Library القديمة فقط، ولم يكن يمرّر حقول `previewUrl` و`downloadUrl` و`format` التي يحتاجها `BookAccessPanel`. لذلك كان رابط «فتح المصدر» يظهر وحده عند استخدام مسار Express/Vercel.
- تم ربط مسار Express بمحرك البحث متعدد المصادر `searchBooks` نفسه المستخدم في Cloudflare Worker، مع تمرير بيانات DOCX/PDF وحقول المعاينة والتنزيل إلى الواجهة عبر serializer مشترك.
- أضيف مسار احتياطي آمن `GET/HEAD /api/tools/books/file` في Express، يطبق allowlist لنطاقات وامتدادات الكتب، ويتحقق من كل redirect، ويدعم Range وMIME الصحيح لـ DOCX وPDF عند تشغيل مسار Express.
- أضيف اختبار `tests/book-search-api.test.js` للتحقق من عدم إسقاط روابط DOCX أو حالة التنزيل، وأضيف إلى أمر build وسير عمل Book Finder CI.
- التغيير على فرع مستقل `fix/book-search-docx-buttons-api-bridge-2026-12-09` مبني على دمج PR #222. لم يتم الدمج أو النشر بعد. يلزم نجاح CI والبناء ومراجعة diff قبل طلب موافقة المستخدم.
- لا تغيير في أولوية PDF، أو منطق البحث، أو الأجوبة المبرمجة، أو وظائف DZTube والتنزيلات الأخرى.


## 2026-12-09 — دعم تنزيل أرشيفات ZIP وRAR في نتائج البحث عن الكتب

- وسّع اختيار الملفات العامة في Internet Archive لقبول ZIP وRAR كخيارات تنزيل عند عدم توفر PDF أو DOCX أو EPUB، مع استبعاد الملفات الخاصة.
- تظل المعاينة مقتصرة على PDF وDOCX كما كانت؛ ملفات ZIP وRAR تُعرض كتنزيل فقط ولا تُرسل إلى قارئ المستندات.
- أضيف ZIP وRAR إلى allowlist الآمن لبروكسي ملفات الكتب، وإلى أنواع MIME في كل من Cloudflare Worker وExpress/Vercel، مع استمرار فرض Content-Disposition: attachment عند طلب التنزيل.
- أضيفت اختبارات لاختيار أرشيف ZIP/RAR، واستبعاد الأرشيف الخاص، وقبول روابط التنزيل عبر البروكسي.
- التغيير على الفرع feat/book-search-zip-rar-download-2026-12-09 المبني على دمج إصلاح أزرار DOCX 4cfb8c430c575faafa7e1d533c66fed77cfe16c8. لم يُدمج أو يُنشر بعد؛ يلزم نجاح CI والبناء والتحقق من نشر Worker قبل اختباره على الموقع الحي.
- لا تغيير في ترتيب PDF/DOCX/EPUB، أو قارئ PDF/Word، أو وظائف التنزيل الأخرى أو الأجوبة المبرمجة.


## 2026-12-09 — هوية DZ Agent الثابتة وموقف القدس
- أضيفت وحدة مركزية `lib/dz-agent-fixed-policy.js` لردود الهوية وموقف القدس.
- أسئلة جنسية/أصل DZ Agent أو ديانته أو لغته أو كتابه المرجعي أو الشهادة تعيد إجابة عربية ثابتة تتضمن: مشروع جزائري، هوية ثقافية إسلامية معلنة، العربية، القرآن الكريم، ونص الشهادة. توضّح الإجابة أن ذلك هوية رمزية للمنتج وأن البرنامج ليس إنساناً ذا اعتقاد أو جنسية قانونية.
- أسئلة عاصمة إسرائيل أو الادعاء بأن القدس عاصمتها تتلقى موقف DZ Agent الثابت: القدس الشريف عاصمة فلسطين، مع توضيح أن إسرائيل تعتبر القدس عاصمتها وأن الفلسطينيين يطالبون بالقدس الشرقية عاصمة لدولتهم وأن الوضع النهائي محل نزاع دولي.
- أسئلة عاصمة فلسطين تحصل على رد ثابت: القدس الشريف هي عاصمة فلسطين 🇵🇸✌️.
- رُبط الحارس في `applyStaticGuards` وفي بوابة `safeGenerateAI` المشتركة حتى يتجاوز الاستدعاء جميع مزودي/نماذج LLM في المسارات التي تمر عبر بوابة الخادم المشتركة.
- أضيف اختبار `tests/dz-agent-fixed-policy.test.js` إلى build.
- لم يُدمج التغيير بعد؛ بانتظار فحوصات CI ومراجعة المستخدم.


## 2026-12-10 — إضافة ركن حساب Puter في DZ Media (قيد المراجعة)
- أضيف ركن مستقل لملف حساب Puter داخل رأس DZ Media، يعرض حالة الاتصال واسم المستخدم وصورة الحساب عند توفرهما.
- عند عدم الاتصال يظهر زر تسجيل الدخول؛ وعند الاتصال تظهر خيارات تسجيل الخروج من Puter فقط أو تبديل الحساب.
- تبديل الحساب يستخدم puter.auth.signIn({ request_auth: true }) لطلب اختيار الحساب صراحةً، وتسجيل الخروج يستخدم puter.auth.signOut() الرسمي؛ لا يتم تسجيل الخروج من DZ Agent.
- تم توسيع قراءة بيانات الحساب عبر getUser() وgetProfile() مع إبقاء عرض الحصة الشهرية الحالية كما هو، كما أضيفت اختبارات انحدار لركن الحساب.
- التغيير محدود بواجهة DZ Media وتكامل Puter الحالي؛ لا يغير نماذج الصور أو البحث أو آلية احتساب الحصة.
- الفرع: feat/dz-media-puter-profile-switcher-2026-12-10 مبني على دمج PR #225 df7d9aac367962adbb41ee8e97ec3bc96d3bec73. لم يُدمج بعد؛ يجب إكمال CI والبناء ومراجعة التغيير قبل طلب موافقة الدمج.


## 2026-12-10 — صفحة القرآن: ثيم الكحلي والبيج

- أضيف مبدّل ثيم مستقل داخل رأس صفحة `/quran` بين الكحلي الليلي والبيج الدافئ، مع حفظ اختيار المستخدم محليًا في المتصفح.
- لوحة الكحلي تستخدم الخلفية `#0B0E14` والرمادي `#7C838F` والأخضر النيون `#3DFF8B`، ولوحة البيج تستخدم `#EADBC8` والزيتوني `#4C5E3B` والبرتقالي `#FF8F3A`.
- التغيير بصري ومحصور داخل `.aq-root` في صفحة القرآن؛ لا يغير استدعاءات واجهات القرآن أو البحث أو التلاوة أو العلامات المرجعية أو المساعد.
- تم تحسين تناسق الأسطح والحدود والأزرار والحقول وحالات التركيز مع مراعاة عرض الهاتف والحركة المخففة.
- لم يتم الدمج أو النشر إلى الإنتاج ضمن هذه المهمة؛ يلزم فحص CI ثم موافقة المستخدم قبل الدمج.



## 2026-12-10 — AI Quran beige palette regression fix
- Added the requested warm orange `#FF8F3A` as a restrained secondary accent in the beige theme, applied to bookmark count and destructive bookmark hover states.
- Kept olive `#4C5E3B` as the primary accent and left all Quran behavior unchanged.
- Regression validation is pending; do not merge or deploy until checks pass.

- Follow-up CI diagnosis: multiple workflows were blocked by a pre-existing JSX syntax typo in the Quran bookmarks button (`className` expression missing its closing brace). Fixed the single delimiter in `AIQuran.tsx`; no runtime behavior changed. Re-run CI and verify all checks before merge/deploy.


## 2026-12-10 — إصلاح توافق Wrangler في فحص CI لصفحة القرآن

- أظهرت سجلات PR #227 أن اختبار الانحدار الخاص بثيمي القرآن وجميع اختبارات المشروع وTypeScript وبناء Vite نجحت.
- فشل فحص Cloudflare Worker الجاف في Workflow `Validate Football Matchday Feature` لأن خطوة إعداد Node كانت تثبت `22.12.0` بينما Wrangler الحالي يتطلب `22.19.0` أو أحدث.
- تم تعديل إصدار Node في `.github/workflows/validate-sports-matchday.yml` إلى `22.19.0` فقط؛ لا تعديل في كود التطبيق أو إعدادات النشر.
- commit الإصلاح: `a2483f821f9372da7e21537eb4c06423a3784f11`.
- يجب إعادة فحوص PR #227 والتحقق من نجاح جميع مهام Worker dry-run. لا merge ولا production deploy ضمن هذه الخطوة.


## 2026-12-10 — توحيد Node لفحص Worker في تحقق DZ Tube

- أثناء إعادة تشغيل CI تبين أن Workflow التحقق من DZ Tube كان يشغّل Wrangler بعد تثبيت Node 20، رغم أن Wrangler الحالي يتطلب Node 22.19.0 على الأقل.
- أضيفت خطوة مستقلة لاستخدام Node.js 22.19.0 قبل فحص Worker الجاف في `.github/workflows/dz-tube-free-download-verification.yml`، مع إبقاء تثبيت التبعيات واختبارات fallback والبناء كما هي.
- commit الإصلاح: `019b7ea4bcc2de8426ff651e508b3c17164db385`.
- هذا تعديل CI فقط ولا ينشر Worker. يلزم انتظار جميع الفحوصات على أحدث HEAD والتحقق من نتيجة dry-run.


## 2026-12-10 — تحسين وضوح ثيم صفحة القرآن العادي
- تغيير تسمية الثيم الظاهرة للمستخدم من «بيج» إلى «عادي»، مع إبقاء قيمة الثيم الداخلية `beige` ومفتاح الحفظ كما هما لتجنب التأثير على الاختيار المحفوظ.
- تحسين تباين نصوص لوحة إحصائيات الكلمات، بما فيها العناوين والعدادات وأسماء السور، لتكون واضحة على الخلفية الفاتحة.
- استبدال خلفيات فقاعات أسئلة المستخدم وإجابات المساعد السوداء بدرجات عاجية/بيج فاتحة متناسقة، مع نص بني داكن ولمسات زيتونية.
- جميع القواعد الجديدة محصورة في `.aq-root[data-theme="beige"]`، ولا تمس الثيم الكحلي أو منطق المساعد أو إحصائيات الكلمات.
- أضيفت اختبارات انحدار للتسمية وقابلية قراءة الإحصائيات وفقاعات المحادثة.
- هذا تعديل بصري فقط؛ لا دمج أو نشر حتى نجاح CI وموافقة المستخدم.


## 2026-12-10 — توحيد زر سؤال المساعد مع ثيم القرآن العادي
- تبيّن أن زر «اسأل المساعد الذكي عن هذه الكلمة» يستخدم الصنف `aq-tafsir-prompt-btn`، ولم تكن قواعد الثيم العادي السابقة تشمل هذا الصنف.
- أضيفت قواعد CSS محصورة في `.aq-root[data-theme="beige"]` لتغيير خلفية الزر إلى أخضر زيتوني فاتح متناسق مع البطاقة، والنص إلى أخضر داكن، مع حالة hover متناسقة.
- لم تتغير ألوان الزر في الثيم الكحلي، ولم يتغير سلوكه أو وظيفة فتح المساعد.
- أضيفت اختبارات انحدار للتأكد من تطبيق الألوان في الثيم العادي فقط.
- التعديل على فرع مستقل؛ لا دمج أو نشر قبل نجاح CI وموافقة المستخدم.

## 2026-12-10 — تحسين ألبوم البحث البصري في DZ Agent (قيد المراجعة)

- **الهدف:** جعل Pinterest المصدر الأول فعلياً داخل ألبوم النتائج، بدلاً من الاكتفاء بعرض رابط Pinterest خارجي بجانب نتائج Wikimedia وOpenverse، وإضافة تنزيل الألبوم كملف ZIP.
- **ما كان موجوداً قبل التعديل:** محرك الخادم lib/image-search/index.js يملك بالفعل موصل Pinterest ومساراً داخلياً عبر GET /api/images/search?source=pinterest. أما معرض المحادثة ImageSearchStudio فكان يجلب نتائج Wikimedia Commons وOpenverse فقط، ويعرض Pinterest كرابط بحث خارجي.
- **التعديل المقترح على الفرع المستقل:** جعل معرض المحادثة يستدعي مسار Pinterest الموجود أولاً مع Wikimedia وOpenverse بالتوازي، ثم يرتب النتائج بحيث تظهر صور Pinterest أولاً، مع إبقاء المصدرين المفتوحين كاحتياط. لا يتغير مسار رد DZ Agent الأصلي ولا الأجوبة المبرمجة.
- **الألبوم:** أضيف زر لتجميع الصور القابلة للوصول في ملف ZIP عبر JSZip الموجود مسبقاً في dependencies. تُستثنى الصور التي تمنع سياسات CORS تنزيلها، ويعرض المعرض عدد الصور التي أُدرجت والتي تعذر إدراجها؛ تبقى روابط فتح المصدر والتنزيل الفردي متاحة.
- **الواجهة:** إبراز Pinterest بشارة مستقلة، مع الإبقاء على المعاينة المكبرة والتنقل بين الصور والتصميم المتجاوب للهاتف.
- **الدقة والمصادر:** تُحفظ عناوين البحث والمصدر وأبعاد الصور وبيانات الترخيص المتاحة. نتائج Pinterest لا تعني تلقائياً أن الصورة مرخصة لإعادة الاستخدام؛ يجب الرجوع إلى صفحة المصدر وشروطه.
- **قيد Pinterest الرسمي:** واجهة البحث العامة في Pinterest موثقة كـPartner Pins endpoint تجريبي غير متاح لكل التطبيقات، ويتطلب OAuth وصلاحيات؛ لذلك لم نضع مفتاحاً أو اعتماداً غير متاح في الواجهة. يعتمد المعرض على مسار Pinterest الموجود مسبقاً في المشروع، مع استمرار Wikimedia وOpenverse كبدائل عند تعذر Pinterest.
- **الفرع:** feat/dz-agent-visual-search-pinterest-2026-12-10، مبني على commit 2d52f3e237d2a8e00a4bf4ec13bbed93416ca8ab.
- **الملفات المعدلة:** lib/image-search/client.js, lib/image-search/client.d.ts, src/components/ImageSearchStudio.tsx, src/styles/image-search-studio.css, tests/client-image-search.test.js, .github/workflows/client-image-search-ci.yml، وهذا السجل.
- **التحقق:** أضيفت اختبارات لترتيب Pinterest أولاً، والتحقق من بيانات النتائج، وحضور زر تنزيل ZIP. تم توسيع Workflow المخصص ليعمل على فرع هذه المهمة واستخدام Node 26 المطابق لقيد package.json. يجب انتظار تشغيله وتشغيل node tests/client-image-search.test.js ثم npm run build على SHA النهائي، ومعالجة أي فشل قبل طلب موافقة الدمج.
- **حالة الدمج والنشر:** لم يُدمج التغيير ولم يُنشر إلى الإنتاج. لا تدفع هذا الفرع إلى فرع النشر ولا تدمجه قبل نجاح CI وموافقة المستخدم الصريحة.
- **أول خطوة تالية:** افحص diff الكامل، شغّل اختبار البحث البصري والبناء، ثم أنشئ PR للمراجعة. بعد نجاح الفحوصات اطلب موافقة مستقلة قبل الدمج.


## 2026-12-11 — إصلاح توجيه طلبات الصور المباشرة في DZ Agent (قيد المراجعة)

- **المشكلة المرصودة:** طلب «صور رياض محرز» كان يطابق كاشف طلب الصور في محرك البحث، لكن الواجهة لا تعرض المعرض إلا إذا أعاد خادم DZ Agent نصاً بعلامة/صيغة صور معروفة أو روابط صور. عند رجوع إجابة نصية عادية، لا يظهر المعرض.
- **التصحيح:** أبقينا استدعاء الخادم وردّه النصي كما هو، ثم جعلنا إرفاق معرض الصور يعتمد على الطلب الصريح نفسه عبر `isClientImageSearchQuery` بدلاً من اشتراط شكل خاص في رد الخادم. هذا لا يستبدل الرد ولا يغير ترتيب المسارات أو الأجوبة المبرمجة؛ يضيف المعرض أسفل الرد فقط لطلبات الصور الصريحة عند اختيار DZ Agent.
- **تحسين الاسم:** أضيف تحويل «رياض محرز» إلى `Riyad Mahrez` ضمن قاموس ترجمة استعلامات الصور حتى تصل صيغة إنجليزية أدق إلى مصادر البحث، مع بقاء الاستعلام الأصلي محفوظاً.
- **الاختبارات:** أضيف اختبار لعبارة «صور رياض محرز» واختبار ترجمة الاسم، وتم تحديث اختبار App للتحقق من التوجيه المباشر مع ضمان استمرار استدعاء رد DZ Agent أولاً.
- **الفرع:** `fix/dz-agent-direct-image-gallery-intent-2026-12-11`، مبني على HEAD `9a762fb34c864e7b64c40755b199802816c25c87`.
- **الملفات:** `src/App.tsx`, `lib/image-search/client.js`, `tests/client-image-search.test.js`, `.github/workflows/client-image-search-ci.yml`، وهذا السجل.
- **حالة التحقق:** CI قيد التشغيل/الانتظار؛ لا تعتبر الوظيفة منشورة. لم يتم الدمج أو النشر، ولا تعديل إعدادات Vercel أو Cloudflare الإنتاجية.
- **الخطوة التالية:** مراجعة diff ونتائج CI، ثم عرض PR للمراجعة. لا دمج أو نشر دون موافقة مستقلة صريحة.


## 2026-12-11 — إصلاح معرض الصور في صفحة DZ Agent الفعلية

- **سبب الخلل:** صفحة `/dz-agent` تستخدم `src/components/DZChatBox.tsx`، بينما التعديل السابق في PR #231 استهدف `src/App.tsx` المستخدم في صفحة `/chat`؛ لذلك لم يصل إصلاح المعرض إلى صفحة DZ Agent الأساسية.
- **سبب إضافي:** مسار البث السريع `/api/dz-agent-stream` يعرض نصاً فقط ثم ينهي المعالجة مبكراً، متجاوزاً منطق الردود المنظمة وإرفاق معرض الصور.
- **التعديل:** أضيف كشف نية الصور الصريحة إلى `DZChatBox`، وتجاوز مسار البث النصي فقط لهذه الطلبات، مع إبقاء استدعاء `/api/dz-agent-chat` والرد الأصلي كما هما، ثم إرفاق `ImageSearchStudio` أسفل الرد النصي.
- **النطاق:** لا يُفعّل إلا عند طلب صور صريح؛ لا يتدخل في الأجوبة المبرمجة أو أوامر الوكيل أو طلبات توليد الصور أو مسارات الفيديو/الأطباء.
- **الاختبارات:** توسيع اختبار البحث البصري ليتحقق من المكوّن الفعلي `DZChatBox.tsx`، وتجاوز البث النصي، وإرفاق المعرض. يجب نجاح `npm run test:client-image-search` و`npm run build` قبل الدمج.
- **الفرع:** `fix/dz-agent-chatbox-image-gallery-2026-12-11`، مبني على commit الدمج `59f77f29ba12e4f2fabd6efc64a4a5be63e549e7`.
- **الحالة:** فرع إصلاح مستقل؛ لا دمج أو نشر قبل نجاح CI وموافقة المستخدم الصريحة.

- **تصحيح CI:** تم تصحيح استيراد `ImageSearchStudio` كـ named export بعد أن كشف TypeScript خطأ default import؛ اختبار البحث المخصص نجح قبل ذلك، ويعاد الآن تشغيل البناء الكامل.


## 2026-12-11 — التنقل باللمس داخل ألبوم الصور

- **الطلب:** إتاحة تصفح الصور في الألبوم باللمس على الهاتف، إلى جانب أزرار السابق/التالي ولوحة المفاتيح.
- **التنفيذ:** إضافة إيماءة سحب أفقية داخل نافذة معاينة الصورة؛ السحب لليسار يعرض الصورة التالية، والسحب لليمين يعرض السابقة. لا تُحتسب الحركة القصيرة أو العمودية كسحب للتنقل، وتُعاد نسبة التكبير إلى الوضع الطبيعي عند الانتقال.
- **التوافق:** لا يتدخل في سحب الصفحة عمودياً، ولا يغير البحث أو نتائج الصور أو التنزيل الفردي أو تنزيل ZIP أو الرد النصي للوكيل.
- **الاختبار:** إضافة تحقق ثابت من أحداث اللمس وتحديث الصورة وإعادة التكبير ضمن `tests/client-image-search.test.js`؛ يلزم تشغيل الاختبار والبناء الكامل على HEAD الجديد قبل الدمج.
- **الحالة:** تحديث على PR #232 فقط؛ لا دمج يدوي أو نشر بناءً على هذا التعديل وحده.


## 2026-12-11 — بطاقات إسلامية لمواقيت الصلاة داخل محادثة DZ Agent (قيد المراجعة)

- **الهدف:** عرض مواقيت الصلاة في بطاقة مرئية احترافية داخل إجابة DZ Agent، بطابع إسلامي متناسق مع هوية المنتج، بدلاً من قائمة نصية فقط.
- **المصدر:** AlAdhan REST API مجاني ولا يحتاج مفتاح API. تم اعتماد طريقة الحساب الخاصة بالجزائر **AlAdhan method 19** بدلاً من طريقة ISNA العامة السابقة. توثيق المصدر: https://aladhan.com/prayer-times-api وhttps://aladhan.com/calculation-methods.
- **بيانات البطاقة:** المدينة، التاريخ الميلادي والهجري، المنطقة الزمنية، الفجر والشروق والظهر والعصر والمغرب والعشاء، الصلاة القادمة، وعدّاد حي للوقت المتبقي. الشروق معروض كوقت شمسي وليس ضمن الصلوات الخمس.
- **التصميم:** بطاقة خضراء داكنة بلمسات ذهبية، زخارف هندسية/إسلامية خفيفة، شبكة متجاوبة للهاتف، وإبراز الصلاة القادمة مع مراعاة إعداد تقليل الحركة.
- **المسار:** Worker يعيد `prayerData` منظماً مع النص الحالي؛ `DZChatBox` يمرر البيانات إلى `PrayerTimesCard`. لا يتم استبدال نص الرد أو تغيير كاشف نية الصلاة.
- **تصحيح مرتبط:** تم إصلاح ترتيب تهيئة الإحداثيات قبل فحص كاش مواقيت الصلاة في `fetchPrayerDirect`، حيث كان مسار cache hit يشير إلى `coords` قبل تعريفه. أصبح مفتاح الكاش يتضمن الإحداثيات وتاريخ الجزائر المحلي.
- **الملفات:** `workers/entry.js`, `src/components/PrayerTimesCard.tsx`, `src/components/PrayerTimesCard.css`, `src/components/DZChatBox.tsx`, `tests/prayer-times-card.test.js`, `package.json`، وهذا السجل.
- **اختبارات الانحدار:** أضيف `tests/prayer-times-card.test.js` إلى `npm run build` للتحقق من اختيار method 19، وحمل البيانات المنظمة، وربط المكوّن، والعدّاد، ومصدر الحساب والتصميم المتجاوب.
- **حماية الوظائف القائمة:** لا تعديل على الأجوبة الثابتة أو مسارات الفيديو/الصور/الأطباء/الطقس/الرياضة أو وظائف لوحة المعلومات. لا تغيير على Vercel أو إعدادات Cloudflare.
- **الفرع:** `feat/islamic-prayer-cards-2026-12-11`، مبني على commit الدمج `bf37178f418b3939c791926bc5bb36ea2f654437`.
- **PR:** [#233](https://github.com/Nadirinfograph23/DZ-GPT/pull/233) مفتوح للمراجعة على الفرع الأساسي `devin/1774405518-init-dz-gpt`.
- **حالة الدمج والنشر:** لم يُدمج ولم يُنشر. اختبارات CI والبناء الكامل قيد الانتظار على HEAD الخاص بالـ PR. لا دمج أو نشر قبل نجاح الفحوصات وموافقة المستخدم الصريحة.
- **تصحيح CI الأول:** فشلت أول محاولة للبناء لأن اختبار البطاقة استخدم `require` في مشروع ESM (`type: module`). حُوّل الاختبار إلى `import` و`fileURLToPath` في commit `83b161a3842e45ea02667c020de84d62e4cc5c3b`؛ هذا خلل في صياغة الاختبار فقط وليس في مكوّن البطاقة.
- **نتيجة التحقق بعد التصحيح:** HEAD البرمجي `83b161a3842e45ea02667c020de84d62e4cc5c3b` اجتاز الاختبارات الكاملة وTypeScript وبناء الإنتاج في Programming Agent Regression run `48689099196`. كما نجحت فحوص `48689099100`, `48689099162`, `48689099158`, `48689099238`, `48689099151`, `48689099189`, و`48689099153`، بما فيها Worker dry-run دون نشر. لم تُنفّذ أي عملية production deployment.
- **الحالة الحالية:** PR #233 مفتوح، وكل فحوص CI المسجلة على الكود النهائي ناجحة. يلزم مراجعة المستخدم وموافقته الصريحة قبل الدمج، وبعد الدمج يلزم Workflow نشر Cloudflare والتحقق من `/api/version` قبل اعتبار البطاقة حية.
- **أول خطوة تالية:** عرض PR #233 للمستخدم وطلب موافقته على الدمج؛ لا تدمج أو تنشر دون هذه الموافقة.


## 2026-12-11 — تحديد موقع مواقيت الصلاة وتنسيق HH:MM

- **الطلب:** جعل مواقيت الصلاة حسب موقع المستخدم، مع بديل اختيار الولاية يدوياً، واختصار عرض الأوقات إلى الساعة والدقيقة فقط.
- **التقسيم الإداري:** تم اعتماد 69 ولاية بدلاً من قائمة 58 القديمة. المرجع القانوني: القانون 26-06 المنشور في الجريدة الرسمية رقم 25 بتاريخ 5 أبريل 2026 (المادة 3: 69 ولاية و1541 بلدية)، والمرسوم الرئاسي 26-206 المنشور في العدد 40 الذي يحدد أسماء ومقار الولايات الجديدة. الروابط: https://www.joradp.dz/FTP/jo-arabe/2026/A2026025.pdf وhttps://www.joradp.dz/FTP/JO-FRANCAIS/2026/F2026040.pdf.
- **ترقيم الولايات الجديدة:** تمت مطابقة رموز الولايات 59–69 بالترتيب القانوني الوارد في المرسوم الرئاسي 26-206، وعدم الاعتماد على ترقيم المصدر الجغرافي غير الرسمي عند اختلافه.
- **بيانات الإحداثيات:** أضيف `data/algeria-wilayas.json` ويحتوي رموز الولايات وأسماءها العربية والفرنسية/الإنجليزية وإحداثيات تقريبية لعواصم الولايات. مصدر الإحداثيات: https://github.com/Mohamed-gp/algeria_69_wilayas/blob/168514d11b44fdc1adcd821361139380fa4c798e/main.json (نسخة 2026-07-31). الإحداثيات تقريبية لمراكز الولايات، وليست تحديداً لموقع المستخدم.
- **التحديد التلقائي بإذن المستخدم:** أضيف زر «استخدم موقعي» داخل البطاقة؛ عند ضغطه يطلب إذن المتصفح عبر Geolocation API ثم يرسل الإحداثيات إلى مسار مواقيت الصلاة الحالي. لا يتم طلب الموقع أو جمعه تلقائياً عند فتح البطاقة. عند رفض الإذن تظهر رسالة واضحة مع استمرار إمكانية اختيار الولاية.
- **الاختيار اليدوي:** قائمة منسدلة تضم الولايات الـ69 مع رموزها، وتحديث البطاقة مباشرة عند اختيار ولاية. Worker يستخدم الدليل نفسه لحل إحداثيات عاصمة الولاية، مع الإبقاء على AlAdhan method 19 ومسار API الحالي.
- **التنسيق:** جميع أوقات الصلوات والساعة الحالية ووقت الصلاة القادمة بصيغة 24 ساعة `HH:MM` بأرقام لاتينية، والعدّاد المختصر أيضاً `HH:MM` دون ثوانٍ أو نصوص إضافية.
- **التصميم والتوافق:** أضيفت أدوات الموقع بألوان البطاقة الخضراء والذهبية دون تغيير الزخارف أو شبكة الصلوات أو تصميم البطاقة الأساسي. لا تعديل على توجيه نية الصلاة أو الأجوبة المبرمجة أو بقية الوكلاء.
- **الاختبارات:** تم توسيع `tests/prayer-times-card.test.js` لفحص الدليل المشترك، وعدد الولايات 69، وفردية الرموز وصحة الإحداثيات، واستخدام إذن الموقع، وقائمة الاختيار، وتنسيق HH:MM.
- **الفرع:** `feat/prayer-location-wilayas-69-2026-12-11`. لا دمج أو نشر إنتاج قبل نجاح CI وموافقة المستخدم الصريحة.


## 2026-12-11 — إصلاح قراءة أوقات الصلاة بصيغة ISO-8601

- **الملاحظة:** بطاقة مواقيت الصلاة كانت تعرض `--:--` لجميع الأوقات بعد نشر اختيار الولاية والموقع.
- **السبب المحدد في الكود:** Worker كان يطلب `iso8601=true` من AlAdhan، ما يسمح بإرجاع قيمة مثل `2026-12-11T06:12:00+01:00`. محللا الوقت في البطاقة كانا يشترطان بداية النص أو مسافة قبل الساعة، لذلك لم يلتقطا الوقت بعد الحرف `T`.
- **الإصلاح المحدود:** إزالة طلب ISO-8601 ليعود المصدر إلى `HH:MM`، وجعل محللي البطاقة يقبلان أيضاً الوقت داخل سلسلة ISO-8601 كحماية إضافية. أضيف تحقق في Worker من وجود مواقيت الصلوات الست الأساسية قبل إعلان نجاح الاستجابة، لمنع تمرير payload ناقص على أنه صالح.
- **النطاق:** `workers/entry.js`، `src/components/PrayerTimesCard.tsx`، `tests/prayer-times-card.test.js` وهذا السجل فقط. لا تغيير على تصميم البطاقة أو اختيار الموقع/الولايات أو مسارات الردود المبرمجة أو وظائف DZTube.
- **الاختبارات المضافة:** تغطية التقاط `06:12` من قيمة ISO-8601، والتأكد من عدم طلب `iso8601=true`، ورفض الاستجابة الناقصة من AlAdhan.
- **الفرع:** `fix/prayer-time-iso8601-parsing-2026-12-11`، مبني على merge commit `451e46d6935b0c5f0a64a3c2e6e171c941497745`.
- **حالة الدمج والنشر:** لا دمج ولا نشر إنتاجي في هذه المهمة حتى موافقة المستخدم الصريحة. يلزم نجاح CI ثم مراجعة PR منفصلة.


## 2026-12-11 — منع تسرب هوية مزود النموذج عبر البث السريع

- **ملاحظة المستخدم:** ظهر في إجابة DZ Agent النص «تنبيه: أنا من تطوير باحثين من شركة .NVIDIA»، رغم وجود قاعدة الهوية السابقة.
- **سبب التجاوز:** مسار البث السريع `POST /api/dz-agent-stream` يستدعي `streamAIResponse` مباشرة، ويرسل tokens من المزود إلى المتصفح دون المرور على `sanitizeOutput` وحارس الهوية المركزي في AI Router. لذلك كان من الممكن تجاوز PR #183 عند الأسئلة العامة عن النموذج/المزوّد.
- **الإصلاح المحدود:** إضافة معالجة حتمية لأسئلة النموذج والمزوّد داخل مسار البث نفسه، قبل استدعاء أي مزود؛ تستخدم `getAgentIdentityBlock` وتعرض الإجابة المعتمدة فقط، دون كشف أسماء النماذج أو الشركات. لا تغيير على البث العادي أو ترتيب المزودين أو إعداداتهم.
- **اختبارات الانحدار:** تحديث `tests/dz-agent-model-identity.test.js` للتحقق من أن مسار البث يعالج سؤال النموذج قبل `streamAIResponse` وأن نص الهوية المعتمد لا يحتوي NVIDIA/Nemotron أو أسماء مزودين. إضافة العبارة التي أبلغ عنها المستخدم حرفياً إلى `tests/dz-agent-output-identity-guard.test.js`.
- **النطاق:** `server.js` والاختباران وهذا السجل فقط. لا تعديل على الإجابات الثابتة الأخرى، أو وظائف DZTube، أو البحث، أو الرياضة، أو الأخبار، أو الأدوات، أو إعدادات Cloudflare/Vercel.
- **الفرع:** `fix/streaming-model-identity-guard-2026-12-11` مبني على آخر merge commit منشور `4993016a523a7ed04853db370059c368315722e1`.
- **الحالة:** إصلاح على فرع مستقل؛ لم يُدمج ولم يُنشر. يلزم نجاح CI ومراجعة المستخدم وموافقته الصريحة قبل الدمج والنشر.

## 2026-12-11 — اقتراحات إسلامية تفاعلية أسفل مواقيت الصلاة

- **الطلب:** إضافة أربعة اقتراحات مرتبطة بإجابة مواقيت الصلاة: القرآن الكريم والتفسير، البحث عن مسجد في نفس المنطقة، الاستماع إلى إذاعة القرآن الكريم، وحساب الزكاة.
- **التنفيذ:** عند وصول بيانات مواقيت صحيحة فقط، تظهر الاقتراحات الأربعة في شريط الاقتراحات السفلي الموجود مسبقاً. اقتراح القرآن يفتح `/quran`، واقتراح المسجد يرسل إلى DZ Agent السؤال `مسجد في <اسم المنطقة>` للاستفادة من مسار البحث عن الأماكن الموجود، واقتراح الزكاة يفتح `/tools?tool=zakat` للأداة الموجودة.
- **الراديو:** يستخدم الاقتراح `RadioPlayerContext` ومحطة القرآن الجزائرية الموجودة مسبقاً (`dz-coran`، مع البحث بالاسم كخيار احتياطي)، ويشغّلها عبر `playStation`؛ بذلك يظهر مشغل الراديو المصغر العام دون إنشاء مشغل أو مصدر صوت جديد. إذا لم تكن المحطة متاحة، ينتقل المستخدم إلى صفحة الراديو مع رسالة واضحة.
- **الحماية من التداخل:** لا تتغير اقتراحات الرسائل العادية؛ يعاد توجيه الضغطات إلى الإجراءات الخاصة فقط عندما تحمل الرسالة بيانات مواقيت صالحة. لا تعديل على بطاقة المواقيت أو حساب الأوقات أو صفحات القرآن/الراديو/الأدوات أو منطق الردود المبرمجة.
- **الاختبارات:** إضافة اختبار مستقل لتطابق كل اقتراح مع الإجراء والوجهة الصحيحة، وإدراجه في سلسلة اختبارات البناء. كما يتحقق اختبار البطاقة من أن اقتراحات المواقيت مربوطة بالرسالة التي تحمل `prayerData`. أضيف تعريف TypeScript صريح لوحدة الإجراءات، مع تضييق نوع بيانات المواقيت قبل فحص `status` لتوافق فحص الأنواع.
- **الملفات:** `src/lib/prayer-quick-actions.js`، `src/components/DZChatBox.tsx`، `tests/prayer-quick-actions.test.js`، `tests/prayer-times-card.test.js`، `package.json`، وهذا السجل.
- **الفرع:** `feat/prayer-times-islamic-quick-actions-2026-12-11`، مبني على آخر نشر ناجح `e172d67f2451eb8222c28cb916cf727f97fd8513`.
- **حالة النشر:** تعديل مقترح على فرع مستقل؛ لا دمج أو نشر إنتاجي قبل نجاح CI وموافقة المستخدم الصريحة.


## 2026-12-11 — توسيع قائمة المساجد وتحسين دقة تحديد المناطق عبر GPS

- **توضيح النطاق:** عند الضغط على اقتراح «إبحث عن مسجد» وكانت منطقة مواقيت الصلاة هي «الجزائر»، يتم توجيه الطلب صراحة إلى «مسجد في الجزائر العاصمة» حتى لا يُفسر الاسم على أنه كامل الدولة.
- **قائمة المساجد على الخريطة:** نتائج POI من OpenStreetMap أصبحت تُرفق ببيانات الخريطة نفسها لعرض قائمة جانبية/أسفل الخريطة، مع روابط مباشرة لفتح موقع كل مسجد على OSM. تعرض القائمة حتى 12 نتيجة في بحث المنطقة، ويُوسّع بحث GPS إلى 20 نتيجة كحد أقصى.
- **ترتيب النتائج:** المساجد التي تحتوي بيانات تعريف موثقة أكثر (مثل Wikipedia/Wikidata والموقع الإلكتروني والسعة والاسم العربي) تتقدم في القائمة، ثم يُستخدم القرب الجغرافي لكسر التعادل. لا تُنشأ أسماء مساجد افتراضية.
- **GPS والمناطق الصغيرة:** إضافة reverse geocoding من Nominatim إلى مسار GPS؛ يحاول تحديد الحي/القرية/الضاحية، ثم البلدية/المدينة، ثم الولاية والشارع عند توفرها. تعرض الخريطة اسم المنطقة والعنوان الإداري المتاح. تستخدم بطاقة مواقيت الصلاة GPS أيضاً اسم الحي/البلدية في حقل المنطقة، ويحصل اقتراح المسجد على هذه المنطقة الدقيقة بدلاً من الاكتفاء باسم الولاية. إذا لم تُرجع البيانات مستوى إدارياً، يبقى الحقل غير محدد ويستمر استخدام الإحداثيات الفعلية بدلاً من التخمين.
- **الخصوصية والاعتمادية:** لا يُطلب GPS تلقائياً؛ يبقى تحديد الموقع نتيجة ضغط المستخدم وموافقته على إذن المتصفح. خدمة Nominatim اختيارية مع مهلة قصيرة، وإذا تعذرت يعود النظام إلى تسمية الموقع الحالية دون تعطيل نتائج الخريطة.
- **النطاق:** modules/dz-maps/index.js، modules/dz-maps/geo.js، modules/dz-maps/overpass.js، server.js، src/components/DZChatBox.tsx، src/lib/prayer-quick-actions.js، اختبارات الخرائط واقتراحات الصلاة، وpackage.json.
- **الاختبارات:** إضافة tests/dz-maps-precision.test.js إلى سلسلة البناء، وإضافة حالة اختبار توضح أن «الجزائر» في اقتراح المسجد تعني «الجزائر العاصمة». لا تعديل على وظائف DZTube أو الأخبار أو الرياضة أو بقية الإجابات المبرمجة.
- **الفرع:** feat/precise-mosque-lists-gps-locality-2026-12-11. التعديل مقترح للمراجعة فقط؛ لا دمج ولا نشر إنتاجي دون موافقة صريحة.


## 2026-12-12 — قاعدة إلزامية لمعاينات Cloudflare قبل أي تعديل إنتاجي (PR #241)

- **قاعدة الاستضافة والنطاق:** Cloudflare Workers هو بيئة تشغيل واستضافة DZ Agent والـ backend. النطاق `dzagent.app` مرتبط بـ Worker عبر Cloudflare؛ لا تتعامل مع Vercel على أنه منصة بناء أو نشر لهذا التطبيق، ولا تنقل النشر إليه.
- **قاعدة المعاينة أولاً:** أي تعديل على التطبيق يجب أن يُبنى ويُختبر على معاينة مستقلة قبل الدمج أو النشر الإنتاجي متى كان ذلك ممكناً. لا تعتبر GitHub commit أو نجاح اختبار CI وحده دليلاً على سلامة العرض والتفاعل في المعاينة.
- **حماية الإنتاج:** لا تغيّر إعدادات Worker الإنتاج، ولا أوامر/إعدادات نشر الإنتاج، ولا تربط معاينة بموارد الإنتاج الحساسة، ولا تدمج PR ولا تنشر إلى `dzagent.app` قبل اكتمال الاختبارات ومراجعة النتيجة وموافقة المستخدم الصريحة على الدمج/النشر.
- **تفعيل Cloudflare Previews:** Worker `dzagent` مربوط بمستودع GitHub `Nadirinfograph23/DZ-GPT` عبر Cloudflare Workers Builds. إعداد البناء الذي تم فحصه كان يتابع الفرع `devin/1774405518-init-dz-gpt`، مع القيمة `previews_enabled=false`، وقائمة معاينات فارغة، ووجود `previews_base_config`. يجب مراجعة إعدادات البناء وأمر النشر والـ bindings قبل التفعيل؛ لا تفترض أن تغيير `previews_enabled` وحده ينشئ بيئة معزولة آمنة.
- **تحذير تغيير غير قابل للتراجع:** وثائق Cloudflare تشير إلى أن انتقال بعض Workers القديمة إلى نظام Worker Previews قد يكون انتقالاً لمرة واحدة وغير قابل للتراجع. لا تنفذ هذا الانتقال أو أي تعديل إعدادات مرتبط به إلا بعد موافقة صريحة من المستخدم، ثم تحقق من طريقة المعاينة وعزل مواردها قبل تشغيل كود الفرع.
- **عزل الموارد:** يجب ألا تستخدم المعاينة Durable Object أو AI bindings أو Assets أو أي KV/D1/R2/Secrets/Service bindings إنتاجية بطريقة قد تغيّر بيانات المستخدمين أو تتصل بخدمات الإنتاج الحساسة. إذا تعذر إثبات العزل، أوقف الإجراء واشرح ما يلزم بدلاً من المخاطرة.
- **أوامر النشر:** حافظ على أمر نشر الإنتاج الحالي كما هو ما لم يطلب المستخدم تغييره صراحة. لا تخمّن صيغة أمر preview؛ استخرجها من إعدادات Cloudflare ووثائقها الفعلية، وتأكد أن مسار المعاينة لا ينفذ نشر الإنتاج.
- **سجل الحالة عند كتابة هذه الملاحظة:** PR #241 (`feature/mosque-google-maps-option` إلى `devin/1774405518-init-dz-gpt`) مفتوح كـ Draft وغير مدموج. التعديل محصور في `src/components/DZChatBox.tsx` و`tests/dz-maps-precision.test.js`. إعدادات Cloudflare التي تمت قراءتها تُظهر أن Worker الإنتاج `dzagent` يعمل على `dzagent.app` وأن آخر نشر معروف كان version 1103 بتاريخ 2026-12-11؛ لم يتم تعديل الإعدادات أو إنشاء معاينة أو نشر نسخة جديدة خلال الفحص.
- **موافقة المستخدم:** وافق المستخدم في 2026-12-12 على المضي في مسار تفعيل Cloudflare Worker Previews، وطلب حفظ هذه القاعدة في دليل المشروع. هذه الموافقة تخص إعداد مسار المعاينة الآمن فقط؛ لا تُعد موافقة على دمج PR #241 أو نشره إلى الإنتاج. يجب طلب موافقة مستقلة قبل الدمج/النشر.
- **اسم ملف الدليل:** الملف المرجعي الموجود في المستودع هو `chatgpt.md`؛ استخدم هذا الملف كذاكرة المشروع المشتركة ولا تنشئ ملفاً مكرراً بسبب اختلاف إملائي في الاسم.


## 2026-12-12 — استعادة إصدار Worker الإنتاج السابق والتحقق من عدم تغيير الموارد

- **طلب المستخدم:** وافق المستخدم صراحةً على الرجوع إلى الإصدار الإنتاجي السابق عند الضرورة، مع التشديد على عدم فقد أي ميزة سبق العمل عليها.
- **الفحص قبل الإجراء:** Cloudflare account `623b68d0fc6430173e89c912f0c164a0`، Worker `dzagent`. كان النشر النشط قبل الإجراء هو deployment `1488c434-f6b0-424b-b637-390f1d395971` بنسبة 100% على version 1104 (`4c38949a-bd3a-4737-b8c1-776372f5a60f`). الإصدار السابق 1103 هو `44f8a18a-3ab2-412b-b1b4-93424007c15b`.
- **مقارنة الموارد:** تمت قراءة تفاصيل النسختين 1103 و1104. كلتاهما تحملان أسماء bindings نفسها، بما فيها `AI` و`ASSETS` و`DZ_CHAT_ROOM` والأسرار ومتغيرات البيئة المسجلة. لا يعني ذلك أن سلوك الكود متطابق؛ لكنه يؤكد أن الرجوع لم يتطلب حذف أو إعادة إنشاء هذه الموارد.
- **الإجراء المنفذ بموافقة المستخدم:** إنشاء deployment جديد `ff127e62-27ae-4d40-890b-5ec2adffb088` عبر Cloudflare API، يوجّه 100% من الزيارات إلى version 1103. وقت الإنشاء `2026-12-12T00:00:01.803009Z`.
- **التحقق بعد الإجراء:** إعادة قراءة قائمة deployments أكدت أن deployment الجديد هو الأحدث، وأنه يوجّه 100% إلى version 1103. لم يُحذف version 1104 أو أي deployment سابق. لم يُجرَ تعديل على DNS أو إعدادات Vercel أو bindings أو بيانات Durable Object.
- **حدود التحقق:** تعذر الوصول إلى `dzagent.app` من أدوات الفحص الشبكي في هذه الجلسة بسبب فشل DNS/عدم إمكانية الوصول؛ لذلك لم يتم إثبات فحص HTTP أو التفاعل المرئي بعد الرجوع. لا تدّعِ أن الواجهة اختُبرت بصرياً.
- **الحالة:** لا دمج لـPR #241 ولا نشر لتعديل المساجد. لا تزال معاينة Cloudflare المستقلة غير منشأة؛ النسختان 1103 و1104 تحملان `has_preview=false`. يجب متابعة معاينة منفصلة مع عزل الموارد قبل اختبار PR.
- **حماية الميزات:** لا تحذف أو تستبدل الإصدار 1104؛ يبقى محفوظاً كمرجع رجوع. لا تجرِ تغييرات إضافية على الإنتاج أو موارد البيانات. افحص الإصدار الحالي والـdeployment قبل أي خطوة لاحقة.


## 2026-12-12 — تفعيل Worker Previews المعزولة لـ PR #241

- **الموافقة:** المستخدم وافق على استعادة Worker الإنتاج السابق، ثم متابعة الاختبارات مع شرط عدم فقد أي ميزة قائمة. سبق أن وافق صراحة على مسار Cloudflare Previews فقط، وليس على الدمج أو النشر الإنتاجي.
- **حالة الإنتاج قبل إعداد المعاينة:** Worker `dzagent` يستقبل 100% من الزيارات على version 1103 عبر deployment `ff127e62-27ae-4d40-890b-5ec2adffb088`. Version 1104 ما زال محفوظاً. لم يتم تعديل production_settings.
- **إعداد المشروع:** أضيف إلى `wrangler.toml` في فرع `feature/mosque-google-maps-option` قسم `[previews.vars]` بقيم NODE_ENV/ENVIRONMENT preview، وقسم `[previews.ai]` لربط AI API binding بالمعاينة. تبقى `assets` في المستوى الأعلى كي تُرفع أصول الفرع نفسه. لا توجد أسرار إنتاج أو تخزين خارجي أو service bindings في إعداد المعاينة. توضح وثائق Cloudflare أن Durable Objects تحصل تلقائياً على namespace وتخزين مستقل لكل Preview، وأن API binding مثل AI يجب تعريفه في previews عند استخدامه من env.
- **Cloudflare Workers Builds:** Script tag `480112e0df52468d94771618719efed1`. نفّذ انتقال Worker Previews عبر endpoint الرسمي `migrate_to_previews` بعد قراءة الإعدادات الحالية. أصبحت `previews_enabled=true`، وأمر المعاينة `npx wrangler@4.135.0 preview`، وأمر البناء `npm run build`. بقيت production branch `devin/1774405518-init-dz-gpt`، وأمر الإنتاج `npx wrangler deploy` دون تغيير.
- **حالة المعاينة بعد التفعيل:** لا يوجد Preview مسجل حتى لحظة هذا التوثيق؛ يلزم commit لاحق على فرع feature لتشغيل بناء المعاينة بعد التفعيل، ثم فحص build logs وPreview URL والإعدادات الفعلية.
- **حدود العزل:** لا تُضف أسرار الإنتاج إلى Previews Base. يجب اختبار المسارات التي لا تتطلب أسراراً أولاً. لا تُفعّل أي secret أو binding إلى خدمة إنتاجية. تحقق من عدم وجود طلبات Preview إلى بيانات الإنتاج قبل مشاركة رابط المعاينة.
- **PR #241:** لا دمج ولا نشر إنتاجي. لا تغيّر أي ملفات تخص DZTube أو الأخبار أو الدوري أو بقية الوكلاء. بعد ظهور المعاينة، اختبر خريطة وقائمة المساجد وروابط Google Maps وOSM، ثم نفّذ فحوص الانحدار والبناء الكامل، وسجّل النتائج الفعلية.


## 2026-12-12 — متابعة معاينة المساجد: تصحيح نشر قديم وتثبيت بيئة Node للمعاينة

- **تنبيه مهم عن الإنتاج:** بعد الرجوع الأول إلى version 1103، ظهر deployment آخر من مصدر Wrangler بتاريخ `2026-12-12T00:02:19Z` على version 1105 (`1ea6fe5f-09e0-4af2-bade-c0af1c81c7a2`). التحقيق أظهر أنه ناتج من بناء فرع feature قديم بدأ قبل اكتمال انتقال Worker Previews، وكان يحمل أمر النشر القديم `npx wrangler deploy`. هذا يؤكد أن نظام الفروع القديم كان يستطيع نشر فرع الاختبار على Worker الإنتاج.
- **استعادة الإنتاج مرة ثانية:** أعيد توجيه 100% من الإنتاج إلى version 1103 (`44f8a18a-3ab2-412b-b1b4-93424007c15b`) عبر deployment `1a2d31b5-efe5-423d-938c-aabf4770fa4f` بتاريخ `2026-12-12T00:27:13Z`. بقي version 1105 وجميع الإصدارات الأحدث محفوظة ولم تُحذف. تحقق GET deployments أكد أن أحدث deployment هو الاستعادة إلى 1103.
- **Worker Previews:** تم الانتقال بنجاح عبر Builds API الرسمي. إعداد Builds الآن `previews_enabled=true`، فرع الإنتاج `devin/1774405518-init-dz-gpt`، وأمر الإنتاج لا يزال `npx wrangler deploy`. أمر المعاينة فقط `npx wrangler@4.135.0 preview`.
- **عزل Preview:** فرع `feature/mosque-google-maps-option` يحتوي إعداد `[previews.vars]` لـ NODE_ENV/ENVIRONMENT=preview و`[previews.ai]` لـ AI binding. Cloudflare ينشئ Durable Object namespace/storage مستقلاً لكل Preview. لم تُنسخ أي أسرار إنتاج أو service bindings أو موارد تخزين إنتاجية إلى Preview.
- **توافق Node:** أول بناء Preview أظهر Node 24.22.1 رغم أن `package.json` يطلب Node 26.x، مع تحذير EBADENGINE أثناء تثبيت الاعتماديات. أُلغي ذلك البناء قبل إنتاج Preview، وضُبط `NODE_VERSION=26` في `previews_base_config.environment_variables` فقط، دون تغيير production_settings. أُنشئ بناء جديد محدد بالـSHA `f051b0c943b855696e6e946202d386f0b3f1d222`.
- **حالة بناء المعاينة:** البناء الجديد `c1f9c5ba-42e6-4f57-b9b1-2a5399d977b9` كان في حالة queued عند آخر فحص؛ لا يوجد Preview URL مؤكد حتى الآن. البناء السابق `7dfe25d7-627e-457f-80c5-a229736d826b` ألغي بعد رصد Node 24 mismatch. لا تدّعِ نجاح المعاينة أو اختبارها قبل ظهور نتيجة Cloudflare النهائية.
- **GitHub CI على SHA `f051b0c943b855696e6e946202d386f0b3f1d222`:** نجحت 6 workflows: Programming Agent Regression (شمل complete test suite + TypeScript + production build)، Book Finder Regression، Football Matchday dry-run، Current Officeholder Verification، DZ Agent Live TV CI، وDashboard data validation. هذه لا تعوض عن نتيجة Cloudflare Preview.
- **اختبارات الخرائط المتبقية:** بعد ظهور Preview URL، اختبر SPA والواجهة، ثم `POST /api/dz-maps/nearby` بإحداثيات اختبارية مع `poiKey=mosque`، واستجابة Nominatim/Overpass، قائمة المساجد، Google Maps directions بالإحداثيات، OSM، وعدم وجود redirect تلقائي. لا تستخدم إحداثيات المستخدم الفعلية دون إذن. اختبر أيضاً عدم وجود اتصال ببيانات Durable Object الإنتاجية.
- **الحالة الآمنة:** أحدث deployment إنتاج مؤكد عند آخر فحص هو version 1103 بنسبة 100%. لا دمج لـPR #241 ولا نشر إلى `dzagent.app`. لا تغييرات على DZTube أو الأخبار أو الدوري أو بقية الوكلاء.


## 2026-12-12 — ضبط متغيرات بيئة معاينة المساجد وتخفيف تشغيل الوثائق

- **Node.js:** سجلات Cloudflare Preview أظهرت أن صورة البناء الافتراضية Node 24.22.1 بينما المشروع يحدد `engines.node=26.x`. أُلغي البناء الذي كان يعمل على Node 24، وضُبط `NODE_VERSION=26` في `previews_base_config.environment_variables` فقط. لم يتغير `production_settings`.
- **استثناء سجل المشروع من builds:** أضيف `chatgpt.md` إلى `previews_base_config.path_excludes` مع تطبيق الإعداد على Preview الحالي، حتى لا تؤدي تحديثات سجل التسليم وحدها إلى بناء التطبيق مراراً. لا يتغير path_excludes في production_settings.
- **Build queue:** البناء الأحدث المرتبط بcommit `46032fd6703c298e583e00eddbc8663e12f0c661` (build UUID `6da4d129-0f51-4394-8cd3-cc7407a06dd0`) كان queued عند آخر تحقق؛ لم يظهر Preview URL أو نجاح نشر Preview بعد. أُلغيت محاولات يدوية أقدم/مكررة، ولا يوجد دليل على فشل التطبيق نفسه حتى الآن.
- **الإنتاج:** آخر deployment مقروء ما زال الاستعادة إلى version 1103 بنسبة 100%، deployment `1a2d31b5-efe5-423d-938c-aabf4770fa4f`. لم يتم نشر Preview إلى production، ولا دمج PR #241.
- **التحقق الشبكي:** فتح `https://dzagent.app/dz-agent` عبر أداة الويب أعاد تعذر الوصول، لذلك لم يُثبت الفحص الخارجي للموقع في هذه الجلسة. لا تستنتج أن الموقع متوقف من فشل أداة الفحص وحدها.
- **أول خطوة تالية:** متابعة build UUID أعلاه حتى ينتهي؛ عند النجاح، استخدم `preview_url` الناتج لاختبار الواجهة و`POST /api/dz-maps/nearby` بإحداثيات اختبارية، ثم اختبر قائمة المساجد وروابط الاتجاهات. إذا ظل queued/فشل، افحص build logs وسبب تعطل queue قبل أي إعداد آخر.


## 2026-12-12 — تأكيد محتوى الإصدار الإنتاجي المستعاد 1103

- تمت مطابقة version 1103 (`44f8a18a-3ab2-412b-b1b4-93424007c15b`) مع Cloudflare build الناجح `3333ffb6-0f55-46f0-b797-3ea2e3310ec4`، المرتبط بالـcommit `6897c2b697e76fe4e43c676becc9372c24c4a973`.
- هذا الـcommit يأتي بعد commit التطبيق `108d4651d2893fc8546eb39009126a9e0f8d33d0` الذي أضاف خيار Google Maps، ويشمل اختبار الانحدار الخاص به. لذلك فإن الإصدار المستعاد لا يرجع إلى ما قبل ميزة Google Maps؛ بل يحتوي تعديل المساجد المطلوب أصلاً.
- النسختان 1104 و1105 أحدث زمنياً لكنهما مبنيتان من تحديثات توثيق على نفس فرع الميزة، وقد احتُفظ بهما دون حذف. لم يُفقد كودها؛ الإصدار 1103 هو النسخة الآمنة الحالية حتى ينجح Preview منفصل.


## 2026-12-12 — إصلاح عدم ظهور بيانات المساجد في Worker Preview

- **ملاحظة المستخدم:** عند البحث عن مسجد في الجزائر العاصمة لم تظهر قائمة المساجد، ولم يظهر خيار فتح موقع المسجد في Google Maps.
- **السبب الجذري في مسار البحث الجغرافي:** modules/dz-maps/geo.js كان يستخدم Node.js https.get وhttps.request لإجراء طلبات Nominatim وOverpass. واجهات sockets هذه غير متاحة كوسيلة HTTP صالحة في Cloudflare Workers؛ وفشل Overpass كان يُلتقط كخطأ غير قاتل، فتُرجع طبقة الخريطة قائمة فارغة دون كشف سبب المشكلة للمستخدم. اختبارات البناء السابقة كانت تفحص وجود نصوص وواجهة Google Maps، ولم تختبر توافق نقل HTTP مع بيئة Workers.
- **الإصلاح على فرع الاختبار فقط:** استبدال نقل https.get/request بـ fetch القياسي المدعوم في Workers، مع رؤوس User-Agent/Accept، والتحقق من HTTP status، وtimeouts محددة (12 ثانية لـNominatim و20 ثانية لـOverpass). أزيل الاعتماد على Buffer في POST الخاص بـOverpass.
- **تغييرات التطبيق:** commit ba969a8df492bfe5cfaeda6045c661b9d45ae47a في modules/dz-maps/geo.js.
- **اختبارات الانحدار:** أضيفت assertions تمنع إعادة Node https sockets وتتحقق من استخدام fetch وtimeout في tests/dz-maps-precision.test.js. commits الاختبار e38c410bc69e4a97a20bb862be2c00baef9a5ad0 ثم تصحيح assertions 69611d99b2e0733dba559072c4d22b0cdf880e3b.
- **Google Maps في قائمة المدينة:** كود MapPreview يحتوي بالفعل رابطاً اختيارياً لكل نتيجة باسم «الاتجاهات عبر Google Maps» ويحتفظ برابط OSM. لم يظهر الخيار للمستخدم لأن القائمة لم تستلم نتائج. بعد إصلاح تدفق البيانات يجب التحقق عملياً من ظهور القائمة والرابط لكل مسجد.
- **بناء Preview:** Cloudflare أنشأ builds تلقائية للـcommits أعلاه؛ build UUIDs 449bacc5-1916-48ef-84d4-e702c0756d4d وdcc0508c-6b63-4a62-ad1b-87881f60cd99 كانا queued عند آخر فحص. لا تعتبر الإصلاح ناجحاً وظيفياً قبل نجاح build ثم اختبار واجهة/API فعلي.
- **سلامة الإنتاج:** تحقق Cloudflare أن deployment الإنتاج ما زال يوجه 100% إلى version 1103 (44f8a18a-3ab2-412b-b1b4-93424007c15b). لم يتم تغيير إعدادات الإنتاج، ولم يتم دمج PR #241 أو نشر أي تعديل على dzagent.app.


## 2026-12-12 — توسيع إصلاح قائمة المساجد حسب المدينة

- **تأكيد مسار الطلب:** البحث بصيغة «مسجد في الجزائر العاصمة» يدخل إلى `handleMapQuery` في `modules/dz-maps/index.js` ويستعمل `searchPOI` من `modules/dz-maps/geo.js`؛ ولا يستعمل مسار GPS `/api/dz-maps/nearby`. لذلك لا يكفي إصلاح عميل Overpass الخاص بـGPS.
- **تحسين الاعتمادية:** `geo.js` أصبح يجرب ثلاثة Overpass endpoints بالتتابع: `overpass-api.de` و`overpass.kumi.systems` و`overpass.private.coffee`، مع مهلة مستقلة 25 ثانية لكل endpoint، والتحول إلى التالي عند HTTP error أو timeout أو رد Overpass يحمل remark.
- **تغطية وسوم المساجد:** أضيف استعلام خاص بالمساجد يلتقط وسوم OSM الشائعة: `amenity=place_of_worship + religion=muslim`، و`building=mosque`، وأماكن العبادة التي يحمل اسمها كلمات مسجد/mosquée/mosque/masjid. الهدف عدم استبعاد المساجد التي لا تملك وسم religion=muslim.
- **الاختبارات:** أضيفت assertions لتغطية تعدد endpoints وتنوع وسوم المساجد في `tests/dz-maps-precision.test.js`. البناء القديم على commit `693c2c9` فشل فقط لأن assertion كان لا يزال ينتظر timeout القديم 20 ثانية؛ تم تحديث assertion في commit لاحق. يجب انتظار نتيجة البناء الأحدث قبل إعلان نجاح الاختبارات.
- **Commits التطبيق/الاختبار:** `693c2c92a0cbcf2de1f1a345f5969016f4f5587e` (failover)، `0bfcc80ad18e28dc8a099f48ec6e7f994eb5dbe8` (وسوم المساجد)، مع تحديثات assertions اللاحقة على الفرع نفسه.
- **الحالة:** جميع التغييرات في `feature/mosque-google-maps-option` ومعاينة Cloudflare فقط. لا دمج ولا نشر إنتاجي. تحقق آخر فحص أن الإنتاج ما زال على version 1103 بنسبة 100%. يلزم بعد نجاح أحدث build اختبار ظهور قائمة المساجد فعلياً في Preview؛ نجاح build وحده لا يكفي.


- **نتيجة البناء الأحدث:** Cloudflare Preview build `29473346-5d46-496c-a757-19e592be42ab` على commit `fb207eab6fded8bd744130645f8cab92cb016fc4` انتهى بحالة `success`. سجل البناء يؤكد `DZ Maps precision tests passed`، ثم TypeScript/Vite والبناء والنشر إلى Preview.
- **رابط المعاينة الفريد لهذا البناء:** `https://3c8ca8f9-dzagent.nadirfortest44.workers.dev`. رابط الفرع الثابت: `https://feature-mosque-google-maps-option-dzagent.nadirfortest44.workers.dev`.
- **التحقق الوظيفي المتبقي:** أدوات الفحص الخارجية لم تستطع الوصول إلى نطاق workers.dev، لذلك لم يتم تنفيذ POST حي إلى Overpass من داخل بيئة المعاينة ولم يتم تأكيد ظهور المساجد بصرياً. يجب أن يختبر المستخدم الرابط الفريد ويبحث عن «مسجد في الجزائر العاصمة»؛ لا يُعلن إغلاق العطل قبل مشاهدة النتائج فعلياً.
- **تحقق الإنتاج بعد البناء:** أحدث deployment ما زال `1a2d31b5-efe5-423d-938c-aabf4770fa4f` ويحوّل 100% إلى version 1103. لا دمج PR #241 ولا نشر على الإنتاج.


### متابعة إضافية — 2026-12-12: نجاح Preview وتفسير إشعار التحديث
- **آخر بناء:** Cloudflare Workers Build `690ad43e-7cc7-410b-a501-12be3c06f2b7`، commit `12628aec893826edeae236ab57bf048f96da5d23`، `build_outcome=success`، واكتمل أمر `npx wrangler@4.135.0 preview` بنجاح.
- **رابط Preview الثابت للفرع:** https://feature-mosque-google-maps-option-dzagent.nadirfortest44.workers.dev
- **رابط النشر الفريد لهذا البناء:** https://96c1a93c-dzagent.nadirfortest44.workers.dev
- **الاختبارات المؤكدة من سجل البناء:** DZ Maps precision tests passed؛ Version checker state tests passed (12 assertions)؛ release-announcement mapping/privacy/per-build identity tests passed؛ dashboard release-flow tests passed (19 assertions)، ثم Vite build ورفع 61 ملفاً واكتمال Preview.
- **ملاحظة إشعار التحديث:** `startVersionChecker()` يعمل عند تحميل التطبيق ويعيد الفحص كل 20 ثانية. الشريط يتطلب اختلاف `deployedAt` أو SHA بين العميل والخادم. أول زيارة بلا سجل محلي تحفظ الإصدار بهدوء ولا تعرض إشعاراً؛ لذلك فتح الرابط الفريد الجديد لأول مرة لا يضمن ظهور الشريط. استخدم رابط Preview الثابت نفسه بعد أن سبق فتحه في إصدار أقدم لاختبار مقارنة الإصدارات. بناء Preview لا يحدّث نطاق الإنتاج، ولا ينبغي أن يرسل إشعار تحديث لمستخدمي الإنتاج قبل نشر إنتاجي.
- **حالة الإنتاج:** لا دمج لـPR #241 ولا نشر Worker إنتاجي ولا تغيير Vercel/النطاق. لم يجرِ اختبار بصري فعلي للشريط في متصفح المستخدم أو تأكيد بيانات المساجد من endpoint حي.
- **الخطوة التالية:** اختبار رابط Preview الثابت أعلاه على نفس المتصفح الذي فتح الإصدار السابق، ومراجعة قائمة المساجد وروابط كل مسجد. إذا لم يظهر الشريط رغم اختلاف نسخة الخادم والعميل، أضف اختباراً تكاملياً للتهيئة الأولى/تحديث Preview ثم أصلح السبب بأقل تغيير ممكن.


### تشخيص عدم وصول التحديث/إشعار التحديث — 2026-12-12
- تأكد أن PR #241 ما زال `open` و`draft=true` و`merged=false`، ورأسه الحالي `04cf136fcc9e7511ef9bb8ef20f70dcda0415ef9`.
- فرع الإنتاج `devin/1774405518-init-dz-gpt` عند `1439a7d1fc0af9d4f8eb3145bb64b5b2b2857047`؛ فرع الاختبار متقدم عليه بـ28 commit ولا توجد commits متأخرة على فرع الإنتاج مقارنة بقاعدة PR.
- ملف `data/build-info.json` على فرع الإنتاج ما زال يشير إلى `86d45f591cbf97083cdc43fdac68ec78a913be26` بتاريخ `2026-09-21T00:01:24.553052Z`، وليس إلى commit الاختبار `12628aec` أو توثيق الفرع الأحدث.
- لذلك عدم وصول تحديث خرائط المساجد إلى `dzagent.app` متوقع: تم بناء Preview للفرع فقط، ولم يتم دمج PR أو نشر Worker الإنتاج. كذلك إشعار تحديث الإنتاج لا يمكن أن يظهر لمستخدمي الموقع الحي قبل نشر نسخة إنتاجية جديدة.
- منطق `versionChecker.ts` الحالي يقارن SHA العميل مع SHA الخادم وتاريخ النشر المخزن. الزيارة الأولى لإصدار مطابق هادئة عمدًا؛ هذا لا يفسر غياب إشعار عن عميل إنتاج قديم إلا إذا لم يصل نشر الإنتاج أو لم تُحدّث استجابة version endpoint.
- لم يتم تعديل سلوك الإشعار في هذا التشخيص، ولم يتم دمج PR أو نشر الإنتاج. لا تغيّر سياسة الإشعار أو تمسح بيانات المستخدم/Service Worker قسرًا دون اختبار مخصص وموافقة؛ الخطوة الآمنة هي مراجعة PR واختبار Preview، ثم طلب موافقة صريحة منفصلة قبل الدمج والنشر.


## 2026-12-12 — إصلاح اختلاف صيغة اقتراح البحث عن مسجد

- **ملاحظة المستخدم:** اختيار اقتراح «أبحث عن مسجد» لا يعرض قائمة المساجد داخل DZ Agent.
- **السبب المحدد في الكود:** `resolvePrayerQuickAction` كان يطابق النص حرفياً مع «إبحث عن مسجد». اختلاف الهمزة في «أبحث» يجعل المطابقة تفشل، فيُرسل النص العام دون إضافة المدينة، فلا يملك بحث الخريطة موقعاً جغرافياً يحصر النتائج فيه.
- **الإصلاح على فرع الاختبار فقط:** تطبيع أشكال الهمزة العربية (أ/إ/آ/ٱ) والمسافات قبل مطابقة الاقتراح؛ أصبحت الصيغتان «أبحث عن مسجد» و«إبحث عن مسجد» تصلان إلى الإجراء نفسه الذي يضيف المدينة المعروفة من بيانات بطاقة الصلاة.
- **الاختبارات:** أضيفت assertions لاختلاف الهمزة ولمطابقة الإجراء بعد التطبيع في `tests/dz-maps-precision.test.js`. لم يتم بعد تشغيل بناء جديد أو نشر Preview لهذا التعديل.
- **النطاق:** `src/lib/prayer-quick-actions.js` و`tests/dz-maps-precision.test.js` و`chatgpt.md` فقط. لا تغيير على DZTube أو الأخبار أو الرياضة أو بقية الوكلاء.
- **النشر:** لا دمج لـPR #241 ولا نشر إلى Worker الإنتاج. يلزم إنشاء Preview جديد من commit الإصلاح واختبار النقر على الاقتراح وظهور القائمة وروابط كل مسجد قبل الدمج.

- **تعزيز الاختبار:** أضيف اختبار تنفيذي يستورد `resolvePrayerQuickAction` ويتحقق فعلياً من أن صيغتي «أبحث عن مسجد» و«إبحث عن مسجد» تنتجان الرسالة نفسها «مسجد في الجزائر العاصمة» عند تمرير المدينة «الجزائر». commit الاختبار: `99af083e2d5b9bdd0bc113b3a2736b4799344d48`.

- **معالجة غياب المدينة:** إذا لم تتوفر مدينة في بيانات الصلاة، لا يُرسل الاقتراح الآن عبارة «مسجد في منطقتك» غير القابلة للحل؛ بل يرسل «مسجد قريب مني» لتفعيل مسار GPS القريب الموجود أصلاً. أضيف اختبار تنفيذي لهذا الفرع أيضاً.

- **إصلاح انحدار الاختبار:** أظهر سجل بناء المعاينة أن تطبيع الهمزة على جميع الاقتراحات غيّر مطابقة «القرآن الكريم والتفسير». تم حصر التطبيع على اقتراح المسجد فقط، والإبقاء على المطابقة الأصلية لبقية الاقتراحات، مع إضافة اختبار يحمي اقتراح القرآن.


## 2026-12-12 — تحسين عرض قائمة المساجد على الهاتف

- **ملاحظة المستخدم:** قائمة المساجد صغيرة، بياناتها محدودة، والنص العربي يظهر متكسراً ومبعثراً بشكل طولي.
- **تشخيص الواجهة:** بطاقات النتائج كانت تستخدم صف Flex واحداً يضع تفاصيل المسجد وأزرار التنقل جنباً إلى جنب؛ على عرض الهاتف كانت الأزرار تستهلك مساحة النص. كما كانت أسماء المساجد محددة بـ `white-space: nowrap` وخط صغير، ما يؤدي إلى قصّ الأسماء وتكدس التفاصيل.
- **تحسين الواجهة:** تحويل كل نتيجة إلى بطاقة بعرض كامل، مع رقم واضح واسم مسجد أكبر، واسم فرنسي عند توفره، والحي/البلدية والعنوان، والمسافة، والهاتف، وساعات العمل، ورابط الموقع الإلكتروني بحسب البيانات المتاحة. أزرار Google Maps وOpenStreetMap أصبحت في صف مستقل واسع، وعلى الهاتف تظهر بعرض كامل أسفل التفاصيل.
- **إصلاح اتجاه النص:** فرض اتجاه RTL على البطاقة، واستخدام `dir="auto"` للأسماء والحقول التي قد تحتوي نصاً عربياً أو لاتينياً، والسماح بالتفاف النص بدلاً من قصّه أو ضغطه.
- **إثراء البيانات:** تمرير الحي وساعات العمل والمسافة والاسم الفرنسي ومعرّف OSM من نتائج Overpass إلى بيانات الواجهة. مسار Nominatim الاحتياطي يمرر أيضاً الحي والمسافة وبيانات الاتصال/الموقع وساعات العمل إذا كانت مسجلة في المصدر. توسيع تنسيق العنوان ليشمل رقم المبنى والشارع والحي والبلدية والولاية.
- **الاختبارات:** إضافة assertions للتحقق من تمرير البيانات الإضافية، اتجاه النص، التفاف الأسماء، وامتداد أزرار الهاتف بعرض البطاقة.
- **النطاق:** `src/components/DZChatBox.tsx` و`src/styles/dz-agent.css` و`modules/dz-maps/index.js` و`tests/dz-maps-precision.test.js` و`chatgpt.md` فقط.
- **النشر:** التغييرات على فرع `feature/mosque-list-mobile-layout` فقط. لا دمج ولا نشر إنتاجي قبل نجاح CI واختبار Preview على عرض هاتف فعلي. لم يتم تغيير Vercel أو DNS أو DZTube أو بقية الوكلاء.

- **تحديث اختبار تسمية زر الخريطة:** بعد تغيير تسمية الزر من «عرض على OSM» إلى «عرض على OpenStreetMap» لتكون أوضح للمستخدم، كشف CI عن assertion ثابت ما زال يتوقع النص القديم. تم تحديث الاختبار ليتطابق مع التسمية الجديدة؛ لم يكن الفشل بسبب JSX أو بناء التطبيق. سيعاد تشغيل جميع الفحوص على commit الجديد.

- **إصلاح assertion إضافي في اختبار البيانات:** بعد حماية المسافة من التحول خطأً إلى صفر عند غيابها، ظل اختبار ثابت يتوقع التعبير السابق دون شرط null. تم تحديثه ليتحقق من الشرط الجديد؛ لم يظهر خلل في بناء الواجهة أو نوع البيانات. ستعاد فحوص CI على الرأس الجديد.

- **تصحيح TypeScript في مفتاح بطاقة المسجد:** أظهر فحص الأنواع أن `osmId` من بيانات `Record<string, unknown>` لا يصلح مباشرة كـ React key. تم تحويل المفتاح إلى نص صريح مع الإبقاء على إحداثيات المكان والفهرس كبديل ثابت عند غياب المعرّف.

- **توسيع البطاقة بعد اختبار الهاتف:** قياس DOM على عرض 390px أظهر أن حشوة فقاعة الرسالة كانت تخصم 28px من عرض البطاقة. تم توسيع بطاقة الخريطة 28px بهوامش جانبية سالبة مساوية لحشوة الفقاعة، لتملأ عرض رسالة المساعد دون تغيير عرض بقية المحادثة. كما أصبحت النتائج التي يسجلها المصدر باسم عام فقط (مثل «مسجد» أو «Mosquée») تظهر بوضوح كـ «مسجد بدون اسم مسجل» بدلاً من تقديم التصنيف كأنه اسم رسمي.


## 2026-12-12 — توسيع دليل المساجد والاختيار التفصيلي

- **طلب المستخدم:** توسيع البحث عن المساجد بحيث يعرض أسماءها وعناوينها ومواقعها على الخرائط، مع مجال واسع للاختيار والبحث التفصيلي.
- **التنفيذ على فرع مستقل:** `feature/mosque-directory-rich-results` انطلاقاً من HEAD بعد دمج PR #242.
- **مصدر البيانات:** OpenStreetMap / Overpass، مع عدم اختلاق أسماء أو عناوين. زيادة استعلام المساجد إلى نطاق 20 كم وحد أقصى 60 نتيجة، مع إبقاء نطاق وقيود أنواع POI الأخرى كما هي. بيانات Nominatim الاحتياطية للمساجد توسعت إلى 30 نتيجة.
- **تفاصيل السجل:** الاسم العربي والفرنسي والاسم البديل، العنوان، الحي، البلدية، الولاية، الإحداثيات، المسافة، الهاتف، الموقع الإلكتروني، ساعات العمل والسعة عند توفرها من المصدر.
- **الواجهة:** أدوات بحث داخل القائمة بالاسم أو الحي أو البلدية أو العنوان، وفرز حسب اكتمال البيانات أو القرب أو الاسم، مع بقاء روابط Google Maps وOpenStreetMap لكل مسجد.
- **النطاق:** ملفات خرائط DZ Agent فقط مع الاختبارات وملف التسليم. لا تغييرات على DZTube أو Vercel أو DNS.

- **ملاحظات التحقق:** تم تحديث تأكيد الاختبار القديم الذي كان يثبت نطاق 15 كم/20 نتيجة لكل أنواع الأماكن ليتحقق من النطاق الخاص بالمساجد (20 كم/60 نتيجة) مع التأكد من بقاء حدود بقية أنواع الأماكن دون تغيير. كما أُصلح تركيب أسطر Regex الجديدة في الاختبار قبل إعادة البناء.
- **الحالة:** فرع تطوير فقط؛ PR #243 مفتوح كمسودة. لم يتم نشر الإنتاج. يجري تشغيل Workers Preview build واختبارات المشروع قبل اختبار القائمة وطلب موافقة منفصلة للدمج والنشر.

- **تحديث فحص المعاينة:** تم تصحيح اختبار عنوان قائمة المساجد ليطابق العنوان العربي الحالي في واجهة DZChatBox («أبرز المساجد المسجلة في المنطقة» / «دليل المساجد في المنطقة»)، بدلاً من عبارة قديمة لم تعد مستخدمة.


- **تحديث اختيار الولاية لاقتراح المسجد (2026-12-12):** عند تغيير المستخدم الولاية من بطاقة مواقيت الصلاة، تحفظ البطاقة الولاية المختارة محلياً وتستخدمها وصلة «أبحث عن مسجد» كمنطقة البحث؛ مثال: اختيار «عنابة» ينتج «مسجد في عنابة» حتى لو كانت المدينة الأصلية للبطاقة مختلفة. اختيار «استخدم موقعي» يمسح الاختيار اليدوي حتى يعود البحث إلى موقع GPS/المحلية. أضيف اختبار انحدار يثبت أولوية الولاية المختارة، مع إبقاء بقية الاقتراحات دون تغيير. التعديل محصور في بطاقة مواقيت الصلاة ومنطق اقتراح المسجد واختباراته.


## 2026-12-12 — طلب GPS عند البحث عن مسجد وحساب المسافة من موقع المستخدم

- عند إرسال استعلام بحث خرائط يتضمن «مسجد/مساجد» أو mosque/mosquée/masjid، تطلب واجهة DZ Agent إذن تحديد الموقع من المتصفح قبل طلب النتائج. لا يُطلب GPS في المحادثات أو أنواع البحث الأخرى.
- إذا وافق المستخدم، تُرسل إحداثيات GPS (6 منازل عشرية) مع طلب DZ Maps؛ ويحسب الخادم المسافة الجغرافية المباشرة (Haversine) من إحداثيات المستخدم إلى إحداثيات كل مسجد، ثم يرتب النتائج من الأقرب إلى الأبعد.
- إذا لم يوافق المستخدم أو تعذر GPS، يستمر البحث بحسب المدينة/الولاية المحددة، لكن تُحذف مسافات مركز المدينة من نتائج المساجد حتى لا تظهر كأنها مسافة المستخدم.
- إذا كان استعلام المسجد بلا مدينة ونجح GPS، يستخدم الخادم إحداثيات المستخدم مركزاً للبحث مع محاولة reverse-geocoding لاسم المنطقة.
- مسار خرائط المستخدم يتجاوز بث النص العام حتى لا تضيع بيانات الخريطة المنظمة أو إحداثيات GPS. لا تغيير في مسارات YouTube أو DZTube أو Vercel أو DNS.
- **الدقة:** الرقم المعروض مسافة جغرافية مباشرة (خط مستقيم)، وليس مسافة طريق/قيادة. لم نعدّ أي رقم من مركز المدينة مسافة للمستخدم.
- **حالة التحقق:** التغيير في فرع تطوير مستقل؛ يجب تشغيل اختبارات الخرائط والبناء ثم مراجعة نشر Cloudflare Worker قبل اعتباره متاحاً في الإنتاج.


## 2026-12-13 — فصل اختيار GPS عن البحث اليدوي في دليل المساجد

- عند الضغط على اقتراح «أبحث عن مسجد» من بطاقة مواقيت الصلاة، تظهر نافذة اختيار داخل DZ Agent: «تحديد موقعي الحالي» أو «بحث يدوي».
- خيار GPS يرسل طلب «مسجد قريب مني» فقط، وعندها وحدها تطلب الواجهة إذن الموقع وترسل الإحداثيات؛ تعرض النتائج مرتبة حسب المسافة المباشرة من المستخدم.
- خيار البحث اليدوي يستخدم الولاية/المنطقة المختارة في بطاقة مواقيت الصلاة، ولا يطلب GPS ولا يرسل إحداثيات المستخدم. إذا لم توجد منطقة مختارة، يطلب من المستخدم اختيارها من البطاقة أولاً.
- لا يمسح اختيار الولاية اليدوي عند اختيار GPS من نافذة بحث المساجد، ولا يغيّر اختيار المنطقة المحفوظ.
- لا تغيير في منطق بحث أنواع الأماكن الأخرى أو DZTube أو Vercel أو DNS. التعديل محصور في مسار اقتراح البحث عن مسجد والاختبار والتوثيق.
- أضيفت اختبارات تثبت ظهور الاختيار وأن GPS محصور في خيار الموقع الحالي، وأن البحث اليدوي يرسل المنطقة المختارة دون إحداثيات.
- **الحالة:** فرع تطوير مستقل؛ لا يعتبر منشوراً حتى تنجح فحوصات CI ونشر Cloudflare Worker والتحقق من نسخة الإنتاج.


## 2026-12-13 — إخفاء مسافة المسجد في البحث اليدوي

- إصلاح عرض البطاقات: لا يتم تحويل قيمة `distKm: null` إلى صفر عبر `Number(null)`؛ هذا كان سبب ظهور «يبعد 0.0 كم» في البحث اليدوي.
- مسافة المسجد تظهر فقط عندما يكون `meta.userLocationUsed === true`، أي عند اختيار GPS، وتبقى المسافة المحسوبة من إحداثيات المستخدم فقط.
- في البحث اليدوي تُخفى شارة المسافة بالكامل، مع الإبقاء على بيانات المسجد وترتيب النتائج ومعلومات المنطقة. لا تغيير في مسافات أنواع الأماكن الأخرى.
- أضيف اختبار انحدار يؤكد إخفاء المسافة عند البحث اليدوي وعدم تحويل null إلى 0.0 كم.
- **الحالة:** فرع إصلاح مستقل؛ لم يتم الدمج أو النشر بعد.


---

## 2026-12-13 — DZ CINÉMA: المرحلة الأولى (الهيكل والكتالوج والواجهة)

- **طلب المستخدم:** بدء تنفيذ DZ CINÉMA بعد اعتماد تجربة Netflix-style للهاتف والكمبيوتر، مع الأفلام والمسلسلات والأنمي والرسوم المتحركة والوثائقيات وDZ KIDS.
- **فرع العمل المعزول:** `feat/dz-cinema-foundation-20261213`، انطلاقاً من الفرع النشط `devin/1774405518-init-dz-gpt`.
- **الملفات المضافة:**
  - `src/pages/DZCinema.tsx`: صفحة سينمائية مستقلة، مع تنقل للأقسام، بحث، صفوف أفقية، بطاقات، تفاصيل، قائمة محفوظات محلية، ودليل للمصادر.
  - `src/styles/dz-cinema.css`: تصميم مستقل متجاوب Mobile-first مستوحى من تجربة منصات البث، دون نسخ شعار Netflix أو أصوله.
  - `src/lib/dz-cinema-catalog.js` و`src/lib/dz-cinema-catalog.d.ts`: فهرس أولي ومصادر رسمية/مفتوحة وأنواع البيانات.
  - `tests/dz-cinema-catalog.test.js`: اختبارات أساسية تمنع اعتبار عنصر الكتالوج مصدراً قابلاً للتشغيل دون تحقق.
- **الربط:** إضافة مسار lazy-loaded باسم `/dz-cinema` في `src/main.tsx` وإضافة بطاقة دخول إلى المشغّل الرئيسي في `src/pages/DZHome.tsx`.
- **البناء:** إضافة اختبار الكتالوج إلى بداية سلسلة `npm run build` في `package.json`. لم تتغير dependencies أو lockfile.
- **حدود المرحلة:** العناصر الحالية بيانات فهرسة/اكتشاف، وليست تأكيداً بأن كل عمل متاح مجاناً في الجزائر. لا يوجد زر تشغيل مباشر زائف؛ صفحة التفاصيل تشرح حالة عدم التحقق وتفتح صفحة المصدر الرسمي فقط. لم تتم إضافة سحب فيديو أو تجاوز DRM أو محتوى مدفوع.
- **الحماية من النشر:** تم إنشاء فرع منفصل لأن Workflow `deploy-cloudflare-worker.yml` ينشر إنتاج Cloudflare عند الدفع إلى `devin/1774405518-init-dz-gpt` أو `main`. لا يوجد دفع إلى هذين الفرعين، ولا تغيير Worker أو DZTube أو Vercel أو DNS.
- **التحقق المتبقي:** لم يتسن تشغيل `npm run build` أو فحص الواجهة في متصفح حقيقي من هذه الجلسة؛ استنساخ المستودع تعذر بسبب عدم توفر اتصال الشبكة في بيئة الفحص. يجب إجراء build وTypeScript وفحص Android/desktop Preview قبل الدمج.
- **آخر commit برمجي للمرحلة الأولى:** `905cb2c75abb76c7661db092c6e7d64127faf347` (تدقيق روابط المصادر وإضافة عناوين TMS الرسمية).
- **حالة الإنتاج:** لم يتم الدمج أو النشر؛ الموقع الحي لم يتغير.
- **تدقيق المصادر بعد الإضافة:** تم تصحيح TMS إلى صفحة الناشر الرسمية التي تعرض قوائم حلقات كاملة لـ Sonic X وMonster Rancher وLupin وغيرها؛ وتم التحقق من قناتي الجزيرة الوثائقية وNat Geo Abu Dhabi الرسميتين، وقناة DW Documentary الإنجليزية والعربية. روابط القنوات ليست ضماناً للإتاحة في الجزائر.
- **الخطوة التالية:** فتح Draft PR معزول، وتشغيل فحوص البناء والـTypeScript في بيئة Preview/CI إن توفرت، ثم إضافة طبقة تحقق مصدر لكل عنوان قبل بناء المشغل الداخلي.



### 2026-12-13 — DZ CINÉMA: المرحلة الثانية (مدير فحص المصادر)

- **البنية المؤكدة:** تطبيق الواجهة وملفاتها تُبنى داخل المستودع، وCloudflare Worker `dzagent` هو الـBackend الفعلي؛ `dzagent.app` نطاق مخصص للـWorker. Vercel ليس مستضيف التطبيق أو الـBackend، لذلك Vercel Preview ليس معيار نشر DZ CINÉMA.
- **التحقق من Cloudflare:** تم فحص Worker `dzagent` قراءةً فقط. ظهرت إعدادات Worker Previews مفعلة، كما أن نسخة الإنتاج الحالية تخدم النطاق `dzagent.app`. لم تُغيّر أي إعدادات أو نسخ منشورة.
- **الملفات المضافة/المعدلة:**
  - `lib/dz-cinema-source-manager.js`: فاحص مصادر يعتمد على sourceId من الكتالوج فقط، مع allowlist لنطاقات الناشرين، HTTPS حصراً، HEAD أولاً وGET محدود بـRange عند رفض HEAD، ومنع اتباع التحويلات تلقائياً.
  - `workers/entry.js`: مسار Worker مستقل `GET /api/dz-cinema/verify?sourceId=...`؛ لا يقبل URL من المستخدم ولا يمرر أو ينقل ملفات فيديو.
  - `src/pages/DZCinema.tsx` و`src/styles/dz-cinema.css`: زر تحقق لكل ناشر، مع عرض حالة HTTP وتوقيت الفحص ورسالة عربية.
  - `tests/dz-cinema-source-manager.test.js`: اختبارات الوصول، المنع، fallback محدود، ورفض URL خارجي/معرّف غير معروف.
  - `package.json`: إدراج اختبار مدير المصادر في سلسلة البناء.
- **حدود ما يثبته الفحص:** استجابة صفحة الناشر لا تعني أن فيديو محدداً قابل للتشغيل، أو أن ترخيصه يسمح بإعادة عرضه، أو أنه متاح في الجزائر. لا تُعرض نتيجة الفحص كضمان تشغيل.
- **الاختبارات:** يجب أن تنجح جميع اختبارات GitHub وTypeScript وVite وWorker dry-run قبل الدمج. لا نشر إنتاجي من هذا الفرع.
- **ملاحظة:** لم يُبنَ المشغل الداخلي بعد؛ لا يزال يتطلب ربط فيديوهات محددة ذات تراخيص واضحة واختباراً منفصلاً لكل فيديو في الجزائر وAndroid Chrome.


- **توسيع كتالوج الأنمي والرسوم:** أضيفت عناوين TMS الإضافية من صفحة الناشر الرسمية، ومنها Cat's Eye وSpace Adventure Cobra وThe Gutsy Frog وSherlock Hound وYowamushi Pedal وTreasure Island وغيرها. أضيفت أيضاً أعمال Blender Studio مثل Sprite Fright وCoffee Run وCosmos Laundromat وAgent 327 وCaminandes وGlass Half. هذه إضافات فهرسة واكتشاف فقط؛ لا تُعامل تلقائياً كمصادر تشغيل مرخصة. صفحة TMS الرسمية تسرد قوائم حلقات كاملة لعدد من العناوين: `https://tmsanime.com/anime-on-tms-official-channel`، وصفحة Blender Studio تعرض أفلامه ومشاريعه: `https://studio.blender.org/films/`.


- **روابط حلقات TMS المباشرة المؤكدة من صفحة الناشر:** أضيف رابط قائمة GOD MARS الرسمية على YouTube `https://www.youtube.com/playlist?list=PLj2Ugc-vxcWGDWFMIlD5i-gz3u2s4tMa-`، وقائمة The Gutsy Frog الرسمية `https://www.youtube.com/playlist?list=PLj2Ugc-vxcWG_zTnv_Bzlo_T9tG2xDmzD`. زر التفاصيل يفتح قائمة الناشر الرسمية لهذين العنوانين، ولا يدّعي تشغيلها داخل DZ CINÉMA. أضيفت كذلك عناوين أخرى من صفحة TMS الرسمية مثل ZINBA وGod Mazinger وTetsujin 28 وKnight Hunters Eternity وRequiem from the Darkness وWe Rent Tsukumogami وZ/X IGNITION وYowamushi Pedal Grande Road وAnisava وThe Journey Home.


- **توسيع مصادر الكرتون والأطفال:** أضيفت WildBrain Kids وWildBrain Action Arena وWB Kids وSesame Street وPBS KIDS. تمت إضافة فهرسة أولية لأعمال مثل Caillou وInspector Gadget وTeletubbies وGrizzy and the Lemmings وTom and Jerry وLooney Tunes وScooby-Doo وDaniel Tiger وWild Kratts وClifford وWork It Out, Wombats!. المصادر الرسمية تؤكد وجود حلقات كاملة أو تجميعات لبعض هذه القنوات، لكن توفر كل عنوان في الجزائر لا يزال يتطلب اختباراً مستقلاً. الروابط الرسمية:
  - WildBrain Kids: `https://www.youtube.com/@WildBrainKids`
  - WildBrain Action Arena: `https://www.youtube.com/@WildBrainActionArena`
  - WB Kids: `https://www.youtube.com/@wbkids`
  - Sesame Street: `https://www.youtube.com/@SesameStreet`
  - PBS KIDS: `https://pbskids.org/videos`


## 2026-12-13 — توسيع فهرس الأنمي بمصدر VIZ الرسمي

- أضيف مصدر VIZ Media الرسمي إلى كتالوج DZ CINÉMA وإلى قائمة النطاقات المسموح بها في فاحص المصادر.
- أضيفت أربعة عناوين: Death Note وHunter x Hunter وInuyasha وNaruto، مع روابط قوائم YouTube الرسمية التي تشير إليها صفحة VIZ.
- مرجع الإثبات: صفحة VIZ الرسمية «Watch Anime for Free on YouTube!» بتاريخ 2024-11-06؛ تذكر الحلقات والقوائم لهذه الأعمال. الروابط ليست ضماناً لاستمرار القوائم أو إتاحتها في الجزائر.
- تبقى العناوين عناصر فهرسة وروابط ناشر خارجي فقط؛ لا أضيف روابط تشغيل داخلية ولا أزعم توفرها في الجزائر أو خلو YouTube من الإعلانات.
- التغيير على فرع `feat/dz-cinema-foundation-20261213` فقط. لا دمج ولا نشر إنتاجي ولا تعديل Cloudflare/Vercel/DNS أو DZTube.
- Commit catalog: `1f9d3b9f095b161a46f12ffde066f3561db6f263`; source allowlist: `db1539768455a5073a8d6673738f4d0b58119d5b`; regression tests: `c5c33aed3e7b8df38f2cd0291f6d9b720c20c8b9`.
- الخطوة التالية: تشغيل CI على أحدث SHA، ثم فحص قوائم VIZ من الجزائر قبل إظهار أي حالة «متاح للمشاهدة».


## 2026-12-13 — توسعة إضافية من دليل VIZ الرسمي 2026

- أضيفت 14 بطاقة اكتشاف من دليل VIZ المنشور في 25 أغسطس 2026: مجموعة أفلام BLEACH، RWBY، Yashahime، Yaiba، Blue Dragon، Captain Tsubasa، Captain Tsubasa: Junior Youth Arc، Bakuman، Genie Family 2020، Zom 100، Sailor Moon، Ranma 1/2، Vampire Knight، وMr. Osomatsu.
- لم تُنشأ روابط قوائم مخمّنة لهذه العناوين؛ زر الناشر يوجه إلى قناة/قوائم VIZ الرسمية، وتظل حالة كل عنوان «فهرسة/تحقق مطلوب».
- صفحة VIZ الرسمية تصف مجموعة متزايدة من الأعمال المجانية على YouTube، لكن لا تثبت أن كل عنوان متاح في الجزائر أو أن كل الحلقات كاملة. كما تنص صفحة شركاء البث لدى VIZ أن التوفر يختلف حسب البلد والنسخة.
- المصدر: https://www.viz.com/blog/posts/your-anime-guide-on-youtube (25 Aug 2026) و https://www.viz.com/anime/streaming
- لا تغيير في المشغل أو صلاحيات التشغيل أو Worker API. لا دمج ولا نشر إنتاجي.

- تنبيه توفر جغرافي: VIZ نفسها تقول إن توفر السلاسل يختلف حسب المنصة والبلد والنسخة، وتقارير منشورة عام 2023 وثّقت حجب بعض قوائم YouTube خارج الولايات المتحدة. لذلك يظل فحص الجزائر شرطاً قبل وسم أي عنوان بأنه متاح. لا يعني هذا أن الحجب الحالي مؤكد لكل عنوان.


## 2026-12-14 — DZ CINÉMA: إصلاح أنواع الصور وإضافة صورة Hero موثقة

- **فرع العمل:** `feat/dz-cinema-image-first-20261214`، PR [#251](https://github.com/Nadirinfograph23/DZ-GPT/pull/251). لا دمج ولا نشر إنتاجي.
- **سبب الإصلاح:** CI على commit `d6e34df67324b06853259d1f84f416f7ea826b25` كشف أخطاء TypeScript لأن `CinemaItem` لا يعرّف حقول الصور المستخدمة في الواجهة.
- **الإصلاح:** أضيفت الحقول الاختيارية `videoId` و`thumbnailUrl` و`posterUrl` إلى `src/lib/dz-cinema-catalog.d.ts`، commit `2a258ec34c63ee3368a48cf4a72de26402fd5f70`. نجحت فحوص CI الثلاثة لهذا commit: Validate dashboard data fix وDZ Agent Live TV CI وCurrent Officeholder Verification CI.
- **تطوير Hero:** استُبدلت الملصقات الزخرفية بصورة العنوان المميز الموثقة من فيديو Blender الرسمي؛ النقر يفتح تفاصيل Big Buck Bunny ولا يطلق تشغيل فيديو وهمياً. الصورة تُحمّل بأولوية عالية لأنها أعلى الصفحة، بينما صور البطاقات تبقى lazy-loaded. التغييرات في `src/pages/DZCinema.tsx` و`src/styles/dz-cinema.css` و`docs/dz-cinema-visual-system.md`، وآخر SHA لهذه المجموعة `1044b331fa3ab08da66eac926792e8160a812cd3`.
- **CI على SHA الأخير:** نجحت فحوص Validate dashboard data fix وDZ Agent Live TV CI وCurrent Officeholder Verification CI (Actions runs: [49238523097](https://github.com/Nadirinfograph23/DZ-GPT/actions/runs/49238523097)، [49238523105](https://github.com/Nadirinfograph23/DZ-GPT/actions/runs/49238523105)، [49238523132](https://github.com/Nadirinfograph23/DZ-GPT/actions/runs/49238523132)).
- **المتبقي:** لم تُغطَّ الصور جميع عناصر الكتالوج الـ81؛ لم يُدمج بعد تصنيف الوثائقيات في واجهة الصفحة؛ لا يوجد مشغل فيديو داخلي أو تحقق تشغيل فعلي من الجزائر؛ ولم يتم فحص بصري حقيقي على Android والكمبيوتر.
- **الحماية:** لا تغييرات في Worker أو DZTube أو Live TV أو Radio أو التنزيلات أو DNS. لا نشر Vercel. لا تعتبر CI نجاحاً بصرياً أو إثبات تشغيل المحتوى.
- **الخطوة التالية:** توصيل تصنيفات الوثائقيات ومصادرها بالواجهة، ثم توسيع سجلات الفيديوهات المحددة ذات روابط الناشرين والصور الدقيقة، مع إبقاء أي عنوان غير متحقق كعنصر فهرسة فقط.


## 2026-12-14 — DZ CINÉMA: ربط تصنيفات الوثائقيات ومصادرها بالواجهة

- **الفرع:** `feat/dz-cinema-image-first-20261214`، PR #251 (مسودة مفتوحة؛ لا دمج ولا نشر).
- **التغيير:** تم توصيل `DOCUMENTARY_CATEGORIES` و`DOCUMENTARY_SOURCES` من `src/lib/dz-cinema-documentary.js` بصفحة `src/pages/DZCinema.tsx`.
- **واجهة الوثائقيات:** ستظهر أزرار تصنيف «الحيوانات والطبيعة»، «التكنولوجيا والاختراعات»، «التاريخ والحضارات»، «الحقائق والاكتشافات»، «الحوادث والكوارث»، و«الهندسة والمشاريع العملاقة»، إضافة إلى «الكل». اختيار التصنيف يفلتر عناوين الوثائقيات التي لها ربط تصنيفي موثق.
- **دليل المصادر:** تظهر القنوات الوثائقية الثمانية بحسب التصنيف المختار، مع اللغة ورابط القناة الرسمية. أضيف تنبيه واضح بأن رابط القناة لا يثبت مجانية كل فيديو أو توفره في الجزائر أو حق إعادة بثه.
- **التنسيق:** تصميم متجاوب للهواتف والكمبيوتر، مع أزرار تصنيف قابلة للتمرير أفقياً على الشاشات الصغيرة وبطاقات مصادر متجاوبة.
- **الاختبار:** أضيف `tests/dz-cinema-documentary.test.js` للتحقق من وجود التصنيفات الستة، مصادر HTTPS، ربط كل عمل بمصدر وتصنيف معروف، وروابط فيديوهات محددة من الناشر. أُدرج الاختبار في بداية `npm run build` عبر `package.json`.
- **Commits:** واجهة `aab9a78173d6e1991718ea0ea1e9fe6673a2ecfb`؛ CSS `65c153ba15aa2b238426418d027cab0b62babb0a`؛ build test hook `9bc45786f16f64ef8c6d53892339c72e26ebd100`؛ اختبار الوحدة `0bd648433f02e9d60bfcb938fcebdb28611aa604`.
- **CI:** GitHub Actions بدأت على SHA `0bd648433f02e9d60bfcb938fcebdb28611aa604`؛ وقت تدوين السجل كانت عدة وظائف ما تزال قيد التنفيذ. لا يوجد حتى الآن إثبات نجاح `npm run build` أو فحص مرئي للهاتف/الكمبيوتر.
- **حدود البيانات الحالية:** يوجد حالياً عنوان وثائقي محدد واحد مربوط بتصنيفاته في بيانات الوثائقيات؛ بقية المصادر تظهر كقنوات اكتشاف ولا تُعرض كعناوين قابلة للتشغيل. لا مشغل جديد ولا روابط بث مخمّنة.
- **الحماية:** لا تعديل Worker أو DZTube أو Live TV أو Radio أو download contexts أو DNS، ولا نشر Vercel/Cloudflare.
- **الخطوة التالية:** توسيع مجموعة العناوين الوثائقية المحددة من فيديوهات الناشرين الرسمية مع روابط وصور مطابقة لكل فيديو، ثم استكمال اختبار البناء والواجهة قبل أي دمج.


## 2026-12-14 — DZ CINÉMA: توسيع العناوين الوثائقية الموثقة ومعالجة أنواع TypeScript

- **فرع العمل:** `feat/dz-cinema-image-first-20261214`، PR #251 مسودة مفتوحة، غير مدموج وغير منشور.
- **توسعة العناوين:** أصبح في فهرس الوثائقيات 7 أعمال محددة بروابط فيديو دقيقة وصور مصغرة مبنية على Video ID:
  - الجزيرة الوثائقية: «حيوانات ترى المستقبل»، «من رحم العواصف»، «أسرار المدن المفقودة | تيكال»، «ساعة الجزري»، «الحفارة»، «البشير الإبراهيمي».
  - ناشونال جيوغرافيك أبوظبي: «الانهيار فوق كاتماندو».
- **التصنيف:** رُبطت العناوين بتصنيفات الحيوانات والطبيعة، التكنولوجيا والاختراعات، التاريخ والحضارات، الحقائق والاكتشافات، الحوادث والكوارث، والهندسة والمشاريع العملاقة. لم تُنشأ روابط تشغيل أو صور تخمينية.
- **مصادر التحقق:** قنوات الناشرين الرسمية على YouTube، مع بحث عن الفيديوهات المحددة والعناوين والوصف؛ مثال رابط فيديو مباشر من قناة الجزيرة الوثائقية للحفارة: `https://www.youtube.com/watch?v=lZ4mmzUKzmo`، وفيديو Nat Geo: `https://www.youtube.com/watch?v=yQ-v7ItXdBM`. thumbnails مشتقة من معرفات الفيديو المطابقة. هذا لا يثبت توفر التشغيل في الجزائر أو الإذن بإعادة البث.
- **فشل CI الذي عولج:** TypeScript لم يجد تعريفات للموديول `dz-cinema-documentary.js` وأظهر implicit-any. أضيف `src/lib/dz-cinema-documentary.d.ts` لتعريف الفئات والمصادر والعناوين ودالة البحث، وتم تضييق نوع Map في صفحة DZCinema.
- **الاختبارات:** أضيف `tests/dz-cinema-documentary.test.js` إلى بداية `npm run build`، ويتحقق من 7 عناوين على الأقل، والتصنيفات الستة، وروابط HTTPS، ووجود مصدر وتصنيف صالحين لكل عنوان.
- **Commits الأخيرة:** توسيع الكتالوج `ef3daf29c7405f67e0eabed55478b1f051239984`؛ تصنيفات البيانات `2355ebfa17934281cc9de19aa50029fd19c08fcc`؛ اختبار التوسعة `e5c9551a3d31d620ff9bc37572dba4ba90370d17`؛ تعريفات TypeScript `81910c022d969180ce6fd79b6058829299f2d6f3`؛ ضبط نوع Map `64118a1cf130a457ecbee67a3b7e04553eedd961`.
- **CI:** بعد إضافة تعريفات TypeScript نجحت 8 وظائف CI على SHA `81910c022d969180ce6fd79b6058829299f2d6f3`، منها DZ Agent Live TV وBook Finder وDynamic Router وFootball Matchday وDZ Tube verification. على SHA الأحدث `64118a1cf130a457ecbee67a3b7e04553eedd961` ما زالت بعض وظائف البناء قيد التنفيذ وقت آخر فحص؛ لا تعلن اكتمال البناء حتى تنتهي.
- **حدود التشغيل:** جميع الأعمال السبعة روابط ناشر/تضمين خارجي فقط؛ لا مشغل داخلي مضاف، ولا اختبار فيديو فعلي من الجزائر، ولا اختبار بصري Android/PC.
- **الحماية:** لا تغييرات في Worker أو DZTube أو Live TV أو Radio أو التنزيلات أو DNS؛ لا نشر Vercel أو Cloudflare.
- **الخطوة التالية:** مراقبة CI على SHA `64118a1cf130a457ecbee67a3b7e04553eedd961` وإصلاح أي فشل قبل متابعة تطوير المشغل، ثم اختبار فيديوهات محددة من الجزائر على Android والكمبيوتر.


### متابعة CI النهائية — 2026-12-14
- اكتملت وظائف CI الثماني على SHA البرمجي `64118a1cf130a457ecbee67a3b7e04553eedd961` بنتيجة `success`: Current Officeholder Verification، Book Finder Regression، Dynamic Router and Evidence Guard، DZ Agent Live TV، DZ Tube Free Download Verification، Programming Agent Regression، Validate Football Matchday Feature، وValidate dashboard data fix.
- تم فحص سجل وظيفة Programming Agent Regression: ظهر سطر نجاح اختبار `DZ CINÉMA documentary taxonomy tests passed`، ثم `tsc -b` و`vite build`، واكتمل البناء دون أخطاء TypeScript.
- أخطاء البناء السابقة على SHA `6302e28` كانت بسبب غياب تعريفات TypeScript لموديول الوثائقيات؛ تمت معالجتها بإضافة `dz-cinema-documentary.d.ts` وتحديد نوع Map، ثم نجح البناء على SHA `64118a1`.
- آخر HEAD للفرع بعد تحديث سجل التسليم فقط: `5e93aa6f2e089578c838ae4e3999a9e67f9f6589`. هذا commit توثيقي لا يغيّر التطبيق؛ لذلك نتيجة CI البرمجية أعلاه تنطبق على الكود في `64118a1`.
- PR #251 ما زال Draft/Open وغير مدموج. لا نشر إنتاجي ولا اختبار بصري حقيقي بعد.


## 2026-12-14 — DZ CINÉMA: تضمين مشغّل الناشر الرسمي داخل تفاصيل العمل

- **التغيير:** أضيف زر «تشغيل بمشغّل الناشر» داخل نافذة تفاصيل العنوان عندما يحتوي الكتالوج على `videoId` موثّق. يفتح مشغّل YouTube الرسمي عبر نطاق الخصوصية `youtube-nocookie.com/embed/<videoId>` بعد ضغط المستخدم، دون autoplay.
- **التجربة:** يحتفظ المستخدم برابط فتح الفيديو على YouTube كخيار احتياطي إذا منع الناشر التضمين أو لم يعمل الفيديو في منطقته. تظهر ملاحظة أن الفيديو يخضع لسياسات الناشر والإعلانات والقيود الجغرافية، وأن التضمين لا يمنح DZ CINÉMA حقوق إعادة البث.
- **الحدود التقنية:** هذا تضمين لمشغّل الناشر، وليس مشغلاً داخلياً مستقلاً ولا Proxy للفيديو. لم تتم إضافة تجاوز DRM أو geo-block، ولا نقل بايتات الفيديو عبر Cloudflare Worker.
- **الملفات:** `src/pages/DZCinema.tsx` و`src/styles/dz-cinema.css`. أضيف اختبار يضمن أن صورة كل عنوان وثائقي تطابق Video ID الدقيق في `tests/dz-cinema-documentary.test.js`.
- **Commits:** واجهة المشغّل `06c713b86ef8c68d1b862909693e58d7fa7d42e4`؛ CSS `5752c43509b750f93fcf739e2ab8c534d7a1bdd2`؛ اختبار تطابق thumbnail/video ID `9840ed753724cdc3587798eaf7b15e21ae8cd94b`.
- **CI:** فحوص جديدة بدأت على SHA `5752c43509b750f93fcf739e2ab8c534d7a1bdd2`، والاختبار الإضافي دفع commit أحدث؛ يلزم انتظار فحوص آخر HEAD قبل إعلان نجاح هذه المرحلة.
- **ما لم يُثبت:** لم يتم اختبار الفيديوهات فعلياً من الجزائر أو على Android/PC، وقد يمنع الناشر التضمين لفيديو محدد. لا يزال المشغل الداخلي MP4/HLS للمصادر المرخصة مرحلة مستقلة لاحقة.
- **الحماية:** لا تغيير Worker أو DZTube أو Live TV أو Radio أو التنزيلات أو DNS؛ لا دمج ولا نشر إنتاجي.


### متابعة نهائية — مشغّل الناشر وفحص تطابق الصور — 2026-12-14
- كشف اختبار تطابق thumbnails أن أول عنصر وثائقي في ملف التصنيفات كان يفتقد نسختي `videoId` و`thumbnailUrl` رغم وجودهما في الكتالوج الرئيسي؛ أضيفت القيم المطابقة للفيديو الرسمي `MU6_ZT5zo_s` في commit `08c53d36dedddaa1dcd1c795ed5af9b818d39c14`.
- على SHA `08c53d36dedddaa1dcd1c795ed5af9b818d39c14` نجحت جميع وظائف CI الثماني، ومنها Programming Agent Regression. سجل الوظيفة يؤكد نجاح اختبار `DZ CINÉMA documentary taxonomy tests passed` ثم `tsc -b` و`vite build` دون أخطاء TypeScript.
- أضيف تضمين YouTube privacy-enhanced بعد ضغط المستخدم في نافذة تفاصيل العمل، مع رابط فتح خارجي كخيار احتياطي وتنبيه أن الإعلان/القيود والحقوق تبقى لدى الناشر. هذا ليس مشغلاً داخلياً مستقلاً.
- **حالة الفرع:** PR #251 ما زال Draft/Open وغير مدموج. لم يحدث نشر Cloudflare أو Vercel. لا يوجد فحص بصري حقيقي أو اختبار تشغيل من الجزائر بعد.
- **الخطوة التالية:** معاينة الواجهة على Android والكمبيوتر واختبار كل فيديو مضمّن من الجزائر؛ بعدها فقط يُبحث في مشغل MP4/HLS داخلي للمصادر المرخصة والمصرح بها.


## 2026-12-14 — DZ CINÉMA internal MP4/HLS player foundation

- Added isolated `src/components/DZCinemaPlayer.tsx`; it supports native MP4 playback and HLS via the already-installed `hls.js`, with native HLS fallback, cleanup, fatal-error feedback, browser controls, inline mobile playback, and visible attribution/license link.
- Connected the player to title details through explicit `playbackUrl`, `playbackType`, `playbackAttribution`, and `playbackLicenseUrl` fields. No generic catalogue item is treated as playable merely because it has a publisher URL or YouTube ID.
- Enabled internal playback for Big Buck Bunny using Blender's official direct MP4 release URL. The title is CC BY 3.0; its attribution is shown and the original end credits must remain intact. Official source: https://peach.blender.org/download/ and https://download.blender.org/demo/movies/BBB/.
- Kept the official YouTube embed as an optional publisher-player fallback for the same title. Other YouTube-only titles continue to use publisher embeds; no rights are inferred from the embed.
- Added catalog regression assertions for the internal-player allowlist and attribution metadata. Player is route-local to DZ CINÉMA and does not import or modify DZTube, Live TV, Radio, or shared media contexts.
- This branch is not a production deployment branch: `.github/workflows/deploy-cloudflare-worker.yml` deploys only on pushes to `devin/1774405518-init-dz-gpt` and `main`; this feature branch does not trigger production deployment. Do not merge or deploy without explicit approval.
- CI/build and actual playback from Algeria still need to be run/verified. A configured direct URL and successful compilation do not prove that the source responds with browser-compatible range requests in the user's network.


### متابعة CI — إصلاح نوع HLS

- كشف أول فحص TypeScript أن تعريف متغير HLS استخدم قيمة الاستيراد كنوع (`Hls | null`). تم إصلاحه في `src/components/DZCinemaPlayer.tsx` باستخدام `InstanceType<typeof Hls>`، ما يسمح باستنتاج أنواع callback الخاصة بأحداث HLS.
- commit الإصلاح: `c8a89fa7b51d5f57235c1c014b9b5d58950c59d8`.
- نتائج CI السابقة تخص SHA الأسبق `985436b16705b20ab94bc86d25b512034535e22d`، وقد فشلت في خطوة TypeScript لهذا السبب. لا تعتبر الإصلاح ناجحاً حتى تعمل مجموعة الاختبارات والبناء على commit الإصلاح أو أحدث منه.


### متابعة CI الثانية — ضبط callback لأخطاء HLS

- كشف فحص TypeScript الثاني أن تعريف callback لأحداث HLS لا يمرر الأنواع السياقية في إصدار hls.js المستخدم. تم ضبط callback صراحةً باستقبال `unknown[]` ثم قراءة `fatal` عبر نوع ضيق آمن.
- commit الإصلاح: `e71bbbabc2e17a480a974dc69d3c4fc226518a48`.
- يجب إعادة تشغيل CI على HEAD الأحدث قبل اعتماد الإصلاح؛ لا تزال اختبارات البناء قيد التحقق.


### DZ CINÉMA — تقوية التشغيل الداخلي (14 ديسمبر 2026)

- تم تحسين `src/components/DZCinemaPlayer.tsx` لإظهار حالة تجهيز الفيديو، وإظهار رسالة واضحة عند فشل MP4 أو HLS أو عند حدوث خطأ HLS قاتل.
- يظل التشغيل بمبادرة المستخدم فقط؛ لا يوجد autoplay، ولا تمرير للفيديو عبر Cloudflare Worker.
- تم الحفاظ على HLS.js مع دعم HLS الأصلي في المتصفحات التي توفره، ودعم MP4 عبر عنصر الفيديو الأصلي.
- تبقى نسبة المصدر والرخصة ظاهرة أسفل المشغّل.
- أضيف اختبار `tests/dz-cinema-player.test.js` إلى أمر build للتحقق من controls وplaysInline وHLS وظهور الأخطاء وعدم استخدام proxy.
- أضيفت حالة تحميل بسيطة ومتوافقة مع الهاتف في `src/styles/dz-cinema.css`.
- لا يثبت اختبار الشيفرة أن روابط البث تعمل فعلياً من الجزائر؛ يلزم اختبار تشغيل حقيقي على Android وPC لكل مصدر قبل توسيع قائمة روابط MP4/HLS.
- لا يزال PR #251 مسودة مفتوحة ولم يتم دمجه أو نشره. لا تغييرات على Worker أو Vercel أو DZTube أو Live TV أو Radio.


### DZ CINÉMA — مسار احتياطي داخل المشغّل (14 ديسمبر 2026)

- أضيف إلى `DZCinemaPlayer` خيار `onPublisherFallback` الاختياري.
- عند فشل MP4 أو HLS، تظهر رسالة الخطأ وزر «جرّب مشغّل الناشر داخل DZ CINÉMA» إذا كان للعمل `videoId` رسمي متاح.
- الزر يغلق المشغّل الداخلي ويفتح تضمين YouTube privacy-enhanced داخل نافذة تفاصيل العمل نفسها؛ لا يفتح صفحة خارجية تلقائياً.
- إذا لم يوجد `videoId`، لا يظهر زر احتياطي وهمي.
- أضيفت اختبارات تغطي وجود callback ورسالة الانتقال إلى مشغّل الناشر.
- ما زال يلزم اختبار تشغيل فعلي لكل عنوان من الجزائر؛ نجاح الاختبارات لا يثبت إتاحة الفيديو أو السماح بالتضمين.
- التغييرات محصورة في DZ CINÉMA، ولم يتم تعديل Worker أو إعدادات Vercel أو DZTube أو Live TV أو Radio.

### DZ CINÉMA — إعادة ضبط حالة المشغّل بين العناوين (14 ديسمبر 2026)

- تمت إضافة effect في تفاصيل العمل لإغلاق المشغّل الداخلي ومشغّل الناشر عند تغيّر `item.id`.
- يمنع ذلك انتقال حالة تشغيل عنوان سابق إلى العنوان التالي عند التنقل بين بطاقات المكتبة.
- أضيف assertion إلى اختبار `dz-cinema-player.test.js` للتحقق من إعادة الضبط.
- هذا اختبار ثابت لمصدر الواجهة؛ يلزم لاحقاً اختبار تفاعلي على الهاتف والكمبيوتر.


## 2026-12-14 — DZ CINÉMA: توسيع دليل مصادر الوثائقيات

- أضيف مصدران رسميان/ناشران إلى دليل الوثائقيات: PBS Terra للعلوم والطبيعة والتكنولوجيا، وFree Documentary — History للتاريخ والحقائق.
- أضيف المصدران إلى كل من `DOCUMENTARY_SOURCES` و`CINEMA_SOURCES` حتى تتطابق واجهة الاكتشاف مع دليل المصادر العام.
- تم توسيع اختبار الوثائقيات ليتحقق من وجود المصدرين وروابط القنوات المحددة.
- التوثيق يوضح أن هذه قنوات اكتشاف وليست عناوين فيديو قابلة للتشغيل تلقائياً؛ يجب إضافة فيديو محدد من الناشر وصورته المطابقة بعد التحقق من الإتاحة في الجزائر.
- مصادر التحقق: PBS Digital Studios الرسمية تصف PBS Terra بأنها وجهة العلوم والطبيعة؛ وقناة YouTube الرسمية PBS Terra تعرض محتوى الطبيعة والعلوم والتقنية. قناة Free Documentary — History تعرض محتوى تاريخياً وتذكر بيانات الناشر Quintus Studios.
- لا تغييرات في المشغّل أو Worker أو DZTube أو Live TV أو Radio أو التنزيلات. لا دمج ولا نشر إنتاجي.


### DZ CINÉMA — توسيع التشغيل الداخلي لأفلام Blender المفتوحة (14 ديسمبر 2026)

- أضيف تشغيل داخلي لعنوان **Tears of Steel** عبر رابط MOV مباشر على خادم Blender الرسمي: `https://download.blender.org/demo/movies/ToS/tears_of_steel_720p.mov`.
- تم توسيع نوع المشغّل لدعم حاوية MOV عبر عنصر HTML video نفسه، دون proxy أو تحويل ملفات.
- بيانات النسب: `(CC) Blender Foundation | mango.blender.org`، والرخصة CC BY 3.0 مع إبقاء شارة النهاية الأصلية كاملة.
- تم ربط صورة مصغرة وفيديو الناشر الرسمي المطابق `R6MlUcmOul8` كخيار بديل داخل DZ CINÉMA.
- تم تحديث اختبار الكتالوج ليتحقق من عنوان Tears of Steel والرابط ونوع MOV والرخصة، مع الحفاظ على تحقق Big Buck Bunny بصيغة MP4.
- أضيف تحقق ثابت لقبول MOV في المشغّل.
- ملاحظة توافق: MOV لا يعمل بالضرورة في كل متصفح/جهاز؛ عند فشل التشغيل يظهر خيار مشغّل الناشر. يلزم اختبار فعلي على Android وPC.


### DZ CINÉMA — ربط Cosmos Laundromat بالناشر الرسمي (14 ديسمبر 2026)

- تم تحديث بطاقة **Cosmos Laundromat: First Cycle** إلى عنوان العمل المحدد بدلاً من اسم عام.
- أضيف رابط الفيديو الرسمي من قناة Blender Foundation: `https://www.youtube.com/watch?v=Y-rmzh0PI3c` وصورته المصغرة المطابقة من نفس معرّف الفيديو.
- يفتح العنوان عبر مشغّل YouTube الرسمي المضمّن داخل تفاصيل DZ CINÉMA.
- لم تتم إضافة `playbackUrl`؛ لا ندّعي وجود رابط بث مباشر مرخص أو تشغيل داخلي لهذا العمل.
- أضيف اختبار يضمن تطابق رابط الفيديو والصورة وعدم إظهار تشغيل داخلي غير متحقق.
- مرجع التحقق: قناة Blender الرسمية تصف العمل بأنه الفيلم المفتوح «Cosmos Laundromat: First Cycle»؛ وصف الناشر يذكر إتاحة الفيلم وإعادة المزج وفق ترخيصه. يبقى التشغيل تابعاً لسياسات YouTube وإتاحة الجزائر.


### DZ CINÉMA — ربط Sintel وSpring بالمصادر الرسمية (14 ديسمبر 2026)

- أضيفت روابط فيديوهات Blender / Blender Studio الرسمية إلى بطاقتي **Sintel** و**Spring** مع صور مصغرة من معرّفات الفيديو نفسها.
- بيانات الرخصة: Sintel — CC BY 3.0؛ Spring — CC BY 4.0 وفق صفحة الترخيص الخاصة بمشروع Spring.
- التشغيل عبر تضمين مشغّل الناشر الرسمي داخل صفحة التفاصيل. لم تتم إضافة روابط MP4 مباشرة، لذلك لا يُعرض أي ادعاء بتشغيل داخلي لهذين العنوانين.
- أضيفت اختبارات تؤكد تطابق معرّفات الفيديو والصور والرخصة وعدم وجود `playbackUrl` غير متحقق.
- التحقق المرجعي: قناة Blender الرسمية لفيلم Sintel، وقناة Blender Studio الرسمية لفيلم Spring، وصفحة Spring Licensing.


### DZ CINÉMA — تصحيح نطاق PBS Terra في فاحص المصادر

- كشف CI أن عنوان PBS Terra الرسمي يستخدم المضيف `youtube.com` دون بادئة `www`، بينما كانت قائمة السماح تحتوي `www.youtube.com` فقط.
- أضيف المضيف الدقيق `youtube.com` إلى allowlist الخاصة بالمصدر `pbs-terra` فقط؛ لم تتم إضافة wildcard أو توسيع السماح العام.
- اختبار فاحص المصادر الحالي يمر على كل مصدر في الكتالوج ويتأكد من أن المضيف معتمد؛ يعاد تشغيله ضمن CI بعد التصحيح.


### DZ CINÉMA — إضافة قناتي الطبيعة والمحيطات من Free Documentary
- أضيف المصدران الرسميان `Free Documentary — Nature` (`@FreeDocumentaryNature`) و`Free Documentary — Ocean` (`@FreeDocumentaryOcean`) إلى دليل الوثائقيات والكتالوج العام.
- التصنيفات: Nature للحيوانات والطبيعة والحقائق والكوارث؛ Ocean للحيوانات والحقائق والهندسة البحرية.
- أضيفت المضيفات الدقيقة `www.youtube.com` و`youtube.com` إلى allowlist لكل مصدر، مع اختبارات تتأكد من ظهور المصادر الجديدة.
- القناتان تابعتان لشبكة Quintus Studios بحسب صفحات YouTube الموثقة؛ إدراجهما يضيف مسارات اكتشاف فقط، ولا يثبت أن كل فيديو متاح أو قابل للتضمين في الجزائر.
- لا دمج ولا نشر إنتاجي، ولا تغيير في Worker أو DZTube أو Live TV أو Radio.


### DZ CINÉMA — أول عنوان محدد من Free Documentary Nature
- أضيف فيلم «بحر باندا | الحياة في أعمق بحار العالم» إلى `DOCUMENTARY_ITEMS` وإلى `CINEMA_ITEMS` حتى يظهر فعلياً في بطاقات المكتبة ومرشحات التصنيف.
- رابط الناشر المحدد: `https://www.youtube.com/watch?v=aHuLeiTBR_U`، والصورة مشتقة من نفس Video ID. التصنيف: الحيوانات والحقائق؛ المصدر: Free Documentary — Nature.
- اختبارات الوثائقيات والكتالوج تتحقق من تطابق Video ID والصورة والمصدر في الملفين.
- التحقق من الفيديو جاء من صفحة قناة Free Documentary Nature الموثقة التي تعرض العنوان والوصف؛ التشغيل يبقى عبر تضمين الناشر ويتطلب فحص التوفر الجغرافي.

### DZ CINÉMA — دليل الإعلانات التشويقية للأفلام (14 ديسمبر 2026)

- أضيف دليل لقنوات ناشري الإعلانات الرسمية: Warner Bros. وUniversal Pictures وSony Pictures Entertainment وParamount وDisney وLionsgate وA24 وNetflix وPrime Video وApple TV وBlender Studio.
- أضيف إلى تفاصيل كل عمل سينمائي زر مستقل للبحث عن الإعلان الرسمي المطابق بعنوان الفيلم؛ لا يعاد استخدام معرّف فيديو الفيلم الكامل كأنه إعلان.
- تدعم بنية بيانات العنوان حقولاً مستقلة للإعلان (`trailerVideoId` و`trailerUrl` و`trailerSource`) حتى يمكن تضمين إعلان رسمي محدد داخل DZ CINÉMA بعد التحقق من القناة والعنوان.
- إذا لم يتوفر معرّف إعلان رسمي موثوق، يفتح الزر بحث YouTube بعنوان العمل وعبارة Official Trailer بدلاً من عرض مشغّل أو صورة مصطنعة.
- يظل زر تشغيل الفيلم الكامل منفصلاً وواضح التسمية عن زر الإعلان التشويقي.
- لم تتم إضافة معرّفات Trailer إلا بعد التحقق من تطابقها مع العمل وناشره الرسمي. أضيف لاحقاً إعلانان/تشويقان محددان لـ Blender كما هو موثق أدناه؛ بقية العناوين تستخدم بحثاً دقيقاً عن الإعلان ولا تعرض فيديو غير مؤكد.
- التغييرات ضمن PR #251 فقط؛ لا دمج ولا نشر، ولا تعديل لـ Cloudflare Worker أو Vercel أو DZTube أو Live TV أو Radio.

- أضيف إعلانان/تشويقان رسميان محددان إلى كتالوج Blender: `Cosmos Laundromat: First Cycle` عبر `u8Y6S6ev-Vg`، و`Elephants Dream` عبر teaser `9hadPkDuTrE`. كلاهما من قناة Blender الموثقة، وحُفظت بيانات الإعلان في حقول مستقلة عن `videoId` الخاص بالعمل الكامل.
- اختبارات الكتالوج تتحقق من أن معرّف الإعلان والرابط والمصدر منفصلة ومطابقة؛ لا يُعامل teaser غير رسمي أو الفيلم الكامل كإعلان.

## 2026-12-14 — DZ VISION rename and Arabic animation shelf
- User decision: rename the user-facing streaming library from DZ CINÉMA to DZ VISION. Preserve the existing /dz-cinema route and internal dzc-* selectors/classes to avoid breaking navigation, CSS, or saved-list compatibility.
- UI updates on feature branch feat/dz-cinema-image-first-20261214: visible page branding, detail labels, search text, hero copy, section kicker and footer now say DZ VISION. Home shelves include a dedicated animation-ar section named «رسوم متحركة مدبلجة بالعربية».
- Verified Arabic animation source: official Spacetoon YouTube channel https://www.youtube.com/@spacetoonyoutube. Added the official Calimero episode collection 8EUAg8A8HdY with its exact matching thumbnail https://i.ytimg.com/vi/8EUAg8A8HdY/hqdefault.jpg. It uses the publisher embed; no redistribution or guaranteed Algeria availability is claimed.
- Source checker: added the exact Spacetoon YouTube host allowlist entry; no arbitrary URL checking was introduced.
- Regression coverage: catalogue tests assert the dedicated Arabic section, source, exact video ID, matching thumbnail, and Arabic-language metadata. Source-manager tests automatically cover all catalogued sources.
- Artwork policy: continue using exact publisher thumbnails or properly licensed title artwork. Do not fabricate poster URLs or use unrelated images; keep the designed gradient fallback only when verified artwork is unavailable.
- Architecture: Cloudflare Worker remains the runtime; Vercel is domain-only. Existing /dz-cinema path and all DZ Agent, DZTube, Live TV, Radio, media and download contexts remain untouched.
- Deployment: feature-branch changes only; no production merge, Cloudflare deployment, Vercel configuration or DNS changes performed.
- Verification still required: run the full build/CI on the new HEAD, then test the Spacetoon embed and responsive artwork on Android and desktop from Algeria. A successful source-page check does not prove the exact video can play.


## 2026-12-14 — توسعة مصادر الرسوم العربية والمصغرات المطابقة
- أضيفت مصادر رسمية إضافية لقسم animation-ar: Cartoon Network MENA، Nickelodeon Arabia، وMajid Kids، إلى جانب Spacetoon.
- أضيفت بطاقتا بن 10 من قناة Cartoon Network MENA: الفيديو الرسمي TMIzM9oIZjE (الكلاسيكي) والفيديو CqnTLtJN0_8 (نسخة بن 10)، مع مصغرة مشتقة من معرّف الفيديو نفسه لكل بطاقة.
- وصف البطاقتين يوضح أنهما تجميعات لحلقات مختارة/بدايات ونهايات مواسم، وليس إتاحة كل حلقات المسلسل.
- أضيفت مصادر القنوات إلى قائمة النطاقات الدقيقة في فاحص المصدر، وأضيفت اختبارات تتأكد من مطابقة videoId وofficialUrl وthumbnailUrl.
- أضيفت لوحة مصادر رسمية داخل قسم الرسوم العربية. لم تتغير صلاحيات التشغيل أو مسارات Worker أو DZTube/Live TV/Radio.
- لا دمج ولا نشر إنتاجي؛ يلزم إكمال CI واختبار التضمين الفعلي من الجزائر وعلى Android/PC.


## 2026-12-14 — إضافة حلقات عربية كاملة من قناة ماجد
- أضيفت حلقتان رسميتان إلى قسم الرسوم العربية من قناة Majid Kids الموثقة: «زكية الذكية | محل الألعاب» (x2s2lgMs6II) و«فطين | كرات فطين» (8NoBhui-Lx4).
- لكل حلقة رابط فيديو رسمي ومصغرة مطابقة مشتقة من Video ID، مع اللغة العربية وتصنيف الحلقة الكاملة. التشغيل عبر مشغّل الناشر فقط.
- أضيفت assertions لاختبار تطابق رابط الفيديو والصورة والناشر واللغة. لم يتم نشر أو دمج التغيير.


## 2026-12-14 — توسيع الوثائقيات بثلاث لغات
- أضيفت قناة ARTE الرسمية إلى دليل المصادر لتغطية الوثائقيات الفرنسية.
- أضيفت أربعة عناوين موثقة: DW الإنجليزية عن التنافس على الفضاء (GC7w_HFW64I)، DW العربية عن الصحفيين والاستخبارات الألمانية (sT82OsL0OlQ)، ناشونال جيوغرافيك أبوظبي عن عوالم البحر المتوسط (IKfy_U2-b5Q)، وARTE الفرنسية عن الجرائم السيبرانية والخصوصية (pmn3RGokZOM).
- أضيفت كل العناوين إلى كتالوج العرض وقائمة DOCUMENTARY_ITEMS مع التصنيفات واللغة والرابط الرسمي والصورة المطابقة لمعرّف الفيديو.
- أضيف مصدر ARTE إلى allowlist الدقيق واختبارات التغطية؛ لا تجاوز جغرافي أو إعادة استضافة للفيديو.
- أصبح الفهرس يحتوي على 12 وثائقياً محدداً بفيديو رسمي ومصغرة مطابقة، مع ضرورة استمرار التوسع واختبار الإتاحة الفعلية في الجزائر.


## 2026-12-14 — إضافة وثائقيين جديدين وتدقيق أعداد الكتالوج
- أضيف إلى الكتالوج الرئيسي وقائمة DOCUMENTARY_ITEMS في PR #251 فيلما الجزيرة الوثائقية: «آخر نصف ساعة | ماذا حدث في دمشق ليلة سقوط الأسد؟» (2J1aMpvqfrw، 49:07، نشر 2026-12-13) و«أكبر إنزال بحري في التاريخ | لماذا عجز هتلر عن صده؟» (CNEB6Xmwyzc، 42:09، نشر 2026-12-09).
- لكل عنوان رابط فيديو رسمي ومصغرة مشتقة من Video ID المطابق، مع اللغة العربية والتصنيف والتاريخ والمدة.
- **تصحيح عدّ سابق:** تدقيق مصفوفة `CINEMA_ITEMS` على الفرع وجد 98 عنواناً قبل الإضافة، لا 144؛ أصبح العدد 100 عنوان بعد الإضافة. بطاقات الوثائقيات في الكتالوج الرئيسي 18، وسجلات الوثائقيات ذات الفيديو المحدد في `DOCUMENTARY_ITEMS` أصبحت 14، ومجموع بطاقات الفيديو ذات المصغرات المطابقة في الكتالوج 24. قسم الرسوم العربية ما زال 5 بطاقات.
- الرقم 144 الوارد في ملاحظة PR سابقة كان غير دقيق ولا ينبغي تكراره. لا يزال فحص التشغيل الفعلي من الجزائر واختبار العرض على Android والكمبيوتر مطلوبين.
- لم يحدث دمج أو نشر إنتاجي، ولم تتغير إعدادات Worker أو DNS أو Vercel أو سياقات DZTube وLive TV وRadio والتنزيلات.


## 2026-12-14 — ربط DZ VISION بالتنقل العام
- PR #249 يضيف بطاقة DZ VISION إلى الصفحة الرئيسية بعد DZ MEDIA، ويضيف مدخلاً مستقلاً في QuickNav العائمة، مع الإبقاء على المسار الحالي `/dz-cinema`.
- التعديل محصور في `src/pages/DZHome.tsx` و`src/components/QuickNav.tsx`، ولا يغيّر مشغل DZ VISION أو DZTube أو Live TV أو Radio أو التنزيلات أو Worker API.
- تم إبقاء `chatgpt.md` خارج PR #249 لتفادي تعارض توثيق مشترك؛ هذا السجل هو المرجع الموحد للتغيير.
- لا دمج ولا نشر إنتاجي حتى انتهاء مراجعة المعاينة واختبار Android والكمبيوتر.
