import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { buildImageSearchPlan, isClientImageSearchQuery, searchClientImages } from '../lib/image-search/client.js'

assert.equal(isClientImageSearchQuery('أريد صور خلفيات سوداء فخمة'), true)
assert.equal(isClientImageSearchQuery('صور ديكور مودرن من بنترست'), true)
assert.equal(isClientImageSearchQuery('ابحث عن صور ميسي بدقة عالية'), true)
assert.equal(isClientImageSearchQuery('صور رياض محرز'), true)
assert.equal(isClientImageSearchQuery('ما رأيك في هذه الصورة؟'), false)
assert.equal(isClientImageSearchQuery('أنشئ صورة لمدينة مستقبلية'), false)

const plan = buildImageSearchPlan('أريد صور خلفيات سوداء فخمة')
assert.equal(plan.original_query, 'أريد صور خلفيات سوداء فخمة')
assert.match(plan.translated_query_en, /luxury/i)
assert.match(plan.translated_query_en, /black/i)
assert.match(plan.translated_query_en, /wallpaper/i)
assert.equal(plan.detected_style.includes('luxury'), true)
assert.ok(plan.detected_colors.includes('black'))
const mahrezPlan = buildImageSearchPlan('صور رياض محرز')
assert.match(mahrezPlan.translated_query_en, /Riyad Mahrez/i)
const hiResPlan = buildImageSearchPlan('ابحث عن صور ميسي بدقة عالية')
assert.equal(hiResPlan.detected_resolution, 'high-resolution')
const frenchPlan = buildImageSearchPlan('cherche des photos fond d’écran noir de luxe')
assert.match(frenchPlan.translated_query_en, /black/i)
assert.match(frenchPlan.translated_query_en, /wallpaper/i)
assert.equal(plan.target_sources[0], 'pinterest', 'Pinterest is the first provider for ordinary image requests')
assert.ok(plan.target_sources.includes('wikimedia_commons'))
assert.ok(plan.target_sources.includes('openverse'))

const pinterestPlan = buildImageSearchPlan('صور ديكور مودرن من بنترست')
assert.equal(pinterestPlan.target_sources[0], 'pinterest')

// Verify public browser endpoints, structured output, safe URLs, and partial-provider resilience.
const originalFetch = globalThis.fetch
const requested = []
globalThis.fetch = async (input) => {
  const url = String(input)
  requested.push(url)
  if (url.startsWith('/api/images/search?')) {
    return new Response(JSON.stringify({ images: [{
      id: 'pin-1', title: 'Pinterest decor inspiration', source: 'Pinterest',
      url: 'https://i.pinimg.com/736x/sample.jpg',
      fullUrl: 'https://i.pinimg.com/originals/sample.jpg',
      sourceUrl: 'https://www.pinterest.com/pin/123/',
      width: 1200, height: 1800, creator: 'Sample creator',
    }] }), { status: 200, headers: { 'content-type': 'application/json' } })
  }
  if (url.startsWith('https://commons.wikimedia.org/')) {
    return new Response(JSON.stringify({ query: { pages: {
      1: { pageid: 1, title: 'File:Studio.jpg', imageinfo: [{ url: 'https://upload.wikimedia.org/studio.jpg', thumburl: 'https://upload.wikimedia.org/thumb.jpg', width: 1600, height: 1000, mime: 'image/jpeg', descriptionurl: 'https://commons.wikimedia.org/wiki/File:Studio.jpg', extmetadata: { LicenseShortName: { value: 'CC BY-SA' } } }] },
    } } }), { status: 200, headers: { 'content-type': 'application/json' } })
  }
  if (url.startsWith('https://api.openverse.org/')) {
    return new Response(JSON.stringify({ results: [{
      id: 'ov-1', title: 'Open image', url: 'https://images.example/full.jpg',
      thumbnail: 'https://images.example/thumb.jpg', foreign_landing_url: 'https://openverse.org/image/ov-1',
      width: 800, height: 600, license: 'by', license_version: '4.0',
    }] }), { status: 200, headers: { 'content-type': 'application/json' } })
  }
  throw new Error('Unexpected request: ' + url)
}
try {
  const result = await searchClientImages(plan, { limit: 10 })
  assert.equal(result.results.length, 3)
  assert.equal(result.results[0].source, 'Pinterest', 'Pinterest results must lead the visual album')
  assert.equal(result.results[1].source, 'Wikimedia Commons')
  assert.equal(result.results[2].source, 'Openverse')
  assert.equal(result.results[0].dimensions.height, 1800)
  assert.equal(result.provider_status.pinterest, 'ok')
  assert.ok(result.external_searches.some((item) => item.source === 'Pinterest'))
  assert.ok(result.external_searches.some((item) => item.source === 'Unsplash'))
  assert.ok(requested.some((url) => url.startsWith('/api/images/search?') && url.includes('source=pinterest')))
  assert.ok(requested.some((url) => url.startsWith('https://commons.wikimedia.org/')))
  assert.ok(requested.some((url) => url.startsWith('https://api.openverse.org/')))
} finally {
  globalThis.fetch = originalFetch
}

const appSource = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8')
const dzChatBoxSource = readFileSync(new URL('../src/components/DZChatBox.tsx', import.meta.url), 'utf8')
const studioSource = readFileSync(new URL('../src/components/ImageSearchStudio.tsx', import.meta.url), 'utf8')
const studioCss = readFileSync(new URL('../src/styles/image-search-studio.css', import.meta.url), 'utf8')
assert.ok(appSource.indexOf('const response = await fetchAIResponse(apiMessages, selectedModel, abortRef.current.signal') < appSource.indexOf('imageSearchQuery: selectedModel ==='), 'the existing DZ Agent response must still be obtained before attaching the gallery')
assert.match(appSource, /imageSearchQuery: selectedModel === 'dz-agent' && isClientImageSearchQuery\(text\) \? text : undefined/)
assert.doesNotMatch(appSource, /isConfirmedImageSearchResponse/)
assert.match(appSource, /message\.imageSearchQuery && <ImageSearchStudio/)
assert.doesNotMatch(appSource, /if\s*\(selectedModel\s*===\s*'dz-agent'\s*&&\s*isClientImageSearchQuery\(text\)\)\s*\{/)
assert.match(studioSource, /import JSZip from 'jszip'/)
assert.match(studioSource, /تحميل الألبوم ZIP/)
assert.match(studioSource, /zip\.generateAsync/)
assert.match(studioCss, /\.dza-is-badge\.is-pinterest/)

console.log('Client image search studio tests passed.')


// Touch navigation is available in the full-screen image album.
assert.ok(studioSource.includes('onTouchStart=') && studioSource.includes('onTouchEnd='), 'image lightbox supports touch swipes');
assert.ok(studioSource.includes('deltaX < 0') && studioSource.includes('setZoom(1)'), 'swiping changes the active image and resets zoom');
