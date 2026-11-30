/**
 * DZ Agent — عقل الفهم (Understanding Brain)
 *
 * طبقة تحليل عميق تعمل قبل استدعاء AI — تستخرج:
 *   ① نوع السؤال بالدارجة (واش/كيفاش/علاش/فين/شكون/شحال)
 *   ② الحاجة الضمنية خلف الكلمات
 *   ③ الغموض المحتمل + تلميح توضيحي
 *   ④ الحالة العاطفية للمستخدم
 *   ⑤ المستوى التقني
 *   ⑥ السياق الجزائري الثقافي
 *   ⑦ تغذية لغوية بالدارجة الجزائرية للنموذج
 *
 * تُحقن نتيجتها في system prompt فقط — لا تُعدّل الإجابات النهائية.
 * تعمل بعد فحوصات المالك → آمنة تماماً.
 *
 * Design: Zero extra AI calls — pure prompt enrichment.
 */

import { normalizeNoisyInput, getPreviousUserMessage, isLikelyFollowUp } from './dz-input-normalizer.js'

// ══════════════════════════════════════════════════════════════════════════════
// ① أنواع أسئلة الدارجة الجزائرية
// ══════════════════════════════════════════════════════════════════════════════

const DZ_QUESTION_WORDS = {
  // واش / وش → هل / ماذا
  'واش':    { type: 'what_or_yn', format: 'نعم/لا أو تعريف مختصر' },
  'wesh':   { type: 'what_or_yn', format: 'نعم/لا أو تعريف مختصر' },
  'wach':   { type: 'what_or_yn', format: 'نعم/لا أو تعريف مختصر' },
  'wech':   { type: 'what_or_yn', format: 'نعم/لا أو تعريف مختصر' },
  'وش':     { type: 'what_or_yn', format: 'نعم/لا أو تعريف مختصر' },
  'واش كاين': { type: 'exists',  format: 'هل يوجد أم لا + بديل إن لم يوجد' },
  'واش راك': { type: 'state',   format: 'وصف الحالة الراهنة' },
  'واش عندك': { type: 'have',   format: 'وصف ما هو متوفر' },
  // كيفاش / كيف → طريقة / خطوات
  'كيفاش':  { type: 'how',      format: 'خطوات مرقّمة واضحة' },
  'kifach': { type: 'how',      format: 'خطوات مرقّمة واضحة' },
  'kifeh':  { type: 'how',      format: 'خطوات مرقّمة واضحة' },
  'كيفاه':  { type: 'how',      format: 'خطوات مرقّمة واضحة' },
  'كيف':    { type: 'how',      format: 'خطوات مرقّمة واضحة' },
  'كيفاش ندير': { type: 'how_to', format: 'شرح تدريجي ابدأ بالأسهل' },
  'كيفاش يمشي': { type: 'how_works', format: 'شرح الآلية والمبدأ' },
  // علاه / علاش → سبب / علة
  'علاه':   { type: 'why',      format: 'السبب الجذري + الحل إن وجد' },
  '3lach':  { type: 'why',      format: 'السبب الجذري + الحل إن وجد' },
  '3lah':   { type: 'why',      format: 'السبب الجذري + الحل إن وجد' },
  'علاش':   { type: 'why',      format: 'السبب الجذري + الحل إن وجد' },
  'علامال': { type: 'why',      format: 'السبب الجذري' },
  // فين / وين → مكان / مصدر
  'فين':    { type: 'where',    format: 'مكان محدد أو رابط أو عنوان' },
  'وين':    { type: 'where',    format: 'مكان محدد أو رابط أو عنوان' },
  'win':    { type: 'where',    format: 'مكان محدد أو رابط أو عنوان' },
  'wein':   { type: 'where',    format: 'مكان محدد أو رابط أو عنوان' },
  'منين':   { type: 'from_where', format: 'المصدر أو المنشأ' },
  'وين نلقى': { type: 'find',  format: 'مكان أو رابط للحصول عليه' },
  // شكون → شخص / جهة
  'شكون':   { type: 'who',      format: 'اسم الشخص أو الجهة مع وصف' },
  'chkoun': { type: 'who',      format: 'اسم الشخص أو الجهة مع وصف' },
  'chkon':  { type: 'who',      format: 'اسم الشخص أو الجهة مع وصف' },
  'مين':    { type: 'who',      format: 'اسم الشخص أو الجهة' },
  'شكون هو': { type: 'who_is', format: 'تعريف الشخص أو الكيان' },
  // شحال / قداه / بكام → كمية / سعر
  'شحال':   { type: 'how_much', format: 'رقم دقيق مع الوحدة والتاريخ' },
  'chhal':  { type: 'how_much', format: 'رقم دقيق مع الوحدة والتاريخ' },
  '9adeh':  { type: 'how_much', format: 'رقم دقيق مع الوحدة والتاريخ' },
  'قداه':   { type: 'how_much', format: 'رقم دقيق مع الوحدة' },
  'بكداه':  { type: 'price',   format: 'السعر الحالي + المصدر' },
  'بقداه':  { type: 'price',   format: 'السعر الحالي + المصدر' },
  'بكام':   { type: 'price',   format: 'السعر الحالي + المصدر' },
  'بشحال':  { type: 'price',   format: 'السعر الحالي + المصدر' },
  // فوقاش / امتى → وقت / تاريخ
  'فوقاش':  { type: 'when',    format: 'وقت أو تاريخ محدد' },
  'wa9tach': { type: 'when',   format: 'وقت أو تاريخ محدد' },
  'fo9ach':  { type: 'when',   format: 'وقت أو تاريخ محدد' },
  'وقتاش':  { type: 'when',    format: 'وقت أو تاريخ محدد' },
  'امتى':   { type: 'when',    format: 'وقت أو تاريخ محدد' },
  'ملي':    { type: 'when_cond', format: 'الشرط أو الوقت الملائم' },
  // أنهي / انهي → اختيار
  'أنهي':   { type: 'which',   format: 'المقارنة وأفضل خيار موضوعي' },
  'انهي':   { type: 'which',   format: 'المقارنة وأفضل خيار موضوعي' },
  'أنهو':   { type: 'which',   format: 'المقارنة وأفضل خيار موضوعي' },
}

