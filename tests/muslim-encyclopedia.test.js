import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const hub = readFileSync(new URL('../src/components/MuslimEncyclopediaHub.tsx', import.meta.url), 'utf8')
const hubCss = readFileSync(new URL('../src/styles/muslim-encyclopedia.css', import.meta.url), 'utf8')
const quran = readFileSync(new URL('../src/pages/AIQuran.tsx', import.meta.url), 'utf8')

for (const section of ['home', 'quran', 'hadith', 'takhrij', 'hisn', 'nawawi', 'qudsi', 'qibla', 'sciences']) {
  assert.match(hub, new RegExp(`'\u0000${section}'\u0000`.replaceAll('\u0000', '')))
}
assert.match(hub, /const kaabaLat = toRad\(21\.4225\)/)
assert.match(hub, /const direction = \(toDeg\(Math\.atan2\(y, x\)\) \+ 360\) % 360/)
assert.match(hub, /navigator\.geolocation\.getCurrentPosition/)
assert.match(hub, /دون إرسال موقعك إلى خدمة خارجية/)
assert.match(hub, /الشمال الحقيقي/)
assert.match(hub, /const hadithLibrary/)
assert.match(hub, /const adhkarLibrary/)
assert.match(hub, /const nawawiLibrary/)
assert.match(hub, /const qudsiLibrary/)
assert.match(hub, /نتائج البحث الداخلي/)
assert.match(hub, /setAdhkarCounts/)
assert.equal(hub.includes('https://'), false)
assert.equal(hub.includes('http://'), false)
assert.doesNotMatch(hub, /target="_blank"/)
assert.doesNotMatch(hub, /<SourceLink/)
assert.match(hub, /لن نعرضها على أنها الأربعون كاملة/)
assert.match(hubCss, /me-hero/)
assert.match(hubCss, /me-category-grid/)
assert.match(hubCss, /me-compass/)
assert.match(hubCss, /me-reading-card/)
assert.match(hubCss, /me-adhkar-counter/)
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

console.log('Muslim Encyclopedia internal content, local qibla calculation, responsive design and lazy Quran loading tests passed')

// Hadith selection must expose the reading panel before the card list so it is immediately visible on mobile.
const hadithView = hub.slice(hub.indexOf("{section === 'hadith'"), hub.indexOf("{section === 'takhrij'"))
assert.match(hadithView, /onClick=\{\(\)=>setSelectedEntry\(item\)\}/)
assert.ok(hadithView.indexOf('id="hadith-reading-details"') < hadithView.indexOf('className="me-collection-grid"'))
assert.match(hadithView, /aria-live="polite"/)
assert.match(hadithView, /aria-pressed=\{selectedEntry\?\.title===item\.title\}/)


// Arabic content must be right-to-left, and selecting a hadith must scroll its reading panel into view.
assert.match(hub, /import \{ useEffect, useRef, useState \} from 'react'/)
assert.match(hub, /readingCardRef\.current\?\.scrollIntoView\(\{ behavior: 'smooth', block: 'start' \}\)/)
assert.match(hub, /ref=\{readingCardRef\} className="me-reading-card"/)
assert.match(hubCss, /\.me-hub \{[\s\S]*?direction: rtl;[\s\S]*?text-align: right;/)
assert.match(hubCss, /\.me-reading-card \{[\s\S]*?scroll-margin-top: 18px;[\s\S]*?text-align: right;/)


// All text-bearing elements across every encyclopedia section stay right-aligned.
assert.match(hubCss, /\.me-hub :where\(h1,h2,h3,p,small,strong,em,label,li,input,textarea\)\s*\{[\s\S]*?direction: rtl;[\s\S]*?text-align: right;/)
assert.match(hubCss, /\.me-hub \.me-hisn-entry\s*\{\s*align-items: stretch;/)
