import assert from 'node:assert/strict'
import worker from '../workers/entry.js'

const originalFetch = globalThis.fetch
try {
  let captured
  globalThis.fetch = async (input, init = {}) => {
    captured = { url: String(input), init }
    return new Response(Buffer.from('valid-video-bytes'), {
      status: 200,
      headers: {
        'content-type': 'video/mp4',
        'content-length': '17',
        'content-disposition': 'attachment; filename="sample.mp4"',
      },
    })
  }

  const request = new Request(
    'https://dzagent.app/api/dz-tube/download?url=https%3A%2F%2Fyoutu.be%2FjNQXAC9IVRw&format=mp4&quality=144',
    { headers: { range: 'bytes=0-15' } },
  )
  const response = await worker.fetch(request, {
    DZTUBE_BACKEND_URL: 'https://downloads.dzagent.app/download',
    DZTUBE_BACKEND_TOKEN: 'test-secret',
  })
  assert.equal(response.status, 200)
  assert.equal(response.headers.get('content-type'), 'video/mp4')
  assert.equal(response.headers.get('content-disposition'), 'attachment; filename="sample.mp4"')
  assert.equal(response.headers.get('content-length'), '17')
  assert.equal(await response.text(), 'valid-video-bytes')
  assert.equal(captured.url, 'https://downloads.dzagent.app/download?url=https%3A%2F%2Fyoutu.be%2FjNQXAC9IVRw&format=mp4&quality=144')
  assert.equal(new Headers(captured.init.headers).get('authorization'), 'Bearer test-secret')
  assert.equal(new Headers(captured.init.headers).get('range'), 'bytes=0-15')

  globalThis.fetch = async () => new Response('{"error":"no media"}', {
    status: 200, headers: { 'content-type': 'application/json' },
  })
  const invalid = await worker.fetch(new Request('https://dzagent.app/api/dz-tube/download?url=x'), {
    DZTUBE_BACKEND_URL: 'https://downloads.dzagent.app/download',
    DZTUBE_BACKEND_TOKEN: 'test-secret',
  })
  assert.equal(invalid.status, 502)
  assert.match(await invalid.text(), /did not return a media stream/)

  console.log('DZTube self-hosted backend proxy tests passed (10 assertions)')
} finally {
  globalThis.fetch = originalFetch
}
