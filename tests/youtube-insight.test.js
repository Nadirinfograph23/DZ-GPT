import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { YouTube as workerYouTube } from '../workers/stubs/youtube-sr.js'
import { handleVideoDiscussion, handleYouTubeInput } from '../modules/youtube_insight_module/controller.js'
import { isYouTubeResponse } from '../src/lib/youtube-response.js'

const originalFetch = globalThis.fetch
const workerSource = readFileSync(new URL('../workers/entry.js', import.meta.url), 'utf8')
const chatBoxSource = readFileSync(new URL('../src/components/DZChatBox.tsx', import.meta.url), 'utf8')
const apiAnalyzeSource = readFileSync(new URL('../api/youtube-insight/analyze.js', import.meta.url), 'utf8')
const apiIndexSource = readFileSync(new URL('../api/index.js', import.meta.url), 'utf8')

function testSelectedVideoCarriesDescriptionFromSearchCard() {
  assert.match(workerSource, /youtubeResults:\s*\(yt\?\.results \|\| \[\]\)\.map\(v => \(\{[\s\S]*?description:\s*v\.description\s*\|\|\s*''/)
  assert.match(apiAnalyzeSource, /youtubeResults:[\s\S]*?description: v\.description \|\| ''/)
  assert.match(apiIndexSource, /youtubeResults:[\s\S]*?description: v\.description \|\| ''/)
  assert.match(chatBoxSource, /interface YouTubeResult \{[\s\S]*?description\?: string/)
  assert.match(chatBoxSource, /description:\s*ytResult\.description\s*\|\|\s*''/)
}

function testWorkerResponseRendersYouTubePanel() {
  const response = {
    model: 'youtube-insight',
    richType: 'youtube',
    youtubeFlow: 'search',
    youtubeResults: [{ id: 'yt000000001', thumbnail: 'https://i.ytimg.com/vi/yt000000001/hqdefault.jpg' }],
  }
  assert.equal(isYouTubeResponse(response), true, 'Worker richType responses should enter the YouTube panel')
  assert.equal(isYouTubeResponse({ isYouTube: true }), true, 'legacy YouTube flags should remain supported')
  assert.equal(isYouTubeResponse({ model: 'static-fact', richType: 'text' }), false)
}

async function testWorkerSearchFillsEightDistinctCards() {
  globalThis.fetch = async input => {
    const url = String(input)
    if (url.startsWith('https://r.jina.ai/')) {
      return new Response([
        '[Jina result 1](https://www.youtube.com/watch?v=ji000000001)',
        '[Jina result 2](https://www.youtube.com/watch?v=ji000000002)',
        '[Jina result 3](https://www.youtube.com/watch?v=ji000000003)',
      ].join('\n'), { status: 200 })
    }
    if (url.includes('youtube.com/results?')) {
      const html = [
        ['yt000000001', 'YouTube result 1'],
        ['yt000000002', 'YouTube result 2'],
        ['yt000000003', 'YouTube result 3'],
      ].map(([id, title]) => `"videoId":"${id}","title":{"runs":[{"text":"${title}"}]}`).join(',')
      return new Response(html, { status: 200 })
    }
    if (url.includes('/api/v1/search')) {
      return new Response(JSON.stringify([
        { videoId: 'yt000000001', title: 'Duplicate result' },
        { videoId: 'in000000001', title: 'Invidious result 1' },
        { videoId: 'in000000002', title: 'Invidious result 2' },
      ]), { status: 200, headers: { 'content-type': 'application/json' } })
    }
    if (url.includes('google.com/search')) {
      return new Response('No additional results', { status: 200 })
    }
    return new Response('', { status: 404 })
  }

  const results = await workerYouTube.search('اختبار البحث', { limit: 8 })
  assert.equal(results.length, 8, 'the search should top up to eight available results')
  assert.equal(new Set(results.map(result => result.id)).size, 8, 'results should have distinct video IDs')
  for (const result of results) {
    assert.match(result.id, /^[A-Za-z0-9_-]{11}$/)
    assert.ok(result.title)
    assert.equal(result.thumbnail, `https://i.ytimg.com/vi/${result.id}/hqdefault.jpg`)
  }
}

async function testSelectedVideoDiscussionLoadsCaptions() {
  const videoId = 'video000001'
  const captionText = ('نص تجريبي من الفيديو يشرح الفكرة الأساسية مع تفاصيل عملية وأمثلة واضحة. ').repeat(4).trim()
  const captionTrack = {
    baseUrl: `https://www.youtube.com/api/timedtext?v=${videoId}&lang=ar`,
    languageCode: 'ar',
    name: { simpleText: 'Arabic' },
  }
  const watchHtml = [
    '<meta property="og:title" content="عنوان الفيديو الحقيقي">',
    '<meta property="og:description" content="وصف الفيديو الحقيقي">',
    '"ownerChannelName":"قناة الاختبار"',
    '"lengthSeconds":"125"',
    '"viewCount":"1000"',
    `"captionTracks":[${JSON.stringify(captionTrack)}]`,
    'x'.repeat(5500),
  ].join('')

  globalThis.fetch = async input => {
    const url = String(input)
    if (url.includes(`youtube.com/watch?v=${videoId}`)) {
      return new Response(watchHtml, { status: 200, headers: { 'content-type': 'text/html' } })
    }
    if (url.includes('youtube.com/api/timedtext')) {
      return new Response(JSON.stringify({
        events: [{ segs: [{ utf8: captionText }] }],
      }), { status: 200, headers: { 'content-type': 'application/json' } })
    }
    return new Response('', { status: 404 })
  }

  let discussionPrompt = ''
  const aiGenerate = async ({ messages }) => {
    const systemMessage = messages.find(message => message.role === 'system')
    if (systemMessage) discussionPrompt = systemMessage.content
    return { content: 'تحليل مبني على النص المستخرج من الفيديو.' }
  }

  const result = await handleVideoDiscussion(
    { id: videoId, title: 'عنوان بطاقة البحث' },
    'لخص لي الفيديو',
    [],
    aiGenerate,
  )

  assert.equal(result.video.id, videoId)
  assert.equal(result.video.title, 'عنوان بطاقة البحث', 'selected-card metadata should be retained')
  assert.equal(result.video.channel, 'قناة الاختبار')
  assert.ok(result.captionText?.includes('نص تجريبي'))
  assert.ok(discussionPrompt.includes('نص حقيقي مستخرج من الفيديو'))
  assert.ok(discussionPrompt.includes('نص تجريبي'))
  assert.match(result.reply, /تحليل مبني/)
}


function testOrdinalSuggestionsUseTheSelectedVideoAction() {
  const bridge = readFileSync(new URL('../public/dz-youtube-ordinal-fix.js', import.meta.url), 'utf8')
  assert.match(bridge, /اشرح|شرح|حلل|حلّل|تحليل|ناقش|مناقشة|لخص|لخّص/)
  assert.ok(bridge.includes('الأول|الاول|1|واحد'))
  assert.ok(bridge.includes('الثاني|الثانى|2|اثنين|اثنان'))
}

async function testInvidiousCaptionsFallbackForDiscussion() {
  const videoId = 'video000001'
  const transcript = ('هذا نص حقيقي من ترجمة الفيديو يشرح الفكرة بالتفصيل مع أمثلة وتوضيحات مفيدة للمشاهد. ').repeat(3)
  const watchHtml = [
    '<meta property="og:title" content="عنوان الفيديو">',
    '<meta property="og:description" content="وصف مفصل للفيديو يشرح موضوعه ومحتواه بشكل مختصر.">',
    '"ownerChannelName":"قناة الاختبار"',
    '"lengthSeconds":"125"',
    '"viewCount":"1000"',
    'x'.repeat(5500),
  ].join('')

  globalThis.fetch = async input => {
    const url = String(input)
    if (url.includes('youtube.com/watch?v=' + videoId)) {
      return new Response(watchHtml, { status: 200, headers: { 'content-type': 'text/html' } })
    }
    if (url.includes('/api/v1/captions/' + videoId) && !url.includes('?lang=')) {
      return new Response(JSON.stringify({ captions: [{ label: 'Arabic', languageCode: 'ar' }] }), {
        status: 200, headers: { 'content-type': 'application/json' },
      })
    }
    if (url.includes('/api/v1/captions/' + videoId + '?lang=ar')) {
      return new Response('WEBVTT\n\n00:00:00.000 --> 00:00:05.000\n' + transcript, {
        status: 200, headers: { 'content-type': 'text/vtt' },
      })
    }
    return new Response('', { status: 404 })
  }

  let prompt = ''
  const aiGenerate = async ({ messages }) => {
    const systemMessage = messages.find(message => message.role === 'system')
    if (systemMessage) prompt = systemMessage.content
    return { content: 'إجابة مبنية على الترجمة المستخرجة.' }
  }
  const result = await handleVideoDiscussion(
    { id: videoId, title: 'عنوان الفيديو', description: 'وصف البطاقة المختارة الذي يشرح موضوع الفيديو بالتفصيل ويحدد المحاور الأساسية التي يناقشها المتحدث.', channel: 'قناة الاختبار' },
    'اشرح لي الفكرة الرئيسية',
    [],
    aiGenerate,
  )
  assert.ok(result.captionText?.includes('نص حقيقي من ترجمة الفيديو'))
  assert.ok(prompt.includes('نص حقيقي مستخرج من الفيديو'))
  assert.ok(prompt.includes('وصف البطاقة المختارة الذي يشرح موضوع الفيديو'))
  assert.ok(prompt.includes('نص حقيقي من ترجمة الفيديو'))
}

async function testNoCaptionAnalysisIsExplicitlyLimited() {
  const videoId = 'video000002'
  const watchHtml = [
    '<meta property="og:title" content="عنوان تعليمي">',
    '<meta property="og:description" content="وصف يشرح موضوع الفيديو لكنه لا يحتوي على نص الحوار أو تفاصيل المشاهد.">',
    '"ownerChannelName":"قناة الاختبار"',
    '"lengthSeconds":"125"',
    'x'.repeat(5500),
  ].join('')
  globalThis.fetch = async input => {
    const url = String(input)
    if (url.includes('youtube.com/watch?v=' + videoId)) {
      return new Response(watchHtml, { status: 200, headers: { 'content-type': 'text/html' } })
    }
    if (url.includes('/api/v1/captions/' + videoId)) return new Response('', { status: 404 })
    return new Response('', { status: 404 })
  }
  let prompt = ''
  const aiGenerate = async ({ messages }) => {
    const userMessage = messages.find(message => message.role === 'user')
    if (userMessage) prompt = userMessage.content
    return { content: 'ملخص محدود بالعنوان والوصف.' }
  }
  const result = await handleYouTubeInput('https://www.youtube.com/watch?v=' + videoId, { aiGenerate, noSuggestions: true })
  assert.match(prompt, /لا تتوفر ترجمة أو تفريغ موثوق للفيديو/)
  assert.doesNotMatch(prompt, /كأنك شاهدت الفيديو/)
  assert.match(result.captionNote, /محدود بالعنوان والوصف/)
}


async function testVideoDiscussionRecoversFromRouterLastResort() {
  const videoId = 'video000003'
  const description = 'يشرح الفيديو أساسيات إنشاء تطبيق ويب باستخدام JavaScript، ثم يوضح تنظيم الملفات وربط الواجهة بواجهة API مع أمثلة عملية.'
  globalThis.fetch = async input => {
    const url = String(input)
    if (url.includes('youtube.com/watch?v=' + videoId)) return new Response('', { status: 404 })
    return new Response('', { status: 404 })
  }
  const lastResort = { content: '⚠️ جميع مزودي الذكاء الاصطناعي مشغولون حالياً.', model: 'last-resort', isLastResort: true }
  const result = await handleVideoDiscussion(
    { id: videoId, title: 'إنشاء تطبيق ويب باستخدام JavaScript', description, channel: 'قناة الاختبار' },
    'اشرح لي الفكرة الرئيسية وكيفية ربط الواجهة بواجهة API',
    [],
    async () => lastResort,
  )
  assert.doesNotMatch(result.reply, /جميع مزودي الذكاء الاصطناعي مشغولون/)
  assert.match(result.reply, /بياناته المتاحة/)
  assert.match(result.reply, /JavaScript/)
  assert.match(result.reply, /واجهة API/)
  assert.match(result.captionNote, /لا تتوفر ترجمة/)
  assert.ok(Array.isArray(result.quickSuggestions) && result.quickSuggestions.length >= 2)
}

async function testVideoAnalysisRecoversFromRouterLastResort() {
  const videoId = 'video000004'
  const description = 'يعرض هذا الدرس خطوات إعداد بيئة Python وتثبيت الحزم وتشغيل أول مشروع تجريبي.'
  globalThis.fetch = async () => new Response('', { status: 404 })
  const result = await handleYouTubeInput('https://www.youtube.com/watch?v=' + videoId, {
    preloadedMeta: { title: 'تعلم Python', description },
    noSuggestions: true,
    aiGenerate: async () => ({ content: '⚠️ جميع مزودي الذكاء الاصطناعي مشغولون حالياً.', model: 'last-resort', isLastResort: true }),
  })
  assert.doesNotMatch(result.analysis.summary, /جميع مزودي الذكاء الاصطناعي مشغولون/)
  assert.match(result.analysis.summary, /ملخص الفيديو/)
  assert.match(result.analysis.summary, /Python/)
  assert.match(result.analysis.summary, /وصف الفيديو/)
}

try {
  testWorkerResponseRendersYouTubePanel()
  testSelectedVideoCarriesDescriptionFromSearchCard()
  testOrdinalSuggestionsUseTheSelectedVideoAction()
  console.log('✅ Arabic ordinal suggestions route to the correct selected video')
  await testInvidiousCaptionsFallbackForDiscussion()
  console.log('✅ Discussion can retrieve free Invidious captions when YouTube tracks fail')
  await testNoCaptionAnalysisIsExplicitlyLimited()
  console.log('✅ No-caption analysis does not pretend the video was watched')
  console.log('✅ Worker YouTube responses enter the rich thumbnail panel')
  await testWorkerSearchFillsEightDistinctCards()
  console.log('✅ YouTube worker search returns eight distinct thumbnail cards')
  await testSelectedVideoDiscussionLoadsCaptions()
  console.log('✅ Selected-video discussion hydrates metadata and captions')
  await testVideoDiscussionRecoversFromRouterLastResort()
  console.log('✅ Video discussion recovers when the AI router returns last-resort')
  await testVideoAnalysisRecoversFromRouterLastResort()
  console.log('✅ Video analysis recovers when the AI router returns last-resort')
} finally {
  globalThis.fetch = originalFetch
}