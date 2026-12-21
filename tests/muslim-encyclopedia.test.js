import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const hub = readFileSync(new URL('../src/components/MuslimEncyclopediaHub.tsx', import.meta.url), 'utf8')
const hubCss = readFileSync(new URL('../src/styles/muslim-encyclopedia.css', import.meta.url), 'utf8')
const quran = readFileSync(new URL('../src/pages/AIQuran.tsx', import.meta.url), 'utf8')

for (const section of ['home', 'quran', 'hadith', 'takhrij', 'hisn', 'nawawi', 'qudsi', 'qibla', 'sciences']) {
  assert.match(hub, new RegExp(`'\u0000${section}'\u0000`.replaceAll('\u0000', '')))
}
assert.match(hub, /https:\/\/api\.aladhan\.com\/v1\/qibla\//)
assert.match(hub, /navigator\.geolocation\.getCurrentPosition/)
assert.match(hub, /لا نحفظ الإحداثيات/)
assert.match(hub, /الشمال الحقيقي/)
assert.match(hub, /dorar\.net\/hadith\/search/)
assert.match(hub, /sunnah\.com\/bukhari/)
assert.match(hub, /hisnmuslim\.com/)
for (const path of ['/i/ar/1', '/i/ar/25', '/i/ar/0', '/i/ar/28', '/i/ar/96', '/i/ar/13', '/i/ar/11', '/i/ar/69']) assert.ok(hub.includes('https://hisnmuslim.com' + path), `Missing verified Hisn topic: ${path}`)
assert.match(hub, /لا نضع وصف/)
assert.match(hubCss, /me-hero/)
assert.match(hubCss, /me-category-grid/)
assert.match(hubCss, /me-compass/)
assert.match(hubCss, /prefers-reduced-motion/)
assert.match(quran, /useState<MuslimLibrarySection>\('home'\)/)
assert.match(quran, /quranDataLoadedRef\.current = true/)
assert.match(quran, /if \(!response\.ok\) throw new Error\('تعذر الاتصال بمصدر السور'\)/)
assert.match(quran, /setChaptersError\('تعذر تحميل قائمة السور/)
assert.match(quran, /setQuranLoadAttempt\(attempt => attempt \+ 1\)/)
assert.match(quran, /quranDataLoadedRef\.current = true[\s\S]*?catch \{[\s\S]*?setChaptersError/)
assert.match(quran, /setAiOpen\(false\)[\s\S]*setBookmarksPanelOpen\(false\)[\s\S]*setMobileSidebarOpen\(false\)/)
assert.match(quran, /<MuslimEncyclopediaHub section=\{activeLibrarySection\}/)
assert.match(quran, /if \(activeLibrarySection !== 'quran' \|\| !selectedChapter\) return/)

assert.match(hubCss, /Arabic-first rhythm/)
assert.match(hubCss, /-webkit-overflow-scrolling: touch/)
assert.match(hubCss, /me-search-card:focus-within/)
assert.match(hubCss, /min-height: 42px/)
assert.match(hubCss, /letter-spacing: 0/)
assert.match(hubCss, /prefers-reduced-motion: no-preference/)

console.log('Muslim Encyclopedia hub, sources, responsive design, mobile polish and lazy Quran loading tests passed')
