import assert from 'node:assert/strict';
import { isPassiveYouTubeLinkMessage, isYouTubeDownloadIntent } from '../lib/media/youtube-download.js';

const url = 'https://m.youtube.com/shorts/dQw4w9WgXcQ';
assert.equal(isPassiveYouTubeLinkMessage(url), true, 'bare URL asks for clarification');
assert.equal(isPassiveYouTubeLinkMessage('هذا الفيديو: ' + url), true, 'descriptive wording is not an analysis request');
assert.equal(isPassiveYouTubeLinkMessage('حلّل هذا الفيديو ' + url), false, 'explicit analysis is allowed');
assert.equal(isPassiveYouTubeLinkMessage('لخّص محتوى الفيديو ' + url), false, 'explicit summary is allowed');
assert.equal(isPassiveYouTubeLinkMessage('ناقش معي هذا الفيديو ' + url), false, 'explicit discussion is allowed');
assert.equal(isPassiveYouTubeLinkMessage('حمّل الفيديو MP4 ' + url), false, 'download keeps its own route');
assert.equal(isPassiveYouTubeLinkMessage('ابحث عن فيديو مشابه ' + url), false, 'explicit search is allowed');
assert.equal(isPassiveYouTubeLinkMessage('https://example.com/video'), false, 'non-YouTube links are unaffected');
assert.equal(isYouTubeDownloadIntent('حمّل الفيديو ' + url), true, 'download classifier remains independent');
console.log('YouTube intent separation tests passed');
