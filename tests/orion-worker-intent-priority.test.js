import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { isAllowedDownloadHost, isAllowedDownloadUrl, isAndroidAppSearchIntent } from '../lib/skills/orion-android-app-skill.js'

const appRequests = [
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
console.log('Orion download streaming and redirect tests passed')
