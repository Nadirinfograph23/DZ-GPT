# DZ Agent — ChatGPT Continuation Notes

## Current objective
Make DZ Agent understand and speak natural Algerian Darija, including Arabic-script Darija, Franco-Arabic, mixed French/English technical speech, spelling variants, and regional vocabulary.

## Existing Darija assets
- `data/dz_darija_corpus.json`: large existing corpus with 500+ vocabulary entries, grammar rules, sentence patterns, regional variants, Franco-Arabic and 200+ few-shot examples.
- `lib/darija-prompt.js`: builds the Darija system-prompt block.

## Latest Darija upgrade
Commit: `25dfc2cb1fd4395cdaece0a51c9e4a3be14d277a`

Changes:
- Added relevance-based retrieval from the existing corpus instead of always taking only the first entries.
- Vocabulary injection can now use up to 55 relevant entries (28 compact mode).
- Expressions can now use up to 28 relevant entries (14 compact mode).
- Few-shot examples can now use up to 18 relevant examples (8 compact mode).
- Added Arabic text normalization and simple corpus scoring.
- Added explicit understanding guidance for common variants:
  - واش / وش
  - علاش / عِلاه
  - كيفاش / كفاش
  - وين / فين
  - درك / دروك
  - بزاف / ياسر
  - ماكانش / ما كاش
  - تاع / نتاع / متاع
- Added Franco-Arabic and mixed technical examples such as:
  - wach, 3lach, kifach, rani, ma fhemtch
  - app, wifi, le lien, update, screenshot, login
- Added rules to understand typos, abbreviated chat writing and mixed Arabic/French/English.

## Design principle
Do NOT inject the whole Darija corpus into every prompt. Retrieve the most relevant vocabulary/examples for the current user message to keep context size and latency reasonable.

## Next expansion
Add a second curated extended Darija corpus with several hundred additional native-speaker examples covering:
- regional variants: Alger, Oran, Constantine, Annaba, Batna, Sétif, Biskra, Tlemcen, Béjaïa, Tizi Ouzou, etc.
- Franco-Arabic spellings and numeric forms: 3, 5, 7, 8, 9, 9a, etc.
- everyday conversation, humor, disagreement, clarification, emotions and indirect requests
- Algerian workplace/administrative language
- technical/mobile/AI/GitHub vocabulary in Algerian mixed speech
- common misspellings and phonetic spellings
- more question/answer few-shot pairs

Prefer curated examples over synthetic combinations.

## Important
Keep the existing corpus and retrieval system. Do not replace it or rewrite the project from scratch.

---

# ChatGPT Task Continuation — DZ-GPT / DZ Agent

## الهدف
إصلاح مسار المحادثة في مشروع `Nadirinfograph23/DZ-GPT` بحيث لا يتوقف DZ Agent عن الإجابة عندما يفشل مزود ذكاء اصطناعي واحد، وتوحيد مسار Cloudflare Worker مع نظام AI Router الموجود في المشروع.

## المشكلة الأصلية
عند سؤال بسيط مثل:
> سكان العالم

كان DZ Agent يعرض رسالة:
> لا أحصل حالياً على إجابة من مزودي الذكاء الاصطناعي...

بدلاً من الإجابة.

## ما تم اكتشافه
المشروع يحتوي على نظام متعدد المزودات جيد نسبياً في:
- `lib/ai-router/index.js`
- `lib/ai-sdk-stream.js`

لكن المسار المباشر في:
- `workers/entry.js`
كان يتجاوز `lib/ai-router` ويجرب Pollinations فقط قبل الوصول إلى fallback محلي.

هذا يعني أن تعطل Pollinations كان كافياً لإظهار فشل للمستخدم، حتى لو كانت مفاتيح Groq أو Gemini أو OpenRouter متوفرة.

كما أن `fetchChatDirect` كان يحتاج تمرير `env` للوصول الصحيح إلى أسرار Cloudflare Worker.

## التعديلات المنفذة
### Commit 1
`0aa91da4497a714a2f41b3f4452c5c8d4e800f2c`
تم فيه:
- تعديل `fetchChatDirect(request, env)`.
- تمرير `env` من Worker.
- تحسين fallback المحلي.
- منع رسالة فشل المزودات من أن تكون الرد الافتراضي.
- إضافة fallback مباشر لسؤال عدد سكان العالم.

### Commit 2
`42e2ab5e6b850dd794d4c45f9a845e0634ca6dc5`
تم فيه:
- ربط `/api/dz-agent-chat` المباشر في Cloudflare Worker مع:
  `lib/ai-router/index.js`
- استخدام `callAIRouter()` قبل Pollinations.
- تمرير `taskHint` إن أرسله العميل.
- الحفاظ على `max_tokens` مع حد أقصى 8192.
- إرجاع اسم النموذج والمزوّد وrequestId عند نجاح الـ router.
- إذا فشل الـ shared router، يستمر المسار القديم إلى Pollinations/fallback بدلاً من توقف الخدمة.

## سلسلة المزودات الحالية داخل AI Router
الـ Router يدعم مزودات كثيرة، أهمها:
- Groq
- Gemini
- OpenRouter
- Mistral
- Cerebras
- NVIDIA
- Hugging Face
- SambaNova
- Cohere
- DeepSeek
- Dahl
- Pollinations / keyless fallbacks

ويستخدم ترتيباً حسب نوع المهمة:
- `general`
- `multilingual`
- `technical`
- `retrieval`
- `reasoning`
- `translation`
- `code`
- `agent`
- `longcontext`
- `realtime`

## مفاتيح البيئة المهمة
الأسماء المستخدمة حالياً في المشروع تشمل:
- `AI_API_KEY`
- `AI_API_KEY_2` ... إلخ
- `GROQ_API_KEY`
- `GEMINI_API_KEY`
- `GOOGLE_AI_API_KEY`
- `OPENROUTER_API_KEY`
- `MISTRAL_API_KEY`
- `CEREBRAS_API_KEY`
- `NVIDIA_API_KEY`
- `HF_TOKEN`
- `SAMBANOVA_API_KEY`
- `COHERE_API_KEY`
- `DEEPSEEK_API_KEY`
- `DAHL_API_KEY`

لا تضع أي API key داخل Git أو هذا الملف. المفاتيح يجب أن تبقى في Cloudflare/Vercel/Replit environment secrets.

## المعرفة المحلية
يوجد fast-path في:
`lib/static-facts.js`

وهو يجيب فوراً عن مجموعة من الأسئلة الثابتة بدون LLM، ومنها:
- سكان العالم
- عواصم الدول
- حقائق الجزائر
- الرياضيات
- معلومات عامة

مثال:
`سكان العالم`
يُطابق نمط:
`/سكان\\s+(?:الأرض|العالم)|عدد\\s+سكان\\s+(?:الأرض|العالم)|.../i`

## ملاحظة مهمة عن النشر
التعديلات في GitHub لا تعني بالضرورة أن الموقع المنشور أصبح يستخدمها فوراً.
يجب التحقق من:
1. هل Cloudflare Worker / Vercel deployment تم بناؤه من آخر commit؟
2. هل أسرار البيئة موجودة في بيئة الإنتاج؟
3. هل `GROQ_API_KEY` أو `AI_API_KEY` متوفر؟
4. هل `GEMINI_API_KEY` متوفر؟
5. هل `OPENROUTER_API_KEY` متوفر؟
6. هل Worker يستخدم آخر deployment؟

## الاختبارات المطلوبة في الجلسة التالية
اختبر endpoint:
`POST /api/dz-agent-chat`

بأمثلة:
1. `سكان العالم`
2. `ما هي عاصمة فرنسا؟`
3. `اشرح لي الذكاء الاصطناعي`
4. `اكتب لي كود JavaScript بسيط`
5. سؤال بالعربية + الفرنسية
6. سؤال طويل/تقني
7. سؤال مع `taskHint=technical`
8. اختبار عندما يكون Groq غير متاح للتأكد من الانتقال إلى Gemini/OpenRouter.
9. اختبار عندما تكون كل المفاتيح غير متاحة للتأكد من fallback النهائي.

## المشكلة التي يجب مواصلة التحقيق فيها
يجب التأكد عملياً أن `lib/ai-router/index.js` يعمل داخل Cloudflare Workers مع `nodejs_compat_v2`، لأن الملف يستخدم:
- `node:http`
- `node:https`
- عدة modules داخل المشروع

