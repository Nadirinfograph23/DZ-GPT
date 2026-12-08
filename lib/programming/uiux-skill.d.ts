export interface UIUXReferenceRepo {
  id: string
  url: string
  license: string
  platforms: string[]
  rtl: string
  practices: string[]
}

export interface QuranReferenceRepo {
  id: string
  url: string
  license: string
  platforms: string[]
  use: string
}

export const UIUX_REFERENCE_REPOS: UIUXReferenceRepo[]
export const QURAN_REFERENCE_REPOS: QuranReferenceRepo[]
export function isUIUXTask(query?: string): boolean
export function buildUIUXSystemPrompt(options?: { query?: string; taskType?: string; allowGitHubDiscovery?: boolean }): string
