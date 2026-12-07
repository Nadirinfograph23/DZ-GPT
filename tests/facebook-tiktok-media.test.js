import assert from 'node:assert/strict'
import {
  detectMediaPlatform,
  extractMediaLink,
  getUniversalDownloaderBase,
  shouldOfferMediaDownload,
  universalDownloaderRequest,
} from '../lib/media/universal-downloader.js'

const valid = [
  ['https://www.facebook.com/reel/123456789/', 'facebook'],
  ['https://www.facebook.com/watch/?v=123456789', 'facebook'],
  ['https://fb.watch/abc123/', 'facebook'],
  ['https://www.tiktok.com/@creator/video/123456789', 'tiktok'],
  ['https://vt.tiktok.com/ZSsWvRvyV/', 'tiktok'],
  ['https://vm.tiktok.com/ZSsWvRvyV/', 'tiktok'],
]
for (const [url, platform] of valid) assert.equal(detectMediaPlatform(url), platform, url)

const invalid = [
  'https://www.facebook.com/nadir.infograph23',
  'https://www.tiktok.com/@creator',
  'https://facebook.com.evil.example/reel/123',
  'https://tiktok.com.evil.example/@a/video/123',
  'https://user:pass@facebook.com/reel/123',
  'https://facebook.com:443/reel/123',
  'https://www.instagram.com/reel/ABC123/',
  'https://pin.it/abc123',
  'https://youtube.com/watch?v=abcdefghijk',
]
for (const url of invalid) assert.equal(detectMediaPlatform(url), null, url)

assert.deepEqual(extractMediaLink('شاهد هذا https://vt.tiktok.com/ZSsWvRvyV/ شكراً'), {
  url: 'https://vt.tiktok.com/ZSsWvRvyV/',
  platform: 'tiktok',
})
assert.equal(shouldOfferMediaDownload('https://fb.watch/abc123/'), true)
assert.equal(shouldOfferMediaDownload('حمّل هذا الفيديو https://www.facebook.com/reel/123/'), true)
assert.equal(shouldOfferMediaDownload('اشرح لي هذا المنشور https://www.tiktok.com/@a/video/123'), false)
assert.equal(shouldOfferMediaDownload('https://www.tiktok.com/@a/video/123 سؤال آخر'), false)

assert.equal(getUniversalDownloaderBase({}).startsWith('https://'), true)
assert.throws(() => getUniversalDownloaderBase({ UNIVERSAL_DOWNLOADER_API_URL: 'http://localhost:8000' }))

let captured
const fakeFetch = async (url, init) => {
  captured = { url: String(url), init }
  return new Response(JSON.stringify({ success: true }), { status: 200 })
}
await universalDownloaderRequest('/api/dzagent/extract', {
  method: 'POST',
  body: JSON.stringify({ url: valid[0][0] }),
}, { UNIVERSAL_DOWNLOADER_API_KEY: 'test-only-key' }, fakeFetch)
assert.equal(captured.url, 'https://uvd-dzagent-test-test.up.railway.app/api/dzagent/extract')
assert.equal(new Headers(captured.init.headers).get('X-DZAgent-Key'), 'test-only-key')
console.log('Facebook/TikTok media-link tests passed')
