import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { buildResearchAudit } from '../lib/demolab-research-audit.js'

const multiSource = buildResearchAudit({
  plan: { subqueries: ['topic one', 'topic two'], steps: [{}, {}] },
  stepResults: [
    { kind: 'news', items: [{ title: 'A' }] },
    { kind: 'news', items: [{ title: 'B' }] },
  ],
  citations: [
    { title: 'Source A', url: 'https://www.reuters.com/world/example' },
    { title: 'Source B', url: 'https://apnews.com/article/example' },
  ],
})
assert.equal(multiSource.completedSteps, 2)
assert.equal(multiSource.citationCount, 2)
assert.equal(multiSource.distinctDomains, 2)
assert.equal(multiSource.crossSourceCoverage, true)
assert.equal(multiSource.evidenceLevel, 'multi-domain')
assert.deepEqual(multiSource.warnings, [])

const weakEvidence = buildResearchAudit({
  plan: { subqueries: ['one', 'two'], steps: [{}, {}] },
  stepResults: [{ kind: 'news', items: [{ title: 'A' }] }, { kind: 'news', error: 'timeout' }],
  citations: [{ title: 'Only source', url: 'https://www.example.com/story' }],
})
assert.equal(weakEvidence.failedSteps, 1)
assert.equal(weakEvidence.evidenceLevel, 'single-domain')
assert.ok(weakEvidence.warnings.includes('single_domain_evidence'))
assert.ok(weakEvidence.warnings.includes('some_research_steps_failed'))
assert.ok(weakEvidence.warnings.includes('limited_subquery_coverage'))

const noEvidence = buildResearchAudit({ plan: {}, stepResults: [], citations: [] })
assert.equal(noEvidence.evidenceLevel, 'none')
assert.ok(noEvidence.warnings.includes('no_cited_sources'))


const liveSearchSource = readFileSync(new URL('../lib/worker-live-search.js', import.meta.url), 'utf8')
const workerSource = readFileSync(new URL('../workers/entry.js', import.meta.url), 'utf8')
assert.match(liveSearchSource, /buildResearchAudit/)
assert.match(liveSearchSource, /researchAudit/)
assert.match(workerSource, /researchAudit: research\.researchAudit/)
assert.match(workerSource, /قارن بين المصادر المستقلة/)
assert.match(workerSource, /لا تغيّر أسلوب DZ Agent أو الإجابات الثابتة/)

console.log('demolab research audit tests passed')
