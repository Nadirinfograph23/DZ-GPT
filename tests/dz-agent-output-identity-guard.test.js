import assert from 'node:assert/strict'
import { guardProviderIdentity } from '../lib/ai-router/identity-guard.js'

const arabicLeak = 'أنا نيموترون، نموذج لغوي تم تدريبي من قبل باحثين من شركة NVIDIA.'
const guardedArabic = guardProviderIdentity(arabicLeak)
assert.match(guardedArabic, /أنا DZ Agent/)
assert.doesNotMatch(guardedArabic, /نيموترون|NVIDIA/i)

const englishLeak = 'I am Nemotron, a large language model developed by NVIDIA.'
const guardedEnglish = guardProviderIdentity(englishLeak)
assert.match(guardedEnglish, /DZ Agent/)
assert.doesNotMatch(guardedEnglish, /Nemotron|NVIDIA/i)

const ordinaryMention = 'NVIDIA Nemotron is one of several models that can be used for technical tasks.'
assert.equal(guardProviderIdentity(ordinaryMention), ordinaryMention)

const correctIdentity = 'أنا DZ Agent، مساعد ذكي جزائري.'
assert.equal(guardProviderIdentity(correctIdentity), correctIdentity)

console.log('DZ Agent provider identity output guard tests passed')


// YouTube URL variants are ordinary content and must never be rewritten by this guard.
for (const url of [
  'https://www.youtube.com/watch?v=VIDEO_ID',
  'https://youtu.be/VIDEO_ID',
  'https://m.youtube.com/watch?v=VIDEO_ID',
  'https://youtube.com/shorts/VIDEO_ID',
  'https://www.youtube.com/embed/VIDEO_ID',
  'https://music.youtube.com/watch?v=VIDEO_ID'
]) {
  assert.equal(guardProviderIdentity(url), url)
}
