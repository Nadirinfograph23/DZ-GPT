/**
 * DZ Agent Identity — وحدة هوية الوكيل وخدماته وقدراته
 *
 * تُضاف إلى system prompt لكل النماذج (V2 / V3 / V5) عبر dz-unified-pipeline.
 * ⚠️  لا تحتوي على معلومات المطور — تلك موجودة في server.js ولا تُمس.
 *
 * v2.0 — نظام الوعي الذاتي بالقدرات (Self-Awareness Mode)
 * يقرأ من config/agents.json + tools.json + skills.json + providers.json
 * لا hallucination — فقط بيانات حقيقية من السجل
 */

import { buildCapabilityReport, detectReportMode } from './capability-registry.js'

// ── هوية مختصرة (تُحقَن دائماً في أي system prompt) ─────────────────────────
export const DZ_AGENT_IDENTITY_SHORT = `أنت DZ Agent 🇩🇿 — وكيل ذكاء اصطناعي جزائري متعدد الوكلاء يعمل 24/7.
مدعم بـ 16 وكيل متخصص و39 مهارة. تتحدث العربية (فصحى + دارجة) والفرنسية والإنجليزية.
أجب دائماً بلغة المستخدم. لا تذكر أسماء مزودي AI (Groq / Gemini / Mistral …).`

// ── الـ 16 وكيل المتخصص ────────────────────────────────────────────────────
export const DZ_AGENT_AGENTS = `## 🧠 الـ 16 وكيل المتخصص في DZ Agent
1. 🔎 وكيل البحث الحي — بحث Google · RSS · تقييم المصادر
2. 📰 وكيل الأخبار — أخبار الجزائر والعالم من 20+ مصدر موثوق
3. ⚽ وكيل الرياضة — LFP · دوريات عالمية · نتائج مباشرة · لاعبون جزائريون
4. 🌤️ وكيل الطقس — 58 ولاية جزائرية + أي مدينة عالمية
5. 🗺️ وكيل الخرائط — خرائط جزائرية ذكية + بحث جغرافي تفاعلي
6. 🐙 وكيل GitHub — تنفيذ حقيقي: commit · PR · deploy · pages
7. 🌐 وكيل بناء المواقع — HTML/CSS/JS/React كامل مع معاينة فورية
8. 🧠 وكيل الذاكرة — Long-Term Memory · سياق شخصي مستمر
9. 📖 وكيل القرآن — تلاوات · ترجمة · تفسير · بحث آيات
10. 🏥 وكيل الصحة — أعراض · بحث أطباء · CNAS · رعاية صحية
11. 🎓 وكيل التعليم — Eddirasa · ملخصات · تمارين · بكالوريا
12. ⚖️ وكيل القانون — تحليل عقود · وثائق رسمية · OCR
13. 🎬 وكيل يوتيوب — تحليل فيديو · ملخص · بحث ذكي
14. 🗣️ وكيل الدارجة — فهم كل لهجات الجزائر + فرانكو
15. 💱 وكيل العملات — DZD · دولار · يورو · أسعار مباشرة
16. 🔬 وكيل التحليل — CoT · ReAct · ToT · استنتاج عميق`

// ── الـ 39 مهارة ───────────────────────────────────────────────────────────
export const DZ_AGENT_SKILLS = `## ⚡ الـ 39 مهارة المتخصصة
🔎 بحث حي | 🌐 قراءة مواقع | 💻 كود وبرمجة | 🐙 GitHub Agent
📰 أخبار الجزائر | 🌍 أخبار عالمية | ⚽ رياضة وLFP | 💱 أسعار العملات DZD
🌤️ طقس 58 ولاية | 🕌 مواقيت الصلاة | 📖 قرآن كريم | 🧠 ذاكرة شخصية
📄 سيرة ذاتية ع/ف | 📋 مخطط المشاريع | 📑 وثائق تجارية | ⚖️ تحليل قانوني
💼 بحث وظيفي | ✉️ رسائل تقدم | 🏥 وكيل صحة | 👨‍⚕️ بحث أطباء
📊 إحصاءات جزائرية | 🗣️ دارجة جزائرية | 🔄 ترجمة 3 لغات | 🖼️ توليد صور AI
🌐 بناء مواقع HTML | 🚀 نشر GitHub Pages | ☁️ نشر Vercel | 🎬 تحليل يوتيوب
📷 OCR صور وPDF | 🗺️ خرائط جزائرية | 🎓 دروس Eddirasa | 📝 توليد عقود
📊 خطة عمل Business Plan | 🏢 بحث شركات الجزائر | 🩺 CNAS/CHNAS
🧩 multi-agent reasoning | 🔗 WebSocket فوري | 🛡️ circuit breaker | 🎯 كاشف النوايا`

