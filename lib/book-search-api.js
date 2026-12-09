// Keep the HTTP book-result contract identical for the Cloudflare Worker and Express fallback.
export function serializeBookSearchResult(book) {
  return {
    key: book.id,
    title: book.title || 'بدون عنوان',
    authors: book.authors ? [book.authors] : [],
    year: Number(book.year) || null,
    cover: null,
    pages: null,
    subjects: [],
    url: book.sourceUrl || null,
    previewUrl: book.previewUrl || '',
    downloadUrl: book.downloadUrl || '',
    downloadAvailable: !!book.downloadUrl,
    format: book.format || '',
    source: book.source || '',
    access: book.access || '',
    description: book.description || '',
  }
}

export function serializeBookSearchResponse(result) {
  const books = (Array.isArray(result?.books) ? result.books : []).map(serializeBookSearchResult)
  return {
    books,
    total: books.length,
    sources: Array.isArray(result?.sources) ? result.sources : [],
    unavailableSources: Array.isArray(result?.unavailableSources) ? result.unavailableSources : [],
  }
}
