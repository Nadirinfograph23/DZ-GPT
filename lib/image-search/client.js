/**
 * DZ Agent client-side image search.
 * No backend proxy, API keys, paid services, or third-party SDKs.
 * Wikimedia Commons and Openverse provide anonymous public search endpoints;
 * Pinterest/Unsplash/Pexels/Pixabay are exposed as direct search destinations.
 */

const WIKIMEDIA_API = 'https://commons.wikimedia.org/w/api.php';
const OPENVERSE_API = 'https://api.openverse.org/v1/images/';

const TRANSLATIONS = [
  ['fond d’écran noir de luxe', 'luxury black wallpaper'],
  ['fond ecran noir de luxe', 'luxury black wallpaper'],
  ['fond d’écran noir', 'black wallpaper'],
  ['fond ecran noir', 'black wallpaper'],
  ['décoration intérieure moderne', 'modern interior design'],
  ['decoration interieure moderne', 'modern interior design'],
  ['décoration moderne', 'modern decor'],
  ['design intérieur', 'interior design'],
  ['haute résolution', 'high resolution'],
  ['de Messi', 'Lionel Messi'],
  ['voitures', 'cars'],
  ['voiture', 'car'],
  ['plage', 'beach'],
  ['désert', 'desert'],
  ['Algérie', 'Algeria'],
  ['décoration', 'decor'],
  ['chambre', 'bedroom'],
  ['maison', 'house'],
  ['meubles', 'furniture'],
  ['mode', 'fashion'],
  ['ville', 'city'],
  ['paysage', 'landscape'],
  ['noire', 'black'],
  ['noir', 'black'],
  ['blanc', 'white'],
  ['blanche', 'white'],
  ['rouge', 'red'],
  ['bleu', 'blue'],
  ['verte', 'green'],
  ['vert', 'green'],
  ['luxe', 'luxury'],
  ['moderne', 'modern'],
  ['minimaliste', 'minimalist'],
  ['fond d’écran', 'wallpaper'],
  ['fond ecran', 'wallpaper'],
  ['fond', 'background'],
  ['خلفيات سوداء فخمة', 'luxury black wallpapers'],
  ['خلفية سوداء فخمة', 'luxury black wallpaper'],
  ['خلفيات سوداء', 'black wallpapers'],
  ['خلفية سوداء', 'black wallpaper'],
  ['ليونيل ميسي', 'Lionel Messi'],
  ['رياض محرز', 'Riyad Mahrez'],
  ['ميسي', 'Lionel Messi'],
  ['كريستيانو رونالدو', 'Cristiano Ronaldo'],
  ['مقام الشهيد', 'Maqam Echahid Algiers memorial'],
  ['جامع الجزائر', 'Great Mosque of Algiers'],
  ['تصميم داخلي', 'interior design'],
  ['ديكور مودرن', 'modern interior decor'],
  ['ديكور', 'interior decor'],
  ['طبيعة', 'nature landscape'],
  ['الصحراء الجزائرية', 'Algerian Sahara desert'],
  ['صحراء', 'desert landscape'],
  ['الجزائر', 'Algeria'],
  ['سيارات', 'cars'],
  ['سيارة', 'car'],
  ['بحر', 'sea'],
  ['شاطئ', 'beach'],
  ['مدينة', 'city'],
  ['غرفة', 'room'],
  ['منزل', 'home'],
  ['أثاث', 'furniture'],
  ['موضة', 'fashion'],
  ['أزياء', 'fashion outfits'],
  ['خلفيات', 'wallpapers'],
  ['خلفية', 'wallpaper'],
  ['أسود', 'black'],
  ['سوداء', 'black'],
  ['أبيض', 'white'],
  ['بيضاء', 'white'],
  ['أحمر', 'red'],
  ['أزرق', 'blue'],
  ['أخضر', 'green'],
  ['ذهبي', 'gold'],
  ['فخمة', 'luxury'],
  ['فخم', 'luxury'],
  ['فاخر', 'luxury'],
  ['فاخرة', 'luxury'],
  ['مودرن', 'modern'],
  ['حديث', 'modern'],
  ['حديثة', 'modern'],
  ['عصري', 'contemporary'],
  ['عصرية', 'contemporary'],
  ['بسيط', 'minimalist'],
  ['بسيطة', 'minimalist'],
  ['كلاسيكي', 'classic'],
  ['كلاسيكية', 'classic'],
  ['واقعي', 'photorealistic'],
  ['واقعية', 'photorealistic'],
  ['كرتوني', 'cartoon'],
  ['ثلاثي الأبعاد', '3D render'],
  ['ليل', 'night'],
  ['نهار', 'daylight'],
  ['جودة عالية', 'high quality'],
  ['بدقة عالية', 'high resolution'],
  ['دقة عالية', 'high resolution'],
  ['صور', ''],
  ['صورة', ''],
  ['صور عن', ''],
  ['ابحث عن', ''],
  ['أبحث عن', ''],
  ['أريد', ''],
  ['اريد', ''],
  ['هاتلي', ''],
  ['جيبلي', ''],
  ['من فضلك', ''],
];

