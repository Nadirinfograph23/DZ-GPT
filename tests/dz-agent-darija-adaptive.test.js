import assert from 'node:assert/strict'
import { buildUnderstandingContext, isDarijaMessage } from '../lib/dz-understanding.js'
import { classifyIntent } from '../lib/dz-intent-router.js'
import { normalizeNoisyInput } from '../lib/dz-input-normalizer.js'

const darija = buildUnderstandingContext('Wesh kifach n3raf wach kayen match ghodwa?')
assert.ok(darija, 'Franco-DZ should produce understanding context')
assert.match(darija, /الدارجة الجزائرية/)
assert.match(darija, /غدوة/)
assert.equal(isDarijaMessage('rani mlih, saha khoya'), true)
assert.equal(classifyIntent('Wesh sar f dzayer lyoum?').intent, 'NEWS', 'Franco-DZ current-events questions should use the existing live-news route')

const dialect = buildUnderstandingContext('واش راك؟ علاش ما خدمش؟')
assert.match(dialect, /نوع السؤال/)
assert.match(dialect, /الدارجة الجزائرية/)

const playful = buildUnderstandingContext('ههههه غير نضحك معاك 😂')
assert.match(playful, /playful/)
const serious = buildUnderstandingContext('بكل جدية، أعطني جواباً دقيقاً بلا مزاح')
assert.match(serious, /serious/)
const empathetic = buildUnderstandingContext('راني خايف ومقلق من هاد المشكل')
assert.match(empathetic, /anxious/)

const historyTone = buildUnderstandingContext('واش هي الخطوة الجاية؟', {
  history: [
    { role: 'user', content: 'هههه غير نضحك' },
    { role: 'assistant', content: 'تمام' },
  ],
})
assert.match(historyTone, /playful/)

const temporal = buildUnderstandingContext('واش كاين جديد في العالم اليوم؟')
assert.match(temporal, /مرجع الوقت في الجزائر/)
assert.match(temporal, /حداثة المعلومة/)
assert.match(temporal, /لا تدّعِ أنك بحثت/)
const dateOnly = buildUnderstandingContext('موعدي يوم 12/03/2027')
assert.match(dateOnly, /اطلب التوضيح عند الحاجة/)

const staticQuestion = buildUnderstandingContext('واش معنى كلمة برمجة؟', { isStaticAnswer: true })
assert.equal(staticQuestion, null, 'programmed/static answers must bypass enrichment')
const ownerQuestion = buildUnderstandingContext('كيفاش ندير هذا؟', { isOwnerAnswer: true })
assert.equal(ownerQuestion, null, 'owner answers must bypass enrichment')

const typoInput = normalizeNoisyInput('متى مبارة الجزائر؟')
assert.match(typoInput.normalized, /مباراة/, 'common Arabic typo should be normalized')
assert.equal(classifyIntent('متى مبارة الجزائر؟').intent, 'SPORTS_FIXTURES', 'typos must not block sports intent routing')
assert.equal(classifyIntent('اخباار عاجلة').intent, 'NEWS', 'typos must not block current-news intent routing')
assert.equal(normalizeNoisyInput('محرز').normalized, 'محرز', 'proper names must not be fuzzy-corrected')

const followUpHistory = [
  { role: 'user', content: 'آخر أخبار الجزائر اليوم' },
  { role: 'assistant', content: 'هذه أبرز الأخبار...' },
]
const followUp = classifyIntent('و تونس؟', followUpHistory)
assert.equal(followUp.intent, 'NEWS', 'short follow-ups should inherit a clear previous topic')
assert.match(followUp.debugLabel, /follow-up-context/)
const followUpContext = buildUnderstandingContext('و تونس؟', { history: followUpHistory })
assert.match(followUpContext, /متابعة للحوار/)

console.log('✓ DZ Agent Darija, adaptive tone, date awareness, and freshness tests passed')
