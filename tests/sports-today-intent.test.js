import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { classifySportsQuery } from '../lib/sports-agent.js'

const cases = [
  'مباريات اليوم',
  'ما هي مباريات اليوم في دوري أبطال أوروبا؟',
  'مباراة اليوم',
  'مباريات الليلة',
  "today's football matches",
  'football fixtures today',
  "les matchs d’aujourd’hui",
]

for (const query of cases) {
  const result = classifySportsQuery(query)
  assert.equal(result.type, 'TODAY_MATCHES', `Expected TODAY_MATCHES for: ${query}`)
}

assert.equal(classifySportsQuery('مباريات الدوري القادمة').type, 'FIXTURE_SCHEDULE')
assert.equal(classifySportsQuery('أخبار كرة القدم اليوم').type, 'SPORTS_NEWS')
assert.equal(classifySportsQuery('ريال مدريد ضد برشلونة اليوم').type, 'MATCH_SEARCH')

const serverSource = readFileSync(new URL('../server.js', import.meta.url), 'utf8')
assert.ok(serverSource.includes('مباريات?\\\\s*(?:اليوم|الليلة)'), 'Arabic today matches must reach the retrieval-first sports route')
assert.ok(serverSource.includes('matches: _rfRes.matches'), 'Structured match data must reach the match-card UI')

console.log('✅ sports-today-intent: all tests passed')
