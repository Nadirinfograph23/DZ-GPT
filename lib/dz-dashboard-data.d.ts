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
