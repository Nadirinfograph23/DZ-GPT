import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { filterLfpDashboardMatches, normalizeLfpDashboardPayload } from '../src/lib/lfp-dashboard.js'

const normalized = normalizeLfpDashboardPayload({
  source: 'lfp.dz/ar/calendar',
  fetchedAt: '2026-11-28T10:00:00.000Z',
  matches: [
    { round: 'الجولة 12', home: 'وفاق سطيف', away: 'شباب بلوزداد', homeLogo: 'https://example.test/es-setif.png', awayLogo: 'https://example.test/crb.png', homeScore: '-', awayScore: '-', played: false, date: '2026-11-29', time: '17:00', link: 'https://lfp.dz/ar/match/1' },
    { home: 'مولودية الجزائر', away: 'اتحاد العاصمة', homeScore: 2, awayScore: 1, played: true },
    { home: '', away: 'فريق غير معروف' },
    null,
  ],
  articles: [{ title: 'خبر الرابطة', link: 'https://lfp.dz/ar/article/1', date: '2026-11-28' }, { title: '' }, null],
})
assert.equal(normalized.matches.length, 2)
assert.equal(normalized.matches[0].home, 'وفاق سطيف')
assert.equal(normalized.matches[0].homeLogo, 'https://example.test/es-setif.png')
assert.equal(normalized.matches[0].awayLogo, 'https://example.test/crb.png')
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
console.log('LFP upcoming/results filter tests passed')

const serverSource = await readFile(new URL('../server.js', import.meta.url), 'utf8')
const lfpFetcherStart = serverSource.indexOf('async function fetchLFPData()')
const officialCalendarFetch = serverSource.indexOf("resilientFetch('https://lfp.dz/ar/calendar'", lfpFetcherStart)
const jdwelFallbackFetch = serverSource.indexOf('fetchAlgerianLeagueJdwel()', lfpFetcherStart)
assert.ok(lfpFetcherStart >= 0 && officialCalendarFetch > lfpFetcherStart, 'official LFP calendar must remain the primary match source')
assert.ok(jdwelFallbackFetch > officialCalendarFetch, 'third-party match provider must remain fallback-only')
assert.ok(serverSource.includes('played: homeScore != null && awayScore != null'), 'LFP match must be marked as a result only when both scores exist')
console.log('LFP official-source priority and final-score tests passed')
