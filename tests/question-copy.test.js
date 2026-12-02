import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const source = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8')

assert.match(source, /onClick=\{message\.role === 'user' \? \(\) => \{ void copySentQuestion\(message\.content\) \} : undefined\}/)
assert.match(source, /onKeyDown=\{message\.role === 'user'/)
assert.match(source, /navigator\.clipboard\?\.writeText/)
assert.match(source, /catch \(clipboardError\)/, 'Clipboard API rejection must enter fallback path')
assert.match(source, /document\.execCommand\('copy'\)/, 'legacy clipboard fallback must be retained')
assert.match(source, /showQuestionCopyToast\('تم نسخ السؤال'\)/)
assert.match(source, /showQuestionCopyToast\('تعذّر النسخ، حاول مجدداً'\)/)
assert.match(source, /questionCopyToastMessage/)
assert.match(source, /message\.role === 'user' \? 'button' : undefined/)

console.log('✅ Sent user questions copy on click, retry via fallback on Clipboard API rejection, and announce success/failure')
