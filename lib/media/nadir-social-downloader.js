const PLATFORM_HOSTS = Object.freeze({
  facebook: ['facebook.com', 'fb.com', 'fb.watch'],
  tiktok: ['tiktok.com', 'vm.tiktok.com', 'vt.tiktok.com'],
  instagram: ['instagram.com'],
  pinterest: ['pinterest.com', 'pin.it'],
})

function hostMatches(host, domain) {
  return host === domain || host.endsWith('.' + domain)
}

export function detectNadirSocialPlatform(value) {
  try {
    const url = new URL(String(value || '').trim())
    if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password || url.port || url.href.length > 2048) return null
    const host = url.hostname.toLowerCase().replace(/\.$/, '')
    const path = url.pathname.toLowerCase()
    if (PLATFORM_HOSTS.facebook.some(domain => hostMatches(host, domain))) {
      if (host === 'fb.watch') return path.length > 1 ? 'facebook' : null
      return /\/(?:watch|reel|videos?|share\/(?:r|v)|permalink)\b/.test(path) || url.searchParams.has('v') ? 'facebook' : null
    }
    if (PLATFORM_HOSTS.tiktok.some(domain => hostMatches(host, domain))) {
      if (host === 'vm.tiktok.com' || host === 'vt.tiktok.com') return path.length > 1 ? 'tiktok' : null
      return /\/@[^/]+\/video\/\d+/.test(path) || /\/t\/[a-z0-9]+/i.test(path) ? 'tiktok' : null
    }
    if (PLATFORM_HOSTS.instagram.some(domain => hostMatches(host, domain))) {
      return /^\/(?:p|reel|tv)\/[a-z0-9_-]+/i.test(path) || /^\/share\/(?:reel|p)\/[a-z0-9_-]+/i.test(path) ? 'instagram' : null
    }
    if (PLATFORM_HOSTS.pinterest.some(domain => hostMatches(host, domain))) {
      if (host === 'pin.it') return path.length > 1 ? 'pinterest' : null
      return /^\/pin\/\d+/i.test(path) ? 'pinterest' : null
    }
    return null
  } catch {
    return null
  }
}

export function extractNadirSocialLink(message) {
  const urls = String(message || '').match(/https?:\/\/[^\s<>"']+/gi) || []
  for (const candidate of urls) {
    const url = candidate.replace(/[),.!؟،؛]+$/u, '')
    const platform = detectNadirSocialPlatform(url)
    if (platform) return { url, platform }
  }
  return null
}

export function shouldOfferNadirSocialDownload(message) {
  const text = String(message || '').trim()
  const link = extractNadirSocialLink(text)
  if (!link) return false
  if (text.replace(/[),.!؟،؛]+$/u, '') === link.url) return true
  return /(?:تحميل|حمّل|حمل|تنزيل|نزّل|نزل|هبطلي|download|t[eé]l[eé]charger|descargar)/i.test(text)
}

const DOWNLOAD_LIMIT = { count: 4, windowMs: 10 * 60_000 }
const buckets = new Map()

function allowDownload(request) {
  const now = Date.now()
  const key = request.headers.get('CF-Connecting-IP') || 'unknown'
  const recent = (buckets.get(key) || []).filter(time => now - time < DOWNLOAD_LIMIT.windowMs)
  if (recent.length >= DOWNLOAD_LIMIT.count) {
    buckets.set(key, recent)
    return false
  }
  recent.push(now)
  buckets.set(key, recent)
  if (buckets.size > 2000) {
    for (const [ip, times] of buckets) {
      if (!times.length || now - times[times.length - 1] >= DOWNLOAD_LIMIT.windowMs) buckets.delete(ip)
      if (buckets.size <= 1500) break
    }
  }
  return true
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  })
}

