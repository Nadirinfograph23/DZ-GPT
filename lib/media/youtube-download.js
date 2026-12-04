const YOUTUBE_HOSTS = new Set(['youtube.com', 'www.youtube.com', 'm.youtube.com', 'music.youtube.com', 'youtu.be']);
const COBALT_API_HOSTS = ['api.cobalt.best', 'co.eepy.gg', 'cobalt.lol', 'cobalt-api.kwiatekmiki.com', 'cobalt.drgns.space'];
const COBALT_MEDIA_HOSTS = new Set([...COBALT_API_HOSTS, 'cobalt.tools', 'cdn.cobalt.tools', 'r2.cobalt.tools']);

export function isValidYouTubeUrl(value) {
  try {
    const raw = String(value || '').trim();
    if (!raw || raw.length > 2048) return false;
    const url = new URL(raw);
    if (url.protocol !== 'https:' || url.username || url.password || url.port) return false;
    const host = url.hostname.toLowerCase();
    if (!YOUTUBE_HOSTS.has(host)) return false;
    let id = '';
    if (host === 'youtu.be') id = url.pathname.split('/').filter(Boolean)[0] || '';
    else if (url.pathname === '/watch') id = url.searchParams.get('v') || '';
    else { const match = url.pathname.match(/^\/(?:shorts|embed|live)\/([A-Za-z0-9_-]{11})(?:\/|$)/); id = match?.[1] || ''; }
    return /^[A-Za-z0-9_-]{11}$/.test(id);
  } catch { return false; }
}

export function extractYouTubeUrl(text) {
  const candidates = String(text || '').match(/https?:\/\/[^\s<>"']+/gi) || [];
  for (const candidate of candidates) {
    const cleaned = candidate.replace(/[),.!؟،؛]+$/u, '');
    if (isValidYouTubeUrl(cleaned)) return cleaned;
  }
  return null;
}

// A YouTube URL is a source reference, not an instruction to analyze it.
// Analysis/search/download must be explicitly requested by the user.
export function isPassiveYouTubeLinkMessage(text) {
  const value = String(text || '');
  const url = extractYouTubeUrl(value);
  if (!url) return false;
  const explicitAction = /(?:حلل|حلّل|تحليل|ناقش|مناقشة|اشرح|شرح|لخص|لخّص|تلخيص|استخرج|قيّم|قيم|انتقد|ما\s+(?:هو|محتوى)|ماذا\s+(?:يعرض|يحتوي)|summari[sz]e|analy[sz]e|discuss|explain|review|transcript|ابحث|بحث|جيبلي|عطيني|شوفلي|find|search|تحميل|حمّل|حمل|تنزيل|نزّل|نزل|download|mp3|mp4)/i.test(value);
  return !explicitAction;
}

export function isYouTubeDownloadIntent(text) {
  const value = String(text || '');
  const explicitDownload = /(?:تحميل|حمّل|حمل|تنزيل|نزّل|نزل|download|save\s+(?:the\s+)?(?:video|audio))/i.test(value);
  const mediaContext = /(?:يوتيوب|يوتيب|youtube|فيديو|فيديوهات|مقطع|صوت|audio|video|mp3|mp4)/i.test(value);
  const explicitVideoContext = /(?:فيديو|فيديوهات|مقطع|صوت|audio|video|mp3|mp4)/i.test(value);
  const appRequest = /(?:تطبيق|app(?:lication)?|برنامج)/i.test(value);
  if (appRequest && !explicitVideoContext && !extractYouTubeUrl(value)) return false;
  return explicitDownload && (mediaContext || !!extractYouTubeUrl(value));
}

export function isAllowedCobaltMediaUrl(value) {
  try {
    const url = new URL(String(value || ''));
    if (url.protocol !== 'https:' || url.username || url.password || url.port) return false;
    const host = url.hostname.toLowerCase();
    return host === 'googlevideo.com' || host.endsWith('.googlevideo.com') || COBALT_MEDIA_HOSTS.has(host) || host.endsWith('.cobalt.tools');
  } catch { return false; }
}

export async function requestCobaltDownload(value, mode = 'video', fetchImpl = fetch) {
  if (!isValidYouTubeUrl(value)) throw new Error('رابط YouTube غير صالح أو غير مدعوم.');
  if (mode !== 'video' && mode !== 'audio') throw new Error('نوع التنزيل غير مدعوم.');
  const payload = { url: value, downloadMode: mode === 'audio' ? 'audio' : 'auto', audioFormat: 'mp3', videoQuality: '1080', filenameStyle: 'basic' };
  let lastError = null;
  for (const host of COBALT_API_HOSTS) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 7000);
    try {
      const response = await fetchImpl('https://' + host + '/', { method: 'POST', headers: { 'content-type': 'application/json', accept: 'application/json' }, body: JSON.stringify(payload), redirect: 'manual', signal: controller.signal });
      const raw = await response.text();
      let data;
      try { data = JSON.parse(raw); } catch { throw new Error('استجابة مزود التنزيل غير مفهومة.'); }
      if (!response.ok || data?.status === 'error') throw new Error(String(data?.error?.code || data?.error || data?.text || response.status || 'provider_error'));
      let mediaUrl = '';
      if (data?.status === 'tunnel' || data?.status === 'redirect') mediaUrl = data.url || '';
      else if (data?.status === 'picker' && Array.isArray(data.picker) && data.picker.length) mediaUrl = data.picker[0]?.url || '';
      if (!isAllowedCobaltMediaUrl(mediaUrl)) throw new Error('لم يُرجع المزود رابط تنزيل آمنًا.');
      const filename = String(data.filename || '').replace(/[\\/\0-\x1f]/g, '').slice(0, 180);
      return { url: mediaUrl, filename, provider: host, status: data.status };
    } catch (error) { lastError = error; }
    finally { clearTimeout(timer); }
  }
  throw new Error(lastError?.name === 'AbortError' ? 'انتهت مهلة الاتصال بمزود التنزيل. حاول مجدداً.' : 'خدمة التنزيل غير متاحة حالياً. جرّب مرة أخرى بعد قليل.');
}