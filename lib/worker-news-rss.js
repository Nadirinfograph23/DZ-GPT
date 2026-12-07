import { XMLParser } from 'fast-xml-parser'

const decodeXmlText = (value = '') => String(value)
  .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
  .replace(/&nbsp;/gi, ' ')
  .replace(/&amp;/gi, '&')
  .replace(/&lt;/gi, '<')
  .replace(/&gt;/gi, '>')
  .replace(/&quot;/gi, '"')
  .replace(/&apos;|&#39;/gi, "'")
  .replace(/&#(x[0-9a-f]+|[0-9]+);/gi, (match, token) => {
    const codePoint = token[0].toLowerCase() === 'x'
      ? Number.parseInt(token.slice(1), 16)
      : Number.parseInt(token, 10)
    return Number.isInteger(codePoint) && codePoint > 0 && codePoint <= 0x10ffff
      ? String.fromCodePoint(codePoint)
      : ' '
  })
  .replace(/<[^>]*>/g, ' ')
  .replace(/\s+/g, ' ')
  .trim()

function readXmlTag(block, tag) {
  const match = block.match(new RegExp('<' + tag + '(?:\\s[^>]*)?>([\\s\\S]*?)<\\/' + tag + '\\s*>', 'i'))
  return match ? decodeXmlText(match[1]) : ''
}

