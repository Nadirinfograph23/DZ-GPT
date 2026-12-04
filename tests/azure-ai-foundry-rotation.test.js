import assert from 'node:assert/strict'

process.env.AZURE_AI_ENDPOINT = 'https://example-resource.openai.azure.com'
process.env.AZURE_AI_API_KEY = 'test-azure-secret'
process.env.AZURE_AI_MODELS = 'deployment-a,deployment-b'

const requested = []
const urls = []
globalThis.fetch = async (url, options = {}) => {
  urls.push(String(url))
  const payload = JSON.parse(options.body || '{}')
  requested.push({ model: payload.model, key: options.headers?.['api-key'] })
  return new Response(JSON.stringify({
    choices: [{ message: { content: 'Azure Foundry provider test response.' } }],
  }), { status: 200, headers: { 'content-type': 'application/json' } })
}

const { testSingleProvider, getProviderStatus, getModelRotationSnapshot } = await import('../lib/ai-router/index.js')
const status = getProviderStatus().find(provider => provider.name === 'azure-ai-foundry')
assert.equal(status?.available, true, 'Azure is available only with endpoint, key, and deployment names')
assert.ok(!JSON.stringify(status).includes('test-azure-secret'), 'provider diagnostics never expose credentials')
assert.deepEqual(getModelRotationSnapshot().modelsByProvider['azure-ai-foundry'], ['deployment-a', 'deployment-b'])

const first = await testSingleProvider('azure-ai-foundry')
const second = await testSingleProvider('azure-ai-foundry')
assert.equal(first.model, 'azure-ai-foundry:deployment-a')
assert.equal(second.model, 'azure-ai-foundry:deployment-b')
assert.deepEqual(requested.map(item => item.model), ['deployment-a', 'deployment-b'], 'deployment starting point rotates')
assert.ok(requested.every(item => item.key === 'test-azure-secret'), 'API key is sent only in the server-side api-key header')
assert.ok(urls.every(url => url === 'https://example-resource.openai.azure.com/openai/v1/chat/completions'))

// A failed deployment must fall through to the next configured deployment.
process.env.AZURE_AI_MODELS = 'broken-deployment,working-deployment'
let failoverModels = []
globalThis.fetch = async (_url, options = {}) => {
  const model = JSON.parse(options.body || '{}').model
  failoverModels.push(model)
  if (model === 'broken-deployment') return new Response('unavailable', { status: 503 })
  return new Response(JSON.stringify({ choices: [{ message: { content: 'Azure failover succeeded.' } }] }), {
    status: 200, headers: { 'content-type': 'application/json' },
  })
}
const failover = await testSingleProvider('azure-ai-foundry')
assert.equal(failover.model, 'azure-ai-foundry:working-deployment')
assert.deepEqual(failoverModels, ['broken-deployment', 'working-deployment'])

// Missing configuration skips the provider instead of disrupting other providers.
delete process.env.AZURE_AI_API_KEY
assert.equal(getProviderStatus().find(provider => provider.name === 'azure-ai-foundry')?.available, false)

console.log('Azure AI Foundry provider rotation tests passed')
