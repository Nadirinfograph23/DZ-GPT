import assert from 'node:assert/strict'

process.env.NVIDIA_API_KEY = 'test-nvidia-key'
process.env.NVIDIA_MODELS = 'nvidia/nemotron-3.5-lightning-30b-a3b,nvidia/nemotron-3-ultra-550b-a55b'
const requested = []
globalThis.fetch = async (_url, options = {}) => {
  const body = JSON.parse(options.body || '{}')
  requested.push(body)
  return new Response(JSON.stringify({ choices: [{ message: { content: 'NVIDIA test response from ' + body.model + '.' } }] }), { status: 200, headers: { 'content-type': 'application/json' } })
}

const { testSingleProvider, getModelRotationSnapshot } = await import('../lib/ai-router/index.js')
assert.deepEqual(getModelRotationSnapshot().modelsByProvider.nvidia, ['nvidia/nemotron-3.5-lightning-30b-a3b', 'nvidia/nemotron-3-ultra-550b-a55b'])
const first = await testSingleProvider('nvidia')
const second = await testSingleProvider('nvidia')
assert.equal(first.model, 'nvidia:nvidia/nemotron-3.5-lightning-30b-a3b')
assert.equal(second.model, 'nvidia:nvidia/nemotron-3-ultra-550b-a55b')
assert.deepEqual(requested.map(item => item.model), ['nvidia/nemotron-3.5-lightning-30b-a3b', 'nvidia/nemotron-3-ultra-550b-a55b'])
assert.deepEqual(requested[0].chat_template_kwargs, { enable_thinking: false })
assert.equal(requested[1].reasoning_effort, 'none')

process.env.NVIDIA_MODELS = 'nvidia/broken,nvidia/working'
let attempted = []
globalThis.fetch = async (_url, options = {}) => {
  const body = JSON.parse(options.body || '{}')
  const model = body.model
  attempted.push(model)
  if (model === 'nvidia/broken') return new Response('temporarily unavailable', { status: 503 })
  return new Response(JSON.stringify({ choices: [{ message: { content: 'NVIDIA failover response.' } }] }), { status: 200, headers: { 'content-type': 'application/json' } })
}
const fallback = await testSingleProvider('nvidia')
assert.equal(fallback.model, 'nvidia:nvidia/working')
assert.deepEqual(attempted, ['nvidia/broken', 'nvidia/working'])

console.log('NVIDIA model rotation tests passed')