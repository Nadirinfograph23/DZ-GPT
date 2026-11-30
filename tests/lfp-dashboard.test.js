import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { filterLfpDashboardMatches, normalizeLfpDashboardPayload } from '../src/lib/lfp-dashboard.js'

const normalized = normalizeLfpDashboardPayload({
  source: 'lfp.dz/ar/calendar',
  fetchedAt: '2026-11-28T10:00:00.000Z',
  matches: [
    { round: 'الجولة 12', home: 'وفاق سطيف', away: 'شباب بلوزداد', homeScore: '-', awayScore: '-', played: false, date: '2026-11-29', time: '17:00', link: 'https://lfp.dz/ar/match/1' },
    { home: 'مولودية الجزائر', away: 'اتحاد العاصمة', homeScore: 2, awayScore: 1, played: true },
    { home: '', away: 'فريق غير معروف' },
    null,
  ],
  articles: [{ title: 'خبر الرابطة', link: 'https://lfp.dz/ar/article/1', date: '2026-11-28' }, { title: '' }, null],
})
assert.equal(normalized.matches.length, 2)
assert.equal(normalized.matches[0].home, 'وفاق سطيف')
assert.equal(normalized.matches[0].played, false)
assert.equal(normalized.matches[0].homeScore, '-')
assert.equal(normalized.matches[1].played, true)
assert.equal(normalized.matches[1].homeScore, 2)
assert.equal(normalized.articles.length, 1)
assert.equal(normalized.source, 'lfp.dz/ar/calendar')
const empty = normalizeLfpDashboardPayload({ matches: null, articles: null })
assert.deepEqual(empty.matches, [])
assert.deepEqual(empty.articles, [])
assert.equal(empty.source, 'LFP')
console.log('LFP dashboard payload tests passed (10 assertions)')

const filterInput = [
  { home: 'مولودية الجزائر', away: 'وفاق سطيف', played: false },
  { home: 'شباب بلوزداد', away: 'شبيبة القبائل', played: true },
  { home: 'اتحاد العاصمة', away: 'شبيبة الساورة', played: false },
]
assert.deepEqual(filterLfpDashboardMatches(filterInput, 'upcoming').map(match => match.home), ['مولودية الجزائر', 'اتحاد العاصمة'])
assert.deepEqual(filterLfpDashboardMatches(filterInput, 'results').map(match => match.home), ['شباب بلوزداد'])
assert.deepEqual(filterLfpDashboardMatches(null, 'upcoming'), [])
const emptyScore = normalizeLfpDashboardPayload({ matches: [{ home: 'فريق أ', away: 'فريق ب', homeScore: '', awayScore: '' }] })
assert.equal(emptyScore.matches[0].played, false)
const partialScore = normalizeLfpDashboardPayload({ matches: [{ home: 'فريق أ', away: 'فريق ب', homeScore: 1, awayScore: null }] })
assert.equal(partialScore.matches[0].played, false)
const completedDespiteProviderFlag = normalizeLfpDashboardPayload({ matches: [{ home: 'فريق أ', away: 'فريق ب', homeScore: '3', awayScore: '1', played: false }] })
assert.equal(completedDespiteProviderFlag.matches[0].played, true, 'numeric final scores must appear in results even if a provider sends played=false')
const placeholderDespiteProviderFlag = normalizeLfpDashboardPayload({ matches: [{ home: 'فريق أ', away: 'فريق ب', homeScore: '-', awayScore: '-', played: true }] })
assert.equal(placeholderDespiteProviderFlag.matches[0].played, false, 'placeholder scores must never appear as results')
const liveWithScore = normalizeLfpDashboardPayload({ matches: [{ home: 'فريق أ', away: 'فريق ب', homeScore: 1, awayScore: 0, live: true }] })
assert.equal(liveWithScore.matches[0].played, false, 'live scores must not be classified as final results')
console.log('LFP upcoming/results filter tests passed')

const serverSource = await readFile(new URL('../server.js', import.meta.url), 'utf8')
const lfpFetcherStart = serverSource.indexOf('async function fetchLFPData()')
const officialCalendarFetch = serverSource.indexOf("resilientFetch('https://lfp.dz/ar/calendar'", lfpFetcherStart)
const jdwelFallbackFetch = serverSource.indexOf('fetchAlgerianLeagueJdwel()', lfpFetcherStart)
assert.ok(lfpFetcherStart >= 0 && officialCalendarFetch > lfpFetcherStart, 'official LFP calendar must remain the primary match source')
assert.ok(jdwelFallbackFetch > officialCalendarFetch, 'third-party match provider must remain fallback-only')
assert.ok(serverSource.includes('played: homeScore != null && awayScore != null'), 'LFP match must be marked as a result only when both scores exist')
console.log('LFP official-source priority and final-score tests passed')


