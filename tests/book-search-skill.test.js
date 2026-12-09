import assert from 'node:assert/strict'
import { isBookSearchIntent, selectArchiveBookFiles } from '../lib/skills/book-search-skill.js'
for (const q of ['ابحث عن كتاب الحيوان','تحميل تفسير ابن كثير','قاموس عربي إنجليزي','أريد كتاب عن التاريخ','رواية البؤساء','find a dictionary book']) assert.equal(isBookSearchIntent(q), true, q)
for (const q of ['أريد تطبيق لتحميل الفيديو','مباريات اليوم','ما معنى الكتاب']) assert.equal(isBookSearchIntent(q), false, q)

const archiveFiles = [
  { name: 'private-copy.docx', private: true },
  { name: 'public-copy.docx', private: false },
  { name: 'public-copy.epub', private: false },
]
const wordOnly = selectArchiveBookFiles(archiveFiles)
assert.equal(wordOnly.previewFile?.name, 'public-copy.docx')
assert.equal(wordOnly.downloadFile?.name, 'public-copy.docx')
assert.equal(wordOnly.format, 'DOCX')
const pdfPreferred = selectArchiveBookFiles([{ name: 'book.docx' }, { name: 'book.pdf' }, { name: 'book.epub' }])
assert.equal(pdfPreferred.previewFile?.name, 'book.pdf')
assert.equal(pdfPreferred.downloadFile?.name, 'book.pdf')
assert.equal(pdfPreferred.format, 'PDF')
const archiveOnly = selectArchiveBookFiles([
  { name: 'private-copy.zip', private: true },
  { name: 'public-copy.zip', private: false },
  { name: 'public-copy.rar', private: false },
])
assert.equal(archiveOnly.previewFile, null)
assert.equal(archiveOnly.downloadFile?.name, 'public-copy.zip')
assert.equal(archiveOnly.format, 'ZIP')
const rarOnly = selectArchiveBookFiles([{ name: 'public-copy.rar', private: false }])
assert.equal(rarOnly.previewFile, null)
assert.equal(rarOnly.downloadFile?.name, 'public-copy.rar')
assert.equal(rarOnly.format, 'RAR')

console.log('Book finder intent, DOCX and archive selection tests passed')

import { searchBooks } from '../lib/skills/book-search-skill.js'
assert.equal(typeof searchBooks, 'function')
