const asText = value => typeof value === 'string' || typeof value === 'number' ? String(value).trim() : ''

function firstValue(...values) {
  return values.find(value => value !== undefined && value !== null && value !== '')
}

function teamName(...values) {
  for (const value of values) {
    if (typeof value === 'string' || typeof value === 'number') {
      const text = asText(value)
      if (text) return text
    }
    if (value && typeof value === 'object') {
      const nested = firstValue(value.name, value.longName, value.shortName, value.displayName, value.title)
      if (nested !== undefined) return asText(nested)
    }
  }
  return ''
}

function scoreValue(...values) {
  for (const value of values) {
    if (typeof value === 'number' || typeof value === 'string') {
      const text = asText(value)
      if (text) return text
    }
  }
  return null
}

function getMatchDate(match) {
  return asText(firstValue(
    match.date, match.matchDate, match.match_date, match.dateTime,
    match.utcDate, match.kickoff, match.fixture?.date, match.fixture?.timestamp
  ))
}

function getMatchTime(match) {
  return asText(firstValue(
    match.time, match.startTime, match.start_time, match.kickoffTime,
    match.fixture?.time
  ))
}

function normalizeMatch(match) {
  if (!match || typeof match !== 'object') return null

  const home = teamName(
    match.home, match.homeTeam, match.home_team, match.localTeam,
    match.teams?.home, match.home?.team, match.participants?.home
  )
  const away = teamName(
    match.away, match.awayTeam, match.away_team, match.awayTeamName,
    match.away?.team, match.teams?.away, match.participants?.away
  )
  if (!home || !away) return null

  const homeScore = scoreValue(
    match.homeScore, match.home_score, match.goals?.home, match.scores?.home,
    match.score?.home, match.result?.home, match.home?.score, match.teams?.home?.score
  )
  const awayScore = scoreValue(
    match.awayScore, match.away_score, match.goals?.away, match.scores?.away,
    match.score?.away, match.result?.away, match.away?.score, match.teams?.away?.score
  )
  const status = asText(firstValue(
    typeof match.status === 'string' ? match.status : undefined,
    match.statusType, match.status?.short,
    match.fixture?.status?.short, match.state
  )).toLowerCase()
  const finished = ['ft', 'aet', 'pen', 'finished', 'complete', 'completed', 'ended', 'مكتملة', 'انتهت'].includes(status)
  const played = typeof match.played === 'boolean'
    ? match.played
    : finished || (homeScore !== null && awayScore !== null && homeScore !== '-' && awayScore !== '-')

  return {
    round: asText(firstValue(match.round, match.matchday, match.week, match.stage, match.league?.round)),
    home,
    away,
    homeScore,
    awayScore,
    played,
    date: getMatchDate(match),
    time: getMatchTime(match),
    link: asText(firstValue(match.link, match.url, match.matchUrl, match.fixture?.url)),
  }
}

export function normalizeLfpDashboardPayload(payload = {}) {
  const data = payload && typeof payload === 'object' ? payload : {}
  const nested = data.data && typeof data.data === 'object' ? data.data : {}
  const rawMatches = Array.isArray(data.matches) ? data.matches
    : Array.isArray(data.fixtures) ? data.fixtures
      : Array.isArray(nested.matches) ? nested.matches
        : Array.isArray(nested.fixtures) ? nested.fixtures
          : Array.isArray(data.response) ? data.response : []
  const matches = rawMatches.map(normalizeMatch).filter(Boolean)

  const rawArticles = Array.isArray(data.articles) ? data.articles
    : Array.isArray(data.news) ? data.news
      : Array.isArray(nested.articles) ? nested.articles
        : []
  const articles = rawArticles.flatMap(article => {
    if (!article || typeof article !== 'object') return []
    const title = asText(firstValue(article.title, article.headline, article.name))
    return title ? [{
      title,
      link: asText(firstValue(article.link, article.url)),
      date: asText(firstValue(article.date, article.publishedAt, article.pubDate)),
    }] : []
  })

  return {
    matches,
    articles,
    fetchedAt: asText(firstValue(data.fetchedAt, data.updatedAt, nested.fetchedAt)) || new Date().toISOString(),
    source: asText(firstValue(data.source, data.provider, nested.source)) || 'LFP',
  }
}
