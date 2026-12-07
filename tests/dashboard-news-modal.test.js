import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

const dashboard = await readFile(new URL('../src/components/DZDashboard.tsx', import.meta.url), 'utf8')
const styles = await readFile(new URL('../src/styles/dz-dashboard.css', import.meta.url), 'utf8')
assert.match(dashboard, /\/api\/dz-agent\/news\/article\?url=/)
assert.match(dashboard, /dzd-news-modal-backdrop/)
assert.match(dashboard, /aria-modal="true"/)
assert.match(dashboard, /aria-label="إغلاق"/)
assert.match(dashboard, /selectedNewsArticle\.sourceUrl/)
assert.match(dashboard, /اضغط لقراءة التفاصيل/)
assert.match(styles, /\.dzd-news-modal-backdrop/)
assert.match(styles, /\.dzd-news-modal-content/)
assert.match(styles, /\.dzd-news-modal-source/)
console.log('Dashboard news modal regression tests passed')
