/**
 * DZ Maps — Geocoding & POI Engine
 * Uses Nominatim (geocoding) + Overpass API (POI search) — 100% free & open source
 */

import { POI_TYPES } from './intent.js'

const NOMINATIM_BASE = 'https://nominatim.openstreetmap.org'
const OVERPASS_ENDPOINTS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
  'https://overpass.private.coffee/api/interpreter',
]
const UA = 'DZ-Agent/2.0 (https://dzagent.app)'

/**
 * Cloudflare Workers-compatible HTTPS GET returning parsed JSON.
 * Node's https.request/get transport is not available in the Workers runtime.
 */
async function fetchJson(url) {
  const response = await fetch(url, {
    headers: { 'User-Agent': UA, 'Accept': 'application/json' },
    signal: AbortSignal.timeout(12000),
  })
  if (!response.ok) throw new Error(`HTTP ${response.status} from ${new URL(url).hostname}`)
  return response.json()
}

/**
 * Cloudflare Workers-compatible HTTPS POST returning parsed JSON (Overpass).
 */
async function postJson(body) {
  let lastError = null
  for (const url of OVERPASS_ENDPOINTS) {
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'User-Agent': UA,
          'Accept': 'application/json',
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body,
        signal: AbortSignal.timeout(25000),
      })
      if (!response.ok) {
        lastError = new Error(`Overpass HTTP ${response.status} from ${new URL(url).hostname}`)
        continue
      }
      const data = await response.json()
      if (data?.remark) {
        lastError = new Error(`Overpass response: ${data.remark}`)
        continue
      }
      return data
    } catch (error) {
      lastError = error
    }
  }
  throw lastError || new Error('All Overpass endpoints failed')
}

/**
 * Geocode a place name → { lat, lng, displayName, boundingBox }
 * Always restricted to Algeria (countrycodes=dz)
 */
export async function geocode(query, restrictDZ = true) {
  const params = new URLSearchParams({
    q: query,
    format: 'json',
    limit: '1',
    addressdetails: '1',
    'accept-language': 'ar,fr',
  })
  if (restrictDZ) params.set('countrycodes', 'dz')

  const url = `${NOMINATIM_BASE}/search?${params}`
  const results = await fetchJson(url)

  if (!results?.length) {
    if (restrictDZ) return geocode(query, false)
    return null
  }
  const r = results[0]
  return {
    lat: parseFloat(r.lat),
    lng: parseFloat(r.lon),
    displayName: r.display_name,
    boundingBox: r.boundingbox?.map(Number) || null,
    type: r.type,
    osmId: r.osm_id,
  }
}

/**
 * Reverse geocode lat/lng → address string
 */
export async function reverseGeocode(lat, lng) {
  const url = `${NOMINATIM_BASE}/reverse?lat=${lat}&lon=${lng}&format=json&accept-language=ar,fr`
  const r = await fetchJson(url)
  return r?.display_name || null
}

/**
 * Search POIs near a location using Overpass API
 * Returns array of { name, lat, lng, address, tags, osmId }
 */