export async function handleNadirSocialDownloadRequest(request, env = {}, fetchImpl = fetch) {
  const requestUrl = new URL(request.url)
  if (requestUrl.pathname !== '/api/social-download') return null
  if (request.method !== 'GET') return json({ success: false, error: 'طريقة الطلب غير مدعومة.' }, 405)

  const origin = request.headers.get('Origin')
  const fetchSite = (request.headers.get('Sec-Fetch-Site') || '').toLowerCase()
  if ((origin && origin !== requestUrl.origin) || fetchSite === 'cross-site') {
    return json({ success: false, error: 'الطلب غير مسموح من هذا المصدر.' }, 403)
  }

  const sourceUrl = requestUrl.searchParams.get('url') || ''
  const platform = detectNadirSocialPlatform(sourceUrl)
  if (!platform) return json({ success: false, error: 'أرسل رابط فيديو عام من Facebook أو TikTok أو Instagram أو Pinterest.' }, 400)
  if (!allowDownload(request)) return json({ success: false, error: 'تجاوزت عدد محاولات التنزيل. حاول بعد قليل.' }, 429)

  const baseValue = String(env.NADIR_DOWNLOADER_API_URL || 'https://nadir-downloader-test-test.up.railway.app').trim()
  let base
  try {
    base = new URL(baseValue)
    if (base.protocol !== 'https:' || base.hostname !== 'nadir-downloader-test-test.up.railway.app' || base.username || base.password || base.port) {
      throw new Error('Invalid downloader host')
    }
  } catch {
    return json({ success: false, error: 'عنوان خدمة التنزيل غير صالح.' }, 503)
  }

  const title = platform === 'facebook' ? 'facebook-video' : 'tiktok-video'
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort('download timeout'), 300_000)
  try {
    // Facebook must be re-extracted from its original post URL by yt-dlp at
    // download time. Passing a CDN URL can select a video-only stream and lose audio.
    // TikTok also re-extracts its original URL to avoid expiring CDN links.
    const upstreamUrl = new URL('/api/proxy', base)
    upstreamUrl.searchParams.set('url', sourceUrl)
    upstreamUrl.searchParams.set('platform', platform)
    upstreamUrl.searchParams.set('filename', title)
    upstreamUrl.searchParams.set('format', 'mp4')
    const upstream = await fetchImpl(upstreamUrl.toString(), {
      method: 'GET',
      redirect: 'follow',
      signal: controller.signal,
      headers: { accept: 'video/mp4,application/octet-stream;q=0.9,*/*;q=0.5' },
    })
    const contentType = String(upstream.headers.get('content-type') || '').toLowerCase()
    if (!upstream.ok || !upstream.body || !(contentType.startsWith('video/') || contentType.startsWith('application/octet-stream'))) {
      const detail = await upstream.text().catch(() => '')
      clearTimeout(timeout)
      return json({ success: false, error: detail.slice(0, 240) || 'تعذر تنزيل الفيديو من المنصة.' }, 502)
    }

    const reader = upstream.body.getReader()
    const stream = new ReadableStream({
      async pull(target) {
        try {
          const part = await reader.read()
          if (part.done) {
            clearTimeout(timeout)
            target.close()
          } else target.enqueue(part.value)
        } catch (error) {
          clearTimeout(timeout)
          target.error(error)
        }
      },
      async cancel(reason) {
        clearTimeout(timeout)
        await reader.cancel(reason)
      },
    })
    const headers = new Headers({
      'content-type': contentType,
      'content-disposition': upstream.headers.get('content-disposition') || `attachment; filename="${title}.mp4"`,
      'cache-control': 'no-store',
      'x-content-type-options': 'nosniff',
    })
    const length = upstream.headers.get('content-length')
    if (length && /^\d+$/.test(length)) headers.set('content-length', length)
    return new Response(stream, { status: 200, headers })
  } catch (error) {
    clearTimeout(timeout)
    return json({ success: false, error: error?.name === 'AbortError' ? 'انتهت مهلة التنزيل. حاول مجدداً.' : 'تعذر الاتصال بخدمة Nadir Downloader.' }, 502)
  }
}
