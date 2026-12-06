import test from 'node:test'
import assert from 'node:assert/strict'
import { allowMediaPreviewRate, handleMediaLinkRequest } from '../lib/media/media-link-worker.js'

const request = (path, { method = 'POST', origin = 'https://dzagent.app', ip = '203.0.113.10', body } = {}) =>
  new Request('https://dzagent.app' + path, {
    method,
    headers: {
      ...(origin ? { Origin: origin } : {}),
      'CF-Connecting-IP': ip,
      ...(body !== undefined ? { 'content-type': 'application/json' } : {}),
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  })

test('media-link rejects cross-origin and origin-less POST requests', async () => {
  const crossOrigin = await handleMediaLinkRequest(request('/api/media-link/preview', {
    origin: 'https://evil.example',
    body: { url: 'https://www.instagram.com/reel/abc/' },
  }))
  assert.equal(crossOrigin.status, 403)

  const noOrigin = await handleMediaLinkRequest(request('/api/media-link/download', {
    origin: null,
    body: { url: 'https://www.instagram.com/reel/abc/' },
  }))
  assert.equal(noOrigin.status, 403)
})

test('media-link rejects cross-site fetch metadata and disables CORS preflight', async () => {
  const crossSite = await handleMediaLinkRequest(new Request('https://dzagent.app/api/media-link/preview', {
    method: 'POST',
    headers: {
      Origin: 'https://dzagent.app',
      'Sec-Fetch-Site': 'cross-site',
      'content-type': 'application/json',
    },
    body: JSON.stringify({ url: 'https://www.instagram.com/reel/abc/' }),
  }))
  assert.equal(crossSite.status, 403)

  const preflight = await handleMediaLinkRequest(request('/api/media-link/preview', { method: 'OPTIONS' }))
  assert.equal(preflight.status, 405)
})

test('media-link applies isolate-local preview burst limits per client IP', async () => {
  const ip = '198.51.100.44'
  const responses = []
  for (let i = 0; i < 6; i++) {
    responses.push(await handleMediaLinkRequest(request('/api/media-link/preview', {
      ip,
      body: { url: 'https://www.instagram.com/reel/abc/' },
    }), {}))
  }
  assert.equal(responses.slice(0, 5).every(response => response.status !== 429), true)
  assert.equal(responses[5].status, 429)
})


test('chat preview guard shares the same per-isolate preview bucket', () => {
  const ip = '192.0.2.219'
  const previewRequest = new Request('https://dzagent.app/api/dz-agent-chat', {
    method: 'POST',
    headers: { Origin: 'https://dzagent.app', 'CF-Connecting-IP': ip },
  })
  assert.equal(allowMediaPreviewRate(previewRequest), true)
  assert.equal(allowMediaPreviewRate(previewRequest), true)
  assert.equal(allowMediaPreviewRate(previewRequest), true)
  assert.equal(allowMediaPreviewRate(previewRequest), true)
  assert.equal(allowMediaPreviewRate(previewRequest), true)
  assert.equal(allowMediaPreviewRate(previewRequest), false)
})
