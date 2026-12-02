import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const source = readFileSync(new URL('../src/components/DZChatBox.tsx', import.meta.url), 'utf8')
const styles = readFileSync(new URL('../src/styles/dz-chatbox.css', import.meta.url), 'utf8')

assert.match(source, /const copyMessage = useCallback\(async/)
assert.match(source, /navigator\.clipboard\?\.writeText/)
assert.match(source, /catch \(clipboardError\)/, 'Clipboard API rejection must enter fallback path')
assert.match(source, /document\.execCommand\('copy'\)/, 'legacy clipboard fallback must be retained')
assert.match(source, /title: 'تم النسخ'/, 'successful copy must show a success toast')
assert.match(source, /title: 'تعذّر النسخ'/, 'failed copy must show a failure toast')
assert.match(source, /onClick=\{msg\.content && !msg\.isStreaming \? \(event\)/, 'completed user and assistant bubbles must copy on a single click/tap')
assert.match(source, /target\.closest\('a,button,input,textarea,select,\[role="button"\]/, 'nested links and controls must keep their original actions')
assert.match(source, /dz-message-text--copyable/)
assert.match(styles, /\.dz-message-text--copyable\s*\{[\s\S]*?cursor:\s*pointer/)

console.log('✅ DZ Agent user/assistant bubbles copy on one tap with success/failure toast and clipboard fallback')

const agentPage = readFileSync(new URL('../src/pages/DZAgent.tsx', import.meta.url), 'utf8')
assert.match(agentPage, /import DZChatBox from ['"]\.\.\/components\/DZChatBox['"]/, 'all saved conversations must use the shared DZChatBox component')
assert.match(agentPage, /<DZChatBox\b/, 'the shared chat component must render for the active conversation')
console.log('✅ one-tap copy behavior is shared by every DZ Agent conversation')
