import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { expandAppSearchTerms, isAllowedDownloadHost, isAllowedDownloadUrl, isAndroidAppSearchIntent, rankOrionApps } from '../lib/skills/orion-android-app-skill.js'

const appRequests = [
  'تطبيق لمشاهدة الأفلام والمسلسلات',
  'أريد تطبيقاً لمشاهدة الأفلام والمسلسلات',
  'أريد تطبيقاً لتحميل الفيديوهات',
  'أريد تطبيق لتحميل الفيديوهات',
  'نحب برنامج ينزّل فيديوهات من الإنترنت',
  'je cherche une application pour télécharger des vidéos',
  'find an Android app for downloading videos',
]
for (const prompt of appRequests) {
  assert.equal(isAndroidAppSearchIntent(prompt), true, `Expected Orion app intent: ${prompt}`)
}

const videoRequests = [
  'ابحث عن فيديوهات تعليمية',
  'أريد مشاهدة فيديوهات عن الفضاء',
  'ابحث عن فيديو على يوتيوب',
  'حلل هذا الفيديو',
]
for (const prompt of videoRequests) {
  assert.equal(isAndroidAppSearchIntent(prompt), false, `Must not become an app request: ${prompt}`)
}

const buildRequests = [
  'صمم لي تطبيق أندرويد لتحميل الفيديوهات',
  'أريد إنشاء تطبيق لتحميل الفيديوهات',
]
for (const prompt of buildRequests) {
  assert.equal(isAndroidAppSearchIntent(prompt), false, `Build requests must not route to Orion: ${prompt}`)
}

const worker = readFileSync(new URL('../workers/entry.js', import.meta.url), 'utf8')
assert.match(worker, /import \{ getOrionAppForDownload, isAllowedDownloadHost, isAllowedDownloadUrl, isAndroidAppSearchIntent, searchOrionApps \} from '\.\.\/lib\/skills\/orion-android-app-skill\.js'/)
const orionRoute = worker.indexOf('const isOrionAndroidAppRequest = isAndroidAppSearchIntent(lastUser)')
const youtubeDiscussion = worker.indexOf('// ── YouTube selected-video discussion path')
const youtubeRoute = worker.indexOf('// ── YouTube Insight direct path')
assert.ok(orionRoute >= 0 && youtubeDiscussion > orionRoute && youtubeRoute > orionRoute, 'Orion route must run before both YouTube paths')
assert.match(worker, /richType: 'android-apps'/)
console.log('Orion Worker intent-priority tests passed')

assert.equal(isAllowedDownloadUrl('https://github.com/example/app/releases/download/v1/app.apk'), true)
assert.equal(isAllowedDownloadHost('https://release-assets.githubusercontent.com/github-production-release-asset/123/abc'), true)
assert.equal(isAllowedDownloadUrl('https://release-assets.githubusercontent.com/github-production-release-asset/123/abc'), false)
assert.equal(isAllowedDownloadHost('https://evil.example/file.apk'), false)
assert.match(worker, /handleWorkerOrionDownload\(request, url\)/)
assert.match(worker, /isAllowedDownloadHost\(upstream\.url\)/)
assert.match(worker, /new Response\(request\.method === 'HEAD' \? null : upstream\.body/)
assert.ok(worker.indexOf("url.pathname.startsWith('/api/android-apps/download/')") < worker.indexOf("const app = await getApp(env)"), 'Orion downloads must bypass the buffering Express bridge')
const panel = readFileSync(new URL('../src/components/AndroidAppResultsPanel.tsx', import.meta.url), 'utf8')
assert.match(panel, /anchor\.href = app\.downloadPath/)
assert.doesNotMatch(panel, /URL\.createObjectURL|response\.body\.getReader/)

const streamingQueries = [
  'أريد تطبيق لمشاهدة الأفلام والمسلسلات',
  'نحب تطبيق نتفرج فيه على الأفلام والمسلسلات',
  'application pour regarder des films et séries',
  'app to watch movies and TV series',
]
const expectedStreamingTerms = ['streaming', 'movies', 'series', 'television', 'entertainment']
for (const query of streamingQueries) {
  const expanded = expandAppSearchTerms(query)
  for (const term of expectedStreamingTerms) {
    assert.ok(expanded.includes(term), `Expected translated term "${term}" for query: ${query}`)
  }
}
const liveOrionNetMirrorRecord = {
  id: 'netflix-mod',
  name: 'Netflix Mod',
  description: 'NetMirror – It is a clone version of Netflix that offers access to premium and exclusive content without ads. It is compatible with phone, TV and PC devices featuring Netflix like interface and all its advanced features, so instead of buying subscription plan, it is time to switch to Net Mirror App to watch Netflix original content library—now for free!',
  packageName: 'app.netmirror.netmirrornew',
  category: 'Media',
  platform: 'Android',
}
const liveCatalogMatch = rankOrionApps('أبحث عن تطبيق لمشاهدة الأفلام و المسلسلات', [liveOrionNetMirrorRecord], 8)
assert.equal(liveCatalogMatch[0]?.id, 'netflix-mod', 'The actual Orion Netflix Mod/NetMirror Media record must match the Arabic movie/series request')
const categoryOnlyMatch = rankOrionApps('تطبيق لمشاهدة الأفلام والمسلسلات', [
  { id: 'entertainment-app', name: 'Media Hub', description: 'A general-purpose mobile app', category: 'Entertainment' },
], 8)
assert.equal(categoryOnlyMatch[0]?.id, 'entertainment-app', 'Entertainment category alone should be sufficient semantic evidence')
const streamingCatalog = [
  { id: 'netmirror', name: 'NetMirror', description: 'Watch movies and TV series online with streaming entertainment', category: 'Entertainment' },
  { id: 'music-player', name: 'Simple Music Player', description: 'Play local audio files', category: 'Music' },
  { id: 'file-manager', name: 'File Manager', description: 'Manage files and storage', category: 'Tools' },
]
for (const query of streamingQueries) {
  const matches = rankOrionApps(query, streamingCatalog, 8)
  assert.equal(matches[0]?.id, 'netmirror', `Streaming query should rank a relevant movie/series app first: ${query}`)
}
console.log('Orion multilingual semantic app-search tests passed')

console.log('Orion download streaming and redirect tests passed')
