import assert from 'node:assert/strict'

process.env.GEMINI_API_KEY = 'test-gemini-key'
delete process.env.GEMINI_MODELS

const requested = []
globalThis.fetch = async (url) => {
  const parsed = new URL(String(url))
  const model = parsed.pathname.split('/models/')[1].split(':')[0]
  requested.push(model)
  return new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text: 'Gemini response from ' + model + '.' }] } }] }), {
    status: 200, headers: { 'content-type': 'application/json' },
  })
}

const { testSingleProvider, getModelRotationSnapshot } = await import('../lib/ai-router/index.js')
assert.deepEqual(getModelRotationSnapshot().modelsByProvider.gemini, ['gemini-3.8-flash', 'gemini-3.1-flash-lite'])
process.env.GEMINI_MODELS = 'gemini-test-a,gemini-test-b'
assert.deepEqual(getModelRotationSnapshot().modelsByProvider.gemini, ['gemini-test-a', 'gemini-test-b'])
const first = await testSingleProvider('gemini')
const second = await testSingleProvider('gemini')
assert.equal(first.model, 'gemini:gemini-test-a')
assert.equal(second.model, 'gemini:gemini-test-b')
assert.deepEqual(requested, ['gemini-test-a', 'gemini-test-b'])

// If one model is unavailable, the next configured model must be tried.
process.env.GEMINI_MODELS = 'gemini-broken,gemini-working'
let attempted = []
globalThis.fetch = async (url) => {
  const parsed = new URL(String(url))
  const model = parsed.pathname.split('/models/')[1].split(':')[0]
  attempted.push(model)
  if (model === 'gemini-broken') return new Response('temporarily unavailable', { status: 503 })
  return new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text: 'Gemini failover response.' }] } }] }), {
    status: 200, headers: { 'content-type': 'application/json' },
  })
}
const fallback = await testSingleProvider('gemini')
assert.equal(fallback.model, 'gemini:gemini-working')
assert.deepEqual(attempted, ['gemini-broken', 'gemini-working'])

console.log('Gemini model rotation tests passed')