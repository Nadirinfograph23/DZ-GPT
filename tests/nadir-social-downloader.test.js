import test from 'node:test'
import assert from 'node:assert/strict'
import {
  detectNadirSocialPlatform,
  extractNadirSocialLink,
  shouldOfferNadirSocialDownload,
  handleNadirSocialDownloadRequest,
} from '../lib/media/nadir-social-downloader.js'

test('recognises public Facebook, TikTok, Instagram and Pinterest video links only', () => {
  assert.equal(detectNadirSocialPlatform('https://www.facebook.com/share/r/abc123/'), 'facebook')
  assert.equal(detectNadirSocialPlatform('https://www.facebook.com/reel/1037917218558736/'), 'facebook')
  assert.equal(detectNadirSocialPlatform('https://www.facebook.com/reel/1037917218558736/?referral_source=external_deeplink&original_uri=https://www.facebook.com/share/r/1MRjqsTMUV/'), 'facebook')
  assert.equal(detectNadirSocialPlatform('https://fb.watch/abc123/'), 'facebook')
  assert.equal(detectNadirSocialPlatform('https://www.tiktok.com/@creator/video/123456'), 'tiktok')
  assert.equal(detectNadirSocialPlatform('https://vm.tiktok.com/ZSabc123/'), 'tiktok')
  assert.equal(detectNadirSocialPlatform('https://www.instagram.com/reel/C9abcDEF/'), 'instagram')
  assert.equal(detectNadirSocialPlatform('https://www.instagram.com/p/C9abcDEF/'), 'instagram')
  assert.equal(detectNadirSocialPlatform('https://www.instagram.com/nadir.infograph/'), null)
  assert.equal(detectNadirSocialPlatform('https://www.pinterest.com/pin/123456789012345/'), 'pinterest')
  assert.equal(detectNadirSocialPlatform('https://pin.it/AbCdEf12'), 'pinterest')
  assert.equal(detectNadirSocialPlatform('https://www.pinterest.com/nadir/board/'), null)
  assert.equal(detectNadirSocialPlatform('https://www.facebook.com/nadir.infograph'), null)
  assert.equal(detectNadirSocialPlatform('https://www.tiktok.com/@creator'), null)
  assert.equal(detectNadirSocialPlatform('https://facebook.com.evil.example/watch?v=1'), null)
  assert.equal(detectNadirSocialPlatform('https://youtube.com/watch?v=1'), null)
})

test('extracts social URL and offers card only for bare URL or explicit download intent', () => {
  assert.deepEqual(extractNadirSocialLink('شاهد https://www.tiktok.com/@a/video/123456،'), {
    url: 'https://www.tiktok.com/@a/video/123456',
    platform: 'tiktok',
  })
  assert.equal(shouldOfferNadirSocialDownload('https://www.facebook.com/share/r/abc123/'), true)
  assert.equal(shouldOfferNadirSocialDownload('https://www.facebook.com/reel/1037917218558736/'), true)
  assert.equal(shouldOfferNadirSocialDownload('حمّل هذا https://www.tiktok.com/@a/video/123456'), true)
  assert.equal(shouldOfferNadirSocialDownload('https://www.instagram.com/reel/C9abcDEF/'), true)
  assert.equal(shouldOfferNadirSocialDownload('https://www.pinterest.com/pin/123456789012345/'), true)
  assert.equal(shouldOfferNadirSocialDownload('من صاحب هذا الحساب؟ https://www.facebook.com/nadir/'), false)
  assert.equal(shouldOfferNadirSocialDownload('https://youtube.com/watch?v=abc'), false)
})

