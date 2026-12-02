import { parseWorkerRss, dedupeWorkerNews } from './worker-news-rss.js'
import { buildNewsAnswer } from './news-answer.js'

export const AI_NEWS_FEEDS = [
  { name: 'البوابة التقنية', url: 'https://aitnews.com/feed/' },
  { name: 'تك عربي', url: 'https://techarabi.com/feed/' },
  { name: 'التقني', url: 'https://atqny.ma/feed/' },
  { name: 'البوابة التقنية · Google RSS', url: 'https://news.google.com/rss/search?q=site%3Aaitnews.com+%28%D8%B0%D9%83%D8%A7%D8%A1+%D8%A7%D8%B5%D8%B7%D9%86%D8%A7%D8%B9%D9%8A+OR+ChatGPT+OR+Gemini+OR+Claude+OR+OpenAI%29&hl=ar&gl=SA&ceid=SA%3Aar' },
  { name: 'أخبار الذكاء الاصطناعي بالعربية · Google RSS', url: 'https://news.google.com/rss/search?q=%28%D8%B0%D9%83%D8%A7%D8%A1+%D8%A7%D8%B5%D8%B7%D9%86%D8%A7%D8%B9%D9%8A+OR+%D8%A7%D9%84%D8%B0%D9%83%D8%A7%D8%A1+%D8%A7%D9%84%D8%B5%D9%86%D8%A7%D8%B9%D9%8A+OR+ChatGPT+OR+Gemini+OR+Claude+OR+OpenAI+OR+Anthropic+OR+%D9%86%D9%85%D8%A7%D8%B0%D8%AC+%D8%A7%D9%84%D8%B0%D9%83%D8%A7%D8%A1%29&hl=ar&gl=SA&ceid=SA%3Aar' },
]

const AI_TOPIC = /الذكاء\s*الاصطناعي|ذكاء\s*الاصطناعي|الذكاء\s*الصناعي|ذكاء\s*الصناعي|ذكاء\s*اصطناعي|chatgpt|openai|gemini|\bclaude\b|anthropic|\bllm\b|نموذج\s*(?:لغوي|ذكاء)|وكلاء\s*(?:الذكاء|ذكي)|\bai\b|\bnvidia\b|deepmind|copilot/i
const NEWS_REQUEST = /أخبار|خبر|مستجدات|تطورات|آخر|اخر|أبرز|ابرز|هذا\s*الأسبوع|هذا\s*الاسبوع|الأسبوع\s*الحالي|اليوم|news|latest|developments|this\s*week/i

export function isAiNewsIntent(value = '') {
  const text = String(value || '').normalize('NFKC')
  return AI_TOPIC.test(text) && NEWS_REQUEST.test(text)
}

function withinLastSevenDays(item, now = Date.now()) {
  const stamp = Date.parse(item?.pubDate || item?.published || item?.date || '')
  if (!Number.isFinite(stamp)) return false
  const age = now - stamp
  return age >= -60 * 60 * 1000 && age <= 7 * 24 * 60 * 60 * 1000
}

export function filterAiNewsItems(items = [], now = Date.now()) {
  const relevant = (Array.isArray(items) ? items : []).filter(item => {
    const text = [item?.title, item?.description].filter(Boolean).join(' ')
    return AI_TOPIC.test(text) && withinLastSevenDays(item, now)
  })
  return dedupeWorkerNews(relevant)
    .sort((a, b) => (Date.parse(b.pubDate || '') || 0) - (Date.parse(a.pubDate || '') || 0))
    .slice(0, 30)
}

let cache = { items: [], ts: 0 }
let refreshPromise = null
const CACHE_TTL = 5 * 60 * 1000

export async function fetchAiNewsItems(fetchImpl = fetch, now = Date.now()) {
  if (cache.items.length && now - cache.ts < CACHE_TTL) return cache.items
  if (refreshPromise) return refreshPromise
  refreshPromise = (async () => {
    const settled = await Promise.allSettled(AI_NEWS_FEEDS.map(async feed => {
      const response = await fetchImpl(feed.url, {
        headers: {
          Accept: 'application/rss+xml, application/atom+xml, application/xml, text/xml;q=0.9, */*;q=0.8',
          'User-Agent': 'DZ-Agent-AI-News/1.0 (+https://dzagent.app)',
        },
        signal: AbortSignal.timeout(7500),
      })
      if (!response.ok) throw new Error('HTTP ' + response.status)
      const xml = await response.text()
      if (!xml || xml.length < 40 || /<html[\s>]/i.test(xml.slice(0, 500)) || !/<(?:item|entry)\b/i.test(xml)) {
        throw new Error('Invalid RSS/XML response')
      }
      return parseWorkerRss(xml, feed.name, 20)
    }))
    const collected = settled.flatMap(result => result.status === 'fulfilled' ? result.value : [])
    const filtered = filterAiNewsItems(collected, now)
    if (filtered.length) {
      cache = { items: filtered, ts: now }
      return filtered
    }
    if (cache.items.length && now - cache.ts < 24 * 60 * 60 * 1000) return cache.items
    return []
  })().finally(() => { refreshPromise = null })
  return refreshPromise
}

export function buildAiNewsAnswer(items = [], limit = 10) {
  const answer = buildNewsAnswer(items, limit, {
    heading: '## 🤖 أبرز أخبار الذكاء الاصطناعي',
    note: 'آخر سبعة أيام · مصادر تقنية عربية',
    emptyMessage: 'لا تتوفر حالياً أخبار ذكاء اصطناعي حديثة في المصادر العربية المتصلة.',
  })
  return { ...answer, newsCategory: 'artificial-intelligence', newsWindowDays: 7 }
}
