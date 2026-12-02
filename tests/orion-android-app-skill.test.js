import assert from 'node:assert/strict'
import { isAndroidAppSearchIntent, normalizeAppSearchText, rankOrionApps } from '../lib/skills/orion-android-app-skill.js'

assert.equal(normalizeAppSearchText('أندرويد'), 'اندرويد')
assert.equal(isAndroidAppSearchIntent('أريد تطبيق لتحميل الفيديوهات'), true)
assert.equal(isAndroidAppSearchIntent('je cherche une application pour télécharger des vidéos'), true)
assert.equal(isAndroidAppSearchIntent('نحب برنامج لإدارة الملفات'), true)
assert.equal(isAndroidAppSearchIntent('صمم لي تطبيق أندرويد لإدارة المخزون'), false)
assert.equal(isAndroidAppSearchIntent('ابحث عن تطبيق Android'), true)

const catalog = [
  { id: 'files', name: 'Material Files', description: 'An open-source file manager for Android with FTP and SMB support.', category: 'Utility', platform: 'Android' },
  { id: 'music', name: 'Music Player', description: 'Play audio files and playlists.', category: 'Music', platform: 'Android' },
]
const matches = rankOrionApps('أريد تطبيق لإدارة الملفات', catalog)
assert.equal(matches[0]?.id, 'files')
assert.equal(matches.some(app => app.id === 'music'), false)
console.log('Orion Android App Finder tests passed')
