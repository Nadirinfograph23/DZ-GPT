#!/usr/bin/env node
/**
 * Index public YouTube playlists linked to DZ VISION series.
 * Uses YouTube's public WEB browse endpoint without an API key.
 * This is discovery/index metadata only; it never downloads or proxies video bytes.
 */
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CINEMA_ITEMS } from '../src/lib/dz-cinema-catalog.js';
import { ADDITIONAL_CINEMA_ITEMS } from '../src/lib/dz-cinema-user-playlists-20261216.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUTPUT = path.join(ROOT, 'public', 'dz-cinema-playlist-index.json');
const ENDPOINT = 'https://www.youtube.com/youtubei/v1/browse?prettyPrint=false';
const CLIENT_VERSION = '2.20261002.01.00';
const MAX_PAGES = 80;
const REQUEST_DELAY_MS = 350;
const VIDEO_ID_RE = /^[A-Za-z0-9_-]{11}$/;
const PLAYLIST_ID_RE = /^[A-Za-z0-9_-]{10,}$/;
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function textValue(value) {
  if (!value) return '';
  if (typeof value === 'string') return value;
  if (typeof value.simpleText === 'string') return value.simpleText;
  if (Array.isArray(value.runs)) return value.runs.map((run) => run.text || '').join('');
  return '';
}

export function normalizeEpisodeNumber(value) {
  const digits = String(value || '').replace(/[٠-٩]/g, (digit) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(digit))).replace(/[۰-۹]/g, (digit) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(digit)));
  const patterns = [
    /(?:الحلقة|حلقة|episode|ep\.?|الحلقه)\s*[-:#.]?\s*(\d{1,4})/i,
    /(?:^|[\s|–—-])(?:e|ep)\s*0*(\d{1,4})(?:\b|$)/i,
    /(?:الموسم|season)\s*\d+\s*[-–—|:]\s*(\d{1,4})/i,
  ];
  for (const pattern of patterns) {
    const match = digits.match(pattern);
    if (match) return Number(match[1]);
  }
  return null;
}

