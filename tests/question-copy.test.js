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

const dzAgentChat = readFileSync(new URL('../src/components/DZChatBox.tsx', import.meta.url), 'utf8')
assert.match(dzAgentChat, /copyUserQuestion = useCallback\(async \(question: string\)/)
assert.match(dzAgentChat, /onClick=\{msg\.role === 'user' \? \(\) => \{ void copyUserQuestion\(msg\.content\) \} : undefined\}/, 'actual DZ Agent user bubble must trigger copy on one tap')
assert.match(dzAgentChat, /navigator\.clipboard\?\.writeText/)
assert.match(dzAgentChat, /document\.execCommand\('copy'\)/)
assert.match(dzAgentChat, /addToast\(\{ type: 'success', title: 'تم نسخ السؤال'/)
assert.match(dzAgentChat, /addToast\(\{ type: 'error', title: 'تعذّر النسخ، حاول مجدداً'/)
assert.match(dzAgentChat, /msg\.role === 'user' \? 'button' : undefined/)
console.log('✅ Actual DZ Agent chat user bubbles copy on tap and show truthful success/failure toasts')

assert.match(dzAgentChat, /copyAssistantAnswer = useCallback\(async \(answer: string\)/)
assert.match(dzAgentChat, /onClick=\{msg\.role === 'user' \? \(\) => \{ void copyUserQuestion\(msg\.content\) \} : msg\.role === 'assistant' && !msg\.isStreaming \? \(event\) =>/)
assert.match(dzAgentChat, /void copyAssistantAnswer\(msg\.content\)/, 'completed assistant answer bubble must copy on tap')
assert.match(dzAgentChat, /target\.closest\('button, a, input, textarea, select, \[role="button"\], \[data-no-copy\]'\)/, 'interactive controls inside rich answers must keep their own actions')
assert.match(dzAgentChat, /addToast\(\{ type: 'success', title: 'تم نسخ الإجابة'/)
assert.match(dzAgentChat, /\[dz-agent-answer-copy\] Clipboard fallback failed/)
console.log('✅ Completed assistant answer bubbles copy on tap without intercepting embedded controls')
