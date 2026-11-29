import { COBALT_INSTANCES } from '../src/lib/dz-tube-download-fallback.js'

const probe = async (base, path, body) => {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 8000)
  try {
    const response = await fetch(base + path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(body),
      signal: controller.signal,
    })
    const payload = await response.json().catch(() => null)
    return !!payload && payload.status === 'error' && !!(payload.error || payload.text)
  } catch {
    return false
  } finally {
    clearTimeout(timer)
  }
}

const results = await Promise.all(COBALT_INSTANCES.map(async (base) => {
  // Use an intentionally unsupported URL; this checks the API contract without
  // asking a provider to download or process an actual media file.
  const v10 = await probe(base, '/', { url: 'https://example.com/not-a-supported-video' })
  if (v10) return { base, healthy: true, api: 'v10' }
  const v7 = await probe(base, '/api/json', { url: 'https://example.com/not-a-supported-video' })
  return { base, healthy: v7, api: v7 ? 'v7' : 'unavailable' }
}))

for (const result of results) console.log(JSON.stringify(result))
const healthy = results.filter(result => result.healthy)
console.log(`Cobalt API health: ${healthy.length}/${results.length} endpoints responded with a structured API error`)
if (!healthy.length) {
  console.error('No configured free Cobalt endpoint is responding with a supported API contract.')
  process.exitCode = 1
}
