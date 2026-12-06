import test from 'node:test'
import assert from 'node:assert/strict'
import {
  detectMediaPlatform,
  extractMediaLink,
  getUniversalDownloaderBase,
  shouldOfferMediaDownload,
  universalDownloaderRequest,
} from '../lib/media/universal-downloader.js'

test('detects primary social platforms and short links', () => {
  assert.equal(detectMediaPlatform('https://www.facebook.com/share/r/abc/'), 'facebook')
  assert.equal(detectMediaPlatform('https://fb.watch/abc/'), 'facebook')
  assert.equal(detectMediaPlatform('https://vt.tiktok.com/ZSabc/'), 'tiktok')
  assert.equal(detectMediaPlatform('https://www.instagram.com/reel/abc/'), 'instagram')
  assert.equal(detectMediaPlatform('https://www.instagram.com/nadir.infograph/'), null)
  assert.equal(detectMediaPlatform('https://www.facebook.com/profile.php?id=123'), null)
  assert.equal(detectMediaPlatform('https://www.tiktok.com/@creator/video/12345'), 'tiktok')
  assert.equal(detectMediaPlatform('https://www.tiktok.com/@creator'), null)
  assert.equal(detectMediaPlatform('https://www.pinterest.com/pin/123456/'), 'pinterest')
  assert.equal(detectMediaPlatform('https://www.pinterest.com/creator/'), null)
  assert.equal(detectMediaPlatform('https://pin.it/abc'), 'pinterest')
})

test('detects additional yt-dlp platforms by video permalink shape', () => {
  assert.equal(detectMediaPlatform('https://x.com/user/status/123456'), 'x')
  assert.equal(detectMediaPlatform('https://twitter.com/user/status/123456'), 'x')
  assert.equal(detectMediaPlatform('https://vimeo.com/123456'), 'vimeo')
  assert.equal(detectMediaPlatform('https://www.dailymotion.com/video/x123abc'), 'dailymotion')
  assert.equal(detectMediaPlatform('https://dai.ly/x123abc'), 'dailymotion')
  assert.equal(detectMediaPlatform('https://www.reddit.com/r/videos/comments/abc123/title/'), 'reddit')
  assert.equal(detectMediaPlatform('https://v.redd.it/abc123'), 'reddit')
  assert.equal(detectMediaPlatform('https://www.twitch.tv/videos/123456'), 'twitch')
  assert.equal(detectMediaPlatform('https://clips.twitch.tv/InterestingClip'), 'twitch')
  assert.equal(detectMediaPlatform('https://www.threads.net/@user/post/abc123'), 'threads')
  assert.equal(detectMediaPlatform('https://www.snapchat.com/spotlight/abc123'), 'snapchat')
  assert.equal(detectMediaPlatform('https://streamable.com/abc123'), 'streamable')
  assert.equal(detectMediaPlatform('https://rumble.com/v123abc-title.html'), 'rumble')
  assert.equal(detectMediaPlatform('https://vk.com/video-123_456'), 'vk')
  assert.equal(detectMediaPlatform('https://ok.ru/video/123456'), 'ok')
})

test('rejects lookalike, credentialed, port-bearing and unsupported URLs', () => {
  assert.equal(detectMediaPlatform('https://facebook.com.evil.example/video'), null)
  assert.equal(detectMediaPlatform('https://notfacebook.com/video'), null)
  assert.equal(detectMediaPlatform('https://user:pass@facebook.com/video'), null)
  assert.equal(detectMediaPlatform('https://facebook.com:8443/video'), null)
  assert.equal(detectMediaPlatform('javascript:alert(1)'), null)
  assert.equal(detectMediaPlatform('https://youtube.com/watch?v=abc'), null)
  assert.equal(detectMediaPlatform('https://x.com/user'), null)
  assert.equal(detectMediaPlatform('https://vimeo.com/user'), null)
})

test('extracts a supported URL from a chat message and strips trailing punctuation', () => {
  assert.deepEqual(
    extractMediaLink('شاهد هذا https://www.instagram.com/reel/abc/?x=1،'),
    { url: 'https://www.instagram.com/reel/abc/?x=1', platform: 'instagram' },
  )
  assert.equal(extractMediaLink('لا يوجد رابط هنا'), null)
})

test('only offers download for a bare social URL or an explicit download request', () => {
  assert.equal(shouldOfferMediaDownload('https://www.instagram.com/reel/abc/'), true)
  assert.equal(shouldOfferMediaDownload('شاهد وحمّل هذا الفيديو https://www.facebook.com/share/r/abc/'), true)
  assert.equal(shouldOfferMediaDownload('download this https://www.tiktok.com/@a/video/1'), true)
  assert.equal(shouldOfferMediaDownload('حمّل هذا https://v.redd.it/abc123'), true)
  assert.equal(shouldOfferMediaDownload('تفاصيل: https://example.com/page ثم حمّل https://www.instagram.com/reel/abc/'), true)
  assert.equal(shouldOfferMediaDownload('من هو مطورك؟ https://www.instagram.com/nadir/'), false)
  assert.equal(shouldOfferMediaDownload('حمّل هذا الحساب https://www.instagram.com/nadir/'), false)
  assert.equal(shouldOfferMediaDownload('ابحث عن معلومات حول هذا الحساب https://www.instagram.com/example/'), false)
  assert.equal(shouldOfferMediaDownload('https://youtube.com/watch?v=abc'), false)
})

test('restricts upstream base URL to HTTPS Railway domains', () => {
  assert.equal(
    getUniversalDownloaderBase({ UNIVERSAL_DOWNLOADER_API_URL: 'https://uvd-dzagent-test-test.up.railway.app/path' }),
    'https://uvd-dzagent-test-test.up.railway.app',
  )
  assert.throws(() => getUniversalDownloaderBase({ UNIVERSAL_DOWNLOADER_API_URL: 'http://uvd.up.railway.app' }))
  assert.throws(() => getUniversalDownloaderBase({ UNIVERSAL_DOWNLOADER_API_URL: 'https://example.com' }))
})

test('sends the server-side API key only to the approved extraction endpoint', async () => {
  let captured
  const fakeFetch = async (url, init) => {
    captured = { url, init }
    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { 'content-type': 'application/json' },
    })
  }
  const response = await universalDownloaderRequest(
    '/api/dzagent/extract',
    { method: 'POST', body: JSON.stringify({ url: 'https://www.tiktok.com/@a/video/1' }) },
    {
      UNIVERSAL_DOWNLOADER_API_URL: 'https://uvd-dzagent-test-test.up.railway.app',
      UNIVERSAL_DOWNLOADER_API_KEY: 'test-secret',
    },
    fakeFetch,
  )
  assert.equal(response.status, 200)
  assert.equal(captured.init.headers['X-DZAgent-Key'], 'test-secret')
  assert.equal(captured.init.redirect, 'manual')
  assert.equal(new URL(captured.url).pathname, '/api/dzagent/extract')
  await assert.rejects(() => universalDownloaderRequest('/api/private', {}, {
    UNIVERSAL_DOWNLOADER_API_KEY: 'test-secret',
  }, fakeFetch))
})
