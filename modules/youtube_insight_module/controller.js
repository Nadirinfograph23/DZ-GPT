/**
 * YouTube Insight Controller — DZ Agent v2
 * Handles: URL analysis (with real metadata + captions), keyword search, video discussion
 */

import { YouTube } from 'youtube-sr'

// ── Browser-like headers to avoid bot detection ───────────────────────────
const YT_HEADERS = {
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
  'Accept-Language': 'ar,en;q=0.9,fr;q=0.8',
  'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
}

// ── Invidious fallback instances (for metadata only, not search) ──────────
// Public free instances used for video metadata and caption fallback.
const INVIDIOUS_INSTANCES = [
  'https://invidious.materialio.us',
  'https://invidious.protokolla.fi',
  'https://iv.ggtyler.dev',
  'https://invidious.privacyredirect.com',
  'https://invidious.lunar.icu',
]

// ── Format duration (seconds → human readable) ────────────────────────────
function fmtDuration(secs) {
  if (!secs || secs <= 0) return ''
  const h = Math.floor(secs / 3600)
  const m = Math.floor((secs % 3600) / 60)
  const s = secs % 60
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
  return `${m}:${String(s).padStart(2, '0')}`
}

// ── Extract YouTube video ID ───────────────────────────────────────────────
function extractVideoId(u) {
  try {
    const url = new URL(u)
    if (/youtu\.be$/i.test(url.hostname)) return url.pathname.slice(1).split('/')[0] || null
    if (url.pathname === '/watch') return url.searchParams.get('v')
    const m = url.pathname.match(/^\/(shorts|embed|live)\/([\w-]{6,})/)
    if (m) return m[2]
    return url.searchParams.get('v')
  } catch { return null }
}

// ── Is a valid YouTube URL ─────────────────────────────────────────────────
function isYtUrl(u) {
  if (typeof u !== 'string' || u.length > 2048) return false
  try {
    const url = new URL(u)
    return /^(www\.)?(youtube\.com|youtu\.be|m\.youtube\.com|music\.youtube\.com)$/i.test(url.hostname)
  } catch { return false }
}


function parseEmbeddedJsonAfterKey(source, key, expectedOpen) {
  let from = 0
  while (from < source.length) {
    const keyAt = source.indexOf(key, from)
    if (keyAt < 0) return null
    let separatorAt = keyAt + key.length
    while (/\s/.test(source[separatorAt] || '')) separatorAt += 1
    if (source[separatorAt] !== ':' && source[separatorAt] !== '=') { from = keyAt + key.length; continue }
    let start = separatorAt + 1
    while (/\s/.test(source[start] || '')) start += 1
    const opener = source[start]
    if (opener === expectedOpen) {
      const closer = opener === '[' ? ']' : '}'
      let depth = 0
      let inString = false
      let escaped = false
      for (let i = start; i < source.length; i += 1) {
        const char = source[i]
        if (inString) {
          if (escaped) escaped = false
          else if (char === '\\') escaped = true
          else if (char === '"') inString = false
          continue
        }
        if (char === '"') { inString = true; continue }
        if (char === opener) depth += 1
        else if (char === closer) {
          depth -= 1
          if (depth === 0) {
            try { return JSON.parse(source.slice(start, i + 1)) } catch { break }
          }
        }
      }
    }
    from = keyAt + key.length
  }
  return null
}

function decodeYouTubeText(value) {
  return String(value || '')
    .replace(/\\u0026/gi, '&')
    .replace(/\\n/g, '\n')
    .replace(/\\r/g, '\r')
    .replace(/\\t/g, '\t')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .trim()
}

function isUsableYouTubeTitle(value) {
  const title = decodeYouTubeText(String(value || '')).replace(/\s+/g, ' ').trim()
  if (!title) return false
  // Reject platform chrome returned by partial/blocked watch pages.
  return !/^(?:youtube(?:\.com)?|youtu\.be)(?:\s*[-–—|:]\s*(?:home|watch|shorts?|video|player))?$|^(?:watch\s+on\s+youtube|youtube\s+(?:shorts?|player)|يوتيوب(?:\s+شورتس?)?|فيديو(?:\s+youtube)?|فيديو\s+يوتيوب|عنوان\s+الفيديو\s+غير\s+متاح)$/i.test(title)
}

async function fetchYouTubeOEmbed(videoId) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 4500)
  try {
    const videoUrl = 'https://www.youtube.com/watch?v=' + encodeURIComponent(videoId)
    const endpoint = 'https://www.youtube.com/oembed?format=json&url=' + encodeURIComponent(videoUrl)
    const response = await fetch(endpoint, {
      headers: { 'User-Agent': YT_HEADERS['User-Agent'], Accept: 'application/json' },
      signal: controller.signal,
    })
    if (!response.ok) return null
    const data = await response.json()
    const title = decodeYouTubeText(data?.title || '').trim()
    if (!isUsableYouTubeTitle(title)) return null
    return { title, author: decodeYouTubeText(data?.author_name || '').trim() }
  } catch (error) {
    console.warn('[YouTube:oEmbed] Metadata fallback failed:', error?.message || error)
    return null
  } finally {
    clearTimeout(timer)
  }
}

function extractHtmlMetaContent(html, key) {
  const tags = String(html || '').match(/<meta\b[^>]*>/gi) || []
  for (const tag of tags) {
    const keyMatch = tag.match(/(?:property|name)\s*=\s*["']([^"']+)["']/i)
    if (!keyMatch || keyMatch[1].toLowerCase() !== String(key).toLowerCase()) continue
    const contentMatch = tag.match(/content\s*=\s*["']([^"']*)["']/i)
    if (contentMatch) return decodeYouTubeText(contentMatch[1])
  }
  return ''
}

function extractYouTubePlayerResponse(html) {
  return parseEmbeddedJsonAfterKey(html, 'ytInitialPlayerResponse', '{')
    || parseEmbeddedJsonAfterKey(html, 'playerResponse', '{')
    || null
}

function mapYouTubeCaptionTracks(html, playerResponse) {
  const rendererTracks = playerResponse?.captions?.playerCaptionsTracklistRenderer?.captionTracks
  const parsedTracks = Array.isArray(rendererTracks)
    ? rendererTracks
    : parseEmbeddedJsonAfterKey(html, '"captionTracks"', '[')
  if (!Array.isArray(parsedTracks)) return []
  return parsedTracks
    .filter(track => track?.baseUrl && track?.languageCode)
    .map(track => ({
      lang: String(track.languageCode),
      name: track.name?.simpleText || track.name?.runs?.map(run => run.text || '').join('') || track.languageCode,
      url: decodeYouTubeText(track.baseUrl),
      kind: track.kind || '',
      vssId: track.vssId || '',
    }))
}