إذا فشل dynamic import داخل Worker، لا تحذف AI Router. بدلاً من ذلك أنشئ نسخة Worker-native من provider router تستخدم `fetch()` فقط، مع نفس ترتيب المزودات ونفس منطق fallback.

## التصميم المستهدف
المسار النهائي المطلوب:

User
→ Static Knowledge Fast Path
→ Shared/Worker AI Router
→ Groq
→ Gemini
→ OpenRouter
→ Mistral / Cerebras / NVIDIA / HF / وغيرها حسب المهمة
→ Keyless/Pollinations
→ Local last-resort fallback

مع:
- timeout لكل مزود
- تجاوز 429/rate-limit
- تجاوز 5xx/network errors
- عدم كشف API keys
- عدم إظهار رسالة فشل تقنية للمستخدم
- logging داخلي للمزوّد الذي نجح
- حفظ `requestId`
- دعم العربية والفرنسية والإنجليزية
- الحفاظ على agent/tool functionality وعدم كسر المسارات الحالية

## قاعدة مهمة لـ ChatGPT في جلسة لاحقة
قبل تعديل أي شيء:
1. اقرأ هذا الملف بالكامل.
2. افحص آخر commit وحالة `workers/entry.js` و`lib/ai-router/index.js`.
3. لا تعيد إنشاء نظام AI Router من الصفر إذا كان الموجود قابلاً لإعادة الاستخدام.
4. لا تحذف Pollinations/keyless fallback.
5. لا تضع أي secrets في Git.
6. اختبر deployment بعد التعديل إن كانت أدوات Vercel/Cloudflare المتاحة تسمح بذلك.
7. عند كل إصلاح، حدّث هذا الملف في قسم "سجل التغييرات" مع commit SHA.

## سجل التغييرات
- 2026-09-20 — إصلاح Worker env + fallback المحلي — commit `0aa91da4497a714a2f41b3f4452c5c8d4e800f2c`
- 2026-09-20 — ربط Worker direct chat بالـ shared AI Router — commit `42e2ab5e6b850dd794d4c45f9a845e0634ca6dc5`

## الحالة الحالية
تم تنفيذ الربط الأساسي. الخطوة التالية ليست إعادة كتابة المشروع؛ بل:
**اختبار endpoint فعلياً، التأكد من deployment، ثم إصلاح أي مشكلة runtime في Cloudflare Worker، وبعدها إضافة/تحسين provider health checks وfallback إذا لزم.**


## سجل تغييرات 2026-09-20 — Darija + GitHub + Task Persistence

### Darija Extended
- أُضيف الملف `data/dz_darija_extended.json` — commit `e7ef739e1b5d11d5219915b6511880bdc47a6a11`.
- يحتوي على variants، مفردات تقنية جزائرية، تعبيرات محادثة، Arabizi، وأمثلة أصلية قصيرة.
- أُضيف retrieval سياقي إلى `lib/darija-prompt.js` بدل حقن corpus ضخم بالكامل — commit `b05e22fca090e3044d0ab52fcdeeace8b40332e9`.
- المرجع الخارجي المستخدم للتحقق من طبيعة code-switching وحجم الموارد: Algerian Darja Corpus (CC BY 4.0). لا يتم نسخ مقاطع طويلة من corpus إلى المشروع. citeturn0search2

### إصلاح زر GitHub
- أُصلح تحكم اتصال GitHub في `src/pages/DZAgentGitHub.tsx`.
- الزر أصبح يعيد فحص `/api/dz-agent/github/agent-status` ويعرض حالة الاتصال والحساب بدلاً من أن يكون مجرد badge ثابت.
- commit: `6018b498487f123ef484056126dc94554ac14cb9`.

### حفظ المهام في chatgpt.md — قاعدة دائمة
- أُضيف endpoint: `POST /api/dz-agent/github/task-log`.
- عند بدء كل مهمة من واجهة DZ Agent، تُرسل المهمة تلقائياً إلى endpoint ليتم حفظها في `chatgpt.md` عبر GitHub.
- commit: `db825615810df055e408eb40a84ce5095d7eaa74`.
- **قاعدة إلزامية للمستقبل:** كل مهمة/إصلاح/طلب تعديل يتم تنفيذه على المشروع يجب تسجيله في `chatgpt.md` مع التاريخ، الوصف، الحالة، وcommit SHA عند توفره. لا تبدأ جلسة تعديل جديدة بدون قراءة `chatgpt.md` أولاً.
- إذا فشل حفظ المهمة آلياً، يجب ألا يتم تجاهل ذلك بصمت في مسار الإدارة؛ يجب تسجيل سبب الفشل ضمن تقرير المهمة عند الإمكان.

### ملاحظة GitHub
المصادقة الحالية تعتمد على token موجود في بيئة الخادم. GitHub توصي باستخدام GitHub Apps عندما يكون ذلك مناسباً لأنها توفر صلاحيات أدق وtokens قصيرة العمر؛ OAuth apps تستخدم OAuth 2.0 أيضاً. citeturn0search0turn0search7


## سجل تحديث 2026-09-20 — ترقية رسالة التحديث العلوية
- تم تطوير `src/components/SiteAnnouncement.tsx`.
- أصبحت رسالة التحديث تعرض عنواناً، شارة NEW، الزمن النسبي، مؤشر حالة حي، وأيقونة حديثة، مع الحفاظ على SSE وAPI الحاليين.
- تم تطوير `src/styles/site-announcement.css` بتصميم premium، shimmer خفيف، responsive mobile، ودعم `prefers-reduced-motion`.
- Commits: `e9dc278d82cef68f9400b696bd3e21d504728764`, `41de06f7b446a168b9efc999c4722215dfaed4a2`.
- قاعدة دائمة: أي تعديل لاحق على رسالة/بانر التحديث يجب تسجيله هنا قبل اعتبار المهمة مكتملة.


## سجل مهمة 2026-09-20 — Live Research Brain بدون تغيير الإجابات الثابتة

### المطلوب
إضافة تقنية تجعل DZ Agent يكتشف تلقائياً الأسئلة التي تحتاج بحثاً حياً، ثم يجري بحثاً مباشراً ويستخدم النتائج مع AI Router، مع **عدم تغيير أو تجاوز الإجابات الثابتة الحالية**.

### التنفيذ
- أُضيف `lib/worker-live-search.js` — Worker-native بالكامل ويستخدم `fetch()` فقط.
- أُضيف كاشف نية بحث حي متعدد اللغات (العربية/الدارجة/الفرنسية/الإنجليزية) للأسئلة الزمنية، الحالية، صريحة البحث، والتحقق.
- تم الحفاظ على Static Knowledge Fast Path في `workers/entry.js` كما هو، ويُنفذ Live Research بعده فقط.
- مصادر البحث المجانية: SearXNG public instances كـ metasearch، مع دعم `SEARXNG_INSTANCES` لتخصيص instances؛ Google News RSS كمصدر إضافي مجاني؛ وWikipedia العربية كـ fallback معرفي.
- نتائج البحث لا تصبح إجابة خاماً؛ تُرسل إلى AI Router داخل سياق `[LIVE_WEB_RESEARCH]` ليقوم بتحليلها وصياغة الإجابة.
- تُرفق المصادر والروابط في استجابة API عبر `sources`.
- في حال فشل البحث الحي، يستمر المسار الحالي إلى AI Router/fallback بدون كسر المحادثة.
- لا توجد API keys داخل Git.

### Commits
- `4f5d2ef41747438a8670e1b52d4466d79a6aa4ff` — إضافة Worker Live Research Brain.
- `3a9503d396489401a4e5832489880ee96384f6cf` — ربط البحث الحي بمسار `workers/entry.js`.

### مصادر تقنية للتحقق
SearXNG يوثق `/search` و`format=json`، ويمكن للـ instance تشغيل محركات بحث متعددة حسب إعداداته. citeturn0search0turn0search11

### الحالة
تم تنفيذ الربط الأساسي. يلزم اختبار deployment فعلياً للتأكد من عمل instances العامة من بيئة Cloudflare، واختبار سؤال ثابت `سكان العالم`، وسؤال حالي، وسؤال صريح للبحث، وسؤال عادي لا يحتاج بحثاً.

### قاعدة دائمة
أي تعديل لاحق على Live Research Brain أو قرار SEARCH/NO_SEARCH يجب تسجيله في هذا الملف مع التاريخ، الوصف، الحالة وcommit SHA.


## سجل مهمة 2026-09-20 — إصلاح بطاقة الأخبار وإضافة RSS جزائرية عربية حية

