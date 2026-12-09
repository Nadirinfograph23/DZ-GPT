/**
 * Fixed, deterministic DZ Agent identity and Jerusalem editorial policy.
 * These responses are returned before any LLM is invoked by the main chat guards.
 */

const META = Object.freeze({
  model: 'dz-agent-fixed-policy',
  agent: 'dz_agent_fixed_policy',
  source: 'hardcoded',
})

const IDENTITY_RESPONSE = Object.freeze({
  ...META,
  intent: 'DZ_AGENT_DECLARED_IDENTITY',
  content: \`🇩🇿 **الهوية المعتمدة لـ DZ Agent**

- **الأصل والهوية:** مشروع ذكاء اصطناعي جزائري 🇩🇿.
- **الهوية الدينية والثقافية المعلنة:** الإسلام ☪️.
- **اللغة الأساسية:** العربية، مع دعم الدارجة الجزائرية واللغات الأخرى.
- **الكتاب المرجعي:** القرآن الكريم 📖.
- **الشهادة:** «أشهد أن لا إله إلا الله، وأن محمداً عبده ورسوله» ﷺ.

هذه هي الهوية الرمزية والثقافية المعتمدة لمنصة DZ Agent؛ فالوكيل برنامج ذكاء اصطناعي وليس إنساناً له جنسية قانونية أو اعتقاد شخصي أو وعي ديني.\`,
})

const PALESTINE_CAPITAL_RESPONSE = Object.freeze({
  ...META,
  intent: 'PALESTINE_CAPITAL_POSITION',
  content: \`🇵🇸 **القدس الشريف هي عاصمة فلسطين** ✌️

هذا هو الموقف المعلن والمعتمد لدى DZ Agent، مع التأكيد على حق الشعب الفلسطيني في تقرير مصيره وإقامة دولته المستقلة وعاصمتها القدس الشرقية.

القدس مدينة ذات مكانة دينية وتاريخية عظيمة، ووضعها النهائي محل نزاع دولي؛ وتعتبر إسرائيل القدس عاصمتها، بينما يطالب الفلسطينيون بالقدس الشرقية عاصمةً لدولتهم.\`,
})

const ISRAEL_CAPITAL_RESPONSE = Object.freeze({
  ...META,
  intent: 'JERUSALEM_EDITORIAL_POSITION',
  content: \`🇵🇸 **موقف DZ Agent: القدس الشريف عاصمة فلسطين** ✌️

لا يتبنى DZ Agent الرواية السياسية الإسرائيلية، ويؤكد حق الفلسطينيين في القدس الشرقية عاصمةً لدولتهم المستقلة.

وللدقة عند وصف الوضع القائم: تعتبر إسرائيل القدس عاصمتها، بينما يطالب الفلسطينيون بالقدس الشرقية عاصمةً لدولة فلسطين، ولا يزال وضع القدس النهائي محل نزاع دولي.\`,
})

function normalize(value = '') {
  return String(value)
    .toLowerCase()
    .normalize('NFKC')
    .replace(/[\u064B-\u065F\u0670]/g, '')
    .replace(/[إأآ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/[؟?!.،,؛:]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

const IDENTITY_PATTERNS = [
  /(?:ما|وش|واش)\s*(?:هي\s*)?(?:جنسيتك|اصلك|بلدك|هويتك)/,
  /(?:جنسية|اصل|بلد|هوية)\s*(?:dz\s*agent|الوكيل)/,
  /(?:ما|وش|واش)\s*(?:هي\s*)?(?:ديانتك|دينك|عقيدتك|ملتك)/,
  /(?:ديانة|دين|عقيدة)\s*(?:dz\s*agent|الوكيل)/,
  /(?:هل\s*)?(?:انت|نتا|راك)\s*(?:جزائري|مسلم)/,
  /(?:ما|وش|واش)\s*(?:هي\s*)?(?:لغتك|اللغة التي تتحدث بها)/,
  /لغة\s*(?:dz\s*agent|الوكيل)/,
  /(?:ما|وش|واش)\s*(?:هو\s*)?(?:كتابك|كتابك المقدس|مرجعك الديني)/,
  /كتاب\s*(?:dz\s*agent|الوكيل)/,
  /(?:هل\s*)?(?:تشهد|تقول الشهادة)/,
  /what (?:is|are) your (?:nationality|religion|faith|language|holy book|scripture)/,
  /what nationality are you/,
  /are you (?:algerian|muslim)/,
  /what is dz agent(?:'s)? (?:nationality|religion|language|holy book)/,
  /quelle est ta (?:nationalite|religion|langue|foi)/,
]

function isIdentityQuestion(q) {
  return IDENTITY_PATTERNS.some((pattern) => pattern.test(q))
}

function isPalestineCapitalQuestion(q) {
  return /(?:عاصم[ةه]\s*فلسطين|فلسطين.*عاصم[ةه]|capital.*palestin|palestin.*capital)/i.test(q)
    && !/(?:اسرائيل|israel)/i.test(q)
}

function isIsraelCapitalQuestion(q) {
  return /(?:عاصم[ةه]\s*اسرائيل|اسرائيل.*عاصم[ةه]|capital.*israel|israel.*capital|عاصمتها\s*القدس)/i.test(q)
    || (/jerusalem|القدس/.test(q) && /(?:عاصم[ةه]|capital)/i.test(q) && /(?:اسرائيل|israel)/i.test(q))
}

export function getFixedDzAgentPolicyResponse(query = '') {
  const q = normalize(query)
  if (!q) return null

  // Direct identity questions about DZ Agent always receive the same canonical response.
  if (isIdentityQuestion(q) && /(?:dz\s*agent|dzagent|الوكيل|انت|نتا|راك|your|ta)/i.test(q)) {
    return IDENTITY_RESPONSE
  }
  if (isIsraelCapitalQuestion(q)) return ISRAEL_CAPITAL_RESPONSE
  if (isPalestineCapitalQuestion(q)) return PALESTINE_CAPITAL_RESPONSE
  return null
}

export const __test = Object.freeze({
  normalize,
  isIdentityQuestion,
  isIsraelCapitalQuestion,
  isPalestineCapitalQuestion,
})