// ════════════════════════════════════════════════════════════════════════════
// scrapeYouTubePage — primary metadata + captions extraction
// Fetches the watch page HTML and extracts: title, description, channel,
// views, keywords, and captionTracks URLs — all from og/meta tags + JSON
// ════════════════════════════════════════════════════════════════════════════
async function scrapeYouTubePage(videoId) {
  try {
    const ctrl = new AbortController()
    const t = setTimeout(() => ctrl.abort(), 14000)
    const r = await fetch(`https://www.youtube.com/watch?v=${videoId}`, {
      headers: YT_HEADERS,
      signal: ctrl.signal,
    })
    clearTimeout(t)
    if (!r.ok) return null
    const html = await r.text()
    if (!html || html.length < 5000) return null

    // ── og: meta tags (always present) ─────────────────────────────────
    const ogTitle = extractHtmlMetaContent(html, 'og:title')
      || decodeYouTubeText(html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] || '')
    const ogDesc = extractHtmlMetaContent(html, 'og:description')

    const channel   = html.match(/"ownerChannelName":"([^"]+)"/)?.[1]
      || html.match(/"author":"([^"]+)"/)?.[1]
      || html.match(/<link itemprop="name" content="([^"]+)">/)?.[1]
      || ''

    // ── Views ──────────────────────────────────────────────────────────
    const viewsRaw  = html.match(/"viewCount":"([^"]+)"/)?.[1]
      || html.match(/"views":{"simpleText":"([^"]+)"/)?.[1]
      || '0'
    const views = parseInt(viewsRaw.replace(/\D/g, ''), 10) || 0

    // ── Duration ───────────────────────────────────────────────────────
    const lengthStr = html.match(/"lengthSeconds":"([^"]+)"/)?.[1] || '0'
    const duration  = parseInt(lengthStr, 10) || 0

    // ── Published date ─────────────────────────────────────────────────
    const published = html.match(/"publishDate":"([^"]+)"/)?.[1]
      || html.match(/"uploadDate":"([^"]+)"/)?.[1]
      || ''

    // ── Keywords ───────────────────────────────────────────────────────
    const kwRaw = html.match(/<meta name="keywords" content="([^"]+)"/)?.[1] || ''
    const keywords  = kwRaw ? kwRaw.split(',').map(k => k.trim()).filter(Boolean).slice(0, 12) : []

    // ── Full description and captions from the structured player response ──
    const playerResponse = extractYouTubePlayerResponse(html)
    const playerDetails = playerResponse?.videoDetails || {}
    const title = decodeYouTubeText(playerDetails.title || ogTitle).trim()
    const description = decodeYouTubeText(playerDetails.shortDescription || ogDesc).slice(0, 2000)
    const captionTracks = mapYouTubeCaptionTracks(html, playerResponse)

    // ── Thumbnail ──────────────────────────────────────────────────────
    const thumbnail = `https://i.ytimg.com/vi/${videoId}/maxresdefault.jpg`

    console.log(`[YouTube:scrape] ✅ ${videoId} — "${ogTitle.slice(0, 60)}" ch="${channel}" views=${views} caps=${captionTracks.length}`)

    return {
      id: videoId,
      title,
      description,
      author: channel,
      duration,
      views,
      published,
      thumbnail,
      keywords,
      url: `https://www.youtube.com/watch?v=${videoId}`,
      captionTracks,
    }
  } catch (err) {
    console.warn(`[YouTube:scrape] Failed for ${videoId}:`, err.message)
    return null
  }
}

// ── Fetch free YouTube captions; prefer Arabic auto/manual translation ─────
async function fetchCaptionsFromTracks(tracks = []) {
  const priority = ['ar', 'en', 'fr']
  const sorted = [
    ...priority.flatMap(lang => tracks.filter(t => String(t.lang || '').toLowerCase().startsWith(lang))),
    ...tracks.filter(t => !priority.some(p => String(t.lang || '').toLowerCase().startsWith(p))),
  ]
  const attempts = sorted.slice(0, 5).map(async track => {
    const originalUrl = new URL(track.url)
    const translatedUrl = new URL(track.url)
    translatedUrl.searchParams.set('tlang', 'ar')
    translatedUrl.searchParams.set('fmt', 'json3')
    originalUrl.searchParams.set('fmt', 'json3')
    const candidates = String(track.lang || '').toLowerCase().startsWith('ar')
      ? [{ url: originalUrl, translated: false }]
      : [{ url: translatedUrl, translated: true }, { url: originalUrl, translated: false }]
    let lastError = null
    for (const candidate of candidates) {
      const ctrl = new AbortController()
      const timer = setTimeout(() => ctrl.abort(), 5500)
      try {
        const response = await fetch(candidate.url.toString(), {
          headers: { 'User-Agent': YT_HEADERS['User-Agent'] },
          signal: ctrl.signal,
        })
        if (!response.ok) throw new Error('Caption request failed (' + response.status + ')')
        const data = await response.json().catch(() => null)
        if (!data?.events) throw new Error('No JSON3 caption events')
        const text = data.events
          .filter(event => Array.isArray(event.segs))
          .map(event => event.segs.map(segment => segment.utf8 || '').join(''))
          .join(' ')
          .replace(/\s+/g, ' ')
          .trim()
        if (text.length <= 100) throw new Error('Caption track is empty')
        return {
          text: text.slice(0, 14000),
          lang: candidate.translated ? 'ar' : String(track.lang || 'und'),
          originalLang: String(track.lang || 'und'),
          name: track.name || track.lang || '',
          source: candidate.translated ? 'youtube-auto-translation' : 'youtube-captions',
        }
      } catch (error) {
        lastError = error
      } finally {
        clearTimeout(timer)
      }
    }
    throw lastError || new Error('No usable caption track')
  })
  try {
    const result = await Promise.any(attempts)
    console.log('[YouTube:captions] Got ' + result.text.length + ' chars (' + result.lang + ')')
    return result
  } catch {
    return null
  }
}

// ── Free Invidious captions fallback (WebVTT) ──────────────────────────────
async function fetchCaptionsFromInvidious(videoId) {
  const instances = INVIDIOUS_INSTANCES.slice(0, 4)
  const attempts = instances.map(async base => {
    const ctrl = new AbortController()
    const timer = setTimeout(() => ctrl.abort(), 6500)
    try {
      const endpoint = base + '/api/v1/captions/' + encodeURIComponent(videoId)
      const response = await fetch(endpoint, { signal: ctrl.signal, headers: { 'User-Agent': 'DZ-GPT/2.0', Accept: 'application/json' } })
      if (!response.ok) throw new Error('Invidious captions list HTTP ' + response.status)
      const data = await response.json()
      const tracks = Array.isArray(data && data.captions) ? data.captions : []
      const priority = ['ar', 'en', 'fr']
      const track = priority.map(lang => tracks.find(t => String(t.languageCode || '').toLowerCase().startsWith(lang))).find(Boolean) || tracks[0]
      if (!track) throw new Error('No Invidious caption tracks')
      const lang = String(track.languageCode || 'und')
      const captionUrl = base + '/api/v1/captions/' + encodeURIComponent(videoId) + '?lang=' + encodeURIComponent(lang)
      const captionResponse = await fetch(captionUrl, { signal: ctrl.signal, headers: { 'User-Agent': 'DZ-GPT/2.0', Accept: 'text/vtt,text/plain,*/*' } })
      if (!captionResponse.ok) throw new Error('Invidious VTT HTTP ' + captionResponse.status)
      const vtt = await captionResponse.text()
      const transcript = vtt.replace(/^WEBVTT[^\n]*\n/i, '').split(/\n\s*\n/).map(block => {
        const lines = block.split('\n').map(line => line.trim())
        const time = lines.find(line => /\d{2}:\d{2}(?::\d{2})?[.,]\d+\s+-->/.test(line))
        const content = lines.filter(line => line && line !== time && !/^NOTE|^STYLE|^REGION/.test(line) && !/^\d+$/.test(line)).join(' ').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s+/g, ' ').trim()
        if (!content) return ''
        const stamp = time ? time.split('-->')[0].trim() : ''
        return stamp ? '[' + stamp + '] ' + content : content
      }).filter(Boolean).join(' ').trim()
      if (transcript.length < 100) throw new Error('Invidious transcript too short')
      return { text: transcript.slice(0, 14000), lang, originalLang: lang, name: track.label || lang, source: 'invidious' }
    } finally { clearTimeout(timer) }
  })
  try {
    const result = await Promise.any(attempts)
    console.log('[YouTube:captions] Invidious fallback supplied ' + result.text.length + ' transcript characters (' + result.lang + ')')
    return result
  } catch { return null }
}

