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
import { ADDITIONAL_ANIMATION_PLAYLIST_ITEMS } from '../src/lib/dz-cinema-animation-playlists.js';
import { ARAB_CREATOR_DIRECTORIES } from '../src/lib/dz-cinema-documentary.js';

const ARAB_CREATOR_CHANNEL_IDS = {
  khoubai: 'UCJgfj0DxWN0k1UuB5wiDf8A',
  rahalista: 'UC44hIHGE2aJmlnBj8WdtTww',
  'joe-hattab': 'UCe6eisvsctSPvBhmincn6kA',
  'omar-farooq': 'UC7lfpgPpjx7YvuE12_UcGrg',
  'mehdi-chettah': 'UCq-IrehlENdL0yiMD8Og-LA',
  'ibra-traveler': 'UCMOn3NWpsE4Mc9ov5o_PeHw',
  'ibn-hattuta': 'UCwX3zPzHYYxU3qqbH3KVdVw',
  lgawri: 'UC5aP7mujfniKdzs56peJ2xg',
};

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUTPUT = path.join(ROOT, 'public', 'dz-cinema-playlist-index.json');
const ENDPOINT = 'https://www.youtube.com/youtubei/v1/browse?prettyPrint=false';
const CLIENT_VERSION = '2.20261002.01.00';
const MAX_PAGES = 80;
const REQUEST_DELAY_MS = 350;
const INVIDIOUS_PLAYLIST_INSTANCES = [
  'https://inv.nadeko.net',
  'https://invidious.nerdvpn.de',
  'https://yt.chocolatemoo53.com',
  'https://invidious.tiekoetter.com',
  'https://invidious.f5.si',
];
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
    /\bS\d{1,2}\s*E\s*0*(\d{1,4})\b/i,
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
  let continuationPriority = 0;
  const rememberContinuation = (token, priority = 1) => {
    if (token && priority >= continuationPriority) {
      continuation = token;
      continuationPriority = priority;
    }
  };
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
    // YouTube sometimes places pagination tokens on the list renderer itself
    // instead of rendering a continuation item in its contents.
    if (Array.isArray(value.continuations)) {
      for (const continuationData of value.continuations) {
        if (continuationData?.nextContinuationData?.continuation) rememberContinuation(continuationData.nextContinuationData.continuation, 3);
        else if (continuationData?.reloadContinuationData?.continuation) rememberContinuation(continuationData.reloadContinuationData.continuation, 2);
        else if (continuationData?.continuationCommand?.token) rememberContinuation(continuationData.continuationCommand.token, 1);
      }
    }
    if (value.nextContinuationData?.continuation) rememberContinuation(value.nextContinuationData.continuation, 3);
    else if (value.reloadContinuationData?.continuation) rememberContinuation(value.reloadContinuationData.continuation, 2);
    else if (value.continuationCommand?.token) rememberContinuation(value.continuationCommand.token, 1);
    if (value.continuationItemViewModel) {
      rendererKeys.add('continuationItemViewModel');
      const token = value.continuationItemViewModel.continuationCommand?.innertubeCommand?.continuationCommand?.token
        || value.continuationItemViewModel.continuationCommand?.token;
      if (token) rememberContinuation(token, 1);
    }
    if (value.continuationItemRenderer) {
      rendererKeys.add('continuationItemRenderer');
      const token = value.continuationItemRenderer.continuationEndpoint?.continuationCommand?.token
        || value.continuationItemRenderer.button?.buttonRenderer?.command?.continuationCommand?.token;
      if (token) rememberContinuation(token, 1);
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

const NON_EPISODE_TITLE_RE = /(?:\bopening\b|\bending\b|\btheme\b|\bsong\b|\blyrics\b|\bmusic\b|\blive\b|\btrailer\b|\bteaser\b|\bpromo\b|\bclip\b|\bscene\b|\bsummary\b|\breview\b|\brecap\b|\bcompilation\b|\bfanart\b|موسيقى|أغنية|اغنية|شارة|تتر|مقدمة|الافتتاحية|النهاية|كليب|مقطع|مشهد|ملخص|تلخيص|مراجعة|شرح|الحلقة الكبرى|القصة الكاملة|full story|full plot|تجميع|collection|route|death|go\s*!)/i;
const SERIES_TITLE_ALIASES = {
  'captain-majid-season1': ['الكابتن ماجد', 'كابتن ماجد', 'captain majid', 'ماجد'],
  'voltron-force': ['voltron'],
  'grendizer-1975': ['grendizer', 'goldrake', 'جريندايزر', 'جرانديزر', 'جرندايزر'],
  'astroganger-jonker': ['jonker', 'astroganger', 'جونكر', 'غزاة من الفضاء'],
  'tiger-mask-ar': ['tiger mask', 'النمر المقنع'],
  'adnan-and-lina-ar': ['adnan', 'عدنان', 'لينا'],
  'treasure-island-ar': ['treasure island', 'جزيرة الكنز'],
  'princess-sara-sally': ['sally', 'سالي'],
  'lady-oscar-rose-of-versailles': ['lady oscar', 'rose of versailles', 'ليدي أوسكار', 'ليدي اوسكار'],
  'sanshiro-judo-boy': ['sanshiro', 'judo boy', 'سانشيرو'],
  'romeo-and-black-brothers': ['romeo', 'black brothers', 'عهد الأصدقاء', 'عهد الاصدقاء'],
  'jungle-book-mowgli': ['mowgli', 'jungle book', 'ماوكلي', 'كتاب الأدغال'],
  'flone-swiss-family-robinson': ['flone', 'swiss family robinson', 'فلونة', 'فلونه'],
  'sinan-don-chuck': ['sinan', 'don chuck', 'سنان'],
  'aesops-fables-hikayat-la-tunsa': ['aesop', 'حكايات لا تنسى', 'حكايات لا تُنسى', 'حكايات لاتنسى'],
  'falcons-of-earth': ['falcons of earth', 'صقور الأرض', 'صقور الارض'],
  'dz-series-ashour-10': ['ashour', 'عاشور'],
  'dz-series-jami-family': ['jami family', 'djemai family', 'djemai familly', 'جمعي فاميلي'],
  'dz-series-nas-malah-city': ['nass mlah city', 'ناس ملاح سيتي'],
  'dz-series-omara-haj-lakhdar': ['omara haj lakhdar', 'عمارة الحاج لخضر'],
  'dz-series-dqious-mqious': ['dqious', 'دقيوس', 'مقيوس'],
  'dz-series-bat7a': ['bat7a', 'البطحة'],
  'dz-series-raba3a': ['raba3a', 'الرباعة'],
  'dz-series-al-bathra': ['al bathra', 'البذرة'],
};

export function inferPlaylistSeasonNumber(item) {
  const title = [item?.title, item?.originalTitle].filter(Boolean).join(' ').toLocaleLowerCase();
  if (/(?:الجزء|الموسم)\s*(?:الثاني|2|02)|\b(?:season|part)\s*0?2\b/i.test(title)) return 2;
  if (/(?:الجزء|الموسم)\s*(?:الثالث|3|03)|\b(?:season|part)\s*0?3\b/i.test(title)) return 3;
  return Number.isInteger(item?.seasonNumber) && item.seasonNumber > 0 ? item.seasonNumber : 1;
}

export function isEpisodeCandidate(seriesId, videoTitle, { strictTitleMatch = false } = {}) {
  const title = String(videoTitle || '').trim();
  if (!title || NON_EPISODE_TITLE_RE.test(title)) return false;
  const aliases = SERIES_TITLE_ALIASES[seriesId] || [];
  const normalized = title.toLocaleLowerCase();
  const aliasMatch = aliases.some((alias) => normalized.includes(alias.toLocaleLowerCase()));
  if (strictTitleMatch && !aliasMatch) return false;
  return true;
}

export function buildPlaylistTargets(items = [...CINEMA_ITEMS, ...ADDITIONAL_CINEMA_ITEMS, ...ADDITIONAL_ANIMATION_PLAYLIST_ITEMS], { includeCreatorUploads = true } = {}) {
  const targets = new Map();
  for (const item of items) {
    if (!item?.playlistId || !PLAYLIST_ID_RE.test(item.playlistId)) continue;
    const seriesId = typeof item.seriesId === 'string' && item.seriesId ? item.seriesId : null;
    const episodeSeries = Boolean(seriesId && SERIES_TITLE_ALIASES[seriesId]);
    const seasonNumber = seriesId ? inferPlaylistSeasonNumber(item) : null;
    // A playlist is a first-class catalogue source even when it is not a TV season.
    // Keep separate seasons for known series, but never discard standalone film,
    // documentary, trailer, or kids playlists just because they lack seriesId.
    const key = seriesId ? [seriesId, seasonNumber, item.playlistId].join(':') : 'playlist:' + item.playlistId;
    const current = targets.get(key);
    if (current) {
      if (item.title && item.title.length > current.title.length) current.title = item.title;
      continue;
    }
    targets.set(key, {
      key, seriesId, episodeSeries, seasonNumber, playlistId: item.playlistId,
      title: item.title || item.originalTitle || seriesId || item.playlistId,
      section: item.section || 'animation',
      kind: item.kind || (item.section === 'trailers' ? 'إعلان سينمائي من قائمة تشغيل' : 'فيديو من قائمة تشغيل'),
      language: item.language || 'حسب نسخة الناشر',
      sourceId: item.sourceId || 'youtube-user-submitted',
      sourceName: item.sourceName || '',
      sourceChannelUrl: item.sourceChannelUrl || '',
      description: item.description || 'فُهرس هذا الفيديو من قائمة YouTube العامة. تُحدد إمكانية تشغيله حسب إعدادات الناشر والإتاحة في الجزائر.',
      strictTitleMatch: item.strictTitleMatch === true,
      expectedVideoCount: Number.isInteger(item.expectedVideoCount) && item.expectedVideoCount > 0 ? item.expectedVideoCount : undefined,
    });
  }
  if (includeCreatorUploads) {
    for (const creator of ARAB_CREATOR_DIRECTORIES) {
      const channelId = ARAB_CREATOR_CHANNEL_IDS[creator.id];
      if (!channelId) continue;
      const playlistId = 'UU' + channelId.slice(2);
      const key = 'creator-uploads:' + creator.id;
      if (targets.has(key)) continue;
      targets.set(key, {
        key,
        seriesId: null,
        episodeSeries: false,
        seasonNumber: null,
        playlistId,
        title: creator.name + ' — أرشيف القناة الكامل',
        section: 'creators-ar',
        kind: 'أرشيف فيديوهات القناة',
        language: creator.language || 'العربية',
        sourceId: creator.id,
        sourceName: creator.name,
        sourceChannelUrl: creator.channelUrl,
        description: 'أرشيف فيديوهات القناة الأصلية على YouTube، مرتب حسب ترتيب الناشر. تُفهرس الفيديوهات العامة فقط، ويظل التشغيل خاضعاً لإعدادات التضمين والإتاحة في الجزائر.',
      });
    }
  }
  const extraCreatorPlaylists = [
    { creatorId: 'joe-hattab', playlistId: 'PLeYAC_nGqjtk', title: 'جو حطاب — وثائقي الرحالة وصانع المحتوى', kind: 'وثائقيات جو حطاب' },
    { creatorId: 'joe-hattab', playlistId: 'PLV7eJVm3KPAM', title: 'جو حطاب — قائمة فيديوهات YouTube', kind: 'قائمة فيديوهات جو حطاب' },
    { creatorId: 'rahalista', playlistId: 'PLWFX4FODS22c', title: 'رحاليستا — قائمة فيديوهات YouTube', kind: 'قائمة فيديوهات رحاليستا' },
    { creatorId: 'rahalista', playlistId: 'PL__DFylExq8-QI5xqVGLkoiAIOGQvJy1K', title: 'رحاليستا — Rwanda رواندا', kind: 'رحلات رحاليستا' },
    { creatorId: 'ibn-hattuta', playlistId: 'PLHW1mg8QMz9X_ik1mGja4aO-dZwuirqHN', title: 'ابن حتوتة — حلقات السفر', kind: 'حلقات سفر ابن حتوتة' },
  ];
  if (includeCreatorUploads) {
    for (const playlist of extraCreatorPlaylists) {
      const creator = ARAB_CREATOR_DIRECTORIES.find((entry) => entry.id === playlist.creatorId);
      if (!creator) continue;
      const key = 'creator-playlist:' + playlist.creatorId + ':' + playlist.playlistId;
      if (targets.has(key)) continue;
      targets.set(key, {
        key,
        seriesId: null,
        episodeSeries: false,
        seasonNumber: null,
        playlistId: playlist.playlistId,
        title: playlist.title,
        section: 'creators-ar',
        kind: playlist.kind,
        language: 'العربية',
        sourceId: playlist.creatorId,
        sourceName: creator.name,
        sourceChannelUrl: creator.channelUrl,
        description: 'قائمة تشغيل عامة أضافها المستخدم إلى قسم المدونون العرب. تُفهرس بيانات الفيديوهات العامة فقط، ويظل التشغيل خاضعاً لإعدادات الناشر والإتاحة في الجزائر.',
      });
    }
  }
  return [...targets.values()];
}

export async function fetchOfficialYouTubePlaylistPages(playlistId, { apiKey = process.env.YOUTUBE_DATA_API_KEY || process.env.YOUTUBE_API_KEY || '', fetcher = fetch, maxPages = 40, delay = sleep, existingIds = new Set() } = {}) {
  if (!apiKey) return { videos: [], diagnostics: [], declaredCount: 0, configured: false };
  const videos = [];
  const seen = new Set(existingIds);
  const diagnostics = [];
  let pageToken = '';
  let declaredCount = 0;
  for (let page = 1; page <= maxPages; page += 1) {
    const url = new URL('https://www.googleapis.com/youtube/v3/playlistItems');
    url.search = new URLSearchParams({
      part: 'snippet,contentDetails',
      playlistId,
      maxResults: '50',
      key: apiKey,
      ...(pageToken ? { pageToken } : {}),
    }).toString();
    const response = await fetcher(url.toString(), { headers: { accept: 'application/json' }, signal: AbortSignal.timeout(15000) });
    if (!response.ok) throw new Error('YouTube Data API playlistItems failed: ' + response.status);
    const payload = await response.json();
    if (Number.isFinite(Number(payload?.pageInfo?.totalResults))) declaredCount = Number(payload.pageInfo.totalResults);
    let added = 0;
    for (const entry of payload.items || []) {
      const videoId = String(entry?.snippet?.resourceId?.videoId || entry?.contentDetails?.videoId || '');
      if (!VIDEO_ID_RE.test(videoId) || seen.has(videoId)) continue;
      seen.add(videoId);
      const thumbnails = entry?.snippet?.thumbnails || {};
      videos.push({
        videoId,
        title: textValue(entry?.snippet?.title) || 'بدون عنوان',
        position: Number.isInteger(entry?.snippet?.position) ? entry.snippet.position + 1 : videos.length + 1,
        durationText: '',
        thumbnailUrl: thumbnails.maxres?.url || thumbnails.high?.url || thumbnails.medium?.url || `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
        description: String(entry?.snippet?.description || '').slice(0, 700),
      });
      added += 1;
    }
    pageToken = String(payload?.nextPageToken || '');
    diagnostics.push({ provider: 'youtube-data-api', page, returned: Array.isArray(payload.items) ? payload.items.length : 0, added, declaredCount, hasContinuation: Boolean(pageToken) });
    if (!pageToken || (declaredCount > 0 && seen.size >= declaredCount)) break;
    if (page < maxPages) await delay(REQUEST_DELAY_MS);
  }
  return { videos, diagnostics, declaredCount, configured: true };
}

export async function fetchInvidiousPlaylistPages(playlistId, { fetcher = fetch, maxPages = 20, delay = sleep, existingIds = new Set() } = {}) {
  const videos = [];
  const seen = new Set(existingIds);
  const diagnostics = [];
  let declaredCount = 0;
  let providerUsed = '';
  let duplicatePages = 0;
  for (let page = 1; page <= maxPages; page += 1) {
    let payload = null;
    let selectedProvider = '';
    for (const base of INVIDIOUS_PLAYLIST_INSTANCES) {
      try {
        const response = await fetcher(`${base}/api/v1/playlists/${encodeURIComponent(playlistId)}?page=${page}`, {
          headers: { accept: 'application/json', 'user-agent': 'Mozilla/5.0 (compatible; DZ-VISION/1.0)' },
          signal: AbortSignal.timeout(12000),
        });
        if (!response.ok) continue;
        const candidate = await response.json();
        if (!Array.isArray(candidate?.videos)) continue;
        payload = candidate;
        selectedProvider = base;
        break;
      } catch {}
    }
    if (!payload) {
      diagnostics.push({ provider: null, page, returned: 0, added: 0, error: 'all-invidious-instances-failed' });
      break;
    }
    providerUsed ||= selectedProvider;
    if (Number.isFinite(Number(payload.videoCount))) declaredCount = Math.max(declaredCount, Number(payload.videoCount));
    let added = 0;
    for (const entry of payload.videos) {
      const videoId = String(entry?.videoId || entry?.video_id || '');
      if (!VIDEO_ID_RE.test(videoId) || seen.has(videoId)) continue;
      seen.add(videoId);
      const thumbnail = Array.isArray(entry.videoThumbnails)
        ? entry.videoThumbnails.find((image) => image?.quality === 'maxresdefault')?.url
          || entry.videoThumbnails.find((image) => image?.quality === 'high')?.url
          || entry.videoThumbnails[0]?.url
        : '';
      videos.push({
        videoId,
        title: textValue(entry.title) || 'بدون عنوان',
        position: Number.isInteger(entry.index) ? entry.index : videos.length + 1,
        durationText: Number(entry.lengthSeconds) > 0 ? String(entry.lengthSeconds) : '',
        thumbnailUrl: thumbnail || `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
        description: '',
      });
      added += 1;
    }
    diagnostics.push({ provider: selectedProvider, page, returned: payload.videos.length, added, declaredCount });
    duplicatePages = added === 0 ? duplicatePages + 1 : 0;
    if (!payload.videos.length || duplicatePages >= 3 || (declaredCount > 0 && seen.size >= declaredCount)) break;
    if (page < maxPages) await delay(REQUEST_DELAY_MS);
  }
  return { videos, diagnostics, declaredCount, provider: providerUsed };
}

export async function fetchPublicPlaylist(target, { fetcher = fetch, maxPages = MAX_PAGES, delay = sleep, apiKey = process.env.YOUTUBE_DATA_API_KEY || process.env.YOUTUBE_API_KEY || '' } = {}) {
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
  let stalled = false;
  const pageDiagnostics = [];
  let playlistTitle = target.title;
  let firstPayload = null;
  let visitorData = null;
  let primaryFailure = null;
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
    let response;
    try {
      response = await fetcher(ENDPOINT, {
        method: 'POST', headers: requestHeaders, body: JSON.stringify(body),
        signal: AbortSignal.timeout(20000),
      });
    } catch (error) {
      primaryFailure = error;
      stalled = true;
      break;
    }
    if (!response.ok) {
      primaryFailure = new Error('YouTube playlist endpoint HTTP ' + response.status);
      stalled = true;
      break;
    }
    let payload;
    try { payload = await response.json(); }
    catch (error) { primaryFailure = error; stalled = true; break; }
    if (payload?.error) {
      primaryFailure = new Error('YouTube playlist endpoint returned an error');
      stalled = true;
      break;
    }
    if (!visitorData && typeof payload?.responseContext?.visitorData === 'string') visitorData = payload.responseContext.visitorData;
    let found = collectRenderers(payload);
    if (pageCount === 0 && !found.videos.length) {
      try {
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
      } catch {}
    }
    if (pageCount === 0) firstPayload = payload;
    const header = payload?.header?.playlistHeaderRenderer;
    if (header?.title) playlistTitle = textValue(header.title) || playlistTitle;
    let addedThisPage = 0;
    for (const video of found.videos) {
      if (seenVideos.has(video.videoId)) continue;
      seenVideos.add(video.videoId);
      videos.push(video);
      addedThisPage += 1;
    }
    pageCount += 1;
    const token = found.continuation;
    pageDiagnostics.push({
      page: pageCount,
      returned: found.videos.length,
      added: addedThisPage,
      firstVideoId: found.videos[0]?.videoId || null,
      lastVideoId: found.videos[found.videos.length - 1]?.videoId || null,
      hasContinuation: Boolean(token),
      continuationPrefix: token ? String(token).slice(0, 14) : null,
      responseKeys: Object.keys(payload || {}).slice(0, 12),
      rendererKeys: found.rendererKeys,
      videoNodes: found.videoIdPaths.length,
      alertText: textValue(payload?.alerts?.[0]?.alertRenderer?.text) || textValue(payload?.alertRenderer?.text) || null,
    });
    if (pageCount > 1 && addedThisPage === 0) {
      stalled = Boolean(token) || Boolean(target.expectedVideoCount && videos.length < target.expectedVideoCount);
      break;
    }
    if (!token || seenTokens.has(token)) break;
    seenTokens.add(token);
    const continuationContext = visitorData
      ? { ...context, client: { ...context.client, visitorData } }
      : context;
    body = { context: continuationContext, continuation: token, contentCheckOk: true, racyCheckOk: true };
    if (pageCount < maxPages) await delay(REQUEST_DELAY_MS);
  }
  let fallbackResult = null;
  if (!videos.length || stalled || (target.expectedVideoCount && videos.length < target.expectedVideoCount)) {
    if (apiKey) {
      try {
        fallbackResult = await fetchOfficialYouTubePlaylistPages(target.playlistId, {
          apiKey, fetcher, maxPages: Math.min(maxPages, 40), delay, existingIds: seenVideos,
        });
      } catch (error) {
        pageDiagnostics.push({ page: pageCount + 1, provider: 'youtube-data-api', returned: 0, added: 0, fallback: 'official-api', error: String(error?.message || error).slice(0, 180) });
      }
    }
    if (!fallbackResult?.videos?.length) {
      fallbackResult = await fetchInvidiousPlaylistPages(target.playlistId, {
        fetcher, maxPages: Math.min(maxPages, 20), delay, existingIds: seenVideos,
      });
    }
    for (const video of fallbackResult.videos) {
      if (seenVideos.has(video.videoId)) continue;
      seenVideos.add(video.videoId);
      videos.push(video);
    }
    for (const diagnostic of fallbackResult.diagnostics) {
      pageDiagnostics.push({ page: pageCount + 1 + diagnostic.page, provider: diagnostic.provider || 'invidious', returned: diagnostic.returned, added: diagnostic.added, hasContinuation: diagnostic.hasContinuation ?? diagnostic.added > 0, fallback: diagnostic.provider === 'youtube-data-api' ? 'official-api' : 'invidious', error: diagnostic.error || null });
    }
    if (fallbackResult.diagnostics.length) pageCount += fallbackResult.diagnostics.length;
    if ((target.expectedVideoCount && videos.length >= target.expectedVideoCount) || (fallbackResult.declaredCount > 0 && videos.length >= fallbackResult.declaredCount)) stalled = false;
  }
  if (!videos.length) {
    const responseKeys = firstPayload && typeof firstPayload === 'object' ? Object.keys(firstPayload).slice(0, 12).join(',') : (primaryFailure?.message || 'no-response');
    const diagnostics = firstPayload ? collectRenderers(firstPayload) : { rendererKeys: [], videoIdPaths: [] };
    const alertText = textValue(firstPayload?.alerts?.[0]?.alertRenderer?.text) || textValue(firstPayload?.alertRenderer?.text);
    throw new Error('No public playlist video entries returned (' + responseKeys + '; renderers=' + diagnostics.rendererKeys.join('|') + '; videoNodes=' + diagnostics.videoIdPaths.length + (alertText ? '; ' + alertText.slice(0, 100) : '') + ')');
  }
  return {
    playlistId: target.playlistId,
    title: playlistTitle,
    fetchedAt: new Date().toISOString(),
    pageCount,
    pageDiagnostics,
    truncated: pageCount >= maxPages || stalled || Boolean(target.expectedVideoCount && videos.length < target.expectedVideoCount),
    expectedVideos: Number.isInteger(target.expectedVideoCount) ? target.expectedVideoCount : undefined,
    totalVideos: videos.length,
    videos,
  };
}