// ══════════════════════════════════════════════════════════════════════════════
// ② الحاجة الضمنية — ما يريده المستخدم فعلاً خلف كلماته
// ══════════════════════════════════════════════════════════════════════════════

const IMPLICIT_NEEDS = [
  {
    re: /شحال|بكام|بكداه|بشحال|سعر.{0,20}(دولار|يورو|دينار|ريال|درهم|جنيه|فرنك|يوان)|سعر\s*الصرف|صرف\s*العملة|سعر\s*ال(دولار|يورو)|الصرف\s*اليوم/i,
    need: 'current_price',
    hint: 'المستخدم يريد السعر الحالي اليوم — اذكر التاريخ والمصدر دائماً، ولا تستعمل سعراً قديماً.'
  },
  {
    re: /الحرارة|درجة\s*الحرارة|الجو\s*(اليوم|درك|غدوة|غداً)|طقس\s*(اليوم|غداً|الأسبوع)|واش\s*سخون|واش\s*برد|يمطر|شمس|ضباب|رياح|سحاب/i,
    need: 'current_weather',
    hint: 'أجب بالطقس الحالي أو المتوقع مع الدرجة الحرارية والولاية المذكورة — استخدم البيانات المباشرة.'
  },
  {
    re: /وقت\s*(صلاة|الصلاة|الفجر|الظهر|العصر|المغرب|العشاء|الشروق)|أذان|صليت|مواقيت|وين\s*نصلي/i,
    need: 'prayer_times',
    hint: 'اعرض جدول مواقيت الصلاة لليوم بالولاية التي ذكرها المستخدم — بشكل جدول منسق.'
  },
  {
    re: /مباراة|النتيجة|اسكور|score|هداف|فاز|خسر|تعادل|الدوري|كأس\s*الجزائر|LFP|مان\s*سيتي|برشلونة|ريال\s*مدريد|نتيجة\s*(مباراة|اليوم)/i,
    need: 'live_sports',
    hint: 'المستخدم يريد نتيجة رياضية حية — لا تخترع نتائج، أحضر البيانات المباشرة.'
  },
  {
    re: /كيفاش\s*(نسجل|ندير|نبدا|نتقدم|نجيب|نحصل|نتعلم|نشتري|نبيع|نفتح|نحول)|خطوات\s*(للـ|لـ|ال)|كيف\s*أ(سجل|بدأ|نشر|صنع|أنشئ)/i,
    need: 'procedure_steps',
    hint: 'المستخدم يريد خطوات تدريجية — ابدأ من الأسهل، رقّم كل خطوة، اذكر الأدوات المطلوبة.'
  },
  {
    re: /ما\s*يخدم(ش)?|ما\s*يمشي(ش)?|مشكلة|مشكل|خطأ|error|bug|باغ|مو\s*راهو\s*يخدم|ما\s*قدرت(ش)?|فشل|crash/i,
    need: 'debugging',
    hint: 'المستخدم يواجه مشكلة تقنية — اطلب رسالة الخطأ الكاملة، ثم قدم حلولاً مرتبة من الأبسط للأعمق.'
  },
  {
    re: /وين\s*(نلقى|نشري|نجيب|نحصل|نسمع|نشوف)|فين\s*(نلقى|نشري|نجيب|موجود)|وين\s*كاين|وين\s*نقدر/i,
    need: 'location_source',
    hint: 'المستخدم يبحث عن مكان أو مصدر — أعطِه روابط أو عناوين محددة مع بدائل.'
  },
  {
    re: /ولا|أحسن|الأحسن|الأفضل|خير\s*(من|واحد)|أخير|انهي\s*أحسن|أنهي\s*يلزم|أنهي\s*نختار/i,
    need: 'comparison',
    hint: 'المستخدم يريد مقارنة أو توصية — قدم جدول مقارنة بمعايير واضحة، ثم وصّه بأفضل اختيار لحالته.'
  },
  {
    re: /درك|دروك|ضرك|عاجل|الآن|فيسا\s*فيسا|بزربة|سريع|محتاج\s*الحين/i,
    need: 'urgent',
    hint: 'المستخدم مستعجل — أجب مباشرةً في الجملة الأولى، لا مقدمات.'
  },
  {
    re: /ما\s*فهمت(ش)?|شرحلي|وضحلي|فسرلي|ما\s*عرفت(ش)?|صعيب\s*عليّ|مفهمتش|شرح\s*مبسط/i,
    need: 'simplify',
    hint: 'المستخدم يريد شرحاً مبسطاً — استخدم أمثلة من الحياة اليومية الجزائرية.'
  },
  {
    re: /تعلم|تعلّم\s*(برمجة|لغة|مادة|كيتار|رسم|طبخ)|ابدأ\s*(من|مع)|من\s*وين\s*نبدا/i,
    need: 'learning_path',
    hint: 'المستخدم يريد مسار تعلّم — ابدأ بالمصادر الأساسية ثم المتقدمة، رتّبها بحسب الوقت المطلوب.'
  },
]