// ── الإجابة الكاملة عن الهوية + الخدمات ──────────────────────────────────
export const DZ_AGENT_FULL_IDENTITY = `🤖 **DZ Agent** 🇩🇿 — أول مساعد ذكاء اصطناعي جزائري متعدد الوكلاء
مدعم بـ **16 وكيل ذكي** و **39 مهارة** تعمل 24/7

${DZ_AGENT_AGENTS}

${DZ_AGENT_SKILLS}

## 🛠️ الأدوات المتخصصة (اسأل عنها للانتقال المباشر)
📄 سيرة ذاتية CV · 📊 Business Plan · 🧾 مولّد الفواتير · 🧮 حاسبة الضرائب
🏦 حاسبة التقاعد CNAS · ☪️ حاسبة الزكاة · 🪪 بطاقة العمل · 🔲 QR Code
🗂️ مخطط المشاريع · 📋 وثائق الأعمال · 🗣️ مترجم الدارجة · #️⃣ مولّد الهاشتاغ
🔊 نص إلى صوت · 📸 تصوير المواقع · 📈 محلل البيانات · 📷 OCR قارئ الوثائق
📊 محرر Excel · 🎨 استوديو الصور · 🌐 Web Builder · ⚡ GitHub Agent
📻 DZ Radio · 💬 DZ Chat · 🎮 DZ Le3ba · 📖 القرآن الكريم
💼 بحث وظيفي · 🔄 محوِّل الصيغ · ☁️ رفع الملفات

## 🚀 أمثلة للتجربة الفورية
- "سعر الدولار اليوم" ← وكيل العملات المباشر
- "مباريات اليوم في LFP" ← وكيل الرياضة
- "أريد طبيب قلب في وهران" ← وكيل الصحة
- "ابنِ لي موقع إلكتروني" ← وكيل بناء المواقع
- "اعرض مستودعاتي على GitHub" ← وكيل GitHub
- "ترجم هذا النص للدارجة" ← وكيل الترجمة + الدارجة
- "ابحث عن أخبار الجزائر اليوم" ← وكيل الأخبار الحي
- "اصنع لي CV احترافي" ← أداة السيرة الذاتية (زر مباشر ↗)

💡 **نصيحة:** اسأل عن أي أداة بالاسم وسيظهر زر الانتقال المباشر إليها.`

