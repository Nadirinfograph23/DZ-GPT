/**
 * Cloudflare Workers entry point — DZ AGENT
 * =========================================
 * Direct bridge: CF Workers Request → Express (Node.js) → CF Workers Response
 *
 * Why a custom bridge instead of @whatwg-node/server:
 *   @whatwg-node/server passes a WhatWG Request directly to Express as `req`.
 *   Express then tries `req.url = req.url.slice(1)` which throws
 *   "Cannot assign to read only property 'url'" on the native CF Request.
 *   This bridge creates a mutable Node-compatible request — avoiding the crash.
 */

import { Readable } from 'node:stream'
import { isNewsDigestRequest } from '../lib/worker-live-search.js'
import { getTrustedClientIp } from '../lib/trusted-client-ip.js'
import { lookupStaticFact } from '../lib/static-facts.js'
import { buildDynamicIntentContext, auditResearchEvidence, buildEvidencePolicy } from '../lib/dynamic-answer-guard.js'
import { getOrionAppForDownload, isAllowedDownloadHost, isAllowedDownloadUrl, isAndroidAppSearchIntent, searchOrionApps } from '../lib/skills/orion-android-app-skill.js'
import workerBuildInfoText from '../data/build-info.json'
import wilayaDirectory from '../data/algeria-wilayas.json'
import { buildNewsAnswer } from '../lib/news-answer.js'
import { DZChatRoom } from './dz-chat-room.js'
import { checkCinemaSource } from '../lib/dz-cinema-source-manager.js'
import { handleDzVisionSearch } from '../lib/dz-vision-search.js'
import { handleDzPushRegistration, DZPushRegistry } from './dz-push-registry.js'
import { handleDzPushSend } from './dz-push-sender.js'

export { DZChatRoom, DZPushRegistry }
import { parseWorkerRss, dedupeWorkerNews } from '../lib/worker-news-rss.js'
import { extractWorkerNewsArticle, isAllowedNewsArticleUrl } from '../lib/worker-news-article.js'
import { isAiNewsIntent, fetchAiNewsItems, buildAiNewsAnswer } from '../lib/ai-news.js'

// Use the CI-generated metadata inside the Worker so reusable static /version.json cache
// entries cannot make the API report a previous deployment.
const WORKER_BUILD_INFO = (() => {
  try { return typeof workerBuildInfoText === 'string' ? JSON.parse(workerBuildInfoText) : workerBuildInfoText } catch { return null }
})()

let expressApp = null

// Cloudflare Workers can cold-start before the Express news preloader has
// populated its in-memory cache. Keep a small, keyless RSS fallback here so a
// valid live-news request never degrades to "news unavailable" just because the
// Node compatibility bridge is still warming up.
// Strictly Algerian publishers only; Google RSS is scoped to each publisher domain.
const WORKER_NEWS_FEEDS = [
    { name: 'وكالة الأنباء الجزائرية APS', url: 'https://www.aps.dz/?format=feed&type=rss' },
    { name: 'النهار أونلاين', url: 'https://www.ennaharonline.com/feed/' },
  { name: 'وكالة الأنباء الجزائرية APS', url: 'https://news.google.com/rss/search?q=site%3Aaps.dz&hl=ar&gl=DZ&ceid=DZ:ar&sort=date' },
  { name: 'إذاعة الجزائر', url: 'https://news.google.com/rss/search?q=site%3Aradioalgerie.dz&hl=ar&gl=DZ&ceid=DZ:ar&sort=date' },
  { name: 'الشروق أونلاين', url: 'https://news.google.com/rss/search?q=site%3Aechoroukonline.com&hl=ar&gl=DZ&ceid=DZ:ar&sort=date' },
  { name: 'النهار أونلاين', url: 'https://news.google.com/rss/search?q=site%3Aennaharonline.com&hl=ar&gl=DZ&ceid=DZ:ar&sort=date' },
  { name: 'الخبر', url: 'https://news.google.com/rss/search?q=site%3Aelkhabar.com&hl=ar&gl=DZ&ceid=DZ:ar&sort=date' },
  { name: 'البلاد', url: 'https://news.google.com/rss/search?q=site%3Aelbilad.net&hl=ar&gl=DZ&ceid=DZ:ar&sort=date' },
  { name: 'الفجر', url: 'https://news.google.com/rss/search?q=site%3Aal-fadjr.com&hl=ar&gl=DZ&ceid=DZ:ar&sort=date' },
  { name: 'المساء', url: 'https://news.google.com/rss/search?q=site%3Aelmassa.dz&hl=ar&gl=DZ&ceid=DZ:ar&sort=date' },
  { name: 'الحياة', url: 'https://news.google.com/rss/search?q=site%3Aelhayat-dz.com&hl=ar&gl=DZ&ceid=DZ:ar&sort=date' },
]

const WORKER_NEWS_QUERY_RE = /(?:أخبار|خبر|عاجل|اليوم|الآن|آخر|news|breaking|actualité|derni[eè]res)/i

// Currency intent must be handled before the broad news intent (which also matches 'اليوم').
const WORKER_CURRENCY_QUERY_RE = /(?:سعر\s*(?:الصرف|الدولار|اليورو|العملة)|أسعار\s*الصرف|صرف\s*(?:اليوم|الدولار|اليورو)|دولار|يورو|عملة|currency|exchange\s*rate|exchange)/i
const WORKER_CURRENCY_SOURCES = [
  { url: 'https://open.er-api.com/v6/latest/DZD', name: 'open.er-api.com' },
  { url: 'https://api.exchangerate-api.com/v4/latest/DZD', name: 'exchangerate-api.com' },
]

async function fetchWorkerCurrency() {
  for (const source of WORKER_CURRENCY_SOURCES) {
    try {
      const response = await fetch(source.url, { headers: { accept: 'application/json', 'user-agent': 'DZ-Agent/2.0' } })
      if (!response.ok) continue
      const payload = await response.json()
      const rates = payload?.rates && typeof payload.rates === 'object' ? payload.rates : null
      if (!rates || !Number(rates.USD) || !Number(rates.EUR)) continue
      return {
        rates,
        status: 'live',
        provider: source.name,
        last_update: payload.time_last_update_utc || payload.date || new Date().toISOString(),
      }
    } catch (error) {
      console.warn('[Worker:Currency] source failed:', source.name, error?.message || error)
    }
  }
  return { rates: {}, status: 'unavailable', provider: 'currency providers', last_update: new Date().toISOString() }
}

const WORKER_DEVELOPER_RESPONSE = Object.freeze({
  content: `👨‍💻 **نذير حوامرية — Nadir Infograph** 🇩🇿

مطوّر ومهندس ذكاء اصطناعي جزائري متخصص، من **عنابة** 🇩🇿
منشئ ومطوّر **DZ Agent** و**DZ-GPT** — منصة الذكاء الاصطناعي الجزائرية الأولى.

### 🎯 المجالات
- Full-Stack AI Development
- Multi-Agent Systems & NLP
- تطوير تطبيقات الذكاء الاصطناعي الموجّهة للمحتوى الجزائري

### 📺 ظهورات تلفزيونية
- 🇩🇿 ضيف في **التلفزيون الوطني الجزائري** في حصة تقصي مع الدكتورة **عوماري فاطمة الزهراء**
  🎬 [شاهد الحلقة](https://youtu.be/-DPOFfvRS-Q?si=TOkP1VFTApMcktJ7)
- 🌍 ضيف في قناة **الجزائر الدولية AL24** حول الذكاء الاصطناعي
  🎬 [شاهد على يوتيوب](https://m.youtube.com/watch?v=gAzvBi4N7ic)

### 🌐 التواصل الاجتماعي
🔵 [فيسبوك](https://www.facebook.com/share/1AM1jDkz8o/) | 📸 [إنستغرام](https://www.instagram.com/nadir.infograph?igsh=ZmJsZGhheXB0emli) | 🎵 [تيكتوك](https://www.tiktok.com/@nadirinfograph2?_r=1&_t=ZS-96pplHnvWo4) | ▶️ [يوتيوب](https://www.youtube.com/@Nadirinfograph)

🌍 الموقع: [dzagent.app](https://dzagent.app/) | GitHub: [Nadirinfograph23](https://github.com/Nadirinfograph23)`,
  showDevCard: true,
  model: 'static-developer',
})

function normalizeWorkerQuery(value = '') {
  return String(value)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
    .replace(/[؟?!.,،:;()[\]{}"']/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

const WORKER_DEVELOPER_PATTERNS = [
  'من هو مطورك', 'من مطورك', 'من صنعك', 'من برمجك', 'من انشاك', 'من طورك',
  'من هو المطور', 'من المطور', 'معلومات المطور', 'معلومات عن المطور',
  'معلومات على المطور', 'معلومات مطورك', 'اعطني معلومات المطور',
  'عطيني معلومات المطور', 'شكون خدمك', 'شكون لي خدمك', 'شكون اللي خدمك',
  'شكون دارك', 'شكون لي دارك', 'شكون اللي دارك', 'شكون بناك',
  'شكون لي بناك', 'شكون اللي بناك', 'شكون برمجك', 'شكون لي برمجك',
  'شكون اللي برمجك', 'شكون صاوبك', 'شكون اللي صاوبك', 'شكون خدم dz agent',
  'شكون دار dz agent', 'شكون صاوب dz agent',
  'who is your developer', 'who made you', 'who built you',
  'who created you', 'who programmed you', 'who designed you',
  'who owns this site', 'who is the owner', 'developer information',
  'qui est votre developpeur', 'qui vous a cree', 'qui vous a fait',
  'qui a developpe ce site', 'qui est le proprietaire', 'qui a fait ce site',
]

function isWorkerDeveloperQuestion(value) {
  const normalized = normalizeWorkerQuery(value)
  return WORKER_DEVELOPER_PATTERNS.some(pattern => normalized.includes(pattern))
}

// ── Deterministic Doctor Search flow (restored from the original fixed responses) ──
const WORKER_DOCTOR_SPECIALTIES = [
  { ar: 'أسنان', search: 'dentiste', label: 'طبيب أسنان', emoji: '🦷' },
  { ar: 'اسنان', search: 'dentiste', label: 'طبيب أسنان', emoji: '🦷' },
  { ar: 'قلب', search: 'cardiologue', label: 'طبيب قلب', emoji: '🫀' },
  { ar: 'عظام', search: 'orthopédiste', label: 'طبيب عظام', emoji: '🦴' },
  { ar: 'أطفال', search: 'pédiatre', label: 'طبيب أطفال', emoji: '👶' },
  { ar: 'اطفال', search: 'pédiatre', label: 'طبيب أطفال', emoji: '👶' },
  { ar: 'عيون', search: 'ophtalmologue', label: 'طبيب عيون', emoji: '👁️' },
  { ar: 'جلدية', search: 'dermatologue', label: 'طبيب جلدية', emoji: '🌿' },
  { ar: 'نفسي', search: 'psychiatre', label: 'طبيب نفسي', emoji: '🧠' },
  { ar: 'نساء', search: 'gynécologue', label: 'طبيب نساء', emoji: '👩‍⚕️' },
  { ar: 'توليد', search: 'gynécologue', label: 'طبيب نساء وتوليد', emoji: '👩‍⚕️' },
  { ar: 'عام', search: 'généraliste', label: 'طبيب عام', emoji: '🩺' },
  { ar: 'أعصاب', search: 'neurologue', label: 'طبيب أعصاب', emoji: '🧬' },
  { ar: 'اعصاب', search: 'neurologue', label: 'طبيب أعصاب', emoji: '🧬' },
  { ar: 'جراح', search: 'chirurgien', label: 'جراح', emoji: '🔪' },
  { ar: 'مسالك', search: 'urologue', label: 'طبيب مسالك', emoji: '💧' },
  { ar: 'جلد', search: 'dermatologue', label: 'طبيب جلدية', emoji: '🌿' },
  { ar: 'رئة', search: 'pneumologue', label: 'طبيب رئة', emoji: '🫁' },
  { ar: 'هضمي', search: 'gastro-entérologue', label: 'طبيب جهاز هضمي', emoji: '🩺' },
  { ar: 'كلى', search: 'néphrologue', label: 'طبيب كلى', emoji: '🩺' },
  { ar: 'غدد', search: 'endocrinologue', label: 'طبيب غدد', emoji: '🩺' },
  { ar: 'أشعة', search: 'radiologue', label: 'طبيب أشعة', emoji: '📡' },
  { ar: 'اشعة', search: 'radiologue', label: 'طبيب أشعة', emoji: '📡' },
  { ar: 'أورام', search: 'oncologue', label: 'طبيب أورام', emoji: '🩺' },
  { ar: 'اورام', search: 'oncologue', label: 'طبيب أورام', emoji: '🩺' },
];
const WORKER_DOCTOR_CITIES = [
  ['الجزائر العاصمة','Alger'],['الجزائر','Alger'],['عنابة','Annaba'],['وهران','Oran'],
  ['قسنطينة','Constantine'],['سطيف','Setif'],['باتنة','Batna'],['تلمسان','Tlemcen'],
  ['بجاية','Bejaia'],['تيزي وزو','Tizi Ouzou'],['ورقلة','Ouargla'],['مستغانم','Mostaganem'],
  ['سكيكدة','Skikda'],['المدية','Medea'],['برج بوعريريج','Bordj Bou Arreridj'],
  ['بسكرة','Biskra'],['قالمة','Guelma'],['بومرداس','Boumerdes'],['البليدة','Blida'],
  ['جيجل','Jijel'],['الشلف','Chlef'],['تيارت','Tiaret'],['الجلفة','Djelfa'],
  ['المسيلة','Msila'],['معسكر','Mascara'],['غليزان','Relizane'],['الوادي','El Oued'],
  ['خنشلة','Khenchela'],['سوق أهراس','Souk Ahras'],['تبسة','Tebessa'],['ميلة','Mila'],
];

function workerFindDoctorSpeciality(text='') {
  const q = normalizeWorkerQuery(text);
  return WORKER_DOCTOR_SPECIALTIES.find(s => q.includes(normalizeWorkerQuery(s.ar)) ||
    q.includes(normalizeWorkerQuery(s.label))) || null;
}
function workerFindDoctorCity(text='') {
  const q = normalizeWorkerQuery(text);
  const found = WORKER_DOCTOR_CITIES.find(([ar]) => q.includes(normalizeWorkerQuery(ar)));
  if (found) return { ar: found[0], fr: found[1] };
  const latin = WORKER_DOCTOR_CITIES.find(([,fr]) => q.includes(normalizeWorkerQuery(fr)));
  return latin ? { ar: latin[0], fr: latin[1] } : null;
}
function workerIsDoctorRequest(text='') {
  const q = normalizeWorkerQuery(text);
  return /ابحث عن طبيب|اريد طبيب|أريد طبيب|نحوس على طبيب|دور طبيب|طبيب متخصص|طبيب في|دكتور في|طبيبة في|dentiste|cardiologue|pediatre|pédiatre|dermatologue|ophtalmologue|urologue|neurologue|gynécologue|gynecologue/i.test(q)
    || !!workerFindDoctorSpeciality(text);
}
function workerDoctorFixedResponse(speciality=null) {
  if (!speciality) return [
    '🩺 **نحوس على طبيب؟ راني جايك!**','',
    '**واشنو التخصص اللي تحتاجه؟**','',
    '🦷 `طبيب أسنان` · 🫀 `طبيب قلب` · 🦴 `طبيب عظام` · 👶 `طبيب أطفال`',
    '👁️ `طبيب عيون` · 🌿 `طبيب جلدية` · 🧠 `طبيب نفسي` · 👩‍⚕️ `طبيب نساء`',
    '🩺 `طبيب عام` · 🧬 `طبيب أعصاب` · 🔪 `جراح` · 💧 `طبيب مسالك`','',
    '**وفي أي ولاية؟**','',
    '`عنابة` · `الجزائر` · `وهران` · `قسنطينة` · `سطيف`',
    '`تيزي وزو` · `ورقلة` · `باتنة` · `بجاية` · `بسكرة`','',
    '💡 _مثال: اكتب مباشرة_ **"طبيب أسنان في عنابة"** _أو_ **"دكتور قلب في وهران"**','',
    '_يمكنك أيضاً البحث باسم الطبيب مباشرة: **دكتور محمد بن علي** أو **Dr Ahmed Annaba**_'
  ].join('\\n');
  return [
    `🩺 فاهم — تحتاج **${speciality.label}**.`,'','**في أي ولاية؟**','',
    '`عنابة` · `الجزائر العاصمة` · `وهران` · `قسنطينة` · `سطيف`',
    '`تيزي وزو` · `ورقلة` · `باتنة` · `بجاية` · `بسكرة`',
    '`سكيكدة` · `قالمة` · `بومرداس` · `البليدة` · `تلمسان`','',
    `_مثال: اكتب **"${speciality.label} في سطيف"**_`
  ].join('\\n');
}

async function handleWorkerDoctorSearch(messages, lastUser, userLocation=null) {
  const doctorRequested = workerIsDoctorRequest(lastUser) ||
    messages.some(m => m?.role === 'assistant' && /نحوس على طبيب|واشنو التخصص|في أي ولاية/.test(String(m.content||'')));
  if (!doctorRequested) return null;

  const speciality = workerFindDoctorSpeciality(lastUser) ||
    [...messages].reverse().map(m => m?.content || '').map(workerFindDoctorSpeciality).find(Boolean) || null;
  const city = workerFindDoctorCity(lastUser) ||
    [...messages].reverse().map(m => m?.content || '').map(workerFindDoctorCity).find(Boolean) || null;

  // Keep the original fixed conversational answers.
  if (!speciality && !city) return { content: workerDoctorFixedResponse(), model: 'static-doctor' };
  if (!speciality) return { content: '🩺 **وضّح لي التخصص اللي تحتاجه:**\\n\\n🦷 `طبيب أسنان` · 🫀 `طبيب قلب` · 🦴 `طبيب عظام` · 👶 `طبيب أطفال`\\n👁️ `طبيب عيون` · 🌿 `طبيب جلدية` · 🧠 `طبيب نفسي` · 👩‍⚕️ `طبيب نساء`\\n\\n_مثال: **"أسنان في عنابة"** أو **"عظام في وهران"**_', model: 'static-doctor' };
  if (!city) return { content: workerDoctorFixedResponse(speciality), model: 'static-doctor' };

  try {
    const { searchDoctors, formatResults, SOURCES } = await import('../lib/doctorSearch.js');
    const result = await searchDoctors({ speciality: speciality.search, city: city.fr, userLocation });
    const doctors = (result.results || []).filter(d => !d.directoryLink);
    const dirs = (result.results || []).filter(d => d.directoryLink);
    return {
      content: formatResults(result.results, speciality.label, city.ar, {
        hasGps: !!userLocation, sourceCount: SOURCES.length
      }),
      model: 'doctor-search',
      doctorSearch: true,
      // Keep the Worker response aligned with the Express response consumed by
      // DZChatBox. Without this structured payload, production returned only
      // Markdown and the interactive doctor table was never rendered.
      richType: 'doctor-results',
      doctors,
      dirs,
      speciality: { ar: speciality.label, fr: speciality.search },
      city: { ar: city.ar, fr: city.fr },
      hasGps: !!userLocation,
      cached: !!result.cached,
      sourceCount: SOURCES.length,
      sourceErrors: Array.isArray(result.errors) ? result.errors : [],
      dua: 'ربي يجيب الشفاء 🤍\nاللهم اشفي مرضانا ومرضى المسلمين أجمعين يا رب العالمين.',
      sources: result.results.flatMap(d => d.sourceUrls || []).filter(Boolean)
    };
  } catch (e) {
    console.warn('[Worker:DoctorSearch] search failed:', e?.message || e);
    return { content: workerDoctorFixedResponse(speciality) + '\\n\\n⚠️ تعذر الوصول إلى مصادر الأطباء حالياً، حاول مرة أخرى.', model: 'static-doctor' };
  }
}


async function handleWorkerHealthAgent(request, env = {}) {
  const headers = {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
    'access-control-allow-origin': '*',
    'access-control-allow-methods': 'POST, OPTIONS',
    'access-control-allow-headers': 'Content-Type',
  };
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers });
  if (request.method !== 'POST') {
    return new Response(JSON.stringify({ ok: false, error: 'Method not allowed' }), { status: 405, headers });
  }

  try {
    let payload;
    try {
      payload = await request.json();
    } catch {
      return new Response(JSON.stringify({ ok: false, error: 'invalid_json' }), { status: 400, headers });
    }

    const symptomsText = String(payload?.symptoms || '').trim().slice(0, 2000);
    if (!symptomsText) {
      return new Response(JSON.stringify({ ok: false, error: 'symptoms_required' }), { status: 400, headers });
    }

    const {
      detectHealthIntent,
      buildHealthSystemPrompt,
      parseHealthResponse,
      buildKBFallbackResponse,
      getRelatedDZKnowledge,
    } = await import('../lib/dz-health-agent.js');

    const intent = detectHealthIntent(symptomsText);
    const symptomList = Array.isArray(intent.symptoms) ? intent.symptoms : [];
    const age = String(payload?.age || '').trim().slice(0, 3);
    const gender = String(payload?.gender || '').trim().slice(0, 20);
    const context = [
      'وصف المستخدم للحالة: ' + symptomsText,
      age ? 'العمر: ' + age : '',
      gender ? 'الجنس: ' + gender : '',
    ].filter(Boolean).join('\n');
    const related = getRelatedDZKnowledge(symptomList);
    let healthData;

    try {
      const result = await callResearchRouter([
        { role: 'system', content: buildHealthSystemPrompt(symptomList, intent.hasDrugQuestion, intent.isEmergency) },
        { role: 'user', content: context },
      ], { max_tokens: 1400, _env: env });
      healthData = parseHealthResponse(result?.content || '', symptomsText, symptomList);
    } catch (error) {
      console.warn('[Worker:HealthAgent] AI provider unavailable; using local knowledge base:', error?.message || error);
      healthData = buildKBFallbackResponse(symptomList, intent.hasDrugQuestion, symptomsText);
    }

    if (!healthData || healthData.ok !== true) {
      healthData = buildKBFallbackResponse(symptomList, intent.hasDrugQuestion, symptomsText);
    }
    if (intent.isEmergency) {
      healthData.triage_level = 'HIGH';
      healthData.suggest_doctor = true;
      healthData.emergency_note = healthData.emergency_note || 'قد تكون الحالة طارئة. اتصل بالحماية المدنية في الجزائر على 14 أو توجّه إلى أقرب مصلحة استعجالات فوراً.';
    }
    healthData.source_record = related?.name || null;

    return new Response(JSON.stringify({
      ok: true,
      healthData,
      model: healthData.source === 'kb_fallback' ? 'dz-health-kb' : 'dz-health-agent',
    }), { status: 200, headers });
  } catch (error) {
    console.error('[Worker:HealthAgent] request failed:', error?.message || error);
    return new Response(JSON.stringify({
      ok: false,
      error: 'health_agent_unavailable',
      message: 'تعذّر تحليل الحالة حالياً. يرجى المحاولة لاحقاً أو استشارة مختص.',
    }), { status: 500, headers });
  }
}

async function handleWorkerLiveSearchSkill(request, env = {}) {
  const headers = {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'private, no-store, max-age=0',
    'cdn-cache-control': 'no-store',
    'access-control-allow-origin': request.headers.get('origin') || '*',
    'access-control-allow-methods': 'POST, OPTIONS',
    'access-control-allow-headers': 'Content-Type',
    'vary': 'Origin',
  };
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers });
  if (request.method !== 'POST') return new Response(JSON.stringify({ ok:false, error:'method_not_allowed' }), { status:405, headers });
  let payload;
  try { payload = await request.json(); } catch { return new Response(JSON.stringify({ ok:false, error:'invalid_json' }), { status:400, headers }); }
  const query = String(payload?.query || '').trim().slice(0, 600);
  if (!query) return new Response(JSON.stringify({ ok:false, error:'query_required' }), { status:400, headers });
  try {
    const { detectLiveSearchIntent } = await import('../lib/skills/live-search-adapter.js');
    const intent = detectLiveSearchIntent(query);
    if (!intent.search) return new Response(JSON.stringify({ ok:true, search:false, reason:intent.reason, sources:[] }), { status:200, headers });
    const { liveResearch } = await import('../lib/worker-live-search.js');
    const privateChat = payload?.privateChat === true || payload?.privateSession === true;
    const result = await liveResearch(query, env, { maxResults:8, privateChat });
    if (!result?.context) return new Response(JSON.stringify({
      ok:true, search:true, grounded:false, provider:'unavailable',
      notice:'تعذّر إكمال البحث الفوري الآن؛ هذه النتيجة لا تستند إلى بحث حي.',
      sources:[],
    }), { status:200, headers });
    return new Response(JSON.stringify({
      ok:true, search:true, grounded:true, provider:result.provider || result.results?.[0]?.source || 'live-search',
      freshness:result.freshness || null, verifiedAt:result.verifiedAt || new Date().toISOString(),
      context:result.context, sources:result.sources || [], researchAudit:result.researchAudit || null,
    }), { status:200, headers });
  } catch (error) {
    console.warn('[Worker:LiveSearchSkill] request failed:', error?.message || error);
    return new Response(JSON.stringify({
      ok:true, search:true, grounded:false, provider:'unavailable',
      notice:'تعذّر الوصول إلى البحث الفوري حالياً؛ الإجابة البديلة لن تكون مدعومة بمصادر آنية.',
      sources:[],
    }), { status:200, headers });
  }
}

