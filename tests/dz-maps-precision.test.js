import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { ALGERIA_REFERENCE_MOSQUES, findReferenceMosques, mergeMosqueResults } from '../modules/dz-maps/mosque-catalog.js'
import { queryNearby } from '../modules/dz-maps/overpass.js'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const maps = fs.readFileSync(path.join(root, 'modules/dz-maps/index.js'), 'utf8')
const geo = fs.readFileSync(path.join(root, 'modules/dz-maps/geo.js'), 'utf8')
const overpass = fs.readFileSync(path.join(root, 'modules/dz-maps/overpass.js'), 'utf8')
const worker = fs.readFileSync(path.join(root, 'server.js'), 'utf8')
const chat = fs.readFileSync(path.join(root, 'src/components/DZChatBox.tsx'), 'utf8')
const action = fs.readFileSync(path.join(root, 'src/lib/prayer-quick-actions.js'), 'utf8')
const prayerCard = fs.readFileSync(path.join(root, 'src/components/PrayerTimesCard.tsx'), 'utf8')

assert.match(action, /الجزائر العاصمة/, 'Prayer mosque shortcut resolves Algiers as the capital city')
assert.match(maps, /searchPOI\(poiKey, center\.lat, center\.lng, 15000, 20\)/, 'Named city POI search retrieves an expanded result set')
assert.match(maps, /places: poiResults\.slice\(0, 12\)/, 'Map metadata carries places for its side list')
assert.match(chat, /أبرز المساجد في المنطقة/, 'Map preview renders a mosque side list')
assert.match(chat, /عرض على OSM/, 'Every listed mosque links to its OpenStreetMap location')
assert.match(geo, /poiKey === 'mosque'[\s\S]*?b\.importance - a\.importance/, 'Mosques are ranked by mapped significance before distance')
assert.match(overpass, /\.slice\(0, 20\)/, 'GPS nearby search can return up to 20 mapped places')
assert.match(worker, /async function reverseGeocodeGps\(lat, lng\)/, 'GPS reverse geocoding resolves detailed localities')
assert.match(worker, /locality, municipality, wilaya, street/, 'Reverse geocoding exposes locality hierarchy')
assert.match(worker, /geoContext\?\.displayName/, 'GPS nearby map uses the resolved locality name')
assert.match(chat, /resolvedMeta\.geoContext/, 'GPS result displays the resolved address hierarchy')

assert.match(worker, /geoContext\?\.locality \|\| geoContext\?\.municipality/, 'GPS prayer response prefers the precise locality')
assert.match(worker, /locationDetails: geoContext/, 'GPS prayer payload exposes structured location details')
assert.match(prayerCard, /locationDetails\?: \{ locality\?: string/, 'Prayer card types the resolved GPS locality')
assert.match(chat, /locationDetails\?\.locality \|\| msg\.prayerData\.locationDetails\?\.municipality/, 'Mosque shortcut uses the GPS locality before the city label')

// Curated mosque directory: verified coordinates, strict radius filtering and no duplicate pins.
assert.ok(ALGERIA_REFERENCE_MOSQUES.length >= 14, 'Reference directory contains named Algerian mosques')
assert.ok(findReferenceMosques(36.785, 3.060, 1500).some(place => place.id === 'algiers-ketchaoua'), 'Algiers search includes Ketchaoua Mosque')
assert.ok(findReferenceMosques(36.8989, 7.7647, 1500).some(place => place.id === 'annaba-sidi-bou-merouane'), 'Annaba search includes Sidi Bou Merouane Mosque')
assert.equal(findReferenceMosques(36.785, 3.060, 100).some(place => place.id === 'annaba-sidi-bou-merouane'), false, 'Reference results never leak outside the selected radius')
const deduped = mergeMosqueResults([{ osmId: 1, name: 'جامع كتشاوة', lat: 36.78501, lng: 3.06057, distanceM: 5, importance: 2 }], 36.785, 3.060, 1500)
assert.equal(deduped.filter(place => place.id === 'algiers-ketchaoua').length, 0, 'Live OSM result suppresses its curated duplicate')
assert.match(overpass, /buildMosqueQuery/, 'Mosque search uses a dedicated broad-tag query')
assert.match(overpass, /relation\$\{filters\}\$\{around\}/, 'General Overpass query includes relation features')
assert.match(overpass, /building.*mosque/, 'Mosque query recognises building=mosque')
assert.match(overpass, /overpass\.kumi\.systems/, 'Mosque search has a secondary Overpass mirror')
assert.match(maps, /queryNearby\(center\.lat, center\.lng, 'mosque', 15000\)/, 'Named-city mosque search uses the same resilient search and reference data as GPS')
assert.match(chat, /distanceLabel/, 'Mosque result list exposes distance metadata')

// Simulate a complete Overpass outage: GPS mosque search must still return nearby curated records.
const originalFetch = globalThis.fetch
globalThis.fetch = async () => { throw new Error('simulated Overpass outage') }
try {
  const fallbackResults = await queryNearby(36.785, 3.060, 'mosque', 1500)
  assert.ok(fallbackResults.some(place => place.id === 'algiers-ketchaoua'), 'GPS mosque search falls back to the curated directory')
} finally {
  globalThis.fetch = originalFetch
}

console.log('DZ Maps precision and mosque data tests passed')
