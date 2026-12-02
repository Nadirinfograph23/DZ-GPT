export interface LfpDashboardMatch {
  round?: string
  home: string
  away: string
  homeLogo?: string
  awayLogo?: string
  homeScore?: string | number | null
  awayScore?: string | number | null
  played?: boolean
  date?: string
  time?: string
  link?: string
}
export interface LfpDashboardPayload {
  matches: LfpDashboardMatch[]
  articles: { title: string; link: string; date?: string }[]
  fetchedAt: string
  source: string
}
export function normalizeLfpDashboardPayload(payload?: unknown): LfpDashboardPayload

export function filterLfpDashboardMatches(matches: LfpDashboardMatch[], filter?: 'upcoming' | 'results'): LfpDashboardMatch[]
