import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const page = readFileSync(new URL('../src/pages/DZTube.tsx', import.meta.url), 'utf8')
const css = readFileSync(new URL('../src/styles/dz-tube.css', import.meta.url), 'utf8')
const navCss = readFileSync(new URL('../src/styles/quick-nav.css', import.meta.url), 'utf8')
const catalog = readFileSync(new URL('../src/lib/dz-tube-live.ts', import.meta.url), 'utf8')

assert.match(page, /className="dzt-live-btn"/)
assert.ok(page.includes('<span>مباشر</span>'))
assert.doesNotMatch(page, /سجل التحميلات|dzt-history-btn|historyOpen/)
assert.match(page, /dzt-live-official-link/)
assert.match(page, /referrerPolicy="strict-origin-when-cross-origin"/)
assert.match(page, /setLiveLanguage\(language\.id\)/)
assert.match(page, /youtube\.com\/embed\/\$\{selectedLiveChannel\.videoId\}/)
assert.match(page, /youtube\.com\/embed\/live_stream\?channel=/)
assert.ok(page.includes('selectedLiveChannel.externalUrl'))
assert.ok(page.includes('selectedLiveChannel.note || selectedLiveChannel.description'))
assert.match(css, /\.dzt-app \{ width: 100%; max-width: 100%; min-width: 0; overflow-x: clip; \}/)
assert.match(css, /\.dzt-live-modal-root/)
assert.match(navCss, /right: max\(18px, calc\(14px \+ env\(safe-area-inset-right, 0px\)\)\)/)
for (const id of ['aljazeera-ar', 'quran-makkah', 'sunnah-madinah', 'france24-ar', 'bein-sports', 'bein-news', 'france24-fr', 'france24-en', 'aljazeera-en', 'skynews-ar', 'bbc-ar', 'dw-ar', 'euronews-fr', 'arte-fr', 'bbc-en', 'dw-en', 'euronews-en', 'alarabiya-ar']) assert.ok(catalog.includes(id), `missing channel: ${id}`)
assert.match(catalog, /https:\/\/m\.youtube\.com\/watch\?v=ekMxMIexsJ8/)
assert.match(catalog, /https:\/\/m\.youtube\.com\/watch\?v=2lJZPT6OljI/)
console.log('DZ Tube responsive layout and Live TV regression tests passed')

assert.match(catalog, /videoId: 'bNyUyrR0PHo'/)
assert.doesNotMatch(catalog, /aljazeera-mubasher|الجزيرة مباشر/)
assert.match(catalog, /videoId: 'ekMxMIexsJ8'/)
assert.match(catalog, /videoId: '2lJZPT6OljI'/)
assert.match(catalog, /videoId: 'cNu2GaK8eNU'/)
assert.match(catalog, /videoId: 'ppgTP8xQQsM'/)
assert.match(catalog, /videoId: 'n7eQejkXbnM'/)
for (const url of [
  'https://m.youtube.com/watch?v=cNu2GaK8eNU',
  'https://m.youtube.com/watch?v=ppgTP8xQQsM',
  'https://m.youtube.com/watch?v=n7eQejkXbnM',
  'https://www.youtube.com/@bbcnewsarabic/live',
  'https://www.youtube.com/@dwarabic/live',
  'https://fr.euronews.com/live',
  'https://www.arte.tv/fr/direct/',
  'https://www.youtube.com/@BBCNews/live',
  'https://www.youtube.com/@dwnews/live',
  'https://www.euronews.com/live',
]) assert.ok(catalog.includes(url), `missing official live source: ${url}`)

