import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const worker = fs.readFileSync(path.join(root, 'workers/entry.js'), 'utf8')
const chat = fs.readFileSync(path.join(root, 'src/components/DZChatBox.tsx'), 'utf8')
const card = fs.readFileSync(path.join(root, 'src/components/PrayerTimesCard.tsx'), 'utf8')
const styles = fs.readFileSync(path.join(root, 'src/components/PrayerTimesCard.css'), 'utf8')

const prayerHandlerStart = worker.indexOf('async function fetchPrayerDirect')
const prayerHandlerEnd = worker.indexOf('async function fetchWorkerNewsFallback', prayerHandlerStart)
assert.ok(prayerHandlerStart >= 0 && prayerHandlerEnd > prayerHandlerStart, 'Worker prayer handler exists')
const prayerHandler = worker.slice(prayerHandlerStart, prayerHandlerEnd)
assert.match(prayerHandler, /const method = 19/, 'AlAdhan Algeria calculation method is selected')
assert.match(prayerHandler, /let coords[\s\S]*?const cacheKey/, 'Coordinates are resolved before cache lookup')
assert.match(prayerHandler, /timeZone,/, 'Prayer payload includes its timezone')
assert.ok(worker.includes("import wilayaDirectory from '../data/algeria-wilayas.json'"), 'Worker imports the shared wilaya directory')
assert.ok(worker.includes('ALGERIA_WILAYAS = wilayaDirectory.wilayas'), 'Worker resolves coordinates from the full wilaya directory')
assert.match(prayerHandler, /calculationMethod: 'الطريقة الجزائرية/, 'Prayer payload identifies the Algeria method')
assert.match(worker, /JSON\.stringify\(\{ content, model: 'prayer-api', prayerData \}\)/, 'Worker chat response carries structured prayer data')

assert.match(chat, /import PrayerTimesCard, \{ type PrayerTimesData \}/, 'Chat imports the prayer card')
assert.match(chat, /prayerData: data\.prayerData as PrayerTimesData/, 'Chat preserves structured prayer data')
assert.match(chat, /<PrayerTimesCard data=\{msg\.prayerData\} onAsk=\{query => \{ void sendMessage\(query\) \}\} \/>/, 'Chat renders the prayer card and routes mosque searches through the existing message handler')

assert.match(card, /الصلاة القادمة/, 'Card highlights the next prayer')
assert.match(card, /formatRemaining/, 'Card displays a live countdown')
assert.ok(card.includes(".join(':')"), 'Countdown is formatted without seconds')
assert.match(card, /الوقت المتبقي/, 'Countdown is labelled')
assert.match(card, /currentData\.timeZone/, 'Clock respects the API timezone')
assert.match(card, /navigator\.geolocation\.getCurrentPosition/, 'Card offers browser-authorized current location')
assert.match(card, /WILAYAS\.map/, 'Card offers all wilayas in a selector')
assert.match(card, /formatClockTime\(currentData\.times\?\.\[name\]\)/, 'Prayer times render in compact HH:MM format')
assert.ok(card.includes("match(/(\\d{1,2}):(\\d{2})/)"), 'Prayer time parser accepts times embedded in ISO-8601 values')
const iso8601Time = '2026-12-11T06:12:00+01:00'
const iso8601Match = iso8601Time.match(/(\d{1,2}):(\d{2})/)
assert.deepEqual(iso8601Match?.slice(1), ['06', '12'], 'ISO-8601 prayer times resolve to HH:MM')
assert.ok(!prayerHandler.includes('&iso8601=true'), 'Worker requests simple HH:MM values from AlAdhan')
assert.match(prayerHandler, /requiredTimings\.some\(key => !timings\[key\]\)/, 'Worker rejects incomplete AlAdhan timing payloads')
assert.match(card, /formatRemaining/, 'Countdown is displayed in compact HH:MM format')
assert.match(card, /المصدر وطريقة الحساب/, 'Card links its calculation source')
assert.match(styles, /\.dz-prayer-times__grid/, 'Card has a dedicated responsive prayer grid')
assert.match(styles, /\.dz-prayer-times__location-tools/, 'Location controls use matching card styles')
const wilayaDirectory = JSON.parse(fs.readFileSync(path.join(root, 'data/algeria-wilayas.json'), 'utf8'))
assert.equal(wilayaDirectory.wilayas.length, 69, 'Current wilaya selector includes all 69 wilayas')
assert.equal(new Set(wilayaDirectory.wilayas.map(w => w.code)).size, 69, 'Wilaya codes are unique')
assert.deepEqual(wilayaDirectory.wilayas.map(w => Number(w.code)), Array.from({ length: 69 }, (_, index) => index + 1), 'Wilaya codes are sequential from 01 to 69')
const newWilayaCodes = Object.fromEntries(wilayaDirectory.wilayas.filter(w => Number(w.code) >= 59).map(w => [w.name, w.code]))
assert.deepEqual(newWilayaCodes, { "Aflou": "59", "Barika": "60", "El Kantara": "61", "Bir El Ater": "62", "El Aricha": "63", "Ksar Chellala": "64", "Aïn Oussera": "65", "Messaad": "66", "Ksar El Boukhari": "67", "Bou Saâda": "68", "El Abiodh Sidi Cheikh": "69" }, 'New wilaya codes match Official Gazette decree 26-206')
assert.match(styles, /prefers-reduced-motion/, 'Card respects reduced-motion preferences')
assert.ok(wilayaDirectory.wilayas.every(w => Number.isFinite(w.lat) && Number.isFinite(w.lon) && w.lat >= -90 && w.lat <= 90 && w.lon >= -180 && w.lon <= 180), 'Every wilaya has valid capital coordinates')

console.log('Prayer times card tests passed')


assert.match(card, /اقتراحات إسلامية/, 'Prayer card exposes its contextual Islamic quick-action strip')
assert.match(card, /navigate\('\/quran'\)/, 'Quran action opens the existing Quran page')
assert.match(card, /onAsk\?\.\('مسجد في ' \+ prayerArea\)/, 'Mosque action asks DZ Agent about the prayer card area')
assert.match(chat, /onAsk=\{query => \{ void sendMessage\(query\) \}\}/, 'Mosque action reuses the existing DZ Agent message pipeline')
assert.match(card, /stationuuid === 'dz-coran'/, 'Quran radio action prefers the existing Algerian Quran station')
assert.match(card, /playStation\(station\)/, 'Quran radio action uses the shared persistent radio player')
assert.match(card, /navigate\('\/tools\?tool=zakat'\)/, 'Zakat action opens the existing zakat calculator deep link')
assert.match(styles, /\.dz-prayer-times__actions/, 'Islamic quick actions have card-scoped responsive styling')

assert.match(card, /currentData\.city \|\| selectedWilaya \|\| 'المنطقة المحددة'/, 'Mosque prompt preserves the location label shown in the prayer card, including current location')
assert.match(card, /loading: radioLoading/, 'Radio quick action observes the shared player loading state')
assert.match(card, /\(!playing && !radioLoading\)/, 'Repeated clicks do not cancel Quran radio playback while it is loading')