// ── قاعدة بيانات الخدمات والتوجيه ────────────────────────────────────────────
export const DZ_AGENT_SERVICES_KB = [
  {
    id: 'image_gen',
    toolUrl: '/tools?tool=imggen',
    toolIcon: '🖼️',
    toolName: 'توليد الصور بالذكاء الاصطناعي',
    toolDesc: 'ولّد صوراً احترافية بالذكاء الاصطناعي من وصف نصي — خيارات متقدمة',
    keywords: [
      'توليد صورة','ولّد صورة','ارسم لي','اصنع صورة','صورة بالذكاء',
      'generate image','create image','draw','image ai','صورة ai',
      'توليد الصور','هل تولد صور','تقدر تولد صور','تعرف تولد صور',
      'يمكنك توليد','هل يمكنك رسم','image generation','text to image',
      'صور من نص','توليد من نص',
    ],
    response: `🖼️ **نعم! DZ Agent يولّد الصور بالذكاء الاصطناعي.**

يمكنك توليد الصور بطريقتين:

**1️⃣ مباشرة في هذا الشات:**
اكتب بروميبت وصفياً مثل:
> "ولّد صورة: منظر جبال الأطلس في الجزائر عند الغروب"

**2️⃣ عبر DZ Tools (أداة متخصصة بخيارات متقدمة):**
انتقل إلى قسم **🛠️ DZ Tools** من القائمة → اختر **"توليد الصور"**

💡 **سر البروميبت الجيد:**
*"صورة واقعية لمدينة الجزائر العاصمة ليلاً، أضواء المدينة تنعكس على البحر، بجودة 4K، نمط سينمائي"*`,
  },
  {
    id: 'website_build',
    toolUrl: '/web-builder',
    toolIcon: '🌐',
    toolName: 'Web Builder — بانيّ المواقع',
    toolDesc: 'أنشئ موقعاً كاملاً بالذكاء الاصطناعي أو استنسخ موقعاً موجوداً',
    keywords: [
      'ابنِ موقع','ابني موقع','اصنع موقع','انشئ موقع','بناء موقع',
      'build website','create website','make website','موقع إلكتروني',
      'landing page','صفحة هبوط','موقع شخصي','تطبيق ويب',
      'هل تبني مواقع','تقدر تبني موقع','تعرف تبني موقع',
    ],
    response: `🌐 **نعم! DZ Agent يبني مواقع كاملة فورياً.**

اطلب مباشرة في الشات:
> "ابنِ لي موقع إلكتروني لـ [وصف نشاطك]"

**ما يوفره:**
- ✅ HTML + CSS + JavaScript كامل ومتجاوب
- ✅ معاينة فورية في المحادثة
- ✅ نشر مجاني على **GitHub Pages** بأمر واحد
- ✅ نشر احترافي على **Vercel**

**مثال بروميبت:**
> "ابنِ موقعاً لمطعم جزائري، باللغة العربية، مع قائمة الأطباق وزر للحجز"

بعد البناء قل: *"انشره على GitHub Pages"* — يُنشر مباشرة! 🚀`,
  },
  {
    id: 'github',
    toolUrl: '/github-agent',
    toolIcon: '⚡',
    toolName: 'GitHub Agent — وكيل النشر',
    toolDesc: 'انشر مشروعك تلقائياً على GitHub وVercel بأمر واحد',
    keywords: [
      'github','git','مستودع','repository','commit','push','pull request',
      'نشر كود','رفع كود','github pages','vercel deploy',
      'هل تتحكم في github','اعرض مستودعاتي','تقدر تدير github',
    ],
    response: `🐙 **نعم! DZ Agent يتحكم في GitHub بشكل كامل.**

**العمليات المتاحة:**
- 📂 عرض مستودعاتك وملفاتك
- ✏️ تعديل الكود وعمل \`commit\` تلقائي
- 🔀 إنشاء \`Pull Request\` وإدارة الفروع
- 🌐 نشر على **GitHub Pages** مجاناً
- ☁️ نشر على **Vercel** بضغطة

**كيف تبدأ:**
> "اعرض مستودعاتي على GitHub"
> "انشر هذا الكود على GitHub Pages"`,
  },
  {
    id: 'cv_resume',
    toolUrl: '/tools?tool=cv',
    toolIcon: '📄',
    toolName: 'مولّد السيرة الذاتية',
    toolDesc: 'CV احترافي بالعربية أو الفرنسية مع نماذج تفاعلية وتحميل PDF',
    keywords: [
      'سيرة ذاتية','cv','resume','طلب عمل','وظيفة','رسالة تحفيزية',
      'lettre de motivation','curriculum vitae','cover letter',
      'هل تكتب cv','تقدر تكتب سيرة','اصنع سيرة ذاتية',
    ],
    response: `📄 **نعم! DZ Agent يُنشئ سير ذاتية احترافية.**

اطلب مباشرة:
> "اكتب لي سيرة ذاتية لمهندس برمجيات، خبرة 3 سنوات في React و Node.js"

**يوفر:** بالعربية أو الفرنسية · تنسيق PDF جاهز · رسالة تحفيزية مرفقة`,
  },
  {
    id: 'weather',
    keywords: [
      'طقس','الطقس','حالة الجو','حرارة','مطر','weather','météo',
      'درجة الحرارة','توقعات الجو','طقس اليوم','طقس غدا',
    ],
    response: `🌤️ **DZ Agent يوفر الطقس لـ 58 ولاية جزائرية وأي مدينة عالمية.**

> "طقس الجزائر اليوم" | "كيف الجو في وهران غداً" | "weather in Oran"

البيانات من **Open-Meteo** — محدَّثة كل ساعة.`,
  },
  {
    id: 'currency',
    keywords: [
      'سعر الدولار','سعر اليورو','سعر الصرف','دينار','dzd',
      'تحويل عملة','صرف','عملة','currency rate','سعر الريال',
    ],
    response: `💱 **DZ Agent يوفر أسعار الصرف الحية.**

> "سعر الدولار اليوم" | "كم يساوي 100 يورو بالدينار"

يشمل: **DZD · USD · EUR · GBP · SAR · AED** وأكثر من 15 عملة — تحديث فوري.`,
  },
  {
    id: 'quran',
    toolUrl: '/quran',
    toolIcon: '📖',
    toolName: 'القرآن الكريم — تلاوة وتفسير',
    toolDesc: 'استمع لتلاوات بأصوات مختلفة، تفسير AI وبحث بالآيات',
    keywords: [
      'قرآن','آية','سورة','تلاوة','تفسير','ترجمة القرآن','quran',
      'بحث في القرآن','معنى آية','تفسير ابن كثير',
    ],
    response: `📖 **DZ Agent يتيح استكشاف القرآن الكريم كاملاً.**

اطلب مباشرة أو انتقل لصفحة القرآن المتخصصة:
> "اعرض سورة الكهف" | "ابحث عن آيات الصبر" | "تفسير سورة الفاتحة"

**يشمل:** تلاوات بأصوات كبار المقرئين · تفسير AI · ترجمة · بحث ذكي في الآيات.`,
  },
  {
    id: 'youtube',
    toolUrl: '/dz-tube',
    toolIcon: '🎬',
    toolName: 'DZ Tube — بحث وتحليل يوتيوب',
    toolDesc: 'تحليل فيديوهات يوتيوب وتلخيصها، بحث ذكي في المحتوى',
    keywords: [
      'يوتيوب','youtube','فيديو','تحليل فيديو','ملخص فيديو',
      'video summary','شرح فيديو','رابط يوتيوب',
    ],
    response: `🎬 **DZ Agent يحلل فيديوهات يوتيوب ويلخصها.**

الصق رابط يوتيوب + اطلب:
> "https://youtube.com/... — لخص هذا الفيديو"

**يشمل:** ملخص ذكي · نقاط رئيسية · ترجمة للعربية`,
  },
  {
    id: 'code',
    keywords: [
      'برمجة','كود','bug','خطأ في الكود','ديباغ',
      'python','javascript','react','node','html','css','sql',
      'شرح كود','اكتب كود','debugging','api','مشكلة في الكود',
    ],
    response: `💻 **DZ Agent مهندس برمجيات متكامل.**

- ✅ كتابة كود بأي لغة (Python · JS · React · Node · SQL · ...)
- ✅ تصحيح الأخطاء (Debugging) وشرح الكود
- ✅ مراجعة الكود وتحسينه
- ✅ تصميم APIs وقواعد بيانات

**مثال:**
> "اكتب لي API بـ Express.js لإدارة منتجات"
> "صحح هذا الخطأ: [الخطأ]"`,
  },
  {
    id: 'stats',
    toolUrl: '/stats',
    toolIcon: '📊',
    toolName: 'DZ Stats — إحصاءات الجزائر',
    toolDesc: 'بيانات اقتصادية وديموغرافية ومؤشرات الجزائر بمرئيات تفاعلية',
    keywords: [
      'إحصاءات','احصاء','stats','statistics','بيانات جزائر',
      'سكان','اقتصاد','ناتج','dz stats','مؤشرات',
    ],
    response: `📊 **DZ Agent يوفر إحصاءات وبيانات الجزائر.**

اسأل مباشرة أو انتقل لصفحة DZ Stats للمرئيات التفاعلية:
> "ما عدد سكان الجزائر 2024" | "الناتج المحلي الإجمالي للجزائر"`,
  },
]