test('streams TikTok media through the fixed Nadir Downloader host', async () => {
  let captured
  const fakeFetch = async (url, init) => {
    captured = { url: new URL(url), init }
    return new Response(new Uint8Array([0, 0, 0, 24, 102, 116, 121, 112]), {
      status: 200,
      headers: {
        'content-type': 'video/mp4',
        'content-disposition': 'attachment; filename="sample.mp4"',
        'content-length': '8',
      },
    })
  }
  const request = new Request('https://dzagent.app/api/social-download?url=' +
    encodeURIComponent('https://www.tiktok.com/@creator/video/123456'), {
      headers: { 'CF-Connecting-IP': '198.51.100.10', 'Sec-Fetch-Site': 'same-origin' },
    })
  const response = await handleNadirSocialDownloadRequest(request, {}, fakeFetch)
  assert.equal(response.status, 200)
  assert.equal(captured.url.hostname, 'nadir-downloader-test-test.up.railway.app')
  assert.equal(captured.url.pathname, '/api/proxy')
  assert.equal(captured.url.searchParams.get('platform'), 'tiktok')
  assert.equal(captured.url.searchParams.get('format'), 'mp4')
  assert.equal(response.headers.get('content-type'), 'video/mp4')
  assert.equal((await response.arrayBuffer()).byteLength, 8)
})

test('passes the original Facebook post URL to the proxy for audio/video remuxing', async () => {
  let captured
  const fakeFetch = async (url, init) => {
    captured = { url: new URL(url), init }
    return new Response(new Uint8Array([0, 0, 0, 24, 102, 116, 121, 112]), {
      status: 200,
      headers: { 'content-type': 'video/mp4' },
    })
  }
  const originalUrl = 'https://www.facebook.com/reel/1037917218558736/'
  const request = new Request('https://dzagent.app/api/social-download?url=' +
    encodeURIComponent(originalUrl), {
      headers: { 'CF-Connecting-IP': '198.51.100.12', 'Sec-Fetch-Site': 'same-origin' },
    })
  const response = await handleNadirSocialDownloadRequest(request, {}, fakeFetch)
  assert.equal(response.status, 200)
  assert.equal(captured.url.pathname, '/api/proxy')
  assert.equal(captured.url.searchParams.get('platform'), 'facebook')
  assert.equal(captured.url.searchParams.get('url'), originalUrl)
  assert.equal((await response.arrayBuffer()).byteLength, 8)
})

test('rejects invalid, cross-origin, and unsupported methods without upstream calls', async () => {
  let calls = 0
  const fakeFetch = async () => { calls++; return new Response('') }
  const invalid = await handleNadirSocialDownloadRequest(new Request('https://dzagent.app/api/social-download?url=https%3A%2F%2Fevil.example%2Ffile.mp4'), {}, fakeFetch)
  assert.equal(invalid.status, 400)
  const crossOrigin = await handleNadirSocialDownloadRequest(new Request('https://dzagent.app/api/social-download?url=' +
    encodeURIComponent('https://fb.watch/abc123/'), { headers: { Origin: 'https://evil.example' } }), {}, fakeFetch)
  assert.equal(crossOrigin.status, 403)
  const post = await handleNadirSocialDownloadRequest(new Request('https://dzagent.app/api/social-download', { method: 'POST' }), {}, fakeFetch)
  assert.equal(post.status, 405)
  assert.equal(calls, 0)
})

test('routes Instagram and Pinterest original links through the same downloader proxy', async () => {
  for (const [platform, sourceUrl, ip] of [
    ['instagram', 'https://www.instagram.com/reel/C9abcDEF/', '198.51.100.21'],
    ['pinterest', 'https://www.pinterest.com/pin/123456789012345/', '198.51.100.22'],
  ]) {
    let captured
    const fakeFetch = async url => {
      captured = new URL(url)
      return new Response(new Uint8Array([0, 0, 0, 24, 102, 116, 121, 112]), {
        status: 200, headers: { 'content-type': 'video/mp4', 'content-length': '8' },
      })
    }
    const request = new Request('https://dzagent.app/api/social-download?url=' + encodeURIComponent(sourceUrl), {
      headers: { 'CF-Connecting-IP': ip, 'Sec-Fetch-Site': 'same-origin' },
    })
    const response = await handleNadirSocialDownloadRequest(request, {}, fakeFetch)
    assert.equal(response.status, 200)
    assert.equal(captured.searchParams.get('platform'), platform)
    assert.equal(captured.searchParams.get('url'), sourceUrl)
    assert.equal((await response.arrayBuffer()).byteLength, 8)
  }
})
