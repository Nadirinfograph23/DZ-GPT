import assert from 'node:assert/strict';
import { createRenderMediaRequest, createRenderMetadataRequest, createRenderDownloadJobRequest, createRenderDownloadJobStatusRequest, createRenderDownloadJobFileRequest, sanitizeMediaFilename } from '../lib/media/render-media-api.js';

const videoUrl = 'https://m.youtube.com/shorts/Mts7_aIKa4c';
assert.equal(createRenderMediaRequest(videoUrl, {}), null, 'missing configuration must not activate Render');

const request = createRenderMediaRequest(videoUrl, {
  MEDIA_API_BASE_URL: 'https://api-for-media-downloading-crbc.onrender.com/',
  MEDIA_API_SECRET: 'test-secret-never-log',
});
assert.equal(request.url, 'https://api-for-media-downloading-crbc.onrender.com/youtube/video');
const audioRequest = createRenderMediaRequest(videoUrl, {
  MEDIA_API_BASE_URL: 'https://api-for-media-downloading-crbc.onrender.com/',
  MEDIA_API_SECRET: 'test-secret-never-log',
}, 'audio');
assert.equal(audioRequest.url, 'https://api-for-media-downloading-crbc.onrender.com/youtube/audio');
assert.equal(audioRequest.init.headers.accept, 'audio/mpeg, application/octet-stream');
const metadataRequest = createRenderMetadataRequest(videoUrl, {
  MEDIA_API_BASE_URL: 'https://api-for-media-downloading-crbc.onrender.com/',
  MEDIA_API_SECRET: 'test-secret-never-log',
});
assert.equal(metadataRequest.url, 'https://api-for-media-downloading-crbc.onrender.com/youtube/info');
assert.equal(metadataRequest.init.method, 'POST');
assert.equal(metadataRequest.init.headers.accept, 'application/json');
assert.equal(metadataRequest.init.headers['x-api-secret'], 'test-secret-never-log');
assert.deepEqual(JSON.parse(metadataRequest.init.body), { url: videoUrl });
assert.equal(createRenderMetadataRequest(videoUrl, {}), null);

assert.equal(request.init.method, 'POST');
assert.equal(request.init.headers['x-api-secret'], 'test-secret-never-log');
assert.deepEqual(JSON.parse(request.init.body), { url: videoUrl });
assert.equal(sanitizeMediaFilename('../unsafe\\name'), 'unsafe-name.mp4');
assert.equal(sanitizeMediaFilename('clip', 'audio'), 'clip.mp3');
assert.throws(() => createRenderMediaRequest('https://attacker.example/video', {
  MEDIA_API_BASE_URL: 'https://api.example.com',
  MEDIA_API_SECRET: 'test',
}), /غير صالح/);
assert.throws(() => createRenderMediaRequest(videoUrl, {
  MEDIA_API_BASE_URL: 'http://api.example.com',
  MEDIA_API_SECRET: 'test',
}), /HTTPS/);
assert.throws(() => createRenderMediaRequest(videoUrl, {
  MEDIA_API_BASE_URL: 'https://user:pass@api.example.com',
  MEDIA_API_SECRET: 'test',
}), /HTTPS/);

const jobRequest = createRenderDownloadJobRequest(videoUrl, {
  MEDIA_API_BASE_URL: 'https://api-for-media-downloading-crbc.onrender.com/',
  MEDIA_API_SECRET: 'test-secret-never-log',
}, 'video', '720p');
assert.equal(jobRequest.url, 'https://api-for-media-downloading-crbc.onrender.com/youtube/jobs');
assert.equal(jobRequest.init.method, 'POST');
assert.equal(jobRequest.init.headers['x-api-secret'], 'test-secret-never-log');
assert.deepEqual(JSON.parse(jobRequest.init.body), { url: videoUrl, mode: 'video', quality: '720p' });

const jobStatusRequest = createRenderDownloadJobStatusRequest('a'.repeat(32), {
  MEDIA_API_BASE_URL: 'https://api-for-media-downloading-crbc.onrender.com',
  MEDIA_API_SECRET: 'test-secret-never-log',
});
assert.equal(jobStatusRequest.url, 'https://api-for-media-downloading-crbc.onrender.com/youtube/jobs/' + 'a'.repeat(32));
assert.equal(jobStatusRequest.init.method, 'GET');
assert.equal(jobStatusRequest.init.headers['x-api-secret'], 'test-secret-never-log');

const jobFileRequest = createRenderDownloadJobFileRequest('b'.repeat(32), {
  MEDIA_API_BASE_URL: 'https://api-for-media-downloading-crbc.onrender.com',
  MEDIA_API_SECRET: 'test-secret-never-log',
});
assert.equal(jobFileRequest.url, 'https://api-for-media-downloading-crbc.onrender.com/youtube/jobs/' + 'b'.repeat(32) + '/file');
assert.equal(jobFileRequest.init.method, 'GET');
assert.throws(() => createRenderDownloadJobStatusRequest('../bad', {
  MEDIA_API_BASE_URL: 'https://api-for-media-downloading-crbc.onrender.com',
  MEDIA_API_SECRET: 'test',
}), /معرّف/);
assert.equal(createRenderDownloadJobRequest(videoUrl, {}, 'video'), null);

console.log('Render media API request validation passed');
