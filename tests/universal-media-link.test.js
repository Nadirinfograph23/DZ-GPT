import assert from 'node:assert/strict'
import { detectMediaPlatform, extractMediaLink } from '../lib/media/universal-downloader.js'

const cases = [
  ['https://www.facebook.com/reel/123456789/', 'facebook'],
  ['https://fb.watch/abc123/', 'facebook'],
  ['https://www.tiktok.com/@user/video/123456789', 'tiktok'],
  ['https://vt.tiktok.com/ZS12345/', 'tiktok'],
  ['https://www.instagram.com/reel/ABC123/', 'instagram'],
  ['https://pin.it/abc123', 'pinterest'],
  ['https://x.com/user/status/123456', 'x'],
  ['https://www.twitter.com/user/status/123456', 'x'],
  ['https://vimeo.com/123456', 'vimeo'],
  ['https://www.dailymotion.com/video/x123', 'dailymotion'],
]
for (const [url, platform] of cases) assert.equal(detectMediaPlatform(url), platform, url)

assert.equal(detectMediaPlatform('https://www.youtube.com/shorts/2dgaB3ErmjQ'), null)
assert.equal(detectMediaPlatform('https://youtu.be/2dgaB3ErmjQ'), null)
assert.equal(detectMediaPlatform('https://www.youtube.com/shorts/2dgaB3ErmjQ', { includeYouTube: true }), 'youtube')
assert.equal(detectMediaPlatform('https://youtu.be/2dgaB3ErmjQ', { includeYouTube: true }), 'youtube')
assert.equal(detectMediaPlatform('https://youtube.com.evil.example/watch?v=abcdefghijk', { includeYouTube: true }), null)
assert.equal(detectMediaPlatform('http://www.facebook.com/reel/123'), null)
assert.equal(detectMediaPlatform('https://facebook.com.evil.example/reel/123'), null)
assert.equal(detectMediaPlatform('https://user:pass@facebook.com/reel/123'), null)
assert.deepEqual(extractMediaLink('شاهد هذا https://www.tiktok.com/@a/video/123. شكراً'), {
  url: 'https://www.tiktok.com/@a/video/123',
  platform: 'tiktok',
})
assert.equal(extractMediaLink('https://youtube.com/watch?v=abcdefghijk'), null)
console.log('universal media link tests passed')
