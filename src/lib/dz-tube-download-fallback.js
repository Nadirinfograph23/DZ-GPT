export function shouldAttemptCobaltFallback(status) {
  return status === 0 || status === 404 || status === 408 || status === 425 ||
    (Number.isInteger(status) && status >= 500 && status < 600)
}

export function getCobaltResultUrl(payload) {
  if (!payload || payload.status === 'error' || !['tunnel', 'redirect'].includes(payload.status)) return null
  if (typeof payload.url !== 'string' || !payload.url.trim()) return null
  try {
    const url = new URL(payload.url)
    return url.protocol === 'https:' ? url.href : null
  } catch {
    return null
  }
}

export function getCobaltQualityFallbacks(quality) {
  const allowed = /^(144|240|360|480|720|1080|1440|2160|4320|max)$/
  const preferred = String(quality || '').trim()
  return [...new Set([preferred, '360', '240', '144'].filter(value => allowed.test(value)))]
}
