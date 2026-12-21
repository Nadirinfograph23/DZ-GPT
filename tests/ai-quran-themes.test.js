import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const page = readFileSync(new URL('../src/pages/AIQuran.tsx', import.meta.url), 'utf8')
const css = readFileSync(new URL('../src/styles/ai-quran.css', import.meta.url), 'utf8')
const home = readFileSync(new URL('../src/pages/DZHome.tsx', import.meta.url), 'utf8')
const quickNav = readFileSync(new URL('../src/components/QuickNav.tsx', import.meta.url), 'utf8')

assert.match(page, /data-theme=\{quranTheme\}/)
assert.match(page, /setThemeMenuOpen\(open => !open\)/)
assert.match(page, /الزمردي الملكي/)
assert.match(page, /الليالي الأندلسية/)
assert.match(page, /المخطوط العتيق/)
assert.match(page, /الليلكي الفاخر/)
assert.match(page, /الفيروزي الهادئ/)
assert.match(page, /aq-reciter-garden/)
assert.match(page, /aq-player-cover/)
assert.match(page, /localStorage\.setItem\('aq-theme', quranTheme\)/)
assert.match(page, /aq-theme-toggle/)
assert.match(css, /#0B0E14/)
assert.match(css, /rgba\(124,\s*131,\s*143,\s*\.34\)/)
assert.match(css, /#3DFF8B/)
assert.match(css, /#EADBC8/)
assert.match(css, /#4C5E3B/)
assert.match(css, /#FF8F3A/)
assert.match(css, /\.aq-root\[data-theme="beige"\]/)

console.log('Muslim Encyclopedia Quran theme and player tests passed')

assert.match(css, /\.aq-root\[data-theme="beige"\] \.aq-word-stats-label/)
assert.match(css, /\.aq-root\[data-theme="beige"\] \.aq-ai-msg--user/)
assert.match(css, /\.aq-root\[data-theme="beige"\] \.aq-ai-msg--assistant/)

assert.match(css, /\.aq-root\[data-theme="beige"\] \.aq-tafsir-prompt-btn/)
assert.match(css, /background: #6B4428/)
assert.match(css, /color: #FFF8EF/)

// Assistant output must remove every non-Arabic letter, including one-character Latin fragments.
assert.match(page, /Keep Arabic-script letters and marks only/)
assert.match(page, /stripNonArabic\(systemPrompt\)/)
assert.match(page, /نذير إنفوغراف/)
assert.doesNotMatch(page.match(/const devInfoSection = \`[\\s\\S]*?\`/)?.[0] || '', /[A-Za-z]/)
assert.match(css, /background: #56371F/)

assert.match(css, /aq-reciter-garden-list/)
assert.match(css, /aq-player-cover/)
assert.match(css, /data-theme="emerald"/)
assert.match(css, /data-theme="andalusian"/)

assert.match(home, /label: 'موسوعة المسلم'/)
assert.match(home, /BookOpenCheck/)
assert.match(quickNav, /label: 'موسوعة المسلم'/)
assert.match(quickNav, /BookOpenCheck/)
