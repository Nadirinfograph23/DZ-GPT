import assert from 'node:assert/strict'
import { detectFootballQueryType, isFootballQuery, filterMatchesForRequestedLeague } from '../lib/football-context-builder.js'
import { buildCurrentDateInstruction } from '../lib/dz-unified-pipeline.js'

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

const laligaQuery = 'مباريات اليوم في الدوري الإسباني'
const laliga = detectFootballQueryType(laligaQuery)
assert.equal(laliga.isTodayMatches, true)
assert.equal(laliga.isLaLiga, true)
assert.equal(isFootballQuery(laligaQuery), true)

const fixtures = [
  { homeTeam: 'Real Sociedad', awayTeam: 'Real Madrid', league: 'LaLiga', leagueId: 87 },
  { homeTeam: 'Barcelona', awayTeam: 'Atletico Madrid', league: 'LaLiga', leagueId: 87 },
  { homeTeam: 'Liverpool', awayTeam: 'Everton', league: 'Premier League', leagueId: 39 },
  { homeTeam: 'Almeria', awayTeam: 'Granada', league: 'Copa del Rey', leagueId: 143 },
]
const filteredLaLiga = filterMatchesForRequestedLeague(fixtures, laliga)
assert.deepEqual(filteredLaLiga.map(m => m.homeTeam), ['Real Sociedad', 'Barcelona'])
assert.deepEqual(filterMatchesForRequestedLeague(fixtures, { isLaLiga: true }).length, 2)
console.log('✅ league-specific match filtering tests passed')

const currentDateRule = buildCurrentDateInstruction(new Date('2026-12-02T12:00:00Z'))
assert.match(currentDateRule, /2026-12-02/)
assert.match(currentDateRule, /لا تستخدم معلومات التدريب/)
assert.match(currentDateRule, /Africa\\/Algiers/)
console.log('✅ current-date grounding rule tests passed')
