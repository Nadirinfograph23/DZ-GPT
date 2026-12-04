import assert from 'node:assert/strict'
import { isBookSearchIntent } from '../lib/skills/book-search-skill.js'
for (const q of ['ابحث عن كتاب الحيوان','تحميل تفسير ابن كثير','قاموس عربي إنجليزي','أريد كتاب عن التاريخ','find a dictionary book']) assert.equal(isBookSearchIntent(q), true, q)
for (const q of ['أريد تطبيق لتحميل الفيديو','مباريات اليوم','ما معنى الكتاب']) assert.equal(isBookSearchIntent(q), false, q)
console.log('Book finder intent tests passed')

import { searchBooks } from '../lib/skills/book-search-skill.js'
assert.equal(typeof searchBooks, 'function')
