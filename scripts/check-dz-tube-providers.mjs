import { COBALT_INSTANCES } from '../src/lib/dz-tube-download-fallback.js'

const results = await Promise.all(COBALT_INSTANCES.map(async (base) => {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 8000)
  try {
    // An unsupported URL should be rejected before any media is downloaded.
    // A structured Cobalt error proves the API endpoint is responding.
    const response = await fetch(base + '/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ url: 'https://example.com/not-a-supported-video' }),
      signal: controller.signal,
    })
    const payload = await response.json().catch(() => null)
    const healthy = !!payload && payload.status === 'error' && !!payload.error
    return { base, healthy, http: response.status, code: payload?.error?.code || 'unknown' }
  } catch (error) {
    return { base, healthy: false, error: error?.name || error?.message || 'request_failed' }
  } finally {
    clearTimeout(timer)
  }
}))

for (const result of results) console.log(JSON.stringify(result))
const healthy = results.filter(result => result.healthy)
console.log(`Cobalt API health: ${healthy.length}/${results.length} endpoints responded with a structured API error`)
if (!healthy.length) {
  console.error('No configured free Cobalt endpoint is responding with the expected API contract.')
  process.exitCode = 1
}