async function callResearchRouter(messages, payload) {
  injectEnv(payload?._env || {})
  const { callAIRouter } = await import('../lib/ai-router/index.js')
  return callAIRouter(messages, {
    max_tokens: Math.min(Number(payload?.max_tokens) || 2200, 8192),
    taskHint: 'retrieval',
  })
}

const WORKER_OAUTH_TOKEN_COOKIE = 'dz_github_token'
const WORKER_OAUTH_STATE_COOKIE = 'dz_github_oauth_state'
function workerB64(bytes) { let s=''; for (const b of bytes) s+=String.fromCharCode(b); return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/g,'') }
function workerCookieMap(request) { const raw=request.headers.get('Cookie')||''; return Object.fromEntries(raw.split(';').map(v=>v.trim()).filter(Boolean).map(v=>{const i=v.indexOf('='); return i<0?[v,'']:[decodeURIComponent(v.slice(0,i)),decodeURIComponent(v.slice(i+1))]})) }
function workerCookie(name,value,o={}) { const a=[name+'='+encodeURIComponent(value),'Path='+(o.path||'/')]; if(o.maxAge!=null)a.push('Max-Age='+Math.max(0,Math.floor(o.maxAge))); if(o.httpOnly)a.push('HttpOnly'); if(o.secure)a.push('Secure'); if(o.sameSite)a.push('SameSite='+o.sameSite); return a.join('; ') }
async function workerOAuthKey(env) { const secret=env.GITHUB_OAUTH_COOKIE_SECRET||env.GITHUB_CLIENT_SECRET||''; if(!secret)return null; const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(secret)); return crypto.subtle.importKey('raw',hash,{name:'AES-GCM'},false,['encrypt']) }
async function workerEncryptOAuthToken(token,env) { const key=await workerOAuthKey(env); if(!key)throw new Error('OAuth cookie secret missing'); const iv=crypto.getRandomValues(new Uint8Array(12)); const enc=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},key,new TextEncoder().encode(token))); const tag=enc.slice(-16), body=enc.slice(0,-16), packed=new Uint8Array(28+body.length); packed.set(iv,0); packed.set(tag,12); packed.set(body,28); return workerB64(packed) }
async function handleWorkerGitHubOAuth(request,env) {
  const url=new URL(request.url)
  if(url.pathname==='/api/auth/github'&&request.method==='GET'){ const id=env.GITHUB_CLIENT_ID, secret=env.GITHUB_CLIENT_SECRET, redirect=env.GITHUB_REDIRECT_URI||url.origin+'/api/auth/github/callback'; if(!id||!secret)return new Response(JSON.stringify({ok:false,error:'GitHub OAuth is not configured.'}),{status:503,headers:{'content-type':'application/json'}}); const state=workerB64(crypto.getRandomValues(new Uint8Array(24))); const u=new URL('https://github.com/login/oauth/authorize'); u.searchParams.set('client_id',id); u.searchParams.set('redirect_uri',redirect); u.searchParams.set('scope','repo read:user'); u.searchParams.set('state',state); return new Response(null,{status:302,headers:{Location:u.toString(),'Set-Cookie':workerCookie(WORKER_OAUTH_STATE_COOKIE,state,{maxAge:600,path:'/api/auth/github',httpOnly:true,secure:true,sameSite:'Lax'})}}) }
  if(url.pathname==='/api/auth/github/callback'&&request.method==='GET'){ const code=url.searchParams.get('code'),state=url.searchParams.get('state'),saved=workerCookieMap(request)[WORKER_OAUTH_STATE_COOKIE]||'',clear=workerCookie(WORKER_OAUTH_STATE_COOKIE,'',{maxAge:0,path:'/api/auth/github',httpOnly:true,secure:true,sameSite:'Lax'}); if(!code||!state||!saved||state!==saved)return new Response('GitHub OAuth: invalid or expired authorization state.',{status:400,headers:{'Set-Cookie':clear}}); const id=env.GITHUB_CLIENT_ID,secret=env.GITHUB_CLIENT_SECRET,redirect=env.GITHUB_REDIRECT_URI||url.origin+'/api/auth/github/callback'; try { const r=await fetch('https://github.com/login/oauth/access_token',{method:'POST',headers:{Accept:'application/json','Content-Type':'application/json'},body:JSON.stringify({client_id:id,client_secret:secret,code,redirect_uri:redirect})}); const d=await r.json().catch(()=>({})); if(!r.ok||!d.access_token)return new Response('GitHub OAuth failed: '+(d.error_description||d.error||'token exchange failed'),{status:502,headers:{'Set-Cookie':clear}}); const enc=await workerEncryptOAuthToken(d.access_token,env); const headers=new Headers({Location:'/dz-agent/github?github=connected'}); headers.append('Set-Cookie',clear); headers.append('Set-Cookie',workerCookie(WORKER_OAUTH_TOKEN_COOKIE,enc,{maxAge:2592000,path:'/',httpOnly:true,secure:true,sameSite:'Lax'})); return new Response(null,{status:302,headers}) } catch(e){console.error('[Worker:github/oauth]',e?.message||e); return new Response('GitHub OAuth failed. Please try again.',{status:500,headers:{'Set-Cookie':clear}})} }
  if(url.pathname==='/api/auth/github/logout'&&request.method==='POST')return new Response(JSON.stringify({ok:true}),{headers:{'content-type':'application/json','Set-Cookie':workerCookie(WORKER_OAUTH_TOKEN_COOKIE,'',{maxAge:0,path:'/',httpOnly:true,secure:true,sameSite:'Lax'})}})
  return null
}
// ===== CHAT DIRECT (Worker-native, no server.js) =====
async function fetchChatDirect(request, env = {}) {
  const requestUrl = new URL(request.url)
  const oauthResponse = await handleWorkerGitHubOAuth(request, env)
  if (oauthResponse) return oauthResponse

  if (request.method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
      }
    })
  }
  try {
    const payload = await request.json()
    const messages = Array.isArray(payload?.messages) ? payload.messages : []
    if (!messages.length) {
      return new Response(JSON.stringify({ error: 'messages required' }), {
        status: 400, headers: {
        'content-type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
      }
      })
    }

    const lastUser = [...messages].reverse().find(m => m?.role === 'user')?.content?.trim() || ''
    const lower = lastUser.toLowerCase()

    // Deterministic identity answer must run before all static guards and AI
    // fallbacks; otherwise the live Worker can answer with a generic sentence.
    if (isWorkerDeveloperQuestion(lastUser)) {
      return new Response(JSON.stringify(WORKER_DEVELOPER_RESPONSE), {
        headers: {
          'content-type': 'application/json',
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type',
        },
      })
    }

    // Static guards
    if (/ما هي قدراتك|ما يمكنك|ماذا يمكنك/.test(lower)) {
      return new Response(JSON.stringify({ content: 'أنا DZ Agent — مساعد ذكي جزائري. أستطيع:\n- 💬 المحادثة والرد على الأسئلة\n- 🌤️ الطقس لجميع ولايات الجزائر\n- 🕌 مواقيت الصلاة\n- 📰 آخر الأخبار الجزائرية\n- 📺 تحميل فيديوهات يوتيوب\n- 📊 تحليل البيانات والرسوم\n- 🔍 البحث على الإنترنت\n- 📄 إنشاء وتعديل الملفات\n\nاطرح أي سؤال!', model: 'static-guard' }), {
        headers: {
        'content-type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
      }
      })
    }
    if (/من أنت/.test(lower)) {
      return new Response(JSON.stringify({ content: 'أنا DZ Agent، مساعد ذكي مصمم خصيصاً للمستخدمين الجزائريين. أعمل على توفير معلومات دقيقة وخدمات متنوعة.', model: 'static-guard' }), {
        headers: {
          'content-type': 'application/json',
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type',
        },
      })
    }

    // Weather intent
    if (/طقس|حرارة|أمطار|جو.*اليوم|تساقط|رياح|weather/i.test(lower)) {
      const cityMatch = lastUser.match(/(?:في|عند|مدينة|ولاية)\s+([\u0600-\u06FF]{2,}(?:\s+[\u0600-\u06FF]{2,})?)/)
      const city = cityMatch ? cityMatch[1].trim() : 'الجزائر'
      try {
        const weatherResult = await fetchWeatherDirect(new Request('https://dzagent.app/api/dz-agent/weather?city=' + encodeURIComponent(city)))
        const weatherData = await weatherResult.json()
        if (weatherData.status === 'ok') {
          const content = `## 🌤️ طقس ${weatherData.city}\n\n- **درجة الحرارة:** ${weatherData.temp}°C\n- **الشعور:** ${weatherData.feels_like}°C\n- **الحالة:** ${weatherData.condition}\n- **الرطوبة:** ${weatherData.humidity}%\n- **الرياح:** ${weatherData.wind} km/h\n\n> 📅 ${weatherData.fetchedAt ? new Date(weatherData.fetchedAt).toLocaleString('ar-DZ') : ''}`
          return new Response(JSON.stringify({ content, model: 'weather-api' }), {
            headers: {
        'content-type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
      }
          })
        }
      } catch (e) {
        console.warn('[Worker:Chat] Weather fetch failed:', e.message)
      }
    }

    // Prayer intent
    if (/صلاة|مواقيت|فجر|ظهر|عصر|مغرب|عشاء|أذان|prayer/i.test(lower)) {
      const cityMatch = lastUser.match(/(?:في|عند|مدينة|ولاية)\s+([\u0600-\u06FF]{2,}(?:\s+[\u0600-\u06FF]{2,})?)/)
      const city = cityMatch ? cityMatch[1].trim() : 'الجزائر'
      try {
        const prayerResult = await fetchPrayerDirect(new Request('https://dzagent.app/api/dz-agent/prayer?city=' + encodeURIComponent(city)))
        const prayerData = await prayerResult.json()
        if (prayerData.status === 'ok') {
          const times = Object.entries(prayerData.times).map(([name, time]) => `- **${name}:** ${time}`).join('\n')
          const content = `🕌 إليك مواقيت الصلاة لهذا اليوم في **${prayerData.city}**.\n\n📅 ${prayerData.date} · 🌙 ${prayerData.hijri} ${prayerData.hijriMonth}`
          return new Response(JSON.stringify({ content, model: 'prayer-api', prayerData }), {
            headers: {
        'content-type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
      }
          })
        }
      } catch (e) {
        console.warn('[Worker:Chat] Prayer fetch failed:', e.message)
      }
    }

    // Currency intent must run before News intent because 'اليوم' is also a news keyword.
    if (WORKER_CURRENCY_QUERY_RE.test(lower)) {
      try {
        const currencyData = await fetchWorkerCurrency()
        if (currencyData.status === 'live') {
          const usd = Number(currencyData.rates.USD)
          const eur = Number(currencyData.rates.EUR)
          const content = '## 💱 أسعار الصرف مقابل الدينار الجزائري\n\n- **الدولار الأمريكي:** ' + (1 / usd).toFixed(2) + ' دج\n- **اليورو:** ' + (1 / eur).toFixed(2) + ' دج\n\n> الأسعار تقريبية وتتغير حسب المصدر والسوق.'
          return new Response(JSON.stringify({ content, model: 'currency-api', currencyData }), { headers: {
            'content-type': 'application/json',
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type',
          }})
        }
        return new Response(JSON.stringify({ content: '⚠️ تعذر جلب أسعار الصرف حالياً. حاول بعد قليل.', model: 'currency-api', currencyData }), { headers: {
          'content-type': 'application/json',
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type',
        }})
      } catch (e) {
        console.warn('[Worker:Chat] Currency fetch failed:', e?.message || e)
      }
    }
    // Dedicated Arabic AI-news route must run before generic Algerian news.
    // Do not fall back to local headlines when the user explicitly asks about AI.
    if (isAiNewsIntent(lastUser)) {
      try {
        const aiNewsItems = await fetchAiNewsItems()
        if (aiNewsItems.length) {
          const answer = buildAiNewsAnswer(aiNewsItems, 10)
          return new Response(JSON.stringify({ ...answer, model: 'arabic-ai-news-rss' }), { headers: {
            'content-type': 'application/json; charset=utf-8',
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type',
          }})
        }
        return new Response(JSON.stringify({
          content: 'لم أعثر على أخبار ذكاء اصطناعي منشورة خلال الأيام السبعة الأخيرة في المصادر التقنية العربية المتاحة. لم أستبدلها بأخبار محلية أو أخبار عامة غير مرتبطة.',
          model: 'arabic-ai-news-rss',
          newsItems: [],
        }), { headers: {
          'content-type': 'application/json; charset=utf-8',
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type',
        }})
      } catch (e) {
        console.warn('[Worker:AI News] fetch failed:', e?.message || e)
        return new Response(JSON.stringify({
          content: 'تعذّر جلب أخبار الذكاء الاصطناعي من المصادر التقنية العربية حالياً. حاول مجدداً بعد قليل.',
          model: 'arabic-ai-news-rss',
          newsItems: [],
        }), { headers: {
          'content-type': 'application/json; charset=utf-8',
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type',
        }})
      }
    }

    // News intent
    if (isNewsDigestRequest(lastUser)) {
      try {
        const newsResult = await fetchNewsDirect(new Request('https://dzagent.app/api/dz-agent/news'))
        const newsData = await newsResult.json()
        if (newsData.items?.length) {
          const answer = buildNewsAnswer(newsData.items, 10)
          return new Response(JSON.stringify({ ...answer, model: 'news-api' }), {
            headers: {
        'content-type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
      }
          })
        }
      } catch (e) {
        console.warn('[Worker:Chat] News fetch failed:', e.message)
      }
    }

    // ── Restored DZ Maps / OpenStreetMap place search ─────────────────────
    // Preserve the original POI flow (e.g. "مسجد في عنابة") before AI so
    // place queries return the real OpenStreetMap/Leaflet map and POI list.
    try {
      const { handleMapQuery } = await import('../modules/dz-maps/index.js')
      const mapResult = await handleMapQuery(lastUser, payload?.userLocation || null)
      if (mapResult) {
        return new Response(JSON.stringify({
          content: mapResult.content,
          isMap: !!mapResult.isMap,
          mapHtml: mapResult.mapHtml || null,
          mapMeta: mapResult.mapMeta || null,
          mode: 'dz-maps',
        }), { headers: {
          'content-type': 'application/json',
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type',
        }})
      }
    } catch (e) {
      console.warn('[Worker:Maps] place/map interception failed:', e?.message || e)
    }

    // ── Restored deterministic Doctor Search fixed-answer flow ─────────────
    // Must run before static knowledge / live research / AI so the original
    // specialty → city conversation and structured doctor table are preserved.
    try {
      const doctorResponse = await handleWorkerDoctorSearch(messages, lastUser, payload?.userLocation || null)
      if (doctorResponse) {
        return new Response(JSON.stringify(doctorResponse), { headers: {
          'content-type': 'application/json',
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type',
        }})
      }
    } catch (e) {
      console.warn('[Worker:Chat] Doctor search interception failed:', e?.message || e)
    }

    // ── Orion Android App Finder — Worker production route ─────────────────
    // App intent wins over media-keyword matches: "an app to download videos"
    // is an app-store request, not a request to search for YouTube videos.
    const isOrionAndroidAppRequest = isAndroidAppSearchIntent(lastUser);
    if (isOrionAndroidAppRequest) {
      try {
        const orionResult = await searchOrionApps(lastUser, 8);
        const apps = orionResult?.apps || [];
        const content = apps.length
          ? 'وجدت ' + apps.length + ' تطبيقات مطابقة في كتالوج Orion Store. راجع الوصف والمصدر، ثم اضغط «تحميل التطبيق» لبدء التنزيل.'
          : 'لم أجد تطبيقاً مطابقاً بدرجة كافية في كتالوج Orion Store. صف لي الوظيفة المطلوبة بتفصيل أكثر، أو اذكر اسماً قريباً للتطبيق.';
        return new Response(JSON.stringify({
          content,
          model: 'orion-android-app-agent',
          richType: 'android-apps',
          apps,
          query: lastUser,
          _androidAppAgent: true,
          _bypassLLM: true,
        }), { headers: {
          'content-type': 'application/json',
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type',
        }});
      } catch (error) {
        console.error('[Worker:OrionAndroidAppAgent] search failed:', error?.message || error);
        return new Response(JSON.stringify({
          content: 'تعذر الاتصال بكتالوج Orion Store حالياً. حاول بعد قليل.',
          model: 'orion-android-app-agent',
          richType: 'android-apps',
          apps: [],
          query: lastUser,
          _androidAppAgent: true,
          _bypassLLM: true,
        }), { headers: {
          'content-type': 'application/json',
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type',
        }});
      }
    }

    // Explicit YouTube download requests are handled only after deterministic guards and Orion app search.
    // A bare YouTube URL continues through the existing YouTube Insight flow unchanged.
    try {
      const { extractYouTubeUrl, isYouTubeDownloadIntent, isValidYouTubeUrl } = await import('../lib/media/youtube-download.js')
      if (isYouTubeDownloadIntent(lastUser)) {
        const { lookupStaticFact } = await import('../lib/static-facts.js')
        const staticAnswer = lookupStaticFact(lastUser)
        if (staticAnswer) return new Response(JSON.stringify({ content: staticAnswer, model: 'static-fact', _static: true }), { headers: {
          'content-type': 'application/json', 'Access-Control-Allow-Origin': '*',
        }})
        const selectedUrl = extractYouTubeUrl(lastUser) || payload?.youtubeContext?.url || ''
        if (!selectedUrl) return new Response(JSON.stringify({
          content: 'أرسل رابط فيديو YouTube الذي تريد تنزيله، وسأعرض لك خياري الفيديو أو الصوت MP3.',
          model: 'youtube-download',
          richType: 'text',
        }), { headers: { 'content-type': 'application/json', 'Access-Control-Allow-Origin': '*' }})
        if (!isValidYouTubeUrl(selectedUrl)) return new Response(JSON.stringify({
          content: 'الرابط غير صالح. أرسل رابطاً مباشراً من youtube.com أو youtu.be.',
          model: 'youtube-download',
          richType: 'text',
        }), { headers: { 'content-type': 'application/json', 'Access-Control-Allow-Origin': '*' }})
        const context = payload?.youtubeContext || {}
        return new Response(JSON.stringify({
          content: 'اختر تنزيل الفيديو أو استخراج الصوت بصيغة MP3.',
          model: 'youtube-download',
          richType: 'media-download',
          mediaDownload: {
            url: selectedUrl,
            title: extractYouTubeUrl(lastUser) ? '' : String(context.title || '').slice(0, 180),
          },
        }), { headers: { 'content-type': 'application/json', 'Access-Control-Allow-Origin': '*' }})
      }
    } catch (error) {
      console.warn('[Worker:YouTubeDownload] intent routing failed:', error?.message || error)
    }

    // ── YouTube selected-video discussion path ─────────────────────────────
    // Keep the user's selected video as the source of truth, hydrate its
    // metadata/captions, and route follow-up questions back to that context.
    const explicitVideoDiscussion = /(?:حلل|حلّل|تحليل|ناقش|مناقشة|اشرح|شرح).*(?:الفيديو|هذا الفيديو|محتوى الفيديو)/i.test(lastUser);
    const freshVideoSearch = /(?:ابحث|بحث|جيبلي|عطيني|شوفلي|search|find).{0,32}(?:فيديو|فيديوهات|يوتيوب|يوتيب|youtube)|^(?:فيديو|فيديوهات|يوتيوب|يوتيب|youtube)\s+(?:عن|حول|بخصوص|for|about)/i.test(lastUser);
    const videoFollowUp = /[؟?]/.test(lastUser)
      || /^(?:ما|ماذا|من|متى|أين|اين|كيف|لماذا|علاش|واش|شكون|وقتاش|كيفاش)(?:\s|$)/i.test(lastUser)
      || /^(?:اشرح|لخص|لخّص|استخرج|وضح|وضّح|قارن|أكمل|اكمل)(?:\s|$)/i.test(lastUser);
    if (payload?.youtubeContext?.id && !freshVideoSearch && (explicitVideoDiscussion || videoFollowUp)) {
      try {
        const { handleVideoDiscussion } = await import('../modules/youtube_insight_module/controller.js');
        const youtubeAiGenerate = async ({ messages, max_tokens }) => {
          injectEnv(env);
          const { callAIRouter } = await import('../lib/ai-router/index.js');
          return callAIRouter(messages, {
            max_tokens: Math.min(Number(max_tokens) || 900, 4096),
            taskHint: 'retrieval',
          });
        };
        const discussion = await handleVideoDiscussion(
          payload.youtubeContext,
          lastUser,
          messages.slice(0, -1),
          youtubeAiGenerate,
          { renderMetadata: videoUrl => fetchRenderYouTubeMetadata(videoUrl, env) },
        );
        const ctx = payload.youtubeContext;
        const video = discussion?.video || ctx;
        const captionText = discussion?.captionText || video.captionText || null;
        return new Response(JSON.stringify({
          content: discussion?.reply || 'لم أتمكن من تحليل الفيديو الآن. حاول مرة أخرى.',
          model: 'youtube-insight',
          richType: 'youtube',
          youtubeFlow: 'url',
          youtubeVideo: {
            id: video.id || ctx.id,
            url: video.url || ctx.url || `https://www.youtube.com/watch?v=${ctx.id}`,
            title: /^(?:youtube(?:\.com)?|youtu\.be|يوتيوب|فيديو(?:\s+يوتيوب)?)$/i.test(String(video.title || ctx.title || '').trim()) ? 'عنوان الفيديو غير متاح' : (video.title || ctx.title || 'عنوان الفيديو غير متاح'),
            channel: video.channel || video.author || ctx.channel || '',
            duration: Number(video.duration || ctx.duration) || 0,
            views: Number(video.views || ctx.views) || 0,
            thumbnail: video.thumbnail || ctx.thumbnail || `https://i.ytimg.com/vi/${ctx.id}/hqdefault.jpg`,
            description: video.description || ctx.description || '',
            captionText,
            captionLang: discussion?.captionLang || (captionText ? 'ar' : undefined),
          },
          youtubeAnalysis: {
            ok: true,
            summary: discussion?.reply || '',
            captionAvailable: !!captionText,
          },
          youtubeSuggestions: discussion?.quickSuggestions || [],
          captionText,
          captionNote: discussion?.captionNote || null,
        }), { headers: {
          'content-type': 'application/json',
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type',
        }});
      } catch (e) {
        console.warn('[Worker:YouTubeDiscussion] selected-video path failed:', e?.message || e);
        const ctx = payload.youtubeContext;
        return new Response(JSON.stringify({
          content: 'تعذرت معالجة مناقشة الفيديو عبر مسار YouTube حالياً. لم أُحوّل الرابط إلى المحادثة العامة حتى لا أقدّم معلومات غير مستندة إلى الفيديو. حاول مجدداً بعد قليل.',
          model: 'youtube-insight',
          richType: 'youtube',
          youtubeFlow: 'discussion-error',
          youtubeVideo: {
            id: ctx.id,
            url: ctx.url || `https://www.youtube.com/watch?v=${ctx.id}`,
            title: /^(?:youtube(?:\.com)?|youtu\.be|يوتيوب|فيديو(?:\s+يوتيوب)?)$/i.test(String(ctx.title || '').trim()) ? 'عنوان الفيديو غير متاح' : (ctx.title || 'عنوان الفيديو غير متاح'),
            channel: ctx.channel || '',
            duration: Number(ctx.duration) || 0,
            views: Number(ctx.views) || 0,
            thumbnail: ctx.thumbnail || `https://i.ytimg.com/vi/${ctx.id}/hqdefault.jpg`,
            description: ctx.description || '',
          },
        }), { headers: {
          'content-type': 'application/json',
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type',
        }});
      }
    }

    // ── YouTube Insight direct path ───────────────────────────────────────
    // CI markers (literal): دروس\\s+.+ | تعليم\\s+.+
    // Keep video search/analysis out of the generic AI/research fallback.
    // This is intentionally Worker-native so production uses the same
    // YouTube Insight controller as the Vercel API routes.
    if (/(?:youtube|youtu\.be|يوتيوب|يوتيب|فيديو|فيديوهات|بالفيديو|ابحث عن فيديو|حلّل الفيديو|حلل الفيديو|اشرح لي الفيديو|شرح\s+(?:.*(?:فيديو|دروس|درس|أدوات|برنامج|برامج|فوتوشوب|photoshop|excel|word|برمجة|تعلم|تعليم))|دروس\s+.+|tutorials?|how\s+to\s+.+|تعلم\s+.+|تعليم\s+.+)/i.test(lastUser)) {
      try {
        const { handleYouTubeInput } = await import('../modules/youtube_insight_module/controller.js');
        const youtubeAiGenerate = async ({ messages, max_tokens }) => {
          injectEnv(env);
          const { callAIRouter } = await import('../lib/ai-router/index.js');
          return callAIRouter(messages, {
            max_tokens: Math.min(Number(max_tokens) || 1400, 4096),
            taskHint: 'retrieval',
          });
        };
        const { extractYouTubeUrl } = await import('../lib/media/youtube-download.js');
        const pastedYouTubeUrl = extractYouTubeUrl(lastUser);
        const remainingPrompt = pastedYouTubeUrl ? lastUser.replace(pastedYouTubeUrl, '').replace(/[\\s.,،؛!?؟()[\\]{}"'<>]/g, '') : lastUser;
        const linkOnlyRequest = !!pastedYouTubeUrl && remainingPrompt.length === 0;
        const renderMetadata = videoUrl => fetchRenderYouTubeMetadata(videoUrl, env);
        const yt = await handleYouTubeInput(linkOnlyRequest ? pastedYouTubeUrl : lastUser, {
          aiGenerate: youtubeAiGenerate,
          metadataOnly: linkOnlyRequest,
          renderMetadata,
        });
        return new Response(JSON.stringify({
          content: yt?.message || '',
          model: 'youtube-insight',
          richType: 'youtube',
          youtubeFlow: yt?.flow,
          youtubeVideo: yt?.video ? {
            id: yt.video.id,
            url: yt.video.url,
            title: yt.video.title,
            channel: yt.video.author || yt.video.channel || '',
            duration: yt.video.duration || 0,
            views: yt.video.views || 0,
            thumbnail: yt.video.thumbnail || '',
            description: yt.video.description || '',
            captionText: yt.captionText || null,
          } : undefined,
          youtubeResults: (yt?.results || []).map(v => ({
            id: v.id,
            url: v.url,
            title: v.title,
            channel: v.channel || '',
            duration: v.duration || 0,
            views: v.views || 0,
            thumbnail: v.thumbnail || '',
            description: v.description || '',
          })),
          youtubeAnalysis: yt?.analysis ? {
            ok: true,
            summary: yt.analysis.summary || '',
            captionAvailable: !!yt.captionText,
          } : undefined,
          youtubeSuggestions: yt?.suggestions || [],
          captionText: yt?.captionText || null,
          captionNote: yt?.captionNote || null,
        }), { headers: {
          'content-type': 'application/json',
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type',
        }});
      } catch (e) {
        console.warn('[Worker:YouTubeInsight] direct path failed:', e?.message || e);
        return new Response(JSON.stringify({
          content: 'تعذرت معالجة رابط أو طلب YouTube عبر المسار المتخصص حالياً. لم أُحوّله إلى المحادثة العامة حتى لا أعطيك رداً غير موثوق عن الفيديو. حاول مجدداً بعد قليل.',
          model: 'youtube-insight',
          richType: 'youtube',
          youtubeFlow: 'processing-error',
        }), { headers: {
          'content-type': 'application/json',
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type',
        }});
      }
    }

    // ── Static knowledge fast-path — إجابة فورية صحيحة بدون أي مزوّد ────────
    // يعمل حتى لو تعطلت كل خدمات الذكاء الاصطناعي (نفس قاعدة معرفة server.js).
    // مطابق مع lookupStaticFact: عواصم، حقائق جزائرية، معرفة إسلامية وعامة...
    const corsHeaders = {
      'content-type': 'application/json',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    }
    try {
      const staticAnswer = lookupStaticFact(lastUser)
      if (staticAnswer) {
        return new Response(JSON.stringify({ content: staticAnswer, model: 'static-fact', _static: true }), {
          headers: corsHeaders,
        })
      }
    } catch (e) {
      console.warn('[Worker:Chat] lookupStaticFact failed:', e.message)
    }

    // ── Football matchday: use the dedicated sports data pipeline before generic web search ──
    // This Worker route is the production entry point; do not let generic web search
    // replace a requested fixture list with unrelated historical football articles.
    let footballMatchdayRequested = /مباريات?\s*(?:اليوم|نهار اليوم)|ماتشات?\s*(?:اليوم|نهار اليوم)|لقاءات?\s*(?:اليوم)|today'?s?\s+(?:football\s+)?matches|matches\s+today|fixtures\s+today|matchs?\s+d['’]?aujourd['’]?hui|rencontres?\s+d['’]?aujourd['’]?hui/i.test(lastUser)
    try {
      if (footballMatchdayRequested) {
        const { buildFootballContext, detectFootballQueryType } = await import('../lib/football-context-builder.js')
        const footballIntent = detectFootballQueryType(lastUser)
      if (footballIntent.isTodayMatches) {
        const todayAlgiers = new Intl.DateTimeFormat('en-CA', {
          timeZone: 'Africa/Algiers', year: 'numeric', month: '2-digit', day: '2-digit',
        }).format(new Date())
        const footballContext = await buildFootballContext(lastUser, todayAlgiers)
        const matchRows = Array.isArray(footballContext?.matches) ? footballContext.matches : []
        const hasVerifiedMatches = matchRows.length > 0
        const fallbackContent = footballContext?.content ||
          'لم أتمكن من جلب جدول مباريات اليوم من مصادر رياضية قابلة للتحقق. لن أستبدل الجدول بمقالات تاريخية أو بمباريات من بطولة أخرى.'
        return new Response(JSON.stringify({
          content: fallbackContent,
          model: hasVerifiedMatches ? 'football-matchday-live' : 'football-matchday-unavailable',
          provider: footballContext?.source || 'multi-source-football',
          taskHint: 'realtime',
          _sportsAgent: true,
          matches: matchRows,
          sportsTitle: footballContext?.title || '⚽ مباريات اليوم',
          liveResearch: hasVerifiedMatches,
          sources: hasVerifiedMatches ? [{
            title: 'مصادر بيانات المباريات الرياضية',
            source: footballContext.source || 'Football data',
            url: 'https://github.com/oladeeayo/open-matchday',
            published: footballContext.fetchedAt,
          }] : [],
          fetchedAt: footballContext?.fetchedAt || new Date().toISOString(),
        }), { headers: corsHeaders })
      }
      }
    } catch (e) {
      console.warn('[Worker:Chat] Football matchday retrieval failed:', e?.message || e)
      if (footballMatchdayRequested) {
        return new Response(JSON.stringify({
          content: 'تعذّر الوصول إلى مصادر المباريات الحالية. لن أقدّم جدولاً تاريخياً أو نتائج غير متحققة.',
          model: 'football-matchday-unavailable',
          _sportsAgent: true,
          matches: [],
          liveResearch: false,
          sources: [],
        }), { headers: corsHeaders })
      }
    }

    // Social-link downloads are additive: all existing fixed/static answers,
    // specialist routes, YouTube handling, and sports answers have already run.
    // Protect the current-officeholder verifier before intercepting a social URL.
    try {
      const { isCurrentOfficeholderQuery } = await import('../lib/worker-live-search.js')
      const protectsOfficeholder = isCurrentOfficeholderQuery(lastUser)
      if (!protectsOfficeholder) {
        const { extractNadirSocialLink, shouldOfferNadirSocialDownload } =
          await import('../lib/media/nadir-social-downloader.js')
        if (shouldOfferNadirSocialDownload(lastUser)) {
          const mediaLink = extractNadirSocialLink(lastUser)
          if (mediaLink) {
            const labels = { facebook: 'Facebook', tiktok: 'TikTok', instagram: 'Instagram', pinterest: 'Pinterest' }
            return new Response(JSON.stringify({
              content: 'تم التعرف على رابط ' + labels[mediaLink.platform] + '. اضغط «تنزيل الفيديو» لبدء التحميل.',
              model: 'nadir-social-download',
              richType: 'media-download',
              mediaDownload: { url: mediaLink.url, platform: mediaLink.platform },
            }), { headers: corsHeaders })
          }
        }
      }
    } catch (error) {
      console.warn('[Worker:NadirSocialDownload] chat routing failed:', error?.message || error)
    }

    let liveSearchFallbackNotice = false;

    // ── LIVE RESEARCH BRAIN — only after static knowledge ──────────────────
    // Existing fixed/static answers above are intentionally untouched.
    // Time-sensitive, explicit-search, and current-information questions are
    // researched live via LangSearch first, with SearXNG and news RSS fallbacks,
    // then grounded by the existing AI Router.
    try {
      const { liveResearch, isNewsEventQuestion, isCurrentOfficeholderQuery, parseCurrentOfficeholderIntent, buildCurrentOfficeholderPrompt, officeholderAnswerMentionsCandidate, buildVerifiedOfficeholderFallback } = await import('../lib/worker-live-search.js')
      const requiresCurrentOfficeholderVerification = isCurrentOfficeholderQuery(lastUser)
      const dynamicIntent = requiresCurrentOfficeholderVerification ? null : await buildDynamicIntentContext(lastUser, messages.slice(0, -1))
      const research = await liveResearch(lastUser, env, { maxResults: 8, privateChat: payload?.privateChat === true || payload?.privateSession === true })
      if (!research?.context && !requiresCurrentOfficeholderVerification) {
        const { detectLiveResearchNeed } = await import('../lib/worker-live-search.js')
        liveSearchFallbackNotice = detectLiveResearchNeed(lastUser).search === true
      }
      if (requiresCurrentOfficeholderVerification && research?.officeholder?.needsCountryClarification) {
        return new Response(JSON.stringify({
          content: 'أي دولة تقصد؟ حدّد الدولة حتى أتحقق من شاغل المنصب الحالي بدقة.',
          model: 'current-officeholder-clarification',
          liveResearch: false,
          sources: [],
        }), { headers: corsHeaders })
      }
      if (requiresCurrentOfficeholderVerification && research?.officeholder?.verified) {
        const officeholderPrompt = buildCurrentOfficeholderPrompt(lastUser, research.officeholder, research.context)
        const officeholderResult = await callResearchRouter([
          { role: 'system', content: officeholderPrompt },
          { role: 'user', content: lastUser },
        ], { ...payload, _env: env })
        const generatedAnswer = officeholderResult?.model === 'last-resort' ? '' : String(officeholderResult?.content || '').trim()
        const isRefusal = /لم أتمكن من التحقق|لا أستطيع التحقق|cannot verify|unable to verify|not verified/i.test(generatedAnswer)
        const answer = generatedAnswer && !isRefusal && officeholderAnswerMentionsCandidate(generatedAnswer, research.officeholder)
          ? generatedAnswer
          : buildVerifiedOfficeholderFallback(research.officeholder, research.verifiedAt, research.officeholder.evidence)
        return new Response(JSON.stringify({
          content: answer,
          model: officeholderResult?.model || 'current-officeholder-verified',
          provider: officeholderResult?.model?.split(':')[0] || 'verified-retrieval',
          requestId: officeholderResult?.requestId,
          taskHint: 'retrieval',
          liveResearch: true,
          verifiedAt: research.verifiedAt,
          sources: research.sources,
          researchAudit: research.researchAudit || null,
        }), { headers: corsHeaders })
      }
      if (research?.context && (!requiresCurrentOfficeholderVerification || research.hasAuthoritativeEvidence)) {
        const evidenceAudit = requiresCurrentOfficeholderVerification
          ? null
          : auditResearchEvidence({ sources: research.sources || [], context: research.context });
        const policy = [
          'أنت DZ Agent. أجب عن سؤال المستخدم اعتماداً على سياق البحث الحي المرفق.',
          ...(research.newsResearch ? [
            'هذا سؤال عن حدث أو خبر آني. لخّص ما حدث مباشرةً، وميّز بين الوقائع المؤكدة والتقارير الأولية أو المتضاربة.',
            'استخدم نتائج الأخبار الحديثة داخل [LIVE_NEWS_RESEARCH] فقط لإثبات تفاصيل الحدث. اذكر تاريخ النشر والجهة الناشرة عند الحاجة، ولا تعرض عنواناً على أنه حقيقة مؤكدة دون دعم من محتوى المصدر.',
            'إذا كانت النتائج مجرد عناوين بلا تفاصيل كافية، صرّح بذلك بوضوح ولا تستنتج تفاصيل غير موجودة. إذا اختلفت الروايات، اشرح الاختلاف.',
          ] : []),
          research.newsResearch
            ? 'للمعلومات المتغيرة استخدم المصادر الموجودة في [LIVE_NEWS_RESEARCH] فقط.'
            : 'للمعلومات المتغيرة استخدم المصادر الموجودة في [LIVE_WEB_RESEARCH] فقط.',
          'لا تكتب روابط أو قائمة مراجع داخل نص الإجابة؛ أرسل المصادر في حقل sources لتظهر كأيقونات قابلة للمعاينة أسفل الإجابة.',
          'إذا كانت المصادر متعارضة، وضّح التعارض والتاريخ بدلاً من التخمين.',
          'إذا لم تتضمن النتائج أي مصدر مصنف موثوقاً أو رسمياً، فلا تجزم بالخبر؛ وضّح أن النتائج غير كافية وأنها تحتاج إلى تأكيد مستقل.',
          'قارن بين المصادر المستقلة عند توفرها، ولا تعتبر نسخ الخبر نفسه من مواقع متعددة تأييداً مستقلاً.',
          'افصل بين الحقائق المدعومة بالمصادر والاستنتاجات، واذكر حدود الأدلة عندما تكون التغطية ضعيفة.',
          'لا تبالغ في درجة اليقين؛ إذا لم تكفِ الأدلة فصرّح بذلك بدلاً من ملء الفراغ بالتخمين.',
          ...(evidenceAudit ? [buildEvidencePolicy(evidenceAudit)] : []),
          ...(dynamicIntent?.prompt ? [dynamicIntent.prompt] : []),
          'لا تغيّر أسلوب DZ Agent أو الإجابات الثابتة؛ هذا المسار مخصص فقط للأسئلة التي تحتاج بحثاً حياً.',
        ]
        if (requiresCurrentOfficeholderVerification) {
          policy.push(
            'هذا سؤال عن شاغل منصب حالي: لا تجب من معلومات التدريب أو الذاكرة الدلالية.',
            'اعتمد أولاً على دليل رسمي يثبت شغل المنصب الآن، وادعمه بمصدر مستقل موثوق عند توفره.',
            'لا تخلط بين الرئيس/المسؤول السابق والحالي، ولا بين الفوز بالانتخابات وتولي المنصب فعلياً.',
            'اذكر تاريخ التحقق فقط داخل النص. لا تضع روابط أو قائمة مراجع في النص؛ ستظهر المصادر كأيقونات منفصلة أسفل الإجابة. إذا لم يتوفر دليل حديث كافٍ أو اختلفت المصادر، قل إنك لم تتمكن من التحقق ولا تستنتج اسماً.',
          )
        }
        const researchMessages = [
          { role: 'system', content: policy.join('\n') },
          { role: 'user', content: lastUser },
          { role: 'system', content: research.context },
        ]
        const researchResult = await callResearchRouter(researchMessages, { ...payload, _env: env })
        if (researchResult?.content && researchResult.model !== 'last-resort') {
          return new Response(JSON.stringify({
            content: researchResult.content.trim(),
            model: researchResult.model,
            provider: researchResult.model?.split(':')[0] || 'ai-router',
            requestId: researchResult.requestId,
            taskHint: 'retrieval',
            liveResearch: true,
            newsResearch: !!research.newsResearch,
            sources: research.sources,
            researchAudit: research.researchAudit || null,
            evidenceAudit: evidenceAudit || undefined,
          }), { headers: corsHeaders })
        }
      }
      if (research?.context && !requiresCurrentOfficeholderVerification) liveSearchFallbackNotice = true;
      if (isNewsEventQuestion(lastUser) && !research?.context) {
        // Continue through the ordinary generator, but explicitly mark that no
        // current evidence was available; the final answer must not invent news.
        liveSearchFallbackNotice = true;
      }
      // A current officeholder must never fall through to stale model knowledge.
      // This guard is deliberately AFTER lookupStaticFact above, preserving every
      // developer-programmed/static answer exactly as it currently behaves.
      if (requiresCurrentOfficeholderVerification) {
        return new Response(JSON.stringify({
          content: 'لم أتمكن من التحقق من شاغل المنصب الحالي من مصدر حديث وموثوق الآن؛ لذلك لن أخمّن أو أستخدم معلومة قديمة.',
          model: 'current-officeholder-unverified',
          liveResearch: false,
          sources: research?.sources || [],
          diagnostics: research?.diagnostics || null,
          researchAudit: research?.researchAudit || null,
        }), { headers: corsHeaders })
      }
    } catch (e) {
      console.warn('[Worker:Chat] Live research failed:', e?.message || e)
      try { const { detectLiveResearchNeed } = await import('../lib/worker-live-search.js'); liveSearchFallbackNotice = detectLiveResearchNeed(lastUser).search === true } catch {}
      try {
        const { isCurrentOfficeholderQuery, parseCurrentOfficeholderIntent } = await import('../lib/worker-live-search.js')
        if (isCurrentOfficeholderQuery(lastUser)) {
          const officeholderIntent = parseCurrentOfficeholderIntent(lastUser)
          if (officeholderIntent.needsCountryClarification) {
            return new Response(JSON.stringify({ content: 'أي دولة تقصد؟ حدّد الدولة حتى أتحقق من شاغل المنصب الحالي بدقة.', model: 'current-officeholder-clarification', liveResearch: false, sources: [] }), { headers: corsHeaders })
          }
          return new Response(JSON.stringify({
            content: 'تعذّر التحقق من شاغل المنصب الحالي بسبب تعذّر البحث الحي. لن أقدّم اسماً من الذاكرة قد يكون قديماً.',
            model: 'current-officeholder-unverified',
            liveResearch: false,
            sources: [],
            diagnostics: { failureStage: 'live_research_exception' },
          }), { headers: corsHeaders })
        }
      } catch {}
    }


    // ── SHARED AI ROUTER — single source of truth for provider fallback ──
    // The direct Worker route used to bypass lib/ai-router and only try
    // Pollinations. That caused ordinary questions to fail whenever
    // Pollinations was unavailable, even when Groq/Gemini/OpenRouter keys
    // were configured. Reuse the same capability-aware router as server.js.
    try {
      injectEnv(env)
      const { callAIRouter } = await import('../lib/ai-router/index.js')
      // Reached only after all deterministic/programmed Worker answers and agents returned.
      const dynamicIntent = await buildDynamicIntentContext(lastUser, messages.slice(0, -1))
      const routerResult = await callAIRouter(
        [
          { role: 'system', content: (liveSearchFallbackNotice ? 'تنبيه: تعذّر البحث الفوري أو لم تتوفر مصادر حديثة في هذه المحاولة. إذا كان السؤال عن حدث آني فلا تخمّن تفاصيله ولا تنسب خبراً إلى مصدر؛ صرّح بتعذّر التحقق. أجب من المعرفة العامة فقط عند ملاءمتها، واذكر بوضوح أن الإجابة غير مدعومة ببحث حي.\\n\\n' : '') + 'أنت DZ Agent — مساعد ذكاء اصطناعي جزائري متعدد المهام. أجب بالعربية الفصحى أو الجزائرية حسب لغة المستخدم، ويمكنك استخدام الفرنسية أو الإنجليزية عند الحاجة. كن دقيقاً ومفيداً ومباشراً.' },
          ...(dynamicIntent.prompt ? [{ role: 'system', content: dynamicIntent.prompt }] : []),
          ...messages,
        ],
        {
          max_tokens: Math.min(Number(payload?.max_tokens) || 2000, 8192),
          taskHint: payload?.taskHint || 'general',
        }
      )
      if (routerResult?.content && routerResult.model !== 'last-resort') {
        return new Response(JSON.stringify({
          content: routerResult.content.trim(),
          model: routerResult.model,
          provider: routerResult.model?.split(':')[0] || 'ai-router',
          requestId: routerResult.requestId,
          taskHint: routerResult.taskHint,
        }), { headers: corsHeaders })
      }
    } catch (e) {
      console.warn('[Worker:Chat] Shared AI router failed; continuing to keyless fallbacks:', e?.message)
    }

        // ── AI PROVIDER FALLBACK CHAIN ──────────────────────────────────────
    // Try multiple free AI providers. Each one has a timeout and if it
    // fails we move to the next. The last resort is a keyword-based
    // Arabic helper so users never see a blank error.
    const systemPrompt = 'أنت DZ Agent — مساعد ذكي جزائري متعدد المهام. تحدث بالعربية الفصحى أو الجزائرية حسب سؤال المستخدم. أجب بشكل مفيد، دقيق، ومختصر.'

    // 1) Pollinations text.pollinations.ai (verified working, free, no key)
    try {
      const polResp = await fetch('https://text.pollinations.ai/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'openai',
          messages: [
            { role: 'system', content: systemPrompt },
            ...messages
          ],
          seed: Math.floor(Math.random() * 999999),
          private: true,
        }),
        signal: (() => { const ctrl = new AbortController(); const tid = setTimeout(() => ctrl.abort(), 30000); return ctrl.signal })()
      })
      if (polResp.ok) {
        const polData = await polResp.json()
        const reply = polData.choices?.[0]?.message?.content || polData.content || ''
        if (reply && reply.trim().length > 5) {
          return new Response(JSON.stringify({ content: reply.trim(), model: 'pollinations' }), { headers: corsHeaders })
        }
      } else {
        console.warn('[Worker:Chat] Pollinations status:', polResp.status)
      }
    } catch (e) {
      console.warn('[Worker:Chat] Pollinations failed:', e.message)
    }

    // 2) Pollinations gen endpoint (new API, key from Worker env if available)
    try {
      const polKey = env?.POLLINATIONS_API_KEY || env?.POLLI_API_KEY || ''
      const polHeaders = { 'Content-Type': 'application/json' }
      if (polKey) polHeaders['Authorization'] = `Bearer ${polKey}`
      const polResp = await fetch('https://gen.pollinations.ai/openai/v1/chat/completions', {
        method: 'POST',
        headers: polHeaders,
        body: JSON.stringify({
          model: 'openai/gpt-4.1-nano',
          messages: [{ role: 'system', content: systemPrompt }, ...messages],
          temperature: 0.7,
          max_tokens: 1024,
        }),
        signal: (() => { const ctrl = new AbortController(); const tid = setTimeout(() => ctrl.abort(), 20000); return ctrl.signal })()
      })
      if (polResp.ok) {
        const polData = await polResp.json()
        const reply = polData.choices?.[0]?.message?.content || polData.content || ''
        if (reply && reply.trim().length > 5) {
          return new Response(JSON.stringify({ content: reply.trim(), model: 'pollinations-gen' }), { headers: corsHeaders })
        }
      }
    } catch (e) {
      console.warn('[Worker:Chat] Pollinations gen failed:', e.message)
    }

    // 3) Last resort: smart keyword-based Arabic helper
    const lastMsg = lastUser
    let smartReply = ''
    if (/مرحبا|السلام|أهلا|هاي|hey|hello/i.test(lastMsg)) {
      smartReply = 'مرحباً! 👋 أنا DZ Agent، مساعدك الذكي الجزائري. كيف يمكنني مساعدتك اليوم؟\n\nيمكنني:\n- 🌤️ إخبارك بالطقس في أي ولاية\n- 🕌 مواقيت الصلاة\n- 📰 آخر الأخبار\n- ❓ الإجابة على أسئلتك المتنوعة\n\nاطرح سؤالك!'
    } else if (/شكر|ممتاز|أحسنت|رائع/i.test(lastMsg)) {
      smartReply = 'العفو! 😊 سعيد بمساعدتك. هل تحتاج أي شيء آخر؟'
    } else if (/كم.*الساعة|الوقت|توق/i.test(lastMsg)) {
      smartReply = `الساعة الآن: ${new Date().toLocaleTimeString('ar-DZ', { timeZone: 'Africa/Algiers' })}\nالتاريخ: ${new Date().toLocaleDateString('ar-DZ', { timeZone: 'Africa/Algiers' })}`
    } else {
      // Never expose provider failure as the answer. Give a useful local answer
      // for common general-knowledge questions even when every remote provider fails.
      const q = normalizeWorkerQuery(lastMsg)
      if (/سكان\s+(العالم|الارض)|عدد\s+سكان\s+(العالم|الارض)|world\s+population/.test(q)) {
        smartReply = '🌍 يبلغ عدد سكان العالم نحو **8.2 مليار نسمة** وفق تقديرات الأمم المتحدة لعام 2024، ويتغير العدد باستمرار بسبب الولادات والوفيات والهجرة.'
      } else if (/ما\s+هو|ما\s+هي|من\s+هو|كم\s+عدد|كيف|لماذا|what|who|how|why|which|combien/i.test(lastMsg)) {
        smartReply = 'أفهم سؤالك، لكن خدمة الذكاء الاصطناعي تواجه مشكلة مؤقتة. سأحاول الإجابة من قاعدة المعرفة المحلية إن كانت المعلومة متاحة، أو يمكنك إعادة المحاولة بعد لحظات.'
      } else {
        smartReply = 'تعذر الوصول إلى مزود الذكاء الاصطناعي مؤقتاً. جرّب مرة أخرى بعد لحظات.'
      }
    }
    return new Response(JSON.stringify({ content: smartReply, model: 'smart-fallback' }), { headers: corsHeaders })
  } catch (err) {
    console.error('[Worker:Chat] Error:', err)
    return new Response(JSON.stringify({ error: 'Server error', message: err.message, stack: err.stack?.split("\\n").slice(0, 10).join("\\n") }), {
      status: 500, headers: {
        'content-type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
      }
    })
  }
}


