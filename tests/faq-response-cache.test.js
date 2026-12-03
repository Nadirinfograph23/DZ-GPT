import assert from 'node:assert/strict';
import {
  FAQ_CACHE_TTL_SECONDS,
  normalizeFaqQuestion,
  isCacheableFaqRequest,
  createFaqCacheKey,
  readFaqCache,
  writeFaqCache,
} from '../lib/faq-response-cache.js';

assert.equal(normalizeFaqQuestion('ما هُو الذّكاء الاصطناعي؟'), 'ما هو الذكاء الاصطناعي');
assert.equal(
  normalizeFaqQuestion('ما هو الذكاء الاصطناعي؟'),
  normalizeFaqQuestion('ما هُو الذكاء الاصطناعي؟'),
  'Arabic diacritics and punctuation should normalize to the same exact key',
);

assert.equal(isCacheableFaqRequest([{ role: 'user', content: 'ما هو الذكاء الاصطناعي؟' }]), true);
assert.equal(isCacheableFaqRequest([{ role: 'user', content: 'What is machine learning?' }]), true);
assert.equal(isCacheableFaqRequest([{ role: 'user', content: 'What is machine learning?' }], { taskHint: 'retrieval' }), false);
assert.equal(isCacheableFaqRequest([{ role: 'user', content: 'What is machine learning?' }], { maxTokens: 1200 }), false);
assert.equal(isCacheableFaqRequest([{ role: 'user', content: 'كيف أتعامل مع مشكلتي؟' }]), false);
assert.equal(isCacheableFaqRequest([{ role: 'user', content: 'How can I improve my routine?' }]), false);
assert.equal(isCacheableFaqRequest([{ role: 'user', content: 'ما هي أبرز أخبار الذكاء الاصطناعي اليوم؟' }]), false);
assert.equal(isCacheableFaqRequest([{ role: 'user', content: 'ما سعر الدولار اليوم؟' }]), false);
assert.equal(isCacheableFaqRequest([{ role: 'user', content: 'ما علاج هذا المرض؟' }]), false);
assert.equal(isCacheableFaqRequest([{ role: 'user', content: 'من هو الرئيس الحالي؟' }]), false);
assert.equal(isCacheableFaqRequest([{ role: 'user', content: 'ابحث عن مطعم في عنابة' }]), false);
assert.equal(isCacheableFaqRequest([
  { role: 'user', content: 'ما هو الذكاء الاصطناعي؟' },
  { role: 'assistant', content: '...' },
  { role: 'user', content: 'اشرح أكثر' },
]), false, 'conversation-dependent requests must not use FAQ cache');

const keyA = await createFaqCacheKey('ما هو الذكاء الاصطناعي؟');
const keyB = await createFaqCacheKey('ما هُو الذكاء الاصطناعي؟');
assert.ok(keyA instanceof Request);
assert.equal(keyA.url, keyB.url, 'normalized equivalent questions share a cache key');

const store = new Map();
const cache = {
  async match(key) { return store.get(key.url)?.clone() || undefined; },
  async put(key, response) { store.set(key.url, response.clone()); },
};
const payload = { content: 'الذكاء الاصطناعي هو مجال يطوّر أنظمة تنفذ مهام تتطلب عادةً ذكاءً بشرياً.', model: 'groq:test', requestId: 'request-from-first-user' };
let waited = null;
const ctx = { waitUntil(promise) { waited = promise; } };
assert.equal(await writeFaqCache(cache, keyA, payload, ctx), true);
assert.ok(waited, 'cache persistence should be scheduled without delaying the response');
await waited;
assert.equal(FAQ_CACHE_TTL_SECONDS, 21600);
const hit = await readFaqCache(cache, keyB);
assert.ok(hit);
assert.equal(hit.headers.get('X-DZ-FAQ-Cache'), 'HIT');
const cachedPayload = await hit.json();
assert.equal(cachedPayload.content, payload.content);
assert.equal(cachedPayload.model, payload.model);
assert.equal('requestId' in cachedPayload, false, 'request IDs must not be shared between users');

assert.equal(await writeFaqCache(cache, keyA, { ...payload, liveResearch: true }, ctx), false);
assert.equal(await writeFaqCache(cache, keyA, { ...payload, sources: [{ title: 'source' }] }, ctx), false);
assert.equal(await writeFaqCache(cache, keyA, { content: '' }, ctx), false);

console.log('FAQ response cache regression tests passed');
