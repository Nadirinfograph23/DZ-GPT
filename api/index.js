// deploy-trigger: 20260924-youtube-intent-routing-fix
import { callAIRouter } from '../lib/ai-router/index.js'
import { lookupStaticFact } from '../lib/static-facts.js'
import { extractYouTubeUrl, isValidYouTubeUrl, isYouTubeDownloadIntent, requestCobaltDownload } from '../lib/media/youtube-download.js'
import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts'

// Vercel serverless entry point — routes DZ Agent and the dedicated YouTube Insight API.
const DZ_SYSTEM_PROMPT = `أنت DZ Agent — مساعد ذكي جزائري متعدد المهام.
تحدث بالعربية الفصحى أو الجزائرية حسب سؤال المستخدم.
أجب بشكل مفيد، دقيق، ومختصر.`

async function youtubeAiGenerate({ messages, max_tokens }) {
  return callAIRouter(messages, { max_tokens: Math.min(Number(max_tokens) || 1400, 4096), taskHint: 'retrieval' })
}

async function handleYouTubeAnalyze(req, res) {
  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {})
    const input = String(body.url || body.query || body.text || '').trim()
    if (!input) return res.status(400).json({ ok: false, error: 'url or query is required' })
    const { handleYouTubeInput } = await import('../modules/youtube_insight_module/controller.js')
    const yt = await handleYouTubeInput(input, { aiGenerate: youtubeAiGenerate, preloadedMeta: body.preloadedMeta || null, noSuggestions: !!body.noSuggestions })
    return res.status(200).json({ ok: true, content: yt?.message || '', model: 'youtube-insight', richType: 'youtube', youtubeFlow: yt?.flow, youtubeVideo: yt?.video ? { id: yt.video.id, url: yt.video.url, title: yt.video.title, channel: yt.video.author || yt.video.channel || '', duration: yt.video.duration || 0, views: yt.video.views || 0, thumbnail: yt.video.thumbnail || '', description: yt.video.description || '', captionText: yt.captionText || null } : undefined, youtubeResults: (yt?.results || []).map(v => ({ id: v.id, url: v.url, title: v.title, channel: v.channel || '', duration: v.duration || 0, views: v.views || 0, thumbnail: v.thumbnail || '', description: v.description || '' })), youtubeAnalysis: yt?.analysis ? { ok: true, summary: yt.analysis.summary || '', captionAvailable: !!yt.captionText } : undefined, youtubeSuggestions: yt?.suggestions || [], captionText: yt?.captionText || null, captionNote: yt?.captionNote || null })
  } catch (e) { console.error('[YouTube Insight] analyze failed:', e); return res.status(502).json({ ok: false, error: e?.message || 'YouTube analysis failed' }) }
}

async function handleYouTubeDiscuss(req, res) {
  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {})
    const question = String(body.question || body.text || '').trim()
    if (!question) return res.status(400).json({ ok: false, error: 'question is required' })
    const { handleVideoDiscussion } = await import('../modules/youtube_insight_module/controller.js')
    const result = await handleVideoDiscussion(body.youtubeContext || body.video || body.context || {}, question, Array.isArray(body.history) ? body.history : [], youtubeAiGenerate)
    return res.status(200).json({ ok: true, ...result, model: 'youtube-insight' })
  } catch (e) { console.error('[YouTube Insight] discussion failed:', e); return res.status(502).json({ ok: false, error: e?.message || 'YouTube discussion failed' }) }
}

