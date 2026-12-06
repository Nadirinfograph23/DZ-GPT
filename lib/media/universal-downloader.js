const PLATFORM_HOSTS = Object.freeze({
  facebook: ['facebook.com', 'fb.watch'],
  tiktok: ['tiktok.com', 'vt.tiktok.com', 'vm.tiktok.com'],
  instagram: ['instagram.com'],
  pinterest: ['pinterest.com', 'pin.it'],
  x: ['x.com', 'twitter.com', 't.co'],
  vimeo: ['vimeo.com'],
  dailymotion: ['dailymotion.com', 'dai.ly'],
  reddit: ['reddit.com', 'redd.it', 'v.redd.it'],
  twitch: ['twitch.tv', 'clips.twitch.tv'],
  threads: ['threads.net'],
  snapchat: ['snapchat.com'],
  streamable: ['streamable.com'],
  rumble: ['rumble.com'],
  vk: ['vk.com'],
  ok: ['ok.ru'],
})

export const MEDIA_PLATFORM_LABELS = Object.freeze({
  facebook: 'Facebook',
  tiktok: 'TikTok',
  instagram: 'Instagram',
  pinterest: 'Pinterest',
  x: 'X',
  vimeo: 'Vimeo',
  dailymotion: 'Dailymotion',
  reddit: 'Reddit',
  twitch: 'Twitch',
  threads: 'Threads',
  snapchat: 'Snapchat',
  streamable: 'Streamable',
  rumble: 'Rumble',
  vk: 'VK',
  ok: 'OK',
})

function hostMatches(host, domain) {
  return host === domain || host.endsWith('.' + domain)
}

function hostIsIn(host, domains) {
  return domains.some(domain => hostMatches(host, domain))
}

