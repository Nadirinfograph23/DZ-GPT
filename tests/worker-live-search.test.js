import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { detectLiveResearchNeed, isCurrentOfficeholderQuery } from '../lib/worker-live-search.js'

const currentQuestions = [
  'الرئيس الحالي للولايات المتحدة الأمريكية',
  'من هو الرئيس الحالي للولايات المتحدة؟',
  'من يشغل منصب رئيس الوزراء في بريطانيا حالياً؟',
  'من يشغل منصب رئيس الوزراء في بريطانيا؟',
  'شكون هو رئيس الحكومة الحالي؟',
  'Who is the current president of the United States?',
  'Who is president of the United States?',
  'Qui est le président actuel de la France ?',
]
for (const question of currentQuestions) {
  assert.equal(isCurrentOfficeholderQuery(question), true, question)
  const decision = detectLiveResearchNeed(question)
  assert.equal(decision.search, true, question)
  assert.equal(decision.reason, 'current_officeholder', question)
}

const historicalQuestions = [
  'من هو الرئيس الأمريكي السابق؟',
  'من كان رئيس الولايات المتحدة سنة 1990؟',
  'Who was the former president of the United States?',
]
for (const question of historicalQuestions) {
  assert.equal(isCurrentOfficeholderQuery(question), false, question)
}

for (const stableQuestion of [
  'ما هو دور رئيس الجمهورية؟',
  'ما معنى كلمة رئيس؟',
  'اشرح لي النظام الرئاسي',
  'من هو الأمير عبد القادر؟',
]) {
  assert.equal(isCurrentOfficeholderQuery(stableQuestion), false, stableQuestion)
}

const worker = readFileSync(new URL('../workers/entry.js', import.meta.url), 'utf8')
const staticIndex = worker.indexOf('const staticAnswer = lookupStaticFact(lastUser)')
const liveIndex = worker.indexOf("const { liveResearch, isCurrentOfficeholderQuery }")
assert.ok(staticIndex >= 0 && liveIndex > staticIndex, 'programmed static facts must remain ahead of current-officeholder live research')
assert.match(worker, /current-officeholder-unverified/, 'failed live verification must not fall through to stale model knowledge')

console.log('✓ Current officeholder questions require live verification; static answers remain first')
