export function hasArabicText(value: unknown): boolean
export function arabizeFootballName(value: string): string
export function arabizeLeagueName(value: string): string
export function arabizeSourceName(value: string): string
export function parse365ScoresStandings(markdown: string): Array<{
  rank: number
  team: string
  played: number
  wins: number
  draws: number
  losses: number
  points: number
}>
export function parseEspnScoreboard(payload: unknown, leagueName: string, dateStr: string): Array<{
  id: string
  homeTeam: string
  awayTeam: string
  homeScore: number | null
  awayScore: number | null
  statusType: 'inprogress' | 'finished' | 'notstarted'
  startTime: string
  matchDate: string
  link: string
  leagueName: string
}>