async function handleEdgeTTS(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
  if (req.method === 'OPTIONS') return res.status(200).end('')
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {})
    const text = String(body.text || '').trim()
    if (!text) return res.status(400).json({ error: 'text is required' })
    if (text.length > 8000) return res.status(413).json({ error: 'Text is too long. Maximum 8000 characters.' })

    // Restrict voice names to known Microsoft neural voices; never accept arbitrary SSML or voice identifiers.
    const voiceByLang = {
      ar: 'ar-DZ-IsmaelNeural',
      fr: 'fr-FR-HenriNeural',
      en: 'en-US-GuyNeural',
    }
    const requestedVoice = String(body.voice || '')
    const allowedVoices = new Set(['ar-DZ-IsmaelNeural', 'ar-DZ-AminaNeural', 'fr-FR-HenriNeural', 'en-US-GuyNeural'])
    const lang = String(body.lang || 'ar').slice(0, 2)
    const voice = allowedVoices.has(requestedVoice) ? requestedVoice : (voiceByLang[lang] || voiceByLang.ar)

    // Prefer the separately hosted Algerian Darija model when configured; retain Edge as fallback.
    if (lang === 'ar' && process.env.ALGERIAN_TTS_URL) {
      try {
        const controller = new AbortController()
        const timer = setTimeout(() => controller.abort(), 50000)
        try {
          const headers = { 'content-type': 'application/json', accept: 'audio/wav' }
          if (process.env.ALGERIAN_TTS_TOKEN) headers.authorization = `Bearer ${process.env.ALGERIAN_TTS_TOKEN}`
          const upstream = await fetch(new URL('/tts', process.env.ALGERIAN_TTS_URL).toString(), { method: 'POST', headers, body: JSON.stringify({ text, speaker: 'rawi' }), signal: controller.signal })
          const contentType = String(upstream.headers.get('content-type') || '').toLowerCase()
          if (upstream.ok && (contentType.includes('audio/wav') || contentType.includes('audio/x-wav'))) {
            const audio = Buffer.from(await upstream.arrayBuffer())
            if (audio.length && audio.length <= 15 * 1024 * 1024) {
              res.setHeader('Content-Type', 'audio/wav'); res.setHeader('Content-Length', String(audio.length)); res.setHeader('Cache-Control', 'private, no-store'); res.setHeader('X-DZ-TTS-Provider', 'EL-HARRACHI-Lite/rawi')
              return res.status(200).send(audio)
            }
          }
          console.warn('[TTS] Algerian model unavailable; using Edge fallback:', upstream.status)
        } finally { clearTimeout(timer) }
      } catch (error) { console.warn('[TTS] Algerian model request failed; using Edge fallback:', error?.message || error) }
    }

    const tts = new MsEdgeTTS({ connectionTimeoutMs: 10000, synthesisTimeoutMs: 45000 })
    await tts.setMetadata(voice, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3)
    const { audioStream } = tts.toStream(text, { rate: 0.94, pitch: '-1Hz' })
    const chunks = []
    for await (const chunk of audioStream) chunks.push(Buffer.from(chunk))
    const audio = Buffer.concat(chunks)
    if (!audio.length) throw new Error('Empty TTS audio')

    res.setHeader('Content-Type', 'audio/mpeg')
    res.setHeader('Content-Length', String(audio.length))
    res.setHeader('Cache-Control', 'private, no-store')
    return res.status(200).send(audio)
  } catch (err) {
    console.error('[TTS] Edge synthesis failed:', err?.message || 'unknown error')
    return res.status(502).json({ error: 'تعذر إنشاء الصوت حالياً. حاول مرة أخرى.' })
  }
}

async function handleYouTubeDownload(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
  res.setHeader('Cache-Control', 'no-store')
  if (req.method === 'OPTIONS') return res.status(204).end('')
  if (req.method !== 'POST') return res.status(405).json({ ok: false, error: 'Method not allowed' })
  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {})
    const url = String(body.url || '').trim()
    const mode = body.mode === 'audio' ? 'audio' : body.mode === 'video' ? 'video' : ''
    if (!isValidYouTubeUrl(url)) return res.status(400).json({ ok: false, error: 'رابط YouTube غير صالح.' })
    if (!mode) return res.status(400).json({ ok: false, error: 'صيغة التنزيل غير صالحة.' })
    const result = await requestCobaltDownload(url, mode)
    return res.status(200).json({ ok: true, downloadUrl: result.url, filename: result.filename, mode })
  } catch (error) {
    return res.status(502).json({ ok: false, error: error?.message || 'خدمة التنزيل غير متاحة حالياً.' })
  }
}