export function collectRenderers(root) {
  const videos = [];
  let continuation = null;
  const seen = new Set();
  const rendererKeys = new Set();
  const videoIdPaths = [];
  function addRenderer(renderer, path) {
    const videoId = renderer?.videoId || renderer?.navigationEndpoint?.watchEndpoint?.videoId;
    const title = textValue(renderer?.title || renderer?.headline);
    if (!VIDEO_ID_RE.test(String(videoId || '')) || !title || seen.has(videoId)) return;
    seen.add(videoId);
    const thumbnails = renderer.thumbnail?.thumbnails || renderer.thumbnails?.thumbnails || [];
    videos.push({
      videoId,
      title,
      position: Number.parseInt(textValue(renderer.index), 10) || videos.length + 1,
      duration: textValue(renderer.lengthText) || textValue(renderer.thumbnailOverlays?.[0]?.thumbnailOverlayTimeStatusRenderer?.text) || null,
      thumbnailUrl: 'https://i.ytimg.com/vi/' + videoId + '/hqdefault.jpg',
    });
    videoIdPaths.push(path);
  }
  function walk(value, path = '$', insidePlaylist = false) {
    if (!value || typeof value !== 'object') return;
    if (Array.isArray(value)) {
      value.forEach((child, index) => walk(child, path + '[' + index + ']', insidePlaylist));
      return;
    }
    let listContext = insidePlaylist;
    if (value.playlistVideoListRenderer) {
      rendererKeys.add('playlistVideoListRenderer');
      walk(value.playlistVideoListRenderer, path + '.playlistVideoListRenderer', true);
    }
    if (value.playlistVideoListContinuation) {
      rendererKeys.add('playlistVideoListContinuation');
      walk(value.playlistVideoListContinuation, path + '.playlistVideoListContinuation', true);
    }
    if (value.playlistVideoRenderer) {
      rendererKeys.add('playlistVideoRenderer');
      addRenderer(value.playlistVideoRenderer, path + '.playlistVideoRenderer');
    }
    if (value.lockupViewModel) {
      rendererKeys.add('lockupViewModel');
      const lockup = value.lockupViewModel;
      const videoId = lockup.contentId || lockup.onTap?.innertubeCommand?.watchEndpoint?.videoId || lockup.onTap?.innertubeCommand?.reelWatchEndpoint?.videoId;
      const title = lockup.metadata?.lockupMetadataViewModel?.title?.content || lockup.overlayMetadata?.primaryText?.content || lockup.title?.content;
      if (listContext && lockup.contentType === 'LOCKUP_CONTENT_TYPE_VIDEO' && videoId && title) {
        addRenderer({ videoId, title: { simpleText: title } }, path + '.lockupViewModel');
      }
    }
    if (value.playlistPanelVideoRenderer) {
      rendererKeys.add('playlistPanelVideoRenderer');
      if (listContext) addRenderer(value.playlistPanelVideoRenderer, path + '.playlistPanelVideoRenderer');
    }
    if (value.videoRenderer || value.compactVideoRenderer || value.gridVideoRenderer) {
      const key = value.videoRenderer ? 'videoRenderer' : value.compactVideoRenderer ? 'compactVideoRenderer' : 'gridVideoRenderer';
      rendererKeys.add(key);
      if (listContext) addRenderer(value[key], path + '.' + key);
    }
    if (listContext && value.videoId && value.title) {
      addRenderer(value, path);
    }
    if (value.continuationItemViewModel) {
      rendererKeys.add('continuationItemViewModel');
      const token = value.continuationItemViewModel.continuationCommand?.innertubeCommand?.continuationCommand?.token
        || value.continuationItemViewModel.continuationCommand?.token;
      if (token) continuation = token;
    }
    if (value.continuationItemRenderer) {
      rendererKeys.add('continuationItemRenderer');
      const token = value.continuationItemRenderer.continuationEndpoint?.continuationCommand?.token
        || value.continuationItemRenderer.button?.buttonRenderer?.command?.continuationCommand?.token;
      if (token) continuation = token;
    }
    for (const [key, child] of Object.entries(value)) {
      if (['playlistVideoListRenderer', 'playlistVideoListContinuation', 'playlistVideoRenderer', 'playlistPanelVideoRenderer', 'videoRenderer', 'compactVideoRenderer', 'gridVideoRenderer', 'continuationItemRenderer', 'lockupViewModel', 'continuationItemViewModel'].includes(key)) continue;
      const nextListContext = listContext || /playlistVideoListRenderer|playlistVideoListContinuation|itemSectionRenderer|appendContinuationItemsAction|continuationItems/.test(key);
      walk(child, path + '.' + key, nextListContext);
    }
  }
  walk(root);
  return { videos, continuation, rendererKeys: [...rendererKeys], videoIdPaths };
}

export function extractInitialData(html = '') {
  const source = String(html);
  const markers = ['var ytInitialData =', 'ytInitialData =', 'window["ytInitialData"] ='];
  for (const marker of markers) {
    const markerIndex = source.indexOf(marker);
    if (markerIndex < 0) continue;
    const start = source.indexOf('{', markerIndex + marker.length);
    if (start < 0) continue;
    let depth = 0;
    let inString = false;
    let escaped = false;
    for (let index = start; index < source.length; index += 1) {
      const char = source[index];
      if (inString) {
        if (escaped) escaped = false;
        else if (char === '\\\\') escaped = true;
        else if (char === '"') inString = false;
        continue;
      }
      if (char === '"') inString = true;
      else if (char === '{') depth += 1;
      else if (char === '}') {
        depth -= 1;
        if (depth === 0) {
          try { return JSON.parse(source.slice(start, index + 1)); }
          catch { break; }
        }
      }
    }
  }
  return null;
}

export function buildPlaylistTargets(items = [...CINEMA_ITEMS, ...ADDITIONAL_CINEMA_ITEMS]) {
  const targets = new Map();
  for (const item of items) {
    if (!item?.seriesId || !item?.playlistId || !PLAYLIST_ID_RE.test(item.playlistId)) continue;
    const seasonNumber = Number.isInteger(item.seasonNumber) && item.seasonNumber > 0 ? item.seasonNumber : 1;
    const key = [item.seriesId, seasonNumber, item.playlistId].join(':');
    const current = targets.get(key);
    if (current) {
      if (item.title && item.title.length > current.title.length) current.title = item.title;
      continue;
    }
    targets.set(key, {
      key, seriesId: item.seriesId, seasonNumber, playlistId: item.playlistId,
      title: item.title || item.originalTitle || item.seriesId,
      section: item.section || 'animation-ar',
      sourceId: item.sourceId || 'youtube-user-submitted',
      sourceName: item.sourceName || '',
      sourceChannelUrl: item.sourceChannelUrl || '',
    });
  }
  return [...targets.values()];
}

