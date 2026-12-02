const asText = value => typeof value === 'string' ? value.trim() : ''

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
    const hasFinalScore = value => value !== null && value !== undefined && !/^[-–—\\s]*$/.test(String(value))
    const played = typeof match.played === 'boolean'
      ? match.played
      : hasFinalScore(homeScore) && hasFinalScore(awayScore)
    return [{
      round: asText(match.round), home, away, homeLogo: asText(match.homeLogo), awayLogo: asText(match.awayLogo), homeScore, awayScore, played,
      date: asText(match.date), time: asText(match.time), link: asText(match.link),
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
  }
}


export function filterLfpDashboardMatches(matches, filter = 'upcoming') {
  if (!Array.isArray(matches)) return []
  return matches.filter(match => filter === 'results' ? match?.played === true : match?.played !== true)
}