### المطلوب
إصلاح بطاقة الأخبار الفارغة في DZ Agent مع الحفاظ على مصادر الأخبار الموجودة سابقاً، وإضافة طبقة RSS حية لمصادر صحفية ومواقع إخبارية جزائرية ناطقة بالعربية.

### التنفيذ
- تم الإبقاء على `FEED_MANIFEST` والمصادر الجزائرية الموجودة سابقاً.
- تم تحسين parser ليدعم RSS وAtom بشكل أكثر تحملًا، بما في ذلك `item/entry` و`link href` و`published/updated` وحقول المحتوى المختلفة.
- أضيفت `DZ_AR_LIVE_FALLBACK_FEEDS` عبر Google News RSS باستخدام `site:` لكل مصدر، لتوفير مسار حي عندما يتعطل RSS الأصلي للمصدر.
- أضيفت مصادر fallback لـ: الشروق أونلاين، الخبر، النهار أونلاين، البلاد، APS، إذاعة الجزائر، الحياة، الجمهورية، والمساء.
- عند فشل RSS الأصلي أو رجوعه فارغاً، يحاول المحرك تلقائياً RSS البديل للمصدر نفسه.
- تم منع تخزين نتيجة فارغة في cache حتى لا تبقى بطاقة الأخبار فارغة بسبب cache قديم.
- لم يتم تغيير منطق `renderNewsCards`; البطاقة تستمر في استخدام `title/url/source/pubDate/excerpt` من محرك الأخبار.

### التحقق الخارجي
المصادر التي أمكن التحقق من وجود تغذية لها تشمل الشروق (`/feed`) والبلاد (`/rss/`) والخبر (`/feed`)؛ كما يظهر موقع النهار نفسه قسم RSS. citeturn1search0turn1search7turn0search4

### Commit
- `311c4fef059f24434e3e1dde86b082032ae2898f` — إصلاح محرك الأخبار وRSS.

### الحالة
تم إصلاح طبقة جلب الأخبار في الكود. يلزم اختبار deployment فعلي للتأكد من امتلاء البطاقة في الإنتاج، لأن نجاح الوصول إلى RSS من بيئة Cloudflare/الإنتاج لا يمكن تأكيده من GitHub وحده.

### قاعدة دائمة
أي تعديل لاحق على بطاقة الأخبار أو مصادر RSS يجب تسجيله في `chatgpt.md` مع التاريخ والحالة وcommit SHA.


## سجل مهمة 2026-09-20 — إصلاح اتصال GitHub OAuth في DZ Agent

### المشكلة
واجهة DZ Agent كانت تشير إلى `/api/auth/github` بينما لم يكن مسار OAuth الفعلي موجوداً في Router، لذلك كان الضغط على اتصال GitHub يفتح مساراً غير مكتمل بدلاً من بدء مصادقة GitHub.

### التنفيذ
- إضافة `GET /api/auth/github` لبدء OAuth مع GitHub.
- إضافة `GET /api/auth/github/callback` للتحقق من state وتبادل code مع GitHub.
- إضافة حماية CSRF عبر state cookie.
- حفظ access token داخل cookie HttpOnly مشفّرة AES-256-GCM، دون وضع token في URL أو كشفه للواجهة.
- تمرير جلسة OAuth تلقائياً إلى مسارات GitHub CRUD الحالية دون تغيير عقد API للواجهة.
- تحديث `/api/dz-agent/github/agent-status` ليتعرف على جلسة OAuth.
- إضافة `POST /api/auth/github/logout` لمسح جلسة OAuth.
- دعم `GITHUB_REDIRECT_URI` إن كان مضبوطاً، وإلا يتم اشتقاق callback URL من host/proxy headers.

### متطلبات البيئة
يجب ضبط:
- `GITHUB_CLIENT_ID`
- `GITHUB_CLIENT_SECRET`
- يفضّل `GITHUB_OAUTH_COOKIE_SECRET` كمفتاح تشفير مستقل؛ يستخدم الكود `GITHUB_CLIENT_SECRET` كبديل عند عدم وجوده.

لا توجد أسرار أو tokens داخل Git.

### Commit
- `3fadf93bac61601119b84cd35f504b8e477fb324` — `fix: implement GitHub OAuth connection for DZ Agent`

### الحالة
تم إصلاح المسار البرمجي داخل GitHub. يلزم الآن اختبار endpoint على deployment الفعلي، ثم التأكد من أن GitHub OAuth App يستخدم callback:
`https://dzagent.app/api/auth/github/callback`
إذا كان النشر الحالي على هذا النطاق.

## سجل مهمة 2026-09-20 — ربط وكيل الصحة في DZ Tools بالمصدر المتخصص

### المطلوب
إصلاح إجابات وكيل الصحة داخل صفحة DZ Tools بعد ملاحظة ظهور إجابات غير موثوقة/هلوسة، وربطه بمصدر وكيل الصحة المتخصص بدلاً من مسار المحادثة العام.

### التنفيذ
- إضافة مسار مخصص `POST /api/dz-agent/health` داخل `server.js`.
- المسار يستخدم وظائف وكيل الصحة المتخصص: اكتشاف النية الصحية، قاعدة المعرفة المحلية، قواعد الطوارئ، وparser الصحي.
- عند وجود حالة طارئة، يتم استخدام Emergency Guard وfallback الصحي بدلاً من الاعتماد على ذاكرة النموذج.
- عند عدم وجود تطابق في قاعدة المعرفة، لا يتم تقديم التشخيص كحقيقة؛ يظهر للمستخدم أن قاعدة الوكيل لا تحتوي على مطابقة مباشرة.
- تحديث واجهة `src/pages/DZTools.tsx` لإرسال طلبات وكيل الصحة إلى endpoint المتخصص.
- عرض مصدر وكيل الصحة داخل النتيجة عندما تتوفر مطابقة في قاعدة المعرفة.
- الحفاظ على التنبيه بأن النتيجة استرشادية وليست تشخيصاً طبياً.

### Commits
- `627bb0887f89a0715cce25ce800af87d058e9db0` — ربط واجهة DZ Tools بوكيل الصحة المتخصص.

### الحالة
تم تسجيل التحديث في هذا الملف. يجب نشر فرع التطوير/دمج التغييرات في مسار النشر الإنتاجي حتى تظهر على `https://dzagent.app`.

### قاعدة دائمة
أي تعديل على وكيل الصحة أو مصدره أو قواعد السلامة الخاصة به يجب تسجيله هنا مع التاريخ وسبب التعديل وcommit SHA قبل اعتبار المهمة مكتملة.

## سجل نشر 2026-09-20 — ترقية التحديثات إلى Pull Request على المستودع الأصلي

- التحديثات الأخيرة موجودة على المستودع الأصلي `Nadirinfograph23/DZ-GPT` في الفرع `devin/1774405518-init-dz-gpt`.
- Pull Request الحالي: #38 نحو `main`.
- GitHub يبلّغ حالياً أن PR غير قابل للدمج بسبب تعارضات مع `main`؛ لذلك لم أعتبر الموقع المباشر محدثاً بعد.
- بعد حل التعارضات ودمج PR يجب التحقق من deployment ثم اختبار `https://dzagent.app`.

## سجل نشر 2026-09-20 — مزامنة فرع الإصدار مع main

- تم اعتماد `devin/1774405518-init-dz-gpt` كفرع الإصدار/المصدر.
- تمت مزامنة آخر `main` مع فرع الإصدار عبر merge commit: `510d47e89ff3ca2aba9fc18d45cc35db7f59024e`.
- تم الحفاظ على محتوى فرع الإصدار أثناء حل التعارضات، مع إضافة main كـ parent في سجل Git حتى يصبح PR نحو `main` قابلاً للدمج.
- الخطوة التالية: تحديث PR #38 والتحقق من CI، ثم دمجه في `main` إذا كانت الفحوصات تسمح بذلك.
- لا يُعتبر `https://dzagent.app` محدثاً حتى يتم الدمج وتشغيل deployment والتحقق الفعلي من الموقع.


## سجل مهمة 2026-09-20 — استرجاع مسار البحث عن طبيب في DZ Agent

### المطلوب
إرجاع السلوك السابق لبحث الأطباء داخل محادثة DZ Agent:
1. عندما يطلب المستخدم طبيباً بدون تحديد كامل، يطلب DZ Agent التخصص.
2. بعد تحديد التخصص، يطلب الولاية/مكان الطبيب.
3. بعد اكتمال التخصص والولاية، يتم استدعاء محرك البحث متعدد المصادر وإرجاع قائمة الأطباء المنظمة من المصادر الموجودة.
4. الحفاظ على البحث بالاسم ومسار نتائج الأطباء.

