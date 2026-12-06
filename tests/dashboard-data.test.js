import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { parse365ScoresStandings, parseEspnScoreboard, arabizeFootballName, arabizeLeagueName, arabizeSourceName, hasArabicText } from '../lib/dz-dashboard-data.js'

const markdown = `
|  |  |  | P | F:A | +/- | PTS | W | D | L | Form |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | JS Kabylie | 10 | 14:4 | 10 | 21 | 6 | 3 | 1 | DWDWW |
| 2 | CR Belouizdad | 9 | 13:8 | 5 | 20 | 6 | 2 | 1 | LWWDW |
| 3 | MC Oran | 9 | 8:3 | 5 | 18 | 5 | 3 | 1 | WLDDW |
`
const standings = parse365ScoresStandings(markdown)
assert.equal(standings.length, 3)
assert.deepEqual(standings[0], { rank: 1, team: 'شبيبة القبائل', played: 10, wins: 6, draws: 3, losses: 1, points: 21 })
assert.equal(standings[1].points, 20)
assert.equal(standings[2].team, 'مولودية وهران')
assert.equal(arabizeFootballName('Manchester City'), 'مانشستر سيتي')
assert.equal(arabizeFootballName('Al Hilal'), 'الهلال')
assert.equal(arabizeLeagueName('Premier League'), 'الدوري الإنجليزي الممتاز')
assert.equal(arabizeSourceName('Google News'), 'أخبار غوغل')
assert.equal(hasArabicText(standings[0].team), true)
assert.deepEqual(parse365ScoresStandings('No table available'), [])
console.log('Dashboard data parser and Arabic localization tests passed (21 assertions)')

const espn = parseEspnScoreboard({
  events: [
    {
      id: '100',
      date: '2026-11-28T15:00:00Z',
      status: { type: { state: 'pre', completed: false } },
      competitions: [{ competitors: [
        { homeAway: 'home', team: { displayName: 'Arsenal' }, score: '0' },
        { homeAway: 'away', team: { displayName: 'Chelsea' }, score: '0' },
      ] }],
    },
    {
      id: '101',
      date: '2026-11-28T17:00:00Z',
      status: { type: { state: 'post', completed: true } },
      competitions: [{ competitors: [
        { homeAway: 'home', team: { displayName: 'Real Madrid' }, score: '2' },
        { homeAway: 'away', team: { displayName: 'Barcelona' }, score: '1' },
      ] }],
    },
  ],
}, 'Premier League', '2026-11-28')
assert.equal(espn.length, 2)
assert.equal(espn[0].homeTeam, 'أرسنال')
assert.equal(espn[0].awayTeam, 'تشيلسي')
assert.equal(espn[0].statusType, 'notstarted')
assert.equal(espn[0].homeScore, null)
assert.equal(espn[1].homeTeam, 'ريال مدريد')
assert.equal(espn[1].statusType, 'finished')
assert.equal(espn[1].homeScore, 2)
assert.equal(espn[1].awayScore, 1)
assert.equal(espn[0].leagueName, 'الدوري الإنجليزي الممتاز')
assert.ok(espn[0].startTime)
assert.deepEqual(parseEspnScoreboard({ events: [] }, 'الدوري الإنجليزي', '2026-11-28'), [])

// The dashboard's browser request must outlive the Worker RSS fan-out timeout.
const dashboardSource = await readFile(new URL('../src/components/DZDashboard.tsx', import.meta.url), 'utf8')
const workerSource = await readFile(new URL('../workers/entry.js', import.meta.url), 'utf8')
const newsStart = dashboardSource.indexOf('async function fetchDzAgentNews')
const newsFetcher = dashboardSource.slice(newsStart, dashboardSource.indexOf('// ═══════════════════════════════════════════════════════════════════════', newsStart))
const workerNewsStart = workerSource.indexOf('async function refreshWorkerNews')
const workerNewsSection = workerSource.slice(workerNewsStart, workerSource.indexOf('// ===== NATIONAL TEAM NEWS DIRECT', workerNewsStart))
const clientNewsTimeout = Number(newsFetcher.match(/AbortSignal\.timeout\((\d+)\)/)?.[1] || 0)
const workerFeedTimeout = Number(workerNewsSection.match(/AbortSignal\.timeout\((\d+)\)/)?.[1] || 0)
assert.ok(clientNewsTimeout > workerFeedTimeout, 'dashboard news request timeout must exceed the Worker RSS per-feed timeout')
assert.ok(clientNewsTimeout >= 12000, 'dashboard news request should allow enough time for RSS aggregation and network overhead')
console.log('Dashboard newspaper card timeout regression test passed')
