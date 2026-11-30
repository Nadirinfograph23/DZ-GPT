import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

const worker = await readFile(new URL('../workers/entry.js', import.meta.url), 'utf8')
assert.match(worker, /WORKER_NEWS_TTL = 3 \* 60 \* 1000/)
assert.match(worker, /WORKER_NEWS_STALE_TTL = 6 \* 60 \* 60 \* 1000/)
assert.match(worker, /WORKER_NEWS_FEEDS_STANDALONE = \[/)
assert.match(worker, /www\.alikhbariya\.net\/feeds\/all\.xml/)
assert.match(worker, /www\.alarabiya\.net\/feed\/rss2\/ar\/arab-and-world\.xml/)
assert.match(worker, /feeds\.bbci\.co\.uk\/arabic\/rss\.xml/)
assert.match(worker, /AbortSignal\.timeout\(4500\)/)
assert.match(worker, /parseWorkerRss\(xml, feed\.name, 12\)/)
assert.match(worker, /if \(items\.length\) \{\s*WORKER_NEWS_CACHE\.data = payload/)
assert.match(worker, /requestUrl\.searchParams\.get\('refresh'\) === '1'/)
assert.match(worker, /ctx\?\.waitUntil/)
assert.match(worker, /fetchNewsDirect\(request, ctx\)/)
assert.match(worker, /WORKER_NEWS_CACHE\.data\?\.items\?\.length/)
assert.match(worker, /status: 'unavailable'/)

console.log('Worker news endpoint regression tests passed (14 assertions)')