### التنفيذ
- تم استرجاع استمرارية المحادثة متعددة المراحل: إذا كان آخر رد من المستخدم اسم ولاية فقط مثل «باتنة»، يتم ربطه بسياق طلب الطبيب السابق واستخراج التخصص من الرسائل السابقة.
- تم منع tool: doctor من تعطيل مسار Doctor Search في محادثة DZ Agent؛ أدوات الصحة الأخرى تبقى معزولة.
- تم تصحيح عداد مصادر Doctor Search ليعكس المصادر السبعة الموجودة في lib/doctorSearch.js.
- لم يتم تغيير مصادر البحث أو بنية نتائج الأطباء الحالية.

### Commit
- `97611f93682c9956581fcefdca592ec906352a54` — `fix: restore multi-turn doctor search flow`

### الحالة
تمت استعادة المسار البرمجي على فرع الإصدار `devin/1774405518-init-dz-gpt`. يلزم اختبار المحادثة على deployment الفعلي للتأكد من أن الواجهة والإنتاج يستخدمان هذا الـcommit.

### اختبار مقترح
- المستخدم: «أريد طبيب»
- DZ Agent: يطلب التخصص.
- المستخدم: «قلب»
- DZ Agent: يطلب الولاية.
- المستخدم: «باتنة»
- DZ Agent: يبحث عن أطباء القلب في باتنة ويعرض النتائج والمصادر.


## سجل مهمة 2026-09-20 — استرجاع Doctor Search وDZ Maps في مسار Worker المباشر

### المشكلة
كان منطق Doctor Search وDZ Maps موجوداً في المشروع، بما في ذلك:
- `lib/doctorSearch.js`
- `modules/dz-maps/`
- استمرارية البحث متعددة المراحل في المسار القديم

لكن `/api/dz-agent-chat` في Cloudflare Worker كان يمر عبر `fetchChatDirect` مباشرة، وبالتالي كان يتجاوز هذه الوظائف قبل الوصول إلى AI Router.

### التنفيذ
- ربط `fetchChatDirect` بمسار Doctor Search قبل Static Knowledge وLive Research.
- استرجاع الحوار متعدد المراحل:
  - «أريد طبيب» → طلب التخصص.
  - «قلب» → طلب الولاية/المدينة.
  - «عنابة» → تشغيل `searchDoctors()` وإرجاع النتائج من المصادر الحالية.
- الحفاظ على عداد المصادر الحالي: 7.
- عدم توليد أسماء أطباء من النموذج؛ النتائج تأتي من `lib/doctorSearch.js`.
- ربط `fetchChatDirect` بمحرك `modules/dz-maps/index.js`.
- استرجاع البحث عن المرافق والأماكن مع خريطة OpenStreetMap/Leaflet والبيانات الموثقة من Nominatim/Overpass.
- مثال مستهدف: «مسجد الفرقان في عنابة» → البحث عن المكان وعرض الخريطة والنتائج وروابط OpenStreetMap.
- لم يتم تغيير مسار الإجابات الثابتة أو Live Research؛ أدوات Doctor Search وMaps تسبقها فقط عند اكتشاف النية المناسبة.

### Commit
- `91a7ee9d1ac8b2942a017033789392fcd805959e` — ربط Doctor Search وDZ Maps بمسار Worker المباشر.

### الحالة
تمت إعادة توصيل الوظائف الموجودة فعلياً في المشروع بمسار المحادثة الذي يستخدمه Cloudflare Worker. يلزم الآن اختبار deployment فعلياً، خصوصاً تشغيل `cheerio`/مصادر Doctor Search داخل Worker، ثم اختبار:
1. «أريد طبيب» → التخصص.
2. «قلب» → الولاية.
3. «عنابة» → النتائج.
4. «مسجد الفرقان في عنابة» → OpenStreetMap/Leaflet.

## سجل مهمة 2026-09-20 — إصلاح GitHub OAuth في DZ Agent

### التنفيذ
- إضافة مسار GitHub OAuth Worker-native قبل Express وrequest.json() لتجاوز مشكلة iconv-lite داخل Cloudflare Workers.
- اعتراض GET /api/auth/github وGET /api/auth/github/callback وPOST /api/auth/github/logout.
- استخدام OAuth state داخل HttpOnly/Secure/SameSite=Lax cookie.
- تشفير access token عبر WebCrypto AES-GCM بصيغة متوافقة مع decrypt الموجود في routes/github.js.
- الحفاظ على scope repo read:user وإعادة التوجيه بعد النجاح إلى /dz-agent/github?github=connected.

### Commits
- a86dec3273f500cf2aac12b4be92765a0f18c561 — إضافة Worker-native OAuth.
- 98127eea4f299cb20f6c36cfb64e4ae5f66f0f2f — تشغيل OAuth قبل Express parsing.

### الحالة
الإصلاح موجود على release branch. آخر deployment السابق كان يفشل في خطوة Cloudflare Deploy، لذلك يلزم نجاح deployment ثم اختبار OAuth فعلياً قبل اعتباره منشوراً.

## سجل مهمة 2026-09-20 — إصلاح خطأ بناء OAuth في Worker
- فشل نشر Cloudflare في run 35499547641 أثناء Wrangler بسبب خطأ نحوي في `workers/entry.js:163`.
- السبب: إدراج الحرف النصي `\\n` داخل JavaScript عند إضافة استدعاء GitHub OAuth قبل Express.
- تم تصحيح السطر ليصبح JavaScript صالحاً وإزالة التسلسل النصي غير الصحيح.
- commit: 25a37ad052187dea82b3c96ca9323ab21c5d649b.
- يجب انتظار نجاح Workflow التالي قبل اعتبار إصلاح OAuth منشوراً على الإنتاج.


## سجل مهمة 2026-09-20 — استرجاع عرض نتائج البحث عن الطبيب في جدول

### المطلوب
إرجاع نتائج Doctor Search إلى العرض الجدولي السابق، بدلاً من السماح بالتبديل إلى البطاقات داخل لوحة النتائج.

### التنفيذ
- تم تثبيت DoctorResultsPanel على العرض الجدولي TableView.
- أزيل مفتاح التبديل بين الجدول والبطاقات من واجهة نتائج الأطباء.
- تم الحفاظ على بيانات الطبيب الحالية: الاسم، العنوان والخريطة، الهاتف، التخصص، القرب ومؤشرات التطابق والمصادر.
- لم يتم تغيير محرك البحث أو مصادر الأطباء.

### Commit
- a1aabc94e6ba7850e32b82115d0f9ecbfce25589 — fix: restore doctor results table view

### الحالة
تم تنفيذ التعديل على فرع الإصدار devin/1774405518-init-dz-gpt. يجب نشر الفرع/دمجه ثم اختبار بحث طبيب فعلياً للتأكد من ظهور النتائج في جدول على الإنتاج.

### قاعدة دائمة
نتائج Doctor Search في واجهة DZ Agent يجب أن تظهر افتراضياً وبشكل ثابت في جدول واضح وقابل للتمرير، مع الحفاظ على بيانات الاتصال والخريطة والمصادر.


## سجل مهمة 2026-09-20 — التعرف على طلب الطبيب الكامل (التخصص + المكان)

### المطلوب
عند الضغط على «ابحث عن طبيب»، يطلب DZ Agent التخصص ثم المكان. وعند إدخال طلب كامل مباشرة مثل «طبيب أسنان في عنابة» يجب أن يتعرف عليه كطلب Doctor Search منظم بدلاً من تمريره إلى المسار الطبي العام.

### التنفيذ
- توسيع `lib/intent.js` للتعرف على صيغ عربية كاملة للتخصص + المدينة، مثل «طبيب أسنان في عنابة» و«طبيب قلب باتنة».
- إضافة دعم للصيغ الفرنسية مثل «dentiste à Annaba» و«cardiologue à Oran».
- إبقاء مسار Doctor Search الحالي ومصادره وواجهة الجدول دون تغيير.
- عند التعرف على النية، يستمر الطلب في مسار البحث المنظم الذي يعيد بيانات الأطباء في الجدول، مع العنوان القابل للفتح في Google Maps والهاتف والمصادر.

### Commit
- `aa57a7d80583ad2753bb4573c328baa0283c8fb1` — `fix: detect complete doctor specialty and city queries`

