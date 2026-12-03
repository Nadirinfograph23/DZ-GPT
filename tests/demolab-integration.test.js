import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { planQuery } from '../lib/planner.js'
import { renderAnswer, buildResponseBundle } from '../lib/responder.js'

// Deep research: general, non-news questions should use independent research tracks.
const researchPlan = planQuery('اشرح كيف تؤثر القراءة اليومية على تركيز الطلاب وقدرتهم على التعلم')
assert.ok(researchPlan.steps.length > 0)
assert.ok(researchPlan.steps.every(step => step.kind === 'research'))

// Existing specialized routes must remain unchanged.
const newsPlan = planQuery('آخر أخبار الجزائر اليوم')
assert.ok(newsPlan.steps.some(step => step.kind === 'news'))
const builderPlan = planQuery('أنشئ موقعاً لمطعم جزائري')
assert.ok(builderPlan.steps.some(step => step.kind === 'builder'))

// Research output must keep source links and inline citations.
const payload = {
  ok: true,
  kind: 'research',
  cards: [
    { title: 'Research source A', url: 'https://example.org/report', source: 'Example', excerpt: 'Verified evidence.' },
    { title: 'Research source B', url: 'https://example.net/study', source: 'Example Research', excerpt: 'Independent evidence.' },
  ],
}
const markdown = renderAnswer(payload, { lang: 'en' })
assert.match(markdown, /Research findings|Research source A|Research source B/)
assert.match(markdown, /https:\/\/example\.org\/report/)
const bundle = buildResponseBundle(payload, { lang: 'en' })
assert.ok(bundle.citations.length >= 2)

// The frontend-design guidance is scoped to the dedicated Web Builder prompt.
const builderSource = readFileSync(new URL('../src/pages/DZWebBuilder.tsx', import.meta.url), 'utf8')
const reasonerSource = readFileSync(new URL('../lib/reasoner.js', import.meta.url), 'utf8')
assert.match(reasonerSource, /bypassCache: true, bypassMemory: true/)
assert.match(reasonerSource, /r\.wikiSources/)
assert.match(builderSource, /Gemini Frontend Design/)
assert.match(builderSource, /WCAG AA/)
assert.match(builderSource, /prefers-reduced-motion/)
assert.match(builderSource, /Mobile-first/)

console.log('DemoLab integration tests passed')