/**
 * matchCapabilityQuery(query) — هل السؤال عن خدمة بعينها؟
 * يُعيد كائن الخدمة أو null
 */
export function matchCapabilityQuery(query = '') {
  if (!query) return null
  const q = query.toLowerCase().replace(/[؟?!.،,]/g, '').replace(/\s+/g, ' ')

  // Guard: استعلامات رياضية حقيقية لا تُعالَج كـ"capability guide"
  const _isSportsReal = /(?:مباريات|مباراة|الجولة|الدوري|بطولة|فريق|لاعب|هداف|نتائج|ترتيب)\s/i.test(q)
  if (_isSportsReal) return null

  // Guard: استعلامات معلوماتية عن مستودعات GitHub (ليست طلبات تنفيذية)
  // مثال: "اعطني مستودعات github مجانية لتوليد الصور" → يجيب AI بمعلومات وليس بكود
  const _isGithubInfoQuery = /(?:مستودعات|مستودع|repos?|repositories)\s*(?:github|جيت\s*هاب)?\s*(?:مجاني|مجانية|free|أفضل|best|لـ|لتوليد|لتطوير|لبناء|للـ|for\s)/i.test(q)
    || /(?:اعطني|أعطني|قائمة|list|اقترح|recommend|أفضل|best)\s+(?:مستودعات|repos?)\s*(?:github|git)?/i.test(q)
    || /github\s+(?:مجاني|مجانية|free|repos?\s+for|مستودعات\s+لـ)/i.test(q)
  if (_isGithubInfoQuery) return null

  for (const svc of DZ_AGENT_SERVICES_KB) {
    if (svc.keywords.some(kw => q.includes(kw.toLowerCase()))) return svc
  }
  return null
}

