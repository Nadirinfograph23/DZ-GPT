import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { isAndroidAppSearchIntent } from '../lib/skills/orion-android-app-skill.js'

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
assert.match(worker, /import \{ isAndroidAppSearchIntent, searchOrionApps \} from '\.\.\/lib\/skills\/orion-android-app-skill\.js'/)
const orionRoute = worker.indexOf('const isOrionAndroidAppRequest = isAndroidAppSearchIntent(lastUser)')
const youtubeDiscussion = worker.indexOf('// ── YouTube selected-video discussion path')
const youtubeRoute = worker.indexOf('// ── YouTube Insight direct path')
assert.ok(orionRoute >= 0 && youtubeDiscussion > orionRoute && youtubeRoute > orionRoute, 'Orion route must run before both YouTube paths')
assert.match(worker, /richType: 'android-apps'/)
console.log('Orion Worker intent-priority tests passed')
