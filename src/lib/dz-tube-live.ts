export type LiveLanguage = 'ar' | 'fr' | 'en'

export interface LiveChannel {
  id: string
  name: string
  language: LiveLanguage
  channelId?: string
  externalUrl: string
  description: string
  note?: string
}

// Official broadcaster channels only. YouTube embeds are backed by the
// broadcaster's channel ID; every embedded stream also has an official
// watch-page fallback. beIN is linked to its official CONNECT service.
export const LIVE_CHANNELS: LiveChannel[] = [
  { id: 'aljazeera-ar', name: 'الجزيرة', language: 'ar', channelId: 'UCfiwzLy-8yKzIbsmZTzxDgw', externalUrl: 'https://www.aljazeera.net/live', description: 'أخبار عربية · البث الرسمي' },
  { id: 'aljazeera-mubasher', name: 'الجزيرة مباشر', language: 'ar', channelId: 'UCCv1Pd24oPErw5S7zJWltnQ', externalUrl: 'https://www.aljazeera.net/live', description: 'تغطية حية للأحداث · المصدر الرسمي' },
  { id: 'quran-makkah', name: 'قناة القرآن الكريم – مكة', language: 'ar', channelId: 'UCos52azQNBgW63_9uDJoPDA', externalUrl: 'https://www.youtube.com/@SaudiQuranTv/live', description: 'بث الحرم المكي على مدار الساعة · هيئة الإذاعة والتلفزيون السعودية' },
  { id: 'sunnah-madinah', name: 'قناة السنة النبوية – المدينة', language: 'ar', channelId: 'UCROKYPep-UuODNwyipe6JMw', externalUrl: 'https://www.youtube.com/@SaudiSunnahTv/live', description: 'بث المسجد النبوي · هيئة الإذاعة والتلفزيون السعودية' },
  { id: 'france24-ar', name: 'فرانس 24 عربي', language: 'ar', channelId: 'UCdTyuXgmJkG_O8_75eqej-w', externalUrl: 'https://www.france24.com/ar/', description: 'أخبار دولية · البث الرسمي' },
  { id: 'bein-news', name: 'beIN SPORTS NEWS', language: 'ar', externalUrl: 'https://connect.bein.com/', description: 'أخبار رياضية · الخدمة الرسمية', note: 'تؤكد beIN أن قناة beIN SPORTS NEWS من قنواتها المجانية المفتوحة، وتتيح المشاهدة عبر beIN CONNECT. لا يوجد مشغل عام رسمي قابل للتضمين هنا؛ قد يتطلب الدخول أو التحقق من البلد.' },
  { id: 'france24-fr', name: 'France 24 Français', language: 'fr', channelId: 'UCCCPCZNChQdGa9EkATeye4g', externalUrl: 'https://www.france24.com/fr/direct', description: 'Actualités internationales · direct officiel' },
  { id: 'france24-en', name: 'France 24 English', language: 'en', channelId: 'UCQfwfsi5VrQ8yKZ-UWmAEFg', externalUrl: 'https://www.france24.com/en/live', description: 'International news · official live' },
  { id: 'aljazeera-en', name: 'Al Jazeera English', language: 'en', channelId: 'UCNye-wNBqNL5ZzHSJj3l8Bg', externalUrl: 'https://www.aljazeera.com/live', description: 'Global news · official live' },
]
