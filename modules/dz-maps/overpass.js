/**
 * DZ Maps — Overpass API Client v1
 * Fetches real POI data from OpenStreetMap near given GPS coordinates.
 * Uses public Overpass API — no key required.
 */

import { mergeMosqueResults } from './mosque-catalog.js'

// OSM Overpass tag filters per POI type
const OVERPASS_TAGS = {
  hospital:    [['amenity', '~"hospital|clinic|doctors"']],
  mosque:      [['amenity', '"place_of_worship"'], ['religion', '"muslim"']],
  restaurant:  [['amenity', '~"restaurant|fast_food|cafe"']],
  fuel:        [['amenity', '"fuel"']],
  school:      [['amenity', '~"school|university|college"']],
  bank:        [['amenity', '~"bank|atm"']],
  pharmacy:    [['amenity', '"pharmacy"']],
  police:      [['amenity', '"police"']],
  post_office: [['amenity', '"post_office"']],
  supermarket: [['shop', '~"supermarket|convenience|grocery"']],
  hotel:       [['tourism', '~"hotel|hostel|guest_house"']],
  park:        [['leisure', '~"park|garden"']],
  airport:     [['aeroway', '"aerodrome"']],
  government:  [['amenity', '~"townhall|government|public_building"']],
  parking:     [['amenity', '"parking"']],
  youth_center:[['amenity', '~"community_centre|social_centre|youth_centre"']],
  stadium:     [['leisure', '~"stadium|sports_centre|pitch|track"']],
  library:     [['amenity', '"library"']],
  fire_station:[['amenity', '"fire_station"']],
  mosque_named:[['amenity', '"place_of_worship"'], ['religion', '"muslim"']],
}

// Fallback generic filter for unknown POI types
const GENERIC_TAGS = [['amenity', '~"hospital|pharmacy|police|bank|restaurant|mosque"']]

/**
 * Haversine distance in meters between two coordinates
 */
function haversine(lat1, lng1, lat2, lng2) {
  const R = 6371000
  const φ1 = lat1 * Math.PI / 180
  const φ2 = lat2 * Math.PI / 180
  const Δφ = (lat2 - lat1) * Math.PI / 180
  const Δλ = (lng2 - lng1) * Math.PI / 180
  const a = Math.sin(Δφ / 2) ** 2 + Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) ** 2
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

/**
 * Format distance for display in Arabic UI
 * < 1000m → "340م"  |  >= 1000m → "1.2 كم"
 */
export function formatDistance(meters) {
  if (meters < 1000) return `${Math.round(meters)}م`
  return `${(meters / 1000).toFixed(1)} كم`
}

/**
 * Build Overpass QL query string
 */
function buildQuery(tagPairs, lat, lng, radiusM) {
  const filters = tagPairs.map(([k, v]) => `["${k}"=${v}]`).join('')
  const around  = `(around:${radiusM},${lat},${lng})`
  return `[out:json][timeout:12];(\n  node${filters}${around};\n  way${filters}${around};\n  relation${filters}${around};\n);\nout center qt 50;`
}

function buildMosqueQuery(lat, lng, radiusM) {
  const around = `(around:${radiusM},${lat},${lng})`
  const selectors = [
    '["amenity"="place_of_worship"]["religion"~"^(muslim|islam)$",i]',
    '["amenity"="place_of_worship"]',
    '["building"="mosque"]',
    '["name"~"mosque|mosquée|masjid|مسجد|جامع|مصلى",i]',
  ]
  const statements = selectors.flatMap(selector =>
    ['node', 'way', 'relation'].map(type => `  ${type}${selector}${around};`)
  )
  return `[out:json][timeout:12];(\\n${statements.join('\\n')}\\n);\\nout center tags qt 100;`
}

