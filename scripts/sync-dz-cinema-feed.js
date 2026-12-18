#!/usr/bin/env node
/**
 * Discover recent videos from the public RSS feeds of curated YouTube publishers.
 * Discovery is deliberately non-authoritative: every item remains pending review.
 */
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CINEMA_SOURCES, CINEMA_TRAILER_PUBLISHERS } from '../src/lib/dz-cinema-catalog.js';
import { DOCUMENTARY_SOURCES, ARAB_CREATOR_DIRECTORIES, ARAB_ANIMATION_PLAYLIST_DIRECTORIES } from '../src/lib/dz-cinema-documentary.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUTPUT = path.join(ROOT, 'public', 'dz-cinema-feed.json');
const WINDOW_DAYS = 14;
const MAX_ITEMS = 300;
const VIDEO_ID_RE = /^[A-Za-z0-9_-]{11}$/;
const TRAILER_TITLE_RE = /(?:\btrailer\b|\bteaser\b|\bofficial\s+preview\b|\bfirst\s+look\b|\bsneak\s+peek\b|إعلان|تشويقي)/i;

export function decodeXml(value = '') {
  return String(value)
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([\da-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)));
}

function xmlText(block, tag) {
  const escaped = tag.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = block.match(new RegExp('<' + escaped + '(?:\\s[^>]*)?>([\\s\\S]*?)</' + escaped + '>'));
  return match ? decodeXml(match[1].replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').trim()) : '';
}

export function extractYoutubeChannelId(html = '') {
  const patterns = [
    /<meta[^>]+itemprop=["']channelId["'][^>]+content=["'](UC[A-Za-z0-9_-]{22})["']/i,
    /["'](?:channelId|externalId|browseId)["']\s*:\s*["'](UC[A-Za-z0-9_-]{22})["']/,
    /feeds\/videos\.xml\?channel_id=(UC[A-Za-z0-9_-]{22})/,
  ];
  for (const pattern of patterns) {
    const match = String(html).match(pattern);
    if (match) return match[1];
  }
  return null;
}

export function parseYoutubeFeed(xml = '') {
  return [...String(xml).matchAll(/<entry>([\s\S]*?)<\/entry>/g)].map((match) => {
    const block = match[1];
    const videoId = xmlText(block, 'yt:videoId');
    const title = xmlText(block, 'title');
    const published = xmlText(block, 'published');
    const author = xmlText(block, 'name');
    return { videoId, title, published, author };
  }).filter((entry) => VIDEO_ID_RE.test(entry.videoId) && entry.title && entry.published);
}

export function isRecentPublication(value, now = Date.now(), windowDays = WINDOW_DAYS) {
  const timestamp = Date.parse(value);
  const age = now - timestamp;
  return Number.isFinite(timestamp) && age >= 0 && age <= windowDays * 86400000;
}

export function isOfficialTrailerTitle(title = '') {
  return TRAILER_TITLE_RE.test(String(title));
}

function youtubeChannelUrl(url) {
  try {
    const parsed = new URL(url);
    return /(^|\.)youtube\.com$/i.test(parsed.hostname) ? parsed.toString() : null;
  } catch {
    return null;
  }
}

function preferredSection(sections = []) {
  for (const id of ['documentary', 'animation-ar', 'anime', 'animation', 'kids', 'movies']) {
    if (sections.includes(id)) return id;
  }
  return null;
}

export function buildPublisherDirectory() {
  const sources = new Map();
  for (const source of CINEMA_SOURCES) {
    const url = youtubeChannelUrl(source.url);
    const section = preferredSection(source.sections || []);
    if (!url || !section) continue;
    sources.set(source.id, {
      id: source.id, name: source.name, url, section,
      language: source.language || 'غير محدد', kind: 'publisher',
    });
  }
  for (const source of DOCUMENTARY_SOURCES) {
    const url = youtubeChannelUrl(source.url);
    if (!url) continue;
    sources.set(source.id, {
      id: source.id, name: source.name, url, section: 'documentary',
      language: source.language || 'غير محدد', kind: 'publisher',
    });
  }
  for (const creator of ARAB_CREATOR_DIRECTORIES) {
    const url = youtubeChannelUrl(creator.channelUrl);
    if (!url || sources.has(creator.id)) continue;
    sources.set(creator.id, { id: creator.id, name: creator.name, url, section: 'creators-ar', language: creator.language || 'العربية', kind: 'creator' });
  }
  for (const directory of ARAB_ANIMATION_PLAYLIST_DIRECTORIES) {
    const url = youtubeChannelUrl(directory.channelUrl);
    if (!url || directory.searchOnly || [...sources.values()].some((source) => source.url === url)) continue;
    sources.set(directory.id, { id: directory.id, name: directory.name, url, section: 'animation-ar', language: 'العربية', kind: 'animation-publisher' });
  }
  for (const publisher of CINEMA_TRAILER_PUBLISHERS) {
    const url = youtubeChannelUrl(publisher.url);
    if (!url) continue;
    sources.set(publisher.id, {
      id: publisher.id, name: publisher.name, url, section: 'trailers',
      language: 'متعدد', kind: 'trailer-publisher',
    });
  }
  return [...sources.values()];
}

function candidateFromEntry(source, entry) {
  const publishedAt = new Date(entry.published).toISOString().slice(0, 10);
  return {
    id: 'feed-' + source.id + '-' + entry.videoId,
    title: entry.title,
    originalTitle: entry.title,
    section: source.section,
    year: new Date(entry.published).getUTCFullYear(),
    kind: source.section === 'trailers' ? 'إعلان رسمي — قيد المراجعة' : 'إضافة من قناة الناشر — قيد المراجعة',
    language: source.language,
    sourceId: source.id,
    sourceName: source.name,
    sourceChannelUrl: source.url,
    officialUrl: 'https://www.youtube.com/watch?v=' + entry.videoId,
    videoId: entry.videoId,
    publishedAt,
    thumbnailUrl: 'https://i.ytimg.com/vi/' + entry.videoId + '/hqdefault.jpg',
    reviewStatus: 'pending',
    description: 'اكتُشف هذا الفيديو تلقائياً من موجز القناة الرسمية. يلزم التحقق من اكتمال المحتوى وحقوقه وإمكانية تضمينه وإتاحته في الجزائر قبل اعتماده للتشغيل.',
  };
}

async function fetchText(url) {
  const response = await fetch(url, {
    headers: {
      'user-agent': 'Mozilla/5.0 (compatible; DZVisionFeedBot/1.0; +https://dzagent.app)',
      accept: 'application/atom+xml, application/xml, text/html;q=0.9, */*;q=0.8',
    },
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) throw new Error('HTTP ' + response.status);
  return response.text();
}

async function loadPrevious() {
  try {
    return JSON.parse(await readFile(OUTPUT, 'utf8'));
  } catch {
    return { schemaVersion: 1, generatedAt: null, items: [], channelIds: {} };
  }
}

export async function discoverFeed({ fetcher = fetch, sources = buildPublisherDirectory(), previous = { items: [], channelIds: {} }, now = Date.now() } = {}) {
  const channelIds = { ...(previous.channelIds || {}) };
  const byVideo = new Map((previous.items || []).filter((item) => item.reviewStatus === 'pending' && isRecentPublication(item.publishedAt, now)).map((item) => [item.videoId, item]));
  const errors = [];
  let checked = 0;

  for (let index = 0; index < sources.length; index += 3) {
    const batch = sources.slice(index, index + 3);
    await Promise.all(batch.map(async (source) => {
      try {
        let channelId = channelIds[source.id] || String(source.url).match(/youtube\.com\/channel\/(UC[A-Za-z0-9_-]{22})/i)?.[1];
        if (!channelId) {
          const html = await (async () => {
            const response = await fetcher(source.url, { headers: { 'user-agent': 'Mozilla/5.0 (compatible; DZVisionFeedBot/1.0)' }, signal: AbortSignal.timeout(15000) });
            if (!response.ok) throw new Error('channel page HTTP ' + response.status);
            return response.text();
          })();
          channelId = extractYoutubeChannelId(html);
          if (!channelId) throw new Error('channel ID not found');
          channelIds[source.id] = channelId;
        }
        channelIds[source.id] = channelId;
        const xml = await (async () => {
          const response = await fetcher('https://www.youtube.com/feeds/videos.xml?channel_id=' + encodeURIComponent(channelId), {
            headers: { 'user-agent': 'Mozilla/5.0 (compatible; DZVisionFeedBot/1.0)', accept: 'application/atom+xml' },
            signal: AbortSignal.timeout(15000),
          });
          if (!response.ok) throw new Error('RSS HTTP ' + response.status);
          return response.text();
        })();
        checked += 1;
        const entries = parseYoutubeFeed(xml)
          .filter((entry) => isRecentPublication(entry.published, now))
          .filter((entry) => source.section !== 'trailers' || isOfficialTrailerTitle(entry.title))
          .sort((a, b) => Date.parse(b.published) - Date.parse(a.published))
          .slice(0, source.section === 'trailers' ? 8 : 5);
        for (const entry of entries) {
          const candidate = candidateFromEntry(source, entry);
          byVideo.set(candidate.videoId, candidate);
        }
      } catch (error) {
        errors.push(source.id + ': ' + String(error?.message || error).slice(0, 140));
      }
    }));
  }

  const items = [...byVideo.values()]
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
    .slice(0, MAX_ITEMS);
  return {
    payload: {
      schemaVersion: 1,
      generatedAt: items.map((item) => item.videoId).join('|') === (previous.items || []).map((item) => item.videoId).join('|') && JSON.stringify(channelIds) === JSON.stringify(previous.channelIds || {})
        ? previous.generatedAt || null
        : new Date(now).toISOString(),
      windowDays: WINDOW_DAYS,
      items,
      channelIds,
    },
    checked,
    errors,
  };
}

export async function runSync() {
  const previous = await loadPrevious();
  const result = await discoverFeed({ previous });
  await mkdir(path.dirname(OUTPUT), { recursive: true });
  await writeFile(OUTPUT, JSON.stringify(result.payload, null, 2) + '\n', 'utf8');
  console.log('[DZ VISION feed] sources checked:', result.checked, 'pending videos:', result.payload.items.length, 'errors:', result.errors.length);
  for (const error of result.errors) console.warn('[DZ VISION feed]', error);
  return result;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  runSync().catch((error) => { console.error('[DZ VISION feed] failed:', error); process.exitCode = 1; });
}
