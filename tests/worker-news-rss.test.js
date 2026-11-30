import assert from 'node:assert/strict'
import { parseWorkerRss } from '../lib/worker-news-rss.js'

const rss = [
  '<?xml version="1.0"?>',
  '<rss><channel><item>',
  '<title><![CDATA[عاجل: ارتفاع جديد في المؤشرات الاقتصادية &amp; الأسواق]]></title>',
  '<link>https://news.example.test/story/1</link>',
  '<description><![CDATA[<p>تفاصيل الخبر &amp; معلومات إضافية</p>]]></description>',
  '<dc:date>2026-11-30T09:30:00Z</dc:date>',
  '</item></channel></rss>',
].join('')
const rssItems = parseWorkerRss(rss, 'صحيفة الاختبار')
assert.equal(rssItems.length, 1)
assert.equal(rssItems[0].title, 'عاجل: ارتفاع جديد في المؤشرات الاقتصادية & الأسواق')
assert.equal(rssItems[0].link, 'https://news.example.test/story/1')
assert.equal(rssItems[0].description, 'تفاصيل الخبر & معلومات إضافية')
assert.equal(rssItems[0].pubDate, '2026-11-30T09:30:00Z')
assert.equal(rssItems[0].feedName, 'صحيفة الاختبار')

const atom = [
  '<?xml version="1.0"?>',
  '<feed xmlns="http://www.w3.org/2005/Atom"><entry>',
  '<title>تطورات جديدة في قطاع الطاقة</title>',
  '<link rel="alternate" type="text/html" href="https://news.example.test/story/2" />',
  '<summary type="html">&lt;p&gt;ملخص الخبر&lt;/p&gt;</summary>',
  '<published>2026-11-30T10:00:00Z</published>',
  '</entry></feed>',
].join('')
const atomItems = parseWorkerRss(atom, 'وكالة الاختبار')
assert.equal(atomItems.length, 1)
assert.equal(atomItems[0].title, 'تطورات جديدة في قطاع الطاقة')
assert.equal(atomItems[0].link, 'https://news.example.test/story/2')
assert.equal(atomItems[0].description, 'ملخص الخبر')
assert.equal(atomItems[0].pubDate, '2026-11-30T10:00:00Z')

const unsafe = '<rss><channel><item><title>عنوان عربي</title><link>javascript:alert(1)</link></item></channel></rss>'
assert.equal(parseWorkerRss(unsafe, 'اختبار')[0].link, '')
assert.deepEqual(parseWorkerRss('', 'اختبار'), [])
assert.equal(parseWorkerRss(rss, 'اختبار', 0).length, 1)
console.log('Worker RSS/Atom parser tests passed (14 assertions)')
