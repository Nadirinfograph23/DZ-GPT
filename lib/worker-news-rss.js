const decodeXmlText = (value = '') => String(value)
  .replace(/<!\\[CDATA\\[([\\s\\S]*?)\\]\\]>/g, '$1')
  .replace(/<[^>]*>/g, ' ')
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
  .replace(/\\s+/g, ' ')
  .trim()

function readXmlTag(block, tag) {
  const escaped = tag.replace(/[.*+?^${}()|[\\]\\\\]/g, '\\$&')
  const match = block.match(new RegExp('<' + escaped + '(?:\\\\s[^>]*)?>([\\\\s\\\\S]*?)<\\\\/' + escaped + '\\\\s*>', 'i'))
  return match ? decodeXmlText(match[1]) : ''
}

function readAtomLink(block) {
  const candidates = [...block.matchAll(/<link\\b([^>]*)\\/?\\s*>/gi)]
  const preferred = candidates.find(([, attrs]) => !/rel\\s*=\\s*["'](?:self|enclosure)["']/i.test(attrs)) || candidates[0]
  if (preferred) {
    const href = preferred[1].match(/href\\s*=\\s*["']([^"']+)["']/i)?.[1]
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
 * Parse both RSS 2.0 <item> and Atom <entry> records.
 * Handles CDATA, namespaced dates, Atom link attributes, and HTML entities.
 */
export function parseWorkerRss(xml, source, limit = 10) {
  if (typeof xml !== 'string' || !xml.trim()) return []
  const maxItems = Math.max(1, Math.min(30, Number(limit) || 10))
  const records = []
  const itemRegex = /<(item|entry)\\b[^>]*>([\\s\\S]*?)<\\/\\1\\s*>/gi
  let match

  while ((match = itemRegex.exec(xml)) && records.length < maxItems) {
    const block = match[2]
    const title = readXmlTag(block, 'title')
    if (!title) continue
    const link = safeArticleUrl(readXmlTag(block, 'link') || readAtomLink(block))
    const description = readXmlTag(block, 'description')
      || readXmlTag(block, 'summary')
      || readXmlTag(block, 'content:encoded')
      || readXmlTag(block, 'content')
    const pubDate = readXmlTag(block, 'pubDate')
      || readXmlTag(block, 'dc:date')
      || readXmlTag(block, 'published')
      || readXmlTag(block, 'updated')
    records.push({
      title,
      link,
      source: String(source || 'مصدر إخباري'),
      feedName: String(source || 'مصدر إخباري'),
      description,
      pubDate,
    })
  }

  return records
}