### الحالة
تم تحديث كاشف النية على فرع الإصدار. يلزم نشر/دمج الفرع ثم اختبار:
1. «ابحث عن طبيب» → يطلب التخصص.
2. «أسنان» → يطلب المكان.
3. «عنابة» → يعرض الجدول.
4. «طبيب أسنان في عنابة» → يتعرف مباشرة على الطلب الكامل ويعرض مسار Doctor Search.


## تصحيح مهمة 2026-09-20 — استرجاع الإجابات الثابتة الأصلية لبحث الطبيب

تم التحقق من الكود التاريخي في `server.js` داخل commit `72a289e9095bdb05ffb6241753f8bd456b922e79`، واتضح أن المطلوب ليس فقط كشف صيغة «طبيب أسنان في عنابة»، بل استرجاع **الإجابات الثابتة الأصلية** لمسار Doctor Search.

### السلوك المستعاد
- «أريد طبيب» / الضغط على «ابحث عن طبيب» → رسالة ثابتة تطلب التخصص وتعرض أمثلة للتخصصات والولايات.
- ذكر التخصص فقط → رسالة ثابتة تطلب الولاية/المدينة.
- ذكر التخصص + المدينة مثل «طبيب أسنان في عنابة» → تشغيل البحث المنظم مباشرة.
- ذكر المدينة بعد اختيار التخصص → استخدام سياق المحادثة السابق واستخراج التخصص ثم تشغيل البحث.
- النتائج النهائية تستخدم `lib/doctorSearch.js` و`formatResults` وتظهر في الجدول مع العنوان القابل للفتح على Google Maps والهاتف والمصادر.

### Commits
- `88e1bdf88760c471e414984bc2ccb051237f1c05` — استعادة منطق الإجابات الثابتة وبناء Doctor Search Worker-native.
- `e8334024a299b8a8e8566782deba7e3f5872d277` — توجيه مسار المحادثة إلى الإجابات الثابتة قبل Static Knowledge وLive Research وAI.

### الحالة
تمت استعادة الخاصية من الكود التاريخي بدلاً من الاكتفاء بإضافة regex للتعرف على الطلب الكامل. يلزم الآن اختبار Worker بعد النشر بهذه الحالات: «أريد طبيب»، «أسنان»، «عنابة»، و«طبيب أسنان في عنابة».


## 2026-09-20 — Restore original Doctor table + DZ Maps

- Inspected historical doctor-search implementation, especially commit 72a289e9095bdb05ffb6241753f8bd456b922e79.
- Restored the original four-column doctor table in the UI: اسم الطبيب | الاختصاص | العنوان | الهاتف.
- Kept the address cell clickable and opening Google Maps using precise coordinates when available, with a search fallback otherwise.
- Restored Worker-side DZ Maps interception so place queries such as "مسجد في عنابة" use the existing OpenStreetMap/Leaflet map engine instead of falling through to AI.
- Preserved the existing deterministic doctor fixed-answer flow and live multi-source doctor search.
- Commits: 4f72e50d5ae8dceef41e865100356830e24e3ab5, d5118ebed66fe46dd0b42d30c252c8ff7a5aa0a3.


## 2026-09-20 — Deep historical restore of doctor sources/table

- Re-inspected repository history instead of relying only on the current branch.
- Historical commit 8de18e9957a928cccced2f510f009c7eb1e8634c contained the upgraded Algerian doctor directory aggregator with 10 sources: SahaDoc, Algerie-Docto, Addalile, SALIM-DZ, PJ-DZ, Docteur360, Sihhatech, Machrou3, Beesiha, and Altibbi.
- Restored that historical source aggregation into lib/doctorSearch.js while keeping the mandatory Markdown table output and clickable Google Maps/tel links.
- Restored the historical DoctorResultsPanel from commit 186f52d710dbb3216a4e12aa717913f98bca143f, including source badges/links.
- Added UI labels for SALIM-DZ and Altibbi.
- Commits: a73267e69894dcfc730a2923b8816594dcf7127d, ff751bd86d7bde6a1a7b75d012d6822a12213b8d, 4856aa08414a6810589ad3c7e60d476080cebae6, 7b3857d22cc4ed0c0326474c5c4dabf7fb3565bd.


## 2026-09-20 — Restore direct “ابحث عن طبيب” conversation flow
- Confirmed the Worker already contains the restored deterministic Doctor Search state machine: clicking the doctor entry should begin with “أريد طبيب”, then ask for specialty and wilaya, and a complete query such as “طبيب أسنان في عنابة” goes directly to doctor search.
- Confirmed the Worker calls handleWorkerDoctorSearch(...) before the AI fallback.
- Fixed src/components/DZDashboard.tsx so clicking the dashboard “نحوس على طبيب؟” entry immediately sends `أريد طبيب` instead of first forcing the GPS popup. This restores the intended original conversational flow; GPS remains optional through the existing GPS path.
- Commit: f502f09be36047f14059bce5231ca546863b0f11.


## 2026-09-20 — Verify historical doctor table + DZ Maps/OpenStreetMap flow
- Inspected historical Doctor Search implementations and confirmed the intended UI is the RTL ordered table from commit 186f52d710dbb3216a4e12aa717913f98bca143f: number, doctor, address/phone, specialty, and sources, with the address opening Google Maps.
- Confirmed commit 72a289e9095bdb05ffb6241753f8bd456b922e79 explicitly restored table-only doctor results, while 68269df5d3e0de02e65e367b9a46cfbb9bb39532 added RTL table/name search and Machrou3.
- Inspected historical DZ Place Search commit 21b910d63f767aa95799d34413bb5d901353432c: OpenStreetMap Nominatim place search, 58 wilayas, 12 POI types, and Leaflet mini-map. Current Worker also intercepts place queries through modules/dz-maps before AI, restoring queries such as “مسجد في عنابة”.
- Corrected the Worker doctor result metadata from 8 to the restored 10-source directory set.
- Latest code fix: 85be7226bece8582b2be6b7d7cf7077773305c6eb.


## 2026-09-20 — Restore historical doctor table source links
- Restored the historical doctor-table behavior: structured RTL table with doctor name, address, phone, specialty, and source information.
- Kept the ten-source Algerian doctor aggregation and merge/dedup logic already present in lib/doctorSearch.js.
- Restored clickable source badges in DoctorResultsPanel using the merged sourceUrls data, so each listed source can open its corresponding doctor/directory page.
- Address links continue to use Google Maps URLs with coordinates when available, otherwise an encoded doctor/city search; Google documents that these universal Maps URLs open the Google Maps app on Android when installed, or the browser otherwise. 
- Updated the doctor source-list documentation comment to include all ten restored sources.
- Commits: f5b170c61ddc821fa211abadd6322fb3ff82d490 and feb1327733606e123e1771cf036b1ab811ffe755.


## 2026-09-20 — Fix GitHub OAuth routing in Cloudflare Worker
- Found the remaining OAuth integration issue: the Worker-native GitHub OAuth handler existed, but `/api/auth/github`, its callback, and logout were not routed to it from the top-level Worker fetch path; they could fall through to the Express bridge.
- Routed all three GitHub OAuth endpoints through the Worker-native handler before the Express bridge.
- Fixed the OAuth callback to emit two separate `Set-Cookie` headers instead of joining them with a comma, preserving both the OAuth-state cleanup cookie and encrypted GitHub token cookie correctly.
- Commit: 7d5517b33265d9411df0f399b5334a21b47a576a.

- 2026-09-20 — Production deployment fix: updated `.github/workflows/deploy-cloudflare-worker.yml` so the Cloudflare Worker deploy runs on both the release branch and `main`. The previous workflow only watched the release branch, so merging the PR into `main` could leave the live site on an older Worker build. Commit: `0a44a6b8fec640e1bfb685ec7b5582ef036e4b59`.

## 2026-09-20 — Production deployment failure fixed
- GitHub Actions run `35510371216` reached the Cloudflare deploy step but failed because `workers/entry.js` contained literal `\\n` escape sequences inside the GitHub OAuth route block, causing Wrangler to parse `if` after a malformed `try` and report `Expected "finally" but found "if"` at line 1365.
- Corrected the OAuth route block to use real JavaScript line breaks in commit `5d2dcd38f70d4865dd6af16e4cb08b1708db8906`.
- The application build itself succeeded; the failure was specifically at Worker bundling/deploy.


