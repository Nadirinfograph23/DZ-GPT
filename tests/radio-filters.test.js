import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { filterRadioStations, isAlgerianRadioStation, matchesRadioCategory, RADIO_CATEGORY_FILTERS } from '../src/lib/radio-filters.js'

const stations = [
  { stationuuid: 'dz-quran', name: 'Radio Coran', country: 'Algeria', countrycode: 'DZ', category: 'algeria', tags: 'quran,islamic', language: 'Arabic' },
  { stationuuid: 'dz-news', name: 'Radio Algerie Chaine 3', country: 'Algeria', countrycode: 'DZ', category: 'algeria', tags: 'news,information', language: 'French' },
  { stationuuid: 'fr-music', name: 'France Musique', country: 'France', countrycode: 'FR', category: 'international', tags: 'classical,music', language: 'French' },
  { stationuuid: 'ca-fr', name: 'ICI Première', country: 'Canada', countrycode: 'CA', tags: 'news,talk', language: 'French' },
  { stationuuid: 'uk-rock', name: 'BBC Radio 6 Music', country: 'United Kingdom', countrycode: 'GB', tags: 'rock,alternative', language: 'English' },
  { stationuuid: 'us-jazz', name: 'KJAZZ', country: 'United States', countrycode: 'US', tags: 'jazz,blues', language: 'English' },
  { stationuuid: 'dz-culture', name: 'Radio Kabyle', country: 'Algeria', countrycode: 'DZ', tags: 'kabyle,amazigh,culture', language: 'Tamazight' },
]

assert.deepEqual(filterRadioStations(stations).map(station => station.stationuuid), stations.map(station => station.stationuuid))
assert.deepEqual(filterRadioStations(stations, { country: 'algeria' }).map(station => station.stationuuid), ['dz-quran', 'dz-news', 'dz-culture'])
assert.deepEqual(filterRadioStations(stations, { country: 'france' }).map(station => station.stationuuid), ['dz-news', 'fr-music', 'ca-fr'])
assert.deepEqual(filterRadioStations(stations, { country: 'english' }).map(station => station.stationuuid), ['uk-rock', 'us-jazz'])
assert.deepEqual(filterRadioStations(stations, { country: 'usa' }).map(station => station.stationuuid), ['us-jazz'])
assert.deepEqual(filterRadioStations(stations, { category: 'jazz' }).map(station => station.stationuuid), ['us-jazz'])
assert.deepEqual(filterRadioStations(stations, { country: 'algeria', category: 'culture' }).map(station => station.stationuuid), ['dz-culture'])
assert.equal(isAlgerianRadioStation({ country: 'Algéria' }), true)
assert.equal(matchesRadioCategory(stations[0], 'religious'), true)
assert.equal(matchesRadioCategory(stations[1], 'religious'), false)
assert.equal(RADIO_CATEGORY_FILTERS.length, 14)
const curated = [
  { stationuuid: 'aljazeera', name: 'الجزيرة — بث صوتي مباشر', tags: 'news,arabic,aljazeera', language: 'Arabic' },
  { stationuuid: 'defcon', name: 'DEF CON Radio', tags: 'technology,tech,hacker', language: 'English' },
  { stationuuid: 'podcast', name: 'تِكّاست — حلقة جديدة', tags: 'podcast,technology,ai', language: 'Arabic' },
]
assert.deepEqual(filterRadioStations(curated, { category: 'news' }).map(s => s.stationuuid), ['aljazeera'])
assert.deepEqual(filterRadioStations(curated, { category: 'technology' }).map(s => s.stationuuid), ['defcon', 'podcast'])
assert.deepEqual(filterRadioStations(curated, { category: 'podcast' }).map(s => s.stationuuid), ['podcast'])

const radioPage = readFileSync(new URL('../src/pages/DZRadio.tsx', import.meta.url), 'utf8')
const radioCss = readFileSync(new URL('../src/styles/dz-radio.css', import.meta.url), 'utf8')
assert.match(radioPage, /useState<RadioCountryFilter>\('algeria'\)/)
assert.match(radioPage, /tab === 'search'/)
assert.match(radioPage, /id: 'france'.*فرنسية/s)
assert.match(radioPage, /id: 'english'.*إنجليزية/s)
assert.match(radioPage, /id: 'usa'.*أمريكية/s)
assert.match(radioCss, /\.dzr-now-playing\s*\{\s*position:\s*fixed/s)
const radioContext = readFileSync(new URL('../src/context/RadioPlayerContext.tsx', import.meta.url), 'utf8')
assert.match(radioContext, /RADIO_UNAVAILABLE_KEY/)
assert.match(radioContext, /RADIO_SOURCE_TIMEOUT_MS/)
assert.match(radioContext, /setUnavailableStationIds\(previous =>/)
assert.match(radioContext, /searchResults: searchResults\.filter/)
assert.match(radioContext, /ar-aljazeera/)
assert.match(radioContext, /ar-alarabiya/)
assert.match(radioContext, /ar-france24/)
assert.match(radioContext, /tech-defcon/)
assert.match(radioContext, /hls\.js/)
const worker = readFileSync(new URL('../workers/entry.js', import.meta.url), 'utf8')
assert.match(worker, /api\/radio\/browser\/podcasts/)
assert.match(worker, /RADIO_PODCAST_FEEDS/)
console.log('Radio country, language, category, player and unavailable-station tests passed (20 assertions).')
