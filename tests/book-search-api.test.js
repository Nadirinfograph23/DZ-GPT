import assert from 'node:assert/strict'
import { serializeBookSearchResponse } from '../lib/book-search-api.js'

const previewUrl = 'https://archive.org/download/example/book.docx'
const downloadUrl = 'https://archive.org/download/example/book.docx'
const response = serializeBookSearchResponse({
  books: [{
    id: 'ia-example',
    title: 'Example Word Book',
    authors: 'Author One، Author Two',
    year: '2024',
    sourceUrl: 'https://archive.org/details/example',
    previewUrl,
    downloadUrl,
    format: 'DOCX',
    source: 'Internet Archive',
    access: 'الملف متاح للعامة',
    description: 'A test book',
  }],
  sources: ['Internet Archive', 'Project Gutenberg', 'Open Library'],
  unavailableSources: ['Project Gutenberg'],
})

assert.equal(response.total, 1)
assert.equal(response.books[0].format, 'DOCX')
assert.equal(response.books[0].previewUrl, previewUrl)
assert.equal(response.books[0].downloadUrl, downloadUrl)
assert.equal(response.books[0].downloadAvailable, true)
assert.equal(response.books[0].url, 'https://archive.org/details/example')
assert.deepEqual(response.books[0].authors, ['Author One، Author Two'])
assert.deepEqual(response.sources, ['Internet Archive', 'Project Gutenberg', 'Open Library'])
assert.deepEqual(response.unavailableSources, ['Project Gutenberg'])

const noFile = serializeBookSearchResponse({ books: [{ id: 'ol-1', title: 'Catalog only', sourceUrl: 'https://openlibrary.org/works/OL1' }] })
assert.equal(noFile.books[0].previewUrl, '')
assert.equal(noFile.books[0].downloadUrl, '')
assert.equal(noFile.books[0].downloadAvailable, false)
console.log('Book search API serialization tests passed')
