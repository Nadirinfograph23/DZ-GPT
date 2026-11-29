export type LiveLanguage = 'ar' | 'fr' | 'en'

export interface LiveChannel {
  id: string
  name: string
  language: LiveLanguage
  channelId?: string
  externalUrl?: string
  description: string
  note?: string
}

// Public live streams from verified broadcaster channels. beIN is linked to its
// official CONNECT service because its live player is not publicly embeddable.
export const LIVE_CHANNELS: LiveChannel[] = [
  { id: 'aljazeera-ar', name: 'الجزيرة', language: 'ar', channelId: 'UCfiwzLy-8yKzIbsmZTzxDgw', description: 'أخبار عربية · البث الحي الرسمي' },
  { id: 'france24-ar', name: 'فرانس 24 عربي', language: 'ar', channelId: 'UCdTyuXgmJkG_O8_75eqej-w', description: 'أخبار دولية · البث الرسمي' },
  { id: 'bein-news', name: 'beIN SPORTS NEWS', language: 'ar', externalUrl: 'https://connect.bein.com/', description: 'أخبار رياضية · المصدر الرسمي', note: 'قناة beIN SPORTS NEWS من القنوات المجانية حسب توضيح beIN الرسمي. يفتح المشاهدة عبر خدمة beIN CONNECT؛ قد تتطلب الخدمة التحقق من البلد أو تسجيل الدخول.' },
  { id: 'france24-fr', name: 'France 24 Français', language: 'fr', channelId: 'UCCCPCZNChQdGa9EkATeye4g', description: 'Actualités internationales · direct officiel' },
  { id: 'france24-en', name: 'France 24 English', language: 'en', channelId: 'UCQfwfsi5VrQ8yKZ-UWmAEFg', description: 'International news · official live' },
  { id: 'aljazeera-en', name: 'Al Jazeera English', language: 'en', channelId: 'UCNye-wNBqNL5ZzHSJj3l8Bg', description: 'Global news · official channel live' },
]
