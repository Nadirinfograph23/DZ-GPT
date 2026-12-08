export interface ProgrammingIntent {
  taskType: string
  operation: 'create' | 'design' | 'add' | 'edit' | 'remove' | 'debug' | 'analyze' | 'deploy' | 'execute' | 'understand'
  target: 'repository' | 'mobile-app' | 'backend' | 'web-interface' | 'code' | 'project'
  language: 'ar' | 'en'
  darija: boolean
  original: string
}

export interface ProgrammingReferenceRepo {
  id: string
  url: string
  license: string
  practices: string[]
  runtimeNote?: string
}

export const PROGRAMMING_REFERENCE_REPOS: ProgrammingReferenceRepo[]
export function normalizeProgrammingText(value?: string): string
export function parseProgrammingIntent(query?: string): ProgrammingIntent
export function classifyProgrammingTask(query?: string): string
export function isProgrammingTask(query?: string): boolean
export function buildProgrammingIntentPrompt(options?: {
  query?: string
  taskType?: string
  surface?: 'web-builder' | 'github-agent' | string
}): string
export function buildProgrammingSystemPrompt(options?: {
  query?: string
  githubLogin?: string | null
}): string