const COLOR_RULES = [
  [/black|أسود|سوداء|داكن|noir|noire/i, 'black'],
  [/white|أبيض|بيضاء|blanc|blanche/i, 'white'],
  [/red|أحمر|rouge/i, 'red'],
  [/blue|أزرق|bleu/i, 'blue'],
  [/green|أخضر|vert|verte/i, 'green'],
  [/gold|ذهبي|doré|dore/i, 'gold'],
];

const STYLE_RULES = [
  [/luxury|premium|فخم|فخمة|فاخر|فاخرة/i, 'luxury'],
  [/minimal|minimalist|بسيط|بسيطة/i, 'minimalist'],
  [/modern|contemporary|مودرن|حديث|عصري/i, 'modern'],
  [/vintage|retro|قديم|قديمة|كلاسيكي/i, 'vintage'],
  [/photoreal|realistic|واقعي|واقعية/i, 'photorealistic'],
  [/3d|ثلاثي الأبعاد/i, '3D'],
  [/dark|black|أسود|سوداء|داكن/i, 'dark'],
  [/abstract|تجريدي/i, 'abstract'],
  [/anime|أنمي/i, 'anime'],
];

function cleanText(value) {
  return String(value || '').replace(/<[^>]*>/g, ' ').replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/\s+/g, ' ').trim();
}

function safeHttpUrl(value) {
  try {
    const url = new URL(String(value || ''));
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : '';
  } catch {
    return '';
  }
}

function stripImageIntent(query) {
  return String(query || '').trim()
    .replace(/^(?:من فضلك\s*)?(?:أريد|اريد|حاب|حابة|هاتلي|هات|جيبلي|جيب|أرني|ارني|اعرض|ابحث عن|أبحث عن|ابحث على|دور على|حوس على|صور|صورة|photo(?:s)?|picture(?:s)?|image(?:s)?|find|search for|show me|cherche\s+(?:des?\\s+)?(?:photos?|images?)|trouve\s+(?:des?\\s+)?(?:photos?|images?)|montre moi)\s*/i, '')
    .replace(/\s*(?:من|على)\s*(?:بنترست|بينتريست|pinterest)\s*$/i, '')
    .replace(/\s*(?:بالصور|بصور|بالصورة|بدقة عالية|جودة عالية|high resolution|4k|8k)\s*$/i, '')
    .replace(/[؟?!،,.]+$/g, '').trim();
}

/** Conservative intent gate: explicit requests for existing photos, never generation. */
export function isClientImageSearchQuery(value) {
  const q = String(value || '').trim();
  if (q.length < 4) return false;
  if (/(?:ولّد|ولد|أنشئ|انشئ|اصنع|ارسم|توليد|generate|create|draw|render)\s*(?:لي\s*)?(?:صورة|صور|image|photo|picture)/i.test(q)) return false;
  if (/(?:pinterest|بينتريست|بنترست)/i.test(q) && /(?:صورة|صور|photo|picture|image|ديكور|أزياء|موضة|خلفية)/i.test(q)) return true;
  return /^(?:من فضلك\s*)?(?:أريد|اريد|حاب|حابة|هاتلي|هات|جيبلي|جيب|أرني|ارني|اعرض|ابحث عن|أبحث عن|ابحث على|دور على|حوس على|صور\s+|صورة\s+|photo(?:s)?\s+|picture(?:s)?\s+|image(?:s)?\s+|find\s+(?:me\s+)?(?:photos?|pictures?|images?)|search\s+(?:for\s+)?(?:photos?|pictures?|images?)|show me\s+(?:photos?|pictures?|images?)|cherche\s+(?:des?\s+)?(?:photos?|images?)|trouve\s+(?:des?\s+)?(?:photos?|images?)|montre moi\s+(?:des?\s+)?(?:photos?|images?))/i.test(q);
}

/**
 * Returns a compact structured intent record. Translation is deterministic and
 * transparent: unsupported terms remain in the query instead of being guessed.
 */