// Translate non-Arabic captions using the existing DZ Agent AI router only.
// No external translation API, paid key, or separate provider is introduced.
async function translateTranscriptToArabic(text, lang, aiGenerate) {
  const transcript = String(text || '').trim()
  if (!transcript) return { text: '', translated: false }
  const letters = [...transcript].filter(char => /[A-Za-z]/.test(char) || (char.charCodeAt(0) >= 0x0600 && char.charCodeAt(0) <= 0x06FF))
  const arabicLetters = [...transcript].filter(char => char.charCodeAt(0) >= 0x0600 && char.charCodeAt(0) <= 0x06FF)
  if ((lang && String(lang).toLowerCase().startsWith('ar')) || (letters.length && arabicLetters.length / letters.length > 0.18)) {
    return { text: transcript, translated: false }
  }
  if (typeof aiGenerate !== 'function') return { text: transcript, translated: false }
  try {
    const result = await aiGenerate({
      messages: [
        { role: 'system', content: 'أنت مترجم محترف. ترجم التفريغ التالي إلى العربية ترجمة أمينة كاملة، مع الحفاظ على الأسماء والأرقام والتوقيتات وترتيب الكلام. لا تلخص ولا تضف أي معلومة. أخرج الترجمة فقط.' },
        { role: 'user', content: transcript.slice(0, 11000) },
      ],
      query: 'ترجمة تفريغ فيديو إلى العربية',
      max_tokens: 2600,
    })
    const translated = String(result?.content || '').trim()
    if (!isAiRouterLastResort(result) && translated.length >= Math.min(80, transcript.length * 0.25)) {
      return { text: translated.slice(0, 14000), translated: true }
    }
  } catch (error) {
    console.warn('[YouTube:captions] Free in-router Arabic translation failed:', error?.message || error)
  }
  return { text: transcript, translated: false }
}

// ── Invidious fallback for metadata (when page scrape fails) ──────────────
async function fetchVideoMetaInvidious(videoId) {
  for (const base of INVIDIOUS_INSTANCES) {
    try {
      const ctrl = new AbortController()
      const t = setTimeout(() => ctrl.abort(), 5000)
      const r = await fetch(
        `${base}/api/v1/videos/${encodeURIComponent(videoId)}?fields=title,description,author,lengthSeconds,viewCount,publishedText,thumbnails`,
        { signal: ctrl.signal, headers: { 'User-Agent': 'DZ-GPT/2.0', Accept: 'application/json' } }
      )
      clearTimeout(t)
      if (!r.ok) continue
      const ct = r.headers.get('content-type') || ''
      if (!ct.includes('json')) continue
      const d = await r.json()
      if (!isUsableYouTubeTitle(d?.title)) continue
      return {
        id: videoId,
        title: d.title || '',
        description: (d.description || '').slice(0, 2000),
        author: d.author || '',
        duration: d.lengthSeconds || 0,
        views: d.viewCount || 0,
        published: d.publishedText || '',
        thumbnail: d.thumbnails?.[0]?.url || `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
        keywords: [],
        url: `https://www.youtube.com/watch?v=${videoId}`,
        captionTracks: [],
      }
    } catch {}
  }
  return null
}

// ── Search via Invidious API (fallback for youtube-sr) ────────────────────
async function searchInvidious(query, limit = 8) {
  const encoded = encodeURIComponent(query)
  for (const base of INVIDIOUS_INSTANCES) {
    try {
      const ctrl = new AbortController()
      const t = setTimeout(() => ctrl.abort(), 8000)
      const r = await fetch(`${base}/api/v1/search?q=${encoded}&type=video&page=1`, {
        signal: ctrl.signal,
        headers: { 'User-Agent': 'DZ-GPT/2.0', Accept: 'application/json' },
      })
      clearTimeout(t)
      if (!r.ok) continue
      const ct = r.headers.get('content-type') || ''
      if (!ct.includes('json')) continue
      const data = await r.json()
      if (!Array.isArray(data) || !data.length) continue
      console.log(`[YouTube:Invidious] Search OK via ${base} — ${data.length} results`)
      return data.slice(0, limit).map(v => ({
        id: v.videoId || '',
        title: v.title || '',
        url: `https://www.youtube.com/watch?v=${v.videoId}`,
        thumbnail: v.videoThumbnails?.[0]?.url || `https://i.ytimg.com/vi/${v.videoId}/hqdefault.jpg`,
        duration: v.lengthSeconds ? Number(v.lengthSeconds) : 0,
        views: v.viewCount || 0,
        channel: v.author || '',
        description: (v.description || '').slice(0, 200),
      })).filter(v => v.id && v.title)
    } catch (e) {
      console.warn(`[YouTube:Invidious] ${base} failed:`, e.message)
    }
  }
  return []
}

// ── Clean thumbnail URL — strip expiring sqp/rs signed params ────────────
function cleanThumb(id, rawUrl) {
  // Always use the stable public hqdefault URL (no expiring sqp/rs params)
  return `https://i.ytimg.com/vi/${id}/hqdefault.jpg`
}

// ── Search YouTube (youtube-sr primary → Invidious fallback) ──────────────
async function searchYouTube(query, limit = 8) {
  const results = []
  const seen = new Set()
  const addResults = (items = []) => {
    for (const item of items) {
      if (!item?.id || !item?.title || seen.has(item.id)) continue
      seen.add(item.id)
      results.push({
        ...item,
        url: item.url || `https://www.youtube.com/watch?v=${item.id}`,
        thumbnail: cleanThumb(item.id, item.thumbnail),
      })
      if (results.length >= limit) break
    }
  }

  try {
    const raw = await YouTube.search(query, { limit, type: 'video', safeSearch: false })
    const mapped = (Array.isArray(raw) ? raw : []).map(v => ({
      id: v.id || '',
      title: v.title || '',
      url: `https://www.youtube.com/watch?v=${v.id}`,
      thumbnail: cleanThumb(v.id, v.thumbnail?.url || v.thumbnails?.[0]?.url),
      duration: v.duration ? Math.floor(v.duration / 1000) : 0,
      views: v.views || 0,
      channel: v.channel?.name || v.author?.name || '',
      description: (v.description || '').slice(0, 200),
    })).filter(v => v.id && v.title)
    addResults(mapped)
    if (results.length >= limit) {
      console.log(`[YouTube:search] youtube-sr OK — ${results.length} results for "${query}"`)
      return results.slice(0, limit)
    }
  } catch (err) {
    console.warn('[YouTube:search] youtube-sr failed:', err.message)
  }

  if (results.length < limit) {
    console.log(`[YouTube:search] Topping up with Invidious for "${query}"`)
    const inv = await searchInvidious(query, limit)
    addResults(inv)
  }

  if (results.length < limit) {
    console.log(`[YouTube:search] Topping up with Jina reader for "${query}"`)
    const jinaResults = await searchYouTubeViaJina(query, limit)
    addResults(jinaResults)
  }

  if (!results.length) console.error(`[YouTube:search] All methods failed for "${query}"`)
  return results.slice(0, limit)
}

