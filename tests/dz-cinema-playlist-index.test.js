import assert from 'node:assert/strict';
import { buildPlaylistTargets, normalizeEpisodeNumber, inferPlaylistSeasonNumber, isEpisodeCandidate, extractInitialData, collectRenderers, fetchPublicPlaylist, fetchInvidiousPlaylistPages, syncPlaylistIndex, makePlaylistRecords, EDITORIAL_THUMBNAIL_OVERRIDES } from '../scripts/sync-dz-cinema-playlist-index.js';
import { CINEMA_ITEMS } from '../src/lib/dz-cinema-catalog.js';

assert.equal(normalizeEpisodeNumber('النمر المقنع الحلقة ١٢ كاملة'), 12);
assert.equal(normalizeEpisodeNumber('Captain Majid Episode 34'), 34);
assert.equal(normalizeEpisodeNumber('وثائقي عن الطبيعة'), null);

const jupiterCover = 'https://assets.science.nasa.gov/content/dam/science/cds/svs/a010000/a011500/a011548/c-1920.jpg';
assert.equal(EDITORIAL_THUMBNAIL_OVERRIDES['588g6JBGugg'], jupiterCover, 'the Jupiter travelogue must use curated, topic-matched artwork');
const jupiterRecord = makePlaylistRecords(
  { playlistId: 'PLY5SzOrhanZOF8Bn1cr4hArIsbx9h2cT-', key: 'jupiter-docs', section: 'documentary', kind: 'قائمة تشغيل وثائقية', sourceId: 'youtube-community-playlists' },
  { totalVideos: 1, truncated: false, videos: [{ videoId: '588g6JBGugg', title: 'وثائقي دليل المسافر بين الكواكب #المشتري HD', position: 1, thumbnailUrl: 'https://i.ytimg.com/vi/588g6JBGugg/hqdefault.jpg' }] },
)[0];
assert.equal(jupiterRecord.thumbnailUrl, jupiterCover, 'the generated playlist index must prefer the curated Jupiter cover over the broken YouTube thumbnail');


assert.equal(normalizeEpisodeNumber('Voltron Force S01E01 The Trilogy'), 1);
assert.equal(inferPlaylistSeasonNumber({ title: 'سالي | الجزء الثاني' }), 2);
assert.equal(isEpisodeCandidate('voltron-force', 'Voltron Force S01E01 The Trilogy'), true);
assert.equal(isEpisodeCandidate('adnan-and-lina-ar', 'عدنان ولينا مراجعة وتلخيص الحلقة 1'), false);
assert.equal(isEpisodeCandidate('flone-swiss-family-robinson', 'فلونة الحلقة ١ كاملة'), true);
const mowgliCatalogEpisodes = CINEMA_ITEMS.filter((item) => item.seriesId === 'jungle-book-mowgli' && item.videoId);
assert.equal(new Set(mowgliCatalogEpisodes.map((item) => item.episodeNumber)).size, mowgliCatalogEpisodes.length, 'Mowgli episode numbers must be unique in the curated catalogue');
assert.ok(mowgliCatalogEpisodes.some((item) => item.episodeNumber === 2 && item.videoId === 'E64efI4wmdU'));
assert.ok(mowgliCatalogEpisodes.some((item) => item.episodeNumber === 52 && item.videoId === 'mexMDI5NOIw'));
assert.ok(mowgliCatalogEpisodes.some((item) => item.episodeNumber === 22 && item.videoId === '4Qb-uKoa5OU'));
assert.ok(mowgliCatalogEpisodes.some((item) => item.episodeNumber === 28 && item.videoId === 'sjHHJkBcq8M'));
assert.ok(mowgliCatalogEpisodes.some((item) => item.episodeNumber === 33 && item.videoId === 'MMqP8LSO6lc'));
assert.equal(isEpisodeCandidate('adnan-and-lina-ar', 'الحلقة 01 - رحلة إلى المدينة'), true, 'curated series playlists may use playlist order when titles omit the series name');
assert.equal(isEpisodeCandidate('grendizer-1975', 'رحلة إلى القمر الحلقة 01'), true, 'Grendizer episodes without the series name in the title should use playlist order');
assert.equal(isEpisodeCandidate('jungle-book-mowgli', 'الحلقة 01 - رحلة الغابة', { strictTitleMatch: true }), false, 'channel-wide Mowgli uploads must retain strict title matching');
assert.equal(isEpisodeCandidate('jungle-book-mowgli', 'ماوكلي فتى الأدغال الحلقة 01', { strictTitleMatch: true }), true);
assert.equal(isEpisodeCandidate('grendizer-1975', 'Grendizer Opening Theme'), false);
assert.equal(isEpisodeCandidate('falcons-of-earth', 'شرح مبسط أنواع الحرائق'), false);