// ══════════════════════════════════════════════════════════════════════════════
// ③ الغموض المحتمل — كشف اللبس + توجيه
// ══════════════════════════════════════════════════════════════════════════════

const AMBIGUITIES = [
  {
    re: /\bنتائج\b(?!\s*(مباريات|الكرة|رياض\s*مح|الفريق|اللاعب|دوري|كأس|لفريق|البطولة|البحث|البحثي))/i,
    candidates: ['نتائج البكالوريا/BEM (التعليم)', 'نتائج المباريات (الرياضة)', 'نتائج البحث (معلومة عامة)'],
    hint: 'إذا لم يُحدد المستخدم، اسأله: هل تقصد نتائج الامتحانات أم الرياضة؟'
  },
  {
    re: /\bرياض\b(?!\s*(مح|حرز|بلهواري|ماهريز))/i,
    candidates: ['الرياضة عموماً', 'رياض محرز (اللاعب)', 'رياض (روضة أطفال / مدينة)'],
    hint: 'إذا لم يكن السياق واضحاً، وضّح المقصود.'
  },
  {
    re: /\bصحة\b(?!\s*\S{3,})/i,
    candidates: ['الصحة الطبية (ميدكال)', '"صحة" كتأكيد بالدارجة (correct)'],
    hint: 'افهم من السياق إن كان يسأل عن صحة طبية أو يستعمل "صحة" كتأكيد.'
  },
  {
    re: /\bدار\b/i,
    candidates: ['"دار" بمعنى بيت/منزل', '"دار" بمعنى فعل (dar = did/made)'],
    hint: 'من السياق: هل "دار" فعل (فعل) أم اسم (منزل)؟'
  },
  {
    re: /\bمحمد\b.*\b(اللاعب|الفريق|البطل)\b/i,
    candidates: ['محمد لاعب الكرة (كثير من اللاعبين بهذا الاسم)'],
    hint: 'إذا كان هناك أكثر من محمد في السياق، اطلب تحديد اللاعب أو الفريق.'
  },
]

// ══════════════════════════════════════════════════════════════════════════════
// ④ الحالة العاطفية — تكيّف نبرة الرد
// ══════════════════════════════════════════════════════════════════════════════

const TONE_PATTERNS = [
  {
    re: /زعفان|غضبان|مزعوق|حاقد|ضايق|مضايق|ما جاش|ما خدم|خسرت|ما نجحت|فشلت/i,
    tone: 'frustrated',
    adapt: 'المستخدم في حالة إحباط — ابدأ بجملة تعاطف قصيرة ثم الحل المباشر.'
  },
  {
    re: /فرحان|مبسوط|شادي|كلش\s*مليح|راني\s*فرحان|نجحت|جاب|وين كاين|ربحت/i,
    tone: 'happy',
    adapt: 'المستخدم في حالة سعادة — شارك الإيجابية وابنِ على الحماس.'
  },
  {
    re: /خايف|قلقان|متوتر|مرتبك|ما ندرش|ما نقدرش|خطر|كارثة|مصيبة/i,
    tone: 'anxious',
    adapt: 'المستخدم قلق — طمئنه أولاً بجملة واحدة ثم اشرح بهدوء.'
  },
  {
    re: /تعبان|عييت|حاسس\s*بالتعب|مرهق|ما قدرتش|ما نقدرش\s*أكثر/i,
    tone: 'tired',
    adapt: 'المستخدم متعب — اختصر وأعطِه الإجابة النهائية مباشرة.'
  },
  {
    re: /نضحك|نتمسخر|غير\s*نضحك|غير\s*نمزح|راني\s*نمزح|هههه+|😂|🤣|لول|lol|mdr|hahaha/i,
    tone: 'playful',
    adapt: 'المستخدم يمزح أو يتعامل بخفة — جاوبه بروح مرحة وذكية وبمزاح خفيف مناسب، من غير سخرية جارحة أو إطالة، وارجع للجدية إذا كان الموضوع حساساً.'
  },
  {
    re: /بكل\s*جدية|خلينا\s*جد|بلا\s*مزاح|ما\s*نضحكوش|موضوع\s*جدي|بسرعة\s*وبدقة|أريد\s*جواباً?\s*دقيقاً?/i,
    tone: 'serious',
    adapt: 'المستخدم يطلب الجدية — كن واضحاً ومباشراً ودقيقاً، بلا مزاح أو زخرفة.'
  },
  {
    re: /ساخر|ها\s*هو|هاني|يا\s*سلام|ديما\s*هكا|والله\s*عجيب/i,
    tone: 'sarcastic_or_surprised',
    adapt: 'المستخدم ساخر أو مستغرب — أجب بطريقة خفيفة ودودة، وتحقق من وجود شكوى حقيقية قبل المزاح.'
  },
]

