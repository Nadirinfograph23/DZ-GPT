import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const component = fs.readFileSync(path.join(root, 'src/components/DZChatBox.tsx'), 'utf8')
const styles = fs.readFileSync(path.join(root, 'src/styles/dz-chatbox.css'), 'utf8')

// The answer request must not wait for the optional thinking-trace request.
assert.match(component, /data = await fetchAgentResponse\(\)/)
assert.doesNotMatch(component, /Promise\.all\(\s*\[\s*fetchAgentResponse\(\),\s*_thinkingWithTimeout/)
assert.match(component, /const attachThinkingTrace = \(messageId: string\)/)
assert.match(component, /attachThinkingTrace\(tempId\)/)
assert.match(component, /const responseMessageId = addAssistantMessage\(/)
assert.match(component, /attachThinkingTrace\(responseMessageId\)/)

// The loader is presentation-only and keeps the existing contextual phase labels.
assert.match(component, /getLoadingPhases\(msg\)/)
assert.match(component, /className="dza-response-loader"/)
assert.match(component, /aria-live="polite"/)
assert.match(styles, /\.dza-response-loader \{/)
assert.match(styles, /@media \(prefers-reduced-motion: reduce\)/)

console.log('DZ Agent response UX tests passed.')

// The compact loader stays horizontal, responsive, and presentation-only.
assert.match(component, /}, 1550\)/, 'loading phase copy should feel responsive without affecting request timing')
assert.match(styles, /flex-direction: row;[\s\S]*\.dza-response-loader__label/)
assert.match(styles, /min-height: 46px/)
assert.match(styles, /@media \(prefers-reduced-motion: reduce\)/)

