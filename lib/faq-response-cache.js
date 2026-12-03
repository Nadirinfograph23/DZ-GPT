/**
 * Conservative, exact-match FAQ response cache for the Cloudflare Worker.
 * Only standalone, short, non-time-sensitive questions are eligible.
 */
export const FAQ_CACHE_TTL_SECONDS = 6 * 60 * 60;
const FAQ_CACHE_VERSION = 'faq-v1';

const DYNAMIC_OR_SENSITIVE_QUERY = /(?:اليوم|الآن|حاليا|حالياً|هذا الأسبوع|هذا الشهر|غدا|غدًا|متى|آخر أخبار|أخبار|خبر|عاجل|سعر|أسعار|صرف|عملة|طقس|حرارة|مطر|مباريات|مباراة|نتيجة|نتائج|ترتيب|هداف|تشكيلة|الرئيس الحالي|رئيس الدولة|الوزير الحالي|انتخابات|وظائف|توظيف|مسابقة|دواء|جرعة|أعراض|مرض|تشخيص|علاج|طبيب|مستشفى|صحة|قانون|حالة المرور|latest|today|tonight|right now|currently|this week|this month|tomorrow|news|breaking|price|exchange rate|weather|forecast|match(?:es)?|score|standings|lineup|election|president|minister|job opening|medicine|medication|dosage|symptom|diagnos|treatment|doctor|hospital|medical|traffic|stock price)/i;

const QUESTION_START = /^(?:ما\s+(?:هو|هي|معنى|المقصود)|من\s+(?:هو|هي)|هل|كيف|لماذا|لِماذا|ما\s+الفرق|اشرح|عرّف|عرف|what\s+is|who\s+is|how\s+(?:do|does|can|is)|why\s+is|define|explain|quelle?\s+est|qui\s+est|comment|pourquoi)/i;

export function normalizeFaqQuestion(value = '') {
  return String(value)
    .normalize('NFKC')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/[؟?!.,،؛:()[\]{}"']/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function isCacheableFaqRequest(messages = [], options = {}) {
  // Only cache the default generic-answer configuration. Requests that ask
  // for a different task or response budget must retain their own AI call.
  if (options.taskHint && options.taskHint !== 'general') return false;
  if (options.maxTokens != null && Number(options.maxTokens) !== 2000) return false;
  if (!Array.isArray(messages) || messages.length !== 1) return false;
  const message = messages[0];
  if (message?.role !== 'user' || typeof message.content !== 'string') return false;
  const raw = message.content.trim();
  const normalized = normalizeFaqQuestion(raw);
  if (normalized.length < 8 || normalized.length > 220) return false;
  if (/https?:\/\/|www\.|\b(?:function\s|const\s|import\s)/i.test(raw)) return false;
  if (!QUESTION_START.test(normalized)) return false;
  if (DYNAMIC_OR_SENSITIVE_QUERY.test(raw) || DYNAMIC_OR_SENSITIVE_QUERY.test(normalized)) return false;
  // Personal and relationship-specific questions must never cross users.
  if (/(?:أنا|انا|عندي|لدي|لي|أشعر|اشعر|أعاني|اعاني|مشكلتي|حياتي|عائلتي|زوجي|زوجتي|أبي|ابي|أمي|امي|ابني|ابنتي|طفلي|أطفالي|مديري|راتبي|\b(?:my|me|mine|our|we|i|mon|ma|mes|je|moi|notre|nos)\b|comment gérer)/i.test(raw)) return false;
  return true;
}

export async function createFaqCacheKey(question, origin = 'https://dzagent.app', version = FAQ_CACHE_VERSION) {
  const normalized = normalizeFaqQuestion(question);
  if (!normalized || !globalThis.crypto?.subtle) return null;
  const bytes = new TextEncoder().encode(normalized);
  const digest = await globalThis.crypto.subtle.digest('SHA-256', bytes);
  const hash = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
  return new Request(new URL('/__dzagent-cache/' + encodeURIComponent(version || FAQ_CACHE_VERSION) + '/' + hash, origin), { method: 'GET' });
}

export async function readFaqCache(cache, key) {
  if (!cache || !key) return null;
  try {
    const cached = await cache.match(key);
    if (!cached) return null;
    const headers = new Headers(cached.headers);
    headers.set('X-DZ-FAQ-Cache', 'HIT');
    return new Response(cached.body, { status: cached.status, statusText: cached.statusText, headers });
  } catch {
    return null;
  }
}

export async function writeFaqCache(cache, key, payload, executionContext) {
  if (!cache || !key || !payload || typeof payload.content !== 'string') return false;
  if (!payload.content.trim() || payload.content.length > 12000) return false;
  if (payload.liveResearch || payload.sources?.length || payload._static || payload.error) return false;

  // Request IDs belong to the original invocation and must not be replayed
  // to another caller when a cached FAQ answer is served.
  const { requestId: _requestId, ...cacheSafePayload } = payload;
  const response = new Response(JSON.stringify(cacheSafePayload), {
    status: 200,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'public, max-age=' + FAQ_CACHE_TTL_SECONDS,
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'X-DZ-FAQ-Cache': 'STORED',
    },
  });

  try {
    const write = cache.put(key, response);
    if (executionContext?.waitUntil) executionContext.waitUntil(write);
    else await write;
    return true;
  } catch {
    return false;
  }
}
