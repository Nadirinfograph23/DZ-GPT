const TIMEOUT = 6500
const MAX_RESULTS = 8

function clean(value = '') {
  return String(value).replace(/<[^>]*>/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/\s+/g, ' ').trim()
}
function normalize(value = '') {
  return clean(value).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[\u064B-\u0652\u0670\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/[^\p{L}\p{N}]+/gu, ' ').trim()
}
async function json(url) {
  const response = await fetch(url, { headers: { accept: 'application/json', 'user-agent': 'DZ-Agent-BookFinder/1.0 (+https://dzagent.app)' }, signal: AbortSignal.timeout(TIMEOUT) })
  if (!response.ok) throw new Error('HTTP ' + response.status)
  return response.json()
}
function isBookSearchIntent(query = '') {
  const q = normalize(query)
  if (!q || q.length < 3) return false
  const explicit = /\b(?:book|books|ebook|ebooks|dictionary|lexicon|pdf|epub)\b|كتاب|كتب|مكتبه|قاموس|معجم|تفسير|روايه|رواية|موسوعه|موسوعة/i.test(q)
  const request = /ابحث|ابحثلي|دور|جيب|تحميل|حمل|نزل|download|find|search|اريد|أريد|اعطني|عطيني/i.test(query) || /^(?:كتاب|كتب|روايه|رواية|قاموس|معجم|تفسير)\s+/i.test(query.trim())
  return explicit && request
}
function shortDescription(value = '') {
  const text = clean(Array.isArray(value) ? value.join(' ') : value)
  if (!text) return ''
  const sentence = text.split(/(?<=[.!؟。])\s+/)[0] || text
  return sentence.length > 260 ? sentence.slice(0, 257).trimEnd() + '…' : sentence
}
export function selectArchiveBookFiles(files = []) {
  const publicFiles = Array.isArray(files) ? files.filter(file => file && !file.private && typeof file.name === 'string') : []
  const pdfFile = publicFiles.find(file => /\.pdf$/i.test(file.name))
  const docxFile = publicFiles.find(file => /\.docx$/i.test(file.name))
  const epubFile = publicFiles.find(file => /\.epub$/i.test(file.name))
  const zipFile = publicFiles.find(file => /\.zip$/i.test(file.name))
  const rarFile = publicFiles.find(file => /\.rar$/i.test(file.name))
  // Archives are download-only; keep the existing PDF/DOCX preview selection unchanged.
  const previewFile = pdfFile || docxFile || null
  const downloadFile = pdfFile || docxFile || epubFile || zipFile || rarFile || null
  const format = pdfFile ? 'PDF' : docxFile ? 'DOCX' : epubFile ? 'EPUB' : zipFile ? 'ZIP' : rarFile ? 'RAR' : ''
  return { previewFile, downloadFile, format }
}
function normalizeResult(item) {
  return { id: item.id, title: clean(item.title), authors: item.authors || 'مؤلف غير محدد', year: item.year || '', language: item.language || '', format: item.format || '', source: item.source, sourceUrl: item.sourceUrl, description: shortDescription(item.description), downloadUrl: item.downloadUrl || '', previewUrl: item.previewUrl || '', downloadAvailable: !!item.downloadUrl, access: item.access || (item.downloadUrl ? 'تنزيل مجاني' : 'قراءة/معاينة من المصدر') }
}
async function searchGutendex(query) {
  const url = new URL('https://gutendex.com/books/')
  url.searchParams.set('search', query)
  const data = await json(url.toString())
  return (data.results || []).slice(0, MAX_RESULTS).map(book => {
    const formats = book.formats || {}
    const downloadUrl = formats['application/epub+zip'] || formats['text/plain; charset=utf-8'] || formats['text/plain']
    return normalizeResult({ id: 'gutenberg-' + book.id, title: book.title, authors: (book.authors || []).map(a => a.name).join('، '), year: '', language: (book.languages || []).join(', '), format: downloadUrl?.includes('.epub') ? 'EPUB' : 'TXT', source: 'Project Gutenberg', sourceUrl: 'https://www.gutenberg.org/ebooks/' + book.id, downloadUrl, access: 'ملكية عامة / تنزيل مجاني' })
  })
}
async function searchArchive(query) {
  const url = new URL('https://archive.org/advancedsearch.php')
  url.searchParams.set('q', 'mediatype:texts AND (' + query.split(/\s+/).filter(Boolean).slice(0, 8).map(word => '(title:(' + word.replace(/[():"]/g, '') + ') OR creator:(' + word.replace(/[():"]/g, '') + '))').join(' AND ') + ')')
  url.searchParams.set('fl[]', 'identifier,title,creator,year,language,licenseurl,description')
  url.searchParams.set('rows', String(MAX_RESULTS))
  url.searchParams.set('page', '1')
  url.searchParams.set('output', 'json')
  const data = await json(url.toString())
  const docs = data?.response?.docs || []
  return Promise.all(docs.slice(0, MAX_RESULTS).map(async doc => {
    const id = String(doc.identifier || '')
    if (!id) return null
    let downloadUrl = ''
    let previewUrl = ''
    let format = ''
    let description = doc.description || ''
    try {
      const meta = await json('https://archive.org/metadata/' + encodeURIComponent(id))
      const files = Array.isArray(meta.files) ? meta.files : []
      description = description || meta.metadata?.description || ''
      // A non-private file listed in the item's metadata is publicly exposed by the source.
      // Availability is not a claim of public-domain status or unrestricted redistribution rights.
      const { previewFile, downloadFile, format: selectedFormat } = selectArchiveBookFiles(files)
      if (previewFile) previewUrl = 'https://archive.org/download/' + encodeURIComponent(id) + '/' + encodeURIComponent(previewFile.name)
      if (downloadFile) {
        format = selectedFormat
        downloadUrl = 'https://archive.org/download/' + encodeURIComponent(id) + '/' + encodeURIComponent(downloadFile.name)
      }
    } catch {}
    return normalizeResult({ id: 'ia-' + id, title: doc.title, description, authors: Array.isArray(doc.creator) ? doc.creator.join('، ') : doc.creator || '', year: doc.year || '', language: doc.language || '', format, source: 'Internet Archive', sourceUrl: 'https://archive.org/details/' + encodeURIComponent(id), previewUrl, downloadUrl, access: downloadUrl ? 'الملف متاح للعامة على المصدر؛ تُطبّق شروط حقوق النشر الخاصة به' : 'افتح صفحة المصدر لمعرفة خيارات القراءة المتاحة' })
  }))
}
async function searchOpenLibrary(query) {
  const url = new URL('https://openlibrary.org/search.json')
  url.searchParams.set('q', query)
  url.searchParams.set('limit', String(MAX_RESULTS))
  url.searchParams.set('fields', 'key,title,author_name,first_publish_year,language,ia,ebook_access,first_sentence,description')
  const data = await json(url.toString())
  return (data.docs || []).slice(0, MAX_RESULTS).map(doc => normalizeResult({ id: 'ol-' + doc.key, title: doc.title, description: doc.first_sentence || doc.description || '', authors: (doc.author_name || []).slice(0, 3).join('، '), year: doc.first_publish_year || '', language: (doc.language || []).join(', '), source: 'Open Library', sourceUrl: 'https://openlibrary.org' + doc.key, downloadUrl: '', access: doc.ebook_access === 'borrowable' ? 'استعارة رقمية — لا يوجد تنزيل حر' : 'فهرس / معاينة — تحقق من المصدر' }))
}
export { isBookSearchIntent }
export async function searchBooks(query, limit = MAX_RESULTS) {
  const cleanQuery = clean(query).slice(0, 180)
  if (!cleanQuery) return { books: [], sources: [] }
  const settled = await Promise.allSettled([searchArchive(cleanQuery), searchGutendex(cleanQuery), searchOpenLibrary(cleanQuery)])
  const sources = ['Internet Archive', 'Project Gutenberg', 'Open Library']
  const all = settled.flatMap(result => result.status === 'fulfilled' ? result.value : []).filter(Boolean)
  const seen = new Set()
  const books = all.filter(book => {
    const key = normalize(book.title + ' ' + book.authors)
    if (!book.title || seen.has(key)) return false
    seen.add(key); return true
  }).slice(0, Math.max(1, Math.min(12, Number(limit) || MAX_RESULTS)))
  return { books, sources, unavailableSources: settled.flatMap((result, index) => result.status === 'rejected' ? [sources[index]] : []) }
}
