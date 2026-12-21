import { CINEMA_SOURCES } from '../src/lib/dz-cinema-catalog.js';
import { DOCUMENTARY_SOURCES } from '../src/lib/dz-cinema-documentary.js';

const SOURCE_HOST_ALLOWLIST = Object.freeze({
  'joe-hattab': ['www.youtube.com', 'youtube.com'],
  khoubai: ['www.youtube.com', 'youtube.com'],
  'mehdi-chettah': ['www.youtube.com', 'youtube.com'],
  'ibn-hattuta': ['www.youtube.com', 'youtube.com'],
  'omar-farooq': ['www.youtube.com', 'youtube.com'],
  rahalista: ['www.youtube.com', 'youtube.com'],
  'ibra-traveler': ['www.youtube.com', 'youtube.com'],
  lgawri: ['www.youtube.com', 'youtube.com'],
  'youtube-user-submitted': ['www.youtube.com', 'youtube.com'],
  'salim-series-movies': ['www.youtube.com', 'youtube.com'],
  'sadam-hocine-kirat': ['www.youtube.com', 'youtube.com'],
  'our-planet-hd-arabic-playlist': ['www.youtube.com', 'youtube.com'],
  'al-arabiya-doc': ['www.youtube.com', 'youtube.com'],
  'bbc-news-arabic-docs': ['www.youtube.com', 'youtube.com'],
  'daheeh-new-media-academy': ['www.youtube.com', 'youtube.com'],
  'youtube-community-playlists': ['www.youtube.com', 'youtube.com'],
  'booba-official': ['www.youtube.com', 'youtube.com'],
  'arasale-channel': ['www.youtube.com', 'youtube.com'],
  'captain-majid-ar': ['www.youtube.com', 'youtube.com'],
  archive: ['archive.org'],
  tms: ['tmsanime.com'],
  muse: ['www.youtube.com'],
  anione: ['www.youtube.com'],
  gundam: ['www.youtube.com'],
  toeianimation: ['www.toei-anim.co.jp'],
  wildbrain: ['www.youtube.com'],
  'wildbrain-action': ['www.youtube.com'],
  'wb-kids': ['www.youtube.com'],
  'warner-classics': ['www.youtube.com'],
  'sesame-street': ['www.youtube.com'],
  'pbs-kids': ['pbskids.org'],
  'aljazeera-doc': ['www.youtube.com'],
  'natgeo-abu-dhabi': ['www.youtube.com'],
  'dw-doc': ['www.youtube.com'],
  'dw-doc-ar': ['www.youtube.com'],
  'pink-panther': ['www.youtube.com', 'youtube.com'],
  frontline: ['www.youtube.com'],
  'pbs-terra': ['www.youtube.com', 'youtube.com'],
  'free-documentary-history': ['www.youtube.com', 'youtube.com'],
  'free-documentary-nature': ['www.youtube.com', 'youtube.com'],
  'free-documentary-ocean': ['www.youtube.com', 'youtube.com'],
  spacetoon: ['www.youtube.com', 'youtube.com'],
  'cartoon-network-mena': ['www.youtube.com', 'youtube.com'],
  'nickelodeon-arabia': ['www.youtube.com', 'youtube.com'],
  'majid-kids': ['www.youtube.com', 'youtube.com'],
  arte: ['www.youtube.com', 'youtube.com'],
  viz: ['www.youtube.com'],
  'free-documentary': ['www.youtube.com'],
  'pbs-nova': ['www.youtube.com'],
  'smithsonian': ['www.youtube.com'],
  'alwathaeqya-egypt': ['www.youtube.com'],
  'quest-arabiya': ['www.youtube.com'],
  'animal-planet': ['www.youtube.com'],
  'history-channel': ['www.youtube.com'],
  'asharq-documentary': ['www.youtube.com'],
  'aljazeera-360': ['www.youtube.com'],
  'discovery-channel': ['www.discovery.com'],
  'rt-arabic-docs': ['www.youtube.com', 'arabic.rt.com'],
  'shahid-docs': ['shahid.mbc.net'],
  'mishkat-prophets': ['www.mishkat.qa'],
});