const htmlInitialData = extractInitialData('<script>var ytInitialData = {"title":"x","nested":{"text":"brace } inside string"}};</script>');
assert.equal(htmlInitialData.nested.text, 'brace } inside string');

const rendererFixture = collectRenderers({
  contents: {
    playlistVideoListRenderer: {
      contents: [
        { videoRenderer: { videoId: 'zyxwvutsrqp', title: { simpleText: 'حلقة ١' }, index: { simpleText: '1' } } },
        { continuationItemRenderer: { continuationEndpoint: { continuationCommand: { token: 'more' } } } },
      ],
    },
  },
});
assert.equal(rendererFixture.videos.length, 1);
assert.equal(rendererFixture.videos[0].videoId, 'zyxwvutsrqp');
assert.equal(rendererFixture.continuation, 'more');

const modernPlaylistFixture = collectRenderers({
  contents: {
    sectionListRenderer: {
      contents: [{
        itemSectionRenderer: {
          contents: [
            { lockupViewModel: { contentType: 'LOCKUP_CONTENT_TYPE_VIDEO', contentId: 'abcde123456', metadata: { lockupMetadataViewModel: { title: { content: 'النمر المقنع الحلقة ١' } } } } },
            { continuationItemViewModel: { continuationCommand: { innertubeCommand: { continuationCommand: { token: 'modern-next' } } } } },
          ],
        },
      }],
    },
  },
});
assert.equal(modernPlaylistFixture.videos.length, 1);
assert.equal(modernPlaylistFixture.videos[0].videoId, 'abcde123456');
assert.equal(modernPlaylistFixture.videos[0].title, 'النمر المقنع الحلقة ١');
assert.equal(modernPlaylistFixture.continuation, 'modern-next');
const listRendererContinuation = collectRenderers({
  contents: {
    playlistVideoListRenderer: {
      contents: [{ playlistVideoRenderer: { videoId: 'zyxwvutsrqp', title: { simpleText: 'Trailer 1' } } }],
      continuations: [{ nextContinuationData: { continuation: 'list-renderer-next' } }],
    },
  },
});
assert.equal(listRendererContinuation.continuation, 'list-renderer-next', 'pagination tokens attached to the list renderer must be followed');


const targets = buildPlaylistTargets([
  { id: 'a', title: 'سلسلة', seriesId: 'series-a', seasonNumber: 1, playlistId: 'PL1234567890', section: 'animation-ar' },
  { id: 'b', title: 'سلسلة موسم 1', seriesId: 'series-a', seasonNumber: 1, playlistId: 'PL1234567890', section: 'animation-ar' },
  { id: 'c', title: 'سلسلة موسم 2', seriesId: 'series-a', seasonNumber: 2, playlistId: 'PL0987654321', section: 'animation-ar' },
  { id: 'd', title: 'فيلم منفرد', playlistId: 'PL1111111111' },
], { includeCreatorUploads: false });
assert.equal(targets.length, 3, 'standalone playlists must remain targets alongside distinct series seasons');
assert.equal(targets[0].seasonNumber, 1);
assert.equal(targets[1].seasonNumber, 2);
assert.equal(targets[2].seriesId, null, 'standalone playlist must not be misclassified as a season');

