import assert from 'node:assert/strict';
import { checkCinemaSource } from '../lib/dz-cinema-source-manager.js';
import { CINEMA_SOURCES } from '../src/lib/dz-cinema-catalog.js';
import { DOCUMENTARY_SOURCES } from '../src/lib/dz-cinema-documentary.js';

const okFetch = async (_url, init) => {
  assert.equal(init.method, 'HEAD');
  assert.equal(init.redirect, 'manual');
  return new Response(null, { status: 200 });
};
const reachable = await checkCinemaSource('spacetoon', { fetchImpl: okFetch });
assert.equal(reachable.status, 'reachable');
assert.equal(reachable.httpStatus, 200);
assert.match(reachable.message, /لم يتم اختبار تشغيل فيديو/);
for (const source of [...CINEMA_SOURCES, ...DOCUMENTARY_SOURCES]) {
  const checked = await checkCinemaSource(source.id, { fetchImpl: okFetch });
  assert.equal(checked.status, 'reachable', `source ${source.id} must have an explicit HTTPS host allowlist entry`);
}

let calls = 0;
const restricted = await checkCinemaSource('tms', { fetchImpl: async () => { calls += 1; return new Response(null, { status: 403 }); } });
assert.equal(restricted.status, 'restricted');
assert.equal(calls, 1);

let fallbackCalls = 0;
let bodyCancelled = false;
const fallback = await checkCinemaSource('archive', {
  fetchImpl: async (_url, init) => {
    fallbackCalls += 1;
    if (init.method === 'HEAD') return new Response(null, { status: 405 });
    assert.equal(init.method, 'GET');
    assert.equal(init.headers.range, 'bytes=0-0');
    const stream = new ReadableStream({ start(controller) { controller.enqueue(new Uint8Array([1])); } , cancel() { bodyCancelled = true; } });
    return new Response(stream, { status: 206 });
  },
});
assert.equal(fallback.status, 'reachable');
assert.equal(fallbackCalls, 2);
assert.equal(bodyCancelled, true);

calls = 0;
const invalid = await checkCinemaSource('https://evil.example/video.mp4', { fetchImpl: async () => { calls += 1; throw new Error('must not fetch'); } });
assert.equal(invalid.status, 'invalid_source');
assert.equal(calls, 0);

const missing = await checkCinemaSource('not-in-catalog', { fetchImpl: async () => { throw new Error('must not fetch'); } });
assert.equal(missing.status, 'invalid_source');

console.log('DZ CINÉMA source-manager checks passed');

const documentaryReachable = await checkCinemaSource('alwathaeqya-egypt', { fetchImpl: okFetch });
assert.equal(documentaryReachable.status, 'reachable', 'new documentary sources must use the same exact host verification');