export async function fetchPublicPlaylist(target, { fetcher = fetch, maxPages = MAX_PAGES, delay = sleep } = {}) {
  const context = {
    client: { clientName: 'WEB', clientVersion: CLIENT_VERSION, hl: 'ar', gl: 'DZ' },
    user: { lockedSafetyMode: false },
    request: { useSsl: true, internalExperimentFlags: [] },
  };
  let body = { context, browseId: 'VL' + target.playlistId, contentCheckOk: true, racyCheckOk: true };
  const videos = [];
  const seenVideos = new Set();
  const seenTokens = new Set();
  let pageCount = 0;
  let playlistTitle = target.title;
  let firstPayload = null;
  while (body && pageCount < maxPages) {
    const requestHeaders = {
      'content-type': 'application/json',
      'user-agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36',
      'x-youtube-client-name': '1',
      'x-youtube-client-version': CLIENT_VERSION,
      'x-goog-api-format-version': '1',
      origin: 'https://www.youtube.com',
      referer: 'https://www.youtube.com/',
      'accept-language': 'ar-DZ,ar;q=0.9,en;q=0.8',
    };
    let response = await fetcher(ENDPOINT, {
      method: 'POST', headers: requestHeaders, body: JSON.stringify(body),
      signal: AbortSignal.timeout(20000),
    });
    if (!response.ok) throw new Error('YouTube playlist endpoint HTTP ' + response.status);
    let payload = await response.json();
    if (payload?.error) throw new Error('YouTube playlist endpoint returned an error');
    let found = collectRenderers(payload);
    if (pageCount === 0 && !found.videos.length) {
      const pageResponse = await fetcher('https://www.youtube.com/playlist?list=' + encodeURIComponent(target.playlistId), {
        headers: { 'user-agent': requestHeaders['user-agent'], accept: 'text/html', referer: 'https://www.youtube.com/' },
        signal: AbortSignal.timeout(20000),
      });
      if (pageResponse.ok) {
        const html = await pageResponse.text();
        const initialData = extractInitialData(html);
        if (initialData) {
          const htmlFound = collectRenderers(initialData);
          if (htmlFound.videos.length) {
            payload = initialData;
            found = htmlFound;
          }
        }
      }
    }
    if (pageCount === 0) firstPayload = payload;
    const header = payload?.header?.playlistHeaderRenderer;
    if (header?.title) playlistTitle = textValue(header.title) || playlistTitle;
    for (const video of found.videos) {
      if (seenVideos.has(video.videoId)) continue;
      seenVideos.add(video.videoId);
      videos.push(video);
    }
    pageCount += 1;
    const token = found.continuation;
    if (!token || seenTokens.has(token)) break;
    seenTokens.add(token);
    body = { context, continuation: token, contentCheckOk: true, racyCheckOk: true };
    if (pageCount < maxPages) await delay(REQUEST_DELAY_MS);
  }
  if (!videos.length) {
    const responseKeys = firstPayload && typeof firstPayload === 'object' ? Object.keys(firstPayload).slice(0, 12).join(',') : 'no-response';
    const diagnostics = firstPayload ? collectRenderers(firstPayload) : { rendererKeys: [], videoIdPaths: [] };
    const alertText = textValue(firstPayload?.alerts?.[0]?.alertRenderer?.text) || textValue(firstPayload?.alertRenderer?.text);
    throw new Error('No public playlist video entries returned (' + responseKeys + '; renderers=' + diagnostics.rendererKeys.join('|') + '; videoNodes=' + diagnostics.videoIdPaths.length + (alertText ? '; ' + alertText.slice(0, 100) : '') + ')');
  }
  return {
    playlistId: target.playlistId,
    title: playlistTitle,
    fetchedAt: new Date().toISOString(),
    pageCount,
    truncated: pageCount >= maxPages,
    totalVideos: videos.length,
    videos,
  };
}