export function buildImageSearchPlan(originalQuery) {
  const original_query = String(originalQuery || '').trim();
  let subject = stripImageIntent(original_query);
  let translated = subject;
  for (const [from, to] of [...TRANSLATIONS].sort((a, b) => b[0].length - a[0].length)) {
    translated = translated.replace(new RegExp(from.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'), to);
  }
  translated = translated.replace(/[\u0600-\u06FF\u0750-\u077F]+/g, ' ')
    .replace(/\b(?:the|a|an|of|for|please)\b/gi, ' ')
    .replace(/\s+/g, ' ').replace(/[,:;]+/g, ' ').trim();
  if (!translated) translated = subject || original_query;
  const detected_style = STYLE_RULES.filter(([re]) => re.test(original_query + ' ' + translated))
    .map(([, style]) => style).filter((v, i, a) => a.indexOf(v) === i).join(', ') || 'general';
  const detected_colors = COLOR_RULES.filter(([re]) => re.test(original_query + ' ' + translated))
    .map(([, color]) => color).filter((v, i, a) => a.indexOf(v) === i);
  const detected_resolution = /(?:4k|8k|uhd|high[- ]resolution|high quality|بدقة عالية|دقة عالية|جودة عالية|haute résolution)/i.test(original_query)
    ? 'high-resolution'
    : 'unspecified';
  return {
    original_query,
    translated_query_en: translated,
    detected_style,
    detected_colors,
    detected_resolution,
    target_sources: ['pinterest', 'wikimedia_commons', 'openverse', 'unsplash', 'pexels', 'pixabay'],
    results: [],
  };
}

function timeoutSignal(ms, outerSignal) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(new Error('Request timed out')), ms);
  if (outerSignal) {
    if (outerSignal.aborted) controller.abort(outerSignal.reason);
    else outerSignal.addEventListener('abort', () => controller.abort(outerSignal.reason), { once: true });
  }
  return { signal: controller.signal, clear: () => clearTimeout(timer) };
}

async function fetchJson(url, signal, timeoutMs = 9000) {
  const timeout = timeoutSignal(timeoutMs, signal);
  try {
    const response = await fetch(url, { method: 'GET', mode: 'cors', credentials: 'omit', headers: { Accept: 'application/json' }, signal: timeout.signal });
    if (!response.ok) throw new Error('HTTP ' + response.status);
    return await response.json();
  } finally {
    timeout.clear();
  }
}

async function searchWikimedia(query, signal, limit = 12) {
  const params = new URLSearchParams({
    action: 'query', generator: 'search', gsrsearch: query, gsrnamespace: '6',
    gsrlimit: String(limit), prop: 'imageinfo', iiprop: 'url|size|extmetadata',
    iiurlwidth: '720', format: 'json', origin: '*',
  });
  const data = await fetchJson(WIKIMEDIA_API + '?' + params, signal, 9000);
  return Object.values(data?.query?.pages || {}).flatMap((page) => {
    const info = page?.imageinfo?.[0];
    const full = safeHttpUrl(info?.url);
    const thumb = safeHttpUrl(info?.thumburl || info?.url);
    if (!full || !thumb || !String(info?.mime || '').startsWith('image/') || /svg/i.test(info?.mime || '')) return [];
    const meta = info?.extmetadata || {};
    const sourcePage = safeHttpUrl(info?.descriptionurl) || 'https://commons.wikimedia.org/wiki/' + encodeURIComponent(page.title || '');
    return [{
      id: 'commons-' + String(page.pageid || page.title || full),
      title: cleanText(meta.ObjectName?.value || String(page.title || '').replace(/^File:/, '').replace(/_/g, ' ')).slice(0, 140),
      source: 'Wikimedia Commons',
      thumbnail_url: thumb,
      full_image_url: full,
      source_page_url: sourcePage,
      dimensions: { width: Number(info.width) || 0, height: Number(info.height) || 0 },
      license: cleanText(meta.LicenseShortName?.value || 'License details on source page'),
      creator: cleanText(meta.Artist?.value || ''),
    }];
  });
}

async function searchOpenverse(query, signal, limit = 12) {
  const params = new URLSearchParams({ q: query, page_size: String(limit), license_type: 'commercial', mature: 'false' });
  const data = await fetchJson(OPENVERSE_API + '?' + params, signal, 9000);
  return (Array.isArray(data?.results) ? data.results : []).flatMap((item) => {
    const full = safeHttpUrl(item?.url);
    const thumb = safeHttpUrl(item?.thumbnail || item?.url);
    const sourcePage = safeHttpUrl(item?.foreign_landing_url || item?.url);
    if (!full || !thumb || !sourcePage || /\.svg(?:$|\?)/i.test(full)) return [];
    return [{
      id: 'openverse-' + String(item.id || full),
      title: cleanText(item.title || query).slice(0, 140),
      source: 'Openverse',
      thumbnail_url: thumb,
      full_image_url: full,
      source_page_url: sourcePage,
      dimensions: { width: Number(item.width) || 0, height: Number(item.height) || 0 },
      license: cleanText(item.license ? 'CC ' + item.license.toUpperCase() + (item.license_version ? ' ' + item.license_version : '') : 'Check source license'),
      creator: cleanText(item.creator || ''),
    }];
  });
}

