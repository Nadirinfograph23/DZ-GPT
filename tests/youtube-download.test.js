import assert from 'node:assert/strict';
import {
  extractYouTubeUrl,
  isAllowedCobaltMediaUrl,
  isValidYouTubeUrl,
  isYouTubeDownloadIntent,
  isPassiveYouTubeLinkMessage,
  requestCobaltDownload,
} from '../lib/media/youtube-download.js';

assert.equal(isValidYouTubeUrl('https://www.youtube.com/watch?v=dQw4w9WgXcQ'), true);
assert.equal(isValidYouTubeUrl('https://youtu.be/dQw4w9WgXcQ'), true);
assert.equal(isValidYouTubeUrl('https://m.youtube.com/shorts/dQw4w9WgXcQ'), true);
assert.equal(isValidYouTubeUrl('http://youtube.com/watch?v=dQw4w9WgXcQ'), false);
assert.equal(isValidYouTubeUrl('https://notyoutube.com/watch?v=dQw4w9WgXcQ'), false);
assert.equal(isValidYouTubeUrl('https://youtube.com.evil.test/watch?v=dQw4w9WgXcQ'), false);
assert.equal(isValidYouTubeUrl('https://youtube.com/watch?v=short'), false);
assert.equal(extractYouTubeUrl('حمّل هذا https://youtu.be/dQw4w9WgXcQ.'), 'https://youtu.be/dQw4w9WgXcQ');
assert.equal(isYouTubeDownloadIntent('حمّل فيديو يوتيوب'), true);
assert.equal(isPassiveYouTubeLinkMessage('https://youtu.be/dQw4w9WgXcQ'), true);
assert.equal(isPassiveYouTubeLinkMessage('هذا الفيديو https://youtu.be/dQw4w9WgXcQ'), true);
assert.equal(isPassiveYouTubeLinkMessage('حلّل هذا الفيديو https://youtu.be/dQw4w9WgXcQ'), false);
assert.equal(isPassiveYouTubeLinkMessage('لخّص الفيديو https://youtu.be/dQw4w9WgXcQ'), false);
assert.equal(isPassiveYouTubeLinkMessage('ناقش معي هذا الفيديو https://youtu.be/dQw4w9WgXcQ'), false);
assert.equal(isPassiveYouTubeLinkMessage('حمّل هذا الفيديو https://youtu.be/dQw4w9WgXcQ'), false);
assert.equal(isPassiveYouTubeLinkMessage('ابحث عن فيديو عن الذكاء الاصطناعي https://youtu.be/dQw4w9WgXcQ'), false);
assert.equal(isYouTubeDownloadIntent('ابحث عن فيديو يوتيوب'), false);
assert.equal(isYouTubeDownloadIntent('حمّل تطبيق يوتيوب'), false);
assert.equal(isAllowedCobaltMediaUrl('https://r1---sn.googlevideo.com/videoplayback'), true);
assert.equal(isAllowedCobaltMediaUrl('https://attacker.example/file'), false);

let calls = 0;
const fakeFetch = async (url, options) => {
  calls += 1;
  assert.equal(url, 'https://api.cobalt.best/');
  const body = JSON.parse(options.body);
  assert.equal(body.downloadMode, 'audio');
  return new Response(JSON.stringify({
    status: 'tunnel',
    url: 'https://r1---sn.googlevideo.com/videoplayback',
    filename: 'audio.mp3',
  }), { status: 200, headers: { 'content-type': 'application/json' } });
};
const result = await requestCobaltDownload('https://youtu.be/dQw4w9WgXcQ', 'audio', fakeFetch);
assert.equal(result.filename, 'audio.mp3');
assert.equal(result.status, 'tunnel');
assert.equal(calls, 1);
await assert.rejects(() => requestCobaltDownload('https://evil.example/watch?v=dQw4w9WgXcQ', 'video', fakeFetch), /غير صالح/);
console.log('YouTube download validation tests passed');
