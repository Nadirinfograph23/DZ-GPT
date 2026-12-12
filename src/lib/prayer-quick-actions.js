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
  const originalLabel = String(label || '').trim().replace(/\s+/g, ' ')
  // Normalize hamza variants only for the mosque shortcut. Keep every other
  // existing suggestion label byte-for-byte compatible with its switch case.
  const normalizedLabel = originalLabel.replace(/[أإآٱ]/g, 'ا')
  if (normalizedLabel === 'ابحث عن مسجد') {
    let selectedWilaya = ''
    try {
      selectedWilaya = String(globalThis.localStorage?.getItem('dz-agent-selected-prayer-wilaya') || '').trim()
    } catch { /* Use the prayer message's location when storage is unavailable. */ }
    const area = selectedWilaya || String(city || '').trim()
    if (!area) return { type: 'send-message', message: 'مسجد قريب مني' }
    const target = /^(الجزائر|الجزائر العاصمة|algiers)$/i.test(area) ? 'الجزائر العاصمة' : area
    return { type: 'send-message', message: `مسجد في ${target}` }
  }

  switch (originalLabel) {
    case 'القرآن الكريم والتفسير':
      return { type: 'navigate', path: '/quran' }
    case 'استمع إلى إذاعة القرآن الكريم':
      return { type: 'play-radio', stationId: 'dz-coran' }
    case 'حساب الزكاة':
      return { type: 'navigate', path: '/tools?tool=zakat' }
    default:
      return null
  }
}