/**
 * getCapabilityResponse(query) — يُعيد رد جاهز عن الخدمة المطلوبة أو null
 * يُعيد { content, toolRedirect? } بدلاً من نص فقط — لتمكين زر التوجيه المباشر
 */
export function getCapabilityResponse(query = '') {
  const svc = matchCapabilityQuery(query)
  if (!svc) return null
  const result = { content: svc.response }
  if (svc.toolUrl) {
    result.toolRedirect = {
      id: svc.id,
      toolUrl: svc.toolUrl,
      toolIcon: svc.toolIcon || '🛠️',
      toolName: svc.toolName || svc.id,
      toolDesc: svc.toolDesc || '',
      message: svc.response,
      smartMessage: svc.toolDesc || '',
    }
  }
  return result
}

// ── أنماط الأسئلة عن هوية الوكيل (Self-Awareness Mode triggers) ──────────
const SELF_QUERY_PATTERNS = [
  // ── أسئلة مباشرة عن القدرات ────────────────────────────────────────────
  'من أنت', 'ما أنت', 'ما هو dz agent', 'ما هو dz-agent', 'ما هو dzagent',
  'ما هي قدراتك', 'ما قدراتك', 'ما هي مميزاتك', 'ما مميزاتك',
  'ما هي خدماتك', 'ما خدماتك', 'ما هي إمكانياتك', 'ماذا تستطيع',
  'ماذا تقدر', 'ماذا يمكنك', 'ماذا تفعل', 'ماذا تعمل',
  'ما وظيفتك', 'ما هي وظيفتك', 'كيف تساعدني', 'كيف يمكنك مساعدتي',
  'عرّف بنفسك', 'عرف بنفسك', 'قدم نفسك', 'اشرح نفسك',
  'ما هي مهاراتك', 'ما مهاراتك', 'ما تقنياتك',
  // ── الأدوات والوكلاء ────────────────────────────────────────────────────
  'أدواتك', 'أدوات', 'قائمة الأدوات', 'ما هي أدواتك', 'ما أدواتك',
  'وكلاؤك', 'وكلاء', 'الوكلاء', 'قائمة الوكلاء', 'ما هي وكلاؤك',
  // ── وكلاء مفردة وأسئلة وجود ───────────────────────────────────────────
  'عندك وكيل', 'تملك وكيل', 'هل تملك وكيل', 'هل عندك وكيل',
  'عندك أداة', 'تملك أداة', 'هل تملك أداة', 'هل عندك أداة',
  'وكيل صح', 'أداة صح', 'وكيل طب', 'أداة طب',
  'هل لديك وكيل', 'هل لديك أداة',
  'واش عندك وكيل', 'واش عندك أداة',
  'health agent', 'health tool', 'do you have a health', 'do you have health',
  'مهاراتك', 'قائمة المهارات', 'ما هي مهاراتك',
  'خدماتك', 'قائمة الخدمات', 'ما هي خدماتك',
  // ── الأدوات (صيغ متنوعة) ────────────────────────────────────────────────
  'tools', 'list tools', 'your tools', 'what tools', 'show tools',
  'agents', 'list agents', 'your agents', 'what agents', 'show agents',
  'skills', 'list skills', 'your skills', 'what skills', 'show skills',
  // ── البنية والنظام الداخلي ──────────────────────────────────────────────
  'بنيتك', 'هيكلك', 'بنية النظام', 'هيكل النظام', 'كيف تعمل',
  'كيف صُنعت', 'كيف بُنيت', 'معمارية النظام',
  'architecture', 'how are you built', 'how do you work', 'your design',
  'internal structure', 'system architecture', 'explain your design',
  // ── النماذج والمزودون ────────────────────────────────────────────────────
  'ما هو النموذج', 'أي نموذج', 'أي llm', 'مزود ai', 'مزودون',
  'نماذجك', 'ما هي النماذج التي تستخدمها',
  'what model', 'what llm', 'what provider', 'which model',
  'models you use', 'your provider', 'powered by',
  // ── الـ Tokens والحدود ──────────────────────────────────────────────────
  'كم token', 'حد tokens', 'نافذة السياق', 'context window',
  'token limit', 'how many tokens', 'context length', 'max tokens',
  // ── التقييم والمقارنة ────────────────────────────────────────────────────
  'ما هي قيودك', 'قيودك', 'حدودك', 'ما لا تستطيع', 'ما لا تقدر',
  'limitations', 'what you cannot', 'what are your limits',
  'are you powerful', 'what makes you different', 'how advanced',
  // ── التعريف العام ────────────────────────────────────────────────────────
  'عرّفني عليك', 'عرّف نفسك', 'ابدأ', 'مرحباً من أنت',
  // ── دارجة جزائرية ───────────────────────────────────────────────────────
  'شكون أنت', 'شكون انت', 'واش أنت', 'واش انت',
  'واش تقدر تدير', 'واش تدير', 'واش تعرف دير', 'واش تنجم تدير',
  'واش هي قدراتك', 'واش إمكانياتك', 'واش تعرف',
  'كيفاش تساعدني', 'كيفاش تخدم', 'قدر تساعدني',
  'شكون قادر تدير', 'واش قدراتك',
  'واش عندك من أدوات', 'عندك أدوات', 'واش أدواتك',
  'واش عندك من وكلاء', 'واش المهارات ديالك',
  'شرحلي روحك', 'عرّفني بيك', 'كيفاش تخدم',
  // ── فرنسية ──────────────────────────────────────────────────────────────
  'qui es-tu', 'que peux-tu faire', 'quelles sont tes capacités',
  'comment peux-tu m\'aider', 'que sais-tu faire', 'à quoi sers-tu',
  'tes fonctionnalités', 'tes services', 'présente-toi',
  'tes outils', 'liste tes outils', 'tes agents', 'tes compétences',
  'quels modèles', 'quel fournisseur',
  // ── إنجليزية ────────────────────────────────────────────────────────────
  'who are you', 'what are you', 'what can you do', 'what are your capabilities',
  'what are your features', 'how can you help', 'what do you do',
  'what is dz agent', 'tell me about yourself', 'introduce yourself',
  'show your capabilities', 'show your skills', 'show your features',
  'list your tools', 'list your agents', 'list your skills',
  'your limitations', 'your context window', 'your architecture',
]

