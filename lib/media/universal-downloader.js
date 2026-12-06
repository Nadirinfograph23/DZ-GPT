const PLATFORM_HOSTS = Object.freeze({
  facebook: ['facebook.com', 'fb.watch'],
  tiktok: ['tiktok.com', 'vt.tiktok.com', 'vm.tiktok.com'],
  instagram: ['instagram.com'],
  pinterest: ['pinterest.com', 'pin.it'],
  x: ['x.com', 'twitter.com'],
  vimeo: ['vimeo.com'],
  dailymotion: ['dailymotion.com', 'dai.ly'],
})

export const MEDIA_PLATFORM_LABELS = Object.freeze({
  facebook: 'Facebook',
  tiktok: 'TikTok',
  instagram: 'Instagram',
  pinterest: 'Pinterest',
  x: 'X',
  vimeo: 'Vimeo',
  dailymotion: 'Dailymotion',
})

function hostMatches(host, domain) {
  return host === domain || host.endsWith('.' + domain)
}

export function detectMediaPlatform(value, { includeYouTube = false } = {}) {
  try {
    const url = new URL(String(value || '').trim())
    if (url.protocol !== 'https:' || url.username || url.password || url.port || url.href.length > 2048) return null
    const host = url.hostname.toLowerCase().replace(/\.$/, '')
    if (includeYouTube && ['youtube.com', 'youtu.be', 'youtube-nocookie.com'].some(domain => hostMatches(host, domain))) return 'youtube'
    for (const [platform, domains] of Object.entries(PLATFORM_HOSTS)) {
      if (domains.some(domain => hostMatches(host, domain))) return platform
    }
    return null
  } catch {
    return null
  }
}

export function extractMediaLink(text) {
  const candidates = String(text || '').match(/https?:\/\/[^\s<>"']+/gi) || []
  for (const candidate of candidates) {
    const cleaned = candidate.replace(/[),.!؟،؛]+$/u, '')
    const platform = detectMediaPlatform(cleaned)
    if (platform) return { url: cleaned, platform }
  }
  return null
}

export function getUniversalDownloaderBase(env = {}) {
  const raw = String(env.UNIVERSAL_DOWNLOADER_API_URL || 'https://uvd-dzagent-test-test.up.railway.app').trim()
  const url = new URL(raw)
  if (url.protocol !== 'https:' || url.username || url.password || url.port || !url.hostname.endsWith('.up.railway.app')) {
    throw new Error('Universal downloader API URL is not an approved HTTPS Railway host.')
  }
  return url.origin
}

export async function universalDownloaderRequest(path, init = {}, env = {}, fetchImpl = fetch) {
  const apiKey = String(env.UNIVERSAL_DOWNLOADER_API_KEY || '')
  if (!apiKey) throw new Error('خدمة تنزيل الوسائط غير مهيأة بعد.')
  const base = getUniversalDownloaderBase(env)
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 30000)
  try {
    const response = await fetchImpl(new URL(path, base).toString(), {
      ...init,
      redirect: 'manual',
      signal: controller.signal,
      headers: {
        accept: 'application/json',
        ...(init.body ? { 'content-type': 'application/json' } : {}),
        'X-DZAgent-Key': apiKey,
        ...(init.headers || {}),
      },
    })
    return response
  } finally {
    clearTimeout(timer)
  }
}

export async function extractUniversalMedia(url, env = {}, fetchImpl = fetch) {
  // YouTube is accepted by the shared backend only when explicitly requested;
  // normal chat link detection keeps its dedicated YouTube card and flow.
  const platform = detectMediaPlatform(url, { includeYouTube: true })
  if (!platform) throw new Error('رابط المنصة غير مدعوم.')
  const response = await universalDownloaderRequest('/api/dzagent/extract', {
    method: 'POST',
    body: JSON.stringify({ url }),
  }, env, fetchImpl)
  const data = await response.json().catch(() => ({}))
  if (!response.ok || data.success !== true) {
    throw new Error(String(data.detail || data.error || 'تعذر استخراج معاينة الفيديو.').slice(0, 240))
  }
  const thumbnail = typeof data.thumbnail === 'string' && /^https:\/\//i.test(data.thumbnail) ? data.thumbnail : ''
  return {
    platform,
    title: String(data.title || '').slice(0, 500),
    thumbnail,
    duration: Number.isFinite(Number(data.duration)) ? Number(data.duration) : 0,
  }
}
