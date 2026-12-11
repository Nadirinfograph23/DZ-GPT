/**
 * Deterministic actions for the Islamic suggestions shown with prayer times.
 * Keep these labels and destinations scoped to messages carrying prayer data.
 */
export const PRAYER_QUICK_SUGGESTIONS = [
  'القرآن الكريم والتفسير',
  'إبحث عن مسجد',
  'استمع إلى إذاعة القرآن الكريم',
  'حساب الزكاة',
]

/**
 * @param {string} label
 * @param {string} city
 * @returns {{type: 'navigate', path: string} | {type: 'send-message', message: string} | {type: 'play-radio', stationId: string} | null}
 */
export function resolvePrayerQuickAction(label, city) {
  switch (label) {
    case 'القرآن الكريم والتفسير':
      return { type: 'navigate', path: '/quran' }
    case 'إبحث عن مسجد':
      return { type: 'send-message', message: `مسجد في ${String(city || '').trim() || 'منطقتك'}` }
    case 'استمع إلى إذاعة القرآن الكريم':
      return { type: 'play-radio', stationId: 'dz-coran' }
    case 'حساب الزكاة':
      return { type: 'navigate', path: '/tools?tool=zakat' }
    default:
      return null
  }
}