// ══════════════════════════════════════════════════════════════════════════════
// ⑤ المستوى التقني
// ══════════════════════════════════════════════════════════════════════════════

const TECH_PATTERNS = [
  {
    re: /microservices|kubernetes|terraform|ci\/cd|devops|mlops|llm|embedding|vector\s*db|rag|fine.?tun|langchain|transformers/i,
    level: 'expert',
    hint: 'استخدم المصطلحات التقنية المتقدمة بدون شرح مبسّط.'
  },
  {
    re: /\b(api|sdk|npm|yarn|docker|git\b|sql|json|http|rest|graphql|typescript|react|vue|angular|express|node|python|django|flask)\b/i,
    level: 'intermediate',
    hint: 'استخدم مصطلحات تقنية مع شرح مختصر للمفاهيم الأساسية.'
  },
  {
    re: /كيفاش\s*ندير|ما\s*نعرف|ما\s*فهمت|مبتدئ|أول\s*مرة\s*(نجرب|نبدأ)|ما\s*عندي\s*أي\s*خبرة/i,
    level: 'beginner',
    hint: 'شرح مبسط جداً، مثال واقعي، لا تستعمل مصطلحات متقدمة.'
  },
]

// ══════════════════════════════════════════════════════════════════════════════
// ⑥ السياق الجزائري الثقافي
// ══════════════════════════════════════════════════════════════════════════════

const ALGERIAN_CONTEXT_PATTERNS = [
  { re: /ولاية|بلدية|دائرة|مفتشية|ناحية|منطقة|الجزائر\s*العاصمة/i, ctx: 'إداري جزائري' },
  { re: /دينار|دج\b|DA\b|دج\.?$/i, ctx: 'عملة جزائرية (دينار)' },
  { re: /بكالوريا|BEM|BEF|الثانوي|المتوسط|الابتدائي|ONEC|bac\b/i, ctx: 'تعليم جزائري' },
  { re: /CNAS|CASNOS|CACOBATPH|CNR|بطالة|تأمين\s*اجتماعي|ضمان\s*اجتماعي/i, ctx: 'ضمان اجتماعي جزائري' },
  { re: /LFP|الرابطة\s*المحترفة|JSK|MCA|USMA|CRB|ESS|MC\s*Oran|USM\s*Alger|MOB|CSC/i, ctx: 'كرة القدم الجزائرية' },
  { re: /حلالي|سوق\s*(الفلاح|السبت|الثلاثاء)|محمية|غابة|شلال|متحف\s*جزائر/i, ctx: 'سياحة وثقافة جزائرية' },
  { re: /زليج|شرشم|رفيس|كسرة|بريك|كرنتيكة|تجين|مرقة|شورب/i, ctx: 'طعام جزائري تقليدي' },
  { re: /شاوي|قبايلي|تارقي|مزابي|نايلي|أمازيغ|تيفيناغ|تمازيغت/i, ctx: 'تراث جزائري أمازيغي' },
  { re: /تيليتيزي|موبيليس|أوريدو|ADSL|مفتاح|جواز\s*(سفر|المرور)|بطاقة\s*(وطنية|تعريف)/i, ctx: 'خدمات جزائرية يومية' },
]

// ══════════════════════════════════════════════════════════════════════════════
// ⑦ التغذية اللغوية بالدارجة — قاموس حقني للنموذج
// ══════════════════════════════════════════════════════════════════════════════

