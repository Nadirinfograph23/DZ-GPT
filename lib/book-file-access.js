const ALLOWED_BOOK_FILE_HOST = (host) =>
  host === 'archive.org' || host.endsWith('.archive.org') ||
  host === 'gutenberg.org' || host.endsWith('.gutenberg.org') ||
  host === 'openlibrary.org' || host.endsWith('.openlibrary.org')

export function isAllowedBookFileUrl(rawUrl) {
  try {
    const url = new URL(String(rawUrl || ''))
    return url.protocol === 'https:' && !url.username && !url.password &&
      ALLOWED_BOOK_FILE_HOST(url.hostname.toLowerCase()) &&
      /\.(?:pdf|epub|txt|docx|zip|rar)$/i.test(url.pathname)
  } catch { return false }
}

export function getBookFileProxyUrl(rawUrl, download = false) {
  if (!isAllowedBookFileUrl(rawUrl)) return ''
  const params = new URLSearchParams({ url: String(rawUrl) })
  if (download) params.set('download', '1')
  return '/api/tools/books/file?' + params.toString()
}
