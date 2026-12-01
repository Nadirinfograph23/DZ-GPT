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

// Arabic answer speech prefers browser-local Piper Miro; device speech is the recovery fallback.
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
assert.match(component, /synthesizePiperArabic\(readableText\)/)
assert.match(component, /Arabic Piper synthesis runs locally in the browser/)
assert.match(browserTts, /vits-piper-ar_JO-SA_miro_V2-high-int8/)
assert.match(browserTts, /onnxruntime-web@1\.22\.0/)
assert.match(browserTts, /createPiperPhonemize/)
assert.match(browserTts, /stdin: \(\) => phonemizerInputOffset/ )
assert.match(browserTts, /'--json_input'/)
assert.match(browserTts, /phonemes_ids/)
assert.match(browserTts, /phonemizeArabicSegments/)
assert.match(browserTts, /Feed every sentence in one/)
assert.doesNotMatch(browserTts, /phoneme_ids\\?/)
assert.doesNotMatch(browserTts, /'--input'/)
assert.match(browserTts, /prepareArabicSpeechText/)
assert.match(browserTts, /phoneme_id_map/)
assert.match(component, /fetch\('\/api\/tts\/edge'/)
assert.match(component, /speechSynthesis\.speak\(utterance\)/)
const workerEntry = fs.readFileSync(path.join(root, 'workers/entry.js'), 'utf8')
assert.match(workerEntry, /handleWorkerAlgerianTTS/)
assert.match(workerEntry, /ALGERIAN_TTS_URL/)
assert.match(workerEntry, /speaker: 'rawi'/)
assert.match(workerEntry, /EL-HARRACHI-Lite\/rawi/)
assert.match(styles, /linear-gradient\(145deg, rgba\(55, 61, 69, 0\.52\)/)
assert.match(styles, /background: #aeb8c5/)


// Arabic playback must not call the hosted Edge endpoint when local Piper synthesis fails.
const sourceIconHelper = component.slice(component.indexOf('function extractAllSourceIcons'), component.indexOf('// ===== SMART STUDY CARD'))
assert.match(sourceIconHelper, /const markdownLink =/)
assert.doesNotMatch(sourceIconHelper, /add\('open-meteo\.com'/)
assert.doesNotMatch(sourceIconHelper, /add\('kooora\.com'/)

console.log('DZ Agent response UX tests passed.')


// Source references remain icon-only and ordered by evidence quality.
assert.match(component, /Stable evidence order: official institutions, Wikidata, Wikipedia, trusted press/);
assert.match(component, /rawResponseContent/);
assert.match(component, /data\.liveResearch && Array\.isArray\(data\.sources\)/);


// Mobile TTS must unlock Web Audio during the original tap, then decode and
// play the generated blob without relying on a delayed HTMLAudioElement.play().
assert.match(component, /const ttsAudioContextRef = useRef<AudioContext \| null>/)
assert.match(component, /const resumePromise = context\.resume\(\)/)
assert.match(component, /context\.decodeAudioData\(await blob\.arrayBuffer\(\)\)/)
assert.match(component, /source\.start\(0\)/)
assert.match(component, /maleHint/)
assert.match(component, /Keep punctuation and paragraph boundaries/)
assert.doesNotMatch(component, /const audio = new Audio\(url\)[\s\S]{0,500}await audio\.play\(\)/)