export const EDITORIAL_THUMBNAIL_OVERRIDES = Object.freeze({
  // Curated NASA Juno/Jupiter artwork for this older playlist upload whose YouTube thumbnail is unavailable.
  '588g6JBGugg': 'https://assets.science.nasa.gov/content/dam/science/cds/svs/a010000/a011500/a011548/c-1920.jpg',
});

export function makePlaylistRecords(target, playlist) {
  const isKnownSeries = target.episodeSeries === true || Boolean(target.seriesId && SERIES_TITLE_ALIASES[target.seriesId]);
  const videos = isKnownSeries
    ? playlist.videos.filter((video) => isEpisodeCandidate(target.seriesId, video.title, { strictTitleMatch: target.strictTitleMatch }))
    : playlist.videos;
  return videos.map((video, index) => {
    const explicitNumber = isKnownSeries ? normalizeEpisodeNumber(video.title) : null;
    const common = {
      id: 'playlist-video-' + target.playlistId + '-' + video.videoId,
      playlistTargetKey: target.key,
      title: video.title,
      originalTitle: video.title,
      section: target.section,
      kind: isKnownSeries ? 'فيديو حلقة من قائمة تشغيل' : target.kind,
      language: target.language,
      sourceId: target.sourceId,
      sourceName: target.sourceName || undefined,
      sourceChannelUrl: target.sourceChannelUrl || undefined,
      sortOrder: video.position || index + 1,
      videoId: video.videoId,
      playlistId: target.playlistId,
      playlistIndexedCount: playlist.totalVideos,
      playlistCountComplete: !playlist.truncated,
      officialUrl: 'https://www.youtube.com/watch?v=' + video.videoId,
      thumbnailUrl: EDITORIAL_THUMBNAIL_OVERRIDES[video.videoId] || video.thumbnailUrl,
      duration: video.duration || undefined,
      description: target.description,
    };
    if (!isKnownSeries) return common;
    return {
      ...common,
      id: 'playlist-episode-' + target.seriesId + '-s' + target.seasonNumber + '-' + video.videoId,
      seriesId: target.seriesId,
      seasonNumber: target.seasonNumber,
      episodeNumber: explicitNumber || video.position || index + 1,
      episodeNumberSource: explicitNumber ? 'title' : 'playlist-order',
      description: 'فُهرس هذا الفيديو من قائمة YouTube العامة المرتبطة بالعمل. رقم الحلقة مستخرج من العنوان إن توفر، وإلا فهو ترتيب الفيديو داخل القائمة. أزيلت العناصر التي بدت بوضوح كأغانٍ أو مقاطع أو ملخصات؛ تحقق من عنوان الناشر قبل اعتباره حلقة أصلية.',
    };
  });
}

