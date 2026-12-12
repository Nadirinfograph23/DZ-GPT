import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { resolvePrayerQuickAction } from '../src/lib/prayer-quick-actions.js'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const maps = fs.readFileSync(path.join(root, 'modules/dz-maps/index.js'), 'utf8')
const geo = fs.readFileSync(path.join(root, 'modules/dz-maps/geo.js'), 'utf8')
const overpass = fs.readFileSync(path.join(root, 'modules/dz-maps/overpass.js'), 'utf8')
const worker = fs.readFileSync(path.join(root, 'server.js'), 'utf8')
const chat = fs.readFileSync(path.join(root, 'src/components/DZChatBox.tsx'), 'utf8')
const action = fs.readFileSync(path.join(root, 'src/lib/prayer-quick-actions.js'), 'utf8')
const prayerCard = fs.readFileSync(path.join(root, 'src/components/PrayerTimesCard.tsx'), 'utf8')

assert.match(action, /الجزائر العاصمة/, 'Prayer mosque shortcut resolves Algiers as the capital city')
assert.match(action, /normalizedLabel = String\(label \|\| ''\)\.trim\(\)\.replace\(\/\[أإآٱ\]\/g, 'ا'\)/, 'Mosque shortcut accepts Arabic hamza spelling variants')
assert.match(action, /case 'ابحث عن مسجد'/, 'Normalized mosque shortcut dispatches the city-aware search action')
assert.deepEqual(resolvePrayerQuickAction('أبحث عن مسجد', 'الجزائر'), { type: 'send-message', message: 'مسجد في الجزائر العاصمة' }, 'The displayed hamza variant sends a city-aware mosque query')
assert.deepEqual(resolvePrayerQuickAction('إبحث عن مسجد', 'الجزائر'), { type: 'send-message', message: 'مسجد في الجزائر العاصمة' }, 'The existing suggestion spelling remains supported')
assert.deepEqual(resolvePrayerQuickAction('أبحث عن مسجد', ''), { type: 'send-message', message: 'مسجد قريب مني' }, 'The mosque shortcut requests GPS when prayer data has no city')
assert.match(maps, /searchPOI\(poiKey, center\.lat, center\.lng, 15000, 20\)/, 'Named city POI search retrieves an expanded result set')
assert.match(maps, /Mosque-only fallback: Nominatim can return indexed place_of_worship/, 'Mosque searches retry through Nominatim when Overpass returns no results')
assert.match(maps, /verifiedWorship = r\.class === 'amenity' && \['place_of_worship', 'mosque'\]\.includes\(r\.type\)/, 'Nominatim fallback accepts only verified worship-place categories')
assert.ok(maps.includes('mosque near ${center.displayNameFr || center.displayName} Algeria'), 'Mosque fallback searches using the resolved city name')
assert.match(maps, /places: poiResults\.slice\(0, 12\)/, 'Map metadata carries places for its side list')
assert.match(chat, /أبرز المساجد في المنطقة/, 'Map preview renders a mosque side list')
assert.match(chat, /عرض على OSM/, 'Every listed mosque links to its OpenStreetMap location')
assert.match(chat, /الاتجاهات عبر Google Maps/, 'Every listed place offers optional Google Maps directions')
assert.match(chat, /googleMapsUrl = hasCoordinates[\s\S]*?placeLat \+ ',' \+ placeLng/, 'Google Maps directions use the selected place coordinates when available')
assert.match(geo, /poiKey === 'mosque'[\s\S]*?b\.importance - a\.importance/, 'Mosques are ranked by mapped significance before distance')
assert.doesNotMatch(geo, /import https from ['"]https['"]/, 'Map geocoding must not depend on Node https sockets in Cloudflare Workers')
assert.ok(geo.includes('const response = await fetch(url,'), 'Nominatim requests use the Workers-compatible fetch API')
assert.ok(geo.includes("method: 'POST'") && geo.includes('AbortSignal.timeout(25000)'), 'Overpass POST uses fetch with a bounded timeout')
assert.match(geo, /OVERPASS_ENDPOINTS = \[[\s\S]*?overpass-api\.de[\s\S]*?overpass\.kumi\.systems[\s\S]*?overpass\.private\.coffee/, 'City POI search fails over across independent Overpass endpoints')
assert.match(geo, /for \(const url of OVERPASS_ENDPOINTS\)/, 'Overpass endpoint failures are retried before returning an empty result')
assert.match(geo, /building"="mosque"[\s\S]*?amenity"="place_of_worship"[\s\S]*?(?:مسجد|mosquée|mosque|masjid)/, 'Mosque search covers common OSM tagging variants instead of requiring religion=muslim')
assert.match(overpass, /\.slice\(0, 20\)/, 'GPS nearby search can return up to 20 mapped places')
assert.match(worker, /async function reverseGeocodeGps\(lat, lng\)/, 'GPS reverse geocoding resolves detailed localities')
assert.match(worker, /locality, municipality, wilaya, street/, 'Reverse geocoding exposes locality hierarchy')
assert.match(worker, /geoContext\?\.displayName/, 'GPS nearby map uses the resolved locality name')
assert.match(chat, /resolvedMeta\.geoContext/, 'GPS result displays the resolved address hierarchy')

assert.match(worker, /geoContext\?\.locality \|\| geoContext\?\.municipality/, 'GPS prayer response prefers the precise locality')
assert.match(worker, /locationDetails: geoContext/, 'GPS prayer payload exposes structured location details')
assert.match(prayerCard, /locationDetails\?: \{ locality\?: string/, 'Prayer card types the resolved GPS locality')
assert.match(chat, /locationDetails\?\.locality \|\| msg\.prayerData\.locationDetails\?\.municipality/, 'Mosque shortcut uses the GPS locality before the city label')

console.log('DZ Maps precision tests passed')