## 2026-09-20 — Production build identification
- Added a persistent production build indicator at the top of the app showing version, GitHub Actions build number, and short commit SHA.
- Build metadata is injected automatically during the Cloudflare deployment workflow using `VITE_APP_VERSION`, `VITE_BUILD_ID`, `VITE_COMMIT_SHA`, and `VITE_BUILD_TIME`.
- This allows the live site to be compared directly with the GitHub deployment commit instead of relying on browser cache or assumptions.


## 2026-09-20 — Restore original compact Doctor table + exact Google Maps address target

- Re-inspected the historical Doctor Search notes and confirmed the intended compact RTL table: **# | اسم الطبيب | الاختصاص | العنوان | الهاتف**.
- Removed the visible source-site column/badges from the doctor results UI; source aggregation remains internal and is not displayed as a column.
- The address itself is now the map action. When an address is available, Google Maps receives **address + city + Algérie** as the query so the selected address is shown directly; coordinates/name remain fallback only when no usable address exists.
- Updated both the Worker Markdown table (`lib/doctorSearch.js`) and the structured React table (`src/components/DoctorResultsPanel.tsx`).
- PR #47 merged into main: `95efcb09a5c744007a0fd7860221625072e99164`.


## 2026-09-20 — توحيد جدول نتائج الأطباء مع محرك الجداول الموجود في DZ-GPT

### البحث والتحقق
- تم تفتيش مستودع `Nadirinfograph23/DZ-GPT` عن مكوّن/مشروع جداول قبل إضافة أي مكتبة جديدة.
- تبيّن أن المشروع يحتوي فعلاً على محرك جداول جاهز ومستخدم في الإنتاج: `src/components/tables/DZSmartTable.tsx` مع `src/hooks/useTableEngine.ts` و `src/lib/table-engine/types.ts`.
- المحرك يعتمد داخلياً على `@tanstack/react-table` الموجودة مسبقاً في `package.json`، لذلك لم تتم إضافة مشروع جداول خارجي أو dependency جديدة.
- تم التحقق خارج المستودع أيضاً من أن TanStack Table مشروع مفتوح المصدر بترخيص MIT ويدعم React والجداول القابلة للتخصيص. citeturn0search0turn0search12

### تنفيذ مهمة جدول الأطباء
- أُضيف `src/components/DoctorResultsTable.tsx` لاستخدام محرك الجداول الموجود في DZ-GPT مع TanStack Table.
- جدول الأطباء ثابت في أربعة أعمدة فقط:
  1. اسم الطبيب
  2. الاختصاص
  3. رقم الهاتف
  4. العنوان
- رقم الهاتف أصبح رابط `tel:` بصيغة جزائرية مناسبة لفتح تطبيق الهاتف وإجراء الاتصال.
- عنوان الطبيب أصبح رابط Google Maps يستعمل الإحداثيات الدقيقة عند توفرها، وإلا يستخدم اسم الطبيب + العنوان + المدينة + الجزائر.
- أضيفت إمكانية ترتيب الأعمدة مع الحفاظ على التصميم RTL.
- لا يتم عرض مصدر الموقع داخل جدول الطبيب.
- تم توجيه `DoctorResultsPanel` لاستخدام مكوّن الجدول الجديد بدلاً من جدول خاص منفصل.
- تمت إضافة تنسيقات روابط الهاتف والعنوان إلى `src/index.css`.

### قاعدة دائمة
كل نتيجة طبيب يجب أن تحافظ على: **اسم الطبيب + الاختصاص + رقم الهاتف + العنوان**. الهاتف قابل للضغط للاتصال، والعنوان قابل للضغط لفتح Google Maps. لا تتم إضافة عمود مصادر إلى جدول الطبيب.

### الحالة
التغييرات موجودة على الفرع `feat/doctor-table-engine-links`، وسيتم دمجها في `main` فقط بعد نجاح فحص البناء ثم انتظار نشر Cloudflare والتحقق من الموقع المباشر.


## 2026-09-22 — YouTube search/analysis production fix
- Investigated the existing YouTube Insight implementation and found a critical production gap: `modules/youtube_insight_module/mount.js` was still a stub returning “not available”, while the Cloudflare Worker did not route YouTube requests to the existing controller.
- Restored the API mount for `/api/youtube-insight/analyze` and `/api/youtube-insight/discuss` using the existing `handleYouTubeInput` and `handleVideoDiscussion` engine.
- Added a Worker-native YouTube route before the generic AI/tools router so video searches and YouTube URLs use the dedicated engine (search → metadata → captions → AI analysis) instead of generic fallback/tool routing.
- Fixed the YouTube discussion button so it preserves the actual video URL in the request; this prevents the selected video from being lost and routes the request back to the real video-analysis flow.
- PR branch: `fix/youtube-search-analysis`.

- Extended the same dedicated YouTube routing to the Vercel/serverless fallback handlers (`api/chat.js` and `api/index.js`) so a platform fallback cannot silently lose video search/analysis.


## 2026-12-06 — Isolated universal media-link groundwork

- Created branch `feature/dzagent-media-link-mainline` from main commit `8df78a1672320020aadcb15221e7758235d1737f`.
- Added `lib/media/universal-downloader.js` for URL detection and server-side authenticated requests to the isolated Railway UVD service.
- Supported URL families in this helper: Facebook, TikTok, Instagram, Pinterest. The dedicated YouTube Insight flow remains separate.
- Upstream requests are restricted to the configured HTTPS Railway host and known UVD API paths; API key stays in Worker environment only.
- Commit: `fb465e1030655a6f0b4f38729ae787ae95787696`.
- Production Worker and live website were not changed.

### Pending before integration
- Add Worker proxy endpoints for extract, queue, status and file streaming.
- Wire the link detection into the current `/api/dz-agent-chat` response without bypassing existing YouTube/Facebook/TikTok behavior.
- Render the media card in the current `DZChatBox` renderer.
- Add tests and verify actual video file bytes; Instagram/Pinterest remain unverified until tested.
- Do not merge/deploy until these checks pass.

### Rollback
Revert commit `fb465e1030655a6f0b4f38729ae787ae95787696` on the isolated feature branch. No production rollback is needed because production was untouched.


## 2026-12-06 — Social link card and Worker proxy added on isolated branch

### Added
- `lib/media/media-link-worker.js`: Worker-side proxy for preview, queue, status and streamed file responses. The upstream API key remains on the server.
- `workers/entry.js`: routes `/api/media-link/*` to the proxy and detects Facebook/TikTok/Instagram/Pinterest links in chat. YouTube continues through its existing dedicated YouTube Insight route.
- `src/components/UniversalMediaDownloadCard.tsx`: chat download card with progress/status and file handoff.
- `src/components/DZChatBox.tsx`: maps `richType: media-download` to the new card and renderer.
- `src/styles/dzc-youtube.css`: styling for the social media card.
- Corrected the Worker preflight response to be a bodyless 204.

### Commits
- `e3266624b43af10a2b25ebd52c04f2655f6ce217` — Worker proxy module.
- `cad4b6bc4eb8789b7d04f212f07ea0e426a9892b` — Worker chat detection and API routing.
- `59460a1023967996207518a7ec90b443c10b2b55` — card component.
- `a55088b1103f5a0f87db7e04c1e839f7b491e136` — DZChatBox renderer and response mapping.
- `6bf61113b2f064691c95118b85063052e0356f4c` — card CSS.
- `ca33bc10f7d3559c91a9e3c5c0ae9b9a70fbed18` — preflight correction.

### Verification status
- Code is isolated on `feature/dzagent-media-link-mainline`; production Worker/site untouched.
- The UVD API contract was inspected: `POST /api/dzagent/extract`, `POST /api/dzagent/download`, authenticated job status and file endpoints.
- No live request/download has yet been executed from this branch. No build result is claimed.
- Facebook/TikTok were previously successful in the separate integration test environment; this new chat-card path still needs end-to-end verification.
- Instagram and Pinterest are not yet verified.
- The current download request selects yt-dlp's `best` format; actual audio/video muxing and file integrity must be confirmed with a real download.

### Rollback
Revert the commits listed above on `feature/dzagent-media-link-mainline` (or discard the isolated branch). Production does not need rollback because no production deployment or merge occurred.


- Follow-up hardening: increased the upstream timeout to five minutes only for streamed file responses; metadata, queue and status requests retain the 30-second timeout.
- Commit: `e10bcb5bf31d20051b1621155a76ba88a3579cea`.

