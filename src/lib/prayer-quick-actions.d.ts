export type PrayerQuickAction =
  | { type: 'navigate'; path: string }
  | { type: 'send-message'; message: string }
  | { type: 'play-radio'; stationId: string }

export const PRAYER_QUICK_SUGGESTIONS: string[]

export function resolvePrayerQuickAction(
  label: string,
  city: string,
): PrayerQuickAction | null