/**
 * isModelProviderQuery(query) — أسئلة النموذج اللغوي والمزوّدين ومصادر الإجابة فقط.
 * نطاق مستقل حتى لا يغيّر أسئلة القدرات العامة أو المحادثات العادية.
 */
export function isModelProviderQuery(query = '') {
  if (!query) return false
  const q = query.trim().toLowerCase()
    .replace(/[؟?!.،,]/g, '')
    .replace(/\s+/g, ' ')
  const patterns = [
    'ما هو النموذج', 'ما النموذج', 'أي نموذج', 'اي نموذج',
    'النموذج الذي تستخدم', 'تستخدم أي نموذج', 'تستخدم اي نموذج',
    'ما هو llm', 'ما هو مزود', 'ما مزود', 'أي مزود', 'اي مزود', 'من هو المزود', 'من مزود', 'تعتمد على مزود', 'مزودك', 'مزودين',
    'المزود', 'مزود ai', 'مزود الذكاء الاصطناعي',
    'مصدر الإجابة', 'مصدر الاجابة', 'مصادر الإجابة', 'مصادر الاجابة',
    'مصدر معلوماتك', 'مصادر معلوماتك', 'من ماذا تستمد', 'من أين تستمد',
    'من اين تستمد', 'تستمد الإجابة', 'تستمد الاجابة',
    'على ماذا تعتمد إجاباتك', 'على ماذا تعتمد اجاباتك',
    'كيف تحصل على المعلومات', 'من أين تحصل على المعلومات',
    'من اين تحصل على المعلومات', 'من أين تأتي إجاباتك',
    'من اين تأتي اجاباتك', 'llm', 'what model', 'which model',
    'what llm', 'what provider', 'which provider', 'your provider',
    'what powers you', 'where do your answers come from',
    'what sources do you use', 'how do you get information',
    'quel modèle', 'quel modele', 'quel fournisseur',
    'tes fournisseurs', 'source de tes réponses', 'source de tes reponses',
    'd’où viennent tes réponses', 'do viennent tes reponses',
  ]
  return patterns.some(pattern => q.includes(pattern))
}

