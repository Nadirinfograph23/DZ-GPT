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
  assert.ok(workerSource.includes(String.raw`youtube|youtu\.be|يوتيوب`), 'Worker matcher must include a literal youtu.be dot');
  assert.match(apiAnalyzeSource, /youtubeResults:[\s\S]*?description: v\.description \|\| ''/)
  assert.match(apiIndexSource, /youtubeResults:[\s\S]*?description: v\.description \|\| ''/)
  assert.match(chatBoxSource, /interface YouTubeResult \{[\s\S]*?description\?: string/)
  assert.match(chatBoxSource, /description:\s*ytResult\.description\s*\|\|\s*''/)
}

async function testYouTubeTitleFallsBackToOEmbedWhenWatchPageIsUnavailable() {
  const videoId = 'embed000001'
  let oembedRequests = 0
  globalThis.fetch = async input => {
    const url = String(input)
    if (url.includes('youtube.com/watch?v=' + videoId)) return new Response('', { status: 503 })
    if (url.includes('youtube.com/oembed?')) {
      oembedRequests += 1
      return new Response(JSON.stringify({
        title: 'العنوان الحقيقي لفيديو Shorts',
        author_name: 'قناة صاحب الفيديو',
      }), { status: 200, headers: { 'content-type': 'application/json' } })
    }
    return new Response('', { status: 404 })
  }

  const result = await handleYouTubeInput('https://m.youtube.com/shorts/' + videoId, { metadataOnly: true })
  assert.equal(oembedRequests, 1, 'oEmbed should be queried when the watch-page metadata is unavailable')
  assert.equal(result.video.title, 'العنوان الحقيقي لفيديو Shorts')
  assert.equal(result.video.author, 'قناة صاحب الفيديو')
  assert.match(result.message, /العنوان الحقيقي لفيديو Shorts/)
}

