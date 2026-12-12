import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { PRAYER_QUICK_SUGGESTIONS, resolvePrayerQuickAction } from '../src/lib/prayer-quick-actions.js'

assert.deepEqual(PRAYER_QUICK_SUGGESTIONS, [
  'القرآن الكريم والتفسير',
  'إبحث عن مسجد',
  'استمع إلى إذاعة القرآن الكريم',
  'حساب الزكاة',
])
assert.deepEqual(resolvePrayerQuickAction('القرآن الكريم والتفسير', 'عنابة'), { type: 'navigate', path: '/quran' })
assert.deepEqual(resolvePrayerQuickAction('إبحث عن مسجد', 'عنابة'), { type: 'send-message', message: 'مسجد في عنابة' })
assert.deepEqual(resolvePrayerQuickAction('إبحث عن مسجد', 'الجزائر'), { type: 'send-message', message: 'مسجد في الجزائر العاصمة' })
assert.deepEqual(resolvePrayerQuickAction('إبحث عن مسجد', ''), { type: 'send-message', message: 'مسجد قريب مني' })
assert.deepEqual(resolvePrayerQuickAction('أبحث عن مسجد', 'عنابة'), { type: 'send-message', message: 'مسجد في عنابة' })
assert.deepEqual(resolvePrayerQuickAction('أبحث عن مسجد', ''), { type: 'send-message', message: 'مسجد قريب مني' })
assert.deepEqual(resolvePrayerQuickAction('استمع إلى إذاعة القرآن الكريم', 'عنابة'), { type: 'play-radio', stationId: 'dz-coran' })
assert.deepEqual(resolvePrayerQuickAction('حساب الزكاة', 'عنابة'), { type: 'navigate', path: '/tools?tool=zakat' })
assert.equal(resolvePrayerQuickAction('اقتراح آخر', 'عنابة'), null)

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const chat = fs.readFileSync(path.join(root, 'src/components/DZChatBox.tsx'), 'utf8')
assert.ok(chat.includes("quickSuggestions: (data.prayerData as PrayerTimesData | undefined)?.status === 'ok'"), 'Islamic suggestions appear only with valid prayer data')
assert.ok(chat.includes("import { PRAYER_QUICK_SUGGESTIONS, resolvePrayerQuickAction }"), 'Chat uses the shared prayer suggestion labels')
assert.match(chat, /useRadioPlayer\(\)/, 'Prayer action uses the existing shared radio player')
assert.match(chat, /playStation\(station\)/, 'Prayer action starts the existing Quran station')
assert.match(chat, /navigate\(action\.path\)/, 'Navigation actions use the app router')
assert.match(chat, /sendMessage\(action\.message\)/, 'Mosque search is sent to the existing DZ Agent flow')

console.log('Prayer quick action tests passed')

assert.deepEqual(resolvePrayerQuickAction('القرآن الكريم والتفسير', 'الجزائر'), { type: 'navigate', path: '/quran' }, 'Quran suggestion remains unchanged after mosque spelling normalization')
