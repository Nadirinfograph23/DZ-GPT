import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import { isModelProviderQuery, getAgentIdentityBlock, isAgentSelfQuery } from '../lib/dz-agent-identity.js'
import { enrichQueryContext } from '../lib/dz-unified-pipeline.js'

const modelQuestions = [
  'ما هو النموذج الذي تستخدمه؟',
  'أي مزود تعتمد عليه؟',
  'من ماذا تستمد الإجابة؟',
  'ما مصدر معلوماتك؟',
  'what model are you?',
  'which provider powers you?',
  'where do your answers come from?',
  'quel modèle utilises-tu ?',
]
for (const question of modelQuestions) {
  assert.equal(isModelProviderQuery(question), true, question)
  const identity = getAgentIdentityBlock(question)
  assert.equal(identity.isModelProviderQuery, true)
  assert.match(identity.full, /LLM/)
  assert.doesNotMatch(identity.full, /NVIDIA|Nemotron|Groq|Gemini|Mistral|OpenRouter/i)
  assert.match(identity.full, /نذير حوامرية/)
  assert.doesNotMatch(identity.full, /Gemini|Groq|Mistral|GPT-[0-9]/i)
  const context = enrichQueryContext(question)
  assert.equal(context.isSelfQuery, true)
  assert.equal(context.intent.intent, 'SELF_QUERY')
  assert.match(context.systemBlock, /لا تذكر أسماء أي نماذج أو مزوّدين آخرين/)
}

for (const ordinaryQuestion of ['من أنت؟', 'ما هي قدراتك؟', 'اشرح لي البرمجة']) {
  assert.equal(isModelProviderQuery(ordinaryQuestion), false, ordinaryQuestion)
}
assert.equal(isAgentSelfQuery('من أنت؟'), true)
assert.equal(enrichQueryContext('اشرح لي البرمجة').isSelfQuery, false)
console.log('DZ Agent model identity tests passed')

const serverSource = readFileSync(path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../server.js'), 'utf8')
const streamStart = serverSource.indexOf("app.post('/api/dz-agent-stream'")
const analyticsStart = serverSource.indexOf('// ===== SIMPLE ANALYTICS ENDPOINT =====', streamStart)
assert.ok(streamStart >= 0 && analyticsStart > streamStart, 'stream endpoint boundaries must exist')
const streamRoute = serverSource.slice(streamStart, analyticsStart)
assert.match(streamRoute, /if \(isModelProviderQuery\(lastUserMessage\)\)/)
assert.match(streamRoute, /getAgentIdentityBlock\(lastUserMessage\)/)
assert.ok(streamRoute.indexOf('isModelProviderQuery(lastUserMessage)') < streamRoute.indexOf('await streamAIResponse(res, apiMessages'),
  'model identity must be handled before any provider token is streamed')
