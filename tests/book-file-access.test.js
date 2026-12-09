import assert from 'node:assert/strict'
import { getBookFileProxyUrl, isAllowedBookFileUrl } from '../lib/book-file-access.js'
const pdf='https://archive.org/download/sample-book/sample.pdf'
const docx='https://archive.org/download/sample-book/sample.docx'
const zip='https://archive.org/download/sample-book/sample.zip'
const rar='https://archive.org/download/sample-book/sample.rar'
assert.equal(isAllowedBookFileUrl(pdf),true)
assert.equal(isAllowedBookFileUrl(docx),true)
assert.equal(isAllowedBookFileUrl(zip),true)
assert.equal(isAllowedBookFileUrl(rar),true)
assert.equal(getBookFileProxyUrl(docx),'/api/tools/books/file?url='+encodeURIComponent(docx))
assert.equal(getBookFileProxyUrl(docx,true).includes('download=1'),true)
assert.equal(getBookFileProxyUrl(zip),'/api/tools/books/file?url='+encodeURIComponent(zip))
assert.equal(getBookFileProxyUrl(rar,true).includes('download=1'),true)
assert.equal(isAllowedBookFileUrl('https://ia800.us.archive.org/download/sample/sample.pdf'),true)
assert.equal(isAllowedBookFileUrl('https://www.gutenberg.org/cache/epub/1/pg1.txt'),true)
for (const bad of ['https://evil.example/sample.pdf','http://archive.org/download/a.pdf','https://archive.org/a.exe','https://archive.org.evil.example/a.pdf','https://user:pass@archive.org/a.pdf']) assert.equal(isAllowedBookFileUrl(bad),false,bad)
assert.equal(getBookFileProxyUrl(pdf),'/api/tools/books/file?url='+encodeURIComponent(pdf))
assert.equal(getBookFileProxyUrl(pdf,true).includes('download=1'),true)
assert.equal(getBookFileProxyUrl('https://evil.example/a.pdf'),'')
console.log('Book file proxy allowlist tests passed')
