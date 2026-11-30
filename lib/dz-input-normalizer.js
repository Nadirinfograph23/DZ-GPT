/**
 * DZ Agent — fast, conservative input normalization.
 *
 * Zero external calls/dependencies. It only prepares a private analysis copy;
 * the original user message is never rewritten before model generation.
 */

const ARABIC_INTENT_LEXICON = [
  'واش', 'وش', 'كيفاش', 'كيفاه', 'علاش', 'علاه', 'وين', 'فين', 'شكون',
  'شحال', 'قداه', 'فوقاش', 'وقتاش', 'اليوم', 'غدوة', 'البارح', 'درك',
  'دروك', 'ضرك', 'مباراة', 'مباريات', 'مقابلة', 'مقابلات', 'نتيجة',
  'نتائج', 'الدوري', 'ترتيب', 'الترتيب', 'أخبار', 'الأخبار', 'خبر',
  'جديد', 'عاجل', 'الطقس', 'طقس', 'الجو', 'حرارة', 'مطر', 'رياح',
  'يلعب', 'ماتش', 'ماتشات', 'سعر', 'السعر', 'الصرف', 'الدولار',
  'اليورو', 'طبيب', 'الطبيب', 'صحة', 'مشكل', 'مشكلة', 'خطأ', 'يخدم',
  'يعمل', 'برمجة', 'شرح', 'معنى', 'مقارنة', 'الأفضل', 'أحسن', 'نحب',
  'حاب', 'نقدر', 'كاين', 'ماكانش', 'بصح', 'بزاف', 'مليح', 'برك', 'راني',
  'واش صرا'
];

function foldArabic(value = '') {
  return String(value)
    .normalize('NFKC')
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .toLowerCase();
}

function editDistanceAtMostOne(a, b) {
  if (a === b) return 0;
  if (Math.abs(a.length - b.length) > 1) return 2;
  let i = 0, j = 0, edits = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) { i++; j++; continue; }
    if (++edits > 1) return 2;
    if (a.length > b.length) i++;
    else if (b.length > a.length) j++;
    else { i++; j++; }
  }
  if (i < a.length || j < b.length) edits++;
  return edits;
}

const CANONICAL_WORDS = new Map();
for (const word of ARABIC_INTENT_LEXICON) {
  const key = foldArabic(word);
  if (key.length >= 4 && !CANONICAL_WORDS.has(key)) CANONICAL_WORDS.set(key, word);
}
const LEXICON = [...CANONICAL_WORDS.entries()];

function suggestArabicWord(token) {
  const key = foldArabic(token);
  if (CANONICAL_WORDS.has(key)) return CANONICAL_WORDS.get(key);
  // Do not fuzzy-correct short words, Latin/Arabizi, digits, or names.
  if (key.length < 5 || !/^[\u0600-\u06FF]+$/u.test(token)) return token;
  let bestDistance = 2;
  let best = null;
  let tied = false;
  for (const [candidateKey, canonical] of LEXICON) {
    if (Math.abs(candidateKey.length - key.length) > 1) continue;
    const distance = editDistanceAtMostOne(key, candidateKey);
    if (distance < bestDistance) {
      bestDistance = distance;
      best = canonical;
      tied = false;
    } else if (distance === bestDistance && distance <= 1 && canonical !== best) {
      tied = true;
    }
  }
  return bestDistance === 1 && best && !tied ? best : token;
}

/**
 * Returns a corrected analysis copy plus transparent correction metadata.
 * Corrections are deliberately limited to common intent/dialect vocabulary.
 */
export function normalizeNoisyInput(input = '') {
  const original = String(input ?? '');
  const parts = original.match(/[\u0600-\u06FF]+|[^\u0600-\u06FF]+/gu) || [];
  const corrections = [];
  let normalized = '';
  for (const part of parts) {
    if (!/^[\u0600-\u06FF]+$/u.test(part)) {
      normalized += part;
      continue;
    }
    const suggested = suggestArabicWord(part);
    if (suggested !== part && corrections.length < 3) {
      corrections.push({ from: part, to: suggested });
    }
    normalized += suggested;
  }
  return { normalized, corrections };
}

export function isLikelyFollowUp(message = '') {
  const value = String(message ?? '').trim().toLowerCase();
  if (!value || value.length > 70) return false;
  const words = value.split(/\s+/).filter(Boolean);
  if (words.length > 5) return false;
  return /^(?:و\s|وال|وفي|ومع|وماذا|وبالنسبة|طيب|تمام|كمل|كمّل|تابع|زيد|زيدني|نفس|هذا|هذي|وهذا|وهي|والثاني|الثاني|اعطيني\s+المزيد|المزيد|more\b|and\b|what about\b)/u.test(value);
}

export function getPreviousUserMessage(history = [], currentMessage = '') {
  if (!Array.isArray(history)) return null;
  const comparable = value => foldArabic(value)
    .replace(/[؟?!.،,؛:()[\]{}"'«»]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const current = comparable(currentMessage);
  for (let i = history.length - 1; i >= 0; i--) {
    const item = history[i];
    if (!item || (item.role !== 'user' && item.sender !== 'user')) continue;
    const content = typeof item.content === 'string' ? item.content.trim() : '';
    if (!content || comparable(content) === current) continue;
    return content;
  }
  return null;
}