// ── Jina reader fallback — scrapes YouTube search page via r.jina.ai ──────
async function searchYouTubeViaJina(query, limit = 8) {
  try {
    const encoded = encodeURIComponent(query)
    const jinaUrl = `https://r.jina.ai/https://www.youtube.com/results?search_query=${encoded}`
    const ctrl = new AbortController()
    const t = setTimeout(() => ctrl.abort(), 12000)
    const r = await fetch(jinaUrl, {
      signal: ctrl.signal,
      headers: { 'Accept': 'text/plain,text/markdown,*/*', 'User-Agent': 'DZ-GPT/2.0' },
    })
    clearTimeout(t)
    if (!r.ok) return []
    const md = await r.text()

    // Extract YouTube video IDs from markdown links: [title](https://www.youtube.com/watch?v=ID)
    const videoRe = /\[([^\]]+)\]\(https?:\/\/(?:www\.)?youtube\.com\/watch\?v=([\w-]{11})[^)]*\)/g
    const seen = new Set()
    const results = []
    let m
    while ((m = videoRe.exec(md)) !== null && results.length < limit) {
      const title = m[1].trim()
      const id = m[2]
      if (!id || seen.has(id) || title.length < 3) continue
      seen.add(id)
      results.push({
        id,
        title,
        url: `https://www.youtube.com/watch?v=${id}`,
        thumbnail: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
        duration: 0,
        views: 0,
        channel: '',
        description: '',
      })
    }

    if (results.length) {
      console.log(`[YouTube:Jina] OK — ${results.length} results for "${query}"`)
      return results
    }
    return []
  } catch (err) {
    console.warn('[YouTube:Jina] Failed:', err.message)
    return []
  }
}

// ── Detect the router's explicit last-resort payload (it is returned, not thrown) ──
function isAiRouterLastResort(result) {
  return result?.isLastResort === true || result?.model === 'last-resort'
    || /جميع مزودي الذكاء الاصطناعي مشغولون حالياً/.test(String(result?.content || ''))
}

function getEvidenceSentences(text, limit = 5) {
  return String(text || '')
    .replace(/\r/g, '\n')
    .split(/(?<=[.!?؟。])\s+|\n+/)
    .map(part => part.replace(/^\[[^\]]+\]\s*/, '').trim())
    .filter(part => part.length > 18)
    .slice(0, limit)
}

function buildFallbackVideoAnalysis(video, captionData = null) {
  const title = String(video?.title || 'فيديو YouTube').trim()
  const description = String(video?.description || '').trim()
  const transcript = String(captionData?.text || '').trim()
  const evidence = transcript || description
  const points = getEvidenceSentences(evidence, 5)
  const sourceLabel = transcript ? 'الترجمة النصية المستخرجة من الفيديو' : 'وصف الفيديو وبياناته'
  return [
    '### 🎬 ملخص الفيديو',
    transcript
      ? 'اعتماداً على النص المستخرج، يتناول الفيديو المحاور التالية:'
      : description
        ? 'يبدو من العنوان والوصف أن الفيديو يتناول الموضوع التالي:'
        : 'لا تتوفر حالياً إلا معلومات محدودة عن هذا الفيديو.',
    ...points.map(point => '- ' + point),
    !points.length && description ? '- ' + description.slice(0, 700) : null,
    '### 🔎 قراءة وتحليل',
    transcript
      ? 'النقاط أعلاه مستندة إلى النص المتاح، ويمكن مناقشة الأفكار والمصطلحات الواردة فيه دون افتراض مشاهد غير موصوفة.'
      : description
        ? 'يمكن فهم موضوع الفيديو ومحاوره العامة من الوصف، لكن لا يمكن تأكيد تفاصيل الشرح أو الأمثلة أو المشاهد دون تفريغ نصي.'
        : 'العنوان وحده لا يكفي لاستخلاص محتوى موثوق. يلزم وصف أطول أو ترجمة نصية لتحليل التفاصيل.',
    '> مصدر هذه القراءة: ' + sourceLabel + '. لم يتم افتراض مشاهدة لقطات غير متاحة.',
  ].filter(Boolean).join('\n\n')
}

function buildFallbackVideoDiscussion(video, question, captionText = '') {
  const title = String(video?.title || 'فيديو YouTube').trim()
  const description = String(video?.description || '').trim()
  const transcript = String(captionText || '').trim()
  const evidence = transcript || description
  const sentences = getEvidenceSentences(evidence, 18)
  const normalizedQuestion = String(question || '').toLowerCase()
  const tokens = normalizedQuestion.match(/[\p{L}\p{N}]{3,}/gu) || []
  const stopWords = new Set(['اشرح', 'لخص', 'الفيديو', 'فيديو', 'ماذا', 'كيف', 'هل', 'يمكن', 'حول', 'هذا', 'هذه', 'the', 'what', 'how', 'video', 'please'])
  const keywords = [...new Set(tokens.filter(token => !stopWords.has(token)))].slice(0, 8)
  const matched = sentences.filter(sentence => keywords.some(keyword => sentence.toLowerCase().includes(keyword))).slice(0, 4)
  const selected = matched.length ? matched : sentences.slice(0, 4)
  return [
    transcript
      ? '### 💬 مناقشة الفيديو اعتماداً على الترجمة المتاحة'
      : '### 💬 مناقشة الفيديو اعتماداً على بياناته المتاحة',
    '**الفيديو:** ' + title,
    transcript
      ? selected.length
        ? 'المقاطع النصية الأقرب إلى سؤالك:'
        : 'لم يظهر في النص المتاح مقطع يجيب مباشرة عن السؤال. وهذه أبرز النقاط المستخرجة من الترجمة:'
      : description
        ? 'الوصف يوضح موضوع الفيديو، لكنه لا يكشف كل ما قيل أو عُرض داخله.'
        : 'لا يتوفر وصف أو تفريغ؛ سأناقش دلالة العنوان وموضوعه العام بالاستناد إلى المعرفة العامة، دون افتراض تفاصيل داخل الفيديو.',
    ...selected.map(sentence => '- ' + sentence),
    !transcript && description ? '**ما يمكن استنتاجه من الوصف:** ' + description.slice(0, 900) : null,
    !transcript && !description ? '**قراءة أولية للعنوان:** يمكن توضيح خلفية الموضوع ومفاهيمه وأسئلته المحتملة، لكن لا يمكن تأكيد ما عرضه صاحب الفيديو فعلياً.' : null,
    transcript
      ? 'يمكن الاستناد إلى هذه المقاطع لمناقشة الأفكار الواردة فيها؛ أما نقطة محددة لا تظهر في النص فلا أنسبها إلى الفيديو.'
      : !description
        ? 'هذه مناقشة لموضوع العنوان وليست تلخيصاً لمحتوى الفيديو. إذا أرسل المستخدم الوصف أو نص الكلام/الترجمة، يمكن الانتقال إلى تحليل أدق.'
        : 'أستطيع شرح موضوع الفيديو العام، لكن لا أنسب إليه مشاهد أو تصريحات غير موجودة في العنوان والوصف.',
    '> مستوى الثقة مرتبط بالمصدر: الترجمة أولاً، ثم الوصف، ثم استنتاج موضوعي محدود من العنوان وحده. لا أدّعي مشاهدة المشاهد الفعلية.',
  ].filter(Boolean).join('\n\n')
}