export async function searchPOI(poiKey, lat, lng, radiusM = 5000, limit = 15) {
  const def = POI_TYPES[poiKey]
  if (!def) return []

  const safeLimit = Math.max(1, Math.min(60, Math.floor(Number(limit) || 15)))
  const osmFilter = def.osm
  // Mosques are inconsistently tagged in OSM: some have religion=muslim,
  // others only amenity=place_of_worship, building=mosque, or a mosque name.
  // Search all common variants so a strict religion tag does not hide valid places.
  const query = poiKey === 'mosque'
    ? `[out:json][timeout:25];
(
  node["amenity"="place_of_worship"]["religion"="muslim"](around:${radiusM},${lat},${lng});
  way["amenity"="place_of_worship"]["religion"="muslim"](around:${radiusM},${lat},${lng});
  relation["amenity"="place_of_worship"]["religion"="muslim"](around:${radiusM},${lat},${lng});
  node["building"="mosque"](around:${radiusM},${lat},${lng});
  way["building"="mosque"](around:${radiusM},${lat},${lng});
  relation["building"="mosque"](around:${radiusM},${lat},${lng});
  node["amenity"="place_of_worship"]["name"~"مسجد|mosquée|mosque|masjid",i](around:${radiusM},${lat},${lng});
  way["amenity"="place_of_worship"]["name"~"مسجد|mosquée|mosque|masjid",i](around:${radiusM},${lat},${lng});
  relation["amenity"="place_of_worship"]["name"~"مسجد|mosquée|mosque|masjid",i](around:${radiusM},${lat},${lng});
);
out center ${safeLimit};`
    : `[out:json][timeout:15];
(
  node[${osmFilter}](around:${radiusM},${lat},${lng});
  way[${osmFilter}](around:${radiusM},${lat},${lng});
  relation[${osmFilter}](around:${radiusM},${lat},${lng});
);
out center ${safeLimit};`

  const body = `data=${encodeURIComponent(query)}`
  const data = await postJson(body)

  if (!data?.elements?.length) return []

  return data.elements.map(el => {
    const elat = el.lat ?? el.center?.lat
    const elng = el.lon ?? el.center?.lon
    const dist = elat && elng ? haversineKm(lat, lng, elat, elng) : null
    return {
      osmId: el.id,
      name: el.tags?.name || el.tags?.['name:ar'] || el.tags?.['name:fr'] || def.nameAr,
      nameAr: el.tags?.['name:ar'] || el.tags?.name || def.nameAr,
      nameFr: el.tags?.['name:fr'] || null,
      alternateName: el.tags?.alt_name || el.tags?.short_name || null,
      lat: elat,
      lng: elng,
      phone: el.tags?.phone || el.tags?.['contact:phone'] || null,
      website: el.tags?.website || el.tags?.['contact:website'] || null,
      opening: el.tags?.opening_hours || null,
      capacity: el.tags?.capacity || null,
      address: buildAddress(el.tags),
      distKm: dist,
      locality: el.tags?.['addr:neighbourhood'] || el.tags?.['addr:suburb'] || el.tags?.suburb || el.tags?.['addr:city'] || el.tags?.['addr:town'] || el.tags?.['addr:village'] || el.tags?.['addr:hamlet'] || null,
      municipality: el.tags?.['addr:municipality'] || el.tags?.['addr:city'] || el.tags?.['addr:town'] || null,
      wilaya: el.tags?.['addr:state'] || null,
      importance: (el.tags?.wikipedia ? 5 : 0) + (el.tags?.wikidata ? 4 : 0) + (el.tags?.website || el.tags?.['contact:website'] ? 2 : 0) + (el.tags?.capacity ? 2 : 0) + (el.tags?.['name:ar'] ? 2 : 0) + (el.tags?.name ? 1 : 0),
      tags: el.tags || {},
    }
  }).filter(p => p.lat && p.lng)
    .sort((a, b) => poiKey === 'mosque'
      ? (b.importance - a.importance) || (Number(a.distKm) - Number(b.distKm))
      : (Number(a.distKm) - Number(b.distKm)))
    .slice(0, limit)
}

/**
 * Get routing via OSRM (free, open source)
 * Returns { distance, duration, geometry: [[lng,lat],...] }
 */
export async function getRoute(fromLat, fromLng, toLat, toLng) {
  const url = `https://router.project-osrm.org/route/v1/driving/${fromLng},${fromLat};${toLng},${toLat}?overview=full&geometries=geojson`
  try {
    const data = await fetchJson(url)
    if (!data?.routes?.length) return null
    const r = data.routes[0]
    return {
      distanceKm: (r.distance / 1000).toFixed(1),
      durationMin: Math.round(r.duration / 60),
      geometry: r.geometry?.coordinates || [],
    }
  } catch { return null }
}

// ── Helpers ────────────────────────────────────────────────────────────────

function haversineKm(lat1, lon1, lat2, lon2) {
  const R = 6371
  const dLat = (lat2 - lat1) * Math.PI / 180
  const dLon = (lon2 - lon1) * Math.PI / 180
  const a = Math.sin(dLat/2)**2 + Math.cos(lat1 * Math.PI/180) * Math.cos(lat2 * Math.PI/180) * Math.sin(dLon/2)**2
  return (R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a))).toFixed(2)
}

function buildAddress(tags) {
  if (!tags) return ''
  const parts = [
    tags['addr:housenumber'],
    tags['addr:street'] || tags['addr:place'],
    tags['addr:neighbourhood'] || tags['addr:suburb'] || tags['addr:quarter'],
    tags['addr:city'] || tags['addr:town'] || tags['addr:village'] || tags['addr:municipality'],
    tags['addr:state'],
  ].filter(Boolean)
  return [...new Set(parts)].join('، ')
}