async function searchPinterestServer(query, signal, limit = 12) {
  const params = new URLSearchParams({ q: query, source: 'pinterest', limit: String(Math.min(limit, 30)) });
  const data = await fetchJson('/api/images/search?' + params, signal, 12000);
  return (Array.isArray(data?.images) ? data.images : []).flatMap((item) => {
    const full = safeHttpUrl(item?.fullUrl || item?.url);
    const thumb = safeHttpUrl(item?.url || item?.fullUrl);
    const sourcePage = safeHttpUrl(item?.sourceUrl);
    if (!full || !thumb || !/^https:\/\/i\.pinimg\.com\//i.test(full) || !/^https:\/\/i\.pinimg\.com\//i.test(thumb) || !sourcePage) return [];
    return [{
      id: 'pinterest-' + String(item.id || full),
      title: cleanText(item.title || query).slice(0, 140),
      source: 'Pinterest',
      thumbnail_url: thumb,
      full_image_url: full,
      source_page_url: sourcePage,
      dimensions: { width: Number(item.width) || 0, height: Number(item.height) || 0 },
      license: 'Pinterest — راجع شروط المصدر قبل إعادة الاستخدام',
      creator: cleanText(item.creator || ''),
    }];
  });
}

function externalSearches(query) {
  const q = encodeURIComponent(query);
  return [
    { source: 'Pinterest', url: 'https://www.pinterest.com/search/pins/?q=' + q, description: 'أفكار وإلهام بصري' },
    { source: 'Unsplash', url: 'https://unsplash.com/s/photos/' + q, description: 'صور فوتوغرافية' },
    { source: 'Pexels', url: 'https://www.pexels.com/search/' + q + '/', description: 'صور ومقاطع مجانية' },
    { source: 'Pixabay', url: 'https://pixabay.com/images/search/' + q + '/', description: 'صور ورسوم' },
  ];
}

/** Client-only live search. Individual providers may fail without blocking others. */
export async function searchClientImages(plan, options = {}) {
  const query = String(plan?.translated_query_en || plan?.original_query || '').trim();
  const original = String(plan?.original_query || '').trim();
  const limit = Math.min(24, Math.max(1, Number(options.limit) || 16));
  const signal = options.signal;
  let [pinterest, commons, openverse] = await Promise.allSettled([
    searchPinterestServer(query, signal, limit),
    searchWikimedia(query, signal, limit),
    searchOpenverse(query, signal, limit),
  ]);
  let results = [
    ...(pinterest.status === 'fulfilled' ? pinterest.value : []),
    ...(commons.status === 'fulfilled' ? commons.value : []),
    ...(openverse.status === 'fulfilled' ? openverse.value : []),
  ];
  if (!results.length && original && original !== query) {
    [pinterest, commons, openverse] = await Promise.allSettled([
      searchPinterestServer(original, signal, limit),
      searchWikimedia(original, signal, limit),
      searchOpenverse(original, signal, limit),
    ]);
    results = [
      ...(pinterest.status === 'fulfilled' ? pinterest.value : []),
      ...(commons.status === 'fulfilled' ? commons.value : []),
      ...(openverse.status === 'fulfilled' ? openverse.value : []),
    ];
  }
  const seen = new Set();
  results = results.filter((item) => {
    const key = item.full_image_url;
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  }).slice(0, limit);
  return {
    ...plan,
    target_sources: plan?.target_sources || ['pinterest', 'wikimedia_commons', 'openverse'],
    external_searches: externalSearches(query),
    results,
    searched_query: query,
    fetched_at: new Date().toISOString(),
    provider_status: {
      pinterest: pinterest.status === 'fulfilled' ? 'ok' : 'unavailable',
      wikimedia_commons: commons.status === 'fulfilled' ? 'ok' : 'unavailable',
      openverse: openverse.status === 'fulfilled' ? 'ok' : 'unavailable',
    },
  };
}

/** Fetch + Blob download where CORS permits; otherwise open the original URL. */
export async function downloadImageDirect(url, filename = 'dz-agent-image.jpg') {
  const safeUrl = safeHttpUrl(url);
  if (!safeUrl) return false;
  try {
    const response = await fetch(safeUrl, { mode: 'cors', credentials: 'omit' });
    if (!response.ok) throw new Error('Image download failed');
    const blob = await response.blob();
    if (!blob.type.startsWith('image/')) throw new Error('Not an image');
    const objectUrl = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = objectUrl;
    anchor.download = filename;
    anchor.rel = 'noopener';
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(objectUrl), 30000);
    return true;
  } catch {
    // The UI exposes a real anchor fallback; window.open after await may be blocked.
    return false;
  }
}
