import { load } from 'cheerio'

const NEWS_HOSTS = [
  'aps.dz',
  'echoroukonline.com',
  'ennaharonline.com',
  'elkhabar.com',
  'elbilad.net',
  'radioalgerie.dz',
  'entv.dz',
  'al24news.dz',
  'algerie360.com',
  'tsa-algerie.com',
  'elwatan.com',
  'lesoirdalgerie.com',
  'elmoudjahid.dz',
  'al-fadjr.com',
  'elmassa.dz',
  'elhayat-dz.com',
  'elhayat.dz',
  'ech-chaab.com',
  'eldjoumhouria.dz',
  'elwataniatv.dz',
  'elfadjr.dz.tv',
]

export function isAllowedNewsArticleUrl(value) {
  try {
    const url = new URL(String(value || ''))
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return false
    const host = url.hostname.toLowerCase().replace(/^www\./, '')
    return host === 'news.google.com' || NEWS_HOSTS.some(domain => host === domain || host.endsWith('.' + domain))
  } catch {
    return false
  }
}

function safeHttpUrl(value, baseUrl) {
  try {
    const url = new URL(String(value || ''), baseUrl)
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : ''
  } catch {
    return ''
  }
}

/**
 * Extract a readable article view from public publisher HTML.
 * Keep markup out of the API response; the client renders plain text only.
 */
export function extractWorkerNewsArticle(html, articleUrl, fallback = {}) {
  const $ = load(String(html || ''))
  $('script, style, noscript, nav, header, footer, aside, form, iframe, video, audio, button, .share, .social, .advert, .advertisement, .related, .comments, .breadcrumb, .menu, .sidebar').remove()

  const meta = selector => String($(selector).attr('content') || '').trim()
  const title = meta('meta[property="og:title"]') || meta('meta[name="twitter:title"]') || $('h1').first().text().trim() || String(fallback.title || '')
  const description = meta('meta[name="description"]') || meta('meta[property="og:description"]') || String(fallback.description || '')
  const publishedAt = meta('meta[property="article:published_time"]') || meta('meta[name="date"]') || ''
  const author = meta('meta[name="author"]') || meta('meta[property="article:author"]') || ''

  const selectors = [
    '[itemprop="articleBody"]',
    'article .article-content',
    'article .article-body',
    '.article-content',
    '.article-body',
    '.entry-content',
    '.post-content',
    '.news-content',
    '.detail-content',
    'article',
    'main',
  ]

  let content = ''
  for (const selector of selectors) {
    const node = $(selector).first()
    if (!node.length) continue
    const copy = node.clone()
    copy.find('script, style, noscript, nav, header, footer, aside, form, iframe, video, audio, button, .share, .social, .advert, .advertisement, .related, .comments, .breadcrumb, .menu, .sidebar').remove()
    const paragraphs = copy.find('p').toArray()
      .map(element => $(element).text().replace(/\s+/g, ' ').trim())
      .filter(text => text.length > 35)
    const candidate = paragraphs.length
      ? [...new Set(paragraphs)].join('\n\n')
      : copy.text().replace(/\s+/g, ' ').trim()
    if (candidate.length > content.length) content = candidate
    if (content.length >= 450) break
  }

  content = content.replace(/\n{3,}/g, '\n\n').trim().slice(0, 18000)
  const canonical = safeHttpUrl($('link[rel="canonical"]').attr('href') || meta('meta[property="og:url"]') || articleUrl, articleUrl)
  const image = safeHttpUrl(meta('meta[property="og:image"]') || $('article img').first().attr('src') || '', articleUrl)

  return {
    title: title.replace(/\s+/g, ' ').trim().slice(0, 300),
    description: description.replace(/\s+/g, ' ').trim().slice(0, 700),
    content,
    publishedAt,
    author: author.slice(0, 160),
    image,
    canonicalUrl: canonical,
    url: articleUrl,
  }
}
