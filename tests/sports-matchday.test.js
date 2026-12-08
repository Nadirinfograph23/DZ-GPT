import assert from 'node:assert/strict'
import { detectFootballQueryType, isFootballQuery, filterMatchesForRequestedLeague } from '../lib/football-context-builder.js'
import { buildCurrentDateInstruction } from '../lib/dz-unified-pipeline.js'
import { parseOpenMatchdayCsv } from '../lib/sports-data-router.js'
import { readFile } from 'node:fs/promises'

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
assert.match(currentDateRule, /Africa\/Algiers/)
console.log('✅ current-date grounding rule tests passed')


const openMatchdayRows = parseOpenMatchdayCsv(
  'gw,date,time,home,away\n23,2026-12-02,19:00,Real Sociedad,Real Madrid\n' +
  '23,2026-12-02,21:30,"FC Barcelona","Atlético de Madrid"\n' +
  '23,2026-12-02,20:00,"Club, Athletic",Celta\n'
)
assert.equal(openMatchdayRows.length, 3)
assert.equal(openMatchdayRows[1].away, 'Atlético de Madrid')
assert.equal(openMatchdayRows[2].home, 'Club, Athletic')
assert.equal(openMatchdayRows[0].date, '2026-12-02')
console.log('✅ open-matchday CSV parser tests passed')

const workerSource = await readFile(new URL('../workers/entry.js', import.meta.url), 'utf8')
const workerFootballRoute = workerSource.indexOf('Football matchday: use the dedicated sports data pipeline')
const genericResearchRoute = workerSource.indexOf('LIVE RESEARCH BRAIN')
assert.ok(workerFootballRoute >= 0 && workerFootballRoute < genericResearchRoute,
  'Worker must route matchday queries through football data before generic live research')
console.log('✅ Cloudflare Worker matchday routing test passed')


// Club logos are optional source data: render them where supplied and retain a neutral fallback.
const dashboardSource = await readFile(new URL('../src/components/DZDashboard.tsx', import.meta.url), 'utf8')
const matchCardSource = await readFile(new URL('../src/components/WC2026MatchCard.tsx', import.meta.url), 'utf8')
const sportsRouterSource = await readFile(new URL('../lib/sports-data-router.js', import.meta.url), 'utf8')
assert.match(dashboardSource, /teamLogo\?: string/, 'standings rows must accept club logo URLs')
assert.match(dashboardSource, /TeamLogo name=\{row\.team\} src=\{row\.teamLogo\}/, 'standings table must render the club logo')
assert.match(dashboardSource, /TeamLogo name=\{match\.home\} src=\{match\.homeLogo\}/, 'Algerian league results must render home team logos')
assert.match(dashboardSource, /TeamLogo name=\{match\.homeTeam\} src=\{match\.homeLogo\}/, 'global league results must render home team logos')
assert.match(matchCardSource, /MiniFlag name=\{match\.homeTeam\} logo=\{match\.homeLogo\}/, 'football results card must render provider team logos')
assert.match(sportsRouterSource, /images\.fotmob\.com\/image_resources\/logo\/teamlogo/, 'FotMob team logo URLs must remain part of match data')
console.log('✅ club logos are wired to standings, Algerian/global match rows, and sports result cards')


// Matchday club badges stay compact in chat; league flags remain plain text in the league heading.
const footballContextSource = await readFile(new URL('../lib/football-context-builder.js', import.meta.url), 'utf8')
const appCssSource = await readFile(new URL('../src/App.css', import.meta.url), 'utf8')
assert.match(footballContextSource, /const homeBadge = m\.homeLogo \? `!\[\]\(\$\{m\.homeLogo\}\) ` : ''/,
  'home club logos must use empty alt text so failed images do not cover team names')
assert.match(footballContextSource, /const awayBadge = m\.awayLogo \? ` !\[\]\(\$\{m\.awayLogo\}\)` : ''/,
  'away club logos must use empty alt text so failed images do not cover team names')
for (const host of ['images.fotmob.com/image_resources/logo/teamlogo/', 'imagecache.365scores.com/image/upload/', 'img.sofascore.com/api/v1/team/', 'media.api-sports.io/football/teams/']) {
  assert.ok(appCssSource.includes(host), `matchday logo sizing must cover ${host}`)
}
const matchdayLogoStyles = appCssSource.slice(appCssSource.lastIndexOf('/* Compact football club badges'))
assert.match(matchdayLogoStyles, /width: 24px !important;/, 'football team logos must have a fixed compact width')
assert.match(matchdayLogoStyles, /height: 24px !important;/, 'football team logos must have a fixed compact height')
console.log('✅ matchday logo sizing and readable team-name layout tests passed')
