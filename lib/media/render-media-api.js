import { isValidYouTubeUrl } from './youtube-download.js';

export function sanitizeMediaFilename(value, mode = 'video') {
  const extension = mode === 'audio' ? '.mp3' : '.mp4';
  let filename = String(value || '')
    .replace(/[\\/]+/g, '-')
    .replace(/[\0-\x1f"]/g, '')
    .replace(/^[.-]+/, '')
    .trim()
    .slice(0, 140);
  if (!filename) return `youtube-${mode}${extension}`;
  if (!/\.[a-z0-9]{2,5}$/i.test(filename)) filename += extension;
  return filename;
}

export function createRenderMetadataRequest(videoUrl, env = {}) {
  if (!isValidYouTubeUrl(videoUrl)) throw new Error('رابط YouTube غير صالح.');
  const baseValue = String(env.MEDIA_API_BASE_URL || '').trim();
  const secret = String(env.MEDIA_API_SECRET || '');
  if (!baseValue || !secret) return null;

  let base;
  try { base = new URL(baseValue); } catch { throw new Error('MEDIA_API_BASE_URL غير صالح.'); }
  if (base.protocol !== 'https:' || base.username || base.password || base.port || base.search || base.hash) {
    throw new Error('MEDIA_API_BASE_URL يجب أن يكون عنوان HTTPS أساسياً وآمناً.');
  }
  if (base.pathname.replace(/\/+$/, '')) throw new Error('MEDIA_API_BASE_URL يجب أن يشير إلى جذر الخدمة.');
  return {
    url: new URL('/youtube/info', base.origin).toString(),
    init: {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        accept: 'application/json',
        'x-api-secret': secret,
      },
      body: JSON.stringify({ url: videoUrl }),
    },
  };
}

export function createRenderMediaRequest(videoUrl, env = {}, mode = 'video') {
  if (!isValidYouTubeUrl(videoUrl)) throw new Error('رابط YouTube غير صالح.');
  if (mode !== 'video' && mode !== 'audio') throw new Error('نوع التنزيل غير مدعوم.');
  const baseValue = String(env.MEDIA_API_BASE_URL || '').trim();
  const secret = String(env.MEDIA_API_SECRET || '');
  if (!baseValue || !secret) return null;

  let base;
  try { base = new URL(baseValue); } catch { throw new Error('MEDIA_API_BASE_URL غير صالح.'); }
  if (base.protocol !== 'https:' || base.username || base.password || base.port || base.search || base.hash) {
    throw new Error('MEDIA_API_BASE_URL يجب أن يكون عنوان HTTPS أساسياً وآمناً.');
  }
  const pathname = base.pathname.replace(/\/+$/, '');
  if (pathname && pathname !== '') throw new Error('MEDIA_API_BASE_URL يجب أن يشير إلى جذر الخدمة.');
  return {
    url: new URL(mode === 'audio' ? '/youtube/audio' : '/youtube/video', base.origin).toString(),
    init: {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        accept: mode === 'audio' ? 'audio/mpeg, application/octet-stream' : 'video/mp4, application/octet-stream',
        'x-api-secret': secret,
      },
      body: JSON.stringify({ url: videoUrl }),
    },
  };
}



function getRenderJobCredentials(env = {}) {
  const baseValue = String(env.MEDIA_API_BASE_URL || '').trim();
  const secret = String(env.MEDIA_API_SECRET || '');
  if (!baseValue || !secret) return null;
  let base;
  try { base = new URL(baseValue); } catch { throw new Error('MEDIA_API_BASE_URL غير صالح.'); }
  if (base.protocol !== 'https:' || base.username || base.password || base.port || base.search || base.hash) {
    throw new Error('MEDIA_API_BASE_URL يجب أن يكون عنوان HTTPS أساسياً وآمناً.');
  }
  if (base.pathname.replace(/\/+$/, '')) throw new Error('MEDIA_API_BASE_URL يجب أن يشير إلى جذر الخدمة.');
  return { origin: base.origin, secret };
}

export function createRenderDownloadJobRequest(videoUrl, env = {}, mode = 'video', quality = '720p') {
  if (!isValidYouTubeUrl(videoUrl)) throw new Error('رابط YouTube غير صالح.');
  if (mode !== 'video' && mode !== 'audio') throw new Error('نوع التنزيل غير مدعوم.');
  const credentials = getRenderJobCredentials(env);
  if (!credentials) return null;
  return {
    url: new URL('/youtube/jobs', credentials.origin).toString(),
    init: {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        accept: 'application/json',
        'x-api-secret': credentials.secret,
      },
      body: JSON.stringify({ url: videoUrl, mode, quality }),
    },
  };
}

export function createRenderDownloadJobStatusRequest(jobId, env = {}) {
  if (!/^[0-9a-f]{32}$/.test(String(jobId || ''))) throw new Error('معرّف مهمة التنزيل غير صالح.');
  const credentials = getRenderJobCredentials(env);
  if (!credentials) return null;
  return {
    url: new URL('/youtube/jobs/' + jobId, credentials.origin).toString(),
    init: { method: 'GET', headers: { accept: 'application/json', 'x-api-secret': credentials.secret } },
  };
}

export function createRenderDownloadJobFileRequest(jobId, env = {}) {
  if (!/^[0-9a-f]{32}$/.test(String(jobId || ''))) throw new Error('معرّف مهمة التنزيل غير صالح.');
  const credentials = getRenderJobCredentials(env);
  if (!credentials) return null;
  return {
    url: new URL('/youtube/jobs/' + jobId + '/file', credentials.origin).toString(),
    init: {
      method: 'GET',
      headers: { accept: 'video/mp4, audio/mpeg, application/octet-stream', 'x-api-secret': credentials.secret },
    },
  };
}
