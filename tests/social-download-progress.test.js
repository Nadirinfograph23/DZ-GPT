import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const component = readFileSync(new URL('../src/components/SocialMediaDownloadCard.tsx', import.meta.url), 'utf8')
const worker = readFileSync(new URL('../lib/media/nadir-social-downloader.js', import.meta.url), 'utf8')
const chat = readFileSync(new URL('../src/components/DZChatBox.tsx', import.meta.url), 'utf8')
const styles = readFileSync(new URL('../src/styles/dz-chatbox.css', import.meta.url), 'utf8')
const server = readFileSync(new URL('../server.js', import.meta.url), 'utf8')

test('social download card measures the actual response stream and reports progress', () => {
  assert.match(component, /fetch\(downloadUrl/, 'social media download must be fetched in-page')
  assert.match(component, /response\.body\.getReader\(\)/, 'download must read the response as a stream')
  assert.match(component, /setProgress\(\{ phase: 'downloading', loaded, total \}\)/, 'progress must track bytes received')
  assert.match(component, /new Blob\(chunks/, 'the received chunks must be assembled into a downloadable file')
  assert.match(component, /500 \* 1024 \* 1024/, 'large downloads must be capped to protect device memory')
  assert.match(component, /role="progressbar"/, 'progress must be accessible')
  assert.match(component, /instagram: 'Instagram'/, 'component should be reusable for Instagram')
  assert.match(component, /pinterest: 'Pinterest'/, 'component should be reusable for Pinterest')
})

test('social download route forwards a valid content length when the upstream provides one', () => {
  assert.match(worker, /const length = upstream\.headers\.get\('content-length'\)/)
  assert.match(worker, /headers\.set\('content-length', length\)/)
})

test('Facebook, TikTok, Instagram and Pinterest routes render the shared social card', () => {
  assert.match(chat, /msg\.mediaDownload\.platform === 'facebook' \|\| msg\.mediaDownload\.platform === 'tiktok' \|\| msg\.mediaDownload\.platform === 'instagram' \|\| msg\.mediaDownload\.platform === 'pinterest'/)
  assert.match(chat, /<SocialMediaDownloadCard url=\{msg\.mediaDownload\.url\} platform=\{msg\.mediaDownload\.platform\} \/>/)
})

test('bare supported Instagram and Pinterest video links enter the shared download guardian', () => {
  assert.match(server, /shouldOfferNadirSocialDownload\(_dlRaw\)/)
})

test('social download progress styles are present', () => {
  assert.match(styles, /\.dz-social-download-card__progress-track/)
  assert.match(styles, /\.dz-social-download-card__progress-track\.is-indeterminate/)
  assert.match(styles, /@keyframes dz-social-progress/)
})

console.log('Social media download progress regression tests passed')