function isMosqueElement(tags) {
  const religion = String(tags.religion || '').toLowerCase()
  if (religion && !/(muslim|islam)/i.test(religion)) return false
  if (String(tags.building || '').toLowerCase() === 'mosque') return true
  const name = [tags['name:ar'], tags.name, tags['name:fr'], tags.brand].filter(Boolean).join(' ')
  if (/(mosque|mosquée|masjid|مسجد|جامع|مصلى)/i.test(name)) return true
  // In Algeria, OSM often omits the religion tag on a named place_of_worship.
  return tags.amenity === 'place_of_worship' && !/(church|église|synagogue|كنيس)/i.test(name)
}

/**
 * Query Overpass API and return sorted list of nearby POIs
 * @param {number} lat
 * @param {number} lng
 * @param {string|null} poiKey   - key from POI_TYPES (e.g. "pharmacy")
 * @param {number} radiusM       - search radius in metres (default 3000)
 * @returns {Promise<Array>}     - ranked OSM results, max 20 results
 */
export async function queryNearby(lat, lng, poiKey = null, radiusM = 3000) {
  const radius = Math.max(100, Math.min(50000, Number(radiusM) || 3000))
  const isMosque = poiKey === 'mosque' || poiKey === 'mosque_named'
  const tagPairs = (poiKey && OVERPASS_TAGS[poiKey]) || GENERIC_TAGS
  const query = isMosque
    ? buildMosqueQuery(lat, lng, radius)
    : buildQuery(tagPairs, lat, lng, radius)

  // Public mirrors are tried in order; one overloaded endpoint must not empty the list.
  const ENDPOINTS = [
    'https://overpass-api.de/api/interpreter',
    'https://overpass.kumi.systems/api/interpreter',
    'https://overpass.nchc.org.tw/api/interpreter',
  ]

  let elements = []
  for (const endpoint of ENDPOINTS) {
    try {
      const resp = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' },
        body: `data=${encodeURIComponent(query)}`,
        signal: AbortSignal.timeout(10000),
      })
      if (!resp.ok) continue
      const payload = await resp.json()
      if (Array.isArray(payload?.elements)) {
        elements = payload.elements
        if (elements.length) break
      }
    } catch { /* try the next public Overpass mirror */ }
  }

  const results = elements.map(el => {
    const elLat = el.lat ?? el.center?.lat
    const elLng = el.lon ?? el.center?.lon
    if (!Number.isFinite(Number(elLat)) || !Number.isFinite(Number(elLng))) return null

    const tags = el.tags || {}
    if (isMosque && !isMosqueElement(tags)) return null
    const name = tags['name:ar'] || tags.name || tags['name:fr'] || tags.brand || null
    if (!name) return null

    return {
      osmId: el.id,
      name,
      nameAr: tags['name:ar'] || null,
      nameFr: tags['name:fr'] || tags.name || null,
      lat: Number(elLat),
      lng: Number(elLng),
      distanceM: Math.round(haversine(lat, lng, Number(elLat), Number(elLng))),
      phone: tags.phone || tags['contact:phone'] || null,
      opening: tags.opening_hours || null,
      locality: tags['addr:suburb'] || tags.suburb || tags['addr:city'] || tags['addr:town'] || tags['addr:village'] || tags['addr:hamlet'] || null,
      importance: (tags.wikipedia ? 5 : 0) + (tags.wikidata ? 4 : 0) + (tags.website || tags['contact:website'] ? 2 : 0) + (tags.capacity ? 2 : 0) + (tags['name:ar'] ? 2 : 0) + (tags.name ? 1 : 0),
      source: 'openstreetmap',
    }
  }).filter(Boolean)

  const unique = []
  const seen = new Set()
  for (const place of results) {
    const key = place.osmId ? String(place.osmId) : `${place.name.toLowerCase().trim()}:${place.lat.toFixed(5)}:${place.lng.toFixed(5)}`
    if (seen.has(key)) continue
    seen.add(key)
    unique.push(place)
  }

  const combined = isMosque ? mergeMosqueResults(unique, lat, lng, radius, 50) : unique
  return combined
    .sort((a, b) => isMosque
      ? (Number(b.importance) - Number(a.importance)) || (a.distanceM - b.distanceM)
      : (a.distanceM - b.distanceM))
    .slice(0, 20)
}
