import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const page = readFileSync(new URL('../src/pages/AIQuran.tsx', import.meta.url), 'utf8')
const css = readFileSync(new URL('../src/styles/ai-quran.css', import.meta.url), 'utf8')

assert.match(page, /data-theme=\{quranTheme\}/)
assert.match(page, /setQuranTheme\(theme => theme === 'navy' \? 'beige' : 'navy'\)/)
assert.match(page, /localStorage\.setItem\('aq-theme', quranTheme\)/)
assert.match(page, /aq-theme-toggle/)
assert.match(css, /#0B0E14/)
assert.match(css, /rgba\(124,\s*131,\s*143,\s*\.34\)/)
assert.match(css, /#3DFF8B/)
assert.match(css, /#EADBC8/)
assert.match(css, /#4C5E3B/)
assert.match(css, /#FF8F3A/)
assert.match(css, /\.aq-root\[data-theme="beige"\]/)

console.log('AI Quran dual-theme regression tests passed')

assert.match(page, /quranTheme === 'navy' \? 'ليلي' : 'عادي'/)
assert.match(page, /التبديل إلى الثيم العادي/)
assert.match(css, /\.aq-root\[data-theme="beige"\] \.aq-word-stats-label/)
assert.match(css, /\.aq-root\[data-theme="beige"\] \.aq-ai-msg--user/)
assert.match(css, /\.aq-root\[data-theme="beige"\] \.aq-ai-msg--assistant/)

assert.match(css, /\.aq-root\[data-theme="beige"\] \.aq-tafsir-prompt-btn/)
assert.match(css, /background: #E3E8D8/)
assert.match(css, /color: #354329/)