// ===== NEWS DIRECT (Worker-native, no server.js) =====
const WORKER_NEWS_CACHE = { data: null, ts: 0 }
const WORKER_NEWS_TTL = 3 * 60 * 1000
const WORKER_NEWS_STALE_TTL = 6 * 60 * 60 * 1000

// Strict Algerian-publisher allowlist for the Algeria news card.
// Google News is only an RSS transport; each query is locked to one Algerian publisher domain.
// No pan-Arab, international, or generic "Algeria" search feeds are allowed here.
const WORKER_NEWS_FEEDS_STANDALONE = [
  // Direct publisher feeds first. Google News is only a publisher-scoped fallback.
  { name: 'وكالة الأنباء الجزائرية APS', url: 'https://www.aps.dz/?format=feed&type=rss', kind: 'direct' },
  { name: 'وكالة الأنباء الجزائرية APS', url: 'https://www.aps.dz/ar/feed', kind: 'direct' },
  { name: 'إذاعة الجزائر', url: 'https://news.radioalgerie.dz/ar/rss.xml', kind: 'direct' },
  { name: 'الشروق أونلاين', url: 'https://www.echoroukonline.com/feed', kind: 'direct' },
  { name: 'النهار أونلاين', url: 'https://www.ennaharonline.com/feed/', kind: 'direct' },
  { name: 'الخبر', url: 'https://www.elkhabar.com/rss', kind: 'direct' },
  { name: 'البلاد', url: 'https://www.elbilad.net/rss', kind: 'direct' },
  { name: 'الشروق أونلاين', url: 'https://news.google.com/rss/search?q=site%3Aechoroukonline.com&hl=ar&gl=DZ&ceid=DZ:ar&sort=date', kind: 'fallback' },
  { name: 'النهار أونلاين', url: 'https://news.google.com/rss/search?q=site%3Aennaharonline.com&hl=ar&gl=DZ&ceid=DZ:ar&sort=date', kind: 'fallback' },
  { name: 'الخبر', url: 'https://news.google.com/rss/search?q=site%3Aelkhabar.com&hl=ar&gl=DZ&ceid=DZ:ar&sort=date', kind: 'fallback' },
  { name: 'البلاد', url: 'https://news.google.com/rss/search?q=site%3Aelbilad.net&hl=ar&gl=DZ&ceid=DZ:ar&sort=date', kind: 'fallback' },
  { name: 'وكالة الأنباء الجزائرية APS', url: 'https://news.google.com/rss/search?q=site%3Aaps.dz&hl=ar&gl=DZ&ceid=DZ:ar&sort=date', kind: 'fallback' },
  { name: 'إذاعة الجزائر', url: 'https://news.google.com/rss/search?q=site%3Aradioalgerie.dz&hl=ar&gl=DZ&ceid=DZ:ar&sort=date', kind: 'fallback' },
  { name: 'التلفزيون الجزائري ENTV', url: 'https://news.google.com/rss/search?q=site%3Aentv.dz%2Far+OR+site%3Anews.entv.dz%2Far&hl=ar&gl=DZ&ceid=DZ:ar&sort=date', kind: 'fallback' },
  { name: 'قناة AL24 News', url: 'https://news.google.com/rss/search?q=site%3Aal24news.dz&hl=ar&gl=DZ&ceid=DZ:ar&sort=date', kind: 'fallback' },
  { name: 'قناة الحياة TV', url: 'https://news.google.com/rss/search?q=site%3Aelhayat.dz&hl=ar&gl=DZ&ceid=DZ:ar&sort=date', kind: 'fallback' },
  { name: 'جريدة الشعب', url: 'https://news.google.com/rss/search?q=site%3Aech-chaab.com&hl=ar&gl=DZ&ceid=DZ:ar&sort=date', kind: 'fallback' },
  { name: 'جريدة الجمهورية', url: 'https://news.google.com/rss/search?q=site%3Aeldjoumhouria.dz&hl=ar&gl=DZ&ceid=DZ:ar&sort=date', kind: 'fallback' },
  { name: 'قناة الوطنية TV', url: 'https://news.google.com/rss/search?q=site%3Aelwataniatv.dz&hl=ar&gl=DZ&ceid=DZ:ar&sort=date', kind: 'fallback' },
  { name: 'الفجر TV', url: 'https://news.google.com/rss/search?q=site%3Aelfadjr.dz.tv&hl=ar&gl=DZ&ceid=DZ:ar&sort=date', kind: 'fallback' },
  { name: 'الفجر', url: 'https://news.google.com/rss/search?q=site%3Aal-fadjr.com&hl=ar&gl=DZ&ceid=DZ:ar&sort=date', kind: 'fallback' },
  { name: 'المساء', url: 'https://news.google.com/rss/search?q=site%3Aelmassa.dz&hl=ar&gl=DZ&ceid=DZ:ar&sort=date', kind: 'fallback' },
  { name: 'الحياة', url: 'https://news.google.com/rss/search?q=site%3Aelhayat-dz.com&hl=ar&gl=DZ&ceid=DZ:ar&sort=date', kind: 'fallback' },
  { name: 'الجزائر 360', url: 'https://news.google.com/rss/search?q=site%3Aalgerie360.com&hl=ar&gl=DZ&ceid=DZ:ar&sort=date', kind: 'fallback' },
]

