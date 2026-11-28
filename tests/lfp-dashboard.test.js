import assert from 'node:assert/strict'
import { normalizeLfpDashboardPayload } from '../src/lib/lfp-dashboard.js'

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
assert.equal(normalized.matches[1].homeScore, '2')
assert.equal(normalized.articles.length, 1)
assert.equal(normalized.source, 'lfp.dz/ar/calendar')
const empty = normalizeLfpDashboardPayload({ matches: null, articles: null })
assert.deepEqual(empty.matches, [])
assert.deepEqual(empty.articles, [])
assert.equal(empty.source, 'LFP')
console.log('LFP dashboard payload tests passed (11 assertions)')


// The official LFP adapter may return fixtures under alternate field names.
// These records must not be silently dropped while sports news still renders.
const aliased = normalizeLfpDashboardPayload({
  provider: 'LFP',
  fixtures: [
    {
      homeTeam: 'وفاق سطيف',
      awayTeam: 'شباب بلوزداد',
      homeScore: null,
      awayScore: null,
      status: 'NS',
      matchday: 'الجولة 11',
      matchDate: '2026-11-30',
      startTime: '17:00',
      url: 'https://lfp.dz/fr/calendar',
    },
    {
      teams: { home: { name: 'مولودية الجزائر' }, away: { name: 'اتحاد العاصمة' } },
      goals: { home: 2, away: 1 },
      fixture: { date: '2026-11-27T18:00:00+00:00', status: { short: 'FT' } },
      league: { round: 'الجولة 10' },
    },
  ],
})
assert.equal(aliased.matches.length, 2)
assert.equal(aliased.matches[0].home, 'وفاق سطيف')
assert.equal(aliased.matches[0].away, 'شباب بلوزداد')
assert.equal(aliased.matches[0].played, false)
assert.equal(aliased.matches[0].date, '2026-11-30')
assert.equal(aliased.matches[1].home, 'مولودية الجزائر')
assert.equal(aliased.matches[1].away, 'اتحاد العاصمة')
assert.equal(aliased.matches[1].played, true)
assert.equal(aliased.matches[1].homeScore, '2')
assert.equal(aliased.matches[1].round, 'الجولة 10')

const nested = normalizeLfpDashboardPayload({
  data: {
    matches: [{ home: { name: 'شبيبة القبائل' }, away: { name: 'مولودية وهران' }, statusType: 'finished' }],
    articles: [{ headline: 'بيان الرابطة', url: 'https://lfp.dz/news/1', publishedAt: '2026-11-28' }],
  },
  source: 'LFP',
})
assert.equal(nested.matches.length, 1)
assert.equal(nested.matches[0].played, true)
assert.equal(nested.articles[0].title, 'بيان الرابطة')
assert.equal(nested.articles[0].date, '2026-11-28')
console.log('LFP alternate fixture-shape tests passed (14 additional assertions)')
