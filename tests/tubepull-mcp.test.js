import assert from 'node:assert/strict';
import {
  isAllowedTubePullDownloadUrl,
  requestTubePullDownload,
} from '../lib/media/tubepull-mcp.js';

const signedUrl = 'https://abc.r2.cloudflarestorage.com/tubepull-delivery/dl/file.m4a?sig=opaque';
assert.equal(isAllowedTubePullDownloadUrl(signedUrl), true);
assert.equal(isAllowedTubePullDownloadUrl('https://abc.r2.cloudflarestorage.com/other/file.m4a'), false);
assert.equal(isAllowedTubePullDownloadUrl('https://evil-r2.cloudflarestorage.com/tubepull-delivery/dl/file.m4a'), false);
assert.equal(isAllowedTubePullDownloadUrl('http://abc.r2.cloudflarestorage.com/tubepull-delivery/dl/file.mp4'), false);
assert.equal(isAllowedTubePullDownloadUrl('https://user:pass@abc.r2.cloudflarestorage.com/tubepull-delivery/dl/file.mp4'), false);
assert.equal(isAllowedTubePullDownloadUrl('https://example.com/file.mp4'), false);

const originalFetch = globalThis.fetch;
const calls = [];
globalThis.fetch = async (input, init = {}) => {
  const headers = new Headers(init.headers || {});
  calls.push({ url: String(input), method: init.method, headers, body: init.body || '' });
  if (calls.length === 1) {
    return new Response(JSON.stringify({ jsonrpc: '2.0', id: 1, result: { serverInfo: { name: 'tubepull' } } }), {
      status: 200,
      headers: { 'content-type': 'application/json', 'mcp-session-id': 'test-session' },
    });
  }
  if (calls.length === 2) return new Response(null, { status: 202 });
  return new Response(JSON.stringify({
    jsonrpc: '2.0',
    id: 2,
    result: {
      structuredContent: {
        download_url: signedUrl,
        filename: 'sample.m4a',
        title: 'Sample title',
      },
    },
  }), { status: 200, headers: { 'content-type': 'application/json' } });
};

try {
  const result = await requestTubePullDownload({
    url: 'https://www.youtube.com/watch?v=1DKm96Ftfko',
    mode: 'audio',
  });
  assert.equal(result.url, signedUrl);
  assert.equal(result.format, 'm4a');
  assert.equal(result.title, 'Sample title');
  assert.equal(calls.length, 3);
  assert.equal(calls[0].headers.has('x-mcp-client-id'), false);
  assert.equal(calls[0].headers.has('mcp-protocol-version'), false);
  assert.equal(calls[1].headers.has('x-mcp-client-id'), false);
  assert.equal(calls[2].headers.has('x-mcp-client-id'), false);
  assert.equal(calls[1].headers.get('mcp-protocol-version'), '2024-11-05');
  assert.equal(calls[2].headers.get('mcp-protocol-version'), '2024-11-05');
  const toolCall = JSON.parse(calls[2].body);
  assert.equal(toolCall.params.arguments.format, 'm4a');
} finally {
  globalThis.fetch = originalFetch;
}

console.log('TubePull MCP adapter tests passed');