const WORKER_NEWS_CACHE_KEY = new Request('https://dzagent.app/__internal-cache/dz-news-v4')
const WORKER_NEWS_ARTICLE_CACHE = new Map()

async function readPersistentWorkerNews() {
  try {
    if (typeof caches === 'undefined' || !caches.default) return null
    const response = await caches.default.match(WORKER_NEWS_CACHE_KEY)
    if (!response) return null
    const payload = await response.json()
    return Array.isArray(payload?.items) && payload.items.length ? payload : null
  } catch {
    return null
  }
}

async function writePersistentWorkerNews(payload) {
  try {
    if (typeof caches === 'undefined' || !caches.default || !payload?.items?.length) return
    await caches.default.put(WORKER_NEWS_CACHE_KEY, new Response(JSON.stringify(payload), {
      headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, max-age=21600' },
    }))
  } catch (error) {
    console.warn('[Worker:News] persistent cache write failed:', error?.message || error)
  }
}

let WORKER_NEWS_REFRESH_PROMISE = null

function workerNewsResponse(payload, cacheControl = 'public, max-age=45, s-maxage=90, stale-while-revalidate=180') {
  return new Response(JSON.stringify(payload), {
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': cacheControl,
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  })
}

async function refreshWorkerNews() {
  if (WORKER_NEWS_REFRESH_PROMISE) return WORKER_NEWS_REFRESH_PROMISE
  WORKER_NEWS_REFRESH_PROMISE = (async () => {
    // Each source has its own short deadline; one slow newspaper never blocks the rest.
    const settled = await Promise.allSettled(WORKER_NEWS_FEEDS_STANDALONE.map(async feed => {
      const response = await fetch(feed.url, {
        headers: {
          Accept: 'application/rss+xml, application/atom+xml, application/xml, text/xml;q=0.9, */*;q=0.8',
          'User-Agent': 'DZ-Agent-Worker/3.0 (+https://dzagent.app)',
        },
        signal: AbortSignal.timeout(4200),
      })
      if (!response.ok) throw new Error('HTTP ' + response.status)
      const xml = await response.text()
      if (!xml || xml.length < 40 || xml.length > 1500000 || /<html[\s>]/i.test(xml.slice(0, 500)) || !/<(?:item|entry)\b/i.test(xml)) {
        throw new Error('Invalid RSS/XML response')
      }
      const parsed = parseWorkerRss(xml, feed.name, 15)
      if (!parsed.length) throw new Error('Feed contains no usable entries')
      return parsed.map(item => ({
        ...item,
        sourceUrl: item.sourceUrl && isAllowedNewsArticleUrl(item.sourceUrl) ? item.sourceUrl : '',
        sourceKind: feed.kind,
      }))
    }))

    const rawItems = settled.flatMap(result => result.status === 'fulfilled' ? result.value : [])
    const items = dedupeWorkerNews(rawItems)
      .sort((a, b) => (Date.parse(b.pubDate || '') || 0) - (Date.parse(a.pubDate || '') || 0))
      .slice(0, 60)

    const successfulSources = [...new Set(settled.flatMap((result, index) =>
      result.status === 'fulfilled' && result.value.length ? [WORKER_NEWS_FEEDS_STANDALONE[index].name] : []))]
    const failedSources = [...new Set(settled.flatMap((result, index) =>
      result.status === 'rejected' ? [WORKER_NEWS_FEEDS_STANDALONE[index].name] : []))]
      .filter(name => !successfulSources.includes(name))
    const payload = {
      items,
      total: items.length,
      sources: successfulSources,
      failedSources,
      generatedAt: new Date().toISOString(),
      status: items.length ? 'ok' : 'unavailable',
    }

    // A partial failure is normal. Never replace a good snapshot with an empty result.
    if (items.length) {
      WORKER_NEWS_CACHE.data = payload
      WORKER_NEWS_CACHE.ts = Date.now()
      await writePersistentWorkerNews(payload)
    }
    return payload
  })().finally(() => { WORKER_NEWS_REFRESH_PROMISE = null })
  return WORKER_NEWS_REFRESH_PROMISE
}

