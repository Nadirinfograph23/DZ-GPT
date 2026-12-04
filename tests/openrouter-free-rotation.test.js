import assert from 'node:assert/strict'

process.env.OPENROUTER_API_KEY = 'test-openrouter-key'
process.env.OPENROUTER_FREE_MODELS = 'test/model-a:free,test/model-b:free'
const requested = []
globalThis.fetch = async (_url, options = {}) => {
  const body = JSON.parse(options.body || '{}')
  requested.push(body)
  return new Response(JSON.stringify({ choices: [{ message: { content: 'OpenRouter test response from ' + body.model + '.' } }] }), { status: 200, headers: { 'content-type': 'application/json' } })
}

const { testSingleProvider } = await import('../lib/ai-router/index.js')
const auto = await testSingleProvider('openrouter')
assert.equal(auto.model, 'openrouter:openrouter/free')
assert.equal(requested[0].model, 'openrouter/free')
assert.deepEqual(requested[0].provider, { data_collection: 'deny' })

const first = await testSingleProvider('openrouter-free')
const second = await testSingleProvider('openrouter-free')
assert.equal(first.model, 'openrouter-free:test/model-a:free')
assert.equal(second.model, 'openrouter-free:test/model-b:free')
assert.equal(requested.length, 3, 'one OpenRouter request per provider attempt')
assert.ok(requested.every(body => body.provider?.data_collection === 'deny'), 'free routes exclude providers that collect user data')

let failedAttempts = 0
globalThis.fetch = async () => { failedAttempts += 1; return new Response('rate limited', { status: 429 }) }
await assert.rejects(() => testSingleProvider('openrouter-free'))
assert.equal(failedAttempts, 1, 'a failed free request does not burn the daily quota by trying every model')

console.log('OpenRouter free model rotation tests passed')