export function detectMediaPlatform(value) {
  try {
    const url = new URL(String(value || '').trim())
    if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password || url.port || url.href.length > 2048) return null
    const host = url.hostname.toLowerCase().replace(/\.$/, '')
    const path = url.pathname.toLowerCase()

    if (host === 'fb.watch') return path.length > 1 ? 'facebook' : null
    if (hostMatches(host, 'facebook.com')) {
      return /\/(?:watch|reel|videos?|share\/(?:r|v)|permalink)\b/.test(path) || url.searchParams.has('v')
        ? 'facebook' : null
    }

    if (hostIsIn(host, PLATFORM_HOSTS.tiktok)) {
      if (host === 'vt.tiktok.com' || host === 'vm.tiktok.com') return path.length > 1 ? 'tiktok' : null
      return /\/@[^/]+\/video\/\d+/.test(path) || /\/t\/[a-z0-9]+/i.test(path)
        ? 'tiktok' : null
    }

    if (hostIsIn(host, PLATFORM_HOSTS.instagram)) {
      return /^\/(?:reel|reels|p|tv|stories)\//.test(path) ? 'instagram' : null
    }

    if (host === 'pin.it') return path.length > 1 ? 'pinterest' : null
    if (hostMatches(host, 'pinterest.com')) return /^\/(?:pin|videos)\//.test(path) ? 'pinterest' : null

    if (hostIsIn(host, PLATFORM_HOSTS.x)) {
      return host === 't.co' ? path.length > 1 ? 'x' : null : /^\/(?:[^/]+\/status\/\d+|i\/status\/\d+)/.test(path) ? 'x' : null
    }

    if (hostIsIn(host, PLATFORM_HOSTS.vimeo)) {
      return /^\/(?:\d+|video\/\d+|showcase\/\d+\/video\/\d+)/.test(path) ? 'vimeo' : null
    }

    if (hostIsIn(host, PLATFORM_HOSTS.dailymotion)) {
      return host === 'dai.ly' ? path.length > 1 ? 'dailymotion' : null : /^\/video\/[a-z0-9]+/i.test(path) ? 'dailymotion' : null
    }

    if (hostIsIn(host, PLATFORM_HOSTS.reddit)) {
      return host === 'v.redd.it' || host === 'redd.it'
        ? path.length > 1 ? 'reddit' : null
        : /^\/r\/[^/]+\/comments\/[a-z0-9]+/i.test(path) ? 'reddit' : null
    }

    if (hostIsIn(host, PLATFORM_HOSTS.twitch)) {
      return /^\/(?:videos\/\d+|[^/]+\/clip\/[^/]+)/.test(path) || host === 'clips.twitch.tv' && path.length > 1
        ? 'twitch' : null
    }

    if (hostIsIn(host, PLATFORM_HOSTS.threads)) return /^\/@[^/]+\/post\//.test(path) ? 'threads' : null
    if (hostIsIn(host, PLATFORM_HOSTS.snapchat)) return /^\/(?:spotlight|t)\//.test(path) ? 'snapchat' : null
    if (hostIsIn(host, PLATFORM_HOSTS.streamable)) return /^\/[a-z0-9]+\/?$/i.test(path) ? 'streamable' : null
    if (hostIsIn(host, PLATFORM_HOSTS.rumble)) return /^\/(?:v[a-z0-9]+|embed\/v[a-z0-9]+)/i.test(path) ? 'rumble' : null
    if (hostIsIn(host, PLATFORM_HOSTS.vk)) return /^\/video-?\d+_\d+/i.test(path) ? 'vk' : null
    if (hostIsIn(host, PLATFORM_HOSTS.ok)) return /^\/video\//.test(path) ? 'ok' : null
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

export function shouldOfferMediaDownload(text) {
  const message = String(text || '').trim();
  const link = extractMediaLink(message);
  if (!link) return false;

  // A bare social-video URL is the primary intended interaction.
  const withoutTrailingPunctuation = message.replace(/[),.!؟،؛]+$/u, '');
  if (withoutTrailingPunctuation === link.url) return true;

  // Also support an explicit download request with explanatory text.
  return /(?:تحميل|حمّل|حمل|تنزيل|نزّل|نزل|هبطلي|download|t[eé]l[eé]charger|descargar)/i.test(message);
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
  if (!['/api/dzagent/extract', '/api/dzagent/download'].includes(path) && !/^\/api\/dzagent\/downloads\/[a-f0-9-]+(?:\/file)?$/i.test(path)) {
    throw new Error('Unsupported downloader API path.')
  }
  const apiKey = String(env.UNIVERSAL_DOWNLOADER_API_KEY || '')
  if (!apiKey) throw new Error('خدمة تنزيل الوسائط غير مهيأة بعد.')
  const base = getUniversalDownloaderBase(env)
  const controller = new AbortController()
  const timeoutMs = path.endsWith('/file') ? 300000 : 30000
  const timer = setTimeout(() => controller.abort(), timeoutMs)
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

    // Keep the abort timer alive until the streamed file body has finished.
    if (path.endsWith('/file') && response.body) {
      const reader = response.body.getReader()
      const stream = new ReadableStream({
        async pull(target) {
          try {
            const { done, value } = await reader.read()
            if (done) {
              clearTimeout(timer)
              target.close()
            } else {
              target.enqueue(value)
            }
          } catch (error) {
            clearTimeout(timer)
            target.error(error)
          }
        },
        async cancel(reason) {
          clearTimeout(timer)
          await reader.cancel(reason)
        },
      })
      return new Response(stream, {
        status: response.status,
        statusText: response.statusText,
        headers: response.headers,
      })
    }

    clearTimeout(timer)
    return response
  } catch (error) {
    clearTimeout(timer)
    throw error
  }
}

export async function extractUniversalMedia(url, env = {}, fetchImpl = fetch) {
  if (!detectMediaPlatform(url)) throw new Error('رابط المنصة غير مدعوم.')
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
    platform: detectMediaPlatform(url),
    title: String(data.title || '').slice(0, 500),
    thumbnail,
    duration: Number.isFinite(Number(data.duration)) ? Number(data.duration) : 0,
  }
}
