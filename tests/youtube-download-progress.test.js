import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const component = readFileSync(new URL('../src/components/YouTubeDownloadCard.tsx', import.meta.url), 'utf8')
const worker = readFileSync(new URL('../workers/entry.js', import.meta.url), 'utf8')
const styles = readFileSync(new URL('../src/styles/dz-chatbox.css', import.meta.url), 'utf8')

assert.doesNotMatch(component, /window\.open\s*\(/, 'download must not open a popup or new tab')
assert.match(component, /fetch\(prepared\.downloadUrl/, 'download media must be fetched inside the current page')
assert.match(component, /mediaResponse\.body\.getReader\(\)/, 'download must read the response as a stream')
assert.match(component, /new Blob\(chunks/, 'streamed chunks must be assembled into a downloadable file')
assert.match(component, /setProgress\(\{ mode, phase: 'downloading', loaded, total \}\)/, 'byte progress must update while receiving data')
assert.match(component, /role="progressbar"/, 'the UI must expose an accessible progress bar')
assert.match(worker, /headers\.set\('content-length', String\(responseLength\)\)/, 'Worker must forward a validated content length')
assert.match(styles, /\.dz-youtube-download__progress-track/, 'progress bar styles must exist')
assert.match(styles, /dz-yt-progress-indeterminate/, 'unknown-size streams must have an indeterminate progress animation')

console.log('DZTube in-page download progress regression tests passed')