async function fetchNewsDirect(request, ctx) {
  const requestUrl = new URL(request.url)
  if (request.method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
      },
    })
  }

  const now = Date.now()
  const bypassCache = requestUrl.searchParams.get('refresh') === '1'
  const requestedLimit = Number.parseInt(requestUrl.searchParams.get('limit') || '20', 10)
  const limit = Math.max(1, Math.min(40, Number.isFinite(requestedLimit) ? requestedLimit : 20))
  let cached = WORKER_NEWS_CACHE.data
  if (!cached?.items?.length) {
    const persistent = await readPersistentWorkerNews()
    if (persistent?.items?.length) {
      WORKER_NEWS_CACHE.data = persistent
      WORKER_NEWS_CACHE.ts = Date.parse(persistent.generatedAt || '') || now
      cached = persistent
    }
  }
  const cacheAge = cached ? now - WORKER_NEWS_CACHE.ts : Number.POSITIVE_INFINITY

  if (!bypassCache && cached?.items?.length && cacheAge < WORKER_NEWS_TTL) {
    return workerNewsResponse({ ...cached, items: cached.items.slice(0, limit), cached: true })
  }

  // Serve the last good snapshot immediately while refreshing it in the background.
  if (!bypassCache && cached?.items?.length && cacheAge < WORKER_NEWS_STALE_TTL) {
    if (ctx?.waitUntil) ctx.waitUntil(refreshWorkerNews().catch(error => console.warn('[Worker:News] background refresh failed:', error?.message || error)))
    return workerNewsResponse({ ...cached, items: cached.items.slice(0, limit), cached: true, stale: true },
      'public, max-age=20, s-maxage=45, stale-while-revalidate=240')
  }

  try {
    const fresh = await refreshWorkerNews()
    if (fresh.items.length) {
      return workerNewsResponse({ ...fresh, items: fresh.items.slice(0, limit), cached: false })
    }
    if (WORKER_NEWS_CACHE.data?.items?.length) {
      const lastGood = WORKER_NEWS_CACHE.data
      return workerNewsResponse({ ...lastGood, items: lastGood.items.slice(0, limit), cached: true, stale: true },
        'public, max-age=20, s-maxage=45, stale-while-revalidate=240')
    }
    return workerNewsResponse({
      ...fresh,
      items: [],
      message: 'مصادر الأخبار لم تُرجع عناوين صالحة حالياً. أعد المحاولة بعد قليل.',
    }, 'no-store')
  } catch (error) {
    console.error('[Worker:News] refresh failed:', error?.message || error)
    if (WORKER_NEWS_CACHE.data?.items?.length) {
      const lastGood = WORKER_NEWS_CACHE.data
      return workerNewsResponse({ ...lastGood, items: lastGood.items.slice(0, limit), cached: true, stale: true },
        'public, max-age=20, s-maxage=45, stale-while-revalidate=240')
    }
    return workerNewsResponse({
      items: [],
      total: 0,
      status: 'unavailable',
      error: 'تعذّر الوصول إلى مصادر الأخبار حالياً',
      generatedAt: new Date().toISOString(),
    }, 'no-store')
  }
}


async function fetchNewsArticleDirect(request) {
  const requestUrl = new URL(request.url)
  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    } })
  }
  const articleUrl = requestUrl.searchParams.get('url') || ''
  if (!isAllowedNewsArticleUrl(articleUrl)) {
    return workerNewsResponse({ error: 'رابط المقال غير تابع لمصدر إخباري معتمد' }, 'no-store')
  }

  const memoryCached = WORKER_NEWS_ARTICLE_CACHE.get(articleUrl)
  if (memoryCached && Date.now() - memoryCached.ts < 30 * 60 * 1000) {
    return workerNewsResponse(memoryCached.payload, 'public, max-age=300, s-maxage=900')
  }

  try {
    const response = await fetch(articleUrl, {
      headers: {
        Accept: 'text/html,application/xhtml+xml;q=0.9,*/*;q=0.8',
        'User-Agent': 'Mozilla/5.0 (compatible; DZ-Agent-News/3.0; +https://dzagent.app)',
      },
      redirect: 'follow',
      signal: AbortSignal.timeout(6500),
    })
    if (!response.ok) throw new Error('HTTP ' + response.status)
    const finalUrl = response.url || articleUrl
    if (!isAllowedNewsArticleUrl(finalUrl)) throw new Error('Publisher redirect is outside the allowlist')
    const contentType = response.headers.get('content-type') || ''
    if (contentType && !/html|xhtml/i.test(contentType)) throw new Error('Article response is not HTML')
    const html = await response.text()
    if (!html || html.length > 2500000) throw new Error('Article HTML is empty or too large')

    const article = extractWorkerNewsArticle(html, finalUrl)
    if (!isAllowedNewsArticleUrl(finalUrl)) throw new Error('Article redirect is outside the publisher allowlist')
    if (!isAllowedNewsArticleUrl(article.canonicalUrl)) article.canonicalUrl = finalUrl
    if (!article.content || article.content.length < 90) throw new Error('Publisher did not expose readable article text')

    const payload = { ...article, url: finalUrl, status: 'ok', fetchedAt: new Date().toISOString() }
    WORKER_NEWS_ARTICLE_CACHE.set(articleUrl, { ts: Date.now(), payload })
    if (WORKER_NEWS_ARTICLE_CACHE.size > 60) {
      const oldest = WORKER_NEWS_ARTICLE_CACHE.keys().next().value
      if (oldest) WORKER_NEWS_ARTICLE_CACHE.delete(oldest)
    }
    return workerNewsResponse(payload, 'public, max-age=300, s-maxage=900')
  } catch (error) {
    console.warn('[Worker:NewsArticle] extraction failed:', error?.message || error)
    return workerNewsResponse({
      status: 'fallback',
      error: 'تعذّر استخراج نص المقال من الناشر حالياً',
      url: articleUrl,
    }, 'no-store')
  }
}


// ===== NATIONAL TEAM NEWS DIRECT (Worker-native, no server.js) =====
const WORKER_NT_NEWS_CACHE = { items: [], ts: 0 }
const WORKER_NT_NEWS_TTL = 5 * 60 * 1000

const WORKER_NT_RSS_FEEDS = [
  { name: 'الهداف', url: 'https://www.elheddaf.com/feed' },
  { name: 'APS رياضة', url: 'https://www.aps.dz/ar/sport/feed' },
  { name: 'Sport DZ', url: 'https://www.sport-dz.com/feed/' },
  { name: 'Google الخضر', url: 'https://news.google.com/rss/search?q=%22%D8%A7%D9%84%D8%AE%D8%B6%D8%B1%22+%D9%83%D8%B1%D8%A9+%D9%82%D8%AF%D9%85&hl=ar&gl=DZ&ceid=DZ:ar&sort=date' },
  { name: 'Google محاربو الصحراء', url: 'https://news.google.com/rss/search?q=%22%D9%85%D8%AD%D8%A7%D8%B1%D8%A8%D9%88+%D8%A7%D9%84%D8%B5%D8%AD%D8%B1%D8%A7%D8%A1%22&hl=ar&gl=DZ&ceid=DZ:ar&sort=date' },
]



async function fetchNationalTeamNewsDirect(request) {
  const requestUrl = new URL(request.url)
  if (request.method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
      }
    })
  }
  const url = new URL(request.url)
  const bypassCache = requestUrl.searchParams.get('bypassCache') === '1'
  const now = Date.now()
  if (!bypassCache && WORKER_NT_NEWS_CACHE.ts && now - WORKER_NT_NEWS_CACHE.ts < WORKER_NT_NEWS_TTL) {
    return new Response(JSON.stringify({ items: WORKER_NT_NEWS_CACHE.items, fetchedAt: new Date().toISOString() }), {
      headers: { 'content-type': 'application/json', 'cache-control': 'no-store' }
    })
  }

  try {
    const settled = await Promise.allSettled(
      WORKER_NT_RSS_FEEDS.map(async (feed) => {
        const response = await fetch(feed.url, {
          headers: { 'Accept': 'application/rss+xml,application/xml,text/xml,*/*', 'User-Agent': 'DZ-Agent-Worker/1.0' },
          signal: (() => { const ctrl = new AbortController(); const tid = setTimeout(() => ctrl.abort(), 10000); return ctrl.signal })()
        })
        if (!response.ok) return []
        const xml = await response.text()
        const parsed = parseWorkerRss(xml, feed.name)
        return parsed.map(item => ({ ...item, description: item.description || '' }))
      }),
    )

    const seen = new Set()
    const items = settled
      .flatMap(result => result.status === 'fulfilled' ? result.value : [])
      .filter(item => {
        const key = item.title.toLowerCase().replace(/\s+/g, ' ').trim()
        if (!key || seen.has(key)) return false
        seen.add(key)
        return true
      })
      .sort((a, b) => {
        const aTime = Date.parse(a.pubDate || '') || 0
        const bTime = Date.parse(b.pubDate || '') || 0
        return bTime - aTime
      })
      .slice(0, 20)

    WORKER_NT_NEWS_CACHE.items = items
    WORKER_NT_NEWS_CACHE.ts = now
    return new Response(JSON.stringify({ items, fetchedAt: new Date().toISOString() }), {
      headers: { 'content-type': 'application/json', 'cache-control': 'no-store' }
    })
  } catch (err) {
    console.error('[Worker:NationalTeamNews] Failed:', err.message)
    return new Response(JSON.stringify({ items: [], error: 'تعذّر جلب الأخبار', fetchedAt: new Date().toISOString() }), {
      headers: {
        'content-type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
      }
    })
  }
}

// ===== WEATHER DIRECT (Worker-native, no server.js) =====
const WORKER_WEATHER_CACHE = { data: null, ts: 0 }
const WORKER_WEATHER_TTL = 10 * 60 * 1000 // 10 min

const ALGERIA_WILAYAS = wilayaDirectory.wilayas || []
function getWilayaCoords(city) {
  const query = String(city || '').trim().toLocaleLowerCase('ar')
  const match = ALGERIA_WILAYAS.find(wilaya => {
    const arabic = String(wilaya.nameAr || '').toLocaleLowerCase('ar')
    const english = String(wilaya.name || '').toLocaleLowerCase('en')
    const code = String(wilaya.code || '')
    return query === arabic || query === english || query === code ||
      (query.length > 2 && (query.includes(arabic) || arabic.includes(query) || query.includes(english) || english.includes(query)))
  })
  if (match) return { lat: match.lat, lon: match.lon, label: match.nameAr }
  return { lat: 36.7538, lon: 3.0588, label: 'الجزائر' }
}

async function fetchWeatherDirect(request) {
  const requestUrl = new URL(request.url)
  if (request.method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
      }
    })
  }
  const url = new URL(request.url)
  const city = String(requestUrl.searchParams.get('city') || 'Algiers').slice(0, 80)
  const lat = parseFloat(requestUrl.searchParams.get('lat'))
  const lon = parseFloat(requestUrl.searchParams.get('lon'))

  // Check cache first
  const cacheKey = (!isNaN(lat) && !isNaN(lon)) ? `${lat},${lon}` : city
  const now = Date.now()
  if (WORKER_WEATHER_CACHE.data && WORKER_WEATHER_CACHE.ts > now - WORKER_WEATHER_TTL && WORKER_WEATHER_CACHE.key === cacheKey) {
    const data = { ...WORKER_WEATHER_CACHE.data, city: coords.label || city }
    return new Response(JSON.stringify(data), {
      headers: {
        'content-type': 'application/json',
        'cache-control': 'no-store',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
      }
    })
  }

  let coords
  if (!isNaN(lat) && !isNaN(lon)) {
    coords = { lat, lon, label: 'موقعك الحالي' }
  } else {
    coords = getWilayaCoords(city)
  }

  try {
    // Primary: open-meteo (free, no key)
    const omUrl = `https://api.open-meteo.com/v1/forecast?latitude=${coords.lat}&longitude=${coords.lon}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&timezone=auto&forecast_days=1`
    const omResp = await fetch(omUrl, { headers: { 'User-Agent': 'DZ-Agent-Worker/1.0' }, signal: (() => { const ctrl = new AbortController(); const tid = setTimeout(() => ctrl.abort(), 8000); return ctrl.signal })() })
    if (!omResp.ok) throw new Error(`open-meteo ${omResp.status}`)
    const omData = await omResp.json()
    const current = omData.current || {}
    const temp = current.temperature_2m ?? null
    const conditionCode = current.weather_code ?? null
    const condition = conditionCode !== null ? (AR_CONDITIONS[conditionCode] || `حالة ${conditionCode}`) : null
    const data = {
      city: coords.label || city,
      temp, feels_like: temp, temp_min: temp, temp_max: temp,
      condition, icon: conditionCode, humidity: current.relative_humidity_2m ?? null,
      wind: current.wind_speed_10m ?? null, visibility: null,
      source: 'open-meteo.com', fetchedAt: new Date().toISOString(), status: 'ok'
    }
    WORKER_WEATHER_CACHE.data = data
    WORKER_WEATHER_CACHE.ts = now
    WORKER_WEATHER_CACHE.key = cacheKey
    return new Response(JSON.stringify(data), {
      headers: {
        'content-type': 'application/json',
        'cache-control': 'no-store',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
      }
    })
  } catch (err) {
    console.error('[Worker:Weather] Failed:', err.message)
    return new Response(JSON.stringify({
      city: coords.label || city, temp: null, feels_like: null, temp_min: null, temp_max: null,
      condition: null, icon: null, humidity: null, wind: null, visibility: null,
      error: 'تعذّر جلب الطقس حالياً', status: 'unavailable',
      fetchedAt: new Date().toISOString()
    }), {
      status: 200, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' }
    })
  }
}


// ===== PRAYER DIRECT (Worker-native, no server.js) =====
const WORKER_PRAYER_CACHE = { data: null, ts: 0 }
const WORKER_PRAYER_TTL = 60 * 60 * 1000 // 1 hour

async function fetchPrayerDirect(request) {
  const requestUrl = new URL(request.url)
  if (request.method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
      }
    })
  }
  const url = new URL(request.url)
  const city = String(requestUrl.searchParams.get('city') || 'Algiers').slice(0, 80)
  const lat = parseFloat(requestUrl.searchParams.get('lat'))
  const lon = parseFloat(requestUrl.searchParams.get('lon'))

  let coords
  if (!isNaN(lat) && !isNaN(lon) && Math.abs(lat) <= 90 && Math.abs(lon) <= 180) {
    coords = { lat, lon, label: 'موقعك الحالي' }
  } else {
    coords = getWilayaCoords(city)
  }

  // Cache by resolved coordinates and Algeria-local date. Resolve coords before
  // reading the cache so repeat requests never reference an uninitialized value.
  const localDateKey = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Africa/Algiers', year: 'numeric', month: '2-digit', day: '2-digit'
  }).format(new Date())
  const cacheKey = `${coords.lat},${coords.lon}:${localDateKey}`
  const now = Date.now()
  if (WORKER_PRAYER_CACHE.data && WORKER_PRAYER_CACHE.ts > now - WORKER_PRAYER_TTL && WORKER_PRAYER_CACHE.key === cacheKey) {
    const data = { ...WORKER_PRAYER_CACHE.data, city: coords.label || city }
    return new Response(JSON.stringify(data), {
      headers: {
        'content-type': 'application/json',
        'cache-control': 'no-store',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
      }
    })
  }

  try {
    // Use aladhan API (free, no key)
    const method = 19 // AlAdhan's Algeria calculation method
    const date = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Africa/Algiers', day: '2-digit', month: '2-digit', year: 'numeric'
    }).format(new Date()).replace(/\//g, '-')
    const aladhanUrl = `https://api.aladhan.com/v1/timings/${date}?latitude=${coords.lat}&longitude=${coords.lon}&method=${method}`
    const resp = await fetch(aladhanUrl, { headers: { 'User-Agent': 'DZ-Agent-Worker/1.0' }, signal: (() => { const ctrl = new AbortController(); const tid = setTimeout(() => ctrl.abort(), 8000); return ctrl.signal })() })
    if (!resp.ok) throw new Error(`aladhan ${resp.status}`)
    const json = await resp.json()
    const timings = json.data?.timings || {}
    const requiredTimings = ['Fajr', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha']
    if (json.code !== 200 || requiredTimings.some(key => !timings[key])) {
      throw new Error('AlAdhan response is missing required prayer timings')
    }
    const hijri = json.data?.date?.hijri || {}
    const timeZone = json.data?.meta?.timezone || 'Africa/Algiers'
    const gregorian = json.data?.date?.gregorian || {}
    const year = Number(gregorian.year)
    const month = Number(gregorian.month?.number)
    const day = Number(gregorian.day)
    const formattedDate = year > 0 && month > 0 && month <= 12 && day > 0
      ? new Intl.DateTimeFormat('ar-DZ', {
          calendar: 'gregory', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC'
        }).format(new Date(Date.UTC(year, month - 1, day)))
      : new Intl.DateTimeFormat('ar-DZ', { timeZone }).format(new Date())
    const data = {
      city: coords.label || city,
      country: 'Algeria',
      source: 'aladhan.com',
      calculationMethod: 'الطريقة الجزائرية (AlAdhan #19)',
      timeZone,
      date: formattedDate,
      hijri: hijri.date || '',
      hijriMonth: hijri.month?.ar || '',
      times: {
        'الفجر': timings['Fajr'] || '--',
        'الشروق': timings['Sunrise'] || '--',
        'الظهر': timings['Dhuhr'] || '--',
        'العصر': timings['Asr'] || '--',
        'المغرب': timings['Maghrib'] || '--',
        'العشاء': timings['Isha'] || '--',
      },
      status: 'ok'
    }
    WORKER_PRAYER_CACHE.data = data
    WORKER_PRAYER_CACHE.ts = now
    WORKER_PRAYER_CACHE.key = cacheKey
    return new Response(JSON.stringify(data), {
      headers: {
        'content-type': 'application/json',
        'cache-control': 'no-store',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
      }
    })
  } catch (err) {
    console.error('[Worker:Prayer] Failed:', err.message)
    return new Response(JSON.stringify({
      city: coords.label || city, country: 'Algeria', source: 'unavailable',
      date: new Date().toLocaleDateString('ar-DZ'),
      times: { 'الفجر': '--', 'الشروق': '--', 'الظهر': '--', 'العصر': '--', 'المغرب': '--', 'العشاء': '--' },
      error: 'تعذّر جلب مواقيت الصلاة حالياً', status: 'unavailable'
    }), {
      status: 200, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' }
    })
  }
}

async function fetchWorkerNewsFallback(request) {
  let payload
  try {
    payload = await request.json()
  } catch {
    return null
  }

  const messages = Array.isArray(payload?.messages) ? payload.messages : []
  const lastUserMessage = [...messages]
    .reverse()
    .find(message => message?.role === 'user' && typeof message.content === 'string')
    ?.content
    ?.trim() || ''

  const isAlgeriaNewsQuery = /الجزائر|الجزاير|algeria|alg[eé]rie/i.test(lastUserMessage)
  if (!isAlgeriaNewsQuery || !WORKER_NEWS_QUERY_RE.test(lastUserMessage)) return null

  const settled = await Promise.allSettled(
    WORKER_NEWS_FEEDS.map(async (feed) => {
      const response = await fetch(feed.url, {
        headers: {
          Accept: 'application/rss+xml,application/xml,text/xml,*/*',
          'User-Agent': 'DZ-Agent-Worker/1.0 (+https://dzagent.app)',
        },
        signal: (() => { const ctrl = new AbortController(); const tid = setTimeout(() => ctrl.abort(), 6500); return ctrl.signal })(),
      })
      if (!response.ok) return []
      return parseWorkerRss(await response.text(), feed.name)
    }),
  )

  const seen = new Set()
  const items = settled
    .flatMap(result => result.status === 'fulfilled' ? result.value : [])
    .filter(item => {
      const key = item.title.toLowerCase().replace(/\s+/g, ' ').trim()
      if (!key || seen.has(key)) return false
      seen.add(key)
      return true
    })
    .sort((a, b) => {
      const aTime = Date.parse(a.pubDate || '') || 0
      const bTime = Date.parse(b.pubDate || '') || 0
      return bTime - aTime
    })
    .slice(0, 20)

  if (!items.length) return null

  const answer = buildNewsAnswer(items, 10)
  return new Response(JSON.stringify({
    ...answer,
    status: 'rss_worker_direct',
    model: 'news-api',
  }), {
    status: 200,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
    },
  })
}

/**
 * Copy CF Workers secrets/vars into process.env so server.js finds its keys.
 */
function injectEnv(env) {
  for (const [key, val] of Object.entries(env)) {
    if (typeof val === 'string' && !process.env[key]) {
      process.env[key] = val
    }
  }
  if (env?.AI && typeof env.AI.run === 'function') globalThis.__DZ_CF_AI = env.AI
  process.env.CF_PAGES  = '1'
  process.env.NODE_ENV  = 'production'
}

async function getApp(env) {
  if (expressApp) return expressApp
  injectEnv(env)
  const { app } = await import('../server.js')
  expressApp = app
  return expressApp
}

/**
 * Bridge a CF Workers Request into Express and collect the response.
 */
