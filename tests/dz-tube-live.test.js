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
assert.match(page, /selectedLiveChannel\.externalUrl/)
assert.match(css, /\.dzt-app \{ width: 100%; max-width: 100%; min-width: 0; overflow-x: clip; \}/)
assert.match(css, /\.dzt-live-modal-root/)
assert.match(navCss, /right: max\(18px, calc\(14px \+ env\(safe-area-inset-right, 0px\)\)\)/)
for (const id of ['aljazeera-ar', 'quran-makkah', 'sunnah-madinah', 'france24-ar', 'bein-sports', 'bein-news', 'france24-fr', 'france24-en', 'aljazeera-en']) assert.ok(catalog.includes(id), `missing channel: ${id}`)
assert.match(catalog, /https:\/\/m\.youtube\.com\/watch\?v=ekMxMIexsJ8/)
assert.match(catalog, /https:\/\/m\.youtube\.com\/watch\?v=2lJZPT6OljI/)
console.log('DZ Tube responsive layout and Live TV regression tests passed')

assert.match(catalog, /videoId: 'bNyUyrR0PHo'/)
assert.doesNotMatch(catalog, /aljazeera-mubasher|الجزيرة مباشر/)
assert.match(catalog, /videoId: 'ekMxMIexsJ8'/)
assert.match(catalog, /videoId: '2lJZPT6OljI'/)