// ── Static fallback suggestions (used when AI is unavailable) ─────────────
function buildFallbackSuggestions(video) {
  const ctx = `${video.title || ''} ${video.description || ''} ${(video.keywords || []).join(' ')}`.toLowerCase()
  if (/react|vue|python|javascript|برمجة|كود|تطوير|programming/i.test(ctx))
    return [`ما التقنيات المذكورة في الفيديو؟`, `هل توجد طريقة أحدث لنفس الموضوع؟`, `حوّل خطوات الشرح إلى دليل تنفيذ`]
  if (/ذكاء اصطناعي|ai|machine learning|gpt|llm|نموذج/i.test(ctx))
    return [`ما النماذج المذكورة في الفيديو؟`, `قارن هذا الموضوع مع أحدث تطورات الذكاء الاصطناعي`, `ما أهم مفهوم تقني في الفيديو؟`]
  if (/تاريخ|حرب|معركة|ثورة|history|war|battle/i.test(ctx))
    return [`متى وقعت هذه الأحداث؟`, `ما أسباب هذا الحدث التاريخي؟`, `ما نتائج وتداعيات هذه الأحداث؟`]
  if (/صحة|تغذية|رياضة|تمرين|health|fitness|nutrition/i.test(ctx))
    return [`هل النصائح المذكورة علمياً صحيحة؟`, `ما خطة التطبيق العملي؟`, `ما المخاطر المحتملة غير المذكورة؟`]
  if (/اقتصاد|تداول|استثمار|trading|crypto|bitcoin/i.test(ctx))
    return [`ما الاستراتيجية الرئيسية في الفيديو؟`, `ما المخاطر التي لم يذكرها الفيديو؟`, `هل هذا مناسب للمبتدئين في الاستثمار؟`]
  const topic = String(video.title || '').trim().slice(0, 72)
  return [
    topic ? 'ما الفكرة الأساسية حول: ' + topic + '؟' : 'ما الفكرة الأساسية لموضوع الفيديو؟',
    'ما أهم المفاهيم التي ينبغي فهمها في هذا الموضوع؟',
    'ما التطبيقات العملية لهذا الموضوع؟',
    'ما أبرز الأسئلة أو الجوانب التي تستحق التعمق؟',
  ]
}

// ── Build AI-powered contextual suggestions from video title + description ──
async function buildAISuggestions(video, aiGenerate, metadataOnly = false) {
  const title = (video.title || '').trim()
  const desc  = (video.description || '').slice(0, 600).trim()
  const kw    = (video.keywords || []).slice(0, 6).join(', ')

  if (!aiGenerate || !title) return buildFallbackSuggestions(video)

  const prompt = [
    `أنت مساعد يولّد أسئلة متابعة ذكية ومحددة حول موضوع فيديو YouTube.`,
    metadataOnly
      ? `تنبيه مهم: لم تتوفر ترجمة أو تفريغ للفيديو. اعتمد حصراً على العنوان والوصف والكلمات المفتاحية أدناه، ولا توحِ بأنك تعرف تفاصيل المشاهد أو الحوار.`
      : `يمكنك الاستفادة من بيانات الفيديو ونصه المتاح، مع عدم اختراع تفاصيل غير موجودة في الأدلة.`,
    ``,
    `## بيانات الفيديو`,
    `- العنوان: ${title}`,
    kw ? `- الكلمات المفتاحية: ${kw}` : null,
    desc ? `- الوصف: ${desc}` : null,
    ``,
    `## مهمتك`,
    `اقترح بالضبط 4 أسئلة متابعة قصيرة ومفيدة تفتح نقاشاً حقيقياً حول موضوع هذا الفيديو تحديداً.`,
    metadataOnly
      ? `اجعل الأسئلة قابلة للإجابة انطلاقاً من الموضوع العام والعنوان والوصف والمعرفة العامة الموثوقة؛ لا تسأل عن مشاهد أو تصريحات أو خطوات قيلت داخل الفيديو لأن التفريغ غير متاح.`
      : `اجعل الأسئلة مرتبطة بالنقاط التي يدعمها النص أو الوصف، ولا تنسب للفيديو معلومة غير مثبتة.`,
    `- الأسئلة مباشرة ومحددة، وتستهدف الفهم والتفسير والأسباب والتطبيقات والمقارنة عند ملاءمتها للموضوع.`,
    `- لا تذكر عبارات عامة مثل "هل الفيديو مناسب للمبتدئين" أو "ما الجمهور المستهدف" أو "قارن مع محتوى مشابه".`,
    `- اكتب كل سؤال في سطر منفصل يبدأ بـ "-".`,
    `- الأسئلة بالعربية، قصيرة (لا تتجاوز 10 كلمات).`,
    `- مثال: إذا كان العنوان "الحرب على الخليج" فالأسئلة: متى اندلعت حرب الخليج؟ / من هي الأطراف المتنازعة؟ / ما أسباب الحرب؟ / ما نتائج حرب الخليج؟`,
    ``,
    `أجب فقط بالأسئلة الأربعة، لا إضافات.`,
  ].filter(Boolean).join('\n')

  try {
    const result = await Promise.race([
      aiGenerate({ messages: [{ role: 'user', content: prompt }], max_tokens: 200 }),
      new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 6000)),
    ])

    if (isAiRouterLastResort(result)) return buildFallbackSuggestions(video)

    const raw = (result?.content || '').trim()
    const suggestions = raw
      .split('\n')
      .map(l => l.replace(/^[-–•*\d.)\s]+/, '').trim())
      .filter(l => l.length > 4 && l.length < 120)
      .slice(0, 4)

    if (suggestions.length >= 2) {
      console.log(`[YouTube Insight] AI suggestions generated: ${suggestions.length}`)
      return suggestions
    }
  } catch (err) {
    console.warn(`[YouTube Insight] AI suggestions failed (${err.message}), using fallback`)
  }

  return buildFallbackSuggestions(video)
}

// ── Build rich AI analysis prompt ─────────────────────────────────────────
function buildAnalysisPrompt(video, captionData) {
  const hasCaptions = captionData && captionData.text && captionData.text.length > 50
  const hasDesc = video.description && video.description.length > 30
  const hasKeywords = video.keywords && video.keywords.length > 0

  const noCaptionsInstruction = hasDesc
    ? 'لا تتوفر ترجمة أو تفريغ موثوق للفيديو. يمكنك تلخيص موضوع الفيديو من العنوان والوصف فقط، لكن لا تنسب أي معلومة أو مشهد أو تصريح إلى الفيديو ما لم يظهر في البيانات المتاحة. وضّح للمستخدم أن التحليل محدود بالعنوان والوصف.'
    : 'لا يتوفر نص أو وصف كافٍ للتحقق من محتوى الفيديو. لا تخمّن تفاصيله ولا تدّعِ مشاهدته. اطلب من المستخدم توفير رابط بديل أو نص/ترجمة الفيديو، مع ذكر أن البيانات الحالية غير كافية.';

  const lines = [
    `أنت DZ Agent — محلّل فيديوهات خبير. مهمتك تقديم ملخص عميق ومفيد فعلاً للمستخدم.`,
    ``,
    `## بيانات الفيديو`,
    `- **العنوان:** ${video.title}`,
    video.author ? `- **القناة:** ${video.author}` : null,
    video.duration > 0 ? `- **المدة:** ${fmtDuration(video.duration)}` : null,
    video.views > 0 ? `- **المشاهدات:** ${Number(video.views).toLocaleString('ar-DZ')}` : null,
    video.published ? `- **التاريخ:** ${video.published}` : null,
    hasKeywords ? `- **الكلمات المفتاحية:** ${video.keywords.slice(0, 8).join(', ')}` : null,
    ``,
    hasDesc ? `## وصف الفيديو\n${video.description.slice(0, 1200)}` : null,
    hasCaptions ? `## نص مقتطف من الفيديو (${captionData.name || captionData.lang})\n${captionData.text.slice(0, 10000)}` : null,
    ``,
    `## مهمتك`,
    hasCaptions
      ? `لديك نص حقيقي مستخرج من الفيديو — استخدمه لتقديم تحليل دقيق وتفصيلي.`
      : noCaptionsInstruction,
    ``,
    `قدّم الإجابة بهذا الهيكل:`,
    ``,
    `### 🎬 ملخص الفيديو`,
    hasCaptions
      ? `(3-5 جمل تشرح المحتوى الفعلي بناءً على النص المستخرج)`
      : `(اشرح بـ3-5 جمل ما يتناوله هذا الفيديو — استنِد على العنوان والوصف ومعرفتك بالموضوع، لا تكتفِ بإعادة صياغة العنوان)`,
    ``,
    `### 💡 أبرز ما يحتويه الفيديو`,
    `- نقطة محددة وذات قيمة`,
    `- نقطة ثانية`,
    `- نقطة ثالثة`,
    `- نقطة رابعة (إن وجد)`,
    ``,
    `### 🎯 من يستفيد من هذا الفيديو؟`,
    `(مبتدئ / متوسط / متقدم — ومن هم تحديداً)`,
    ``,
    `### ✅ لماذا يستحق المشاهدة؟`,
    `(جملة أو اثنتان تقنعان المستخدم بقيمة الفيديو)`,
    ``,
    `### 📊 التقييم`,
    `(★★★★☆ مثلاً + جملة تقييمية مختصرة)`,
    ``,
    !hasCaptions ? `> ℹ️ الملخص مبني على العنوان والوصف ومعرفة DZ Agent بهذا المجال.` : null,
    ``,
    `أجب بالعربية. ابدأ مباشرةً. لا مقدمات ولا تكرار للتعليمات.`,
  ].filter(l => l !== null).join('\n')

  return lines
}