- CI check: GitHub Actions run `47628981860` completed successfully for PR #194 at commit `de4c782e64313630335614bcc656e99fca43390b`; both `npm run build` and `wrangler deploy --dry-run --config wrangler.toml` completed successfully. The later streamed-file timeout-only hardening commit `e10bcb5bf31d20051b1621155a76ba88a3579cea` was added after that run, so a fresh CI pass on the latest head is still required.


## 2026-12-06 — Additional integration hardening and unit tests

- Commit `ae46b83fd096dc2efca8130236dbb7bdd2ee6ce7`: removed the second metadata extraction when a user clicks download; the preview is already produced by the chat card, so the download queue now avoids repeating yt-dlp extraction.
- Commit `ce9e74d5a0a2b184cad19bfbe7e2cf6891f68d66`: keep the upstream abort timer active until the streamed file body finishes or is cancelled.
- Commit `46c08f3bee95e957c217608287aeb3d33b6df343`: added Node unit tests for supported hosts, lookalike/credential/port rejection, link parsing, Railway HTTPS host restriction, server-only API key forwarding, and allowed API paths.
- Commit `18e9267235dd5afd4434651459632aa953264393`: added `npm test` script.
- Commit `3889abe264ef92f1305628741e7f812501246d1a`: PR validation now runs unit tests before the production build and Worker dry-run.
- These tests are local logic tests only; they do not call Railway or download a real media file.

- Latest full PR validation run `47630366781` passed on the current branch head `52329bb54fe6a1b9fcfe21e480cb25fc35ba3319`, including `npm test`, `npm run build`, and Worker dry-run.
- Live UVD smoke testing remains blocked in this session because the connected Railway integration reports only the `viewer` role for this project; no authenticated POST or service log access is available through that connection. No live extraction/download is claimed.


## 2026-12-06 — Social-link routing isolation guard

- Tightened automatic social-media download routing: a bare supported social-video URL still triggers the download card, and messages with an explicit download request still trigger it.
- A social URL embedded in an unrelated question or normal message no longer hijacks the chat response path.
- Added unit tests for bare Instagram URLs, explicit Facebook/TikTok download requests, unrelated developer/account questions, and unsupported YouTube links.
- Commits: `a8259f6` (intent guard), `7e61e3f` (Worker routing), `d2054ad` (tests).
- Follow-up: the Worker now selects the first supported social URL even when unrelated URLs appear earlier in the same message; covered by test commit `83ff9d4`. Worker update commit: `f93425b`.
- This is isolated to the feature branch; production remains unchanged. Instagram/Pinterest extraction and actual file delivery still require platform-level smoke tests before merge.


## 2026-12-06 — Social media link intent and video-path isolation

- Kept this work on `feature/dzagent-media-link-mainline` / PR #194; no merge or production Worker deployment.
- Chat routing now offers the download card only for a bare supported social-video URL or a message with an explicit download request. A social URL included in an unrelated question no longer intercepts the normal answer path.
- Platform detection now checks video/post paths rather than treating profile URLs as downloadable videos:
  - Facebook: watch, reel, video(s), share/r, share/v, permalink, or watch query.
  - TikTok: short links and /@user/video/<id> links.
  - Instagram: reel, reels, p, tv, stories paths.
  - Pinterest: pin.it short links and /pin or /videos paths.
- Added unit coverage for video URL selection, unrelated messages, and profile URL rejection.
- Latest known successful full CI before the latest path-matcher correction: run 47631819628. Newer CI runs were triggered for the follow-up commits; verify the latest head's run before merge.
- Rollback: revert only the commits touching `lib/media/universal-downloader.js`, `workers/entry.js`, and `tests/universal-downloader.test.js` on this feature branch. Do not roll back or edit production Worker 882 as part of this feature.
- Still required before merge: real Instagram and Pinterest extraction plus completed file downloads validated by file bytes/signature. GitHub CI success is not proof of platform extraction. YouTube remains excluded and deferred.


## 2026-12-06 — Media-link route hardening (PR #194, branch only)

- Added strict same-origin checks to the Worker media-link routes:
  - Reject mismatched Origin headers.
  - Reject `Sec-Fetch-Site: cross-site`.
  - Require Origin on state-changing POST requests.
  - Disabled permissive wildcard CORS/preflight for these endpoints.
- Added small JSON request-body limits (8 KiB).
- Added isolate-local burst controls: preview 5 requests/minute/IP; download queue 4 requests/10 minutes/IP.
- Added `tests/media-link-worker.test.js` for cross-origin rejection, missing Origin, cross-site metadata, preflight rejection, and preview throttling.
- Important limitation: the in-memory throttle is isolate-local and is only a soft abuse guard, not a globally consistent quota or authentication system. A Cloudflare edge rate-limiting rule or Durable Object-backed limiter is still needed for hard global enforcement before public production rollout.
- No changes to `main`, production Worker, YouTube path, or the existing media-download engine. Instagram/Pinterest actual extraction and file-signature tests remain pending.


## 2026-12-06 — Latest CI and production-isolation verification

- Latest inspected PR head before this documentation-only commit: `488e2c0d440d69b55873ceb8aebfab0f9beaa140`.
- GitHub Actions run `47644352476` completed successfully on that exact head. The job confirms all of: `npm test`, `npm run build`, and Worker bundle validation / dry-run passed.
- Cloudflare's GitHub integration posted a failed build/deployment notice for commit `488e2c0` at 11:37 UTC (build ID `0e596aff-2011-40d5-9b36-7c74f59046cd`). This is a failed PR-linked build, not evidence of a production rollout.
- Read-only Cloudflare deployment-history inspection at 2026-12-06 13:45 +01:00 showed the latest successful production deployment still assigning 100% traffic to Worker version 887 (`1790febb-50b1-4f17-91de-62d7652069a6`), deployment `5e0a09bc-0da8-47bf-a8a6-e8e4296b4a66`, created 08:24:30 UTC. No PR #194 deployment is present in the latest production deployment history.
- Railway service configuration access was rechecked and still returns the `viewer` role restriction. Therefore this session cannot perform the authenticated POST extraction/download smoke tests against the UVD test service.
- Instagram and Pinterest extraction plus non-empty file bytes/signature validation remain unverified. Prior Facebook/TikTok successful downloads were from the earlier isolated environment; the new in-chat card flow still needs end-to-end verification.
- PR #194 remains open, draft, unmerged. Do not merge or deploy until the real-platform checks pass. YouTube remains excluded.
- Security note: same-origin checks and the isolate-local burst limiter are preliminary controls only. The latter is not global; add Cloudflare edge rate limiting or a Durable Object-backed limiter before a public production rollout.
- Rollback: no production rollback is required for this documentation update. Feature rollback remains limited to the isolated PR branch.


## 2026-12-06 — Shared chat preview throttling follow-up

- Code review found that the chat message handler performed media preview extraction directly, bypassing the preview endpoint's isolate-local request bucket.
- Exported `allowMediaPreviewRate(request)` from `lib/media/media-link-worker.js` and applied it before upstream extraction in `workers/entry.js`. The direct preview endpoint and chat-link route now share the same per-isolate preview bucket.
- Added a unit test asserting the chat preview guard uses the same five-per-minute bucket.
- Commits: `28372e70cda3a39cd58ff285a2297cebde8b7a61`, `f7973fe1da964dcb890037c5fb482dd7a8acf334`, `91e52a03d71d0587dc9d472592cdf7de20b28c1b`.
- Fresh CI for head `91e52a03d71d0587dc9d472592cdf7de20b28c1b` was not yet visible when recorded. Do not treat earlier successful CI on a prior head as validation of this follow-up.
- This remains an isolate-local soft guard, not global rate limiting or authentication. Production remains untouched; PR #194 remains draft and unmerged pending CI and real platform download verification.


## 2026-12-06 — Fresh CI verification on latest media-link code

- Rechecked PR #194 head: `024e09d41fdb42f6f199127c29475a8ad11c31aa` (branch `feature/dzagent-media-link-mainline`, base `main`); PR remains open, draft, and unmerged.
- GitHub Actions run `47654659621` completed with conclusion `success` for that exact head.
- Job `Build and validate PR` passed all steps, including dependency installation, `npm test`, application asset build, and Worker bundle validation.
- This confirms code/test/build validation only. It does not validate authenticated Railway requests or real Instagram/Pinterest downloads.
- Railway authenticated POST/file smoke tests remain unavailable through the current viewer-only connection. Do not claim Instagram/Pinterest extraction or file delivery is verified.
- No merge, production deployment, or changes to the live Worker/site were made. YouTube remains excluded.