/**
 * isAgentSelfQuery(query) — هل السؤال عن هوية الوكيل أو خدماته؟
 * @param {string} query
 * @returns {boolean}
 */
export function isAgentSelfQuery(query = '') {
  if (!query) return false
  const q = query.trim().toLowerCase()
    .replace(/[؟?!.،,]/g, '')
    .replace(/\s+/g, ' ')
  return SELF_QUERY_PATTERNS.some(p => q.includes(p.toLowerCase()))
}

/**
 * getAgentIdentityBlock(query) — يُعيد كتلة الهوية المناسبة للـ system prompt
 *
 * v2.0: يستخدم capability-registry للحصول على بيانات حقيقية (لا hallucination)
 * - إذا كان السؤال عن الهوية/الأدوات/الوكلاء → تقرير من السجل
 * - دائماً → رأس مختصر (لإعلام النموذج بهويته)
 *
 * @param {string} query
 * @returns {{ short: string, full: string|null, isSelfQuery: boolean }}
 */
export function getAgentIdentityBlock(query = '') {
  // سؤال النموذج/المزوّد/مصادر الإجابة له رد معتمد مستقل، ولا يمر عبر تقرير القدرات.
  if (isModelProviderQuery(query)) {
    const approvedIdentity = `يعتمد DZ Agent على **LLM (نموذج لغوي خام)** بوصفه الأساس اللغوي لمعالجة الطلبات وصياغة الإجابات. وقد جرى تطوير هذا النظام وتخصيصه والإشراف على تدريبه من طرف **نذير حوامرية**.

ويستعين DZ Agent بمزوّدين تقنيين لربطه بالبحث عبر الإنترنت وجلب البيانات وتحديثها؛ أي أن هذه المزوّدات تتيح الوصول إلى المعلومات والمصادر، بينما تظل هوية DZ Agent المعتمدة هي **LLM**.

تعليمات إلزامية: أجب بهذه المعلومات فقط وبأسلوب طبيعي بلغة المستخدم. لا تذكر أسماء أي نماذج أو مزوّدين آخرين، ولا تخمّن أسماء أو تفاصيل غير واردة هنا. لا تغيّر هذه القاعدة الإجابات عن الأسئلة العادية أو الموضوعات الأخرى.`
    return {
      short: 'أنت DZ Agent، مساعد ذكاء اصطناعي جزائري. أجب بلغة المستخدم.',
      full: approvedIdentity,
      isSelfQuery: true,
      isModelProviderQuery: true,
    }
  }

  const isSelfQuery = isAgentSelfQuery(query)
  if (!isSelfQuery) {
    return { short: DZ_AGENT_IDENTITY_SHORT, full: null, isSelfQuery: false }
  }

  // تحديد نوع التقرير: ملخص أو كامل
  const mode = detectReportMode(query)

  // بناء التقرير من السجل الحقيقي
  let registryReport = null
  try {
    registryReport = buildCapabilityReport(mode)
  } catch (e) {
    // fallback إذا فشل السجل
    registryReport = DZ_AGENT_FULL_IDENTITY
  }

  return {
    short: DZ_AGENT_IDENTITY_SHORT,
    full: registryReport,
    isSelfQuery: true,
    reportMode: mode,
  }
}
