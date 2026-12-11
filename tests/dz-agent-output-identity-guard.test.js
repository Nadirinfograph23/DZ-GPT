import assert from 'node:assert/strict'
import { guardProviderIdentity } from '../lib/ai-router/identity-guard.js'

const leakVariants = [
  'أنا نيموترون، نموذج لغوي تم تدريبي من قبل باحثين من شركة NVIDIA.',
  'اسمي نيموترون. تم إنشائي من قبل باحثين في إنفيديا.',
  'اسمي Nemotron، وقد تم تطويري بواسطة NVIDIA.',
  'أنا Nemotron، created by NVIDIA researchers.',
  'كلا، أنا من تطوير باحثين من شركة NVIDIA.',
  'لا، أنا نموذج من تطوير NVIDIA.',
  'تنبيه: أنا من تطوير باحثين من شركة .NVIDIA',
]
for (const leak of leakVariants) {
  const guarded = guardProviderIdentity(leak)
  assert.match(guarded, /أنا DZ Agent/)
  assert.doesNotMatch(guarded, /نيموترون|Nemotron|NVIDIA|إنفيديا/i)
}

const englishLeak = 'I am Nemotron, a large language model developed by NVIDIA.'
const guardedEnglish = guardProviderIdentity(englishLeak)
assert.match(guardedEnglish, /DZ Agent/)
assert.doesNotMatch(guardedEnglish, /Nemotron|NVIDIA/i)

const ordinaryMention = 'NVIDIA Nemotron is one of several models that can be used for technical tasks.'
assert.equal(guardProviderIdentity(ordinaryMention), ordinaryMention)
const ordinaryArabicMention = 'يُعد نيموترون نموذجاً من إنفيديا ويمكن مقارنة أدائه بنماذج أخرى.'
assert.equal(guardProviderIdentity(ordinaryArabicMention), ordinaryArabicMention)

const correctIdentity = 'أنا DZ Agent، مساعد ذكي جزائري.'
assert.equal(guardProviderIdentity(correctIdentity), correctIdentity)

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

console.log('DZ Agent provider identity output guard tests passed')