function classifyStatus(status) {
  if (status >= 200 && status < 300) return { status: 'reachable', message: 'الموقع يجيب على طلب التحقق؛ لم يتم اختبار تشغيل فيديو بعينه.' };
  if (status === 401 || status === 403 || status === 451) return { status: 'restricted', message: 'المصدر يقيّد الطلب أو الوصول؛ يلزم فحصه يدوياً من الجزائر.' };
  if (status === 404 || status === 410) return { status: 'not_found', message: 'رابط المصدر غير موجود حالياً.' };
  if (status >= 300 && status < 400) return { status: 'redirected', message: 'المصدر أعاد توجيهاً؛ لم نتبعه تلقائياً.' };
  return { status: 'unavailable', message: 'تعذر تأكيد إتاحة المصدر حالياً.' };
}

/**
 * Checks only a curated source ID. It never accepts arbitrary URLs and never
 * fetches or proxies video bytes. A reachable homepage is not proof that an
 * individual title is playable, licensed, or available in Algeria.
 */
export async function checkCinemaSource(sourceId, options = {}) {
  const normalizedSourceId = String(sourceId || '');
  const source = CINEMA_SOURCES.find((entry) => entry.id === normalizedSourceId) || DOCUMENTARY_SOURCES.find((entry) => entry.id === normalizedSourceId);
  if (!source) {
    return { sourceId: String(sourceId || ''), status: 'invalid_source', httpStatus: null, checkedAt: new Date().toISOString(), message: 'معرّف المصدر غير معروف.' };
  }

  const allowedHosts = SOURCE_HOST_ALLOWLIST[source.id] || [];
  let target;
  try {
    target = new URL(source.url);
  } catch {
    return { sourceId: source.id, status: 'invalid_source', httpStatus: null, checkedAt: new Date().toISOString(), message: 'عنوان المصدر غير صالح.' };
  }
  if (target.protocol !== 'https:' || target.username || target.password || target.port || !allowedHosts.includes(target.hostname)) {
    return { sourceId: source.id, status: 'blocked_by_policy', httpStatus: null, checkedAt: new Date().toISOString(), message: 'تم رفض العنوان لأنه خارج قائمة النطاقات المعتمدة.' };
  }

  const fetchImpl = options.fetchImpl || fetch;
  const timeoutMs = Math.min(10000, Math.max(1000, Number(options.timeoutMs) || 8000));
  const checkedAt = new Date().toISOString();
  try {
    let response = await fetchImpl(target.toString(), {
      method: 'HEAD',
      redirect: 'manual',
      signal: AbortSignal.timeout(timeoutMs),
      headers: { accept: 'text/html,application/json;q=0.9,*/*;q=0.8' },
    });
    if (response.status === 405 || response.status === 501) {
      response = await fetchImpl(target.toString(), {
        method: 'GET',
        redirect: 'manual',
        signal: AbortSignal.timeout(timeoutMs),
        headers: { accept: 'text/html,application/json;q=0.9,*/*;q=0.8', range: 'bytes=0-0' },
      });
      try { await response.body?.cancel(); } catch {}
    }
    const result = classifyStatus(response.status);
    return { sourceId: source.id, sourceName: source.name, status: result.status, httpStatus: response.status, checkedAt, message: result.message };
  } catch (error) {
    const timedOut = error?.name === 'TimeoutError' || /timeout|timed out/i.test(String(error?.message || ''));
    return {
      sourceId: source.id,
      sourceName: source.name,
      status: timedOut ? 'timeout' : 'unreachable',
      httpStatus: null,
      checkedAt,
      message: timedOut ? 'انتهت مهلة التحقق؛ سيعاد الفحص لاحقاً.' : 'تعذر الاتصال بالمصدر من خادم الفحص.',
    };
  }
}
