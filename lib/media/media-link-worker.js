import {
  detectMediaPlatform,
  extractUniversalMedia,
  universalDownloaderRequest,
} from './universal-downloader.js'

const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status,
  headers: {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  },
})

function safeJobId(value) {
  return /^[a-f0-9-]{20,64}$/i.test(value || '')
}

export async function handleMediaLinkRequest(request, env = {}) {
  const url = new URL(request.url)
  const pathname = url.pathname
  if (!pathname.startsWith('/api/media-link/')) return null
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type' } })

  try {
    if (pathname === '/api/media-link/preview' && request.method === 'POST') {
      const body = await request.json()
      const sourceUrl = String(body?.url || '')
      const platform = detectMediaPlatform(sourceUrl)
      if (!platform) return json({ success: false, error: 'رابط المنصة غير مدعوم.' }, 400)
      const preview = await extractUniversalMedia(sourceUrl, env)
      return json({ success: true, ...preview })
    }

    if (pathname === '/api/media-link/download' && request.method === 'POST') {
      const body = await request.json()
      const sourceUrl = String(body?.url || '')
      const platform = detectMediaPlatform(sourceUrl)
      if (!platform) return json({ success: false, error: 'رابط المنصة غير مدعوم.' }, 400)

      // Extraction first verifies that the source is readable before a job is queued.
      const preview = await extractUniversalMedia(sourceUrl, env)
      const queued = await universalDownloaderRequest('/api/dzagent/download', {
        method: 'POST',
        body: JSON.stringify({
          url: sourceUrl,
          format_id: 'best',
          title: String(body?.title || preview.title || '').slice(0, 500),
          thumbnail: preview.thumbnail || undefined,
        }),
      }, env)
      const data = await queued.json().catch(() => ({}))
      if (!queued.ok || data.success !== true || typeof data.job_id !== 'string') {
        return json({ success: false, error: String(data.detail || data.error || 'تعذر بدء التنزيل.').slice(0, 240) }, 502)
      }
      return json({ success: true, job_id: data.job_id, platform, title: preview.title })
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
      headers.set('Access-Control-Allow-Origin', '*')
      return new Response(upstream.body, { status: 200, headers })
    }

    return json({ success: false, error: 'المسار غير موجود.' }, 404)
  } catch (error) {
    return json({ success: false, error: String(error?.message || 'تعذر الاتصال بخدمة التنزيل.').slice(0, 240) }, 502)
  }
}