async function handleChat(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
  if (req.method === 'OPTIONS') return res.status(200).end('')
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })
  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body
    const messages = Array.isArray(body.messages) ? body.messages : []
    if (!messages.length) return res.status(400).json({ error: 'messages required' })
    const lastUser = [...messages].reverse().find(m => m?.role === 'user')?.content?.trim() || ''
    const lower = lastUser.toLowerCase()
    const staticAnswer = lookupStaticFact(lastUser)
    if (staticAnswer) return res.status(200).json({ content: staticAnswer, model: 'static-fact', _static: true })
    if (/ما هي قدراتك|ما يمكنك|ماذا يمكنك/.test(lower)) return res.status(200).json({ content: 'أنا DZ Agent — مساعد ذكي جزائري. أستطيع:\n- 💬 المحادثة والرد على الأسئلة\n- 🌤️ الطقس لجميع ولايات الجزائر\n- 🕌 مواقيت الصلاة\n- 📰 آخر الأخبار الجزائرية\n- 📺 البحث وتحليل فيديوهات YouTube\n- 📊 تحليل البيانات والرسوم\n- 🔍 البحث على الإنترنت\n- 📄 إنشاء وتعديل الملفات\n\nاطرح أي سؤال!', model: 'static-guard' })
    if (/من أنت|من مطورك|من صانعك/.test(lower)) return res.status(200).json({ content: 'أنا DZ Agent، مساعد ذكي مصمم خصيصاً للمستخدمين الجزائريين. أعمل على توفير معلومات دقيقة وخدمات متنوعة.', model: 'static-guard' })

    if (isYouTubeDownloadIntent(lastUser)) {
      const selectedUrl = extractYouTubeUrl(lastUser) || body.youtubeContext?.url || ''
      if (!selectedUrl) return res.status(200).json({
        content: 'أرسل رابط فيديو YouTube الذي تريد تنزيله، وسأعرض لك خياري الفيديو أو الصوت MP3.',
        model: 'youtube-download',
        richType: 'text',
      })
      if (!isValidYouTubeUrl(selectedUrl)) return res.status(200).json({
        content: 'الرابط غير صالح. أرسل رابطاً مباشراً من youtube.com أو youtu.be.',
        model: 'youtube-download',
        richType: 'text',
      })
      return res.status(200).json({
        content: 'اختر تنزيل الفيديو أو استخراج الصوت بصيغة MP3.',
        model: 'youtube-download',
        richType: 'media-download',
        mediaDownload: {
          url: selectedUrl,
          title: extractYouTubeUrl(lastUser) ? '' : String(body.youtubeContext?.title || '').slice(0, 180),
        },
      })
    }

    // Dedicated YouTube intent routing. Static/fixed answers are checked first.
    // Tutorial requests such as "شرح أدوات الفوتوشوب" must enter this flow even
    // when the user does not explicitly mention YouTube or فيديو.
    const youtubeIntent = /(?:youtube|youtu\.be|يوتيوب|يوتيب|فيديو|فيديوهات|بالفيديو|ابحث عن فيديو|حلّل الفيديو|حلل الفيديو|اشرح لي الفيديو|شرح\s+(?:.*(?:فيديو|دروس|درس|أدوات|برنامج|برامج|فوتوشوب|photoshop|excel|word|برمجة|تعلم|تعليم))|دروس\s+.+|tutorials?|how\s+to\s+.+|تعلم\s+.+|تعليم\s+.+)/i.test(lastUser)
    if (youtubeIntent) {
      try {
        const { handleYouTubeInput } = await import('../modules/youtube_insight_module/controller.js')
        const yt = await handleYouTubeInput(lastUser, { aiGenerate: youtubeAiGenerate })
        return res.status(200).json({ content: yt?.message || '', model: 'youtube-insight', richType: 'youtube', youtubeFlow: yt?.flow, youtubeVideo: yt?.video ? { id: yt.video.id, url: yt.video.url, title: yt.video.title, channel: yt.video.author || yt.video.channel || '', duration: yt.video.duration || 0, views: yt.video.views || 0, thumbnail: yt.video.thumbnail || '', description: yt.video.description || '', captionText: yt.captionText || null } : undefined, youtubeResults: (yt?.results || []).map(v => ({ id: v.id, url: v.url, title: v.title, channel: v.channel || '', duration: v.duration || 0, views: v.views || 0, thumbnail: v.thumbnail || '' })), youtubeAnalysis: yt?.analysis ? { ok: true, summary: yt.analysis.summary || '', captionAvailable: !!yt.captionText } : undefined, youtubeSuggestions: yt?.suggestions || [], captionText: yt?.captionText || null, captionNote: yt?.captionNote || null })
      } catch (e) { console.warn('[YouTube Insight] dedicated route failed:', e?.message || e) }
    }
    const result = await callAIRouter([{ role: 'system', content: DZ_SYSTEM_PROMPT }, ...messages], { max_tokens: 2048, taskHint: 'multilingual' })
    return res.status(200).json({ content: result?.content || 'عذراً، لم أتمكن من الحصول على رد الآن. يرجى المحاولة مرة أخرى.', model: result?.model || 'fallback', provider: result?.provider || undefined })
  } catch (err) { console.error('[Chat] Error:', err); return res.status(500).json({ error: 'Server error', message: err.message }) }
}

export default async function handler(req, res) {
  const url = new URL(req.url || `http://localhost${req.url}`)
  if (url.pathname === '/api/tts/edge') return handleEdgeTTS(req, res)
  if (url.pathname === '/api/youtube-download') return handleYouTubeDownload(req, res)
  if (url.pathname === '/api/youtube-insight/analyze' && req.method === 'POST') return handleYouTubeAnalyze(req, res)
  if (url.pathname === '/api/youtube-insight/discuss' && req.method === 'POST') return handleYouTubeDiscuss(req, res)
  if (req.method === 'OPTIONS' && url.pathname.startsWith('/api/youtube-insight/')) { res.setHeader('Access-Control-Allow-Origin', '*'); res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS'); res.setHeader('Access-Control-Allow-Headers', 'Content-Type'); return res.status(200).end('') }
  if (req.method === 'POST' && url.pathname === '/api/dz-agent-chat') return handleChat(req, res)
  let app
  try { const { app: importedApp } = await import('../server.js'); app = importedApp } catch (err) { console.error('[Vercel] server.js import FAILED:', err?.message); app = (_req, res) => res.status(500).json({ error: 'Server startup failed', message: err?.message, stack: err?.stack?.split('\n').slice(0, 15) }) }
  return app(req, res)
}