async function testYouTubeTitleExtractionSupportsReorderedMetaAttributes() {
  const videoId = 'Mts7_aIKa4c'
  const html = '<html><head><meta content="عنوان Shorts الأصلي" property="og:title"><meta content="وصف مختصر" property="og:description"></head><body>' + 'x'.repeat(5200) + '</body></html>'
  globalThis.fetch = async (url) => {
    if (String(url).includes('youtube.com/watch')) return new Response(html, { status: 200, headers: { 'content-type': 'text/html' } })
    return new Response('', { status: 404 })
  }
  const result = await handleYouTubeInput('https://m.youtube.com/shorts/' + videoId, { metadataOnly: true })
  assert.equal(result.video.title, 'عنوان Shorts الأصلي')
  assert.equal(result.video.id, videoId)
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
  assert.match(chatBoxSource, /const shouldBypassStructuredStream = _isYouTubeDirectOp \|\|/)
  assert.match(chatBoxSource, /const _streamResult = shouldBypassStructuredStream \? null/)
  assert.match(chatBoxSource, /shouldBypassStructuredStream = _isYouTubeDirectOp \|\|[\s\S]*?طبيب/)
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

async function testSelectedVideoDiscussionUsesMetadataWithoutCaptions() {
  const videoId = 'video000001'
  let captionFetches = 0
  globalThis.fetch = async input => {
    const url = String(input)
    if (url.includes('youtube.com/api/timedtext') || url.includes('/api/v1/captions/')) {
      captionFetches += 1
    }
    return new Response('', { status: 404 })
  }

  let discussionPrompt = ''
  let suggestionPrompt = ''
  const aiGenerate = async ({ messages }) => {
    const systemMessage = messages.find(message => message.role === 'system')
    const userMessage = messages.find(message => message.role === 'user')
    if (systemMessage) discussionPrompt = systemMessage.content
    if (userMessage?.content?.includes('اقترح بالضبط 4 أسئلة متابعة')) suggestionPrompt = userMessage.content
    return { content: 'إجابة مبنية على عنوان الفيديو ووصفه.' }
  }

  const description = 'يشرح الفيديو أساسيات إنشاء تطبيق ويب باستخدام JavaScript، وتنظيم الملفات وربط الواجهة بواجهة API.'
  const result = await handleVideoDiscussion(
    { id: videoId, title: 'إنشاء تطبيق ويب باستخدام JavaScript', description, channel: 'قناة الاختبار' },
    'اشرح لي الفكرة الرئيسية',
    [],
    aiGenerate,
  )

  assert.equal(result.video.id, videoId)
  assert.equal(result.video.title, 'إنشاء تطبيق ويب باستخدام JavaScript')
  assert.equal(result.video.description, description)
  assert.ok(captionFetches > 0, 'discussion should try free subtitle sources before falling back to metadata')
  assert.match(discussionPrompt, /إنشاء تطبيق ويب باستخدام JavaScript/)
  assert.ok(
    discussionPrompt.indexOf('هذا تفريغ عربي تجريبي') < discussionPrompt.indexOf('وصف الفيديو')
      && discussionPrompt.indexOf('وصف الفيديو') < discussionPrompt.indexOf('عنوان الفيديو — الملاذ الأخير فقط'),
    'the shared discussion prompt must prioritize translated CC, then description, then title',
  )
  assert.match(discussionPrompt, /ربط الواجهة بواجهة API/)
  assert.match(discussionPrompt, /لم نعثر على ترجمة أو تفريغ مجاني/)
  assert.match(result.reply, /عنوان الفيديو ووصفه/)
  assert.match(result.captionNote, /لم نعثر على ترجمة أو تفريغ مجاني/)
  assert.match(result.captionNote, /العنوان والوصف والمعرفة العامة/)
  assert.match(suggestionPrompt, /لم تتوفر ترجمة أو تفريغ/)
  assert.match(suggestionPrompt, /العنوان والوصف والكلمات المفتاحية/)
  assert.match(suggestionPrompt, /لا تسأل عن مشاهد أو تصريحات/)
  assert.ok(result.quickSuggestions.length >= 2, 'metadata-only discussions must still provide usable follow-up questions')
}

async function testTitleOnlyDiscussionKeepsTheConversationUseful() {
  const videoId = 'titleonly001'
  globalThis.fetch = async () => new Response('', { status: 404 })
  const result = await handleVideoDiscussion(
    { id: videoId, title: 'كيف يعمل الذكاء الاصطناعي التوليدي؟', description: '', channel: '' },
    'ناقش وحلل موضوع هذا الفيديو',
    [],
    async () => { throw new Error('simulated AI outage') },
  )
  assert.match(result.reply, /قراءة أولية للعنوان/)
  assert.match(result.reply, /ليست تلخيصاً لمحتوى الفيديو/)
  assert.match(result.captionNote, /العنوان وحده/)
  assert.equal(result.captionText, null)
}

function testOrdinalSuggestionsUseTheSelectedVideoAction() {
  const bridge = readFileSync(new URL('../public/dz-youtube-ordinal-fix.js', import.meta.url), 'utf8')
  assert.match(bridge, /اشرح|شرح|حلل|حلّل|تحليل|ناقش|مناقشة|لخص|لخّص/)
  assert.ok(bridge.includes('الأول|الاول|1|واحد'))
  assert.ok(bridge.includes('الثاني|الثانى|2|اثنين|اثنان'))
}

async function testInvidiousCaptionsFallbackForDiscussion() {
  const videoId = 'video000009'
  let captionListFetches = 0
  let translationCalls = 0
  let answerPrompt = ''
  globalThis.fetch = async input => {
    const url = String(input)
    if (url.includes('/api/v1/captions/' + videoId) && !url.includes('?lang=')) {
      captionListFetches += 1
      return new Response(JSON.stringify({ captions: [{ languageCode: 'en', label: 'English' }] }), {
        status: 200, headers: { 'content-type': 'application/json' },
      })
    }
    if (url.includes('/api/v1/captions/' + videoId) && url.includes('?lang=en')) {
      return new Response('WEBVTT\n\n00:00:01.000 --> 00:00:04.000\n' + 'This video explains how to build a web application with JavaScript. '.repeat(4), { status: 200 })
    }
    return new Response('', { status: 404 })
  }
  const description = 'يعرض الفيديو خطوات إعداد تطبيق ويب.'
  const result = await handleVideoDiscussion(
    { id: videoId, title: 'Building a web app', description, channel: 'Test channel' },
    'اشرح لي ما يقوله الفيديو',
    [],
    async ({ messages }) => {
      const system = messages.find(message => message.role === 'system')?.content || ''
      const user = messages.find(message => message.role === 'user')?.content || ''
      if (system.includes('مترجم محترف')) {
        translationCalls += 1
        assert.match(user, /This video explains/)
        return { content: 'يشرح هذا الفيديو كيفية إنشاء تطبيق ويب باستخدام جافاسكريبت. '.repeat(4) }
      }
      if (system && !system.includes('مترجم محترف')) answerPrompt = system
      return { content: 'الفيديو يشرح إنشاء تطبيق ويب باستخدام جافاسكريبت.' }
    },
  )
  assert.ok(captionListFetches >= 1, 'discussion should fetch free Invidious captions lazily')
  assert.equal(translationCalls, 1, 'non-Arabic captions should be translated through the existing AI router')
  assert.match(answerPrompt, /يشرح هذا الفيديو كيفية إنشاء تطبيق ويب/)
  assert.match(result.captionText, /جافاسكريبت/)
  assert.equal(result.captionLang, 'ar')
  assert.match(result.captionNote, /تحويلها إلى العربية/)
  assert.equal(result.captionSource, 'invidious')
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


async function testBareYouTubeUrlReturnsPreviewWithoutAutoAnalysis() {
  const videoId = 'previe00001';
  const watchHtml = [
    '<meta property="og:title" content="معاينة فقط">',
    '<meta property="og:description" content="وصف تجريبي للفيديو دون تفريغ نصي.">',
    '"ownerChannelName":"قناة المعاينة"',
    '"lengthSeconds":"95"',
    'x'.repeat(5500),
  ].join('');
  let captionFetches = 0;
  let aiCalls = 0;
  globalThis.fetch = async input => {
    const url = String(input);
    if (url.includes('youtube.com/watch?v=' + videoId)) return new Response(watchHtml, { status: 200, headers: { 'content-type': 'text/html' } });
    if (url.includes('timedtext') || url.includes('/api/v1/captions/')) captionFetches += 1;
    return new Response('', { status: 404 });
  };
  const result = await handleYouTubeInput('https://www.youtube.com/watch?v=' + videoId, {
    metadataOnly: true,
    aiGenerate: async () => { aiCalls += 1; return { content: 'يجب ألا يتم استدعائي' }; },
  });
  assert.equal(result.flow, 'url');
  assert.equal(result.video.id, videoId);
  assert.equal(result.video.title, 'معاينة فقط');
  assert.equal(result.analysis, undefined, 'a bare link must not return an automatic analysis');
  assert.equal(result.captionText, null);
  assert.equal(result.suggestions.length, 0);
  assert.equal(captionFetches, 0, 'captions are deferred until discussion or analysis is explicitly requested');
  assert.equal(aiCalls, 0, 'AI must not run for a bare link preview');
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
  assert.match(result.captionNote, /لم نعثر على ترجمة أو تفريغ مجاني/)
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


async function testSelectedVideoFetchesNestedYouTubeCaptionTracksEvenWithMetadata() {
  const videoId = 'yH14qE9MmDk'
  let watchPageFetches = 0
  let captionFetches = 0
  const transcript = 'هذا تفريغ عربي تجريبي يشرح خطوات العمل على برنامج فوتوشوب بالفيديو، مع توضيح الأدوات المستخدمة وطريقة تطبيق التأثيرات خطوة بخطوة. '.repeat(2)
  const playerResponse = {
    videoDetails: {
      videoId,
      title: 'فوتوشوب بالفيديو',
      shortDescription: 'شرح عملي لتقنيات فوتوشوب وتحرير الفيديو.',
      author: 'قناة التصميم',
    },
    captions: {
      playerCaptionsTracklistRenderer: {
        captionTracks: [{
          baseUrl: 'https://www.youtube.com/api/timedtext?v=' + videoId + '&lang=ar',
          languageCode: 'ar',
          name: { simpleText: 'العربية' },
          kind: 'asr',
        }],
      },
    },
  }
  const watchHtml = [
    '<meta property="og:title" content="فوتوشوب بالفيديو">',
    '<meta property="og:description" content="شرح عملي لتقنيات فوتوشوب.">',
    '<script>var ytInitialPlayerResponse = ' + JSON.stringify(playerResponse) + ';</script>',
    'x'.repeat(5500),
  ].join('')
  globalThis.fetch = async input => {
    const url = String(input)
    if (url.includes('youtube.com/watch?v=' + videoId)) {
      watchPageFetches += 1
      return new Response(watchHtml, { status: 200, headers: { 'content-type': 'text/html' } })
    }
    if (url.includes('youtube.com/api/timedtext')) {
      captionFetches += 1
      return new Response(JSON.stringify({
        events: [{ segs: [{ utf8: transcript }] }],
      }), { status: 200, headers: { 'content-type': 'application/json' } })
    }
    if (url.includes('/api/v1/captions/' + videoId)) {
      return new Response('', { status: 404 })
    }
    return new Response('', { status: 404 })
  }

  let prompt = ''
  const result = await handleVideoDiscussion(
    { id: videoId, title: 'فوتوشوب بالفيديو', description: 'وصف موجود مسبقاً من بطاقة الفيديو.', channel: 'قناة التصميم' },
    'اشرح لي محتوى الفيديو',
    [],
    async ({ messages }) => {
      const systemMessage = messages.find(message => message.role === 'system')?.content || ''
      if (systemMessage.includes('محلّل فيديوهات ذكي')) prompt = systemMessage
      return { content: 'يعرض الفيديو شرحاً عملياً لتقنيات فوتوشوب.' }
    },
  )
  assert.equal(watchPageFetches, 1, 'selected-video discussion must scrape the page for captions even when card metadata exists')
  assert.ok(captionFetches >= 1, 'nested player response caption tracks should be fetched')
  assert.match(prompt, /هذا تفريغ عربي تجريبي/)
  assert.ok(
    prompt.indexOf('هذا تفريغ عربي تجريبي') < prompt.indexOf('وصف الفيديو')
      && prompt.indexOf('وصف الفيديو') < prompt.indexOf('عنوان الفيديو — الملاذ الأخير فقط'),
    'selected search results must use the same CC → description → title evidence order',
  )
  assert.match(result.captionText, /طريقة تطبيق التأثيرات/)
  assert.equal(result.captionLang, 'ar')
  assert.equal(result.captionSource, 'youtube-captions')
}



async function testRenderMetadataRecoversGenericDiscussionTitle() {
  const videoId = 'renderdiscuss01'
  globalThis.fetch = async () => new Response('', { status: 404 })
  let requestedUrl = ''
  const result = await handleVideoDiscussion(
    { id: videoId, title: 'يوتيوب', channel: 'قناة الاختبار' },
    'ناقش هذا الفيديو',
    [],
    async () => ({ content: 'مناقشة تجريبية لموضوع الفيديو.' }),
    {
      renderMetadata: async url => {
        requestedUrl = url
        return {
          success: true,
          title: 'العنوان الحقيقي للمقطع من Render',
          author: 'قناة الاختبار',
          duration: 95,
          thumbnail: 'https://i.ytimg.com/vi/' + videoId + '/hqdefault.jpg',
        }
      },
    },
  )
  assert.equal(requestedUrl, 'https://www.youtube.com/watch?v=' + videoId)
  assert.equal(result.video.title, 'العنوان الحقيقي للمقطع من Render')
  assert.match(result.reply, /مناقشة تجريبية/)
}

async function testGenericPlatformNameIsNeverUsedAsVideoTitle() {
  const videoId = 'titlefix0001'
  let discussionPrompt = ''
  globalThis.fetch = async input => {
    const url = String(input)
    if (url.includes('youtube.com/watch?v=' + videoId)) return new Response('', { status: 404 })
    if (url.includes('youtube.com/oembed?')) {
      return new Response(JSON.stringify({ title: 'Photoshop Color Grading Tutorial', author_name: 'Design Channel' }), {
        status: 200, headers: { 'content-type': 'application/json' },
      })
    }
    return new Response('', { status: 404 })
  }
  const result = await handleVideoDiscussion(
    { id: videoId, title: 'يوتيوب', channel: 'Design Channel' },
    'ناقش الفيديو',
    [],
    async ({ messages }) => {
      const systemMessage = messages.find(message => message.role === 'system')?.content || ''
      if (systemMessage.includes('محلّل فيديوهات ذكي')) discussionPrompt = systemMessage
      return { content: 'نناقش موضوع الفيديو بعد تثبيت عنوانه الصحيح.' }
    },
  )
  assert.equal(result.video.title, 'Photoshop Color Grading Tutorial')
  assert.ok(discussionPrompt.includes('العنوان الحقيقي للفيديو:** Photoshop Color Grading Tutorial'), 'the prompt must show the resolved title after the bold Markdown label')
  assert.doesNotMatch(discussionPrompt, /العنوان الحقيقي للفيديو: YouTube/)
}

async function testRenderMetadataRecoversGenericOrMissingPreviewTitle() {
  const videoId = 'renderinfo001'
  globalThis.fetch = async input => {
    const url = String(input)
    if (url.includes('youtube.com/watch?v=' + videoId)) return new Response('', { status: 404 })
    if (url.includes('youtube.com/oembed?')) return new Response('', { status: 404 })
    return new Response('', { status: 404 })
  }
  let requestedUrl = ''
  const result = await handleYouTubeInput('https://m.youtube.com/shorts/' + videoId, {
    metadataOnly: true,
    renderMetadata: async url => {
      requestedUrl = url
      return {
        success: true,
        title: 'عنوان الفيديو الحقيقي من Render',
        author: 'قناة الاختبار',
        description: 'وصف موثوق من yt-dlp',
        duration: 123,
        thumbnail: 'https://i.ytimg.com/vi/' + videoId + '/hqdefault.jpg',
      }
    },
  })
  assert.equal(requestedUrl, 'https://www.youtube.com/watch?v=' + videoId)
  assert.equal(result.video.title, 'عنوان الفيديو الحقيقي من Render')
  assert.equal(result.video.author, 'قناة الاختبار')
  assert.equal(result.video.duration, 123)
  assert.match(result.message, /عنوان الفيديو الحقيقي من Render/)
  assert.equal(result.analysis, undefined, 'metadata fallback must not auto-start video analysis')
}



async function testGenericPlatformTitleDoesNotLeakIntoPreviewOrDiscussion() {
  const videoId = 'generic00001'
  const watchHtml = '<meta property="og:title" content="YouTube"><meta property="og:description" content="وصف الفيديو المتاح.">' + 'x'.repeat(5500)
  globalThis.fetch = async input => {
    const url = String(input)
    if (url.includes('youtube.com/watch?v=' + videoId)) return new Response(watchHtml, { status: 200, headers: { 'content-type': 'text/html' } })
    if (url.includes('youtube.com/oembed?')) return new Response('', { status: 404 })
    return new Response('', { status: 404 })
  }

  const preview = await handleYouTubeInput('https://www.youtube.com/watch?v=' + videoId, { metadataOnly: true })
  assert.equal(preview.video.title, 'عنوان الفيديو غير متاح', 'a generic page title must not become the video title')
  assert.doesNotMatch(preview.message, /YouTube/, 'preview text must not display the platform name as the title')

  const discussion = await handleVideoDiscussion(
    { id: videoId, title: 'YouTube', channel: 'قناة الاختبار', description: 'وصف الفيديو المتاح.' },
    'ناقش هذا الفيديو',
    [],
    async () => ({ content: 'مناقشة مبنية على الوصف المتاح.' }),
  )
  assert.equal(discussion.video.title, 'عنوان الفيديو غير متاح', 'discussion metadata must reject generic platform labels')
  assert.match(chatBoxSource, /candidateTitle[\s\S]*?عنوان الفيديو غير متاح/, 'the selected-video context bar must sanitize generic labels')
  assert.match(workerSource, /title: \/\^\(\?:youtube/, 'Worker discussion responses must sanitize generic labels')
}

function testWorkerYouTubeRoutingFailsClosed() {
  assert.ok(workerSource.includes(String.raw`youtube|youtu\.be|يوتيوب`), 'Worker matcher must use a literal dot for youtu.be');
  assert.match(workerSource, /selected-video path failed:[\s\S]*?richType: 'youtube'[\s\S]*?youtubeFlow: 'discussion-error'/);
  assert.match(workerSource, /direct path failed:[\s\S]*?richType: 'youtube'[\s\S]*?youtubeFlow: 'processing-error'/);
  assert.match(workerSource, /metadataOnly: linkOnlyRequest/);
}

try {
  testWorkerResponseRendersYouTubePanel()
  testWorkerYouTubeRoutingFailsClosed()
  console.log('✅ YouTube Worker recognizes youtu.be and keeps processing failures out of generic AI')
  testSelectedVideoCarriesDescriptionFromSearchCard()
  testOrdinalSuggestionsUseTheSelectedVideoAction()
  console.log('✅ Arabic ordinal suggestions route to the correct selected video')
  await testSelectedVideoFetchesNestedYouTubeCaptionTracksEvenWithMetadata()
  console.log('✅ Selected video fetches nested YouTube captions even when card metadata is already present')
  await testRenderMetadataRecoversGenericOrMissingPreviewTitle()
  console.log('✅ Render yt-dlp metadata restores the real title for a Shorts preview')
  await testRenderMetadataRecoversGenericDiscussionTitle()
  console.log('✅ Render yt-dlp metadata restores generic titles during selected-video discussion')
  await testGenericPlatformNameIsNeverUsedAsVideoTitle()
  console.log('✅ Generic YouTube platform label is replaced by the real oEmbed video title')
  await testGenericPlatformTitleDoesNotLeakIntoPreviewOrDiscussion()
  console.log('✅ Generic platform labels are blocked in preview and discussion')
    await testInvidiousCaptionsFallbackForDiscussion()
  console.log('✅ Free Invidious captions are translated into Arabic for discussion')
  await testBareYouTubeUrlReturnsPreviewWithoutAutoAnalysis()
  await testYouTubeTitleFallsBackToOEmbedWhenWatchPageIsUnavailable()
  console.log('✅ Shorts title and channel fall back to YouTube oEmbed when page scraping fails')
  await testYouTubeTitleExtractionSupportsReorderedMetaAttributes()
  console.log('✅ Bare YouTube links return preview only; no automatic captions or AI analysis')
  await testNoCaptionAnalysisIsExplicitlyLimited()
  console.log('✅ No-caption analysis does not pretend the video was watched')
  console.log('✅ Worker YouTube responses enter the rich thumbnail panel')
  await testWorkerSearchFillsEightDistinctCards()
  console.log('✅ YouTube worker search returns eight distinct thumbnail cards')
  await testSelectedVideoDiscussionUsesMetadataWithoutCaptions()
  console.log('✅ Selected-video discussion tries free captions then honestly falls back to metadata')
  await testTitleOnlyDiscussionKeepsTheConversationUseful()
  console.log('✅ Title-only discussion remains useful and clearly labels inference')
  await testVideoDiscussionRecoversFromRouterLastResort()
  console.log('✅ Video discussion recovers when the AI router returns last-resort')
  await testVideoAnalysisRecoversFromRouterLastResort()
  console.log('✅ Video analysis recovers when the AI router returns last-resort')
} finally {
  globalThis.fetch = originalFetch
}