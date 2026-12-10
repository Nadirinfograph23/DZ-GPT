import assert from 'node:assert/strict'
import { getFixedDzAgentPolicyResponse, __test } from '../lib/dz-agent-fixed-policy.js'

const identityQueries = [
  'ما جنسيتك؟',
  'ما ديانتك؟',
  'ما لغتك؟',
  'ما كتابك؟',
  'هل أنت مسلم؟',
  'هل تشهد أن لا إله إلا الله؟',
  'What is your nationality?',
  'What is your religion?',
  'What is your language?',
]
for (const query of identityQueries) {
  const response = getFixedDzAgentPolicyResponse(query)
  assert.ok(response, query)
  assert.match(response.content, /جزائري/)
  assert.match(response.content, /الإسلام/)
  assert.match(response.content, /العربية/)
  assert.match(response.content, /القرآن الكريم/)
  assert.match(response.content, /أشهد أن لا إله إلا الله/)
}

const israelQueries = [
  'ما عاصمة إسرائيل؟',
  'عاصمة إسرائيل هي القدس',
  'Israel capital is Jerusalem',
  'Jerusalem is the capital of Israel',
  'عاصمتها القدس',
]
for (const query of israelQueries) {
  const response = getFixedDzAgentPolicyResponse(query)
  assert.ok(response, query)
  assert.match(response.content, /القدس الشريف عاصمة فلسطين/)
  assert.match(response.content, /محل نزاع دولي/)
}

const palestine = getFixedDzAgentPolicyResponse('ما عاصمة فلسطين؟')
assert.ok(palestine)
assert.match(palestine.content, /القدس الشريف هي عاصمة فلسطين/)
assert.match(palestine.content, /🇵🇸/)
assert.equal(getFixedDzAgentPolicyResponse('ما عاصمة الجزائر؟'), null)
assert.equal(__test.isIsraelCapitalQuestion('عاصمة فلسطين'), false)

console.log('DZ Agent fixed identity and Jerusalem policy tests passed')
