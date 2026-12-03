// DZ Agent — DemoLab-inspired research quality audit.
// This is a read-only reporting layer: it never changes routing, fetching, or answers.
function getHost(url) {
  try {
    const host = new URL(String(url || '')).hostname.toLowerCase().replace(/^www\\./, '')
    return host || ''
  } catch {
    return ''
  }
}

export function buildResearchAudit({ plan = {}, stepResults = [], citations = [] } = {}) {
  const results = Array.isArray(stepResults) ? stepResults : []
  const refs = Array.isArray(citations) ? citations : []
  const completedSteps = results.filter(result => !result?.error && (
    (Array.isArray(result?.items) && result.items.length > 0) ||
    result?.kind === 'builder' ||
    result?.ok === true
  )).length
  const failedSteps = results.filter(result => !!result?.error).length
  const domains = [...new Set(refs.map(ref => getHost(ref?.url)).filter(Boolean))]
  const warnings = []

  if (refs.length === 0) warnings.push('no_cited_sources')
  else if (domains.length < 2) warnings.push('single_domain_evidence')
  if (failedSteps > 0) warnings.push('some_research_steps_failed')
  if (Array.isArray(plan.steps) && plan.steps.length > 1 && completedSteps < Math.min(2, plan.steps.length)) {
    warnings.push('limited_subquery_coverage')
  }

  return {
    plannedSubqueries: Array.isArray(plan.subqueries) ? plan.subqueries.length : 0,
    plannedSteps: Array.isArray(plan.steps) ? plan.steps.length : 0,
    completedSteps,
    failedSteps,
    citationCount: refs.length,
    distinctDomains: domains.length,
    crossSourceCoverage: domains.length >= 2,
    evidenceLevel: refs.length === 0 ? 'none' : domains.length >= 2 ? 'multi-domain' : 'single-domain',
    warnings,
  }
}