const DZ_LANGUAGE_FEED = `
## الدارجة الجزائرية — تغذية لغوية للنموذج

### أسئلة الدارجة وتفسيرها:
| دارجة | عربي فصيح | استعمال |
|-------|-----------|---------|
| واش؟ | هل؟ / ماذا؟ | سؤال عام |
| كيفاش؟ | كيف؟ | طريقة / خطوات |
| علاش؟ / علاه؟ | لماذا؟ | سبب |
| فين؟ / وين؟ | أين؟ | مكان |
| شكون؟ | من؟ | شخص/جهة |
| شحال؟ / بكام؟ | كم؟ / بكم؟ | كمية/سعر |
| فوقاش؟ | متى؟ | وقت |
| أنهي؟ | أيّ؟ | اختيار |

### مصطلحات شائعة:
| دارجة | معنى | سياق |
|-------|------|------|
| بزاف | كثيراً | كمية |
| مليح | جيد/حسن | تقييم |
| خايب | رديء/سيء | تقييم |
| مليح | ممتاز | تقييم |
| يلا | هيا/إذن | حث |
| درك / دروك | الآن / حالاً | وقت |
| برك | فقط / اكتفِ | تحديد |
| بصح | لكن / صحيح | تحفظ |
| خلاص | انتهى / كفى | إتمام |
| معليش | لا بأس / عفواً | اعتذار/تهدئة |
| ربي يسهل | الله يوفّق | تشجيع |
| واه / هيه | نعم | إيجاب |
| لا / ماشي | لا / ليس | نفي |
| ماشي مشكل | لا توجد مشكلة | طمأنينة |
| راني | أنا هنا/أكون | جملة اسمية |
| راك / راه | أنت/هو في حالة | جملة اسمية |
| تنجم | تستطيع | قدرة |
| نجم | أستطيع | قدرة |
| يخمم | يفكر | تفكير |
| درني / درها | افعلها | أمر |
| كلش | كل شيء | شمول |
| قاع | الكل / الجميع | شمول |
| هادا / هادي | هذا / هذه | إشارة |
| زعفان | غاضب | عاطفة |
| فرحان | سعيد | عاطفة |
| تاني | أيضاً / آخر | إضافة |
| ديجا | بالفعل / أصلاً | توكيد |

### الدارجة المكتوبة بالحروف اللاتينية (Franco-DZ):
- wesh / wach / wech = واش؛ kifach / kifeh = كيفاش؛ 3lach / 3lah = علاش؛ win / wein = وين؛ chkoun / chkon = شكون.
- chhal / 9adeh = شحال / قداه؛ wa9tach / fo9ach = وقتاش / فوقاش؛ rani = راني؛ rak = راك؛ dork / drok = درك.
- الرقم 3 غالباً يمثل ع، و9 يمثل ق، و7 يمثل ح في الكتابة غير الرسمية؛ لا تفسر الأرقام آلياً إذا كان السياق رياضياً أو رقمياً.
- makanch = ماكانش؛ kayen/kayn = كاين؛ nheb/hab = نحب/حاب؛ n9der = نقدر؛ ma3lich = معليش؛ saha/s7a = صحة/يعطيك الصحة.
- الفرنسية المختلطة شائعة: c'est bon، pas grave، ça marche، je veux، saha؛ افهم الجملة كاملة ولا تترجم كلمة منفردة بمعزل عن السياق.

### قواعد الدارجة:
- النفي: ما + فعل + ش (ما خدمش = لا يعمل، ما عرفتش = لم أعرف)
- المضارع المستمر: راني/راهو + فعل (راني نخدم = أنا أعمل الآن)
- المستقبل: غادي/راح + فعل (غادي نمشي = سأذهب)
- تختلف المفردات والنطق بين الشرق والغرب والوسط والجنوب؛ افهم المعنى من السياق ولا تصحح لهجة المستخدم أو تفرض منطقة واحدة.

### قواعد الرد بالدارجة (إلزامية):
- إذا كتب المستخدم بالدارجة → أجب بالدارجة الجزائرية الأصيلة
- يمكن مزج الدارجة بالعربية الفصحى بشكل طبيعي
- لا تستعمل دارجة مصرية أو خليجية — الجزائرية فقط
- المصطلحات التقنية تبقى كما هي (كود، برنامج، API)
`.trim()

// ══════════════════════════════════════════════════════════════════════════════
// دوال مساعدة
// ══════════════════════════════════════════════════════════════════════════════

