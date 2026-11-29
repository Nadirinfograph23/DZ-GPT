import assert from 'node:assert/strict'
import {
  COBALT_INSTANCES,
  getCobaltQualityFallbacks,
  getCobaltResultUrl,
  isAllowedCobaltUrl,
  isAllowedDownloadUrl,
  isUsableMediaResponse,
  shouldAttemptCobaltFallback,
} from '../src/lib/dz-tube-download-fallback.js'

for (const status of [0, 404, 408, 425, 500, 502, 503, 504, 599]) {
  assert.equal(shouldAttemptCobaltFallback(status), true, `status ${status} should use the fallback`)
}

for (const status of [200, 400, 401, 403, 429]) {
  assert.equal(shouldAttemptCobaltFallback(status), false, `status ${status} should not use the fallback`)
}

assert.equal(getCobaltResultUrl({ status: 'tunnel', url: 'https://cdn.example/file.mp4' }), 'https://cdn.example/file.mp4')
assert.equal(getCobaltResultUrl({ status: 'redirect', url: 'https://cdn.example/file.mp4' }), 'https://cdn.example/file.mp4')
assert.equal(getCobaltResultUrl({ status: 'stream', url: 'https://cdn.example/file.mp4' }), 'https://cdn.example/file.mp4')
assert.equal(getCobaltResultUrl({ status: 'success', url: 'https://cdn.example/file.mp4' }), 'https://cdn.example/file.mp4')
assert.equal(getCobaltResultUrl({ status: 'error', url: 'https://cdn.example/file.mp4' }), null)
assert.equal(getCobaltResultUrl({ status: 'local-processing', url: 'https://cdn.example/file.mp4' }), null)
assert.equal(getCobaltResultUrl({ status: 'tunnel', url: 'http://cdn.example/file.mp4' }), null)
assert.equal(getCobaltResultUrl({ status: 'tunnel', url: '/download/file.mp4' }), null)
assert.deepEqual(getCobaltQualityFallbacks('720'), ['720', '480', '360', '240', '144'])
assert.deepEqual(getCobaltQualityFallbacks('360'), ['360', '240', '144'])
assert.deepEqual(getCobaltQualityFallbacks('144'), ['144'])
assert.deepEqual(getCobaltQualityFallbacks('max'), ['max', '4320', '2160', '1440', '1080', '720', '480', '360', '240', '144'])
assert.deepEqual(getCobaltQualityFallbacks('best'), ['360', '240', '144'])
assert.equal(COBALT_INSTANCES.length, 5)
assert.equal(new Set(COBALT_INSTANCES).size, COBALT_INSTANCES.length)
assert.ok(COBALT_INSTANCES.every(value => value.startsWith('https://')))
assert.equal(isAllowedCobaltUrl('https://api.cobalt.best/api/download'), true)
assert.equal(isAllowedCobaltUrl('https://cdn.example/file.mp4'), false)
assert.equal(isAllowedDownloadUrl('https://rr3---sn.googlevideo.com/videoplayback?id=1'), true)
assert.equal(isAllowedDownloadUrl('https://googlevideo.com/file.mp4'), true)
assert.equal(isAllowedDownloadUrl('https://googlevideo.com.evil.example/file.mp4'), false)
assert.equal(isAllowedDownloadUrl('https://evilgooglevideo.com/file.mp4'), false)
assert.equal(isAllowedDownloadUrl('https://user@rr3.googlevideo.com/file.mp4'), false)
assert.equal(isAllowedDownloadUrl('https://rr3.googlevideo.com:8443/file.mp4'), false)
assert.equal(isAllowedDownloadUrl('http://rr3.googlevideo.com/file.mp4'), false)
assert.equal(isAllowedCobaltUrl('http://api.cobalt.best/file'), false)
assert.equal(isUsableMediaResponse({ size: 1024, contentType: 'video/mp4', prefix: '\\u0000\\u0000ftyp' }), true)
assert.equal(isUsableMediaResponse({ size: 0, contentType: 'video/mp4' }), false)
assert.equal(isUsableMediaResponse({ size: 1024, contentType: 'application/json', prefix: '{"error":"blocked"}' }), false)
assert.equal(isUsableMediaResponse({ size: 1024, contentType: 'text/html', prefix: '<html>' }), false)
assert.equal(isUsableMediaResponse({ size: 1024, contentType: 'application/octet-stream', prefix: '<!doctype html>' }), false)

console.log('DZ Tube download fallback tests passed (45 assertions)')
