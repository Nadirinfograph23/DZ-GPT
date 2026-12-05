/**
 * TubePull hosted MCP adapter for Cloudflare Workers.
 *
 * Uses the public Streamable HTTP MCP endpoint. No API key, cookies, or
 * browser-session credentials are sent. Signed delivery URLs are accepted
 * only from TubePull's documented Cloudflare R2 delivery path.
 */
const TUBEPULL_MCP_ENDPOINT = 'https://tubepull.com/mcp';
const TUBEPULL_R2_HOST_SUFFIX = '.r2.cloudflarestorage.com';
const TUBEPULL_R2_PATH_PREFIX = '/tubepull-delivery/dl/';

function parseMcpResponse(raw) {
  const text = String(raw || '').trim();
  if (!text) throw new Error('TubePull returned an empty MCP response.');
  const dataLines = text.split(/\r?\n/).filter(line => line.startsWith('data:'));
  const payloadText = dataLines.length
    ? dataLines.map(line => line.slice(5).trim()).join('\n')
    : text;
  try {
    return JSON.parse(payloadText);
  } catch {
    throw new Error('TubePull returned an unreadable MCP response.');
  }
}

async function postMcp(payload, sessionId, timeoutMs = 30000, clientId = '') {
  const headers = {
    'content-type': 'application/json',
    accept: 'application/json, text/event-stream',
    'user-agent': 'DZ-Agent/2.0 (+https://dzagent.app)',
  };
  if (sessionId) headers['mcp-session-id'] = sessionId;
  if (clientId) headers['x-mcp-client-id'] = 'dzagent-' + clientId;
  const response = await fetch(TUBEPULL_MCP_ENDPOINT, {
    method: 'POST',
    headers,
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(timeoutMs),
  });
  const raw = await response.text();
  if (!response.ok) {
    throw new Error('TubePull MCP HTTP ' + response.status);
  }
  return { response, raw };
}

function readToolData(result) {
  if (result?.isError) throw new Error('TubePull could not prepare this media.');
  if (result?.structuredContent && typeof result.structuredContent === 'object') {
    return result.structuredContent;
  }
  for (const item of Array.isArray(result?.content) ? result.content : []) {
    if (item?.type !== 'text' || typeof item.text !== 'string') continue;
    try {
      const parsed = JSON.parse(item.text);
      if (parsed && typeof parsed === 'object') return parsed;
    } catch {}
  }
  throw new Error('TubePull returned no structured download details.');
}

export function isAllowedTubePullDownloadUrl(value) {
  try {
    const target = new URL(String(value || ''));
    return target.protocol === 'https:' &&
      !target.username && !target.password && !target.port &&
      target.hostname.toLowerCase().endsWith(TUBEPULL_R2_HOST_SUFFIX) &&
      target.pathname.startsWith(TUBEPULL_R2_PATH_PREFIX);
  } catch {
    return false;
  }
}

/**
 * Ask TubePull to prepare one public video/audio download.
 * mode "audio" intentionally requests M4A: the free endpoint returned a
 * valid M4A container (audio/x-m4a) in the verified smoke test.
 */
export async function requestTubePullDownload({ url, mode = 'video', clientId = '' }) {
  if (mode !== 'video' && mode !== 'audio') throw new Error('نوع التنزيل غير مدعوم.');

  const safeClientId = String(clientId || '').trim();
  const stableClientId = /^[A-Za-z0-9_-]{16,80}$/.test(safeClientId) ? safeClientId : '';

  const initPayload = {
    jsonrpc: '2.0',
    id: 1,
    method: 'initialize',
    params: {
      protocolVersion: '2024-11-05',
      capabilities: {},
      clientInfo: { name: 'dz-agent', version: '2.0.0' },
    },
  };
  const init = await postMcp(initPayload, '', 30000, stableClientId);
  const initResult = parseMcpResponse(init.raw);
  if (initResult?.error) throw new Error('TubePull MCP initialization failed.');
  const sessionId = init.response.headers.get('mcp-session-id') || '';

  await postMcp({
    jsonrpc: '2.0',
    method: 'notifications/initialized',
  }, sessionId, 15000, stableClientId);

  const callHeaders = {
    'content-type': 'application/json',
    accept: 'application/json, text/event-stream',
    'user-agent': 'DZ-Agent/2.0 (+https://dzagent.app)',
  };
  if (sessionId) callHeaders['mcp-session-id'] = sessionId;
  if (stableClientId) callHeaders['x-mcp-client-id'] = 'dzagent-' + stableClientId;

  const callResponse = await fetch(TUBEPULL_MCP_ENDPOINT, {
    method: 'POST',
    headers: callHeaders,
    body: JSON.stringify({
      jsonrpc: '2.0',
      id: 2,
      method: 'tools/call',
      params: {
        name: 'download_video',
        arguments: {
          url,
          format: mode === 'audio' ? 'm4a' : 'mp4',
          quality: '720p',
        },
      },
    }),
    signal: AbortSignal.timeout(90000),
  });
  const callRaw = await callResponse.text();
  if (!callResponse.ok) throw new Error('TubePull download request failed (HTTP ' + callResponse.status + ').');
  const rpc = parseMcpResponse(callRaw);
  if (rpc?.error) throw new Error('TubePull could not prepare this download.');
  const data = readToolData(rpc?.result || {});
  const downloadUrl = data.download_url || data.downloadUrl;
  if (!isAllowedTubePullDownloadUrl(downloadUrl)) {
    throw new Error('TubePull returned an invalid or unsupported delivery link.');
  }
  return {
    url: downloadUrl,
    title: String(data.title || '').slice(0, 180),
    filename: String(data.filename || '').slice(0, 180),
    format: mode === 'audio' ? 'm4a' : 'mp4',
  };
}
