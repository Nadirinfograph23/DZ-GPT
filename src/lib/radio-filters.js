const normalize = value => String(value || '')
  .normalize('NFD')
  .replace(/[\u0300-\u036f\u064b-\u065f\u0670]/g, '')
  .toLowerCase()

const languageMatches = (station, language) => normalize(station?.language)
  .split(/[,;/]+/)
  .some(value => value.trim() === language)

const isFrenchRadioStation = station =>
  String(station?.countrycode || '').trim().toUpperCase() === 'FR'
  || normalize(station?.country).trim() === 'france'
  || languageMatches(station, 'french')
  || languageMatches(station, 'francais')

const isEnglishRadioStation = station => languageMatches(station, 'english')

const isUsRadioStation = station =>
  String(station?.countrycode || '').trim().toUpperCase() === 'US'
  || ['united states', 'united states of america', 'usa'].includes(normalize(station?.country).trim())

export const RADIO_CATEGORY_FILTERS = [
  { id: 'religious', label: 'القرآن والدين', keywords: ['quran', 'islamic', 'religious', 'religion', 'recitation', 'قرآن', 'إسلام', 'ديني', 'دينية'] },
  { id: 'news', label: 'الأخبار', keywords: ['news', 'info', 'actualite', 'current affairs', 'al jazeera', 'aljazeera', 'alarabiya', 'france 24', 'france24', 'أخبار', 'اخبار', 'إخبار'] },
  { id: 'technology', label: 'التكنولوجيا', keywords: ['technology', 'tech', 'hacker', 'software', 'computer', 'artificial intelligence', 'ai news', 'cyber', 'تكنولوجيا', 'تقنية', 'ذكاء اصطناعي', 'برمجة'] },
  { id: 'podcast', label: 'البودكاست', keywords: ['podcast', 'podcasts', 'بودكاست', 'بودكاستات'] },
  { id: 'music', label: 'الموسيقى', keywords: ['music', 'موسيقى', 'أغاني'] },
  { id: 'pop', label: 'بوب', keywords: ['pop', 'hits', 'hit', 'top 40'] },
  { id: 'rock', label: 'روك', keywords: ['rock', 'metal', 'alternative'] },
  { id: 'jazz', label: 'جاز', keywords: ['jazz', 'blues', 'soul'] },
  { id: 'classical', label: 'كلاسيكية', keywords: ['classical', 'classique', 'orchestra', 'opera'] },
  { id: 'electronic', label: 'إلكترونية ورقص', keywords: ['electronic', 'dance', 'techno', 'house', 'edm'] },
  { id: 'sports', label: 'الرياضة', keywords: ['sport', 'football', 'soccer', 'رياضة', 'كرة القدم'] },
  { id: 'culture', label: 'الثقافة والأمازيغية', keywords: ['culture', 'cultural', 'kabyle', 'amazigh', 'tamazight', 'mozabite', 'ثقافة', 'قبائلي', 'أمازيغ', 'مزابي'] },
  { id: 'talk', label: 'حوارات وبرامج', keywords: ['talk', 'spoken', 'podcast', 'interview', 'discussion', 'debate', 'حوارات', 'حوار', 'حديث', 'برامج'] },
  { id: 'community', label: 'مجتمعية ومحلية', keywords: ['community', 'local', 'public radio', 'college', 'campus'] },
]

export function isAlgerianRadioStation(station) {
  const country = normalize(station?.country).trim()
  return station?.category === 'algeria' || String(station?.countrycode || '').trim().toUpperCase() === 'DZ' || country === 'algeria'
}

export function matchesRadioCategory(station, category = 'all') {
  if (!category || category === 'all') return true
  const definition = RADIO_CATEGORY_FILTERS.find(item => item.id === category)
  if (!definition) return false
  const stationText = normalize([station?.name, station?.tags, station?.language].filter(Boolean).join(' '))
  return definition.keywords.some(keyword => stationText.includes(normalize(keyword)))
}

export function filterRadioStations(stations, { country = 'all', category = 'all' } = {}) {
  return stations.filter(station => {
    const countryMatches = country === 'all'
      || (country === 'algeria' && isAlgerianRadioStation(station))
      || (country === 'france' && isFrenchRadioStation(station))
      || (country === 'english' && isEnglishRadioStation(station))
      || (country === 'usa' && isUsRadioStation(station))
    return countryMatches && matchesRadioCategory(station, category)
  })
}