async function handleWithExpress(app, cfRequest) {
  const url = new URL(cfRequest.url)

  // Buffer request body
  let bodyBuf = null
  if (cfRequest.method !== 'GET' && cfRequest.method !== 'HEAD') {
    try { bodyBuf = Buffer.from(await cfRequest.arrayBuffer()) } catch {}
  }

  // Flatten headers into plain object
  const reqHeaders = {}
  cfRequest.headers.forEach((v, k) => { reqHeaders[k.toLowerCase()] = v })
  // Cloudflare supplies the authoritative client IP. The Express bridge must not
  // make every visitor appear as 127.0.0.1, or per-IP limits become global.
  const clientIp = getTrustedClientIp(cfRequest.headers)
  reqHeaders['x-forwarded-for'] = clientIp
  reqHeaders['cf-connecting-ip'] = clientIp
  // Disable compression: CF Workers handles its own gzip/brotli.
  // Without this, Node's `compression` middleware would pipe through a
  // zlib Transform stream that our fake res can't handle correctly.
  reqHeaders['accept-encoding'] = 'identity'

  // Read JSON once at the Worker boundary. Express's body-parser expects a
  // native IncomingMessage and can otherwise wait indefinitely on a bridged
  // stream in the Workers runtime. Passing the parsed object and a zero body
  // length makes body-parser take its normal "no body left to read" path.
  let parsedBody
  const contentType = reqHeaders['content-type'] || ''
  if (bodyBuf?.length && /\bapplication\/json\b/i.test(contentType)) {
    try {
      parsedBody = JSON.parse(bodyBuf.toString('utf8'))
      reqHeaders['content-length'] = '0'
      delete reqHeaders['transfer-encoding']
    } catch {
      // Leave malformed JSON to Express so it returns its usual 400 response.
    }
  }

  // ── IncomingMessage-compatible request ───────────────────────────────────
  // body-parser relies on the request being a real Node readable stream. A
  // plain object with hand-written `on()`/`read()` methods can leave raw-body
  // waiting forever in Workers, which results in a 1101/hung request.
  const req = Readable.from(bodyBuf ? [bodyBuf] : [])
  Object.assign(req, {
    method:            cfRequest.method,
    url:               url.pathname + url.search,  // WRITABLE — no crash
    path:              url.pathname,
    headers:           reqHeaders,
    httpVersion:       '1.1',
    httpVersionMajor:  1,
    httpVersionMinor:  1,
    complete:          true,
    readable:          true,
    socket:    { remoteAddress: clientIp, encrypted: url.protocol === 'https:', destroy() {} },
    connection:{ remoteAddress: clientIp, encrypted: url.protocol === 'https:' },
    _body:     bodyBuf,
    body:              parsedBody,
  })

  // ── Fake ServerResponse (res) ─────────────────────────────────────────────
  return new Promise((resolve) => {
    const resHdrs = {}
    const chunks  = []
    let   sc      = 200
    let   settled = false

    function finish() {
      if (settled) return
      settled = true
      const body = chunks.length ? Buffer.concat(chunks) : null
      const cfHdrs = new Headers()
      for (const [k, v] of Object.entries(resHdrs)) {
        if (Array.isArray(v)) v.forEach(val => cfHdrs.append(k, String(val)))
        else cfHdrs.set(k, String(v))
      }
      resolve(new Response(body, { status: res.statusCode || sc, headers: cfHdrs }))
    }

    const res = {
      statusCode:          200,
      statusMessage:       'OK',
      writableEnded:       false,
      finished:            false,
      headersSent:         false,
      locals:              {},

      status(code)            { this.statusCode = code; return this },
      writeHead(code, mOrH, h){ this.statusCode = code; if (typeof mOrH==='object') Object.assign(resHdrs,mOrH); if(h) Object.assign(resHdrs,h); return this },
      setHeader(k,v)          { resHdrs[k.toLowerCase()] = v; return this },
      removeHeader(k)         { delete resHdrs[k.toLowerCase()] },
      getHeader(k)            { return resHdrs[k.toLowerCase()] },
      getHeaders()            { return { ...resHdrs } },
      hasHeader(k)            { return k.toLowerCase() in resHdrs },
      flushHeaders()          {},

      write(chunk, enc, cb) {
        if (chunk) {
          chunks.push(typeof chunk === 'string'
            ? Buffer.from(chunk, typeof enc === 'string' ? enc : 'utf8')
            : Buffer.from(chunk))
        }
        if (typeof enc === 'function') enc()
        if (typeof cb  === 'function') cb()
        return true
      },

      end(data, enc, cb) {
        if (data && data !== '') {
          if (typeof data === 'string')
            chunks.push(Buffer.from(data, typeof enc === 'string' ? enc : 'utf8'))
          else if (data)
            chunks.push(Buffer.from(data))
        }
        if (typeof data === 'function') data()
        if (typeof enc  === 'function') enc()
        if (typeof cb   === 'function') cb()
        this.writableEnded = this.finished = this.headersSent = true
        finish()
        return this
      },

      json(data)       { this.setHeader('content-type','application/json; charset=utf-8'); this.end(JSON.stringify(data)) },
      send(data)       { this.end(data ?? '') },
      sendStatus(code) { this.statusCode = code; this.end('') },
      type(t)          { this.setHeader('content-type', t.includes('/') ? t : `text/${t}`); return this },

      redirect(urlOrCode, maybeUrl) {
        const [code, loc] = typeof urlOrCode === 'number' ? [urlOrCode, maybeUrl] : [302, urlOrCode]
        this.statusCode = code
        this.setHeader('location', loc)
        this.end('')
      },

      // EventEmitter stubs (Express uses these)
      on()            { return this },
      once()          { return this },
      emit()          {},
      removeListener(){ return this },
      destroy()       {},
      writable:             true,
      writableHighWaterMark: 16384,
      writableLength:        0,
    }

    try {
      app(req, res, (err) => {
        if (err) {
          res.statusCode = 500
          resHdrs['content-type'] = 'application/json'
          chunks.length = 0
          chunks.push(Buffer.from(JSON.stringify({ error: 'Handler error', message: err?.message })))
        }
        finish()
      })
    } catch (err) {
      resolve(new Response(
        JSON.stringify({ error: 'Server error', message: err?.message, stack: err?.stack?.split("\\n").slice(0, 10).join("\\n") }),
        { status: 500, headers: {
        'content-type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
      } }
      ))
    }
  })
}

const WORKER_RADIO_BROWSER_HOSTS = [
  'https://de1.api.radio-browser.info',
  'https://nl1.api.radio-browser.info',
  'https://fi1.api.radio-browser.info',
]

const WORKER_RADIO_STREAMS = Object.freeze({
  chaine1: ["https://webradio1.tda.dz:8001/Chaine1_64K.mp3","https://radiochaine1.ice.infomaniak.ch/chaine1.mp3","http://webcast.eppRadioAlger.dz/Chaine1/AAC"],
  chaine2: ["https://webradio2.tda.dz:8001/Chaine2_64K.mp3","https://radiochaine2.ice.infomaniak.ch/chaine2.mp3","http://webcast.eppRadioAlger.dz/Chaine2/AAC"],
  chaine3: ["https://webradio1.tda.dz:8001/Chaine3_64K.mp3","https://radiochaine3.ice.infomaniak.ch/chaine3.mp3","http://webcast.eppRadioAlger.dz/Chaine3/AAC"],
  coran: ["https://webradio1.tda.dz:8001/Coran_64K.mp3","https://radiocoran.ice.infomaniak.ch/coran.mp3","https://n0a.radiojar.com/0tpy1h0kxtzuv","http://webcast.eppRadioAlger.dz/Coran/AAC"],
  jil: ["https://webradio1.tda.dz:8001/Jeunesse_64K.mp3","https://radiojeunesse.ice.infomaniak.ch/jeunesse.mp3","http://jil-fm.ice.infomaniak.ch/jil-fm-128.mp3"],
  jilfm: ["https://webradio1.tda.dz:8001/Jeunesse_64K.mp3","https://radiojeunesse.ice.infomaniak.ch/jeunesse.mp3"],
  bahdja: ["https://webradio3.tda.dz:8001/ElBahdja_64K.mp3"],
  rai: ["https://webradio3.tda.dz:8001/Internationale_64K.mp3"],
  alger_chaines: ["https://webradio3.tda.dz:8001/Internationale_64K.mp3"],
  internationale: ["https://webradio3.tda.dz:8001/Internationale_64K.mp3"],
  alger: ["https://webradio3.tda.dz:8001/ElBahdja_64K.mp3"],
  culture: ["https://webradio3.tda.dz:8001/Culture_64K.mp3"],
  oumelbouaghi: ["https://webradio3.tda.dz:8001/OumBouaghi_64K.mp3"],
  adrar: ["https://webradio1.tda.dz:8001/Adrar_64K.mp3"],
  aindefla: ["https://webradio2.tda.dz:8001/AinDefla_64K.mp3"],
  aintemouchent: ["https://webradio1.tda.dz:8001/AinTimouchent_64K.mp3"],
  annaba: ["https://webradio1.tda.dz:8001/Annaba_64K.mp3"],
  batna: ["https://webradio2.tda.dz:8001/Batna_64K.mp3"],
  bechar: ["https://webradio1.tda.dz:8001/Bechar_64K.mp3"],
  bejaia: ["https://webradio1.tda.dz:8001/Bejaia_64K.mp3"],
  biskra: ["https://webradio3.tda.dz:8001/Biskra_64K.mp3"],
  blida: ["https://webradio3.tda.dz:8001/Blida_64K.mp3"],
  bordjbouarreridj: ["https://webradio3.tda.dz:8001/BordjBouArreridj_64K.mp3"],
  bouira: ["https://webradio1.tda.dz:8001/Bouira_64K.mp3"],
  boumerdes: ["https://webradio2.tda.dz:8001/Boumerdes_64K.mp3"],
  chlef: ["https://webradio3.tda.dz:8001/Chlef_64K.mp3"],
  constantine: ["https://webradio3.tda.dz:8001/Constantine_64K.mp3"],
  djelfa: ["https://webradio2.tda.dz:8001/Djelfa_64K.mp3"],
  elbayadh: ["https://webradio2.tda.dz:8001/ElBayedh_64K.mp3"],
  eloued: ["https://webradio2.tda.dz:8001/ouedSouf_64K.mp3"],
  eltarf: ["https://webradio3.tda.dz:8001/Taref_64K.mp3"],
  ghardaia: ["https://webradio1.tda.dz:8001/Ghardaia_64K.mp3"],
  guelma: ["https://webradio1.tda.dz:8001/Guelma_64K.mp3"],
  illizi: ["https://webradio2.tda.dz:8001/Illizi_64K.mp3"],
  jijel: ["https://webradio2.tda.dz:8001/Jijel_64K.mp3"],
  khenchela: ["https://webradio1.tda.dz:8001/Khenchela_64K.mp3"],
  laghouat: ["https://webradio3.tda.dz:8001/Laghouat_64K.mp3"],
  mascara: ["https://webradio1.tda.dz:8001/Mascara_64K.mp3"],
  medea: ["https://webradio3.tda.dz:8001/Medea_64K.mp3"],
  mila: ["https://webradio3.tda.dz:8001/Mila_64K.mp3"],
  mostaganem: ["https://webradio3.tda.dz:8001/Mostaganem_64K.mp3"],
  msila: ["https://webradio3.tda.dz:8001/Msila_64K.mp3"],
  naama: ["https://webradio3.tda.dz:8001/Naama_64K.mp3"],
  oran: ["https://webradio2.tda.dz:8001/Oran_64K.mp3"],
  ouargla: ["https://webradio1.tda.dz:8001/Ouargla_64K.mp3"],
  relizane: ["https://webradio1.tda.dz:8001/Relizan_64K.mp3"],
  saida: ["https://webradio1.tda.dz:8001/Saida_64K.mp3"],
  setif: ["https://webradio3.tda.dz:8001/Setif_64K.mp3"],
  sidibelabbes: ["https://webradio3.tda.dz:8001/SidiBelabes_64K.mp3"],
  skikda: ["https://webradio1.tda.dz:8001/Skikda_64K.mp3"],
  soukahras: ["https://webradio2.tda.dz:8001/SoukAhras_64K.mp3"],
  tamanrasset: ["https://webradio1.tda.dz:8001/Tamanrasset_64K.mp3"],
  tebessa: ["https://webradio2.tda.dz:8001/Tebessa_64K.mp3"],
  tiaret: ["https://webradio2.tda.dz:8001/Tiaret_64K.mp3"],
  tindouf: ["https://webradio2.tda.dz:8001/Tindouf_64K.mp3"],
  tipaza: ["https://webradio2.tda.dz:8001/Tipaza_64K.mp3"],
  tissemsilt: ["https://webradio2.tda.dz:8001/Tissemssilt_64K.mp3"],
  tiziouzou: ["https://webradio2.tda.dz:8001/TiziOuzou_64K.mp3"],
  tlemcen: ["https://webradio1.tda.dz:8001/Tlemcen_64K.mp3"],
})

function workerRadioJson(payload, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
      'access-control-allow-origin': '*',
      'access-control-allow-methods': 'GET, OPTIONS',
      'access-control-allow-headers': 'Content-Type, Range',
    },
  })
}

const RADIO_PODCAST_FEEDS = [
  { id: 'techcast-ar', title: 'تِكّاست — أخبار التقنية والذكاء الاصطناعي', url: 'https://media.rss.com/techcast-ar/feed.xml', tags: 'technology,tech,ai,news', language: 'Arabic' },
  { id: 'brainup-ar', title: '#BrainUP — كبر دماغك', url: 'https://anchor.fm/s/fd7c6c8c/podcast/rss', tags: 'technology,tech,news', language: 'Arabic' },
  { id: 'captain-overfit-ar', title: 'Captain Overfit بالعربية', url: 'https://rss.buzzsprout.com/2546252.rss', tags: 'technology,tech,education', language: 'Arabic' },
  { id: 'aivfx-ar', title: 'AI VFX — أخبار الذكاء الاصطناعي', url: 'https://audio.aivfxnews.com/feeds/podcast_ar.xml', tags: 'technology,ai,news', language: 'Arabic' },
]
function decodeRadioXml(value) {
  return String(value || '').replace(/^<!\[CDATA\[|\]\]>$/g, '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').trim()
}
function radioXmlTag(item, tag) {
  const match = item.match(new RegExp('<' + tag + '(?:\\s[^>]*)?>([\\s\\S]*?)</' + tag + '>', 'i'))
  return match ? decodeRadioXml(match[1].replace(/<[^>]+>/g, ' ')) : ''
}
async function fetchWorkerRadioPodcasts() {
  const feeds = await Promise.all(RADIO_PODCAST_FEEDS.map(async feed => {
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 5500)
    try {
      const response = await fetch(feed.url, { headers: { accept: 'application/rss+xml, application/xml, text/xml;q=0.9, */*;q=0.8', 'user-agent': 'DZ-GPT-Radio/2.0' }, redirect: 'follow', signal: controller.signal })
      if (!response.ok) return []
      const xml = await response.text()
      const image = xml.match(/<itunes:image[^>]*href=["']([^"']+)["']/i)?.[1] || xml.match(/<image>[\s\S]*?<url>([^<]+)<\/url>/i)?.[1] || ''
      const items = [...xml.matchAll(/<item\b[\s\S]*?<\/item>/gi)].slice(0, 5)
      return items.flatMap((match, index) => {
        const item = match[0]
        const enclosure = item.match(/<enclosure[^>]*url=["']([^"']+)["']/i)?.[1]
        const title = radioXmlTag(item, 'title')
        if (!enclosure || !/^https:\/\//i.test(enclosure) || !title) return []
        return [{
          stationuuid: 'podcast-' + feed.id + '-' + index,
          name: feed.title + ' · ' + title,
          url: enclosure, url_resolved: enclosure, favicon: image,
          tags: 'podcast,' + feed.tags, country: 'International',
          language: feed.language, votes: 0, codec: 'MP3', bitrate: 0, category: 'podcast',
        }]
      })
    } catch { return [] }
    finally { clearTimeout(timeout) }
  }))
  return feeds.flat()
}

async function fetchWorkerRadioBrowser(path) {
  for (const host of WORKER_RADIO_BROWSER_HOSTS) {
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 8000)
    try {
      const response = await fetch(host + '/json/' + path, {
        headers: { accept: 'application/json', 'user-agent': 'DZ-GPT-Radio/2.0' },
        signal: controller.signal,
      })
      if (!response.ok) continue
      const data = await response.json()
      if (Array.isArray(data)) return data
    } catch {
      // Try the next Radio Browser mirror.
    } finally {
      clearTimeout(timeout)
    }
  }
  throw new Error('Radio Browser mirrors unavailable')
}

async function fetchWorkerRadioStream(request, stationKey) {
  const sources = Object.prototype.hasOwnProperty.call(WORKER_RADIO_STREAMS, stationKey) ? WORKER_RADIO_STREAMS[stationKey] : null
  if (!Array.isArray(sources)) return workerRadioJson({ error: 'Station not found' }, 404)

  for (const source of sources) {
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 8000)
    let upstream
    const headers = { accept: request.headers.get('accept') || 'audio/*,*/*;q=0.8', 'user-agent': 'DZ-GPT-Radio/2.0' }
    const range = request.headers.get('range')
    if (range) headers.range = range
    try {
      upstream = await fetch(source, { headers, redirect: 'follow', signal: controller.signal })
    } catch {
      clearTimeout(timeout)
      continue
    }
    clearTimeout(timeout)
    if (!upstream.ok || !upstream.body) {
      try { await upstream.body?.cancel() } catch {}
      continue
    }

    const responseHeaders = new Headers()
    for (const name of ['content-type', 'content-length', 'content-range', 'accept-ranges', 'icy-metaint', 'icy-name']) {
      const value = upstream.headers.get(name)
      if (value) responseHeaders.set(name, value)
    }
    if (!responseHeaders.has('content-type')) responseHeaders.set('content-type', 'audio/mpeg')
    responseHeaders.set('cache-control', 'no-store')
    responseHeaders.set('access-control-allow-origin', '*')
    return new Response(upstream.body, { status: upstream.status === 206 ? 206 : 200, headers: responseHeaders })
  }

  return workerRadioJson({ error: 'Radio stream unavailable' }, 502)
}


const WORKER_COBALT_HOSTS = new Set([
  'api.cobalt.best',
  'co.eepy.gg',
  'cobalt.lol',
  'cobalt-api.kwiatekmiki.com',
  'cobalt.drgns.space',
])

async function handleYoutubeDownloadApi(request, env = {}) {
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: { 'access-control-allow-origin': '*', 'access-control-allow-methods': 'POST, OPTIONS', 'access-control-allow-headers': 'Content-Type' } })
  if (request.method !== 'POST') return cobaltProxyJson({ ok: false, error: 'Method not allowed' }, 405)
  let rawBody = ''
  try { rawBody = await request.text() } catch { return cobaltProxyJson({ ok: false, error: 'Invalid request body' }, 400) }
  if (rawBody.length > 4096) return cobaltProxyJson({ ok: false, error: 'Request too large' }, 413)
  let body
  try { body = JSON.parse(rawBody) } catch { return cobaltProxyJson({ ok: false, error: 'Invalid JSON body' }, 400) }
  const { isValidYouTubeUrl } = await import('../lib/media/youtube-download.js')
  const { sanitizeMediaFilename } = await import('../lib/media/render-media-api.js')
  const sourceUrl = String(body?.url || '').trim()
  const mode = body?.mode === 'audio' ? 'audio' : body?.mode === 'video' ? 'video' : ''
  if (!isValidYouTubeUrl(sourceUrl)) return cobaltProxyJson({ ok: false, error: 'رابط YouTube غير صالح.' }, 400)
  if (!mode) return cobaltProxyJson({ ok: false, error: 'صيغة التنزيل غير صالحة.' }, 400)

  // TubePull is the selected provider. The browser receives only a same-origin
  // DZ Agent URL; the signed R2 delivery URL stays server-side in this Worker.
  const initialFilename = sanitizeMediaFilename(body?.filename || 'youtube-' + mode, mode)
  const filename = initialFilename.replace(/\.[a-z0-9]{2,5}$/i, '') + (mode === 'audio' ? '.m4a' : '.mp4')
  const downloadUrl = new URL('/api/dz-tube/tubepull-proxy', request.url)
  downloadUrl.searchParams.set('source', sourceUrl)
  downloadUrl.searchParams.set('mode', mode)
  downloadUrl.searchParams.set('filename', filename)
  return cobaltProxyJson({
    ok: true,
    downloadUrl: downloadUrl.pathname + downloadUrl.search,
    filename,
    mode,
    format: mode === 'audio' ? 'm4a' : 'mp4',
    provider: 'tubepull',
  })
}

