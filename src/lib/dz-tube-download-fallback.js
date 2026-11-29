export const COBALT_INSTANCES = Object.freeze([
  'https://api.cobalt.best',
  'https://co.eepy.gg',
  'https://cobalt.lol',
  'https://cobalt-api.kwiatekmiki.com',
  'https://cobalt.drgns.space',
])

export function shouldAttemptCobaltFallback(status) {
  return status === 0 || status === 404 || status === 408 || status === 425 ||
    (Number.isInteger(status) && status >= 500 && status < 600)
}

export function getCobaltResultUrl(payload) {
  if (!payload || payload.status === 'error' || !['tunnel', 'redirect', 'stream', 'success'].includes(payload.status)) return null
  if (typeof payload.url !== 'string' || !payload.url.trim()) return null
  try {
    const url = new URL(payload.url)
    return url.protocol === 'https:' ? url.href : null
  } catch {
    return null
  }
}

// Cobalt may return either its own tunnel URL or a direct YouTube CDN URL.
// Restrict direct links to Google Video hosts; never accept arbitrary external URLs.
export function isAllowedDownloadUrl(value) {
  try {
    const url = new URL(value)
    if (url.protocol !== 'https:' || url.username || url.password || url.port) return false
    if (COBALT_INSTANCES.includes(url.origin)) return true
    const host = url.hostname.toLowerCase()
    return host === 'googlevideo.com' || host.endsWith('.googlevideo.com')
  } catch {
    return false
  }
}

// Kept as a compatibility alias for existing consumers.
export const isAllowedCobaltUrl = isAllowedDownloadUrl

export function isUsableMediaResponse({ size, contentType = '', prefix = '' } = {}) {
  if (!Number.isFinite(size) || size < 512) return false
  const type = String(contentType).toLowerCase()
  if (/^(text\/|application\/(?:json|problem\+json|xml))/i.test(type)) return false
  const head = String(prefix).replace(/^\uFEFF/, '').trimStart()
  if (/^(?:<!doctype\s+html|<html|\{\s*["'](?:error|status|message)["']\s*:|\[\s*\{)/i.test(head)) return false
  return true
}

export function getCobaltQualityFallbacks(quality) {
  const ladder = ['4320', '2160', '1440', '1080', '720', '480', '360', '240', '144']
  const preferred = String(quality || '').trim()
  if (preferred === 'max') return ['max', ...ladder]
  const index = ladder.indexOf(preferred)
  if (index >= 0) return [preferred, ...ladder.slice(index + 1)]
  return ['360', '240', '144']
}
