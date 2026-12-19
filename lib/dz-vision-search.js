import YouTube from '../workers/stubs/youtube-sr.js';

const CACHE_TTL_MS = 5 * 60 * 1000;
const SEARCH_CACHE = new Map();
const RATE_LIMIT = new Map();
const VIDEO_ID_RE = /^[A-Za-z0-9_-]{11}$/;
const CATEGORY_LABELS = {
  all: 'كل المحتوى',
  trailers: 'إعلانات الأفلام',
  movies: 'الأفلام',
  animation: 'الرسوم المتحركة',
  'algerian-series': 'المسلسلات الجزائرية',
  'turkish-series': 'المسلسلات التركية التاريخية',
  documentary: 'الوثائقيات',
};
const CATEGORY_HINTS = {
  all: '',
  trailers: 'official movie trailer',
  movies: 'فيلم movie',
  animation: 'cartoon animation رسوم متحركة',
  'algerian-series': 'مسلسل جزائري',
  'turkish-series': 'مسلسل تاريخي تركي Kuruluş Osman Mehmed',
  documentary: 'وثائقي documentary',
};

function json(body, status = 200, extraHeaders = {}) {
  return Response.json(body, { status, headers: {
    'cache-control': 'no-store',
    'x-content-type-options': 'nosniff',
    ...extraHeaders,
  } });
}

function parseIsoDuration(value) {
  const match = String(value || '').match(/^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/);
  if (!match) return 0;
  return Number(match[1] || 0) * 3600 + Number(match[2] || 0) * 60 + Number(match[3] || 0);
}

function makeQuery(query, category) {
  const hint = CATEGORY_HINTS[category] || '';
  return [query, hint].filter(Boolean).join(' ').slice(0, 180);
}

async function searchOfficialYouTube(query, apiKey, fetcher = fetch) {
  const searchUrl = new URL('https://www.googleapis.com/youtube/v3/search');
  searchUrl.search = new URLSearchParams({
    part: 'snippet',
    type: 'video',
    q: query,
    maxResults: '12',
    regionCode: 'DZ',
    relevanceLanguage: 'ar',
    videoEmbeddable: 'true',
    key: apiKey,
  }).toString();
  const response = await fetcher(searchUrl.toString(), { headers: { accept: 'application/json' } });
  if (!response.ok) throw new Error('YouTube Data API search failed: ' + response.status);
  const searchData = await response.json();
  const ids = (searchData.items || []).map((item) => item?.id?.videoId).filter((id) => VIDEO_ID_RE.test(String(id || '')));
  if (!ids.length) return [];
  const detailsUrl = new URL('https://www.googleapis.com/youtube/v3/videos');
  detailsUrl.search = new URLSearchParams({
    part: 'snippet,contentDetails,status',
    id: ids.join(','),
    key: apiKey,
  }).toString();
  const detailsResponse = await fetcher(detailsUrl.toString(), { headers: { accept: 'application/json' } });
  if (!detailsResponse.ok) throw new Error('YouTube Data API video details failed: ' + detailsResponse.status);
  const details = await detailsResponse.json();
  return (details.items || []).filter((item) => {
    if (item?.status?.embeddable !== true) return false;
    const restriction = item?.contentDetails?.regionRestriction;
    if (Array.isArray(restriction?.allowed) && !restriction.allowed.includes('DZ')) return false;
    if (Array.isArray(restriction?.blocked) && restriction.blocked.includes('DZ')) return false;
    return true;
  }).map((item) => ({
    id: item.id,
    title: String(item.snippet?.title || 'بدون عنوان'),
    description: String(item.snippet?.description || '').slice(0, 700),
    url: 'https://www.youtube.com/watch?v=' + item.id,
    thumbnail: item.snippet?.thumbnails?.high?.url || item.snippet?.thumbnails?.medium?.url || 'https://i.ytimg.com/vi/' + item.id + '/hqdefault.jpg',
    duration: parseIsoDuration(item.contentDetails?.duration),
    channel: String(item.snippet?.channelTitle || ''),
    views: 0,
    embedStatus: 'verified',
  }));
}