async function handleTubePullMediaProxy(request, url) {
  if (request.method !== 'GET') {
    return cobaltProxyJson({ error: 'Method not allowed' }, 405)
  }
  const sourceUrl = String(url.searchParams.get('source') || '').trim()
  const mode = url.searchParams.get('mode') === 'audio' ? 'audio' : url.searchParams.get('mode') === 'video' ? 'video' : ''
  const { isValidYouTubeUrl } = await import('../lib/media/youtube-download.js')
  const { requestTubePullDownload, isAllowedTubePullDownloadUrl } = await import('../lib/media/tubepull-mcp.js')
  if (!isValidYouTubeUrl(sourceUrl) || !mode) return cobaltProxyJson({ error: 'رابط YouTube أو نوع التنزيل غير صالح.' }, 400)

  const requestedName = String(url.searchParams.get('filename') || 'youtube-' + mode)
    .replace(/[\\/\0-\x1f"]/g, '')
    .trim()
    .slice(0, 140)
  const extension = mode === 'audio' ? 'm4a' : 'mp4'
  const baseName = requestedName.replace(/\.[a-z0-9]{2,5}$/i, '') || 'youtube-' + mode
  const filename = baseName + '.' + extension
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 300000)
  let streamOwnsTimeout = false

  try {
    const prepared = await requestTubePullDownload({ url: sourceUrl, mode })
    if (!isAllowedTubePullDownloadUrl(prepared.url)) {
      return cobaltProxyJson({ error: 'رابط التسليم من المزود غير آمن.' }, 502)
    }

    const requestHeaders = { accept: '*/*' }
    let upstream = await fetch(prepared.url, {
      method: request.method,
      headers: requestHeaders,
      redirect: 'manual',
      signal: controller.signal,
    })

    // Follow only signed delivery redirects that remain inside TubePull's R2 path.
    let currentUrl = prepared.url
    for (let hop = 0; upstream.status >= 300 && upstream.status < 400 && hop < 3; hop += 1) {
      const location = upstream.headers.get('location')
      try { await upstream.body?.cancel() } catch {}
      if (!location) return cobaltProxyJson({ error: 'رابط التسليم أعاد تحويلاً غير صالح.' }, 502)
      let nextUrl
      try { nextUrl = new URL(location, currentUrl).toString() } catch {
        return cobaltProxyJson({ error: 'وجهة التحويل غير صالحة.' }, 502)
      }
      if (!isAllowedTubePullDownloadUrl(nextUrl)) {
        return cobaltProxyJson({ error: 'وجهة التحويل خارج نطاق التسليم المسموح.' }, 403)
      }
      currentUrl = nextUrl
      upstream = await fetch(currentUrl, {
        method: request.method,
        headers: requestHeaders,
        redirect: 'manual',
        signal: controller.signal,
      })
    }

    if (!upstream.ok || !upstream.body) {
      const status = upstream.status || 502
      try { await upstream.body?.cancel() } catch {}
      return cobaltProxyJson({ error: 'تعذر جلب الملف من مزود التنزيل.', upstreamStatus: status }, 502)
    }

    const upstreamType = String(upstream.headers.get('content-type') || '').toLowerCase()
    const expectedType = mode === 'audio'
      ? upstreamType.startsWith('audio/')
      : upstreamType.startsWith('video/')
    if (!expectedType && !upstreamType.startsWith('application/octet-stream')) {
      try { await upstream.body?.cancel() } catch {}
      return cobaltProxyJson({ error: 'المزود أعاد نوع ملف غير متوقع.' }, 502)
    }
    const declaredLength = Number(upstream.headers.get('content-length') || 0)
    if (declaredLength > 500 * 1024 * 1024) {
      try { await upstream.body?.cancel() } catch {}
      return cobaltProxyJson({ error: 'حجم الملف يتجاوز الحد المسموح.' }, 413)
    }

    let mediaBody = null
    {
      const reader = upstream.body.getReader()
      let firstChunk = null
      try {
        while (true) {
          const part = await reader.read()
          if (part.done) break
          if (part.value?.byteLength) { firstChunk = part.value; break }
        }
      } catch (error) {
        try { await reader.cancel(error) } catch {}
        return cobaltProxyJson({ error: 'تعذر بدء تدفق الملف.' }, 502)
      }
      if (!firstChunk) {
        try { await reader.cancel() } catch {}
        return cobaltProxyJson({ error: 'وصل ملف فارغ من مزود التنزيل.' }, 502)
      }
      streamOwnsTimeout = true
      mediaBody = new ReadableStream({
        start(stream) {
          let bytes = firstChunk.byteLength
          stream.enqueue(firstChunk)
          const pump = async () => {
            try {
              while (true) {
                const part = await reader.read()
                if (part.done) { stream.close(); clearTimeout(timeout); break }
                if (!part.value?.byteLength) continue
                bytes += part.value.byteLength
                if (bytes > 500 * 1024 * 1024) {
                  await reader.cancel()
                  stream.error(new Error('Media file exceeded the 500 MB limit.'))
                  clearTimeout(timeout)
                  break
                }
                stream.enqueue(part.value)
              }
            } catch (error) {
              try { stream.error(error) } catch {}
              clearTimeout(timeout)
            }
          }
          void pump()
        },
        cancel(reason) { clearTimeout(timeout); return reader.cancel(reason) },
      })
    }

    const headers = new Headers()
    for (const name of ['etag', 'last-modified']) {
      const value = upstream.headers.get(name)
      if (value) headers.set(name, value)
    }
    headers.set('content-type', expectedType ? upstreamType : (mode === 'audio' ? 'audio/mp4' : 'video/mp4'))
    // Forward a validated size so the in-page client can show real percentage progress.
    const responseLength = Number(upstream.headers.get('content-length') || 0)
    if (Number.isSafeInteger(responseLength) && responseLength > 0 && responseLength <= 500 * 1024 * 1024) {
      headers.set('content-length', String(responseLength))
    }
    headers.set('content-disposition', `attachment; filename*=UTF-8''${encodeURIComponent(filename)}`)
    headers.set('cache-control', 'no-store')
    headers.set('x-content-type-options', 'nosniff')
    headers.set('access-control-allow-origin', '*')
    headers.set('access-control-allow-methods', 'GET, OPTIONS')
    if (!streamOwnsTimeout) clearTimeout(timeout)
    return new Response(mediaBody, { status: upstream.status, headers })
  } catch (error) {
    return cobaltProxyJson({
      error: error?.name === 'TimeoutError' || error?.name === 'AbortError'
        ? 'انتهت مهلة تجهيز التنزيل. حاول مرة أخرى.'
        : (error?.message || 'خدمة التنزيل غير متاحة حالياً.'),
    }, 502)
  } finally {
    if (!streamOwnsTimeout) clearTimeout(timeout)
  }
}

async function handleRenderMediaProxy(request, url, env = {}) {
  if (request.method !== 'GET') return cobaltProxyJson({ error: 'Method not allowed' }, 405)
  const sourceUrl = String(url.searchParams.get('source') || '').trim()
  const { isValidYouTubeUrl, requestCobaltDownload } = await import('../lib/media/youtube-download.js')
  const { createRenderMediaRequest, sanitizeMediaFilename } = await import('../lib/media/render-media-api.js')
  if (!isValidYouTubeUrl(sourceUrl)) return cobaltProxyJson({ error: 'رابط YouTube غير صالح.' }, 400)
  const mode = url.searchParams.get('mode') === 'audio' ? 'audio' : 'video'
  const filename = sanitizeMediaFilename(url.searchParams.get('filename') || 'youtube-' + mode, mode)

  // Try Render first. If it is unconfigured, cold-starts unsuccessfully, rejects
  // the video, or returns a non-media response, retain the existing Cobalt fallback.
  if (env.MEDIA_API_BASE_URL && env.MEDIA_API_SECRET) {
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 300000)
    let streamOwnsTimeout = false
    try {
      const spec = createRenderMediaRequest(sourceUrl, env, mode)
      if (spec) {
        const upstream = await fetch(spec.url, { ...spec.init, signal: controller.signal })
        const contentType = String(upstream.headers.get('content-type') || '').toLowerCase()
        const expectedMediaType = mode === 'audio' ? contentType.startsWith('audio/') : contentType.startsWith('video/')
        if (upstream.ok && upstream.body && (expectedMediaType || contentType.startsWith('application/octet-stream'))) {
          const reader = upstream.body.getReader()
          let firstChunk = null
          while (true) {
            const part = await reader.read()
            if (part.done) break
            if (part.value?.byteLength) { firstChunk = part.value; break }
          }
          if (firstChunk) {
            streamOwnsTimeout = true
            const mediaBody = new ReadableStream({
              start(stream) {
                stream.enqueue(firstChunk)
                const pump = async () => {
                  try {
                    while (true) {
                      const part = await reader.read()
                      if (part.done) { stream.close(); clearTimeout(timeout); break }
                      if (part.value?.byteLength) stream.enqueue(part.value)
                    }
                  } catch (error) {
                    try { stream.error(error) } catch {}
                    clearTimeout(timeout)
                  }
                }
                void pump()
              },
              cancel(reason) { clearTimeout(timeout); return reader.cancel(reason) },
            })
            const headers = new Headers({
              'content-type': expectedMediaType ? contentType : (mode === 'audio' ? 'audio/mpeg' : 'video/mp4'),
              'content-disposition': `attachment; filename*=UTF-8''${encodeURIComponent(filename)}`,
              'cache-control': 'no-store',
              'x-content-type-options': 'nosniff',
              'access-control-allow-origin': '*',
            })
            return new Response(mediaBody, { status: 200, headers })
          }
          try { await reader.cancel() } catch {}
        }
        try { await upstream.body?.cancel() } catch {}
      }
    } catch (error) {
      console.warn('[RenderMedia] provider unavailable; using Cobalt fallback:', error?.name || 'request_error')
    } finally {
      if (!streamOwnsTimeout) clearTimeout(timeout)
    }
    // Do not let a failed Render attempt keep the fallback waiting.
    // AbortController is scoped to the Render request only.
  }

  try {
    const fallback = await requestCobaltDownload(sourceUrl, mode)
    const fallbackUrl = new URL('/api/dz-tube/cobalt-proxy', request.url)
    fallbackUrl.searchParams.set('url', fallback.url)
    fallbackUrl.searchParams.set('filename', filename)
    return handleCobaltMediaProxy(new Request(fallbackUrl.toString(), { method: 'GET', headers: request.headers }), fallbackUrl)
  } catch {
    return cobaltProxyJson({ error: 'تعذر تنزيل الوسائط من Render أو Cobalt حالياً. حاول مجدداً لاحقاً.' }, 502)
  }
}

async function fetchRenderYouTubeMetadata(videoUrl, env = {}) {
  const { createRenderMetadataRequest } = await import('../lib/media/render-media-api.js')
  const spec = createRenderMetadataRequest(videoUrl, env)
  if (!spec) return null
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 12000)
  try {
    const response = await fetch(spec.url, { ...spec.init, signal: controller.signal })
    if (!response.ok) return null
    const metadata = await response.json().catch(() => null)
    return metadata?.success && metadata?.title ? metadata : null
  } catch (error) {
    console.warn('[Worker:YouTubeInsight] Render metadata request failed:', error?.name || 'request_error')
    return null
  } finally {
    clearTimeout(timeout)
  }
}

function cobaltProxyJson(payload, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
      'access-control-allow-origin': '*',
      'access-control-allow-methods': 'GET, POST, OPTIONS',
      'access-control-allow-headers': 'Content-Type, Range',
    },
  })
}

