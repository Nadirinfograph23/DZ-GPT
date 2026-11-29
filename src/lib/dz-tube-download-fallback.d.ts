export const COBALT_INSTANCES: readonly string[]
export function shouldAttemptCobaltFallback(status: number): boolean
export function getCobaltResultUrl(payload: unknown): string | null
export function getCobaltQualityFallbacks(quality: string): string[]
