import assert from 'node:assert/strict'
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
