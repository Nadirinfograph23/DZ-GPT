export const COBALT_INSTANCES: readonly string[]
export function shouldAttemptCobaltFallback(status: number): boolean
export function getCobaltResultUrl(payload: unknown): string | null
export function isAllowedDownloadUrl(value: string): boolean
export function isAllowedCobaltUrl(value: string): boolean
export function isUsableMediaResponse(response?: { size?: number; contentType?: string; prefix?: string }): boolean
export function getCobaltQualityFallbacks(quality: string): string[]