function makeEpisodeRecords(target, playlist) {
  return playlist.videos.map((video, index) => {
    const explicitNumber = normalizeEpisodeNumber(video.title);
    const episodeNumber = explicitNumber || index + 1;
    return {
      id: 'playlist-episode-' + target.seriesId + '-s' + target.seasonNumber + '-' + video.videoId,
      title: video.title,
      originalTitle: video.title,
      section: target.section,
      kind: 'حلقة من قائمة تشغيل',
      language: 'حسب نسخة الناشر',
      sourceId: target.sourceId,
      sourceName: target.sourceName || undefined,
      sourceChannelUrl: target.sourceChannelUrl || undefined,
      seriesId: target.seriesId,
      seasonNumber: target.seasonNumber,
      episodeNumber,
      sortOrder: video.position || index + 1,
      videoId: video.videoId,
      playlistId: target.playlistId,
      playlistIndexedCount: playlist.totalVideos,
      playlistCountComplete: !playlist.truncated,
      episodeNumberSource: explicitNumber ? 'title' : 'playlist-order',
      officialUrl: 'https://www.youtube.com/watch?v=' + video.videoId,
      thumbnailUrl: video.thumbnailUrl,
      duration: video.duration || undefined,
      description: 'فُهرستت هذه الحلقة من قائمة YouTube العامة المرتبطة بهذا الموسم. ترتيبها الأصلي محفوظ؛ رقم الحلقة مأخوذ من العنوان إن توفر، وإلا فهو ترتيبها داخل القائمة. التشغيل يبقى عبر مشغّل الناشر مع قيود التضمين والإتاحة والحقوق.',
    };
  });
}

async function loadPrevious() {
  try { return JSON.parse(await readFile(OUTPUT, 'utf8')); }
  catch { return { schemaVersion: 1, generatedAt: null, playlists: [], items: [] }; }
}

export async function syncPlaylistIndex({ items = [...CINEMA_ITEMS, ...ADDITIONAL_CINEMA_ITEMS], previous = { playlists: [], items: [] }, fetcher = fetch, delay = sleep } = {}) {
  const targets = buildPlaylistTargets(items);
  const oldPlaylists = new Map((previous.playlists || []).map((entry) => [entry.key, entry]));
  const oldEpisodes = new Map((previous.items || []).map((entry) => [entry.id, entry]));
  const playlists = [];
  const errors = [];
  for (const target of targets) {
    try {
      const result = await fetchPublicPlaylist(target, { fetcher, delay });
      const record = {
        ...target,
        title: result.title || target.title,
        fetchedAt: result.fetchedAt,
        pageCount: result.pageCount,
        truncated: result.truncated,
        totalVideos: result.totalVideos,
        status: result.truncated ? 'partial' : 'indexed',
      };
      playlists.push(record);
      for (const episode of makeEpisodeRecords(target, result)) oldEpisodes.set(episode.id, episode);
    } catch (error) {
      const prior = oldPlaylists.get(target.key);
      playlists.push(prior ? { ...prior, status: 'stale', lastError: String(error?.message || error).slice(0, 160) } : {
        ...target, status: 'unavailable', totalVideos: 0, fetchedAt: null,
        lastError: String(error?.message || error).slice(0, 160),
      });
      errors.push(target.playlistId + ': ' + String(error?.message || error).slice(0, 160));
    }
  }
  const activeKeys = new Set(targets.map((target) => target.key));
  const itemsOut = [...oldEpisodes.values()].filter((episode) => activeKeys.has([episode.seriesId, episode.seasonNumber, episode.playlistId].join(':')));
  return {
    schemaVersion: 1,
    generatedAt: new Date().toISOString(),
    source: 'public YouTube playlist metadata; no API key',
    playlists,
    items: itemsOut,
    errors,
  };
}

export async function runSync() {
  const previous = await loadPrevious();
  const payload = await syncPlaylistIndex({ previous });
  await mkdir(path.dirname(OUTPUT), { recursive: true });
  await writeFile(OUTPUT, JSON.stringify(payload, null, 2) + '\n', 'utf8');
  console.log('[DZ VISION playlist index] targets:', payload.playlists.length,
    'indexed:', payload.playlists.filter((entry) => entry.status === 'indexed').length,
    'episodes:', payload.items.length, 'errors:', payload.errors.length);
  for (const error of payload.errors) console.warn('[DZ VISION playlist index]', error);
  if (!payload.playlists.length) throw new Error('No season playlists found in the current catalogue');
  if (!payload.items.length && payload.errors.length === payload.playlists.length) throw new Error('Every public playlist request failed; refusing to replace the index with empty data');
  return payload;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  runSync().catch((error) => { console.error('[DZ VISION playlist index] failed:', error); process.exitCode = 1; });
}