const datedMatches = [
  { home: 'فريق أ', away: 'فريق ب', played: false, date: '2026-12-05' },
  { home: 'فريق ج', away: 'فريق د', played: false, date: '2026-12-02' },
  { home: 'فريق هـ', away: 'فريق و', played: true, date: '2026-11-28' },
  { home: 'فريق ز', away: 'فريق ح', played: true, date: '2026-11-25' },
]
assert.deepEqual(filterLfpDashboardMatches(datedMatches, 'upcoming').map(match => match.home), ['فريق ج', 'فريق أ'])
assert.deepEqual(filterLfpDashboardMatches(datedMatches, 'results').map(match => match.home), ['فريق هـ', 'فريق ز'])
const liveMatch = normalizeLfpDashboardPayload({ matches: [{ home: 'فريق أ', away: 'فريق ب', statusType: 'inprogress', homeScore: 1, awayScore: 0, source: 'SofaScore' }] })
assert.equal(liveMatch.matches[0].live, true)
assert.equal(liveMatch.matches[0].played, false)
assert.equal(liveMatch.matches[0].source, 'SofaScore')

const leagueStart = serverSource.indexOf('async function fetchAlgerianLeague(opts = {})')
const leagueEnd = serverSource.indexOf("app.get('/api/dz-agent/lfp'", leagueStart)
const leagueAggregator = serverSource.slice(leagueStart, leagueEnd)
assert.ok(leagueAggregator.includes('fetchLFPData()'), 'LFP must remain the primary match source')
assert.ok(leagueAggregator.includes('fetchAlgerianLeagueJdwel()'), 'JDWEL must be used as an independent match source')
assert.ok(leagueAggregator.includes('fetchAlgerianLeagueSofaScore()'), 'SofaScore must be used as an independent match source')
const sofaFetcherStart = serverSource.indexOf('async function fetchAlgerianLeagueSofaScore()')
const sofaFetcherEnd = serverSource.indexOf('async function fetchAlgerianLeagueFlashscore()', sofaFetcherStart)
const sofaFetcher = serverSource.slice(sofaFetcherStart, sofaFetcherEnd)
assert.ok(sofaFetcher.includes('offset = -14'), 'SofaScore must query historical dates so completed results are available')
assert.ok(sofaFetcher.includes('offset <= 7'), 'SofaScore must also include upcoming dates')
assert.ok(sofaFetcher.includes('fetchSofaScoreFootball(date)'), 'each date must be queried independently')
assert.ok(serverSource.includes("today === new Date().toISOString().split('T')[0]"), 'historical SofaScore requests must not fall back to today live events')
assert.ok(sofaFetcher.includes("m.statusType === 'finished'"), 'only finished events may be classified as results')
assert.ok(leagueAggregator.includes('fetchAlgerianLeagueAPIFootball()'), 'API-Football must be used when its key is configured')
assert.ok(leagueAggregator.includes('sourcesUsed'), 'match response must report actual sources used')

const sportsStart = serverSource.indexOf("app.get('/api/dz-agent/sports-news'")
const sportsEnd = serverSource.indexOf('// ╔══════════════════════════════════════════════════════════════════╗', sportsStart)
const sportsRoute = serverSource.slice(sportsStart, sportsEnd)
assert.ok(sportsRoute.includes('fetchLFPData()'), 'sports headlines must include official LFP news')
assert.ok(sportsRoute.includes('Promise.allSettled'), 'sports news sources must fail independently')
assert.ok(serverSource.includes('https://www.tsa-algerie.com/category/sport/feed/'), 'TSA sports RSS must be configured')
assert.ok(serverSource.includes('https://observalgerie.com/sports/feed/'), 'ObservAlgérie sports RSS must be configured')

const componentSource = await readFile(new URL('../src/components/DZDashboard.tsx', import.meta.url), 'utf8')
assert.ok(componentSource.includes("setSelectedLeagueView('standings')"), 'standings button must open standings inside the league card')
assert.ok(!componentSource.includes("onClick={() => onSend('ما هو ترتيب الدوري الجزائري المحترف؟')}"), 'standings must not be sent as a chat prompt')
assert.ok(componentSource.includes("selectedLeagueView === 'matches'"), 'matches must have a dedicated view')
assert.ok(componentSource.includes("selectedLeagueView === 'news'"), 'sports news must have a dedicated view')
console.log('Unified league hub and multi-source regression tests passed')

const whitespaceScore = normalizeLfpDashboardPayload({ matches: [{ home: 'فريق أ', away: 'فريق ب', homeScore: ' ', awayScore: '  ' }] })
assert.equal(whitespaceScore.matches[0].played, false)
