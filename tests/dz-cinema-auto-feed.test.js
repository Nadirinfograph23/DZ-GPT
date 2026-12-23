import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  decodeXml, extractYoutubeChannelId, parseYoutubeFeed, isRecentPublication,
  isOfficialTrailerTitle, buildPublisherDirectory, discoverFeed,
} from '../scripts/sync-dz-cinema-feed.js';

const channelId = 'UCq0OueAsdxH6b8nyAspwViw';
assert.equal(extractYoutubeChannelId('<meta itemprop="channelId" content="' + channelId + '">'), channelId);
assert.equal(extractYoutubeChannelId('{"externalId":"' + channelId + '"}'), channelId);
assert.equal(decodeXml('A &amp; B &#39;test&#39;'), "A & B 'test'");

const xml = `<?xml version="1.0"?>
<feed xmlns:yt="http://www.youtube.com/xml/schemas/2015">
  <entry>
    <id>yt:video:abcdefghijk</id>
    <yt:videoId>abcdefghijk</yt:videoId>
    <title>Official Trailer: Sample Film &amp; More</title>
    <published>2026-12-14T12:00:00+00:00</published>
    <author><name>Verified Studio</name></author>
  </entry>
</feed>`;
const parsed = parseYoutubeFeed(xml);
assert.equal(parsed.length, 1);
assert.equal(parsed[0].videoId, 'abcdefghijk');
assert.equal(parsed[0].title, 'Official Trailer: Sample Film & More');
assert.equal(isOfficialTrailerTitle(parsed[0].title), true);
assert.equal(isOfficialTrailerTitle('Behind the scenes interview'), false);
assert.equal(isRecentPublication('2026-12-14T12:00:00Z', Date.parse('2026-12-15T12:00:00Z'), 14), true);
assert.equal(isRecentPublication('2026-11-01T12:00:00Z', Date.parse('2026-12-15T12:00:00Z'), 14), false);
assert.ok(buildPublisherDirectory().some((source) => source.section === 'trailers' && source.id === 'universal'));
assert.ok(buildPublisherDirectory().some((source) => source.section === 'documentary'));
assert.ok(buildPublisherDirectory().some((source) => source.section === 'animation-ar' || source.section === 'animation'));
assert.ok(buildPublisherDirectory().some((source) => source.section === 'creators-ar'), 'official Arabic creator channels must be monitored when they expose a channel feed');

const mockSources = [
  { id: 'studio', name: 'Studio', url: 'https://www.youtube.com/@studio', section: 'trailers', language: 'English' },
];
const now = Date.parse('2026-12-15T12:00:00Z');
const mockFetch = async (url) => ({
  ok: true,
  text: async () => url.includes('/feeds/videos.xml')
    ? xml
    : '<meta itemprop="channelId" content="' + channelId + '">',
});
const result = await discoverFeed({ fetcher: mockFetch, sources: mockSources, previous: { items: [], channelIds: {} }, now });
assert.equal(result.payload.items.length, 1);
assert.equal(result.payload.items[0].reviewStatus, 'published');
assert.match(result.payload.items[0].description, /مشغل YouTube الرسمي داخل DZ VISION/);
assert.doesNotMatch(result.payload.items[0].kind, /قيد المراجعة/);
assert.equal(result.payload.items[0].section, 'trailers');
assert.equal(result.payload.items[0].officialUrl, 'https://www.youtube.com/watch?v=abcdefghijk');
assert.equal(result.payload.items[0].thumbnailUrl, 'https://i.ytimg.com/vi/abcdefghijk/hqdefault.jpg');
assert.equal(result.payload.channelIds.studio, channelId);
console.log('DZ VISION automatic feed discovery tests passed');

for (const [id] of [
  ['action-movies-trailers'], ['uk-action-movie-trailer'], ['kinocheck-trailers'],
  ['filmspot-trailer'], ['rotten-tomatoes-trailers'], ['hd-trailer'],
]) {
  assert.ok(buildPublisherDirectory().some((source) => source.id === id && source.section === 'trailers'), `trailer feed must monitor ${id}`);
}

