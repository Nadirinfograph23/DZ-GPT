/**
 * Isolated live-search adapter for DZ Agent.
 * This module is called only after deterministic answers and specialist tools.
 * Search terms and results are never persisted; the optional cache is process-local,
 * short-lived, and disabled for private sessions.
 */
const API_URL = 'https://api.langsearch.com/v1/web-search';
const TIMEOUT_MS = 6500;
const CACHE_TTL_MS = 45_000;
const MAX_CACHE = 64;
const cache = new Map();

const TRUSTED_DOMAINS = [
  'aps.dz','reuters.com','afp.com','apnews.com','bbc.com','bbc.co.uk',
  'aljazeera.net','france24.com','dw.com','alarabiya.net','skynewsarabia.com',
  'radioalgerie.dz','aps.dz','who.int','un.org','europa.eu','gov.uk',
  'whitehouse.gov','elysee.fr','el-mouradia.dz','premier-ministre.gov.dz',
  'fifa.com','uefa.com','cafonline.com','olympics.com','nasa.gov',
  'bankofalgeria.dz','ecb.europa.eu','xe.com','oanda.com','investing.com','coindesk.com','coinmarketcap.com',
  'github.com','vercel.com','developers.cloudflare.com','openai.com','developer.mozilla.org',
];
const OFFICIAL_SUFFIXES = ['.gov','.gov.dz','.gouv.fr','.gov.uk','.europa.eu'];
const BLOCKED_HOSTS = [
  'facebook.com','instagram.com','tiktok.com','x.com','twitter.com','threads.net',
  'reddit.com','pinterest.com','quora.com','telegram.me','t.me',
];

