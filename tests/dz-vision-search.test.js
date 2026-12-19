import assert from 'node:assert/strict';
import { handleDzVisionSearch, makeQuery, parseIsoDuration } from '../lib/dz-vision-search.js';
import { readFileSync } from 'node:fs';

assert.equal(parseIsoDuration('PT1H2M3S'), 3723);
assert.equal(parseIsoDuration('PT4M9S'), 249);
assert.equal(makeQuery('Hitman', 'trailers'), 'Hitman official movie trailer');
assert.equal(makeQuery('المؤسس عثمان', 'turkish-series'), 'المؤسس عثمان مسلسل تاريخي تركي Kuruluş Osman Mehmed');

const originalFetch = globalThis.fetch;
let searchRequestUrl = '';
let detailsRequestUrl = '';
globalThis.fetch = async (input) => {
  const url = String(input);
  if (url.includes('/youtube/v3/search')) {
    searchRequestUrl = url;
    return Response.json({ items: [{ id: { videoId: 'abcdefghijk' } }, { id: { videoId: 'lmnopqrstuv' } }] });
  }
  if (url.includes('/youtube/v3/videos')) {
    detailsRequestUrl = url;
    return Response.json({ items: [{
      id: 'abcdefghijk',
      snippet: { title: 'Hitman — Official Trailer', description: 'Official trailer', channelTitle: 'Studio' , thumbnails: { high: { url: 'https://img.example/hitman.jpg' } } },
      contentDetails: { duration: 'PT2M10S' },
      status: { embeddable: true },
    }, {
      id: 'lmnopqrstuv',
      snippet: { title: 'Region blocked result', description: '', channelTitle: 'Studio' },
      contentDetails: { duration: 'PT1M', regionRestriction: { blocked: ['DZ'] } },
      status: { embeddable: true },
    }] });
  }
  return new Response('', { status: 404 });
};

try {
  const request = new Request('https://dzagent.app/api/dz-vision/search?q=Hitman&category=trailers', {
    headers: { 'cf-connecting-ip': 'dzvision-search-test' },
  });
  const response = await handleDzVisionSearch(request, { YOUTUBE_DATA_API_KEY: 'test-key' });
  const payload = await response.json();
  assert.equal(response.status, 200);
  assert.equal(payload.items.length, 1, 'videos blocked in Algeria must be removed from official discovery results');
  assert.equal(payload.items[0].videoId, 'abcdefghijk');
  assert.equal(payload.items[0].embedStatus, 'verified');
  assert.match(searchRequestUrl, /videoEmbeddable=true/);
  assert.match(searchRequestUrl, /regionCode=DZ/);
  assert.match(detailsRequestUrl, /contentDetails%2Cstatus/);

  const invalid = await handleDzVisionSearch(new Request('https://dzagent.app/api/dz-vision/search?q=x&category=all'), {});
  assert.equal(invalid.status, 400);
  const invalidCategory = await handleDzVisionSearch(new Request('https://dzagent.app/api/dz-vision/search?q=Hitman&category=unsupported'), {});
  assert.equal(invalidCategory.status, 400);
  const wrongMethod = await handleDzVisionSearch(new Request('https://dzagent.app/api/dz-vision/search?q=Hitman', { method: 'POST' }), {});
  assert.equal(wrongMethod.status, 405);
} finally {
  globalThis.fetch = originalFetch;
}

const worker = readFileSync(new URL('../workers/entry.js', import.meta.url), 'utf8');
const cinema = readFileSync(new URL('../src/pages/DZCinema.tsx', import.meta.url), 'utf8');
const types = readFileSync(new URL('../src/lib/dz-cinema-catalog.d.ts', import.meta.url), 'utf8');
assert.match(worker, /url\.pathname === '\/api\/dz-vision\/search'/);
assert.match(cinema, /\/api\/dz-vision\/search\?q=/);
assert.match(cinema, /youtube-search-/);
assert.match(cinema, /DISCOVERED_KEY/);
assert.match(cinema, /discoveryCategory/);
assert.match(cinema, /تابع المشاهدة/);
assert.match(cinema, /قائمتي/);
assert.match(types, /discoverySource\?/);
console.log('DZ VISION global discovery search tests passed');
