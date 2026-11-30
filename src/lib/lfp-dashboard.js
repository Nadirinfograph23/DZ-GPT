const asText = value => typeof value === 'string' ? value.trim() : ''

function hasFinalScore(value) {
  if (typeof value === 'number') return Number.isFinite(value) && value >= 0
  if (typeof value !== 'string') return false
  const score = value.trim()
  return /^\d+(?:\.\d+)?$/.test(score)
}

export function normalizeLfpDashboardPayload(payload = {}) {
  const data = payload && typeof payload === 'object' ? payload : {}
  const rawMatches = Array.isArray(data.matches) ? data.matches : []
  const matches = rawMatches.flatMap(match => {
    if (!match || typeof match !== 'object') return []
    const home = asText(match.home)
    const away = asText(match.away)
    if (!home || !away) return []
    const homeScore = typeof match.homeScore === 'number' || typeof match.homeScore === 'string' ? match.homeScore : null
    const awayScore = typeof match.awayScore === 'number' || typeof match.awayScore === 'string' ? match.awayScore : null
    const live = match.live === true || ['live', 'inprogress'].includes(asText(match.statusType).toLowerCase())
    // Scores are the source of truth: some providers send played=false for
    // completed fixtures, while others send "-" or blank scores for fixtures.
    // Never classify a live match or a dash/placeholder as a final result.
    const played = !live && hasFinalScore(homeScore) && hasFinalScore(awayScore)
    return [{
      round: asText(match.round), home, away, homeScore, awayScore, played, live,
      date: asText(match.date), time: asText(match.time), link: asText(match.link), source: asText(match.source),
    }]
  })
  const rawArticles = Array.isArray(data.articles) ? data.articles : []
  const articles = rawArticles.flatMap(article => {
    if (!article || typeof article !== 'object') return []
    const title = asText(article.title)
    return title ? [{ title, link: asText(article.link), date: asText(article.date) }] : []
  })
  return {
    matches,
    articles,
    fetchedAt: asText(data.fetchedAt) || new Date().toISOString(),
    source: asText(data.source) || 'LFP',
    sourcesUsed: Array.isArray(data.sourcesUsed) ? data.sourcesUsed.map(asText).filter(Boolean) : [],
  }
}

function matchDateValue(value) {
  const raw = asText(value)
  const local = raw.match(/^(\d{1,2})[/. -](\d{1,2})[/. -](\d{4})/)
  if (local) return Date.UTC(Number(local[3]), Number(local[2]) - 1, Number(local[1]))
  const timestamp = Date.parse(raw)
  return Number.isFinite(timestamp) ? timestamp : null
}

export function filterLfpDashboardMatches(matches, filter = 'upcoming') {
  if (!Array.isArray(matches)) return []
  return matches
    .filter(match => filter === 'results' ? match?.played === true : match?.played !== true)
    .map((match, index) => ({ match, index, date: matchDateValue(match?.date) }))
    .sort((a, b) => {
      if (a.date === null && b.date === null) return a.index - b.index
      if (a.date === null) return 1
      if (b.date === null) return -1
      return filter === 'results' ? b.date - a.date : a.date - b.date
    })
    .map(entry => entry.match)
}