function clean(value='') {
  return String(value).replace(/<[^>]*>/g,' ').replace(/&amp;/g,'&')
    .replace(/&quot;/g,'"').replace(/&#39;|&apos;/g,"'")
    .replace(/\s+/g,' ').trim();
}
function hostOf(value='') {
  try { return new URL(value).hostname.toLowerCase().replace(/^www\./,''); } catch { return ''; }
}
function isBlocked(url) {
  const host = hostOf(url);
  return !host || BLOCKED_HOSTS.some(domain => host === domain || host.endsWith('.'+domain));
}
function isTrusted(url) {
  const host = hostOf(url);
  return TRUSTED_DOMAINS.some(domain => host === domain || host.endsWith('.'+domain))
    || OFFICIAL_SUFFIXES.some(suffix => host.endsWith(suffix));
}
function normalize(value='') {
  return clean(value).toLowerCase().normalize('NFKC')
    .replace(/[\u064B-\u065F\u0670\u0640]/g,'')
    .replace(/[إأآ]/g,'ا').replace(/ى/g,'ي')
    .replace(/[؟?!.,،:;()[\]{}"']/g,' ').replace(/\s+/g,' ').trim();
}
const URGENT = /(?:عاجل|خبر عاجل|breaking|urgent|الآن|الان|درك|حالاً|فورا|immediately)/i;
const DAILY = /(?:اليوم|هذا اليوم|الآن|الان|درك|today|now|سعر|اسعار|أسعار|نتائج اليوم|مباراة اليوم)/i;
const WEEKLY = /(?:آخر تطورات|اخر تطورات|مستجدات|هذا الاسبوع|هذا الأسبوع|خلال الاسبوع|خلال الأسبوع|recent|latest developments|this week|what.?s new|ما الجديد|وش الجديد|واش الجديد)/i;
const CURRENT = /(?:اليوم|حاليا|حالياً|الحالي|الحالية|الان|الآن|درك|today|current|currently|now|يشغل|يتولى|يتقلد|منصب الرئيس|price|سعر|اسعار|أسعار|نتائج|النتيجة|انتخابات|انتخاب|قرار رسمي|تحديث|أحدث|الاحدث|الأحدث|آخر|اخر|latest|newest)/i;
const NEWS = /(?:آخر الأخبار|اخر الاخبار|(?:^|\s)(?:أخبار|اخبار)(?:\s|$)|ماذا حدث|ما الذي يحدث|ما الذي حدث|وش صرا|واش صرا|news about|latest news|breaking)/i;
const CURRENT_ROLE_QUESTION = /(?:من|شكون)\s+(?:(?:هو|هي)\s+)?(?:الرئيس|رئيس الجمهورية|رئيس الدولة|رئيس الوزراء|رئيس الحكومة|الوزير الأول|الوزير|ملك|ملكة|حاكم|عمدة|محافظ|رئيس البرلمان)|\bwho is (?:the )?(?:president|prime minister|minister|king|queen|mayor|governor|ceo)\b/i;
const PAST_ROLE = /(?:السابق|السابقة|سابق|سابقة|former|previous|was president|كان رئيس)/i;
const PURE_CODE = /(?:اكتب|اكتبلي|برمج|صحح|أصلح|اصلح|اشرح الكود|حلل الكود|write code|code example|debug|fix code|function\s|const\s|let\s|class\s|=>|```)/i;
const TOOL_INTENT = /(?:ابحث عن طبيب|طبيب في|دكتور في|تحميل فيديو|تحميل الصوت|نزّل الفيديو|تنزيل الفيديو|ابحث عن صورة|صور لـ|ارسم لي|انشئ صورة|مواقيت الصلاة|الطقس|خريطة|موقع مسجد|youtube\.com\/|youtu\.be\/)/i;
const STATIC_LEAD = /^(?:ما هو|ما هي|ما معنى|ما المقصود|اشرح|عرّف|عرف|define|what is|who was|من كان|من هو|من هي)\s+/i;

export function detectLiveSearchIntent(query='') {
  const raw = String(query||'').trim();
  if (raw.length < 4) return { search:false, reason:'too_short' };
  if (TOOL_INTENT.test(raw) || PURE_CODE.test(raw)) return { search:false, reason:'specialist_or_code_tool' };
  if (CURRENT_ROLE_QUESTION.test(raw) && !PAST_ROLE.test(raw)) return { search:true, reason:'current_officeholder' };
  const n = normalize(raw);
  if (STATIC_LEAD.test(n) && !CURRENT.test(n) && !/(?:ابحث|تحقق|آخر|اخر|اليوم|حاليا|حالياً|الآن|درك|latest|today|current)/i.test(n)) {
    return { search:false, reason:'static_knowledge' };
  }
  const isUrgent = URGENT.test(raw);
  const isCurrent = CURRENT.test(raw);
  const isWeekly = WEEKLY.test(raw);
  const explicit = /(?:ابحث|دورلي|فتش|قلبلي|تحقق|تأكد|تاكد|search|look up|verify|fact.?check)/i.test(raw);
  const isNews = NEWS.test(raw) || /(?:election|انتخابات)/i.test(raw);
  const isPriceSportPolicy = /(?:سعر|اسعار|أسعار|نتيجة|نتائج|مباراة|مباريات|انتخابات|قرار رسمي|التحديث|اصدار|إصدار|version|release)/i.test(raw);
  const search = isUrgent || isCurrent || isWeekly || explicit || isNews || isPriceSportPolicy;
  return { search, reason: isUrgent ? 'urgent_news' : isNews ? 'live_news' : isWeekly ? 'weekly_update' : isPriceSportPolicy ? 'current_fact' : explicit ? 'explicit_search' : 'general_knowledge' };
}

export function buildLiveSearchQueries(query='', now=new Date()) {
  const raw = clean(query);
  const dateParts = new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Algiers',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now);
  const date = dateParts.filter(part => ['year','month','day'].includes(part.type)).map(part => part.value).join('-');
  const arabic = /[\u0600-\u06FF]/.test(raw);
  const international = /(?:عالمي|دولي|العالم|الولايات المتحدة|أمريكا|بريطانيا|فرنسا|الصين|روسيا|غزة|فلسطين|ukraine|world|global|international|usa|united states|europe)/i.test(raw);
  const freshness = (URGENT.test(raw) || DAILY.test(raw)) ? 'oneDay' : (WEEKLY.test(raw) || CURRENT.test(raw) || NEWS.test(raw) ? 'oneWeek' : 'noLimit');
  const normalizedArabic = raw
    .replace(/وش صرا|واش صرا|شنو صرا/gi,'ماذا حدث')
    .replace(/درك|ضرك|دروك/gi,'الآن')
    .replace(/واش راه صاري|وش راه صاري/gi,'ما الذي يحدث')
    .replace(/قلبلي|دورلي|فتشلي/gi,'ابحث عن')
    .replace(/حاليا|حالياً/gi,'حالياً')
    .replace(/\s+/g,' ').trim();
  const queries = [];
  if (arabic) queries.push(normalizedArabic + (freshness === 'oneDay' ? ' اليوم ' : freshness === 'oneWeek' ? ' آخر المستجدات هذا الأسبوع ' : ' ') + date);
  else queries.push(raw + (freshness === 'oneDay' ? ' today ' : freshness === 'oneWeek' ? ' this week ' : ' ') + date);
  if (arabic && international) queries.push(raw + ' latest news today ' + date);
  return { queries:[...new Set(queries)], freshness, date, locale:arabic?'ar':'en' };
}

function publicationTime(item) {
  const value = item?.datePublished || item?.published || item?.publishedDate || '';
  const parsed = Date.parse(value);
  return Number.isFinite(parsed) ? parsed : null;
}
export function rankTrustedSearchResults(items=[], { freshness='noLimit', now=Date.now(), limit=8 }={}) {
  const minAge = freshness === 'oneDay' ? 24*60*60*1000 : freshness === 'oneWeek' ? 7*24*60*60*1000 : Infinity;
  const seen = new Set();
  return (Array.isArray(items)?items:[]).map(item => {
    const url = String(item?.url||'').trim();
    if (!/^https?:\/\//i.test(url) || isBlocked(url)) return null;
    let parsed; try { parsed = new URL(url); if (!['http:','https:'].includes(parsed.protocol)) return null; } catch { return null; }
    const title = clean(item?.name || item?.title || '');
    if (!title) return null;
    const publishedAt = publicationTime(item);
    if (publishedAt && (publishedAt > now + 60*60*1000 || now-publishedAt > minAge)) return null;
    const key = parsed.origin + parsed.pathname.replace(/\/$/,'');
    const titleKey = normalize(title);
    if (seen.has(key) || seen.has(titleKey)) return null;
    seen.add(key); seen.add(titleKey);
    const trusted = isTrusted(url);
    const snippet = clean(item?.text || item?.snippet || (Array.isArray(item?.highlights)?item.highlights.join(' '):'')).slice(0,5000);
    const host = parsed.hostname.replace(/^www\./,'');
    const source = clean(item?.source || host);
    const official = OFFICIAL_SUFFIXES.some(s=>host.endsWith(s)) || ['aps.dz','radioalgerie.dz','fifa.com','uefa.com','cafonline.com','olympics.com','nasa.gov'].some(domain=>host===domain||host.endsWith('.'+domain));
    const rank = official ? 120 : trusted ? 100 : 10;
    return { title, url:parsed.toString(), snippet, source, published: item?.datePublished || item?.published || '', domain:host, official, trusted, rank };
  }).filter(Boolean).sort((a,b)=>b.rank-a.rank).slice(0,Math.max(1,Math.min(limit,20)));
}

export async function searchLangSearch(query, env={}, opts={}) {
  const apiKey = String(env.LANGSEARCH_API_KEY || env.LANGSEARCH_API_KEY_PRIMARY || '').trim();
  if (!apiKey) return { results:[], provider:'langsearch', unavailable:'missing_api_key' };
  const now = opts.now instanceof Date ? opts.now : new Date();
  const plan = buildLiveSearchQueries(query, now);
  const privateChat = opts.privateChat === true;
  const cacheKey = plan.freshness+'|'+plan.queries.join('|');
  if (!privateChat) {
    const cached = cache.get(cacheKey);
    if (cached && Date.now()-cached.at < CACHE_TTL_MS) return { ...cached.value, cached:true };
    if (cached) cache.delete(cacheKey);
  }
  const calls = plan.queries.map(async (searchQuery) => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), Number(opts.timeoutMs)||TIMEOUT_MS);
    try {
      const response = await fetch(API_URL, {
        method:'POST',
        headers:{ Authorization:'Bearer '+apiKey, 'Content-Type':'application/json', Accept:'application/json' },
        body:JSON.stringify({
          query:searchQuery,
          count:Math.max(5,Math.min(Number(opts.count)||8,12)),
          freshness:plan.freshness,
          excludeDomains:BLOCKED_HOSTS,
          contents:{ text:{ maxCharacters:3500 }, highlights:true },
        }),
        signal:controller.signal,
      });
      if (!response.ok) throw new Error('LangSearch HTTP '+response.status);
      const payload = await response.json();
      if (payload?.code != null && String(payload.code) !== '200') throw new Error('LangSearch '+String(payload.message||payload.code));
      return Array.isArray(payload?.data?.webPages?.value) ? payload.data.webPages.value : [];
    } finally { clearTimeout(timer); }
  });
  const settled = await Promise.allSettled(calls);
  const raw = settled.flatMap(item => item.status==='fulfilled' ? item.value : []);
  const results = rankTrustedSearchResults(raw,{ freshness:plan.freshness, now:now.getTime(), limit:opts.maxResults||8 });
  const value = { results, provider:'langsearch', freshness:plan.freshness, queryDate:plan.date, unavailable:results.length?'':settled.every(x=>x.status==='rejected')?'provider_error':'no_results' };
  if (!privateChat && results.length) {
    cache.set(cacheKey,{at:Date.now(),value});
    while(cache.size>MAX_CACHE) cache.delete(cache.keys().next().value);
  }
  return value;
}

/** LangSearch-first with injected existing Worker fallback providers. */
export async function searchLiveWeb(query, env={}, opts={}, fallbackSearch) {
  const primary = await searchLangSearch(query,env,opts).catch(error => ({results:[],provider:'langsearch',unavailable:error?.message||'provider_error'}));
  if (primary.results.some(item => item.trusted) && opts.alwaysFallback !== true) return primary;
  if (typeof fallbackSearch !== 'function') return primary;
  const fallback = await fallbackSearch(query).catch(error => ({results:[],provider:'fallback',unavailable:error?.message||'fallback_error'}));
  const fallbackResults=fallback.results||fallback||[];
  const results = rankTrustedSearchResults([...(primary.results||[]),...fallbackResults],{ freshness:primary.freshness||'noLimit', now:opts.now instanceof Date ? opts.now.getTime() : Number.isFinite(opts.now) ? opts.now : Date.now(), limit:opts.maxResults||8 });
  const provider=primary.results.length?(fallbackResults.length?'langsearch+fallback':'langsearch'):results.length?'fallback':'unavailable';
  return { results, provider, freshness:primary.freshness||'noLimit', unavailable:results.length?'':primary.unavailable||fallback.unavailable||'no_results' };
}