async function handleCobaltApi(request, url) {
  if (request.method === 'OPTIONS') return new Response(null, {
    status: 204,
    headers: { 'access-control-allow-origin': '*', 'access-control-allow-methods': 'GET, POST, OPTIONS', 'access-control-allow-headers': 'Content-Type, Range' },
  })
  if (request.method !== 'POST') return cobaltProxyJson({ error: 'Method not allowed' }, 405)

  const host = String(url.searchParams.get('instance') || '').toLowerCase()
  const apiPath = url.searchParams.get('path') || '/'
  if (!WORKER_COBALT_HOSTS.has(host) || !['/', '/api/json'].includes(apiPath)) {
    return cobaltProxyJson({ error: 'Cobalt instance or API path is not allowed' }, 400)
  }

  let payload
  try {
    payload = await request.json()
  } catch {
    return cobaltProxyJson({ error: 'Invalid JSON body' }, 400)
  }

  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 12000)
  try {
    const upstream = await fetch(`https://${host}${apiPath}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', accept: 'application/json' },
      body: JSON.stringify(payload),
      redirect: 'manual',
      signal: controller.signal,
    })
    const body = await upstream.text()
    return new Response(body, {
      status: upstream.status,
      headers: {
        'content-type': upstream.headers.get('content-type') || 'application/json; charset=utf-8',
        'cache-control': 'no-store',
        'access-control-allow-origin': '*',
      },
    })
  } catch (error) {
    return cobaltProxyJson({ error: 'Cobalt API unavailable', message: error?.message || 'upstream request failed' }, 502)
  } finally {
    clearTimeout(timeout)
  }
}

function isAllowedCobaltMediaUrl(value) {
  try {
    const target = new URL(value)
    if (target.protocol !== 'https:' || target.username || target.password || target.port) return false
    const host = target.hostname.toLowerCase()
    return WORKER_COBALT_HOSTS.has(host) || host === 'cobalt.tools' || host.endsWith('.cobalt.tools') ||
      host === 'googlevideo.com' ||
      host.endsWith('.googlevideo.com')
  } catch {
    return false
  }
}

async function handleCobaltMediaProxy(request, url) {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return cobaltProxyJson({ error: 'Method not allowed' }, 405)
  }

  let target
  try {
    target = new URL(url.searchParams.get('url') || '')
  } catch {
    return cobaltProxyJson({ error: 'Invalid media URL' }, 400)
  }
  if (!isAllowedCobaltMediaUrl(target.href)) {
    return cobaltProxyJson({ error: 'Media host is not allowed' }, 403)
  }

  const headers = { accept: request.headers.get('accept') || '*/*' }
  const range = request.headers.get('range')
  if (range) headers.range = range

  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 30000)
  try {
    let upstream = null
    let current = target

    // Cobalt's "redirect" result can point directly at YouTube's googlevideo CDN.
    // Follow redirects manually and validate every hop to prevent open-proxy/SSRF abuse.
    for (let hop = 0; hop <= 5; hop += 1) {
      upstream = await fetch(current.href, {
        method: request.method,
        headers,
        redirect: 'manual',
        signal: controller.signal,
      })

      if (upstream.status < 300 || upstream.status >= 400) break

      const location = upstream.headers.get('location')
      try { await upstream.body?.cancel() } catch {}
      if (!location || hop === 5) {
        return cobaltProxyJson({ error: 'Too many or invalid media redirects' }, 502)
      }

      let next
      try {
        next = new URL(location, current)
      } catch {
        return cobaltProxyJson({ error: 'Invalid media redirect target' }, 502)
      }
      if (!isAllowedCobaltMediaUrl(next.href)) {
        return cobaltProxyJson({ error: 'Media redirect host is not allowed' }, 403)
      }
      current = next
    }

    if (!upstream || !upstream.ok || (!upstream.body && request.method !== 'HEAD')) {
      const status = upstream?.status || 502
      try { await upstream?.body?.cancel() } catch {}
      return cobaltProxyJson({ error: 'Cobalt media download failed', upstreamStatus: status }, 502)
    }

    // A non-null ReadableStream does not guarantee that the provider sent any
    // bytes. Read the first non-empty chunk before returning 200 so an empty
    // upstream response is rejected and the client can try another provider.
    let mediaBody = null
    let firstChunkBytes = 0
    if (request.method !== 'HEAD') {
      const reader = upstream.body.getReader()
      let firstChunk = null
      try {
        while (true) {
          const part = await reader.read()
          if (part.done) break
          if (part.value?.byteLength) {
            firstChunk = part.value
            firstChunkBytes = part.value.byteLength
            break
          }
        }
      } catch (error) {
        try { await reader.cancel(error) } catch {}
        return cobaltProxyJson({ error: 'Cobalt media stream failed before sending data' }, 502)
      }
      if (!firstChunk) {
        try { await reader.cancel() } catch {}
        return cobaltProxyJson({ error: 'Cobalt provider returned an empty media stream' }, 502)
      }

      mediaBody = new ReadableStream({
        start(controller) {
          controller.enqueue(firstChunk)
          const pump = async () => {
            try {
              while (true) {
                const part = await reader.read()
                if (part.done) {
                  controller.close()
                  break
                }
                if (part.value?.byteLength) controller.enqueue(part.value)
              }
            } catch (error) {
              try { controller.error(error) } catch {}
            }
          }
          void pump()
        },
        cancel(reason) {
          return reader.cancel(reason)
        },
      })
    }

    const responseHeaders = new Headers()
    for (const name of ['content-type', 'content-range', 'accept-ranges', 'etag', 'last-modified']) {
      const value = upstream.headers.get(name)
      if (value) responseHeaders.set(name, value)
    }
    // This in-chat action is a download, not an inline player. Some Cobalt
    // instances omit Content-Disposition or mark media as inline; force a
    // safe attachment filename so mobile browsers save the file.
    const requestedFilename = String(url.searchParams.get('filename') || 'youtube-media')
      .replace(/[\\/\0-\x1f"]/g, '')
      .trim()
      .slice(0, 160) || 'youtube-media'
    responseHeaders.set('content-disposition', `attachment; filename*=UTF-8''${encodeURIComponent(requestedFilename)}`)
    // Do not forward upstream Content-Length: Workers may transparently decode or reframe
    // the streamed body, making the origin length stale and causing truncated/empty saves.
    if (!responseHeaders.has('content-type')) responseHeaders.set('content-type', 'application/octet-stream')
    responseHeaders.set('cache-control', 'no-store')
    responseHeaders.set('access-control-allow-origin', '*')
    responseHeaders.set('x-content-type-options', 'nosniff')
    if (request.method !== 'HEAD') responseHeaders.set('x-dz-media-first-chunk-bytes', String(firstChunkBytes))
    return new Response(mediaBody, {
      status: upstream.status,
      headers: responseHeaders,
    })
  } catch (error) {
    return cobaltProxyJson({ error: 'Cobalt media proxy unavailable', message: error?.message || 'upstream request failed' }, 502)
  } finally {
    clearTimeout(timeout)
  }
}


async function handleWorkerAlgerianTTS(request, env = {}) {
  const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type', 'Cache-Control': 'no-store' };
  if (request.method === 'OPTIONS') return new Response(null, { headers: cors });
  if (request.method !== 'POST') return new Response(JSON.stringify({ error: 'Method not allowed' }), { status: 405, headers: { ...cors, 'content-type': 'application/json' } });
  try {
    const body = await request.json();
    const lang = String(body?.lang || 'ar').slice(0, 2);
    if (lang !== 'ar') return new Response(JSON.stringify({ error: 'This route uses the Algerian Darija voice only; client fallback may be used for other languages.' }), { status: 503, headers: { ...cors, 'content-type': 'application/json' } });
    const serviceUrl = String(env.ALGERIAN_TTS_URL || '').trim();
    if (!serviceUrl) return new Response(JSON.stringify({ error: 'Algerian TTS service is not configured; client fallback may be used.' }), { status: 503, headers: { ...cors, 'content-type': 'application/json' } });
    const text = String(body?.text || '').trim();
    if (!text) return new Response(JSON.stringify({ error: 'text is required' }), { status: 400, headers: { ...cors, 'content-type': 'application/json' } });
    if (text.length > 8000) return new Response(JSON.stringify({ error: 'Text is too long. Maximum 8000 characters.' }), { status: 413, headers: { ...cors, 'content-type': 'application/json' } });
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 55000);
    try {
      const headers = { 'content-type': 'application/json', 'accept': 'audio/wav' };
      if (env.ALGERIAN_TTS_TOKEN) headers.authorization = 'Bearer ' + env.ALGERIAN_TTS_TOKEN;
      const upstream = await fetch(new URL('/tts', serviceUrl).toString(), { method: 'POST', headers, body: JSON.stringify({ text, speaker: 'rawi' }), signal: controller.signal });
      if (!upstream.ok) throw new Error('Algerian TTS upstream HTTP ' + upstream.status);
      const contentType = String(upstream.headers.get('content-type') || '').toLowerCase();
      if (!contentType.includes('audio/wav') && !contentType.includes('audio/x-wav')) throw new Error('Algerian TTS upstream returned a non-WAV response');
      const audio = await upstream.arrayBuffer();
      if (!audio.byteLength || audio.byteLength > 15 * 1024 * 1024) throw new Error('Algerian TTS audio size is invalid');
      return new Response(audio, { status: 200, headers: { ...cors, 'content-type': 'audio/wav', 'content-length': String(audio.byteLength), 'X-DZ-TTS-Provider': 'EL-HARRACHI-Lite/rawi' } });
    } finally { clearTimeout(timer); }
  } catch (error) {
    console.warn('[Worker:TTS] Algerian synthesis failed:', error?.message || error);
    return new Response(JSON.stringify({ error: 'تعذر إنشاء الصوت الجزائري حالياً. يمكن استخدام الصوت الاحتياطي في الجهاز.' }), { status: 502, headers: { ...cors, 'content-type': 'application/json' } });
  }
}

async function handleWorkerOrionDownload(request, url) {
  const cors = {
    'access-control-allow-origin': '*',
    'access-control-allow-methods': 'GET, HEAD, OPTIONS',
    'access-control-allow-headers': 'Range, Content-Type',
    'cache-control': 'no-store',
    'x-content-type-options': 'nosniff',
  }
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors })
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return new Response(JSON.stringify({ ok: false, error: 'Method not allowed' }), {
      status: 405, headers: { ...cors, 'content-type': 'application/json; charset=utf-8' },
    })
  }
  try {
    const prefix = '/api/android-apps/download/'
    const encodedId = url.pathname.slice(prefix.length)
    let appId = ''
    try { appId = decodeURIComponent(encodedId) } catch {}
    if (!appId || appId.includes('/') || !/^[a-z0-9][a-z0-9._-]{0,119}$/i.test(appId)) {
      return new Response(JSON.stringify({ ok: false, error: 'معرّف التطبيق غير صالح.' }), {
        status: 400, headers: { ...cors, 'content-type': 'application/json; charset=utf-8' },
      })
    }
    const result = await getOrionAppForDownload(appId)
    if (!result?.asset?.url || !isAllowedDownloadUrl(result.asset.url)) {
      return new Response(JSON.stringify({ ok: false, error: 'لا يتوفر ملف تنزيل موثوق لهذا التطبيق حالياً.' }), {
        status: 404, headers: { ...cors, 'content-type': 'application/json; charset=utf-8' },
      })
    }
    const upstreamHeaders = { 'User-Agent': 'DZ-Agent-Orion-App-Finder/1.0', 'Accept': 'application/octet-stream,*/*' }
    const range = request.headers.get('range')
    if (range) upstreamHeaders.Range = range
    const upstream = await fetch(result.asset.url, {
      method: request.method, redirect: 'follow', headers: upstreamHeaders,
      signal: AbortSignal.timeout(12 * 60 * 1000),
    })
    if (!upstream.ok || (request.method !== 'HEAD' && !upstream.body)) {
      return new Response(JSON.stringify({ ok: false, error: 'فشل جلب ملف التطبيق من مصدر Orion.' }), {
        status: 502, headers: { ...cors, 'content-type': 'application/json; charset=utf-8' },
      })
    }
    // The final signed CDN URL may have no file extension. Validate HTTPS + host only.
    if (!isAllowedDownloadHost(upstream.url)) {
      try { await upstream.body?.cancel() } catch {}
      return new Response(JSON.stringify({ ok: false, error: 'أعاد المصدر رابطاً خارج قائمة المصادر المسموحة.' }), {
        status: 502, headers: { ...cors, 'content-type': 'application/json; charset=utf-8' },
      })
    }
    const upstreamType = String(upstream.headers.get('content-type') || '').toLowerCase()
    if (upstreamType.includes('text/html') || upstreamType.includes('application/json')) {
      try { await upstream.body?.cancel() } catch {}
      return new Response(JSON.stringify({ ok: false, error: 'أعاد مصدر التنزيل صفحة ويب بدلاً من ملف التطبيق.' }), {
        status: 502, headers: { ...cors, 'content-type': 'application/json; charset=utf-8' },
      })
    }
    const rawName = result.asset.name || new URL(result.asset.url).pathname.split('/').pop() || (appId + '.apk')
    const filename = String(rawName).replace(/[^a-zA-Z0-9._-]/g, '_').slice(-120) || (appId + '.apk')
    const headers = new Headers(cors)
    headers.set('content-type', upstream.headers.get('content-type') || 'application/octet-stream')
    headers.set('content-disposition', 'attachment; filename="' + filename + '"')
    for (const name of ['content-range', 'accept-ranges', 'etag', 'last-modified']) {
      const value = upstream.headers.get(name)
      if (value) headers.set(name, value)
    }
    // Stream directly: no full APK Buffer in the Worker or Blob in the browser.
    return new Response(request.method === 'HEAD' ? null : upstream.body, {
      status: upstream.status === 206 ? 206 : 200, headers,
    })
  } catch (error) {
    console.warn('[Worker:OrionDownload] failed:', error?.message || error)
    return new Response(JSON.stringify({ ok: false, error: 'تعذر تنزيل الملف حالياً. حاول مرة أخرى لاحقاً.' }), {
      status: 502, headers: { ...cors, 'content-type': 'application/json; charset=utf-8' },
    })
  }
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url)

    // Admin-secret protected, single-device FCM delivery endpoint. Never public/broadcast.
    if (url.pathname === '/api/dz-agent/push/send') return handleDzPushSend(request, env)

    // Authenticated Android push-token registration; isolated from existing app APIs.
    if (url.pathname === '/api/dz-agent/push/register' || url.pathname === '/api/dz-agent/push/unregister') {
      return handleDzPushRegistration(request, env)
    }

    // Isolated live-search skill endpoint for DZ Agent only.
    if (url.pathname === '/api/skills/live-search') return handleWorkerLiveSearchSkill(request, env);

    // Canonical deployment/version endpoint for Cloudflare production.
    // The old /api/version implementation depended on Vercel environment
    // variables, but dzagent.app is now served by a Cloudflare Worker.
    // Read the exact version.json generated by the deployment workflow so
    // the frontend and Service Worker observe the same deployment marker.
    if ((url.pathname === '/api/version' || url.pathname === '/version.json') && request.method === 'GET') {
      try {
        const data = WORKER_BUILD_INFO
        if (!data?.commit || !data?.deployedAt) {
          throw new Error('Build metadata is missing commit or deployedAt')
        }
        const isApiVersion = url.pathname === '/api/version'
        const body = isApiVersion
          ? { ...data, status: 'ok', runtime: 'cloudflare-workers', serverTime: new Date().toISOString() }
          : data
        return new Response(JSON.stringify(body), {
          status: 200,
          headers: {
            'content-type': 'application/json; charset=utf-8',
            'cache-control': 'no-store, no-cache, must-revalidate, max-age=0',
            'cdn-cache-control': 'no-store',
            'pragma': 'no-cache',
            'expires': '0',
            'access-control-allow-origin': '*',
            'x-dz-version-source': 'worker-build-info',
          },
        })
      } catch (e) {
        return new Response(JSON.stringify({
          status: 'error',
          runtime: 'cloudflare-workers',
          error: 'version_unavailable',
          message: e?.message || 'version endpoint unavailable',
        }), {
          status: 503,
          headers: {
            'content-type': 'application/json; charset=utf-8',
            'cache-control': 'no-store, no-cache, must-revalidate, max-age=0',
            'cdn-cache-control': 'no-store',
            'access-control-allow-origin': '*',
          },
        })
      }
    }

    // Allowlisted same-origin file proxy with byte-range support for PDF.js.
    if (url.pathname === '/api/tools/books/file' && (request.method === 'GET' || request.method === 'HEAD')) {
      const rawFileUrl = String(url.searchParams.get('url') || '')
      const { isAllowedBookFileUrl } = await import('../lib/book-file-access.js')
      if (!isAllowedBookFileUrl(rawFileUrl)) return new Response('Unsupported book file URL', { status: 400 })
      let target = new URL(rawFileUrl)
      const upstreamHeaders = new Headers()
      const range = request.headers.get('range')
      const ifRange = request.headers.get('if-range')
      if (range) upstreamHeaders.set('range', range)
      if (ifRange) upstreamHeaders.set('if-range', ifRange)
      try {
        let upstream = null
        for (let redirect = 0; redirect <= 4; redirect++) {
          upstream = await fetch(target.toString(), { method: request.method, headers: upstreamHeaders, redirect: 'manual' })
          if (![301, 302, 303, 307, 308].includes(upstream.status)) break
          const location = upstream.headers.get('location')
          if (!location || redirect === 4) return new Response('Book source redirect unavailable', { status: 502 })
          target = new URL(location, target)
          if (!isAllowedBookFileUrl(target.toString())) return new Response('Book source redirect is not allowed', { status: 403 })
        }
        if (!upstream || (!upstream.ok && upstream.status !== 206)) return new Response('Book source file unavailable', { status: upstream?.status || 502 })
        const headers = new Headers()
        for (const name of ['content-length', 'content-range', 'accept-ranges', 'etag', 'last-modified']) {
          const value = upstream.headers.get(name)
          if (value) headers.set(name, value)
        }
        const ext = target.pathname.split('/').pop()?.split('.').pop()?.toLowerCase() || ''
        const bookMimeTypes = { pdf: 'application/pdf', docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', epub: 'application/epub+zip', txt: 'text/plain; charset=utf-8', zip: 'application/zip', rar: 'application/vnd.rar' }
        headers.set('content-type', bookMimeTypes[ext] || upstream.headers.get('content-type') || 'application/octet-stream')
        const fileName = (target.pathname.split('/').pop() || 'book-file').replaceAll('"', '_').replaceAll(String.fromCharCode(92), '_').replaceAll(String.fromCharCode(13), '_').replaceAll(String.fromCharCode(10), '_')
        headers.set('content-disposition', (url.searchParams.get('download') === '1' ? 'attachment' : 'inline') + '; filename="' + fileName + '"')
        headers.set('cache-control', url.searchParams.get('download') === '1' ? 'private, no-store' : 'public, max-age=300')
        headers.set('x-content-type-options', 'nosniff')
        headers.set('access-control-allow-origin', '*')
        headers.set('access-control-expose-headers', 'Content-Length, Content-Range, Accept-Ranges, Content-Disposition')
        return new Response(request.method === 'HEAD' ? null : upstream.body, { status: upstream.status, headers })
      } catch (error) {
        console.warn('[Worker:BookFile] proxy failed:', error?.message || error)
        return new Response('تعذر جلب ملف الكتاب من المصدر حالياً.', { status: 502 })
      }
    }
    // Keyless multi-source book search; preserve the existing client-side book UI.
    if (url.pathname === '/api/tools/books' && request.method === 'GET') {
      const query = String(url.searchParams.get('q') || '').trim().slice(0, 180)
      if (!query) return Response.json({ books: [], total: 0, error: 'q is required' }, { status: 400 })
      const cacheKey = new Request(url.toString(), { method: 'GET' })
      const cache = globalThis.caches?.default
      if (cache) {
        try { const cached = await cache.match(cacheKey); if (cached) return cached } catch {}
      }
      try {
        const { searchBooks } = await import('../lib/skills/book-search-skill.js')
        const result = await searchBooks(query, Math.min(12, Number(url.searchParams.get('limit')) || 8))
        const response = Response.json({ books: result.books.map(book => ({ key: book.id, title: book.title, authors: book.authors ? [book.authors] : [], year: Number(book.year) || null, cover: null, pages: null, subjects: [], url: book.sourceUrl, previewUrl: book.previewUrl || '', downloadUrl: book.downloadUrl || '', downloadAvailable: !!book.downloadUrl, format: book.format || '', source: book.source || '', access: book.access || '', description: book.description || '' })), total: result.books.length, sources: result.sources, unavailableSources: result.unavailableSources }, { headers: { 'cache-control': 'public, max-age=120, s-maxage=120, stale-while-revalidate=300' } })
        if (cache) ctx.waitUntil(cache.put(cacheKey, response.clone()).catch(() => {}))
        return response
      } catch (error) {
        console.warn('[Worker:Books] search failed:', error?.message || error)
        return Response.json({ books: [], total: 0, error: 'تعذّر الوصول إلى مصادر الكتب حالياً.' }, { status: 502 })
      }
    }
    // Stream Orion APKs directly, bypassing the buffering Express bridge.
    if (url.pathname.startsWith('/api/android-apps/download/')) return handleWorkerOrionDownload(request, url)
    if (url.pathname === '/api/tts/edge') return handleWorkerAlgerianTTS(request, env)
    // Keep DZ Chat on its existing persistent Durable Object namespace.
    if (url.pathname === '/ws/chat' || url.pathname.startsWith('/api/chat-room/')) {
      const namespace = env.DZ_CHAT_ROOM
      if (!namespace) return new Response(JSON.stringify({ ok: false, error: 'DZ Chat storage is not configured' }), { status: 503, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } })
      const stub = namespace.get(namespace.idFromName('global'))
      if (url.pathname === '/api/chat-room/send' && request.method === 'POST') {
        const payload = await request.clone().json().catch(() => ({}))
        const response = await stub.fetch(request)
        if (!response.ok || !/^@(dzagent|dzgpt)\\b/i.test(String(payload.text || '').trim())) return response
        const result = await response.clone().json().catch(() => ({}))
        if (!result.ok) return response
        const agentCall = /^@dzagent\\b/i.test(String(payload.text || '').trim())
        const query = String(payload.text || '').replace(/^@(dzagent|dzgpt)\\b\\s*/i, '').trim()
        let botText = ''
        try {
          const aiRequest = new Request(new URL('/api/dz-agent-chat', request.url), { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ messages: [{ role: 'user', content: query }] }) })
          const aiPayload = await (await fetchChatDirect(aiRequest, env)).json()
          botText = String(aiPayload.content || aiPayload.message || '').trim()
        } catch (error) { console.warn('[Worker:DZChat] AI reply failed:', error?.message || error) }
        if (!botText) botText = 'وصلت رسالتك إلى الدردشة، لكن تعذر الحصول على رد الوكيل الذكي حالياً. حاول مرة أخرى بعد قليل.'
        const botMsg = { id: crypto.randomUUID(), from: 'DZ AGENT 🤖', fromId: 'dzagent', gender: 'bot', text: botText, timestamp: Date.now(), isBot: true, botType: agentCall ? 'agent' : 'gpt', isMarkdown: true, triggeredBy: payload.sessionId || '', room: payload.room || 'عام' }
        try { await stub.fetch(new Request('https://dz-chat-room.internal/_internal/bot-message', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ msg: botMsg }) })) }
        catch (error) { console.warn('[Worker:DZChat] bot message persistence failed:', error?.message || error) }
        return new Response(JSON.stringify({ ...result, botMsg }), { status: response.status, headers: response.headers })
      }
      return stub.fetch(request)
    }
    if (url.pathname === '/api/social-download') {
      const { handleNadirSocialDownloadRequest } = await import('../lib/media/nadir-social-downloader.js')
      return handleNadirSocialDownloadRequest(request, env)
    }
    if (url.pathname === '/api/youtube-download') return handleYoutubeDownloadApi(request, env)
    if (url.pathname === '/api/dz-tube/tubepull-proxy') return handleTubePullMediaProxy(request, url)
    if (url.pathname === '/api/dz-tube/render-proxy') return handleRenderMediaProxy(request, url, env)
    if (url.pathname === '/api/dz-tube/cobalt-api') return handleCobaltApi(request, url)
    if (url.pathname === '/api/dz-tube/cobalt-proxy') return handleCobaltMediaProxy(request, url)
    const isApiOrWebSocketPath =
      url.pathname === '/api' ||
      url.pathname.startsWith('/api/') ||
      url.pathname === '/ws' ||
      url.pathname.startsWith('/ws/')

    // ── Static assets → ASSETS binding (dist/) ────────────────────────────
    if (!isApiOrWebSocketPath) {
      if (env.ASSETS) {
        const asset = await env.ASSETS.fetch(request)
        // Keep the public brand correct even if an edge has a stale HTML
        // asset from before the rename. This only touches user-facing shell
        // metadata; routes, script URLs, and all application behavior remain
        // unchanged.
        if (
          asset.ok &&
          (url.pathname === '/' ||
            url.pathname === '/index.html' ||
            url.pathname === '/manifest.webmanifest')
        ) {
          const headers = new Headers(asset.headers)
          const body = (await asset.text()).replaceAll('DZ GPT', 'DZ AGENT')
          return new Response(body, { status: asset.status, headers })
        }

        // BrowserRouter needs the application shell for direct navigations and
        // refreshes such as /dz-agent. Only fall back for document-like
        // requests or extensionless paths: a missing .js/.css/image must stay
        // a real 404, and /api/* and /ws/* never enter this branch.
        const lastPathSegment = url.pathname.split('/').pop() || ''
        const acceptsHtml = (request.headers.get('accept') || '')
          .toLowerCase()
          .includes('text/html')
        const isDocumentRequest = request.method === 'GET' || request.method === 'HEAD'
        const isExtensionlessPath = !lastPathSegment.includes('.')

        if (isDocumentRequest && (acceptsHtml || isExtensionlessPath)) {
          const indexRequest = new Request(new URL('/index.html', request.url), {
            method: request.method,
            headers: request.headers,
          })
          const spaShell = await env.ASSETS.fetch(indexRequest)
          if (spaShell.ok) return spaShell
        }

        return asset
      }
      return new Response('Not Found', { status: 404 })
    }

    // ── API routes → Express ───────────────────────────────────────────────
    try {
      // Direct Worker-native routes (no server.js needed)
      // GitHub OAuth must be handled by the Worker-native implementation before the Express bridge.
      // This keeps /api/auth/github and its callback on the same Cloudflare runtime that owns the encrypted OAuth cookie.
      if (url.pathname === '/api/auth/github' || url.pathname === '/api/auth/github/callback' || url.pathname === '/api/auth/github/logout') {
        return fetchChatDirect(request, env)
      }


      if (url.pathname === '/api/radio/browser/algeria' && request.method === 'GET') {
        try {
          const data = await fetchWorkerRadioBrowser('stations/bycountry/algeria?hidebroken=true&order=votes&reverse=true&limit=80')
          return workerRadioJson(data)
        } catch (error) {
          return workerRadioJson({ error: 'Radio Browser unavailable', message: error?.message || 'Radio Browser mirrors unavailable' }, 503)
        }
      }
      if (url.pathname === '/api/radio/browser/france' && request.method === 'GET') {
        try {
          const data = await fetchWorkerRadioBrowser('stations/bycountrycodeexact/FR?hidebroken=true&order=votes&reverse=true&limit=100')
          return workerRadioJson(data)
        } catch (error) {
          return workerRadioJson({ error: 'Radio Browser unavailable', message: error?.message || 'Radio Browser mirrors unavailable' }, 503)
        }
      }
      if (url.pathname === '/api/radio/browser/english' && request.method === 'GET') {
        try {
          const data = await fetchWorkerRadioBrowser('stations/bylanguage/english?hidebroken=true&order=votes&reverse=true&limit=120')
          return workerRadioJson(data)
        } catch (error) {
          return workerRadioJson({ error: 'Radio Browser unavailable', message: error?.message || 'Radio Browser mirrors unavailable' }, 503)
        }
      }
      if (url.pathname === '/api/radio/browser/usa' && request.method === 'GET') {
        try {
          const data = await fetchWorkerRadioBrowser('stations/bycountrycodeexact/US?hidebroken=true&order=votes&reverse=true&limit=100')
          return workerRadioJson(data)
        } catch (error) {
          return workerRadioJson({ error: 'Radio Browser unavailable', message: error?.message || 'Radio Browser mirrors unavailable' }, 503)
        }
      }
      if (url.pathname === '/api/radio/browser/all' && request.method === 'GET') {
        try {
          const data = await fetchWorkerRadioBrowser('stations?hidebroken=true&order=votes&reverse=true&limit=250')
          return workerRadioJson(data)
        } catch (error) {
          return workerRadioJson({ error: 'Radio Browser unavailable', message: error?.message || 'Radio Browser mirrors unavailable' }, 503)
        }
      }
      if (url.pathname === '/api/radio/browser/podcasts' && request.method === 'GET') {
        try { return workerRadioJson(await fetchWorkerRadioPodcasts()) }
        catch (error) { return workerRadioJson({ error: 'Podcast feeds unavailable', message: error?.message || 'Podcast feeds unavailable' }, 503) }
      }
      if (url.pathname === '/api/radio/browser/search' && request.method === 'GET') {
        const name = (url.searchParams.get('name') || '').trim()
        if (!name) return workerRadioJson({ error: 'name query param required' }, 400)
        try {
          const data = await fetchWorkerRadioBrowser('stations/search?name=' + encodeURIComponent(name) + '&hidebroken=true&order=votes&reverse=true&limit=30')
          return workerRadioJson(data)
        } catch (error) {
          return workerRadioJson({ error: 'Radio Browser unavailable', message: error?.message || 'Radio Browser mirrors unavailable' }, 503)
        }
      }
      const radioStreamPrefix = '/api/radio/stream/'
      if (url.pathname.startsWith(radioStreamPrefix) && request.method === 'GET') {
        const stationKey = decodeURIComponent(url.pathname.slice(radioStreamPrefix.length)).toLowerCase()
        return fetchWorkerRadioStream(request, stationKey)
      }

      if (url.pathname === '/api/dz-vision/search' && request.method === 'GET') {
        return handleDzVisionSearch(request, env);
      }

      // DZ CINÉMA source checks use curated IDs only; no arbitrary URL or media proxy.
      if (url.pathname === '/api/dz-cinema/verify' && request.method === 'GET') {
        const sourceId = String(url.searchParams.get('sourceId') || '').trim().slice(0, 80)
        if (!sourceId) return Response.json({ error: 'sourceId is required' }, { status: 400, headers: { 'cache-control': 'no-store' } })
        const result = await checkCinemaSource(sourceId)
        return Response.json(result, { headers: { 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' } })
      }

      if (url.pathname === '/api/dz-agent/weather' && request.method === 'GET') {
        return fetchWeatherDirect(request)
      }
      if (url.pathname === '/api/dz-agent/prayer' && request.method === 'GET') {
        return fetchPrayerDirect(request)
      }
      if (url.pathname === '/api/dz-agent/health') {
        return handleWorkerHealthAgent(request, env)
      }

      if (url.pathname === '/api/dz-agent/doctor-search' && request.method === 'POST') {
        try {
          const payload = await request.json()
          const speciality = String(payload?.speciality || '').trim()
          const city = String(payload?.city || '').trim()
          const userLocation = payload?.userLocation || null
          if (!speciality || !city) {
            return new Response(JSON.stringify({ results: [], error: 'speciality and city are required' }), {
              status: 400,
              headers: { 'content-type': 'application/json', 'cache-control': 'no-store' }
            })
          }
          const { searchDoctors } = await import('../lib/doctorSearch.js')
          const result = await searchDoctors({ speciality, city, userLocation })
          return new Response(JSON.stringify({
            results: result.results || [],
            errors: result.errors || [],
            cached: !!result.cached,
            model: 'doctor-search'
          }), {
            headers: {
              'content-type': 'application/json',
              'cache-control': 'no-store',
              'Access-Control-Allow-Origin': '*',
              'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
              'Access-Control-Allow-Headers': 'Content-Type',
            }
          })
        } catch (e) {
          console.warn('[Worker:DoctorSearchAPI] failed:', e?.message || e)
          return new Response(JSON.stringify({ results: [], error: 'تعذّر جلب نتائج الأطباء حالياً' }), {
            status: 200,
            headers: { 'content-type': 'application/json', 'cache-control': 'no-store' }
          })
        }
      }

      if (url.pathname === '/api/dz-agent-chat' && request.method === 'POST') {
        return fetchChatDirect(request, env)
      }
      if (url.pathname === '/api/dz-agent/news' && request.method === 'GET') {
        return fetchNewsDirect(request, ctx)
      }
      if (url.pathname === '/api/dz-agent/news/article' && request.method === 'GET') {
        return fetchNewsArticleDirect(request)
      }
      if (url.pathname === '/api/national-team/news' && request.method === 'GET') {
        return fetchNationalTeamNewsDirect(request)
      }

      // Preserve the body for a Worker-native fallback. The Express bridge
      // consumes the original stream before we can inspect its response.
      const newsRequest = (
        request.method === 'POST' &&
        url.pathname === '/api/dz-agent-chat'
      ) ? request.clone() : null
      // Serve the Algeria-news card before loading the Node compatibility
      // bridge. This makes the keyless news path independent of Express,
      // whose optional stream modules can fail during a Worker cold start.
      if (newsRequest) {
        const directNews = await fetchWorkerNewsFallback(newsRequest)
        if (directNews) return directNews
      }



      const app = await getApp(env)
      const response = await handleWithExpress(app, request)
      return response
    } catch (err) {
      console.error('[Worker] Fatal:', err?.message, '\n', err?.stack?.split('\n').slice(0,3).join('\n'))
      return new Response(
        JSON.stringify({ error: 'Server error', message: err?.message, stack: err?.stack?.split("\\n").slice(0, 10).join("\\n") }),
        { status: 500, headers: {
        'content-type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
      } }
      )
    }
  },
}
