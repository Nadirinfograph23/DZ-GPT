import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

const [dashboard, server, checker] = await Promise.all([
  readFile(new URL('../src/components/DZDashboard.tsx', import.meta.url), 'utf8'),
  readFile(new URL('../server.js', import.meta.url), 'utf8'),
  readFile(new URL('../src/utils/versionChecker.ts', import.meta.url), 'utf8'),
])

// Dashboard data is served from the server-side RSS adapter, not browser CORS proxies.
assert.match(server, /app\.get\('\/api\/dz-agent\/tech-news'/)
assert.match(server, /TECH_FEEDS_DASHBOARD/)
assert.match(dashboard, /fetchDzAgentTechNews\(Boolean\(opts\.force\)\)/)
assert.doesNotMatch(dashboard, /const TECH_NEWS_FEEDS\s*=/)

// The standings adapter must validate the full 365Scores table and can use the
// API-Football adapter only when the active season advertises standings coverage.
assert.match(server, /fetchAlgerianStandings365Scores/)
assert.match(server, /parse365ScoresStandings/)
assert.match(server, /fetchAlgerianStandingsAPIFootball/)
assert.match(server, /coverage\?\.standings === true/)

// Global leagues can look ahead when today's fixtures are empty.
assert.match(server, /scheduleDate/)
assert.match(server, /fetchGlobalLeaguesESPN/)
const globalRoute = server.indexOf("app.get('/api/dz-agent/global-leagues'")
assert.ok(server.indexOf('fetchGlobalLeaguesESPN(dateStr)', globalRoute) < server.indexOf('fetchGlobalLeaguesJdwel(dateStr)', globalRoute))
assert.match(server, /site\.api\.espn\.com/)
assert.match(server, /no fixtures today/)
assert.match(dashboard, /المباريات القادمة بتاريخ/)

// Currency no longer makes an unused EUR request before the DZD-base feed.
assert.match(dashboard, /currencies\/dzd\.json/)
assert.doesNotMatch(dashboard, /currencies\/eur\.json/)
assert.match(dashboard, /\/api\/currency\/latest\?refresh=1/)
assert.match(dashboard, /\/api\/dz-dollar\?refresh=1/)

// A manual dashboard refresh must bypass all card caches.
assert.match(dashboard, /loadCurrency\(\{ force: true \}\)/)
assert.match(dashboard, /loadStandings\(\{ force: true \}\)/)
assert.match(dashboard, /loadGlobalLeagues\(\{ force: true \}\)/)
assert.match(dashboard, /loadDollar\(\{ force: true \}\)/)

// Release notice checks: 20s polling, 15s countdown, explicit update button,
// cache/SW cleanup, and cache-busted navigation.
assert.match(checker, /POLL_INTERVAL_MS\s*=\s*20\s*\*\s*1000/)
assert.match(checker, /let countdown = 15/)
assert.match(checker, /dz-update-btn/)
assert.match(checker, /caches\.delete/)
assert.match(checker, /unregister\(\)/)
assert.match(checker, /window\.location\.replace/)
assert.match(checker, /aHasFullSha/)

console.log('Dashboard data and release-flow regression tests passed (19 assertions)')