async function loadPrevious() {
  try { return JSON.parse(await readFile(OUTPUT, 'utf8')); }
  catch { return { schemaVersion: 1, generatedAt: null, playlists: [], items: [] }; }
}

export async function syncPlaylistIndex({ items = [...CINEMA_ITEMS, ...ADDITIONAL_CINEMA_ITEMS, ...ADDITIONAL_ANIMATION_PLAYLIST_ITEMS], previous = { playlists: [], items: [] }, fetcher = fetch, delay = sleep, includeCreatorUploads = true } = {}) {
  const targets = buildPlaylistTargets(items, { includeCreatorUploads });
  const oldPlaylists = new Map((previous.playlists || []).map((entry) => [entry.key, entry]));
  const oldEpisodes = new Map((previous.items || []).map((entry) => [entry.id, entry]));
  const freshEpisodes = [];
  const playlists = [];
  const errors = [];
  const seenFreshVideoIds = new Set();
  const seenFreshEpisodeNumbers = new Set();
  for (const target of targets) {
    try {
      const result = await fetchPublicPlaylist(target, { fetcher, delay });
      if (target.expectedVideoCount || target.section === 'trailers') {
        console.log('[DZ VISION playlist pages]', target.playlistId, JSON.stringify(result.pageDiagnostics));
      }
      for (const [id, entry] of oldEpisodes) {
        const belongsToTarget = entry.playlistId === target.playlistId &&
          (entry.playlistTargetKey === target.key ||
            (target.seriesId ? entry.seriesId === target.seriesId && entry.seasonNumber === target.seasonNumber : !entry.seriesId));
        if (belongsToTarget) oldEpisodes.delete(id);
      }
      const candidates = makePlaylistRecords(target, result);
      let indexedCount = 0;
      for (const episode of candidates) {
        const episodeKey = episode.seriesId && episode.episodeNumberSource === 'title'
          ? [episode.seriesId, episode.seasonNumber, episode.episodeNumber].join(':')
          : null;
        if (seenFreshVideoIds.has(episode.videoId) || (episodeKey && seenFreshEpisodeNumbers.has(episodeKey))) continue;
        seenFreshVideoIds.add(episode.videoId);
        if (episodeKey) seenFreshEpisodeNumbers.add(episodeKey);
        freshEpisodes.push(episode);
        indexedCount += 1;
      }
      playlists.push({
        ...target,
        title: result.title || target.title,
        fetchedAt: result.fetchedAt,
        pageCount: result.pageCount,
        pageDiagnostics: result.pageDiagnostics,
        truncated: result.truncated,
        totalVideos: result.totalVideos,
        expectedVideos: result.expectedVideos,
        indexedVideos: indexedCount,
        filteredVideos: Math.max(0, result.totalVideos - indexedCount),
        status: result.truncated ? 'partial' : indexedCount ? 'indexed' : target.seriesId && SERIES_TITLE_ALIASES[target.seriesId] ? 'no-episode-matches' : 'empty',
      });
    } catch (error) {
      const prior = oldPlaylists.get(target.key);
      playlists.push(prior ? { ...prior, status: 'stale', lastError: String(error?.message || error).slice(0, 160) } : {
        ...target, status: 'unavailable', totalVideos: 0, indexedVideos: 0, fetchedAt: null,
        lastError: String(error?.message || error).slice(0, 160),
      });
      errors.push(target.playlistId + ': ' + String(error?.message || error).slice(0, 160));
    }
  }
  const activeKeys = new Set(targets.map((target) => target.key));
  const staleEpisodes = [...oldEpisodes.values()].filter((entry) => {
    const key = entry.playlistTargetKey || (entry.seriesId
      ? [entry.seriesId, entry.seasonNumber, entry.playlistId].join(':')
      : 'playlist:' + entry.playlistId);
    return activeKeys.has(key);
  });
  const itemsOut = [];
  const seenVideoIds = new Set();
  const seenEpisodeNumbers = new Set();
  for (const episode of [...freshEpisodes, ...staleEpisodes]) {
    if (seenVideoIds.has(episode.videoId)) continue;
    const numberKey = episode.seriesId && episode.episodeNumberSource === 'title'
      ? [episode.seriesId, episode.seasonNumber, episode.episodeNumber].join(':')
      : null;
    if (numberKey && seenEpisodeNumbers.has(numberKey)) continue;
    seenVideoIds.add(episode.videoId);
    if (numberKey) seenEpisodeNumbers.add(numberKey);
    itemsOut.push(episode);
  }
  const incompleteSeasons = new Set(playlists
    .filter((entry) => entry.episodeSeries && ['partial', 'stale', 'unavailable', 'no-episode-matches'].includes(entry.status))
    .map((entry) => [entry.seriesId, entry.seasonNumber].join(':')));
  for (const episode of itemsOut) {
    if (episode.seriesId && incompleteSeasons.has([episode.seriesId, episode.seasonNumber].join(':'))) episode.playlistCountComplete = false;
  }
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
