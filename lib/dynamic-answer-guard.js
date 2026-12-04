/**
 * Dynamic-only orchestration and evidence gate for DZ Agent.
 *
 * IMPORTANT: This module is called only after Worker deterministic routes,
 * owner/developer answers, doctor/app/map/media agents, and lookupStaticFact
 * have had the opportunity to return. It never rewrites or verifies those
 * programmed responses.
 */
export async function buildDynamicIntentContext(query = '', history = []) {
  const text = String(query || '').trim()
  if (!text) return { classification: null, prompt: '' }

  try {
    // Lazy-load the classifier only after deterministic Worker routes have returned.
    const { classifyIntent, buildIntentBlock } = await import('./dz-intent-router.js')
    const classification = classifyIntent(text, Array.isArray(history) ? history : [])
    if (!classification || classification.intent === 'GREETING' ||
        classification.intent === 'UNKNOWN' || classification.confidence < 25) {
      return { classification: classification || null, prompt: '' }
    }
    return {
      classification,
      prompt: buildIntentBlock(classification),
    }
  } catch {
    // Classification is advisory; failure must never block the existing AI path.
    return { classification: null, prompt: '' }
  }
}

/**
 * Checks source traceability and cross-domain corroboration. This is deliberately
 * not described as factual verification: domain diversity alone cannot prove truth.
 */
export function auditResearchEvidence({ sources = [], context = '' } = {}) {
  const valid = []
  const seenUrls = new Set()
  const domains = new Set()
  for (const item of Array.isArray(sources) ? sources : []) {
    const raw = typeof item === 'string' ? item : item?.url
    if (!raw) continue
    try {
      const url = new URL(String(raw))
      if (!['https:', 'http:'].includes(url.protocol) || !url.hostname) continue
      const canonical = url.href
      if (seenUrls.has(canonical)) continue
      seenUrls.add(canonical)
      domains.add(url.hostname.toLowerCase().replace(/^www\./, ''))
      valid.push(item)
    } catch {}
  }
  const hasContext = String(context || '').trim().length > 80
  const domainCount = domains.size
  const status = !valid.length || !hasContext
    ? 'no-evidence'
    : domainCount >= 2
      ? 'multi-source'
      : 'single-source'
  return {
    status,
    sourceCount: valid.length,
    distinctDomainCount: domainCount,
    hasResearchContext: hasContext,
    corroboratedAcrossDomains: status === 'multi-source',
    limitation: status === 'multi-source'
      ? 'مصادر متعددة النطاقات؛ هذا مؤشر corroboration وليس ضماناً لصحة كل ادعاء.'
      : status === 'single-source'
        ? 'مصدر واحد فقط؛ يجب توضيح محدودية التحقق وعدم تقديم المعلومة كحقيقة مؤكدة.'
        : 'لا توجد أدلة مصدرية كافية؛ لا تخمّن ولا تدّعِ إجراء تحقق.',
  }
}

export function buildEvidencePolicy(audit) {
  if (audit?.status === 'multi-source') {
    return 'افحص ما إذا كانت المصادر المستقلة تدعم الادعاء نفسه. تعدد النطاقات ليس وحده إثباتاً؛ لا تضف تفاصيل غير موجودة في الأدلة، وصرّح بأي تعارض.'
  }
  if (audit?.status === 'single-source') {
    return 'الأدلة من مصدر واحد فقط. انسب المعلومة إلى ذلك المصدر وصرّح بأن التحقق محدود؛ لا تصفها بأنها مؤكدة ولا تضف تفاصيل غير مسندة.'
  }
  return 'لا تتوفر أدلة مصدرية كافية. صرّح بعدم القدرة على التحقق، واطلب توضيحاً أو مصدراً عند الحاجة؛ لا تخمّن ولا تستخدم معلومات متغيرة من الذاكرة.'
}
