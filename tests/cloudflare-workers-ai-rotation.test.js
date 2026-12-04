import assert from 'node:assert/strict'

process.env.CF_ACCOUNT_ID = 'test-account-id'
process.env.CF_API_TOKEN = 'test-cloudflare-token'
process.env.CF_AI_MODELS = '@cf/test/model-a,@cf/test/model-b'

const requestedModels = []
globalThis.fetch = async (url, options = {}) => {
  const payload = JSON.parse(options.body || '{}')
  requestedModels.push(payload.model)
  globalThis.__lastCloudflareBody = options.body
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
assert.equal(JSON.parse(globalThis.__lastCloudflareBody || '{}').options?.rejectIfBusy, true)
assert.ok(!JSON.stringify(status).includes('test-cloudflare-token'), 'provider diagnostics never expose credentials')

console.log('Cloudflare Workers AI provider rotation tests passed')


// Native Workers AI binding works without an API token or account ID.
delete process.env.CF_ACCOUNT_ID
delete process.env.CF_API_TOKEN
delete process.env.CF_AI_MODELS
process.env.CLOUDFLARE_AI_MODELS = '@cf/zai-org/glm-4.7-flash,@cf/google/gemma-4-26b-a4b-it'
process.env.CF_AI_GATEWAY_ID = 'dzagent-ai'
const bindingModels = []
globalThis.__DZ_CF_AI = { async run(model, input, options) { bindingModels.push({ model, max_tokens: input.max_tokens, chat_template_kwargs: input.chat_template_kwargs, options }); return { response: 'Native Cloudflare AI binding test response.' } } }
const bindingStatus = getProviderStatus().find(provider => provider.name === 'cloudflare-workers-ai')
assert.equal(bindingStatus?.available, true, 'native binding activates provider without secrets')
const { testSingleProvider } = await import('../lib/ai-router/index.js')
const bindingResult = await testSingleProvider('cloudflare-workers-ai')
assert.equal(bindingResult.ok, true)
assert.ok(bindingResult.model.startsWith('cloudflare-workers-ai:'))
assert.equal(bindingModels.length, 1)
assert.deepEqual(bindingModels[0].max_tokens, 50)
assert.deepEqual(bindingModels[0].chat_template_kwargs, { enable_thinking: false })
assert.deepEqual(bindingModels[0].options, { gateway: { id: 'dzagent-ai', skipCache: true, collectLog: false }, rejectIfBusy: true })
const secondBindingResult = await testSingleProvider('cloudflare-workers-ai')
assert.equal(secondBindingResult.ok, true)
assert.equal(bindingModels[1].model, '@cf/google/gemma-4-26b-a4b-it')
assert.deepEqual(bindingModels[1].chat_template_kwargs, { enable_thinking: false })
delete globalThis.__DZ_CF_AI
delete process.env.CLOUDFLARE_AI_MODELS
