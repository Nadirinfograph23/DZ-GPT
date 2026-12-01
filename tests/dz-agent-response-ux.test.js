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

const liveResearch = fs.readFileSync(path.join(root, 'lib/worker-live-search.js'), 'utf8')

// Source icons remain icon-only; tapping one reveals its identity and a separate source link.
assert.match(component, /activeSourcePreview/)
assert.match(component, /dzc-source-preview/)
assert.match(component, /dzc-source-preview__snippet/)
assert.match(component, /Array\.isArray\(data\.sources\)/)
assert.match(component, /source\.published/)
assert.match(component, /aria-expanded=\{isActive\}/)
assert.match(component, /فتح المصدر/)
assert.match(styles, /\.dzc-source-preview \{/)
assert.match(styles, /direction: ltr;/)
assert.match(styles, /dzc-source-preview__snippet/)
assert.match(styles, /\.dzc-source-chip--active/)

// Reduce avoidable live-search wait while retaining multiple SearX instances and parallel providers.
assert.match(liveResearch, /const TIMEOUT=5000, OFFICIAL_PAGE_TIMEOUT=10000, MAX_RESULTS=8/)
assert.match(liveResearch, /searchSearx\(query,env=\{\},maxInstances=3\)/)

// Arabic answer speech uses Nutq's Algerian male voice; device speech is the recovery fallback.
const api = fs.readFileSync(path.join(root, 'api/index.js'), 'utf8')
assert.match(api, /url\.pathname === '\/api\/tts\/edge'/)
assert.match(api, /ar-DZ-IsmaelNeural/)
assert.match(api, /ALGERIAN_TTS_URL/)
assert.match(api, /EL-HARRACHI-Lite\/rawi/)
assert.match(api, /using Edge fallback/)
assert.match(api, /AUDIO_24KHZ_48KBITRATE_MONO_MP3/)
assert.match(component, /speechSynthesis\.speak\(utterance\)/)
assert.match(component, /speechSynthesis\.cancel\(\)/)
const browserTts = fs.readFileSync(path.join(root, 'src/lib/dz-browser-tts.ts'), 'utf8')
assert.ok(component.includes('synthesizeNutqArabic(readableText, context)'))
assert.ok(component.includes('Public no-key Nutq API'))
assert.ok(browserTts.includes('https://nutq.online/api/generate'))
assert.ok(browserTts.includes('ar-DZ-IsmaelNeural'))
assert.ok(browserTts.includes('speed: -2'))
assert.ok(browserTts.includes('splitAtSafeBoundary'))
assert.ok(browserTts.includes('decodeAudioData'))
assert.ok(browserTts.includes('2800'))
assert.doesNotMatch(browserTts, /piper|onnxruntime-web|phoneme_ids/i)
assert.match(component, /fetch\('\/api\/tts\/edge'/)
assert.match(component, /speechSynthesis\.speak\(utterance\)/)
const workerEntry = fs.readFileSync(path.join(root, 'workers/entry.js'), 'utf8')
assert.match(workerEntry, /handleWorkerAlgerianTTS/)
assert.match(workerEntry, /ALGERIAN_TTS_URL/)
assert.match(workerEntry, /speaker: 'rawi'/)
assert.match(workerEntry, /EL-HARRACHI-Lite\/rawi/)
assert.match(styles, /linear-gradient\(145deg, rgba\(55, 61, 69, 0\.52\)/)
assert.match(styles, /background: #aeb8c5/)


// Arabic playback uses the explicit Nutq endpoint and falls back to the device voice on failure.
const sourceIconHelper = component.slice(component.indexOf('function extractAllSourceIcons'), component.indexOf('// ===== SMART STUDY CARD'))
assert.match(sourceIconHelper, /const markdownLink =/)
assert.doesNotMatch(sourceIconHelper, /add\('open-meteo\.com'/)
assert.doesNotMatch(sourceIconHelper, /add\('kooora\.com'/)

console.log('DZ Agent response UX tests passed.')


// Source references remain icon-only and ordered by evidence quality.
assert.match(component, /Stable evidence order: official institutions, Wikidata, Wikipedia, trusted press/);
assert.match(component, /rawResponseContent/);
assert.match(component, /data\.liveResearch && Array\.isArray\(data\.sources\)/);


// Mobile TTS must unlock Web Audio during the original tap, then play the
// decoded Nutq buffer (or decode the non-Arabic Edge blob) without delayed autoplay.
assert.match(component, /const ttsAudioContextRef = useRef<AudioContext \| null>/)
assert.match(component, /const resumePromise = context\.resume\(\)/)
assert.match(component, /preparedAudioBuffer \|\| await context\.decodeAudioData\(await blob!\.arrayBuffer\(\)\)/)
assert.match(component, /synthesizeNutqArabic\(readableText, context\)/)
assert.match(component, /speechSynthesis\.speak\(utterance\)/)
assert.match(component, /source\.start\(0\)/)
assert.match(component, /maleHint/)
assert.match(component, /Keep punctuation and paragraph boundaries/)
assert.doesNotMatch(component, /const audio = new Audio\(url\)[\s\S]{0,500}await audio\.play\(\)/)
