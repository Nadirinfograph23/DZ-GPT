import assert from 'node:assert/strict';
import { isAllowedTubePullDownloadUrl } from '../lib/media/tubepull-mcp.js';

assert.equal(
  isAllowedTubePullDownloadUrl('https://abc.r2.cloudflarestorage.com/tubepull-delivery/dl/file.m4a?sig=opaque'),
  true,
);
assert.equal(
  isAllowedTubePullDownloadUrl('https://abc.r2.cloudflarestorage.com/other/file.m4a?sig=opaque'),
  false,
);
assert.equal(
  isAllowedTubePullDownloadUrl('https://evil-r2.cloudflarestorage.com/tubepull-delivery/dl/file.m4a'),
  false,
);
assert.equal(
  isAllowedTubePullDownloadUrl('http://abc.r2.cloudflarestorage.com/tubepull-delivery/dl/file.mp4'),
  false,
);
assert.equal(
  isAllowedTubePullDownloadUrl('https://user:pass@abc.r2.cloudflarestorage.com/tubepull-delivery/dl/file.mp4'),
  false,
);
assert.equal(isAllowedTubePullDownloadUrl('https://example.com/file.mp4'), false);

console.log('TubePull signed delivery URL validation tests passed');
