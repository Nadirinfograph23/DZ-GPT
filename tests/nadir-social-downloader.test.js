import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import {
  detectNadirSocialPlatform,
  extractNadirSocialLink,
  shouldOfferNadirSocialDownload,
  handleNadirSocialDownloadRequest,
} from '../lib/media/nadir-social-downloader.js'

test('recognises public Facebook, TikTok, Instagram and Pinterest video links only', () => {
  assert.equal(detectNadirSocialPlatform('https://www.facebook.com/share/r/abc123/'), 'facebook')
  assert.equal(detectNadirSocialPlatform('https://www.facebook.com/reel/1037917218558736/'), 'facebook')
  assert.equal(detectNadirSocialPlatform('https://fb.watch/abc123/'), 'facebook')
  assert.equal(detectNadirSocialPlatform('https://www.tiktok.com/@creator/video/123456'), 'tiktok')
  assert.equal(detectNadirSocialPlatform('https://vm.tiktok.com/ZSabc123/'), 'tiktok')
  assert.equal(detectNadirSocialPlatform('https://www.instagram.com/reel/C9abcDEF/'), 'instagram')
  assert.equal(detectNadirSocialPlatform('https://www.instagram.com/p/C9abcDEF/'), 'instagram')
  assert.equal(detectNadirSocialPlatform('https://www.instagram.com/nadir.infograph/'), null)
  assert.equal(detectNadirSocialPlatform('https://www.pinterest.com/pin/123456789012345/'), 'pinterest')
  assert.equal(detectNadirSocialPlatform('https://pin.it/AbCdEf12'), 'pinterest')
  assert.equal(detectNadirSocialPlatform('https://www.pinterest.com/nadir/board/'), null)
  assert.equal(detectNadirSocialPlatform('https://facebook.com.evil.example/watch?v=1'), null)
  assert.equal(detectNadirSocialPlatform('https://youtube.com/watch?v=abc'), null)
  assert.equal(detectNadirSocialPlatform('http://www.instagram.com/reel/C9abcDEF/'), null)
})

test('extracts a supported social URL and offers download only for a bare link or explicit download request', () => {
  assert.deepEqual(extractNadirSocialLink('شاهد https://www.tiktok.com/@a/video/123456،'), {
    url: 'https://www.tiktok.com/@a/video/123456',
    platform: 'tiktok',
  })
  assert.equal(shouldOfferNadirSocialDownload('https://www.facebook.com/share/r/abc123/'), true)
  assert.equal(shouldOfferNadirSocialDownload('حمّل هذا https://www.tiktok.com/@a/video/123456'), true)
  assert.equal(shouldOfferNadirSocialDownload('https://www.instagram.com/reel/C9abcDEF/'), true)
  assert.equal(shouldOfferNadirSocialDownload('https://www.pinterest.com/pin/123456789012345/'), true)
  assert.equal(shouldOfferNadirSocialDownload('من صاحب هذا الحساب؟ https://www.facebook.com/nadir/'), false)
  assert.equal(shouldOfferNadirSocialDownload('ما رأيك في هذا؟ https://www.tiktok.com/@a/video/123456'), false)
  assert.equal(shouldOfferNadirSocialDownload('https://youtube.com/watch?v=abc'), false)
})

test('streams TikTok media through the fixed Nadir Downloader host', async () => {
  let captured
  const fakeFetch = async (url) => {
    captured = new URL(url)
    return new Response(new Uint8Array([0, 0, 0, 24, 102, 116, 121, 112]), {
      status: 200,
      headers: { 'content-type': 'video/mp4', 'content-length': '8' },
    })
  }
  const request = new Request('https://dzagent.app/api/social-download?url=' +
    encodeURIComponent('https://www.tiktok.com/@creator/video/123456'), {
      headers: { 'CF-Connecting-IP': '198.51.100.10', 'Sec-Fetch-Site': 'same-origin' },
    })
  const response = await handleNadirSocialDownloadRequest(request, {}, fakeFetch)
  assert.equal(response.status, 200)
  assert.equal(captured.hostname, 'nadir-downloader-test-test.up.railway.app')
  assert.equal(captured.pathname, '/api/proxy')
  assert.equal(captured.searchParams.get('platform'), 'tiktok')
  assert.equal(captured.searchParams.get('format'), 'mp4')
  assert.equal(response.headers.get('content-type'), 'video/mp4')
  assert.equal((await response.arrayBuffer()).byteLength, 8)
})

test('passes the original Facebook URL to the downloader proxy', async () => {
  let captured
  const originalUrl = 'https://www.facebook.com/reel/1037917218558736/'
  const fakeFetch = async (url) => {
    captured = new URL(url)
    return new Response(new Uint8Array([0, 0, 0, 24, 102, 116, 121, 112]), {
      status: 200, headers: { 'content-type': 'video/mp4' },
    })
  }
  const request = new Request('https://dzagent.app/api/social-download?url=' + encodeURIComponent(originalUrl), {
    headers: { 'CF-Connecting-IP': '198.51.100.12', 'Sec-Fetch-Site': 'same-origin' },
  })
  const response = await handleNadirSocialDownloadRequest(request, {}, fakeFetch)
  assert.equal(response.status, 200)
  assert.equal(captured.searchParams.get('platform'), 'facebook')
  assert.equal(captured.searchParams.get('url'), originalUrl)
  assert.equal((await response.arrayBuffer()).byteLength, 8)
})

test('routes Instagram and Pinterest through the same downloader proxy', async () => {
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

test('does not intercept developer fixed answers and runs before generic AI only', () => {
  const worker = readFileSync(new URL('../workers/entry.js', import.meta.url), 'utf8')
  const developerGuard = worker.indexOf('if (isWorkerDeveloperQuestion(lastUser))')
  const staticGuard = worker.indexOf('const staticAnswer = lookupStaticFact(lastUser)')
  const socialGuard = worker.indexOf('if (shouldOfferNadirSocialDownload(lastUser))')
  const sharedAi = worker.indexOf('// ── SHARED AI ROUTER — single source of truth for provider fallback ──')
  assert.ok(developerGuard >= 0 && developerGuard < socialGuard, 'developer fixed answer must precede social download routing')
  assert.ok(staticGuard >= 0 && staticGuard < socialGuard, 'static programmed answers must precede social download routing')
  assert.ok(socialGuard >= 0 && socialGuard < sharedAi, 'social links must be routed before generic AI fallback')
  assert.match(worker, /url.pathname === '\/api\/social-download'/, 'Worker must expose the same-origin social download stream')
})