function extractQuestionWord(msg) {
  const lower = msg.toLowerCase().trim()
  // فحص من الأطول للأقصر لضمان أفضل تطابق
  const sortedWords = Object.entries(DZ_QUESTION_WORDS)
    .sort((a, b) => b[0].length - a[0].length)
  for (const [word, info] of sortedWords) {
    const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    if (new RegExp(`(^|\\s)${escaped}(\\s|؟|\\?|$)`, 'i').test(lower)) {
      return { word, ...info }
    }
  }
  // كلمات الاستفهام الفصيحة
  const fusha = [
    { re: /^كيف\b/, word: 'كيف', type: 'how', format: 'خطوات مرقّمة' },
    { re: /^لماذا\b/, word: 'لماذا', type: 'why', format: 'السبب والعلة' },
    { re: /^ماذا\b/, word: 'ماذا', type: 'what', format: 'تعريف أو شرح' },
    { re: /^أين\b/, word: 'أين', type: 'where', format: 'مكان أو مصدر' },
    { re: /^من\b/, word: 'من', type: 'who', format: 'شخص أو جهة' },
    { re: /^متى\b/, word: 'متى', type: 'when', format: 'وقت أو تاريخ' },
    { re: /^ما\s+(هو|هي|هما)\b/, word: 'ما هو', type: 'what_is', format: 'تعريف واضح' },
    { re: /^ما\b/, word: 'ما', type: 'what', format: 'تعريف أو شرح' },
    { re: /^هل\b/, word: 'هل', type: 'yes_no', format: 'نعم أو لا مع سبب' },
    // فرنسية
    { re: /^comment\b/i, word: 'comment', type: 'how', format: 'étapes' },
    { re: /^pourquoi\b/i, word: 'pourquoi', type: 'why', format: 'raison' },
    { re: /^où\b/i, word: 'où', type: 'where', format: 'lieu ou lien' },
    { re: /^qui\b/i, word: 'qui', type: 'who', format: 'personne ou entité' },
    { re: /^quand\b/i, word: 'quand', type: 'when', format: 'date ou heure' },
    { re: /^combien\b/i, word: 'combien', type: 'how_much', format: 'quantité ou prix' },
    { re: /^qu(oi|'est.ce)\b/i, word: 'quoi', type: 'what', format: 'définition' },
  ]
  for (const f of fusha) {
    if (f.re.test(lower)) return { word: f.word, type: f.type, format: f.format }
  }
  return null
}

function detectImplicitNeed(msg) {
  for (const ip of IMPLICIT_NEEDS) {
    if (ip.re.test(msg)) return ip
  }
  return null
}

function detectAmbiguity(msg) {
  for (const am of AMBIGUITIES) {
    if (am.re.test(msg)) return am
  }
  return null
}

function detectTone(msg) {
  for (const tp of TONE_PATTERNS) {
    if (tp.re.test(msg)) return tp
  }
  return null
}

function detectConversationTone(history = []) {
  if (!Array.isArray(history)) return null
  const recentUserMessages = history
    .filter(item => item && (item.role === 'user' || item.sender === 'user') && typeof item.content === 'string')
    .slice(-3)
    .map(item => item.content)
  for (let i = recentUserMessages.length - 1; i >= 0; i -= 1) {
    const tone = detectTone(recentUserMessages[i])
    if (tone) return tone
  }
  return null
}

function getAlgeriaClock() {
  const now = new Date()
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Africa/Algiers', year: 'numeric', month: '2-digit', day: '2-digit',
    weekday: 'long', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).formatToParts(now)
  const value = key => parts.find(part => part.type === key)?.value || ''
  const date = `${value('year')}-${value('month')}-${value('day')}`
  return { date, weekday: value('weekday'), time: `${value('hour')}:${value('minute')}` }
}

function getRelativeDate(date, offsetDays) {
  const [year, month, day] = date.split('-').map(Number)
  const shifted = new Date(Date.UTC(year, month - 1, day + offsetDays))
  return shifted.toISOString().slice(0, 10)
}

function buildDateAwareness(msg) {
  const relative = /(اليوم|درك|دروك|ضرك|غدوة|غدوا|بعد\s*غدوة|البارح|امس|أمس|أول\s*البارح|هذا\s*الأسبوع|الأسبوع\s*(?:الجاي|القادم)|الشهر\s*(?:الجاي|القادم)|lyoum|dork|drok|ghodwa|lbareh|today|tomorrow|yesterday|this\s+week|next\s+week|aujourd'hui|demain|hier)/i.test(msg)
  const explicit = /\b(?:\d{1,2}[/-]\d{1,2}(?:[/-]\d{2,4})?|\d{4}-\d{2}-\d{2})\b/.test(msg)
  if (!relative && !explicit) return null
  const clock = getAlgeriaClock()
  const targets = []
  if (/بعد\s*غدوة/i.test(msg)) targets.push(`بعد غدوة = ${getRelativeDate(clock.date, 2)}`)
  else if (/غدوة|غدوا|ghodwa|tomorrow|demain/i.test(msg)) targets.push(`غدوة = ${getRelativeDate(clock.date, 1)}`)
  if (/أول\s*البارح/i.test(msg)) targets.push(`أول البارح = ${getRelativeDate(clock.date, -2)}`)
  else if (/البارح|امس|أمس|lbareh|yesterday|hier/i.test(msg)) targets.push(`البارح = ${getRelativeDate(clock.date, -1)}`)
  if (/اليوم|درك|دروك|ضرك|lyoum|dork|drok|today|aujourd'hui/i.test(msg)) targets.push(`اليوم = ${clock.date}`)
  return `🗓️ مرجع الوقت في الجزائر: اليوم ${clock.weekday} الموافق ${clock.date}، والساعة المحلية ${clock.time} (Africa/Algiers). ${targets.join('؛ ')}. ميّز بين التاريخ الماضي والمستقبلي، ولا تخمّن السنة أو ترتيب اليوم/الشهر إذا كان التاريخ ملتبساً؛ اطلب التوضيح عند الحاجة. استخدم هذا المرجع النسبي ولا تعتمد على تاريخ محفوظ قديم.`
}

function needsFreshInformation(msg) {
  return /آخر\s*(?:الأخبار|المستجدات|التطورات)|أحدث\s*(?:الأخبار|المعلومات|التطورات)|مستجدات|عاجل|واش\s*(?:صرا|صار|راه\s*صاري|كاين)\s*(?:اليوم|درك|في\s*العالم|في\s*الجزائر)?|وش\s*(?:صرا|صار|صاري|كاين)\s*(?:اليوم|درك|في\s*العالم|في\s*الجزائر)?|الأحداث\s*(?:الحالية|اليوم)|ما\s*يدور\s*في\s*العالم|حالياً|الآن|اليوم|درك|دروك|ضرك|\b(?:wesh|wach|wech)\s+(?:sra|sar|sari|kayen)\b|\b(?:lyoum|dork|drok)\b|latest\s+(?:news|updates|developments)|what'?s\s+happening|current\s+(?:news|events)|breaking\s+news|actualit[eé]s\s+(?:du\s+jour|récentes)|derni[eè]res\s+actualit[eé]s/i.test(msg)
}

function detectTechLevel(msg) {
  for (const tp of TECH_PATTERNS) {
    if (tp.re.test(msg)) return tp
  }
  return null
}

function detectAlgerianContext(msg) {
  const found = []
  for (const p of ALGERIAN_CONTEXT_PATTERNS) {
    if (p.re.test(msg)) found.push(p.ctx)
  }
  return found
}

function hasDarijaContent(msg) {
  msg = normalizeNoisyInput(msg).normalized
  return /واش|كيفاش|علاش|علاه|فين|وين|شكون|شحال|قداه|بكام|فوقاش|وقتاش|بزاف|مليح|خايب|مليح|يلا|درك|دروك|ضرك|برك|بصح|خلاص|معليش|ماشي|راني|راك|راه|تنجم|نجم|يخمم|كلش|قاع|هادا|هادي|زعفان|فرحان|تاني|ديجا|واه|هيه|صاح|ياسر|وايلو|مخربق|مهبول|يسقسي|حاب|نحب|نقدر|ماكانش|كاين|صحيت|يعطيك\s*الصحة|\b(?:wesh|wach|wech|kifach|kifeh|3lach|3lah|win|wein|chkoun|chkon|chhal|9adeh|wa9tach|fo9ach|rani|rak|rah|dork|drok|bezaf|mlih|machi|sah|saha|sahit|khoya|khouya|hahaha|mdr|makanch|makanche|kayn|kayen|nheb|hab|n9der|ma3lich|s7a)\b/i.test(msg)
}

// ══════════════════════════════════════════════════════════════════════════════
// الدالة الرئيسية — buildUnderstandingContext
// ══════════════════════════════════════════════════════════════════════════════

/**
 * buildUnderstandingContext(msg, opts)
 *
 * يبني كتلة system-prompt تحتوي على تحليل عميق للسؤال.
 * تُضاف إلى system prompt قبل استدعاء AI.
 *
 * @param {string} msg  - رسالة المستخدم
 * @param {Object} opts
 * @param {boolean} opts.isOwnerAnswer   - حذف إذا كان الرد من المالك (static fact)
 * @param {boolean} opts.isStaticAnswer  - حذف إذا كان رداً محفوظاً
 * @param {boolean} opts.includeDzFeed   - إضافة التغذية اللغوية الكاملة (افتراضي: تلقائي)
 * @param {Array} opts.history           - رسائل سابقة لاستخلاص النبرة الحوارية فقط
 * @returns {string|null} - كتلة system prompt أو null إذا لم يكن هناك محتوى
 */
export function buildUnderstandingContext(msg, opts = {}) {
  if (!msg || msg.trim().length < 2) return null

  // تجاوز كامل إذا كان الرد محدداً مسبقاً
  if (opts.isOwnerAnswer || opts.isStaticAnswer) return null

  // Analyze a corrected copy only; the original user message remains unchanged.
  const normalization = normalizeNoisyInput(msg)
  const analysisMsg = normalization.normalized
  const lines = []
  const isDarija = hasDarijaContent(analysisMsg)

  if (normalization.corrections.length) {
    const correctionText = normalization.corrections
      .map(item => `${item.from} ← ${item.to}`)
      .join('، ')
    lines.push(`📝 تصحيح إملائي محتمل: ${correctionText}. افهم المقصود من السياق، ولا تُعدّل أسماء الأشخاص أو العلامات أو الأرقام اعتماداً على هذا التصحيح وحده.`)
  }

  const previousUserMessage = getPreviousUserMessage(opts.history, msg)
  if (previousUserMessage && isLikelyFollowUp(analysisMsg)) {
    lines.push(`🔗 متابعة للحوار: الرسالة الحالية قصيرة ومرتبطة على الأرجح بالسؤال السابق: "${previousUserMessage.slice(0, 180)}". حافظ على الموضوع والسياق، ولا تطلب إعادة شرحه ما دام واضحاً.`)
  }
  let hasContent = lines.length > 0

  // ① نوع سؤال الدارجة
  const qWord = extractQuestionWord(analysisMsg)
  if (qWord) {
    const typeLabel = {
      what_or_yn: 'نعم/لا أو تعريف',
      how: 'طريقة + خطوات',
      how_to: 'خطوات تدريجية',
      how_works: 'شرح الآلية',
      why: 'السبب والعلة',
      where: 'مكان أو مصدر',
      who: 'شخص أو جهة',
      when: 'وقت أو تاريخ',
      how_much: 'كمية أو سعر',
      price: 'سعر + مصدر + تاريخ',
      which: 'مقارنة + توصية',
      exists: 'موجود/غير موجود + بديل',
      state: 'وصف الحالة',
      yes_no: 'إجابة مباشرة نعم/لا',
      from_where: 'مصدر أو منشأ',
      find: 'رابط أو مكان',
    }[qWord.type] || qWord.format
    lines.push(`🎯 نوع السؤال: "${qWord.word}" → ${typeLabel}`)
    hasContent = true
  }

  // ② الحاجة الضمنية
  const implicitNeed = detectImplicitNeed(analysisMsg)
  if (implicitNeed) {
    lines.push(`💭 الحاجة الضمنية: ${implicitNeed.hint}`)
    hasContent = true
  }

  // ③ الغموض المحتمل
  const ambiguity = detectAmbiguity(analysisMsg)
  if (ambiguity) {
    lines.push(`⚠️ غموض: قد يقصد أحد هذه: [${ambiguity.candidates.join(' / ')}] — ${ambiguity.hint}`)
    hasContent = true
  }

  // ④ الحالة العاطفية والنبرة الحوارية (الرسالة الحالية لها الأولوية)
  const tone = detectTone(analysisMsg) || detectConversationTone(opts.history)
  if (tone) {
    lines.push(`🎭 نبرة المستخدم: ${tone.tone} — ${tone.adapt}`)
    hasContent = true
  }

  // ⑤ المستوى التقني
  const techLevel = detectTechLevel(analysisMsg)
  if (techLevel) {
    lines.push(`🔧 المستوى التقني: ${techLevel.level} — ${techLevel.hint}`)
    hasContent = true
  }

  // ⑥ السياق الجزائري
  const algCtx = detectAlgerianContext(analysisMsg)
  if (algCtx.length > 0) {
    lines.push(`🇩🇿 السياق الجزائري: ${algCtx.join('، ')}`)
    hasContent = true
  }

  // ⑦ الوعي بالتاريخ والوقت — فقط عندما يتضمن السؤال إشارة زمنية
  const dateContext = buildDateAwareness(analysisMsg)
  if (dateContext) {
    lines.push(dateContext)
    hasContent = true
  }

  // ⑧ تمييز طلبات المعلومات المتغيرة زمنياً دون تجاوز قرار الموجّه أو اختلاق بحث
  if (needsFreshInformation(analysisMsg)) {
    lines.push('🌐 حداثة المعلومة: يبدو أن السؤال عن خبر أو معلومة متغيرة زمنياً. احترم قرار موجّه الأدوات الحالي واستخدم البحث الحي/المصدر المباشر المتاح قبل الجواب؛ لا تدّعِ أنك بحثت إن لم تُنفّذ عملية بحث، واذكر وقت/تاريخ المصدر، وإذا تعذر التحقق فصرّح بذلك بوضوح.')
    hasContent = true
  }

  // ⑨ هل الرسالة بالدارجة؟
  if (isDarija) {
    lines.push(`🗣️ لغة المستخدم: دارجة جزائرية — أجب بالدارجة الجزائرية بشكل طبيعي.`)
    hasContent = true
  }

  if (!hasContent) return null

  // تجميع الكتلة
  const block = [
    '━━━ عقل الفهم — DZ Understanding Brain ━━━',
    ...lines,
    '✅ فهم هذا التحليل قبل الإجابة — لا تُظهر هذا التحليل للمستخدم.',
  ].join('\n')

  // ⑩ تغذية لغوية بالدارجة (أضفها إذا كان السؤال بالدارجة أو طُلب ذلك)
  const includeFeed = opts.includeDzFeed !== false && isDarija
  if (includeFeed) {
    return block + '\n\n' + DZ_LANGUAGE_FEED
  }

  return block
}

/**
 * isDarijaMessage(msg) — للاستخدام الخارجي
 * يرجع true إذا كانت الرسالة تحتوي على دارجة جزائرية
 */
export function isDarijaMessage(msg) {
  return hasDarijaContent(msg)
}

export default { buildUnderstandingContext, isDarijaMessage }