const directChannelId = 'UCosxWrIEZhfeAqwGxNcWohA';
let directChannelPageRequested = false;
const directChannelResult = await discoverFeed({
  fetcher: async (url) => {
    if (url.includes('/feeds/videos.xml')) return { ok: true, text: async () => xml };
    directChannelPageRequested = true;
    return { ok: true, text: async () => '' };
  },
  sources: [{ id: 'action-movies-trailers', name: 'Action Movies Trailers', url: `https://www.youtube.com/channel/${directChannelId}`, section: 'trailers', language: 'English' }],
  previous: { items: [], channelIds: {} },
  now,
});
assert.equal(directChannelPageRequested, false, 'a supplied /channel/UC... URL must not require an HTML lookup');
assert.equal(directChannelResult.payload.channelIds['action-movies-trailers'], directChannelId, 'the exact supplied channel ID must be saved for RSS discovery');
assert.equal(directChannelResult.checked, 1, 'the direct channel RSS feed must be checked');

const deployWorkflow = readFileSync(new URL('../.github/workflows/deploy-cloudflare-worker.yml', import.meta.url), 'utf8');
assert.match(deployWorkflow, /name: Refresh DZ VISION publisher trailer feed[\s\S]*?run: node scripts\/sync-dz-cinema-feed\.js[\s\S]*?name: Build application assets/, 'production deployment must refresh public trailer RSS before bundling static assets');

const creatorXml = xml.replace('2026-12-14T12:00:00+00:00', '2026-08-15T12:00:00+00:00')
  .replace('Official Trailer: Sample Film &amp; More', 'رحلة استكشاف ثقافة محلية');
const creatorResult = await discoverFeed({
  fetcher: async (url) => ({ ok: true, text: async () => creatorXml }),
  sources: [{ id: 'khoubai', name: 'Khoubai | خبيب', url: 'https://www.youtube.com/@Khoubai', section: 'creators-ar', kind: 'creator', language: 'العربية' }],
  previous: { items: [], channelIds: { khoubai: 'UCJgfj0DxWN0k1UuB5wiDf8A' } },
  now: Date.parse('2026-12-15T12:00:00Z'),
});
assert.equal(creatorResult.checked, 1, 'creator RSS must be fetched using the preverified channel ID');
assert.equal(creatorResult.payload.items.length, 1, 'creator feed must retain long-form travel episodes older than the general 14-day window');
assert.equal(creatorResult.payload.items[0].section, 'creators-ar');
assert.equal(creatorResult.payload.items[0].sourceId, 'khoubai');
assert.match(creatorResult.payload.items[0].kind, /رحلة وثقافة/);
assert.equal(creatorResult.payload.creatorWindowDays, 365);

const creatorFeedSeed = JSON.parse(readFileSync(new URL('../public/dz-cinema-feed.json', import.meta.url), 'utf8'));
assert.equal(creatorFeedSeed.channelIds.khoubai, 'UCJgfj0DxWN0k1UuB5wiDf8A');
assert.equal(creatorFeedSeed.channelIds.rahalista, 'UC44hIHGE2aJmlnBj8WdtTww');
assert.equal(creatorFeedSeed.channelIds['joe-hattab'], 'UCe6eisvsctSPvBhmincn6kA');
assert.equal(creatorFeedSeed.channelIds['omar-farooq'], 'UC7lfpgPpjx7YvuE12_UcGrg');
assert.equal(creatorFeedSeed.channelIds['mehdi-chettah'], 'UCq-IrehlENdL0yiMD8Og-LA');
assert.equal(creatorFeedSeed.channelIds['ibra-traveler'], 'UCMOn3NWpsE4Mc9ov5o_PeHw');
assert.equal(creatorFeedSeed.channelIds['ibn-hattuta'], 'UCwX3zPzHYYxU3qqbH3KVdVw');
assert.equal(creatorFeedSeed.channelIds.lgawri, 'UC5aP7mujfniKdzs56peJ2xg');