const discoveredTargets = buildPlaylistTargets();
const creatorUploadTargets = discoveredTargets.filter((target) => target.section === 'creators-ar' && target.key.startsWith('creator-uploads:'));
assert.equal(creatorUploadTargets.length, 8, 'every Arab creator must get a full channel-uploads archive playlist');
assert.ok(creatorUploadTargets.every((target) => /^UU[A-Za-z0-9_-]{22}$/.test(target.playlistId)), 'creator archive playlists must use the verified channel uploads playlist IDs');
assert.ok(creatorUploadTargets.every((target) => target.sourceChannelUrl && target.sourceId && target.kind === 'أرشيف فيديوهات القناة'));
assert.equal(creatorUploadTargets.find((target) => target.sourceId === 'omar-farooq')?.playlistId, 'UU7lfpgPpjx7YvuE12_UcGrg');
const requestedCreatorPlaylists = [
  ['joe-hattab', 'PLeYAC_nGqjtk'],
  ['joe-hattab', 'PLV7eJVm3KPAM'],
  ['rahalista', 'PLWFX4FODS22c'],
  ['rahalista', 'PL__DFylExq8-QI5xqVGLkoiAIOGQvJy1K'],
  ['ibn-hattuta', 'PLHW1mg8QMz9X_ik1mGja4aO-dZwuirqHN'],
];
for (const [creatorId, playlistId] of requestedCreatorPlaylists) {
  const target = discoveredTargets.find((entry) => entry.playlistId === playlistId);
  assert.ok(target, 'requested creator playlist must be indexed: ' + playlistId);
  assert.equal(target.section, 'creators-ar');
  assert.equal(target.sourceId, creatorId);
}
assert.equal(discoveredTargets.filter((entry) => entry.playlistId === 'UUe6eisvsctSPvBhmincn6kA').length, 1, 'Joe Hattab uploads playlist must not be duplicated');
assert.ok(discoveredTargets.some((target) => target.playlistId === 'PLS2VXtK8wm1KEX5dvY6fJ_sQ7_ZTFyGIA' && target.seriesId === 'romeo-and-black-brothers'));
assert.ok(discoveredTargets.some((target) => target.playlistId === 'PLS2VXtK8wm1IRvxiYroLT00mLHmwHsJ3s' && target.seriesId === 'adnan-and-lina-ar'));
assert.ok(discoveredTargets.some((target) => target.playlistId === 'PL7MUR3BzAAjXkLxktMSYUa4Y98N5OQRZz' && target.seriesId === 'flone-swiss-family-robinson'));
assert.ok(discoveredTargets.some((target) => target.playlistId === 'UUIIliRKeknP4fsjqTOTw99Q' && target.seriesId === 'jungle-book-mowgli'));
assert.equal(discoveredTargets.find((target) => target.playlistId === 'UUIIliRKeknP4fsjqTOTw99Q')?.strictTitleMatch, true, 'channel uploads must remain title-filtered to avoid indexing unrelated videos');
assert.equal(isEpisodeCandidate('jungle-book-mowgli', 'ماوكلي فتى الأدغال الحلقة 24 كاملة'), true);

const payload = {
  responseContext: { visitorData: 'test-visitor-data' },
  header: { playlistHeaderRenderer: { title: { simpleText: 'Season 1' } } },
  items: [
    { playlistVideoRenderer: { videoId: 'abcdefghijk', title: { runs: [{ text: 'Voltron Force Episode 1' }] }, index: { simpleText: '1' }, lengthText: { simpleText: '22:10' }, thumbnail: { thumbnails: [{ url: 'https://img/1' }] } } },
    { continuationItemRenderer: { continuationEndpoint: { continuationCommand: { token: 'next-token' } } } },
  ],
};
const nextPayload = {
  items: [
    { playlistVideoRenderer: { videoId: 'lmnopqrstuv', title: { simpleText: 'Voltron Force Episode 2' }, index: { simpleText: '2' } } },
  ],
};
let calls = 0;
const fetcher = async (_url, init) => {
  calls += 1;
  const body = JSON.parse(init.body);
  if (body.continuation) assert.equal(body.context.client.visitorData, 'test-visitor-data', 'YouTube continuation requests must retain visitorData from the first page');
  const data = body.continuation ? nextPayload : payload;
  return { ok: true, json: async () => data };
};
const result = await fetchPublicPlaylist(targets[0], { fetcher, delay: async () => {} });
assert.equal(calls, 2);
assert.equal(result.totalVideos, 2);
assert.equal(result.title, 'Season 1');
assert.equal(result.videos[1].position, 2);

const recoveredBlockedPlaylist = await fetchPublicPlaylist(
  { playlistId: 'PL1234567890', title: 'Playlist blocked by primary endpoint' },
  {
    fetcher: async (url) => {
      if (String(url).includes('/youtubei/v1/browse')) return { ok: false, status: 403, json: async () => ({}) };
      if (String(url).includes('/api/v1/playlists/')) return { ok: true, json: async () => ({
        videoCount: 1,
        videos: [{ videoId: 'abcdefghijk', title: 'Recovered after HTTP 403', index: 0 }],
      }) };
      return { ok: false, status: 503, json: async () => ({}) };
    },
    delay: async () => {},
  },
);
assert.equal(recoveredBlockedPlaylist.totalVideos, 1, 'mirror recovery must continue when the primary YouTube browse endpoint is blocked');
assert.equal(recoveredBlockedPlaylist.truncated, false);

