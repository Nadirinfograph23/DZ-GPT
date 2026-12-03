export const LIVE_TV_SOURCE_ORIGIN = 'https://www.elahmad.ru'

export const LIVE_TV_CATEGORIES = [
  { id: 'algeria', label: 'الجزائر', flag: '🇩🇿' },
  { id: 'tunisia', label: 'تونس', flag: '🇹🇳' },
  { id: 'news', label: 'أخبار عربية', flag: '📰' },
  { id: 'sports', label: 'رياضة', flag: '⚽' },
]

export const LIVE_TV_CHANNELS = [
  { id: 'entv', name: 'التلفزيون الجزائري ENTV', category: 'algeria', description: 'القناة العمومية الجزائرية', path: '/tv/algeria_live.php?id=entv_algerie' },
  { id: 'canal-algerie', name: 'Canal Algérie', category: 'algeria', description: 'القناة الجزائرية الدولية', path: '/tv/algeria_live.php?id=algerie' },
  { id: 'echorouk', name: 'الشروق TV', category: 'algeria', description: 'قناة الشروق الجزائرية', path: '/tv/echoroukonline.php' },
  { id: 'echorouk-news', name: 'الشروق نيوز', category: 'algeria', description: 'الأخبار الجزائرية', path: '/tv/algeria_live.php?id=echorouk_news' },
  { id: 'al24', name: 'AL24 News', category: 'algeria', description: 'الجزائر الدولية للأخبار', path: '/tv/algeria_live.php?id=al24news' },
  { id: 'watania-1', name: 'الوطنية التونسية 1', category: 'tunisia', description: 'القناة الوطنية الأولى', path: '/tv/mobiletv/glarb.php?id=watania1' },
  { id: 'watania-2', name: 'الوطنية التونسية 2', category: 'tunisia', description: 'القناة الوطنية الثانية', path: '/tv/mobiletv/glarb.php?id=watania2' },
  { id: 'elhiwar', name: 'الحوار التونسي', category: 'tunisia', description: 'قناة الحوار التونسي', path: '/tv/ettounsiatv.php' },
  { id: 'bbc-arabic', name: 'BBC News عربي', category: 'news', description: 'أخبار وتقارير عربية', path: '/tv/arabic-tv-online.php?id=bbcarabic' },
  { id: 'france24-arabic', name: 'France 24 عربي', category: 'news', description: 'أخبار دولية باللغة العربية', path: '/tv/arabic-tv-online.php?id=france24arabic' },
  { id: 'sky-news-arabic', name: 'سكاي نيوز عربية', category: 'news', description: 'أخبار عربية وعالمية', path: '/tv/youtube.php?id=skynews' },
  { id: 'ssc', name: 'SSC الرياضية', category: 'sports', description: 'قنوات رياضية سعودية', path: '/tv/ssc-sport-live.php' },
  { id: 'ksa-sports', name: 'KSA Sports 1', category: 'sports', description: 'القناة الرياضية السعودية', path: '/tv/watchtv.php?id=saudi_sport' },
  { id: 'dubai-sports', name: 'دبي الرياضية 1', category: 'sports', description: 'قناة دبي الرياضية', path: '/tv/live/shahid_shaka.php?id=dubaisports1' },
  { id: 'alkass', name: 'قنوات الكأس', category: 'sports', description: 'قنوات الكأس الرياضية', path: '/tv/alkass_sport.php' },
]

const channelById = new Map(LIVE_TV_CHANNELS.map(channel => [channel.id, channel]))

export function getLiveTvSourceUrl(channelId) {
  const channel = channelById.get(String(channelId || ''))
  if (!channel) return null
  try {
    const url = new URL(channel.path, LIVE_TV_SOURCE_ORIGIN)
    if (url.origin !== LIVE_TV_SOURCE_ORIGIN || !url.pathname.startsWith('/tv/')) return null
    return url.toString()
  } catch {
    return null
  }
}
