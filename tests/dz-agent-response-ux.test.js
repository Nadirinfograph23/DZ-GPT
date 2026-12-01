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
// Search and ordinary queries share one answer-waiting loader; progress panels must not stack.
assert.doesNotMatch(component, /<SearchStepsPanel/)
assert.doesNotMatch(component, /<AgentStepsPanel/)
assert.match(component, /dza-response-loader__orb-icon/)
assert.match(styles, /Unified DZ Agent loader — restrained monochrome treatment/)
assert.match(styles, /dza-response-loader__orb-icon/)

console.log('DZ Agent response UX tests passed.')