const overlapRecovery = await fetchInvidiousPlaylistPages('PL1234567890', {
  existingIds: new Set(['abcdefghijk']),
  fetcher: async (url) => {
    const page = Number(new URL(String(url)).searchParams.get('page'));
    return { ok: true, json: async () => ({
      videoCount: 2,
      videos: page === 1
        ? [{ videoId: 'abcdefghijk', title: 'Already indexed', index: 0 }]
        : [{ videoId: 'lmnopqrstuv', title: 'New after overlapping page', index: 1 }],
    }) };
  },
  delay: async () => {},
});
assert.equal(overlapRecovery.videos.length, 1, 'overlapping mirror pages must continue until new unique videos are found');
assert.equal(overlapRecovery.diagnostics.length, 2);

const recoveredEmptyPlaylist = await fetchPublicPlaylist(
  { playlistId: 'PL1234567890', title: 'Playlist available only through mirror' },
  {
    fetcher: async (url) => {
      if (String(url).includes('/youtubei/v1/browse')) return { ok: true, json: async () => ({ contents: { playlistVideoListRenderer: { contents: [] } } }) };
      if (String(url).includes('/api/v1/playlists/')) return { ok: true, json: async () => ({
        videoCount: 1,
        videos: [{ videoId: 'abcdefghijk', title: 'Recovered public video', index: 0 }],
      }) };
      return { ok: false, status: 503, json: async () => ({}) };
    },
    delay: async () => {},
  },
);
assert.equal(recoveredEmptyPlaylist.totalVideos, 1, 'public mirror fallback must also run when YouTube returns an empty first page');
assert.equal(recoveredEmptyPlaylist.truncated, false);

let officialPlaylistCalls = 0;
const officialPlaylist = await (await import('../scripts/sync-dz-cinema-playlist-index.js')).fetchOfficialYouTubePlaylistPages(
  'PL1234567890',
  {
    apiKey: 'unit-test-key',
    fetcher: async (url) => {
      officialPlaylistCalls += 1;
      const page = Number(new URL(String(url)).searchParams.get('pageToken') === 'page-two' ? 2 : 1);
      return { ok: true, json: async () => page === 1 ? {
        pageInfo: { totalResults: 2 },
        nextPageToken: 'page-two',
        items: [{ snippet: { resourceId: { videoId: 'abcdefghijk' }, title: 'Official API trailer 1', position: 0 } }],
      } : {
        pageInfo: { totalResults: 2 },
        items: [{ snippet: { resourceId: { videoId: 'lmnopqrstuv' }, title: 'Official API trailer 2', position: 1 } }],
      } };
    },
    delay: async () => {},
  },
);
assert.equal(officialPlaylist.videos.length, 2, 'official YouTube Data API pagination must retrieve every playlist page');
assert.equal(officialPlaylistCalls, 2);
assert.equal(officialPlaylist.declaredCount, 2);

let fallbackCalls = 0;
const fallbackPlaylist = await fetchPublicPlaylist(
  { playlistId: 'PL1234567890', title: 'Long action playlist', expectedVideoCount: 3 },
  {
    fetcher: async (url, init) => {
      if (String(url).includes('/youtubei/v1/browse')) {
        const body = JSON.parse(init.body);
        if (!body.continuation) return { ok: true, json: async () => ({
          contents: { playlistVideoListRenderer: { contents: [
            { playlistVideoRenderer: { videoId: 'abcdefghijk', title: { simpleText: 'Action Trailer 1' } } },
            { continuationItemRenderer: { continuationEndpoint: { continuationCommand: { token: 'blocked-continuation' } } } },
          ] } },
        }) };
        return { ok: true, json: async () => ({ contents: { playlistVideoListContinuation: { contents: [] } } }) };
      }
      if (String(url).includes('/api/v1/playlists/')) {
        fallbackCalls += 1;
        const page = Number(new URL(String(url)).searchParams.get('page'));
        return { ok: true, json: async () => ({
          videoCount: 3,
          videos: page === 1 ? [
            { videoId: 'abcdefghijk', title: 'Action Trailer 1', index: 1 },
            { videoId: 'lmnopqrstuv', title: 'Action Trailer 2', index: 2 },
          ] : [{ videoId: 'zyxwvutsrqp', title: 'Action Trailer 3', index: 3 }],
        }) };
      }
      return { ok: false, status: 503, json: async () => ({}) };
    },
    delay: async () => {},
  },
);
assert.equal(fallbackPlaylist.totalVideos, 3, 'Invidious playlist-page fallback must recover entries after YouTube continuation stalls');
assert.equal(fallbackPlaylist.truncated, false, 'fallback must clear the partial state once the expected count is recovered');
assert.ok(fallbackCalls >= 2, 'fallback must walk multiple playlist pages');
assert.deepEqual(fallbackPlaylist.videos.map((video) => video.videoId), ['abcdefghijk', 'lmnopqrstuv', 'zyxwvutsrqp']);

