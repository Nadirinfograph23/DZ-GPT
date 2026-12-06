import {
  detectMediaPlatform,
  extractUniversalMedia,
  universalDownloaderRequest,
} from './universal-downloader.js'

const RATE_LIMITS = Object.freeze({
  preview: { limit: 5, windowMs: 60_000 },
  download: { limit: 4, windowMs: 10 * 60_000 },
})
const requestBuckets = new Map()

const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status,
  headers: {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
    'vary': 'Origin',
  },
})

function sameOriginRequest(request) {
  const url = new URL(request.url)
  const origin = request.headers.get('Origin')
  const fetchSite = (request.headers.get('Sec-Fetch-Site') || '').toLowerCase()
  if (origin && origin !== url.origin) return false
  if (fetchSite === 'cross-site') return false
  // Browser POST fetches include Origin; require it for state-changing actions.
  if (request.method === 'POST' && !origin) return false
  return true
}

export function allowMediaPreviewRate(request) {
  return allowRate(request, 'preview')
}

function allowRate(request, action) {
  const rule = RATE_LIMITS[action]
  if (!rule) return true
  const now = Date.now()
  const ip = request.headers.get('CF-Connecting-IP') || 'unknown'
  const key = action + ':' + ip
  const recent = (requestBuckets.get(key) || []).filter(time => now - time < rule.windowMs)
  if (recent.length >= rule.limit) {
    requestBuckets.set(key, recent)
    return false
  }
  recent.push(now)
  requestBuckets.set(key, recent)
  // Isolate-local soft limit; the Cloudflare edge remains the global protection layer.
  if (requestBuckets.size > 2000) {
    for (const [bucket, times] of requestBuckets) {
      if (!times.length || now - times[times.length - 1] >= 10 * 60_000) requestBuckets.delete(bucket)
      if (requestBuckets.size <= 1500) break
    }
  }
  return true
}

async function readSmallJson(request) {
  const declared = Number(request.headers.get('Content-Length') || 0)
  if (declared > 8192) throw new Error('حجم الطلب أكبر من المسموح.')
  const raw = await request.text()
  if (raw.length > 8192) throw new Error('حجم الطلب أكبر من المسموح.')
  return JSON.parse(raw || '{}')
}

function safeJobId(value) {
  return /^[a-f0-9-]{20,64}$/i.test(value || '')
}

export async function handleMediaLinkRequest(request, env = {}) {
  const url = new URL(request.url)
  const pathname = url.pathname
  if (!pathname.startsWith('/api/media-link/')) return null
  if (request.method === 'OPTIONS') return new Response(null, { status: 405, headers: { 'cache-control': 'no-store' } })
  if (!sameOriginRequest(request)) return json({ success: false, error: 'الطلب غير مسموح من هذا المصدر.' }, 403)

  try {
    if (pathname === '/api/media-link/preview' && request.method === 'POST') {
      const body = await readSmallJson(request)
      const sourceUrl = String(body?.url || '')
      const platform = detectMediaPlatform(sourceUrl)
      if (!platform) return json({ success: false, error: 'رابط المنصة غير مدعوم.' }, 400)
      if (!allowRate(request, 'preview')) return json({ success: false, error: 'تجاوزت عدد طلبات المعاينة. حاول بعد قليل.' }, 429)
      const preview = await extractUniversalMedia(sourceUrl, env)
      return json({ success: true, ...preview })
    }

    if (pathname === '/api/media-link/download' && request.method === 'POST') {
      const body = await readSmallJson(request)
      const sourceUrl = String(body?.url || '')
      const platform = detectMediaPlatform(sourceUrl)
      if (!platform) return json({ success: false, error: 'رابط المنصة غير مدعوم.' }, 400)
      if (!allowRate(request, 'download')) return json({ success: false, error: 'تجاوزت عدد طلبات التنزيل. حاول بعد قليل.' }, 429)

      // Preview was already extracted when the chat card was created.
      // Avoid a second yt-dlp extraction on every download click.
      const safeTitle = String(body?.title || '').slice(0, 500)
      const queued = await universalDownloaderRequest('/api/dzagent/download', {
        method: 'POST',
        body: JSON.stringify({
          url: sourceUrl,
          format_id: 'best',
          ...(safeTitle ? { title: safeTitle } : {}),
        }),
      }, env)
      const data = await queued.json().catch(() => ({}))
      if (!queued.ok || data.success !== true || typeof data.job_id !== 'string') {
        return json({ success: false, error: String(data.detail || data.error || 'تعذر بدء التنزيل.').slice(0, 240) }, 502)
      }
      return json({ success: true, job_id: data.job_id, platform, title: safeTitle })
    }

    const match = pathname.match(/^\/api\/media-link\/downloads\/([a-f0-9-]{20,64})(\/file)?$/i)
    if (match && safeJobId(match[1]) && request.method === 'GET') {
      const upstreamPath = '/api/dzagent/downloads/' + match[1] + (match[2] || '')
      const upstream = await universalDownloaderRequest(upstreamPath, { method: 'GET' }, env)
      if (!upstream.ok) {
        const data = await upstream.json().catch(() => ({}))
        return json({ success: false, error: String(data.detail || data.error || 'تعذر جلب حالة التنزيل.').slice(0, 240) }, upstream.status)
      }
      if (!match[2]) {
        const data = await upstream.json().catch(() => ({}))
        return json(data)
      }
      const headers = new Headers()
      for (const key of ['content-type', 'content-disposition', 'content-length', 'cache-control']) {
        const value = upstream.headers.get(key)
        if (value) headers.set(key, value)
      }
      headers.set('cache-control', 'no-store')
      return new Response(upstream.body, { status: 200, headers })
    }

    return json({ success: false, error: 'المسار غير موجود.' }, 404)
  } catch (error) {
    return json({ success: false, error: String(error?.message || 'تعذر الاتصال بخدمة التنزيل.').slice(0, 240) }, 502)
  }
}
