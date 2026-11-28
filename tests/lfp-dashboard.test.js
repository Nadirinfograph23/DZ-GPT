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
assert.equal(normalized.matches[1].homeScore, 2)
assert.equal(normalized.articles.length, 1)
assert.equal(normalized.source, 'lfp.dz/ar/calendar')
const empty = normalizeLfpDashboardPayload({ matches: null, articles: null })
assert.deepEqual(empty.matches, [])
assert.deepEqual(empty.articles, [])
assert.equal(empty.source, 'LFP')
console.log('LFP dashboard payload tests passed (10 assertions)')