let syncCalls = 0;
const synced = await syncPlaylistIndex({
  items: [{ id: 'a', title: 'Voltron Force', seriesId: 'voltron-force', seasonNumber: 1, playlistId: 'PL1234567890', section: 'animation-ar' }],
  previous: { playlists: [], items: [] },
  fetcher: async () => { syncCalls += 1; return { ok: true, json: async () => syncCalls === 1 ? payload : nextPayload }; },
  delay: async () => {},
  includeCreatorUploads: false,
});
assert.equal(syncCalls, 2);
assert.equal(synced.playlists[0].status, 'indexed');
assert.equal(synced.playlists[0].totalVideos, 2);
assert.equal(synced.items[0].episodeNumber, 1);
assert.equal(synced.items[0].videoId, 'abcdefghijk');

const genericTargets = buildPlaylistTargets([
  { id: 'trailers', title: 'Action trailers', playlistId: 'PL1234567890', section: 'trailers', kind: 'إعلان سينمائي' },
  { id: 'docs', title: 'Documentary list', playlistId: 'PL0987654321', section: 'documentary' },
], { includeCreatorUploads: false });
assert.equal(genericTargets.length, 2, 'standalone trailer and documentary playlists must be indexed without seriesId');
assert.equal(genericTargets[0].seriesId, null);
assert.equal(genericTargets[0].section, 'trailers');

let genericCalls = 0;
const genericSynced = await syncPlaylistIndex({
  items: [{ id: 'trailers', title: 'Action trailers', playlistId: 'PL1234567890', section: 'trailers', kind: 'إعلان سينمائي', sourceId: 'youtube-community-playlists' }],
  previous: { playlists: [], items: [] },
  fetcher: async (_url, init) => {
    genericCalls += 1;
    const body = JSON.parse(init.body);
    const data = body.continuation
      ? { contents: { playlistVideoListContinuation: { contents: [
          { playlistVideoRenderer: { videoId: 'lmnopqrstuv', title: { simpleText: 'Official Action Trailer 2' }, index: { simpleText: '2' } } },
        ] } } }
      : { contents: { playlistVideoListRenderer: { contents: [
          { playlistVideoRenderer: { videoId: 'abcdefghijk', title: { simpleText: 'Official Action Trailer 1' }, index: { simpleText: '1' } } },
          { continuationItemRenderer: { continuationEndpoint: { continuationCommand: { token: 'generic-next' } } } },
        ] } } };
    return { ok: true, json: async () => data };
  },
  delay: async () => {},
  includeCreatorUploads: false,
});
assert.equal(genericCalls, 2, 'standalone playlist continuation pages must be fetched');
assert.equal(genericSynced.playlists[0].status, 'indexed');
assert.equal(genericSynced.playlists[0].totalVideos, 2);
assert.equal(genericSynced.items.length, 2, 'all public trailer playlist videos must be indexed, not filtered as non-episodes');
assert.ok(genericSynced.items.every((item) => item.section === 'trailers' && item.playlistId === 'PL1234567890'));
assert.ok(genericSynced.items.every((item) => !item.seriesId && !item.episodeNumber));
const incompletePlaylist = await fetchPublicPlaylist(
  { playlistId: 'PL1234567890', title: 'Long playlist', expectedVideoCount: 1300 },
  { fetcher: async () => ({ ok: true, json: async () => ({
    contents: { playlistVideoListRenderer: { contents: [
      { playlistVideoRenderer: { videoId: 'abcdefghijk', title: { simpleText: 'Trailer 1' }, index: { simpleText: '1' } } },
    ] } },
  }) }), delay: async () => {},
});
assert.equal(incompletePlaylist.totalVideos, 1);
assert.equal(incompletePlaylist.truncated, true, 'a playlist below its declared minimum count must be marked partial');



console.log('DZ VISION public playlist index tests passed');