// ═══════════════════════════════════════════════════════════════════════════
// handleYouTubeInput — Entry point: URL analysis OR keyword search
// ═══════════════════════════════════════════════════════════════════════════
export async function handleYouTubeInput(urlOrQuery, opts = {}) {
  const { aiGenerate, preloadedMeta, noSuggestions, metadataOnly = false } = opts

  // ── URL Mode ─────────────────────────────────────────────────────────────
  if (isYtUrl(urlOrQuery)) {
    const videoId = extractVideoId(urlOrQuery)
    if (!videoId) {
      return { flow: 'url', message: '⚠️ لم أتمكن من استخراج معرّف الفيديو من الرابط.' }
    }

    console.log(`[YouTube Insight] URL mode — videoId: ${videoId} preloaded=${!!preloadedMeta?.title}`)

    // ── 1. Get metadata: scrape YouTube page (primary) → Invidious (fallback) ──
    let video = await scrapeYouTubePage(videoId)
    // YouTube's public oEmbed endpoint is a separate title/author source. It
    // repairs missing/generic titles even when the watch-page scrape is partial.
    let oEmbedMeta = null
    if (!video || !isUsableYouTubeTitle(video.title)) {
      oEmbedMeta = await fetchYouTubeOEmbed(videoId)
    }
    if (!video || !isUsableYouTubeTitle(video.title)) {
      console.log(`[YouTube Insight] Page metadata missing/generic, trying Invidious for ${videoId}`)
      const invidiousMeta = await fetchVideoMetaInvidious(videoId)
      if (invidiousMeta && isUsableYouTubeTitle(invidiousMeta.title)) {
        video = video
          ? { ...invidiousMeta, ...video, title: invidiousMeta.title, author: video.author || invidiousMeta.author,
              description: video.description || invidiousMeta.description,
              duration: video.duration || invidiousMeta.duration,
              views: video.views || invidiousMeta.views,
              captionTracks: video.captionTracks?.length ? video.captionTracks : invidiousMeta.captionTracks }
          : invidiousMeta
      }
    }
    // Render's yt-dlp metadata endpoint is the final provider fallback. It is
    // injected by the Worker so credentials remain server-side and never enter
    // this shared controller or the browser bundle.
    if ((!video || !isUsableYouTubeTitle(video.title)) && typeof opts.renderMetadata === 'function') {
      try {
        const renderMeta = await opts.renderMetadata(`https://www.youtube.com/watch?v=${videoId}`)
        if (renderMeta && isUsableYouTubeTitle(renderMeta.title)) {
          video = {
            ...(video || {}),
            id: videoId,
            title: renderMeta.title,
            description: video?.description || String(renderMeta.description || '').slice(0, 2000),
            author: video?.author || renderMeta.author || '',
            duration: video?.duration || Number(renderMeta.duration) || 0,
            views: video?.views || Number(renderMeta.views) || 0,
            published: video?.published || '',
            keywords: video?.keywords || [],
            thumbnail: video?.thumbnail || renderMeta.thumbnail || `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
            url: `https://www.youtube.com/watch?v=${videoId}`,
            captionTracks: video?.captionTracks || [],
          }
          console.log(`[YouTube Insight] Render metadata fallback resolved title for ${videoId}`)
        }
      } catch (error) {
        console.warn('[YouTube Insight] Render metadata fallback failed:', error?.message || error)
      }
    }

    // Last resort: use preloaded metadata from search results card (if available),
    // or fall back to bare minimum so we can still generate an AI summary from the title
    if (!video) {
      if (isUsableYouTubeTitle(preloadedMeta?.title)) {
        console.log(`[YouTube Insight] Using preloaded meta for ${videoId}: "${preloadedMeta.title}"`)
        video = {
          id: videoId,
          title: preloadedMeta.title,
          description: preloadedMeta.description || '',
          author: preloadedMeta.channel || '',
          duration: preloadedMeta.duration || 0,
          views: preloadedMeta.views || 0,
          published: '',
          keywords: [],
          thumbnail: preloadedMeta.thumbnail || `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
          url: `https://www.youtube.com/watch?v=${videoId}`,
          captionTracks: [],
        }
      } else {
        video = {
          id: videoId, title: 'فيديو YouTube', description: '', author: '',
          duration: 0, views: 0, published: '', keywords: [],
          thumbnail: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
          url: `https://www.youtube.com/watch?v=${videoId}`,
          captionTracks: [],
        }
      }
    } else {
      if (!isUsableYouTubeTitle(video.title) && isUsableYouTubeTitle(preloadedMeta?.title)) {
        video.title = preloadedMeta.title
      }
      if (preloadedMeta?.description && (!video.description || video.description.length < preloadedMeta.description.length)) {
        // Enrich scraped data with preloaded description if it's longer
        video.description = preloadedMeta.description
      }
    }

    // Apply oEmbed after all fallback objects have been created as well.
    // This is what prevents the generic placeholder from reaching the preview.
    if (oEmbedMeta && video) {
      if (!isUsableYouTubeTitle(video.title)) video.title = oEmbedMeta.title
      if (!video.author) video.author = oEmbedMeta.author
    }
    // Never expose YouTube's generic page chrome as if it were the video's title.
    if (!isUsableYouTubeTitle(video.title)) video.title = 'عنوان الفيديو غير متاح'

    // A pasted URL alone shows a preview; defer captions and AI until the user chooses.
    if (metadataOnly) {
      const message = [
        `🎬 **${video.title}**`,
        video.author ? `📺 ${video.author}` : null,
        video.duration > 0 ? `⏱️ ${fmtDuration(video.duration)}` : null,
        'اختر الإجراء الذي تريده أسفل معاينة الفيديو.',
      ].filter(Boolean).join('\n');
      return { flow: 'url', message, video: { ...video, captionTracks: undefined }, suggestions: [], captionText: null, captionNote: null };
    }

    // ── 2. Get captions from extracted tracks ────────────────────────────
    let captionData = null
    if (video.captionTracks && video.captionTracks.length > 0) {
      captionData = await fetchCaptionsFromTracks(video.captionTracks)
    }
    if (!captionData) captionData = await fetchCaptionsFromInvidious(videoId)
    const captionNote = !captionData
      ? 'لا تتوفر ترجمة — هذا الملخص محدود بالعنوان والوصف ولا يمثل مشاهدة فعلية لمحتوى الفيديو.'
      : null

    // ── 3. AI analysis ───────────────────────────────────────────────────
    let analysisText = ''
    if (aiGenerate) {
      try {
        const prompt = buildAnalysisPrompt(video, captionData)
        const result = await aiGenerate({
          messages: [{ role: 'user', content: prompt }],
          query: video.title,
          max_tokens: 1400,
        })
        analysisText = isAiRouterLastResort(result) ? buildFallbackVideoAnalysis(video, captionData) : (result?.content || buildFallbackVideoAnalysis(video, captionData))
      } catch (err) {
        console.error('[YouTube Insight] AI analysis error:', err.message)
        analysisText = buildFallbackVideoAnalysis(video, captionData)
      }
    } else {
      analysisText = buildFallbackVideoAnalysis(video, captionData)
    }

    const analysis = {
      summary: analysisText,
      title: video.title,
      channel: video.author,
      duration: fmtDuration(video.duration),
      views: video.views,
    }

    const suggestions = noSuggestions ? [] : await buildAISuggestions(video, aiGenerate)

    const message = [
      `🎬 **${video.title}**`,
      video.author ? `📺 ${video.author}` : null,
      [
        video.duration > 0 ? `⏱️ ${fmtDuration(video.duration)}` : null,
        video.views > 0 ? `👁️ ${Number(video.views).toLocaleString('ar-DZ')} مشاهدة` : null,
      ].filter(Boolean).join(' · ') || null,
      ``,
      analysisText,
      captionNote ? `\n> ℹ️ ${captionNote}` : null,
    ].filter(l => l !== null).join('\n')

    return {
      flow: 'url',
      message,
      video: { ...video, captionTracks: undefined },
      analysis,
      suggestions,
      captionText: captionData?.text || null,
      captionNote,
    }
  }

  // ── Search Mode ──────────────────────────────────────────────────────────
  const searchQuery = urlOrQuery
    .replace(/^\s*(?:(?:ابحث|بحث)\s+(?:(?:لي|لنا)\s+)?(?:عن\s+)?|جيبلي\s+|عطيني\s+|شرحلي\s+|شوفلي\s+|حبيت\s+نشوف\s+)/i, '')
    .replace(/^\s*(?:عن|على)\s+/i, '')
    .replace(/^\s*(?:بالفيديو|بالفيديوهات|فيديو\s+(?:عن|حول|بخصوص)|يوتيوب|يوتيب)\s*/i, '')
    .replace(/^\s*(?:فيديوهات?|الفيديوهات?)\s+(?:(?:عن|حول|بخصوص)\s+)?/i, '')
    .replace(/\s+(?:على\s+)?(?:يوتيوب|يوتيب)\s*$/i, '')
    .replace(/\s+/g, ' ').trim()
    || urlOrQuery

  console.log(`[YouTube Insight] Search mode — query: "${searchQuery}"`)
  const results = await searchYouTube(searchQuery, 8)

  if (!results.length) {
    return {
      flow: 'search',
      message: `🔍 لم أجد نتائج لـ **"${searchQuery}"** على YouTube. جرب كلمات أخرى.`,
      results: [],
      suggestions: [
        `ابحث عن "${searchQuery} شرح"`,
        `ابحث عن "${searchQuery} tutorial"`,
        `ابحث عن "${searchQuery} للمبتدئين"`,
      ],
    }
  }

  const suggestions = [
    `شرح لي الفيديو الأول`,
    `حلّل الفيديو الثاني`,
    `أي فيديو تنصحني به؟`,
    `ابحث عن "${searchQuery} للمبتدئين"`,
  ]

  return {
    flow: 'search',
    message: `🔍 وجدت **${results.length} فيديوهات** عن **"${searchQuery}"** — اختر فيديو لتحليله:`,
    results,
    suggestions,
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// handleVideoDiscussion — Answer questions about an active video
// ═══════════════════════════════════════════════════════════════════════════
export async function handleVideoDiscussion(youtubeContext, question, history = [], aiGenerate, options = {}) {
  const source = youtubeContext || {}
  const videoId = source.id || extractVideoId(source.url || '')

  if (!videoId) {
    return { reply: '⚠️ لا يوجد فيديو نشط للنقاش. أرسل رابط YouTube أولاً.', quickSuggestions: [] }
  }

  console.log(`[YouTube Discussion] videoId=${videoId} question="${question?.slice(0, 60)}"`)

  let metadata = null
  if (!source.captionText || !Array.isArray(source.captionTracks) || !source.captionTracks.length || !source.description || !(source.channel || source.author)) {
    metadata = await scrapeYouTubePage(videoId)
    if (!metadata && (!source.description || !(source.channel || source.author))) {
      metadata = await fetchVideoMetaInvidious(videoId)
    }
  }

  const oEmbedMeta = (!source.title || !isUsableYouTubeTitle(source.title))
    ? await fetchYouTubeOEmbed(videoId)
    : null

  // Use the same authenticated Render yt-dlp metadata fallback as the preview
  // when both the selected card and public metadata sources lack a real title.
  if (!isUsableYouTubeTitle(source.title) && !isUsableYouTubeTitle(metadata?.title) && !isUsableYouTubeTitle(oEmbedMeta?.title)
      && typeof options.renderMetadata === 'function') {
    try {
      const renderMeta = await options.renderMetadata(`https://www.youtube.com/watch?v=${videoId}`)
      if (renderMeta && isUsableYouTubeTitle(renderMeta.title)) {
        metadata = {
          ...(metadata || {}),
          id: videoId,
          title: renderMeta.title,
          author: metadata?.author || renderMeta.author || '',
          description: metadata?.description || String(renderMeta.description || '').slice(0, 2000),
          duration: metadata?.duration || Number(renderMeta.duration) || 0,
          views: metadata?.views || Number(renderMeta.views) || 0,
          thumbnail: metadata?.thumbnail || renderMeta.thumbnail || `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
          url: `https://www.youtube.com/watch?v=${videoId}`,
          captionTracks: metadata?.captionTracks || [],
        }
      }
    } catch (error) {
      console.warn('[YouTube Discussion] Render metadata fallback failed:', error?.message || error)
    }
  }

  const resolvedTitle = (isUsableYouTubeTitle(source.title) ? source.title : '')
    || (isUsableYouTubeTitle(metadata?.title) ? metadata.title : '')
    || oEmbedMeta?.title
    || (isUsableYouTubeTitle(metadata?.title) ? metadata.title : '')
    || 'عنوان الفيديو غير متاح'

  const video = {
    ...metadata,
    ...source,
    id: videoId,
    url: source.url || metadata?.url || `https://www.youtube.com/watch?v=${videoId}`,
    title: String(resolvedTitle).trim(),
    channel: source.channel || source.author || metadata?.author || oEmbedMeta?.author || '',
    author: source.author || source.channel || metadata?.author || '',
    description: [source.description, metadata?.description]
      .filter(value => typeof value === 'string' && value.trim())
      .sort((a, b) => b.length - a.length)[0] || '',
    duration: Number(source.duration) || Number(metadata?.duration) || 0,
    views: Number(source.views) || Number(metadata?.views) || 0,
    thumbnail: source.thumbnail || metadata?.thumbnail || `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
    captionTracks: Array.isArray(source.captionTracks) && source.captionTracks.length
      ? source.captionTracks
      : metadata?.captionTracks || [],
  }
  // Fetch captions lazily when the user actually discusses the selected video.
  // Free order: YouTube's own caption tracks (including auto-translation) → public Invidious VTT.
  let captionData = source.captionText
    ? { text: String(source.captionText), lang: source.captionLang || 'und', source: 'selected-context' }
    : null
  if (!captionData && video.captionTracks.length) {
    captionData = await fetchCaptionsFromTracks(video.captionTracks)
  }
  if (!captionData) captionData = await fetchCaptionsFromInvidious(videoId)

  const originalCaptionText = String(captionData?.text || '').trim()
  const translatedCaptions = await translateTranscriptToArabic(originalCaptionText, captionData?.lang, aiGenerate)
  const captionText = translatedCaptions.text
  const transcriptHasArabic = [...captionText].some(char => char.charCodeAt(0) >= 0x0600 && char.charCodeAt(0) <= 0x06FF)
  const captionLang = translatedCaptions.translated || transcriptHasArabic ? 'ar' : (captionData?.lang || 'und')

  const systemMsg = [
    `أنت DZ AGENT 🤖🇩🇿 — محلّل فيديوهات ذكي ومتخصص. مهمتك مناقشة هذا الفيديو وتحليله بعمق حقيقي.`,
    `## الفيديو قيد النقاش`,
    `- **العنوان الحقيقي للفيديو:** ${isUsableYouTubeTitle(video.title) ? video.title : 'غير متاح'}`,
    video.channel ? `- **القناة:** ${video.channel}` : null,
    `- لا تعتبر اسم المنصة أو كلمة YouTube عنواناً للفيديو. إذا كان العنوان غير متاح، قل ذلك ولا تستبدله باسم المنصة.`,
    `## الأدلة المتاحة — التزم بهذا الترتيب`,
    captionText
      ? `### 1) نص CC / التفريغ والترجمة ${captionLang === 'ar' ? '(بالعربية)' : '(باللغة الأصلية)'}\n> هذا نص مستخرج من مسار الترجمة المتاح، وليس تحليلاً بصرياً للمشاهد. اجعله المرجع الأول للمناقشة.\n${captionText.slice(0, 12000)}`
      : `### 1) CC / التفريغ\nلم نعثر على ترجمة أو تفريغ مجاني قابل للاستخدام.`,
    video.description
      ? `### 2) وصف الفيديو\n${video.description.slice(0, 2000)}\nاستخدم الوصف مصدراً ثانياً مكملاً، ولا تتجاهله إذا لم تتوفر الترجمة.`
      : `### 2) وصف الفيديو\nلا يوجد وصف متاح.`,
    `### 3) عنوان الفيديو — الملاذ الأخير فقط\n${video.title}\nلا تجعل العنوان المصدر الأساسي إذا توفر نص CC أو وصف. لا تعتمد عليه وحده إلا عند غياب الاثنين.`,
    captionText
      ? `\n> الترجمة/التفريغ متاح: اعتمد عليه أولاً، ثم الوصف لتوضيح السياق.`
      : video.description
        ? `\n> لا يوجد تفريغ؛ اعتمد على الوصف أولاً، والعنوان للسياق فقط. لا تنسب كلاماً أو مشاهد غير موثقة للفيديو.`
        : `\n> لا يوجد تفريغ أو وصف؛ ناقش موضوع العنوان بالمعرفة العامة فقط، وصرّح أن الاستنتاج مبني على العنوان وحده وليس وصفاً مؤكداً لمحتوى الفيديو.`,
    `## قدراتك في هذه الجلسة`,
    `- الإجابة على أسئلة حول أي جزء من الفيديو عندما يدعمه التفريغ`,
    `- شرح لحظات محددة، مع عدم تخمين ما لا يظهر في النص`,
    `- استخراج الأوامر البرمجية والأكواد المذكورة في التفريغ`,
    `- تحويل الشرح المتاح إلى خطوات تنفيذ عملية`,
    `- مقارنة التقنيات المذكورة مع أفضل الممارسات الحالية`,
    `## قواعد الإجابة`,
    `- ترتيب الأدلة الإلزامي: CC/التفريغ والترجمة أولاً، ثم وصف الفيديو، ثم العنوان وحده عند غياب المصدرين.`,
    `- إذا توفر التفريغ، ناقش محتواه الفعلي ولا تستبدله بتخمينات عن العنوان.`,
    `- إذا غاب التفريغ وبقي الوصف، ناقش موضوع الفيديو انطلاقاً من الوصف، ولا تختلق تصريحات أو مشاهد.`,
    `- إذا غاب التفريغ والوصف، ناقش موضوع العنوان وخلفيته بالمعرفة العامة وابدأ بتوضيح أن ذلك استنتاج من العنوان فقط، وليس تلخيصاً مؤكداً للفيديو.`,
    `- إذا سأل المستخدم عن مشهد أو توقيت أو تصريح لا يظهر في النص المستخرج، وضّح أن البيانات لا تكفي لتأكيده ولا تخمّن.`,
    `- ميّز دائماً بين ما ورد في المصادر وما هو استنتاج.`,
    `- أجب بالعربية الجزائرية أو الفصحى المبسطة حسب أسلوب المستخدم.`,
    `- قدّم شرحاً وافياً ومنظماً وأمثلة عملية عندما تسمح الأدلة بذلك؛ لا تكتفِ بتنبيه عدم توفر الترجمة.`,
    `- لا تستخدم غياب الترجمة ذريعة لرفض مناقشة موضوع الفيديو.`,
    `❌ لا تخترع معلومات غير موجودة في المصادر ولا تدّعِ مشاهدة المشاهد بصرياً.`,
  ].filter(Boolean).join('\n')

  const apiMessages = [
    { role: 'system', content: systemMsg },
    ...history.slice(-6),
    { role: 'user', content: question },
  ]

  let reply = ''
  try {
    const result = await aiGenerate({ messages: apiMessages, query: question, max_tokens: 1400 })
    reply = isAiRouterLastResort(result) || !result?.content ? buildFallbackVideoDiscussion(video, question, captionText) : result.content
  } catch (err) {
    console.error('[YouTube Discussion] AI error:', err.message)
    reply = buildFallbackVideoDiscussion(video, question, captionText)
  }

  const metadataOnly = !captionText
  const quickSuggestions = await buildAISuggestions(
    { title: video.title, description: video.description || '', keywords: [] },
    aiGenerate,
    metadataOnly,
  )

  return {
    reply,
    quickSuggestions,
    video: {
      id: video.id,
      url: video.url,
      title: video.title,
      channel: video.channel,
      duration: video.duration,
      views: video.views,
      thumbnail: video.thumbnail,
      description: video.description,
    },
    captionText: captionText || null,
    captionLang,
    captionSource: captionData?.source || null,
    captionNote: captionText
      ? (translatedCaptions.translated ? 'تم استخراج الترجمة المجانية وتحويلها إلى العربية لمناقشة محتوى الفيديو.' : 'تم استخراج نص الترجمة المجانية واستخدامه مرجعاً للمناقشة.')
      : video.description
        ? 'لم نعثر على ترجمة أو تفريغ مجاني؛ يمكن مناقشة الموضوع اعتماداً على العنوان والوصف والمعرفة العامة، دون ادعاء معرفة الكلام أو المشاهد.'
        : 'لم نعثر على وصف أو ترجمة؛ يمكن مناقشة موضوع العنوان بالمعرفة العامة مع التنبيه أن الاستنتاج مبني على العنوان وحده، وليس على مشاهدة محتوى الفيديو.',
  }
}
