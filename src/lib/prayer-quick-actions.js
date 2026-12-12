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
  // Treat Arabic hamza variants as the same suggestion label so both
  // «أبحث عن مسجد» and «إبحث عن مسجد» keep the city-aware map action.
  const normalizedLabel = String(label || '').trim().replace(/[أإآٱ]/g, 'ا').replace(/\s+/g, ' ')
  switch (normalizedLabel) {
    case 'القرآن الكريم والتفسير':
      return { type: 'navigate', path: '/quran' }
    case 'ابحث عن مسجد': {
      const area = String(city || '').trim()
      if (!area) return { type: 'send-message', message: 'مسجد قريب مني' }
      const target = /^(الجزائر|الجزائر العاصمة|algiers)$/i.test(area) ? 'الجزائر العاصمة' : area
      return { type: 'send-message', message: `مسجد في ${target}` }
    }
    case 'استمع إلى إذاعة القرآن الكريم':
      return { type: 'play-radio', stationId: 'dz-coran' }
    case 'حساب الزكاة':
      return { type: 'navigate', path: '/tools?tool=zakat' }
    default:
      return null
  }
}
