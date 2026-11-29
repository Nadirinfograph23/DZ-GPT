export type LiveLanguage = 'ar' | 'fr' | 'en'

export interface LiveChannel {
  id: string
  name: string
  language: LiveLanguage
  channelId?: string
  videoId?: string
  externalUrl: string
  description: string
  note?: string
}

// Official broadcaster sources only. Some channels expose an embeddable
// YouTube stream; others are opened on the broadcaster's own live page.
export const LIVE_CHANNELS: LiveChannel[] = [
  { id: 'aljazeera-ar', name: 'الجزيرة', language: 'ar', videoId: 'bNyUyrR0PHo', externalUrl: 'https://m.youtube.com/watch?v=bNyUyrR0PHo', description: 'أخبار عربية · البث الرسمي' },
  { id: 'quran-makkah', name: 'قناة القرآن الكريم – مكة', language: 'ar', videoId: 'cNu2GaK8eNU', externalUrl: 'https://m.youtube.com/watch?v=cNu2GaK8eNU', description: 'بث الحرم المكي على مدار الساعة · هيئة الإذاعة والتلفزيون السعودية' },
  { id: 'sunnah-madinah', name: 'قناة السنة النبوية – المدينة', language: 'ar', channelId: 'UCROKYPep-UuODNwyipe6JMw', externalUrl: 'https://www.youtube.com/@SaudiSunnahTv/live', description: 'بث المسجد النبوي · هيئة الإذاعة والتلفزيون السعودية' },
  { id: 'france24-ar', name: 'فرانس 24 عربي', language: 'ar', channelId: 'UCdTyuXgmJkG_O8_75eqej-w', externalUrl: 'https://www.france24.com/ar/', description: 'أخبار دولية · البث الرسمي' },
  { id: 'bein-sports', name: 'beIN SPORTS', language: 'ar', videoId: 'ekMxMIexsJ8', externalUrl: 'https://m.youtube.com/watch?v=ekMxMIexsJ8', description: 'بث رياضي مباشر · قناة beIN الرسمية' },
  { id: 'bein-news', name: 'beIN SPORTS NEWS', language: 'ar', videoId: '2lJZPT6OljI', externalUrl: 'https://m.youtube.com/watch?v=2lJZPT6OljI', description: 'أخبار رياضية · قناة beIN الرسمية' },
  { id: 'france24-fr', name: 'France 24 Français', language: 'fr', channelId: 'UCCCPCZNChQdGa9EkATeye4g', externalUrl: 'https://www.france24.com/fr/direct', description: 'Actualités internationales · direct officiel' },
  { id: 'france24-en', name: 'France 24 English', language: 'en', channelId: 'UCQfwfsi5VrQ8yKZ-UWmAEFg', externalUrl: 'https://www.france24.com/en/live', description: 'International news · official live' },
  { id: 'aljazeera-en', name: 'Al Jazeera English', language: 'en', channelId: 'UCNye-wNBqNL5ZzHSJj3l8Bg', externalUrl: 'https://www.aljazeera.com/live', description: 'Global news · official live' },
  { id: 'skynews-ar', name: 'سكاي نيوز عربية', language: 'ar', videoId: 'ppgTP8xQQsM', externalUrl: 'https://m.youtube.com/watch?v=ppgTP8xQQsM', description: 'أخبار عربية وعالمية · البث الرسمي' },
  { id: 'alarabiya-ar', name: 'العربية', language: 'ar', videoId: 'n7eQejkXbnM', externalUrl: 'https://m.youtube.com/watch?v=n7eQejkXbnM', description: 'أخبار عربية وعالمية · بث مباشر' },
  { id: 'bbc-ar', name: 'BBC News عربي', language: 'ar', channelId: 'UCelk6aHijZq-GJBBB9YpReA', externalUrl: 'https://www.youtube.com/@bbcnewsarabic/live', description: 'أخبار وتقارير عربية · القناة الرسمية' },
  { id: 'dw-ar', name: 'DW عربية', language: 'ar', channelId: 'UC30ditU5JI16o5NbFsHde_Q', externalUrl: 'https://www.youtube.com/@dwarabic/live', description: 'أخبار وتحليلات عربية · القناة الرسمية' },
  { id: 'euronews-fr', name: 'Euronews Français', language: 'fr', externalUrl: 'https://fr.euronews.com/live', description: 'Actualités européennes et internationales · direct officiel' },
  { id: 'arte-fr', name: 'ARTE', language: 'fr', externalUrl: 'https://www.arte.tv/fr/direct/', description: 'Culture, documentaires et programmes · direct officiel' },
  { id: 'bbc-en', name: 'BBC News', language: 'en', channelId: 'UC16niRr50-MSBwiO3YDb3RA', externalUrl: 'https://www.youtube.com/@BBCNews/live', description: 'World news · official live channel' },
  { id: 'dw-en', name: 'DW News', language: 'en', channelId: 'UCknLrEdhRCp1aegoMqRaCZg', externalUrl: 'https://www.youtube.com/@dwnews/live', description: 'International news · official live channel' },
  { id: 'euronews-en', name: 'Euronews English', language: 'en', externalUrl: 'https://www.euronews.com/live', description: 'European and international news · official live' },
]
