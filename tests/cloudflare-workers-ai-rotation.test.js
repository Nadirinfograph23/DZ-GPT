import assert from 'node:assert/strict'

process.env.CF_ACCOUNT_ID = 'test-account-id'
process.env.CF_API_TOKEN = 'test-cloudflare-token'
process.env.CF_AI_MODELS = '@cf/test/model-a,@cf/test/model-b'

const requestedModels = []
globalThis.fetch = async (url, options = {}) => {
  const payload = JSON.parse(options.body || '{}')
  requestedModels.push(payload.model)
  return new Response(JSON.stringify({
    choices: [{ message: { content: 'Cloudflare provider test response.' } }],
  }), { status: 200, headers: { 'content-type': 'application/json' } })
}

const { callAIRouter, getProviderStatus, getModelRotationSnapshot } = await import('../lib/ai-router/index.js')

const status = getProviderStatus().find(provider => provider.name === 'cloudflare-workers-ai')
assert.equal(status?.available, true, 'Cloudflare provider is available only when account ID and API token exist')

const models = getModelRotationSnapshot().modelsByProvider['cloudflare-workers-ai']
assert.deepEqual(models, ['@cf/test/model-a', '@cf/test/model-b'], 'configured Cloudflare models are exposed in the rotation snapshot')

const first = await callAIRouter([{ role: 'user', content: 'Say hello' }], { taskHint: 'general', max_tokens: 64 })
const second = await callAIRouter([{ role: 'user', content: 'Say hello again' }], { taskHint: 'general', max_tokens: 64 })

assert.equal(first.model, 'cloudflare-workers-ai:@cf/test/model-a')
assert.equal(second.model, 'cloudflare-workers-ai:@cf/test/model-b')
assert.deepEqual(requestedModels, ['@cf/test/model-a', '@cf/test/model-b'], 'the starting model rotates between requests')
assert.ok(!JSON.stringify(status).includes('test-cloudflare-token'), 'provider diagnostics never expose credentials')

console.log('Cloudflare Workers AI provider rotation tests passed')
