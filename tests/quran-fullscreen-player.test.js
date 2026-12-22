import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const css = readFileSync(new URL('../src/styles/ai-quran.css', import.meta.url), 'utf8')
const page = readFileSync(new URL('../src/pages/AIQuran.tsx', import.meta.url), 'utf8')

assert.match(page, /aq-audio-panel/)
assert.match(page, /aq-reciter-garden-list/)
assert.match(page, /aq-audio-selectors/)
assert.match(page, /className="aq-play-btn"/)
assert.match(css, /\.aq-center:has\(\.aq-audio-panel\)/)
assert.match(css, /background: #e50914 !important/)
assert.match(css, /color: #fff !important/)
assert.match(css, /min-height: clamp\(330px, 48vh, 620px\)/)
assert.match(css, /aq-tabs \.aq-tab:nth-child\(2\)/)
assert.match(css, /@media \(max-width: 700px\)/)

console.log('Quran full-screen audio player tests passed')
