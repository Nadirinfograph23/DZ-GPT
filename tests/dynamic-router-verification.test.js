import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { buildDynamicIntentContext, auditResearchEvidence, buildEvidencePolicy } from '../lib/dynamic-answer-guard.js'

const classified = await buildDynamicIntentContext('مباريات اليوم في الدوري الإسباني')
assert.ok(classified.classification, 'dynamic query should be classified')
assert.ok(classified.prompt.length > 0, 'classified dynamic query should produce intent guidance')

const greeting = await buildDynamicIntentContext('سلام')
assert.equal(greeting.prompt, '', 'greetings should not receive a specialist intent block')
const unknown = await buildDynamicIntentContext('...')
assert.equal(unknown.prompt, '', 'unknown queries should not be forced into a guessed agent')

const multi = auditResearchEvidence({
  context: 'A sufficiently long research context containing grounded source extracts for the user question.',
  sources: [
    { url: 'https://www.example.org/a' },
    { url: 'https://news.example.net/b' },
    { url: 'https://www.example.org/a' },
    { url: 'javascript:alert(1)' },
  ],
})
assert.equal(multi.status, 'multi-source')
assert.equal(multi.sourceCount, 2)
assert.equal(multi.distinctDomainCount, 2)
assert.match(buildEvidencePolicy(multi), /تعدد النطاقات ليس وحده إثباتاً/)

const single = auditResearchEvidence({
  context: 'A sufficiently long research context containing one source extract and no corroboration.',
  sources: [{ url: 'https://example.org/story' }],
})
assert.equal(single.status, 'single-source')
assert.match(buildEvidencePolicy(single), /مصدر واحد فقط/)

const empty = auditResearchEvidence({ context: '', sources: [] })
assert.equal(empty.status, 'no-evidence')
assert.match(buildEvidencePolicy(empty), /لا تخمّن/)

// Regression guard: every deterministic route and static fact lookup must occur
// before the dynamic-only orchestration call in the production Worker.
const worker = await readFile(new URL('../workers/entry.js', import.meta.url), 'utf8')
const staticIndex = worker.indexOf('const staticAnswer = lookupStaticFact(lastUser)')
const dynamicIndex = worker.indexOf('buildDynamicIntentContext(lastUser')
assert.ok(staticIndex >= 0 && dynamicIndex > staticIndex, 'dynamic orchestration must be after static facts')
for (const marker of ['handleWorkerDoctorSearch(messages', 'isAndroidAppSearchIntent(lastUser)', 'handleMapQuery(lastUser']) {
  assert.ok(worker.indexOf(marker) < dynamicIndex, marker + ' must remain before dynamic orchestration')
}
console.log('Dynamic router and evidence guard tests passed; deterministic answer paths remain first.')