function normalizeFallback(items) {
  return (Array.isArray(items) ? items : []).map((item) => ({
    id: String(item?.id || ''),
    title: String(item?.title || 'بدون عنوان'),
    description: String(item?.description || '').slice(0, 700),
    url: String(item?.url || ''),
    thumbnail: String(item?.thumbnail || item?.thumbnail?.url || ''),
    duration: Math.floor(Number(item?.duration || 0) / 1000),
    channel: String(item?.channel?.name || item?.channel || ''),
    views: Number(item?.views || 0),
    embedStatus: 'unverified',
  })).filter((item) => VIDEO_ID_RE.test(item.id) && item.title.length > 1);
}

export async function handleDzVisionSearch(request, env = {}, { fetcher = fetch, now = () => Date.now() } = {}) {
  if (request.method !== 'GET') return json({ error: 'method_not_allowed' }, 405, { allow: 'GET' });
  const url = new URL(request.url);
  const query = String(url.searchParams.get('q') || '').trim().replace(/\s+/g, ' ');
  const category = String(url.searchParams.get('category') || 'all').trim();
  const limit = Math.min(Math.max(Number(url.searchParams.get('limit')) || 12, 1), 12);
  if (query.length < 2 || query.length > 120) return json({ error: 'invalid_query', message: 'اكتب كلمتين على الأقل، وبحد أقصى 120 حرفاً.' }, 400);
  if (!Object.hasOwn(CATEGORY_LABELS, category)) return json({ error: 'invalid_category' }, 400);

  const clientIp = request.headers.get('cf-connecting-ip') || request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'anonymous';
  const time = now();
  const rate = RATE_LIMIT.get(clientIp) || { start: time, count: 0 };
  if (time - rate.start > 60_000) { rate.start = time; rate.count = 0; }
  rate.count += 1;
  RATE_LIMIT.set(clientIp, rate);
  if (rate.count > 24) return json({ error: 'rate_limited', message: 'أبطئ قليلاً ثم أعد المحاولة.' }, 429, { 'retry-after': '60' });

  const searchQuery = makeQuery(query, category);
  const cacheKey = category + ':' + limit + ':' + searchQuery.toLocaleLowerCase();
  const cached = SEARCH_CACHE.get(cacheKey);
  if (cached && time - cached.at < CACHE_TTL_MS) return json({ query, category, categoryLabel: CATEGORY_LABELS[category], items: cached.items, cached: true, embedCheck: cached.embedCheck });

  let items = [];
  let embedCheck = 'unverified';
  let officialApiFailed = false;
  const apiKey = env.YOUTUBE_DATA_API_KEY || env.YOUTUBE_API_KEY || '';
  if (apiKey) {
    try {
      items = await searchOfficialYouTube(searchQuery, apiKey, fetcher);
      embedCheck = 'verified';
    } catch (error) {
      officialApiFailed = true;
      console.warn('[DZ VISION search] official API failed:', error?.message || error);
    }
  }
  if (!items.length && (!apiKey || officialApiFailed)) {
    try {
      items = normalizeFallback(await YouTube.search(searchQuery, { limit }));
      embedCheck = 'unverified';
    } catch (error) {
      console.warn('[DZ VISION search] fallback failed:', error?.message || error);
    }
  }
  items = items.slice(0, limit).map((item) => ({
    id: item.id,
    title: item.title,
    description: item.description || '',
    videoId: item.id,
    officialUrl: 'https://www.youtube.com/watch?v=' + item.id,
    thumbnailUrl: item.thumbnail || 'https://i.ytimg.com/vi/' + item.id + '/hqdefault.jpg',
    channel: item.channel || '',
    duration: item.duration || 0,
    views: item.views || 0,
    embedStatus: item.embedStatus || embedCheck,
  }));
  SEARCH_CACHE.set(cacheKey, { at: time, items, embedCheck });
  return json({
    query,
    category,
    categoryLabel: CATEGORY_LABELS[category],
    items,
    cached: false,
    embedCheck,
    message: items.length
      ? (embedCheck === 'verified' ? 'نتائج تم التحقق من قابلية تضمينها عبر YouTube Data API.' : 'نتائج بحث عامة؛ يجب اختبار تشغيل كل فيديو داخل المشغّل قبل اعتباره متاحاً.')
      : 'لم نعثر على نتائج متاحة حالياً. جرّب صياغة أخرى.',
  });
}

export { CATEGORY_LABELS, makeQuery, parseIsoDuration, searchOfficialYouTube };