## 2026-12-06 — Restore existing Durable Object export on media-link branch

- Cloudflare build log for build `2549cecc-245b-4746-8b9f-c5777d3036f4` confirmed the application asset build completed, then Wrangler rejected the deployment because the branch's Worker entry did not export the existing `DZChatRoom` Durable Object class.
- Restored `workers/dz-chat-room.js` from the repository's previously deployed source snapshot (`d79da8ac0cc6ba805234365f8e715ba0db2308c2`) without changing the class implementation.
- Restored the named import and export in `workers/entry.js` so the existing Cloudflare Durable Object binding remains available. No rename/delete migration was introduced.
- Scope: isolated branch `feature/dzagent-media-link-mainline` only. No merge or production deployment.
- Validation pending: fresh GitHub Actions and Cloudflare branch build must confirm the Durable Object export is accepted; do not treat this source restoration as deployment success.
- Rollback: revert the two commits that restore `workers/dz-chat-room.js` and the `DZChatRoom` import/export in `workers/entry.js` on this feature branch only. Keep the existing production Durable Object class intact.


## 2026-12-06 — Cloudflare branch auto-deploy isolation and production recovery

- The Cloudflare Workers Builds trigger named `Deploy non-production branches` was configured with `npx wrangler deploy` and wildcard branch inclusion. Despite the feature branch name, the resulting deployment created a 100% traffic deployment on the production Worker `dzagent`.
- Build `72e80008-d88b-4673-950b-87d15c0c2694` for PR #194 head `ea1cc7d1a48b3f717ad169dab76540fbbc32317b` completed successfully, but its automatic deploy unexpectedly published version `3627deb2-4e00-4e25-87d0-82f9d396df74`.
- Immediately restored the previously active verified production Worker version 887: `1790febb-50b1-4f17-91de-62d7652069a6`, using deployment `9cacee68-3cff-4d4d-b810-0cc7feda7696` at 100%. Cloudflare deployment history confirmed the restored version is active.
- Updated the Cloudflare build trigger `2ca4712e-7e6a-4c9f-813c-5361d25cfc74` to exclude `feature/dzagent-media-link-mainline`, preventing future pushes to PR #194 from auto-deploying to the production Worker.
- GitHub Actions run `47671282651` passed on the same PR head. Cloudflare build and GitHub CI success validate build/test pipeline only; they do not prove actual media extraction or completed file downloads.
- PR #194 remains open, draft, and unmerged. Instagram/Pinterest authenticated extraction and file-integrity smoke tests remain pending. YouTube remains excluded.
- Rollback of the production recovery is not intended; keep Worker version 887 active. If changing the build trigger later, preserve the exclusion for this feature branch until a separate preview deployment target is configured.


## سجل مهمة 2026-12-06 — تسريع تكامل تنزيل الوسائط وتوسيع المنصات

### القرار الهندسي
- اعتماد مستودع `Nadirinfograph23/universal-video-downloader` كخدمة خلفية أساسية لدمج DZ Agent، لأنه يحتوي على FastAPI وyt-dlp وقائمة انتظار ومتابعة حالة المهمة وتقديم الملف.
- عدم توصيل مستودع `Nadirinfograph23/NadirDownloder` مباشرة بالإنتاج: تطبيق Replit الحالي يعتمد CORS عامّاً وواجهات تنزيل/Proxy غير محمية بمفتاح API، ويحتوي على scraping لمواقع وسيطة وواجهات داخلية. يمكن الاستفادة منه كمرجع، لكن لا نعرض خدمته مباشرة للعموم.
- لا تغيير في مسار YouTube الحالي أو وظائف Facebook/TikTok الموجودة.

### إصلاح فعلي في خدمة Universal Video Downloader
- اكتُشف أن ملف `backend/app/api/routes/dzagent.py` موجود في فرع `dzagent-integration-test` ويحتوي على API مصادق عليه عبر `X-DZAgent-Key`، لكن Router لم يكن مضمّناً في `backend/app/api/routes/__init__.py`. نتيجة ذلك كانت مسارات التكامل غير مركبة على FastAPI.
- تم تسجيل `dzagent_router` داخل `api_router` في:
  - Commit: `92258218218309dc5b8a2d5425c0ceddcb42f41b`
- أضيف اختبار يثبت أن `POST /api/dzagent/extract` يصل إلى طبقة المصادقة ويرجع 503 عند غياب إعداد المفتاح بدلاً من 404:
  - Commit: `c3212ec1eceb31cbffcbac80216e681b0fc70956`
- التعديل في فرع الاختبار فقط؛ لم يتم تعديل فرع الإنتاج أو نشره يدوياً.

### توسيع المنصات في DZ Agent
- أضيف اكتشاف روابط الفيديو من: X/Twitter، Vimeo، Dailymotion، Reddit، Twitch، Threads، Snapchat Spotlight، Streamable، Rumble، VK وOK.ru، بالإضافة إلى Facebook وTikTok وInstagram وPinterest.
- بقي YouTube مستبعداً من هذا المسار ليظل على محركه الحالي.
- أضيفت أسماء المنصات إلى بطاقة التنزيل واختبارات permalink/short-link والتحقق من رفض الروابط المزيفة.
- Commits:
  - `6f3a334a9d309c0b345faaba331754755849d0f4` — توسيع كاشف المنصات.
  - `2fac2c02fe10e89ded7ddf4c6f7eb9ddd21fc40c` — إضافة أسماء المنصات في بطاقة التنزيل.
  - `237b8dff46353a73ecf43e626b56e1a457b9c293` — توسيع اختبارات كاشف الروابط.

### التحقق والحالة
- GitHub Actions على PR #194 بدأ تشغيل تحقق جديد على commit `237b8dff46353a73ecf43e626b56e1a457b9c293`، وحالته عند التسجيل: in_progress.
- تعذر الوصول إلى Railway runtime من اتصال هذه الجلسة بسبب صلاحية Viewer، لذلك لم يتم تأكيد أن نشر فرع الاختبار اكتمل أو تنفيذ تنزيل حقيقي من الخدمة.
- PR #194 يبقى Draft وغير مدمج، وفرع الإنتاج لم يتغير.
- معايير الإنهاء لا تزال: نجاح المعاينة والتنزيل الفعلي والتحقق من الملف لكل منصة قبل إعلان دعمها.

### ملاحظة تشغيلية
- دعم yt-dlp لموقع ما يعني أن المحرك يعرف مستخرجه، ولا يضمن أن كل رابط أو محتوى خاص/محمي سينجح.
- لا تُستخدم مفاتيح أو cookies شخصية داخل Git، ولا يتم تجاوز CAPTCHA أو قيود الوصول.


### إصلاح CI بعد توسيع المنصات — 2026-12-06
- أظهر GitHub Actions على commit `59de2511ea65fb772513a00e269bbe90c163288f` فشل اختبار واحد من 13 في `tests/universal-downloader.test.js`.
- السبب: عند إعادة تنظيم كاشف المنصات سقطت حالة النطاق المختصر `fb.watch` من فرع Facebook.
- تم إصلاح شرط المطابقة مع الحفاظ على التحقق من شكل رابط الفيديو:
  - Commit: `4ad0009a11da9fa11a96abfb8873af68a8e6fce2`
- يجب اعتماد نتيجة CI الجديدة على هذا الرأس قبل اعتبار الاختبارات ناجحة.


- متابعة إصلاح Facebook short links: أظهر فحص منطق الشرط أن `fb.watch` يحتاج حالة مستقلة لأن مساره لا يحتوي على كلمة `watch`. تم استعادة المعالجة المستقلة:
  - Commit: `f3e57a3d97ec22ccad97f6c126ebcbf055cbf7e8`


### تحقق إضافي بعد إصلاح fb.watch — 2026-12-06
- تم تشغيل فحص JavaScript محلي مستقل لقواعد اكتشاف الروابط بعد الإصلاح.
- النتيجة: 18/18 حالة مطابقة للمنصات الأساسية والإضافية، بما فيها `fb.watch` وروابط TikTok القصيرة وVimeo وDailymotion وReddit وTwitch وThreads وSnapchat وStreamable وRumble وVK وOK.ru.
- تنبيه: هذا فحص لقواعد الكشف فقط، وليس اختبار تنزيل فعلياً أو بديلاً عن GitHub CI.
- لم يظهر GitHub Actions run جديد للرأس الذي أنشأته أداة GitHub بعد تشغيل الفشل السابق؛ لذلك لا أسجل نجاح CI على الرأس الجديد.
