import assert from 'node:assert/strict'
import { detectFootballQueryType, isFootballQuery } from '../lib/football-context-builder.js'

const arabic = detectFootballQueryType('ما هي مباريات اليوم في كرة القدم؟')
assert.equal(arabic.isTodayMatches, true)
assert.equal(isFootballQuery('ما هي مباريات اليوم في كرة القدم؟'), true)

const darija = detectFootballQueryType('واش كاين ماتشات اليوم؟')
assert.equal(darija.isTodayMatches, true)
assert.equal(isFootballQuery('واش كاين ماتشات اليوم؟'), true)

const english = detectFootballQueryType("today's football matches")
assert.equal(english.isTodayMatches, true)

const french = detectFootballQueryType("les matchs d'aujourd'hui")
assert.equal(french.isTodayMatches, true)

const live = detectFootballQueryType('المباريات المباشرة الآن')
assert.equal(live.isLive, true)

console.log('✅ sports matchday intent tests passed')