function readAtomLink(block) {
  const candidates = [...block.matchAll(/<link\b([^>]*)\/?\s*>/gi)]
  const preferred = candidates.find(([, attrs]) => !/rel\s*=\s*["'](?:self|enclosure)["']/i.test(attrs)) || candidates[0]
  if (preferred) {
    const href = preferred[1].match(/href\s*=\s*["']([^"']+)["']/i)?.[1]
    if (href) return decodeXmlText(href)
  }
  return readXmlTag(block, 'link')
}

function safeArticleUrl(value) {
  try {
    const url = new URL(value)
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.toString() : ''
  } catch {
    return ''
  }
}

/**
 * Parse RSS 2.0 <item> and Atom <entry> records, including CDATA,
 * namespaced dates, Atom link attributes, and encoded HTML entities.
 */
function rssText(value) {
  if (value == null) return ''
  if (typeof value === 'string' || typeof value === 'number') return decodeXmlText(String(value))
  if (Array.isArray(value)) return rssText(value[0])
  if (typeof value === 'object') {
    return rssText(value['#text'] ?? value.__cdata ?? value['#cdata'] ?? value['#textContent'] ?? '')
  }
  return ''
}

function rssLink(value) {
  if (typeof value === 'string') return value
  if (Array.isArray(value)) {
    const preferred = value.find(entry => entry && typeof entry === 'object' && !/^(self|enclosure)$/i.test(String(entry['@_rel'] || '')))
    return rssLink(preferred || value[0])
  }
  if (value && typeof value === 'object') return String(value['@_href'] || value['#text'] || '')
  return ''
}

export function parseWorkerRss(xml, source, limit = 10) {
  if (typeof xml !== 'string' || !xml.trim()) return []
  const maxItems = Math.max(1, Math.min(30, Number(limit) || 10))
  try {
    const parser = new XMLParser({
      ignoreAttributes: false,
      attributeNamePrefix: '@_',
      textNodeName: '#text',
      cdataPropName: '__cdata',
      parseTagValue: false,
      trimValues: true,
      removeNSPrefix: false,
    })
    const document = parser.parse(xml)
    const nodes = document?.rss?.channel?.item ?? document?.feed?.entry ?? []
    const entries = (Array.isArray(nodes) ? nodes : [nodes]).slice(0, maxItems)
    if (entries.length) {
      return entries.flatMap(item => {
        const title = rssText(item?.title).trim()
        if (!title) return []
        const link = safeArticleUrl(rssLink(item?.link) || rssText(item?.link))
        const sourceNode = item?.source
        const sourceUrl = sourceNode && typeof sourceNode === 'object' ? safeArticleUrl(sourceNode['@_url'] || '') : ''
        const description = rssText(item?.description || item?.summary || item?.['content:encoded'] || item?.content)
        const pubDate = rssText(item?.pubDate || item?.['dc:date'] || item?.published || item?.updated)
        return [{
          title,
          link,
          sourceUrl,
          source: String(source || rssText(sourceNode) || 'مصدر إخباري'),
          feedName: String(source || rssText(sourceNode) || 'مصدر إخباري'),
          description,
          pubDate,
        }]
      })
    }
  } catch {
    // A malformed publisher feed must not block the remaining sources.
  }

  // Tolerant fallback for malformed XML feeds that the structured parser rejects.
  const records = []
  const itemRegex = /<(item|entry)\b[^>]*>([\s\S]*?)<\/\1\s*>/gi
  let match
  while ((match = itemRegex.exec(xml)) && records.length < maxItems) {
    const block = match[2]
    const title = readXmlTag(block, 'title')
    if (!title) continue
    const link = safeArticleUrl(readXmlTag(block, 'link') || readAtomLink(block))
    const description = readXmlTag(block, 'description') || readXmlTag(block, 'summary') ||
      readXmlTag(block, 'content:encoded') || readXmlTag(block, 'content')
    const pubDate = readXmlTag(block, 'pubDate') || readXmlTag(block, 'dc:date') ||
      readXmlTag(block, 'published') || readXmlTag(block, 'updated')
    records.push({ title, link, source: String(source || 'مصدر إخباري'), feedName: String(source || 'مصدر إخباري'), description, pubDate })
  }
  return records
}


/**
 * Collapse syndicated copies of the same story across publisher feeds.
 * URL identity is preferred; normalized Arabic headlines catch copies whose
 * publisher/aggregator URLs differ. Near-match checks are deliberately strict.
 */
export function dedupeWorkerNews(items = []) {
  const seenUrls = new Set()
  const seenTitles = []
  const output = []
  const normalizeTitle = value => String(value || '')
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    .replace(/^(?:عاجل|خبر عاجل|آخر الأخبار)\s*[:：–—-]\s*/u, '')
    .replace(/[\p{P}\p{S}]+/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  const normalizeUrl = value => {
    try {
      const url = new URL(value)
      if (!/^https?:$/.test(url.protocol)) return ''
      url.hash = ''
      for (const key of [...url.searchParams.keys()]) {
        if (/^(utm_|fbclid$|gclid$|ocid$|cmpid$)/i.test(key)) url.searchParams.delete(key)
      }
      url.hostname = url.hostname.toLowerCase().replace(/^www\./, '')
      url.pathname = url.pathname.replace(/\/+$/, '') || '/'
      return url.toString()
    } catch { return '' }
  }
  const tokenSimilarity = (a, b) => {
    const left = new Set(a.split(' ').filter(token => token.length > 1))
    const right = new Set(b.split(' ').filter(token => token.length > 1))
    if (left.size < 5 || right.size < 5) return 0
    let common = 0
    for (const token of left) if (right.has(token)) common++
    return common / (left.size + right.size - common)
  }
  for (const item of Array.isArray(items) ? items : []) {
    const title = String(item?.title || '').normalize('NFKC').replace(/\s+/g, ' ').trim()
    if (!title || !/[\u0600-\u06FF]/.test(title)) continue
    const normalizedTitle = normalizeTitle(title)
    if (!normalizedTitle) continue
    const url = normalizeUrl(item.link)
    if (url && seenUrls.has(url)) continue
    if (seenTitles.some(previous => previous === normalizedTitle ||
      tokenSimilarity(previous, normalizedTitle) >= 0.86)) continue
    if (url) seenUrls.add(url)
    seenTitles.push(normalizedTitle)
    output.push({ ...item, title })
  }
  return output
}
