import React, { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Newspaper, Trophy, Wind, Droplets, ExternalLink, RefreshCw,
  MapPin, Thermometer, Cpu, TrendingUp, Navigation, Eye,
  BookOpen, Moon, Sunrise, Sun, CloudSun, Sunset, CloudMoon,
  Cloud, Globe, DollarSign, ArrowLeftRight, BarChart2,
  CalendarDays, CheckCircle2, Radio, Layers, Clock, X,
} from 'lucide-react'
import '../styles/dz-dashboard.css'
import { withRetry } from '../utils/dzMemory'
import { isAdvertisementHeadline } from '../../lib/news-answer.js'
import { filterLfpDashboardMatches, normalizeLfpDashboardPayload } from '../lib/lfp-dashboard.js'
import { arabizeFootballName, arabizeLeagueName, arabizeSourceName, hasArabicText } from '../../lib/dz-dashboard-data.js'

// Arabic-only sports headlines are fetched server-side (no browser CORS proxies).
async function fetchDzAgentSportsNews(force = false): Promise<NewsItem[]> {
  try {
    const endpoint = force ? '/api/dz-agent/sports-news?refresh=1' : '/api/dz-agent/sports-news'
    const response = await fetch(endpoint, {
      headers: { Accept: 'application/json' },
      cache: force ? 'no-store' : 'default',
      signal: AbortSignal.timeout(20000),
    })
    if (!response.ok) throw new Error(`Sports news endpoint: ${response.status}`)
    const payload = await response.json() as { items?: unknown }
    const items: unknown[] = Array.isArray(payload.items) ? payload.items : []
    return items.flatMap((value): NewsItem[] => {
      if (!value || typeof value !== 'object') return []
      const item = value as Record<string, unknown>
      const title = typeof item.title === 'string' ? item.title.trim() : ''
      if (!title || !hasArabicText(title)) return []
      const feedName = typeof item.feedName === 'string' ? arabizeSourceName(item.feedName) : 'مصدر رياضي عربي'
      return [{
        title,
        link: typeof item.link === 'string' ? item.link : '',
        description: typeof item.description === 'string' ? item.description : '',
        pubDate: typeof item.pubDate === 'string' ? item.pubDate : '',
        source: feedName,
        feedName,
      }]
    }).slice(0, 20)
  } catch (error) {
    console.error('[DZDashboard] server-side sports feed failed:', error)
    return []
  }
}

async function fetchDzAgentTechNews(force = false): Promise<TechItem[]> {
  try {
    const endpoint = force ? '/api/dz-agent/tech-news?refresh=1' : '/api/dz-agent/tech-news'
    const response = await fetch(endpoint, {
      headers: { Accept: 'application/json' },
      cache: force ? 'no-store' : 'default',
      signal: AbortSignal.timeout(20000),
    })
    if (!response.ok) throw new Error(`Tech news endpoint: ${response.status}`)
    const payload = await response.json() as { items?: unknown }
    const items: unknown[] = Array.isArray(payload.items) ? payload.items : []
    return items.flatMap((value): TechItem[] => {
      if (!value || typeof value !== 'object') return []
      const item = value as Record<string, unknown>
      const title = typeof item.title === 'string' ? item.title.trim() : ''
      if (!title || !hasArabicText(title)) return []
      const source = typeof item.source === 'string' ? arabizeSourceName(item.source) : 'أخبار التقنية'
      return [{
        title,
        link: typeof item.link === 'string' ? item.link : '',
        description: typeof item.description === 'string' ? item.description : '',
        pubDate: typeof item.pubDate === 'string' ? item.pubDate : '',
        source,
        feedName: typeof item.feedName === 'string' ? arabizeSourceName(item.feedName) : source,
        category: typeof item.category === 'string' && hasArabicText(item.category) ? item.category : 'تقنية وبرمجيات 💻',
        trending_score: typeof item.trending_score === 'number' ? item.trending_score : 0,
      }]
    }).slice(0, 20)
  } catch (error) {
    console.error('[DZDashboard] server-side tech feed failed:', error)
    return []
  }
}

async function fetchDzAgentNews(force = false): Promise<NewsItem[]> {
  try {
    const response = await fetch(force ? '/api/dz-agent/news?limit=40&refresh=1' : '/api/dz-agent/news?limit=40', {
      headers: { Accept: 'application/json' },
      cache: force ? 'no-store' : 'default',
      signal: AbortSignal.timeout(13000),
    })
    if (!response.ok) return []

    const payload = await response.json() as { items?: unknown }
    const items: unknown[] = Array.isArray(payload.items) ? payload.items : []
    const seen = new Set<string>()
    return items.flatMap((value): NewsItem[] => {
      if (!value || typeof value !== 'object') return []
      const item = value as Record<string, unknown>
      const title = typeof item.title === 'string' ? item.title.trim() : ''
      const source = typeof item.source === 'string' ? item.source.trim() : typeof item.feedName === 'string' ? item.feedName.trim() : ''
      if (!title || !hasArabicText(title) || isAdvertisementHeadline(title, source)) return []

      const key = title.toLowerCase().replace(/\s+/g, ' ')
      if (seen.has(key)) return []
      seen.add(key)
      return [{
        title,
        link: typeof item.link === 'string' ? item.link : '',
        description: typeof item.description === 'string' ? item.description : '',
        pubDate: typeof item.pubDate === 'string' ? item.pubDate : '',
        source: arabizeSourceName(source || 'أخبار الجزائر'),
        feedName: arabizeSourceName(source || 'أخبار الجزائر'),
        sourceUrl: typeof item.sourceUrl === 'string' ? item.sourceUrl : '',
      }]
    }).slice(0, 40)
  } catch (error) {
    console.error('[DZDashboard] shared news fetch failed:', error)
    return []
  }
}
// ═══════════════════════════════════════════════════════════════════════
// Free currency API (fawazahmed0 — CORS-enabled, no key needed)
// ═══════════════════════════════════════════════════════════════════════

async function fetchCurrencyFree(): Promise<CurrencyData> {
  try {
    // Fetch the DZD-base payload directly. The former unused EUR request
    // could fail first and prevent the valid DZD request from ever running.
    const dzdResp = await fetch(
      'https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/dzd.json',
      { signal: AbortSignal.timeout(8000) }
    )
    if (!dzdResp.ok) throw new Error(`Currency API DZD: ${dzdResp.status}`)
    const dzdData = await dzdResp.json()
    const rates: Record<string, number> = {}
    const targets = ['USD', 'EUR', 'GBP', 'SAR', 'AED', 'TND', 'MAD', 'EGP', 'QAR', 'KWD', 'CAD', 'CHF', 'CNY', 'TRY', 'JPY']
    for (const code of targets) {
      if (dzdData.dzd?.[code]) {
        // fawazahmed0 returns 1 DZD = X foreign, invert to get foreign = Y DZD
        rates[code] = dzdData.dzd[code]
      }
    }
    return {
      base: 'DZD',
      provider: 'fawazahmed0/currency-api',
      rates,
      status: 'live',
      last_update: dzdData.date || new Date().toISOString().split('T')[0],
    }
  } catch {
    return { base: 'DZD', provider: 'unavailable', rates: {}, status: 'unavailable' }
  }
}

async function fetchLfpFree(force = false): Promise<{ matches: MatchItem[]; articles: { title: string; link: string; date?: string }[]; fetchedAt: string; source: string }> {
  try {
    const endpoint = force ? '/api/dz-agent/lfp?refresh=1' : '/api/dz-agent/lfp'
    const response = await fetch(endpoint, {
      headers: { Accept: 'application/json' },
      cache: force ? 'no-store' : 'default',
      signal: AbortSignal.timeout(20000),
    })
    if (!response.ok) throw new Error(`LFP endpoint: ${response.status}`)
    return normalizeLfpDashboardPayload(await response.json())
  } catch (error) {
    console.error('[DZDashboard] LFP endpoint failed:', error)
    // Do not disguise generic sports headlines as Algerian league results.
    return { matches: [], articles: [], fetchedAt: new Date().toISOString(), source: 'unavailable' }
  }
}

// ═══════════════════════════════════════════════════════════════════════
// Free Weather API (Open-Meteo — no key, CORS-enabled)
// ═══════════════════════════════════════════════════════════════════════

const WILAYA_COORDS: Record<string, { lat: number; lon: number }> = {
  'Adrar': { lat: 27.87, lon: -0.29 }, 'Chlef': { lat: 36.17, lon: 1.33 },
  'Laghouat': { lat: 33.80, lon: 2.88 }, 'Oum el Bouaghi': { lat: 35.87, lon: 7.11 },
  'Batna': { lat: 35.56, lon: 6.17 }, 'Bejaia': { lat: 36.75, lon: 5.08 },
  'Biskra': { lat: 34.85, lon: 5.73 }, 'Bechar': { lat: 31.62, lon: -2.22 },
  'Blida': { lat: 36.47, lon: 2.83 }, 'Bouira': { lat: 36.38, lon: 3.90 },
  'Tamanrasset': { lat: 22.79, lon: 5.52 }, 'Tebessa': { lat: 35.40, lon: 8.12 },
  'Tlemcen': { lat: 34.88, lon: -1.31 }, 'Tiaret': { lat: 35.37, lon: 1.32 },
  'Tizi Ouzou': { lat: 36.71, lon: 4.05 }, 'Algiers': { lat: 36.75, lon: 3.06 },
  'Djelfa': { lat: 34.67, lon: 3.25 }, 'Jijel': { lat: 36.82, lon: 5.77 },
  'Setif': { lat: 36.19, lon: 5.41 }, 'Saida': { lat: 34.83, lon: 0.15 },
  'Skikda': { lat: 36.88, lon: 6.91 }, 'Sidi bel Abbes': { lat: 35.19, lon: -0.63 },
  'Annaba': { lat: 36.90, lon: 7.77 }, 'Guelma': { lat: 36.46, lon: 7.43 },
  'Constantine': { lat: 36.37, lon: 6.61 }, 'Medea': { lat: 36.27, lon: 2.75 },
  'Mostaganem': { lat: 35.93, lon: 0.09 }, 'Msila': { lat: 35.70, lon: 4.54 },
  'Mascara': { lat: 35.40, lon: 0.14 }, 'Ouargla': { lat: 31.95, lon: 5.33 },
  'Oran': { lat: 35.69, lon: -0.63 }, 'El Bayadh': { lat: 33.68, lon: 1.02 },
  'Illizi': { lat: 26.50, lon: 8.47 }, 'Bordj Bou Arreridj': { lat: 36.07, lon: 4.76 },
  'Boumerdes': { lat: 36.75, lon: 3.47 }, 'El Tarf': { lat: 36.77, lon: 8.31 },
  'Tindouf': { lat: 27.67, lon: -8.14 }, 'Tissemsilt': { lat: 35.61, lon: 1.81 },
  'El Oued': { lat: 33.35, lon: 6.86 }, 'Khenchela': { lat: 35.44, lon: 7.14 },
  'Souk Ahras': { lat: 36.29, lon: 7.95 }, 'Tipaza': { lat: 36.59, lon: 2.45 },
  'Mila': { lat: 36.45, lon: 6.26 }, 'Ain Defla': { lat: 36.18, lon: 1.97 },
  'Naama': { lat: 33.27, lon: -0.31 }, 'Ain Temouchent': { lat: 35.30, lon: -1.14 },
  'Ghardaia': { lat: 32.49, lon: 3.67 }, 'Relizane': { lat: 35.74, lon: 0.56 },
  'Timimoun': { lat: 29.26, lon: 0.24 }, 'Bordj Badji Mokhtar': { lat: 21.33, lon: -0.95 },
  'Ouled Djellal': { lat: 34.42, lon: 5.07 }, 'Beni Abbes': { lat: 30.13, lon: -2.17 },
  'In Salah': { lat: 27.19, lon: 2.48 }, 'In Guezzam': { lat: 19.57, lon: 5.77 },
  'Touggourt': { lat: 33.10, lon: 6.06 }, 'Djanet': { lat: 24.55, lon: 9.48 },
  'El Meghaier': { lat: 33.95, lon: 5.93 }, 'El Meniaa': { lat: 30.58, lon: 2.87 },
}

const WMO_CODES: Record<number, string> = {
  0: 'صافي', 1: 'صافي غالباً', 2: 'غائم جزئياً', 3: 'غائم',
  45: 'ضباب', 48: 'ضباب متجمد',
  51: 'رذاذ خفيف', 53: 'رذاذ', 55: 'رذاذ كثيف',
  56: 'رذاذ متجمد', 57: 'رذاذ متجمد كثيف',
  61: 'مطر خفيف', 63: 'مطر', 65: 'مطر غزير',
  66: 'مطر متجمد', 67: 'مطر متجمد غزير',
  71: 'ثلج خفيف', 73: 'ثلج', 75: 'ثلج كثيف',
  77: 'حبيبات ثلج', 80: 'زخات مطر', 81: 'زخات مطر كثيفة', 82: 'عاصفة مطر',
  85: 'زخات ثلج', 86: 'زخات ثلج كثيفة',
  95: 'عاصفة رعدية', 96: 'عاصفة رعدية مع برد', 99: 'عاصفة رعدية مع برد كثيف',
}

async function fetchWeatherFree(city: string, coords?: { lat: number; lon: number }): Promise<WeatherData> {
  try {
    const c = coords || WILAYA_COORDS[city] || WILAYA_COORDS['Algiers']
    const resp = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${c.lat}&longitude=${c.lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,visibility&daily=temperature_2m_max,temperature_2m_min&timezone=auto`,
      { signal: AbortSignal.timeout(8000) }
    )
    if (!resp.ok) throw new Error(`Open-Meteo: ${resp.status}`)
    const d = await resp.json()
    const cur = d.current
    return {
      city,
      temp: cur.temperature_2m ?? null,
      feels_like: cur.apparent_temperature ?? undefined,
      temp_min: d.daily?.temperature_2m_min?.[0] ?? undefined,
      temp_max: d.daily?.temperature_2m_max?.[0] ?? undefined,
      condition: WMO_CODES[cur.weather_code] || 'غير معروف',
      icon: null,
      humidity: cur.relative_humidity_2m ?? undefined,
      wind: cur.wind_speed_10m ?? undefined,
      visibility: cur.visibility ? Math.round(cur.visibility / 1000) : undefined,
    }
  } catch {
    return { city, temp: null, condition: null, icon: null }
  }
}

// ═══════════════════════════════════════════════════════════════════════
// Free Prayer API (Aladhan — no key, CORS-enabled)
// ═══════════════════════════════════════════════════════════════════════

const ALGERIA_CITY_COORDS: Record<string, { lat: number; lon: number }> = WILAYA_COORDS

function formatPrayerClock(date: Date, timeZone?: string): string {
  try {
    return new Intl.DateTimeFormat('ar-DZ', {
      calendar: 'gregory', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
      timeZone: timeZone || 'Africa/Algiers',
    }).format(date)
  } catch {
    return new Intl.DateTimeFormat('ar-DZ', {
      calendar: 'gregory', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
      timeZone: 'Africa/Algiers',
    }).format(date)
  }
}

async function fetchPrayerFree(city: string, coords?: { lat: number; lon: number }): Promise<PrayerData> {
  try {
    const c = coords || ALGERIA_CITY_COORDS[city] || ALGERIA_CITY_COORDS['Algiers']
    const resp = await fetch(
      `https://api.aladhan.com/v1/timings?latitude=${c.lat}&longitude=${c.lon}&method=3`,
      { signal: AbortSignal.timeout(8000) }
    )
    if (!resp.ok) throw new Error(`Aladhan: ${resp.status}`)
    const d = await resp.json()
    const t = d.data?.timings || {}
    const gregorian = d.data?.date?.gregorian
    const timeZone = d.data?.meta?.timezone || 'Africa/Algiers'
    const year = Number(gregorian?.year)
    const month = Number(gregorian?.month?.number)
    const day = Number(gregorian?.day)
    const date = year > 0 && month > 0 && month <= 12 && day > 0
      ? new Intl.DateTimeFormat('ar-DZ', { calendar: 'gregory', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(Date.UTC(year, month - 1, day)))
      : new Intl.DateTimeFormat('ar-DZ', { calendar: 'gregory', timeZone }).format(new Date())
    return {
      city,
      date,
      timeZone,
      source: 'aladhan.com',
      times: {
        'الفجر': t.Fajr || '--',
        'الشروق': t.Sunrise || '--',
        'الظهر': t.Dhuhr || '--',
        'العصر': t.Asr || '--',
        'المغرب': t.Maghrib || '--',
        'العشاء': t.Isha || '--',
      },
    }
  } catch {
    return { city, date: '', source: 'unavailable', times: {} }
  }
}

interface NewsItem {
  title: string
  link: string
  description: string
  pubDate: string
  source: string
  feedName: string
  sourceUrl?: string
}

interface NewsArticlePayload {
  title?: string
  description?: string
  content?: string
  publishedAt?: string
  author?: string
  image?: string
  canonicalUrl?: string
  url?: string
  status?: string
  error?: string
}

interface TechItem extends NewsItem {
  category: string
  trending_score: number
}

interface WeatherData {
  city: string
  temp: number | null
  feels_like?: number
  temp_min?: number
  temp_max?: number
  condition: string | null
  icon: string | null
  humidity?: number
  wind?: number
  visibility?: number | null
  error?: string
}

interface PrayerData {
  city: string
  date: string
  timeZone?: string
  source: string
  times: Record<string, string>
}

interface DashboardData {
  news: NewsItem[]
  sports: NewsItem[]
  tech: TechItem[]
  weather: WeatherData[]
  lfp?: {
    matches: MatchItem[]
    articles: { title: string; link: string; date?: string }[]
    fetchedAt?: string | number
    source?: string
  } | null
  fetchedAt: string
}

function TeamLogo({ name, src, size = 22 }: { name: string; src?: string; size?: number }) {
  const fallback = String(name || '⚽').trim().slice(0, 1) || '⚽'
  return (
    <span style={{ width: size, height: size, borderRadius: '50%', display: 'inline-grid', placeItems: 'center', flexShrink: 0, overflow: 'hidden', background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.12)', color: '#cbd5e1', fontSize: Math.max(10, Math.round(size * 0.55)), fontWeight: 800 }}>
      {src ? (
        <>
          <img src={src} alt="" loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'contain' }} onError={event => { event.currentTarget.style.display = 'none'; const fallbackNode = event.currentTarget.nextElementSibling as HTMLElement | null; if (fallbackNode) fallbackNode.style.display = 'grid' }} />
          <span style={{ display: 'none', width: '100%', height: '100%', placeItems: 'center' }}>{fallback}</span>
        </>
      ) : fallback}
    </span>
  )
}

interface MatchItem {
  round?: string
  home: string
  away: string
  homeLogo?: string
  awayLogo?: string
  homeScore?: string | number | null
  awayScore?: string | number | null
  played?: boolean
  date?: string
  time?: string
  link?: string
}

interface CurrencyData {
  base: string
  provider: string
  rates: Record<string, number>
  status: 'live' | 'stale' | string
  last_update?: string
}


const PRAYER_ICON_CMP: Record<string, React.ReactNode> = {
  'الفجر':   <Moon    size={16} />,
  'الشروق':  <Sunrise size={16} />,
  'الظهر':   <Sun     size={16} />,
  'العصر':   <CloudSun size={16} />,
  'المغرب':  <Sunset  size={16} />,
  'العشاء':  <CloudMoon size={16} />,
}
const PRAYER_COLORS: Record<string, string> = {
  'الفجر':  '#818cf8',
  'الشروق': '#a5b4fc',
  'الظهر':  '#c7d2fe',
  'العصر':  '#818cf8',
  'المغرب': '#a5b4fc',
  'العشاء': '#6366f1',
}

// 58 Wilayas of Algeria — { en: API name, ar: display name }
const WILAYAS = [
  { en: 'Adrar', ar: 'أدرار' },
  { en: 'Chlef', ar: 'الشلف' },
  { en: 'Laghouat', ar: 'الأغواط' },
  { en: 'Oum el Bouaghi', ar: 'أم البواقي' },
  { en: 'Batna', ar: 'باتنة' },
  { en: 'Bejaia', ar: 'بجاية' },
  { en: 'Biskra', ar: 'بسكرة' },
  { en: 'Bechar', ar: 'بشار' },
  { en: 'Blida', ar: 'البليدة' },
  { en: 'Bouira', ar: 'البويرة' },
  { en: 'Tamanrasset', ar: 'تمنراست' },
  { en: 'Tebessa', ar: 'تبسة' },
  { en: 'Tlemcen', ar: 'تلمسان' },
  { en: 'Tiaret', ar: 'تيارت' },
  { en: 'Tizi Ouzou', ar: 'تيزي وزو' },
  { en: 'Algiers', ar: 'الجزائر' },
  { en: 'Djelfa', ar: 'الجلفة' },
  { en: 'Jijel', ar: 'جيجل' },
  { en: 'Setif', ar: 'سطيف' },
  { en: 'Saida', ar: 'سعيدة' },
  { en: 'Skikda', ar: 'سكيكدة' },
  { en: 'Sidi bel Abbes', ar: 'سيدي بلعباس' },
  { en: 'Annaba', ar: 'عنابة' },
  { en: 'Guelma', ar: 'قالمة' },
  { en: 'Constantine', ar: 'قسنطينة' },
  { en: 'Medea', ar: 'المدية' },
  { en: 'Mostaganem', ar: 'مستغانم' },
  { en: 'Msila', ar: 'المسيلة' },
  { en: 'Mascara', ar: 'معسكر' },
  { en: 'Ouargla', ar: 'ورقلة' },
  { en: 'Oran', ar: 'وهران' },
  { en: 'El Bayadh', ar: 'البيض' },
  { en: 'Illizi', ar: 'إليزي' },
  { en: 'Bordj Bou Arreridj', ar: 'برج بوعريريج' },
  { en: 'Boumerdes', ar: 'بومرداس' },
  { en: 'El Tarf', ar: 'الطارف' },
  { en: 'Tindouf', ar: 'تندوف' },
  { en: 'Tissemsilt', ar: 'تيسمسيلت' },
  { en: 'El Oued', ar: 'الوادي' },
  { en: 'Khenchela', ar: 'خنشلة' },
  { en: 'Souk Ahras', ar: 'سوق أهراس' },
  { en: 'Tipaza', ar: 'تيبازة' },
  { en: 'Mila', ar: 'ميلة' },
  { en: 'Ain Defla', ar: 'عين الدفلى' },
  { en: 'Naama', ar: 'النعامة' },
  { en: 'Ain Temouchent', ar: 'عين تموشنت' },
  { en: 'Ghardaia', ar: 'غرداية' },
  { en: 'Relizane', ar: 'غليزان' },
  { en: 'Timimoun', ar: 'تيميمون' },
  { en: 'Bordj Badji Mokhtar', ar: 'برج باجي مختار' },
  { en: 'Ouled Djellal', ar: 'أولاد جلال' },
  { en: 'Beni Abbes', ar: 'بني عباس' },
  { en: 'In Salah', ar: 'عين صالح' },
  { en: 'In Guezzam', ar: 'عين قزام' },
  { en: 'Touggourt', ar: 'تقرت' },
  { en: 'Djanet', ar: 'جانت' },
  { en: 'El Meghaier', ar: 'المغير' },
  { en: 'El Meniaa', ar: 'المنيعة' },
]

const STORAGE_KEY = 'dz-agent-selected-city'

const CURRENCY_NAMES: Record<string, string> = {
  USD: 'دولار أمريكي',
  EUR: 'يورو',
  GBP: 'جنيه إسترليني',
  SAR: 'ريال سعودي',
  AED: 'درهم إماراتي',
  TND: 'دينار تونسي',
  MAD: 'درهم مغربي',
  EGP: 'جنيه مصري',
  QAR: 'ريال قطري',
  KWD: 'دينار كويتي',
  CAD: 'دولار كندي',
  CHF: 'فرنك سويسري',
  CNY: 'يوان صيني',
  TRY: 'ليرة تركية',
  JPY: 'ين ياباني',
}

function getWeatherBg(icon: string | null) {
  if (!icon) return 'weather-default'
  if (icon.startsWith('01')) return 'weather-sunny'
  if (icon.startsWith('02') || icon.startsWith('03') || icon.startsWith('04')) return 'weather-cloudy'
  if (icon.startsWith('09') || icon.startsWith('10')) return 'weather-rainy'
  if (icon.startsWith('13')) return 'weather-snowy'
  return 'weather-default'
}

function formatPubDate(dateStr: string) {
  try {
    const d = new Date(dateStr)
    const now = new Date()
    const diff = Math.floor((now.getTime() - d.getTime()) / 60000)
    if (diff < 1) return 'الآن'
    if (diff < 60) return `منذ ${diff} د`
    if (diff < 1440) return `منذ ${Math.floor(diff / 60)} س`
    return `منذ ${Math.floor(diff / 1440)} ي`
  } catch { return '' }
}

function getArName(enName: string) {
  return WILAYAS.find(w => w.en === enName)?.ar || enName
}

type DashboardContext = { priority: 'weather'; city: string }

type ModalStep = 'ask' | 'loading' | 'denied' | 'error'

function DoctorSearchCard({ onSend, onDoctorGpsReady }: {
  onSend: (q: string, context?: DashboardContext) => void
  onDoctorGpsReady?: (lat: number, lon: number, city: string) => void
}) {
  const [showPopup, setShowPopup] = useState(false)
  const [modalStep, setModalStep] = useState<ModalStep>('ask')
  const [loadingMsg, setLoadingMsg] = useState('')

  // Keep the location choice in the doctor flow. The previous implementation
  // bypassed this modal and sent the intent immediately, so users never got
  // the automatic/manual location choice.
  const openPopup = () => {
    setModalStep('ask')
    setLoadingMsg('')
    setShowPopup(true)
  }

  const closePopup = () => {
    setShowPopup(false)
    setModalStep('ask')
    setLoadingMsg('')
  }

  const handleManual = () => {
    closePopup()
    onSend('أريد طبيب')
  }

  const handleUseGps = () => {
    if (!('geolocation' in navigator)) {
      closePopup()
      onSend('أريد طبيب')
      return
    }
    // Switch to loading immediately so user sees the state change
    setModalStep('loading')
    setLoadingMsg('في انتظار إذن GPS من المتصفح...')

    // Call getCurrentPosition directly (not wrapped in async/await)
    // so the browser recognises this as a direct user-gesture and
    // shows the native "Allow location?" permission prompt.
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords
        setLoadingMsg('جاري تحديد اسم المدينة...')
        let city = ''
        try {
          const r = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&accept-language=ar&zoom=10`,
            { headers: { 'Accept': 'application/json' }, signal: AbortSignal.timeout(8000) }
          )
          if (r.ok) {
            const j = await r.json()
            const a = j.address || {}
            city = a.city || a.town || a.village || a.municipality || a.county || a.state || ''
          }
        } catch { /* reverse-geocode failure is non-fatal */ }
        closePopup()
        if (onDoctorGpsReady) {
          onDoctorGpsReady(latitude, longitude, city)
        } else {
          const gpsTag = ` [GPS:${latitude.toFixed(5)},${longitude.toFixed(5)}]`
          if (city) onSend(`أريد طبيب في ${city}${gpsTag}`)
          else onSend(`أريد طبيب${gpsTag}`)
        }
      },
      (err) => {
        if (err.code === 1) {
          setModalStep('denied')
          setLoadingMsg('')
        } else {
          setModalStep('error')
          setLoadingMsg('تعذّر تحديد الموقع. تحقق من اتصالك أو أذونات الموقع.')
        }
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
    )
  }

  const renderModalBody = () => {
    if (modalStep === 'loading') {
      return (
        <>
          <div className="dzd-doctor-modal-icon">📡</div>
          <h3 className="dzd-doctor-modal-title">جاري تفعيل GPS</h3>
          <div className="dzd-gps-spinner" />
          <p className="dzd-doctor-modal-text" style={{ marginTop: '14px' }}>
            {loadingMsg}
            <br />
            <span style={{ fontSize: '12px', opacity: .72 }}>
              اسمح للمتصفح بالوصول إلى موقعك عند ظهور الطلب
            </span>
          </p>
        </>
      )
    }
    if (modalStep === 'denied') {
      return (
        <>
          <div className="dzd-doctor-modal-icon">🚫</div>
          <h3 className="dzd-doctor-modal-title">تم رفض إذن GPS</h3>
          <p className="dzd-doctor-modal-text">
            لم يُسمح بالوصول إلى موقعك. يمكنك البحث يدوياً عن طبيب بدون موقع.
          </p>
          <div className="dzd-doctor-modal-actions">
            <button type="button" className="dzd-doctor-modal-btn dzd-doctor-modal-btn--secondary" onClick={handleManual}>
              🔍 أبحث يدوياً
            </button>
            <button type="button" className="dzd-doctor-modal-btn dzd-doctor-modal-btn--ghost" onClick={closePopup}>
              إلغاء
            </button>
          </div>
        </>
      )
    }
    if (modalStep === 'error') {
      return (
        <>
          <div className="dzd-doctor-modal-icon">⚠️</div>
          <h3 className="dzd-doctor-modal-title">خطأ في تحديد الموقع</h3>
          <p className="dzd-doctor-modal-text">{loadingMsg}</p>
          <div className="dzd-doctor-modal-actions">
            <button type="button" className="dzd-doctor-modal-btn dzd-doctor-modal-btn--primary" onClick={handleUseGps}>
              🔄 إعادة المحاولة
            </button>
            <button type="button" className="dzd-doctor-modal-btn dzd-doctor-modal-btn--secondary" onClick={handleManual}>
              🔍 أبحث يدوياً
            </button>
          </div>
        </>
      )
    }
    // default: 'ask'
    return (
      <>
        <div className="dzd-doctor-modal-icon">📍</div>
        <h3 id="dzd-doctor-modal-title" className="dzd-doctor-modal-title">تحديد الموقع</h3>
        <p className="dzd-doctor-modal-text">
          هل تريد من DZ Agent تحديد موقعك لمعرفة الأطباء الأقرب إليك؟
        </p>
        <div className="dzd-doctor-modal-actions">
          <button type="button" className="dzd-doctor-modal-btn dzd-doctor-modal-btn--primary" onClick={handleUseGps}>
            📍 نعم، حدد موقعي
          </button>
          <button type="button" className="dzd-doctor-modal-btn dzd-doctor-modal-btn--secondary" onClick={handleManual}>
            🔍 سأبحث يدوياً
          </button>
        </div>
      </>
    )
  }

  return (
    <div className="dzd-section dzd-section--doctor">
      <button
        type="button"
        className="dzd-doctor-card"
        onClick={openPopup}
        disabled={showPopup}
        aria-label="ابحث عن طبيب قريب منك"
      >
        <span className="dzd-doctor-icon">🔎</span>
        <span className="dzd-doctor-text">
          <span className="dzd-doctor-title">نحوس على طبيب؟</span>
          <span className="dzd-doctor-sub">GPS اختياري — للبحث قرب موقعك</span>
        </span>
        <span className="dzd-doctor-arrow">›</span>
      </button>

      {showPopup && (
        <div
          className="dzd-doctor-modal-backdrop"
          onClick={modalStep === 'ask' ? closePopup : undefined}
          role="presentation"
        >
          <div
            className="dzd-doctor-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="dzd-doctor-modal-title"
            onClick={(e) => e.stopPropagation()}
            dir="rtl"
          >
            {renderModalBody()}
          </div>
        </div>
      )}
    </div>
  )
}

const GLOBAL_LEAGUE_FILTERS = [
  { key: 'all', label: 'الكل', aliases: [] as string[] },
  { key: 'premier', label: 'بريميرليغ', aliases: ['الدوري الإنجليزي الممتاز', 'premier league'] },
  { key: 'la-liga', label: 'ليغا', aliases: ['الدوري الإسباني', 'la liga'] },
  { key: 'champions', label: 'تشامبيونز ليغ', aliases: ['دوري أبطال أوروبا', 'champions league'] },
  { key: 'bundesliga', label: 'بوندسليغا', aliases: ['الدوري الألماني', 'bundesliga'] },
  { key: 'serie-a', label: 'سيريا إيه', aliases: ['الدوري الإيطالي', 'serie a'] },
  { key: 'ligue-1', label: 'ليغ 1', aliases: ['الدوري الفرنسي', 'ligue 1'] },
]

export default function DZDashboard({ onSend, onDoctorGpsReady }: {
  onSend: (q: string, context?: DashboardContext) => void
  onDoctorGpsReady?: (lat: number, lon: number, city: string) => void
}) {
  const navigate = useNavigate()
  const [data, setData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)

  // Shared city (persisted)
  const [selectedCity, setSelectedCity] = useState<string>(() => {
    try { return localStorage.getItem(STORAGE_KEY) || 'Algiers' } catch { return 'Algiers' }
  })

  // Per-city weather
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null)
  const [weatherLoading, setWeatherLoading] = useState(false)

  // Prayer
  const [prayerData, setPrayerData] = useState<PrayerData | null>(null)
  const [prayerLoading, setPrayerLoading] = useState(true)
  const [clockNow, setClockNow] = useState(() => new Date())

  useEffect(() => {
    const interval = window.setInterval(() => setClockNow(new Date()), 30_000)
    return () => window.clearInterval(interval)
  }, [])

  // Geolocation
  const [geoLoading, setGeoLoading] = useState(false)
  const [geoError, setGeoError] = useState<string | null>(null)

  // Wilaya picker visibility
  const [showPicker, setShowPicker] = useState(false)

  const [currencyData, setCurrencyData] = useState<CurrencyData | null>(null)
  const [currencyLoading, setCurrencyLoading] = useState(false)

  const [standingsData, setStandingsData] = useState<{ standings: { rank: string; team: string; teamLogo?: string; played: string; wins: string; draws: string; losses: string; points: string }[]; source: string; fetchedAt: string } | null>(null)
  const [standingsLoading, setStandingsLoading] = useState(false)

  const [globalLeagues, setGlobalLeagues] = useState<{ leagues: { name: string; matches: { homeTeam: string; awayTeam: string; homeLogo?: string; awayLogo?: string; homeScore: number | null; awayScore: number | null; statusType: string; startTime: string; link: string; matchDate?: string }[] }[]; date: string; scheduleDate?: string; source: string; status?: string } | null>(null)
  const [globalLoading, setGlobalLoading] = useState(false)
  const [selectedGlobalLeague, setSelectedGlobalLeague] = useState('all')

  // Welcome toast
  const [welcomeCity, setWelcomeCity] = useState<string | null>(null)
  const [welcomeVisible, setWelcomeVisible] = useState(false)

  const [dollarData, setDollarData] = useState<{ usd: number | null; eur: number | null; gbp: number | null; trend: string; updatedAt: string; source: string; status?: string } | null>(null)
  const [dollarLoading, setDollarLoading] = useState(false)

  const [activeSection, setActiveSection] = useState<'prayer' | 'weather' | 'news' | 'sports' | 'standings' | 'global' | 'tech' | 'currency' | 'quran' | 'dollar'>('prayer')
  const [selectedLfpFilter, setSelectedLfpFilter] = useState<'upcoming' | 'results'>('upcoming')
  const [selectedNewsArticle, setSelectedNewsArticle] = useState<NewsItem | null>(null)
  const [newsArticle, setNewsArticle] = useState<NewsArticlePayload | null>(null)
  const [newsArticleLoading, setNewsArticleLoading] = useState(false)
  const [newsPage, setNewsPage] = useState(1)
  const newsPageSize = 8
  const newsPageCount = Math.max(1, Math.ceil((data?.news?.length || 0) / newsPageSize))

  const saveCity = useCallback((city: string) => {
    try { localStorage.setItem(STORAGE_KEY, city) } catch {}
    setSelectedCity(city)
  }, [])

  const openNewsArticle = async (item: NewsItem) => {
    setSelectedNewsArticle(item)
    setNewsArticle(null)
    setNewsArticleLoading(Boolean(item.link))
    if (!item.link) {
      setNewsArticle({ title: item.title, description: item.description, content: item.description, status: 'fallback' })
      return
    }
    try {
      const response = await fetch('/api/dz-agent/news/article?url=' + encodeURIComponent(item.link), {
        headers: { Accept: 'application/json' },
        cache: 'default',
        signal: AbortSignal.timeout(10000),
      })
      const payload = await response.json() as NewsArticlePayload
      if (!response.ok || !payload.content) throw new Error(payload.error || 'Article details unavailable')
      setNewsArticle(payload)
    } catch (error) {
      setNewsArticle({
        title: item.title,
        description: item.description,
        content: item.description || '',
        url: item.link,
        status: 'fallback',
        error: error instanceof Error ? error.message : 'تعذّر تحميل تفاصيل المقال',
      })
    } finally {
      setNewsArticleLoading(false)
    }
  }

  useEffect(() => {
    if (!selectedNewsArticle) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSelectedNewsArticle(null)
    }
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [selectedNewsArticle])


  const loadDashboard = async (opts: { force?: boolean } = {}) => {
    setLoading(true)
    try {
      // News and technology feeds are fetched server-side; sports headlines retain their client fallback.
      const [newsItems, sportsItems, techItems, leagueData] = await Promise.allSettled([
        fetchDzAgentNews(Boolean(opts.force)),
        fetchDzAgentSportsNews(Boolean(opts.force)),
        fetchDzAgentTechNews(Boolean(opts.force)),
        fetchLfpFree(Boolean(opts.force)),
      ])

      const news = newsItems.status === 'fulfilled' ? newsItems.value : []
      const sportsRaw = sportsItems.status === 'fulfilled' ? sportsItems.value : []
      const tech = techItems.status === 'fulfilled' ? techItems.value : []
      const leagueRaw = leagueData.status === 'fulfilled' ? leagueData.value : null
      const league = leagueRaw ? {
        ...leagueRaw,
        matches: (leagueRaw.matches || []).map(match => ({ ...match, home: arabizeFootballName(match.home), away: arabizeFootballName(match.away) })),
        articles: (leagueRaw.articles || []).filter(item => hasArabicText(item.title || '')),
      } : null

      // LFP sports news (if league had articles)
      const leagueNews = (league?.articles || []).filter(item => hasArabicText(item.title || '')).slice(0, 3).map(item => ({
        title: item.title,
        link: item.link || 'https://lfp.dz',
        description: '',
        pubDate: item.date || '',
        source: '🏆 رابطة LFP',
        feedName: '🏆 رابطة LFP',
      }))

      setNewsPage(1)
      setData({
        news,
        sports: leagueNews.length > 0 ? leagueNews : sportsRaw,
        tech,
        weather: [],
        lfp: league,
        fetchedAt: new Date().toISOString(),
      })
    } catch (err) {
      console.error('[DZDashboard] loadDashboard failed:', err)
    } finally {
      setLoading(false)
    }
  }

  const loadWeather = useCallback(async (city: string, coords?: { lat: number; lon: number }) => {
    setWeatherLoading(true)
    try {
      // Fetch weather directly from free Open-Meteo API in browser
      // This bypasses the broken Express/Worker bridge for /api/dz-agent/weather
      const result = await fetchWeatherFree(city, coords)
      setWeatherData(result)
    } catch (err) {
      console.error('[DZDashboard] loadWeather failed:', err)
      setWeatherData(null)
    } finally {
      setWeatherLoading(false)
    }
  }, [])

  const loadPrayer = useCallback(async (city: string, coords?: { lat: number; lon: number }) => {
    setPrayerLoading(true)
    try {
      // Fetch prayer times directly from free Aladhan API in browser
      // This bypasses the broken Express/Worker bridge for /api/dz-agent/prayer
      const result = await fetchPrayerFree(city, coords)
      setPrayerData(result)
    } catch (err) {
      console.error('[DZDashboard] loadPrayer failed:', err)
      setPrayerData(null)
    } finally {
      setPrayerLoading(false)
    }
  }, [])

  const loadDollar = useCallback(async (opts: { force?: boolean } = {}) => {
    setDollarLoading(true)
    try {
      // Try backend endpoint first
      try {
        const r = await fetch(opts.force ? '/api/dz-dollar?refresh=1' : '/api/dz-dollar', { cache: opts.force ? 'no-store' : 'default', signal: AbortSignal.timeout(10000) })
        if (r.ok) {
          const d = await r.json()
          if ([d?.usd, d?.eur, d?.gbp].some(value => Number.isFinite(value) && value > 0)) {
            setDollarData({ ...d, source: arabizeSourceName(d.source) })
            return
          }
        }
      } catch { /* fall through */ }
      // Fallback: use currency API to get USD, EUR, GBP rates
      const curr = await fetchCurrencyFree()
      if (curr.rates?.USD || curr.rates?.EUR || curr.rates?.GBP) {
        setDollarData({
          usd: curr.rates.USD ? +(1 / curr.rates.USD).toFixed(2) : 0,
          eur: curr.rates.EUR ? +(1 / curr.rates.EUR).toFixed(2) : 0,
          gbp: curr.rates.GBP ? +(1 / curr.rates.GBP).toFixed(2) : 0,
          trend: 'أسعار مرجعية دولية مقابل الدينار؛ ليست أسعار السوق الموازية.',
          updatedAt: new Date().toISOString(),
          source: 'مزود أسعار العملات (سعر مرجعي)',
        })
      } else {
        setDollarData(null)
      }
    } catch {
      setDollarData(null)
    }
    finally { setDollarLoading(false) }
  }, [])

  const loadCurrency = useCallback(async (opts: { force?: boolean } = {}) => {
    setCurrencyLoading(true)
    try {
      let result: CurrencyData | null = null
      try {
        const endpoint = opts.force ? '/api/currency/latest?refresh=1' : '/api/currency/latest'
        const response = await fetch(endpoint, {
          cache: opts.force ? 'no-store' : 'default',
          headers: { Accept: 'application/json' },
          signal: AbortSignal.timeout(10000),
        })
        if (response.ok) {
          const payload = await response.json() as CurrencyData
          if (payload?.rates && Object.keys(payload.rates).length > 0) result = { ...payload, provider: arabizeSourceName(payload.provider || '') }
        }
      } catch { /* use the keyless DZD-base provider below */ }
      if (!result) result = await fetchCurrencyFree()
      if (result?.provider) result = { ...result, provider: arabizeSourceName(result.provider) }
      setCurrencyData(result)
    } catch (err) {
      console.error('[DZDashboard] loadCurrency failed:', err)
      setCurrencyData(null)
    } finally {
      setCurrencyLoading(false)
    }
  }, [])


  const loadStandings = useCallback(async (opts: { force?: boolean } = {}) => {
    setStandingsLoading(true)
    try {
      const endpoint = opts.force ? '/api/dz-agent/standings?refresh=1' : '/api/dz-agent/standings'
      const response = await fetch(endpoint, {
        cache: opts.force ? 'no-store' : 'default',
        headers: { Accept: 'application/json' },
        signal: AbortSignal.timeout(25000),
      })
      if (!response.ok) throw new Error(`Standings endpoint: ${response.status}`)
      const result = await response.json()
      const rows = Array.isArray(result?.standings) ? result.standings : []
      setStandingsData(rows.length ? {
        ...result,
        source: arabizeSourceName(result.source),
        standings: rows.map((row: Record<string, unknown>) => {
          const teamObject = row.team && typeof row.team === 'object' ? row.team as Record<string, unknown> : null
          const teamName = teamObject?.name || row.teamName || row.name || row.team || ''
          const teamLogo = row.teamLogo || row.logo || row.crest || row.badge || teamObject?.logo || teamObject?.crest || ''
          return { ...row, team: arabizeFootballName(String(teamName)), teamLogo: typeof teamLogo === 'string' ? teamLogo : '' }
        }),
      } : null)
    } catch (err) {
      console.error('[DZDashboard] loadStandings failed:', err)
      setStandingsData(null)
    } finally {
      setStandingsLoading(false)
    }
  }, [])

  const loadGlobalLeagues = useCallback(async (opts: { force?: boolean } = {}) => {
    setGlobalLoading(true)
    try {
      const url = opts.force ? '/api/dz-agent/global-leagues?bypassCache=1' : '/api/dz-agent/global-leagues'
      const response = await fetch(url, {
        cache: opts.force ? 'no-store' : 'default',
        headers: { Accept: 'application/json' },
        signal: AbortSignal.timeout(40000),
      })
      if (!response.ok) throw new Error(`Global leagues endpoint: ${response.status}`)
      const result = await response.json()
      const leagues = Array.isArray(result?.leagues) ? result.leagues : []
      setGlobalLeagues(leagues.length ? {
        ...result,
        source: arabizeSourceName(result.source),
        leagues: leagues.map((league: Record<string, unknown>) => ({
          ...league,
          name: arabizeLeagueName(String(league.name || '')),
          matches: (Array.isArray(league.matches) ? league.matches : []).map((match: Record<string, unknown>) => ({
            ...match,
            homeTeam: arabizeFootballName(String(match.homeTeam || '')),
            awayTeam: arabizeFootballName(String(match.awayTeam || '')),
          })),
        })),
      } : { ...result, leagues: [] })
    } catch (err) {
      console.error('[DZDashboard] loadGlobalLeagues failed:', err)
      setGlobalLeagues(null)
    } finally {
      setGlobalLoading(false)
    }
  }, [])

  const selectedLeagueFilter = GLOBAL_LEAGUE_FILTERS.find(filter => filter.key === selectedGlobalLeague) || GLOBAL_LEAGUE_FILTERS[0]
  const filteredGlobalLeagues = (globalLeagues?.leagues || []).filter(league => {
    if (selectedGlobalLeague === 'all') return true
    const name = String(league.name || '').toLowerCase()
    return selectedLeagueFilter.aliases.some(alias => name.includes(alias.toLowerCase()))
  })

  const changeCity = useCallback((city: string) => {
    saveCity(city)
    setShowPicker(false)
    loadWeather(city)
    loadPrayer(city)
    // Show welcome toast
    const arName = WILAYAS.find(w => w.en === city)?.ar || city
    setWelcomeCity(arName)
    setWelcomeVisible(true)
    setTimeout(() => setWelcomeVisible(false), 4000)
  }, [saveCity, loadWeather, loadPrayer])

  // Detect location via browser Geolocation API → backend nearest-wilaya (no external API)
  const detectLocation = useCallback(async () => {
    setGeoLoading(true)
    setGeoError(null)
    try {
      const position = await new Promise<GeolocationPosition>((resolve, reject) =>
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true,
          timeout: 12000,
          maximumAge: 5 * 60 * 1000,
        })
      )
      const { latitude: lat, longitude: lon } = position.coords
      const coords = { lat, lon }

      // 1. Ask our backend for the nearest wilaya (pure math, no external API)
      let nearestEn = 'Algiers'
      let nearestAr = 'الجزائر'
      try {
        const geoR = await fetch(`/api/dz-agent/reverse-geocode?lat=${lat}&lon=${lon}`)
        if (geoR.ok) {
          const geoData = await geoR.json()
          if (geoData.en) { nearestEn = geoData.en; nearestAr = geoData.ar }
        }
      } catch { /* silently use default */ }

      // 2. Load prayer & weather directly with GPS coords (most accurate)
      loadPrayer(nearestEn, coords)
      loadWeather(nearestEn, coords)

      // 3. Update selected city for display & persist
      saveCity(nearestEn)
      setWelcomeCity(nearestAr)
      setWelcomeVisible(true)
      setTimeout(() => setWelcomeVisible(false), 4000)
    } catch (err: unknown) {
      if (err instanceof GeolocationPositionError && err.code === 1) {
        setGeoError('لم يتم السماح بالوصول للموقع — فعّل الـ GPS من إعدادات المتصفح')
      } else if (err instanceof GeolocationPositionError && err.code === 3) {
        setGeoError('انتهت مهلة GPS — حاول مرة أخرى')
      } else {
        setGeoError('تعذّر تحديد الموقع')
      }
    } finally {
      setGeoLoading(false)
    }
  }, [loadPrayer, loadWeather, saveCity])

  useEffect(() => {
    loadDashboard()
    loadPrayer(selectedCity)
    loadWeather(selectedCity)
    loadCurrency()
    loadStandings()
    loadGlobalLeagues()
    loadDollar()
  }, [])

  const tabs: { key: typeof activeSection; label: string; icon: React.ReactNode; isNav?: boolean }[] = [
    { key: 'quran'    as const, label: 'القرآن',         icon: <BookOpen    size={12} />, isNav: true },
    { key: 'prayer'   as const, label: 'الصلاة',         icon: <Moon        size={12} /> },
    { key: 'weather'  as const, label: 'الطقس',          icon: <Cloud       size={12} /> },
    { key: 'news'     as const, label: 'الأخبار',        icon: <Newspaper   size={12} /> },
    { key: 'dollar'   as const, label: 'سوق الصرف',     icon: <DollarSign  size={12} /> },
    { key: 'standings'as const, label: 'الترتيب',        icon: <BarChart2   size={12} /> },
    { key: 'global'   as const, label: 'عالمي',          icon: <Globe       size={12} /> },
    { key: 'tech'     as const, label: 'تقنية',          icon: <Cpu         size={12} /> },
    { key: 'currency' as const, label: 'الصرف',          icon: <ArrowLeftRight size={12} /> },
  ]

  const matches = data?.lfp?.matches || []
  const visibleMatches = filterLfpDashboardMatches(matches, selectedLfpFilter).slice(0, 10)
  const priorityCurrencies = ['USD', 'EUR', 'GBP', 'SAR', 'AED', 'TND', 'MAD', 'CAD']

  // City selector bar (shared between prayer & weather)
  const CityBar = () => (
    <div className="dzd-city-bar">
      <div className="dzd-city-bar-top">
        <button
          className={`dzd-geo-btn ${geoLoading ? 'dzd-geo-btn--loading' : ''}`}
          onClick={detectLocation}
          disabled={geoLoading}
          title="تحديد موقعي تلقائياً"
        >
          <Navigation size={11} className={geoLoading ? 'dzd-spin' : ''} />
          {geoLoading ? 'جاري...' : 'موقعي'}
        </button>
        <button
          className="dzd-picker-toggle"
          onClick={() => setShowPicker(p => !p)}
        >
          <MapPin size={10} /> {getArName(selectedCity)}
          <span className="dzd-picker-arrow">{showPicker ? '▲' : '▼'}</span>
        </button>
      </div>
      {geoError && <div className="dzd-geo-error">{geoError}</div>}
      {showPicker && (
        <div className="dzd-wilaya-grid">
          {WILAYAS.map(w => (
            <button
              key={w.en}
              className={`dzd-wilaya-btn ${selectedCity === w.en ? 'dzd-wilaya-btn--active' : ''}`}
              onClick={() => changeCity(w.en)}
            >
              {w.ar}
            </button>
          ))}
        </div>
      )}
    </div>
  )

  return (
    <div className="dzd-root" dir="rtl">
      {/* Welcome toast */}
      {welcomeCity && (
        <div className={`dzd-welcome-toast ${welcomeVisible ? 'dzd-welcome-toast--show' : 'dzd-welcome-toast--hide'}`}>
          <span className="dzd-welcome-toast-avatar">🤖</span>
          <span className="dzd-welcome-toast-text">
            <strong>DZ Agent:</strong> أهلا بناس {welcomeCity} 🇩🇿
          </span>
        </div>
      )}

      {/* Top bar */}
      <div className="dzd-topbar">
        <div className="dzd-topbar-tabs">
          {tabs.map(tab => (
            <button
              key={tab.key}
              data-tab={tab.key}
              className={`dzd-tab ${activeSection === tab.key ? 'dzd-tab--active' : ''} ${tab.key === 'quran' ? 'dzd-tab--quran' : ''}`}
              onClick={() => {
                if (tab.key === 'quran') {
                  navigate('/aiquran')
                  return
                }
                setActiveSection(tab.key)
              }}
            >
              <span className="dzd-tab-icon">{tab.icon}</span>
              <span className="dzd-tab-label">{tab.label}</span>
            </button>
          ))}
        </div>
        <button
          className="dzd-refresh-btn"
          onClick={() => { loadDashboard({ force: true }); loadPrayer(selectedCity); loadWeather(selectedCity); loadCurrency({ force: true }); loadStandings({ force: true }); loadGlobalLeagues({ force: true }); loadDollar({ force: true }) }}
          title="تحديث"
        >
          <RefreshCw size={13} className={(loading || prayerLoading || weatherLoading || currencyLoading || standingsLoading || globalLoading) ? 'dzd-spin' : ''} />
        </button>
      </div>

      {/* Panel content */}
      <div className="dzd-panel">

        {/* ===== PRAYER ===== */}
        {activeSection === 'prayer' && (
          <div className="dzd-prayer-panel">
            <CityBar />
            {prayerLoading ? (
              <div className="dzd-skeleton-grid">
                {[...Array(6)].map((_, i) => <div key={i} className="dzd-skeleton" />)}
              </div>
            ) : prayerData ? (
              <>
                <div className="dzd-prayer-header">
                  <span className="dzd-prayer-date">
                    <MapPin size={11} /> {getArName(selectedCity)} — {prayerData.date}
                    <span className="dzd-prayer-time" aria-label="الوقت المحلي" title="الوقت المحلي حسب المنطقة الزمنية للموقع">
                      <Clock size={11} aria-hidden="true" /> {formatPrayerClock(clockNow, prayerData.timeZone)}
                    </span>
                  </span>
                </div>
                <div className="dzd-prayer-grid">
                  {Object.entries(prayerData.times).map(([name, time]) => (
                    <div
                      key={name}
                      className="dzd-prayer-card"
                      style={{ '--p-color': PRAYER_COLORS[name] || '#a78bfa' } as React.CSSProperties}
                    >
                      <span className="dzd-prayer-card-icon">{PRAYER_ICON_CMP[name] || <Clock size={16} />}</span>
                      <span className="dzd-prayer-card-name">{name}</span>
                      <span className="dzd-prayer-card-time">{time}</span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="dzd-error-state">
                <span>⚠️ تعذّر تحميل مواقيت الصلاة</span>
                <button className="dzd-retry-btn" onClick={() => loadPrayer(selectedCity)}>إعادة المحاولة</button>
              </div>
            )}
          </div>
        )}

        {/* ===== WEATHER ===== */}
        {activeSection === 'weather' && (
          <div className="dzd-weather-panel">
            <CityBar />
            {weatherLoading ? (
              <div className="dzd-skeleton-grid">
                <div className="dzd-skeleton dzd-skeleton--weather-main" />
              </div>
            ) : weatherData && weatherData.temp !== null ? (
              <div
                className={`dzd-weather-main-card ${getWeatherBg(weatherData.icon)}`}
                onClick={() => onSend(`حالة الطقس في ${getArName(selectedCity)} اليوم`, { priority: 'weather', city: selectedCity })}
              >
                <div className="dzd-wmc-header">
                  <div className="dzd-wmc-city">
                    <MapPin size={12} /> {getArName(selectedCity)}
                  </div>
                  {weatherData.icon && (
                    <img
                      src={`https://openweathermap.org/img/wn/${weatherData.icon}@2x.png`}
                      alt=""
                      className="dzd-wmc-icon"
                    />
                  )}
                </div>
                <div className="dzd-wmc-temp-row">
                  <span className="dzd-wmc-temp">{weatherData.temp}°</span>
                  <div className="dzd-wmc-temp-range">
                    <span className="dzd-wmc-temp-max">▲ {weatherData.temp_max}°</span>
                    <span className="dzd-wmc-temp-min">▼ {weatherData.temp_min}°</span>
                  </div>
                </div>
                <div className="dzd-wmc-cond">{weatherData.condition}</div>
                <div className="dzd-wmc-feels">يبدو كـ {weatherData.feels_like}°</div>
                <div className="dzd-wmc-meta">
                  {weatherData.humidity !== undefined && (
                    <span className="dzd-wmc-meta-item">
                      <Droplets size={11} /> {weatherData.humidity}%
                    </span>
                  )}
                  {weatherData.wind !== undefined && (
                    <span className="dzd-wmc-meta-item">
                      <Wind size={11} /> {weatherData.wind} km/h
                    </span>
                  )}
                  {weatherData.visibility !== null && weatherData.visibility !== undefined && (
                    <span className="dzd-wmc-meta-item">
                      <Eye size={11} /> {weatherData.visibility} km
                    </span>
                  )}
                </div>
              </div>
            ) : weatherData?.error?.includes('OPENWEATHER_API_KEY') ? (
              <div className="dzd-wc-nokey">
                <Thermometer size={20} />
                <span>أضف OPENWEATHER_API_KEY لعرض الطقس</span>
              </div>
            ) : (
              <div className="dzd-error-state">
                <span>⚠️ تعذّر تحميل بيانات الطقس</span>
                <button className="dzd-retry-btn" onClick={() => loadWeather(selectedCity)}>إعادة المحاولة</button>
              </div>
            )}
          </div>
        )}

        {/* ===== NEWS ===== */}
        {activeSection === 'news' && (
          <div className="dzd-news-panel">
            <div className="dzd-news-toolbar">
              <span><Newspaper size={13} /> مصادر جزائرية رسمية وصحفية</span>
              <button type="button" className="dzd-retry-btn" onClick={() => loadDashboard({ force: true })} disabled={loading}>
                <RefreshCw size={11} className={loading ? 'dzd-spin' : ''} /> تحديث الأخبار
              </button>
            </div>
            {loading ? (
              <div className="dzd-news-list">
                <div className="dzd-news-loading-hint">
                  <span className="dzd-spin-icon">⏳</span> جاري جلب آخر العناوين من المصادر الجزائرية...
                </div>
                {[...Array(5)].map((_, i) => <div key={i} className="dzd-skeleton dzd-skeleton--news" />)}
              </div>
            ) : (!data?.news || data.news.length === 0) ? (
              <div className="dzd-empty-state-news">
                <span className="dzd-empty-icon">📰</span>
                <p>لا توجد عناوين متاحة من المصادر في هذه اللحظة</p>
                <p className="dzd-empty-sub">سنحتفظ بآخر الأخبار المتاحة عند تعطل مصدر، ويمكنك إعادة المحاولة</p>
                <button className="dzd-retry-btn" onClick={() => loadDashboard({ force: true })}>
                  <RefreshCw size={12} /> إعادة المحاولة
                </button>
              </div>
            ) : (
              <>
              <div className="dzd-news-list">
                {(data.news).slice((newsPage - 1) * newsPageSize, newsPage * newsPageSize).map((item, i) => (
                  <button type="button" key={item.link || item.title || i} className="dzd-news-card dzd-news-card--interactive" onClick={() => openNewsArticle(item)}>
                    <span className="dzd-news-card-left">
                      <span className="dzd-news-source"><Newspaper size={9} /> {item.feedName}</span>
                      <span className="dzd-news-time">{formatPubDate(item.pubDate)}</span>
                    </span>
                    <span className="dzd-news-card-body">
                      <span className="dzd-news-title">{item.title}</span>
                      <span className="dzd-news-open-hint">اضغط لقراءة التفاصيل <ExternalLink size={10} /></span>
                    </span>
                  </button>
                ))}
              </div>
              {newsPageCount > 1 && (
                <div className="dzd-news-pagination" dir="rtl" aria-label="صفحات الأخبار">
                  {newsPage < newsPageCount && (
                    <button type="button" className="dzd-news-more" onClick={() => setNewsPage(page => Math.min(newsPageCount, page + 1))}>
                      المزيد
                    </button>
                  )}
                  <div className="dzd-news-page-controls">
                    <button type="button" className="dzd-news-page-arrow" onClick={() => setNewsPage(page => Math.max(1, page - 1))} disabled={newsPage === 1} aria-label="الصفحة السابقة">
                      السابق
                    </button>
                    {Array.from({ length: newsPageCount }, (_, index) => index + 1).map(page => (
                      <button
                        type="button"
                        key={page}
                        className={page === newsPage ? 'dzd-news-page-number is-active' : 'dzd-news-page-number'}
                        onClick={() => setNewsPage(page)}
                        aria-current={page === newsPage ? 'page' : undefined}
                        aria-label={`الصفحة ${page}`}
                      >
                        {page}
                      </button>
                    ))}
                    <button type="button" className="dzd-news-page-arrow" onClick={() => setNewsPage(page => Math.min(newsPageCount, page + 1))} disabled={newsPage === newsPageCount} aria-label="الصفحة التالية">
                      التالي
                    </button>
                  </div>
                  <span className="dzd-news-page-status">صفحة {newsPage} من {newsPageCount}</span>
                </div>
              )}
              </>
            )}
          </div>
        )}

        {/* ===== SPORTS — الدوري الجزائري ===== */}
        {activeSection === 'sports' && (
          <div className="dzd-sports-panel">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '4px 4px 6px', fontSize: '11px', color: '#a0a0b0' }}>
              <span>⚽ الدوري الجزائري — المصدر: lfp.dz/ar/calendar</span>
              <button
                className="dzd-retry-btn"
                style={{ fontSize: '10px', padding: '3px 8px', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                onClick={() => loadDashboard({ force: true })}
                disabled={loading}
                title="تحديث سريع من lfp.dz (يتجاوز ذاكرة التخزين المؤقت)"
              >
                <RefreshCw size={11} className={loading ? 'dzd-spin' : ''} />
                {loading ? 'جاري التحديث…' : 'تحديث سريع'}
              </button>
            </div>
            <div className="dzd-sports-header-bar" role="group" aria-label="تصفية مباريات الدوري الجزائري">
              <button type="button" className="dzd-sports-action-btn" onClick={() => onSend('ما هو ترتيب الدوري الجزائري المحترف؟')}>
                <BarChart2 size={13} /> الترتيب
              </button>
              <button
                type="button"
                className={`dzd-sports-action-btn ${selectedLfpFilter === 'upcoming' ? 'dzd-sports-action-btn--active' : ''}`}
                aria-pressed={selectedLfpFilter === 'upcoming'}
                onClick={() => setSelectedLfpFilter('upcoming')}
              >
                <CalendarDays size={13} /> القادمة
              </button>
              <button
                type="button"
                className={`dzd-sports-action-btn ${selectedLfpFilter === 'results' ? 'dzd-sports-action-btn--active' : ''}`}
                aria-pressed={selectedLfpFilter === 'results'}
                onClick={() => setSelectedLfpFilter('results')}
              >
                <CheckCircle2 size={13} /> النتائج
              </button>
            </div>
            {loading ? (
              <div className="dzd-match-list">
                {[...Array(4)].map((_, i) => <div key={i} className="dzd-skeleton dzd-skeleton--match" />)}
              </div>
            ) : (visibleMatches.length === 0 && data?.sports?.length === 0) ? (
              <div className="dzd-empty-state">
                <p>لا توجد مبارايات حاليا</p>
                <button className="dzd-retry-btn" onClick={() => loadDashboard({ force: true })}>إعادة المحاولة</button>
              </div>
            ) : (
              <>
                {visibleMatches.length > 0 && (
                  <div className="dzd-match-list">
                    {visibleMatches.map((match, i) => (
                      <div key={`${match.home}-${match.away}-${i}`} className={`dzd-match-card ${match.played ? 'dzd-match-card--played' : ''}`} onClick={() => onSend(`الدوري الجزائري: ${match.home} ضد ${match.away}`)}>
                        <div className="dzd-match-meta">
                          <span><Trophy size={10} /> {match.round || 'الرابطة المحترفة'}</span>
                          <span>{match.played ? 'نتيجة' : 'قادمة'}</span>
                        </div>
                        <div className="dzd-match-teams">
                          <span className="dzd-match-team-identity"><TeamLogo name={match.home} src={match.homeLogo} />{match.home}</span>
                          <strong>
                            {match.played
                              ? `${match.homeScore ?? '-'} - ${match.awayScore ?? '-'}`
                              : 'VS'}
                          </strong>
                          <span className="dzd-match-team-identity"><TeamLogo name={match.away} src={match.awayLogo} />{match.away}</span>
                        </div>
                        {(match.date || match.time || match.link) && (
                          <div className="dzd-match-footer">
                            <span>{[match.date, match.time].filter(Boolean).join(' · ') || 'LFP'}</span>
                            {match.link && (
                              <a href={match.link} target="_blank" rel="noopener noreferrer" onClick={e => e.stopPropagation()}>
                                <ExternalLink size={11} />
                              </a>
                            )}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
                {(data?.sports || []).length > 0 && (
                  <div className="dzd-news-list dzd-sports-news-list">
                    {(data?.sports || []).slice(0, 5).map((item, i) => (
                      <div key={i} className="dzd-news-card dzd-news-card--sport" onClick={() => onSend(`رياضة: ${item.title}`)}>
                        <div className="dzd-news-card-left">
                          <span className="dzd-news-source dzd-news-source--sport"><Trophy size={9} /> {item.feedName}</span>
                          <span className="dzd-news-time">{formatPubDate(item.pubDate)}</span>
                        </div>
                        <div className="dzd-news-card-body">
                          <p className="dzd-news-title">{item.title}</p>
                        </div>
                        {item.link && (
                          <a href={item.link} target="_blank" rel="noopener noreferrer" className="dzd-news-link" onClick={e => e.stopPropagation()}>
                            <ExternalLink size={11} />
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* ===== STANDINGS — جدول الترتيب ===== */}
        {activeSection === 'standings' && (
          <div className="dzd-sports-panel">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '4px 4px 8px', fontSize: '11px', color: '#a0a0b0', gap: '8px', flexWrap: 'wrap' }}>
              <span style={{ display:'flex', alignItems:'center', gap:'6px', color:'var(--dzd-accent)', fontWeight:700 }}><BarChart2 size={13} /> ترتيب الدوري الجزائري المحترف</span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                {standingsData?.source && <span style={{ fontSize: '10px' }}>المصدر: {standingsData.source}</span>}
                <button
                  className="dzd-retry-btn"
                  style={{ fontSize: '10px', padding: '3px 8px', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                  onClick={() => loadStandings({ force: true })}
                  disabled={standingsLoading}
                  title="تحديث سريع"
                >
                  <RefreshCw size={11} className={standingsLoading ? 'dzd-spin' : ''} />
                  {standingsLoading ? 'جاري…' : 'تحديث'}
                </button>
              </span>
            </div>
            {standingsLoading ? (
              <div className="dzd-match-list">
                {[...Array(6)].map((_, i) => <div key={i} className="dzd-skeleton dzd-skeleton--match" />)}
              </div>
            ) : standingsData?.standings && standingsData.standings.length > 0 ? (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px', direction: 'rtl' }}>
                  <thead>
                    <tr style={{ background: 'rgba(255,255,255,0.05)', color: '#a0a0b0' }}>
                      <th style={{ padding: '6px 4px', textAlign: 'center', fontWeight: 600 }}>#</th>
                      <th style={{ padding: '6px 8px', textAlign: 'right', fontWeight: 600 }}>الفريق</th>
                      <th style={{ padding: '6px 4px', textAlign: 'center', fontWeight: 600 }}>ل</th>
                      <th style={{ padding: '6px 4px', textAlign: 'center', fontWeight: 600 }}>ف</th>
                      <th style={{ padding: '6px 4px', textAlign: 'center', fontWeight: 600 }}>ت</th>
                      <th style={{ padding: '6px 4px', textAlign: 'center', fontWeight: 600 }}>خ</th>
                      <th style={{ padding: '6px 4px', textAlign: 'center', fontWeight: 600, color: '#34d399' }}>ن</th>
                    </tr>
                  </thead>
                  <tbody>
                    {standingsData.standings.slice(0, 20).map((row, i) => (
                      <tr
                        key={i}
                        style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', cursor: 'pointer' }}
                        onClick={() => onSend(`أخبار ${row.team} في الدوري الجزائري`)}
                      >
                        <td style={{ padding: '6px 4px', textAlign: 'center', color: i < 3 ? '#34d399' : i >= (standingsData.standings.length - 3) ? '#f87171' : '#a0a0b0', fontWeight: 700 }}>{row.rank || i + 1}</td>
                        <td style={{ padding: '6px 8px', textAlign: 'right', fontWeight: 600 }}><span className="dzd-match-team-identity"><TeamLogo name={row.team} src={row.teamLogo} size={22} />{row.team}</span></td>
                        <td style={{ padding: '6px 4px', textAlign: 'center', color: '#a0a0b0' }}>{row.played}</td>
                        <td style={{ padding: '6px 4px', textAlign: 'center', color: '#34d399' }}>{row.wins}</td>
                        <td style={{ padding: '6px 4px', textAlign: 'center', color: '#facc15' }}>{row.draws}</td>
                        <td style={{ padding: '6px 4px', textAlign: 'center', color: '#f87171' }}>{row.losses}</td>
                        <td style={{ padding: '6px 4px', textAlign: 'center', fontWeight: 700, color: '#34d399' }}>{row.points}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="dzd-empty-state">
                <p>لم تصل بيانات ترتيب موثوقة من المصادر حالياً.</p>
                <button className="dzd-retry-btn" onClick={() => loadStandings({ force: true })}>إعادة المحاولة</button>
              </div>
            )}
          </div>
        )}

        {/* ===== GLOBAL LEAGUES — الدوريات العالمية ===== */}
        {activeSection === 'global' && (
          <div className="dzd-sports-panel">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '4px 4px 8px', fontSize: '11px', color: '#a0a0b0', gap: '8px', flexWrap: 'wrap' }}>
              <span style={{ display:'flex', alignItems:'center', gap:'6px', color:'var(--dzd-accent)', fontWeight:700 }}><Globe size={13} /> الدوريات العالمية — {globalLeagues?.date || new Date().toLocaleDateString('ar-DZ')}</span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                {globalLeagues?.source && <span style={{ fontSize: '10px' }}>المصدر: {globalLeagues.source}</span>}
                <button
                  className="dzd-retry-btn"
                  style={{ fontSize: '10px', padding: '3px 8px', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                  onClick={() => loadGlobalLeagues({ force: true })}
                  disabled={globalLoading}
                  title="تحديث سريع من jdwel.com (يتجاوز ذاكرة التخزين المؤقت)"
                >
                  <RefreshCw size={11} className={globalLoading ? 'dzd-spin' : ''} />
                  {globalLoading ? 'جاري…' : 'تحديث'}
                </button>
              </span>
            </div>
            <div className="dzd-league-filter-bar">
              {GLOBAL_LEAGUE_FILTERS.map(filter => (
                <button
                  key={filter.key}
                  type="button"
                  className={`dzd-league-filter-btn${selectedGlobalLeague === filter.key ? ' dzd-league-filter-btn--active' : ''}`}
                  aria-pressed={selectedGlobalLeague === filter.key}
                  onClick={() => setSelectedGlobalLeague(filter.key)}
                >
                  {filter.label}
                </button>
              ))}
            </div>
            {globalLoading ? (
              <div className="dzd-match-list">
                {[...Array(5)].map((_, i) => <div key={i} className="dzd-skeleton dzd-skeleton--match" />)}
              </div>
            ) : filteredGlobalLeagues.length > 0 ? (
              <div className="dzd-match-list">
                {globalLeagues?.scheduleDate && globalLeagues.scheduleDate !== globalLeagues?.date && (
                  <div style={{ fontSize: '11px', color: '#a0a0b0', marginBottom: '8px', textAlign: 'center' }}>
                    المباريات القادمة بتاريخ {new Date(`${globalLeagues.scheduleDate}T12:00:00`).toLocaleDateString('ar-DZ')}
                  </div>
                )}
                {filteredGlobalLeagues.map((league, li) => (
                  <div key={li} style={{ marginBottom: '12px' }}>
                    <div className="dzd-league-title">
                      <Layers size={12} /> {league.name}
                    </div>
                    {league.matches.map((match, mi) => (
                      <div
                        key={mi}
                        className={`dzd-match-card ${match.statusType === 'finished' ? 'dzd-match-card--played' : ''}`}
                        onClick={() => onSend(`${match.homeTeam} ضد ${match.awayTeam} ${league.name}`)}
                        style={{ marginBottom: '4px' }}
                      >
                        <div className="dzd-match-teams" style={{ fontSize: '12px' }}>
                          <span className="dzd-match-team-identity"><TeamLogo name={match.homeTeam} src={match.homeLogo} />{match.homeTeam}</span>
                          <strong style={{ color: match.statusType === 'inprogress' ? '#f87171' : undefined }}>
                            {match.statusType === 'notstarted'
                              ? (match.startTime || 'VS')
                              : `${match.homeScore ?? 0} - ${match.awayScore ?? 0}`}
                          </strong>
                          <span className="dzd-match-team-identity"><TeamLogo name={match.awayTeam} src={match.awayLogo} />{match.awayTeam}</span>
                        </div>
                        {match.statusType === 'inprogress' && (
                          <div className="dzd-live-badge"><Radio size={9} /> جارية الآن</div>
                        )}
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            ) : globalLeagues?.leagues?.length ? (
              <div className="dzd-empty-state">
                <p>لا توجد مباريات مسجلة لـ{selectedLeagueFilter.label} في الجدول المتاح حالياً.</p>
                <button className="dzd-retry-btn" onClick={() => setSelectedGlobalLeague('all')}>عرض جميع الدوريات</button>
              </div>
            ) : (
              <div className="dzd-empty-state">
                <p>{globalLeagues?.status === 'unavailable' ? 'تعذّر جلب مباريات الدوريات من المصادر حالياً.' : 'لا توجد مباريات متاحة في هذا التاريخ.'}</p>
                <button className="dzd-retry-btn" onClick={() => loadGlobalLeagues({ force: true })}>إعادة المحاولة</button>
                <p style={{ fontSize: '11px', color: '#a0a0b0', marginTop: '8px' }}>اسأل DZ Agent عن أي دوري:</p>
                {['بريميرليغ اليوم', 'ليغا اليوم', 'دوري أبطال أوروبا'].map(q => (
                  <button key={q} className="dzd-retry-btn" style={{ margin: '2px', fontSize: '11px' }} onClick={() => onSend(q)}>
                    {q}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ===== DOLLAR BLACK MARKET ===== */}
        {activeSection === 'dollar' && (
          <div className="dzd-dollar-panel">
            <div className="dzd-dollar-header">
              <span className="dzd-dollar-title"><DollarSign size={15} /> أسعار مرجعية مقابل الدينار الجزائري</span>
              <button className="dzd-retry-btn" style={{ fontSize: 10, display: 'inline-flex', alignItems: 'center', gap: 4 }} onClick={() => loadDollar({ force: true })} disabled={dollarLoading}>
                <RefreshCw size={10} className={dollarLoading ? 'dzd-spin' : ''} />
                {dollarLoading ? 'جاري...' : 'تحديث'}
              </button>
            </div>

            {dollarLoading ? (
              <div className="dzd-dollar-grid">
                {[...Array(3)].map((_, i) => <div key={i} className="dzd-skeleton dzd-skeleton--currency" />)}
              </div>
            ) : dollarData ? (
              <>
                <div className="dzd-dollar-grid">
                  {[
                    { code: 'USD', label: 'دولار أمريكي', icon: '🇺🇸', rate: dollarData.usd },
                    { code: 'EUR', label: 'يورو', icon: '🇪🇺', rate: dollarData.eur },
                    { code: 'GBP', label: 'جنيه إسترليني', icon: '🇬🇧', rate: dollarData.gbp },
                  ].map(c => (
                    <div key={c.code} className="dzd-dollar-card" onClick={() => onSend(`سعر ${c.code} مقابل الدينار في السوق الموازية`)}>
                      <div className="dzd-dollar-card-flag">{c.icon}</div>
                      <div className="dzd-dollar-card-code">{c.code}</div>
                      <div className="dzd-dollar-card-name">{c.label}</div>
                      <div className="dzd-dollar-card-rate">{c.rate ? `${c.rate} دج` : '—'}</div>
                      <div className="dzd-dollar-card-sub">1 {c.code}</div>
                    </div>
                  ))}
                </div>
                <div className="dzd-dollar-trend">
                  <span>{dollarData.trend || '📊 البيانات محدّثة'}</span>
                </div>
                <div className="dzd-dollar-updated">
                  المصدر: {dollarData.source || 'حساب تقديري'} — {dollarData.updatedAt ? new Date(dollarData.updatedAt).toLocaleTimeString('ar-DZ') : ''}
                </div>
              </>
            ) : (
              <div className="dzd-dollar-fallback">
                <div className="dzd-dollar-disclaimer">
                  📊 لا تتوفر حالياً أسعار مرجعية موثوقة. لن نعرض أرقاماً تقديرية أو أسعاراً مخمّنة.
                </div>
                <div className="dzd-dollar-questions">
                  {['كم سعر الدولار اليوم بالدينار؟', 'ما سعر صرف اليورو في السوق الموازية؟', 'تحليل تطور سعر الدولار هذا الشهر'].map(q => (
                    <button key={q} className="dzd-retry-btn" style={{ fontSize: 11, margin: '3px', padding: '5px 10px' }} onClick={() => onSend(q)}>
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="dzd-dollar-info">
              <div className="dzd-dollar-info-title"><TrendingUp size={13} /> أسئلة شائعة</div>
              <div className="dzd-dollar-qa-list">
                {[
                  'كم سعر الدولار الأسود اليوم؟',
                  'مقارنة سعر الصرف الرسمي والموازي',
                  'هل سيرتفع سعر الدولار قريباً؟',
                  'أفضل طريقة لتحويل الأموال للجزائر',
                  'سعر درهم الإمارات مقابل الدينار',
                ].map(q => (
                  <button key={q} className="dzd-dollar-qa-btn" onClick={() => onSend(q)}>
                    <TrendingUp size={11} /> {q}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeSection === 'currency' && (
          <div className="dzd-currency-panel">
            {currencyLoading ? (
              <div className="dzd-currency-grid">
                {[...Array(8)].map((_, i) => <div key={i} className="dzd-skeleton dzd-skeleton--currency" />)}
              </div>
            ) : currencyData?.rates && Object.keys(currencyData.rates).length > 0 ? (
              <>
                <div className="dzd-currency-head">
                  <span>{currencyData.status === 'live' ? 'مباشر' : currencyData.status === 'stale' ? 'بيانات محفوظة' : 'سعر مرجعي'}</span>
                  <span>{currencyData.provider || 'مصدر أسعار الصرف'}</span>
                  <button className="dzd-retry-btn" onClick={() => loadCurrency({ force: true })} disabled={currencyLoading}>{currencyLoading ? 'جاري…' : 'تحديث'}</button>
                </div>
                <div className="dzd-currency-grid">
                  {priorityCurrencies.filter(code => currencyData.rates[code]).map(code => {
                    const rate = currencyData.rates[code]
                    const dzdPerCurrency = rate > 0 ? (1 / rate).toFixed(2) : '-'
                    return (
                      <div key={code} className="dzd-currency-card" onClick={() => onSend(`سعر ${code} مقابل الدينار الجزائري`)}>
                        <div className="dzd-currency-code">{code}</div>
                        <div className="dzd-currency-name">{CURRENCY_NAMES[code] || code}</div>
                        <div className="dzd-currency-rate">1 {code} = {dzdPerCurrency} دج</div>
                        <div className="dzd-currency-sub">1 دج = {rate} {code}</div>
                      </div>
                    )
                  })}
                </div>
                {currencyData.last_update && (
                  <div className="dzd-currency-updated">
                    آخر تحديث: {new Date(currencyData.last_update).toLocaleString('ar-DZ')}
                  </div>
                )}
              </>
            ) : (
              <div className="dzd-error-state">
                <span>⚠️ تعذّر تحميل أسعار الصرف</span>
                <button className="dzd-retry-btn" onClick={() => loadCurrency({ force: true })}>إعادة المحاولة</button>
              </div>
            )}
          </div>
        )}

        {/* ===== TECH ===== */}
        {activeSection === 'tech' && (
          <div className="dzd-news-panel">
            {loading ? (
              <div className="dzd-news-list">
                {[...Array(5)].map((_, i) => <div key={i} className="dzd-skeleton dzd-skeleton--news" />)}
              </div>
            ) : (!data?.tech || data.tech.length === 0) ? (
              <div className="dzd-empty-state">
                <p>لا تتوفر حالياً أخبار تقنية عربية من المصادر.</p>
                <button className="dzd-retry-btn" onClick={() => loadDashboard({ force: true })}>إعادة المحاولة</button>
              </div>
            ) : (
              <div className="dzd-news-list">
                {(data.tech).map((item, i) => (
                  <div key={i} className="dzd-news-card dzd-news-card--tech" onClick={() => onSend(`تقنية: ${item.title}`)}>
                    <div className="dzd-news-card-left">
                      <span className="dzd-news-source dzd-news-source--tech"><Cpu size={9} /> {item.feedName}</span>
                      <span className="dzd-news-time">{formatPubDate(item.pubDate)}</span>
                    </div>
                    <div className="dzd-news-card-body">
                      <div className="dzd-tech-badges">
                        <span className="dzd-tech-category">{item.category}</span>
                        {item.trending_score >= 70 && (
                          <span className="dzd-tech-trending"><TrendingUp size={9} /> {item.trending_score}</span>
                        )}
                      </div>
                      <p className="dzd-news-title">{item.title}</p>
                    </div>
                    {item.link && (
                      <a href={item.link} target="_blank" rel="noopener noreferrer" className="dzd-news-link dzd-news-link--tech" onClick={e => e.stopPropagation()}>
                        <ExternalLink size={11} />
                      </a>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* DOCTOR SEARCH ENTRY ── pinned at bottom of dashboard */}
        <DoctorSearchCard onSend={onSend} onDoctorGpsReady={onDoctorGpsReady} />

        {selectedNewsArticle && (
          <div className="dzd-news-modal-backdrop" role="presentation" onMouseDown={event => {
            if (event.target === event.currentTarget) setSelectedNewsArticle(null)
          }}>
            <section className="dzd-news-modal" role="dialog" aria-modal="true" aria-labelledby="dzd-news-modal-title" dir="rtl">
              <header className="dzd-news-modal-header">
                <div className="dzd-news-modal-heading">
                  <span className="dzd-news-modal-kicker"><Newspaper size={13} /> تفاصيل الخبر</span>
                  <h2 id="dzd-news-modal-title">{newsArticle?.title || selectedNewsArticle.title}</h2>
                  <div className="dzd-news-modal-meta">
                    <span>{selectedNewsArticle.feedName}</span>
                    <span>{formatPubDate(newsArticle?.publishedAt || selectedNewsArticle.pubDate)}</span>
                  </div>
                </div>
                <button type="button" className="dzd-news-modal-close" aria-label="إغلاق" onClick={() => setSelectedNewsArticle(null)}>
                  <X size={20} />
                </button>
              </header>
              <div className="dzd-news-modal-content">
                {newsArticleLoading ? (
                  <div className="dzd-news-modal-loading"><RefreshCw size={22} className="dzd-spin" /> جاري تحميل تفاصيل المقال من المصدر...</div>
                ) : newsArticle?.image ? (
                  <img className="dzd-news-modal-image" src={newsArticle.image} alt="" loading="lazy" />
                ) : null}
                {newsArticle?.author && <p className="dzd-news-modal-author">بقلم: {newsArticle.author}</p>}
                {newsArticle?.content ? (
                  newsArticle.content.split(/\n{2,}/).filter(Boolean).map((paragraph, index) => <p key={index}>{paragraph}</p>)
                ) : !newsArticleLoading ? (
                  <p className="dzd-news-modal-fallback">{newsArticle?.description || selectedNewsArticle.description || 'لا تتوفر تفاصيل نصية من الناشر حالياً. يمكنك فتح المقال الأصلي من الرابط أدناه.'}</p>
                ) : null}
                {newsArticle?.error && <p className="dzd-news-modal-note">تعذّر استخراج النص الكامل؛ نعرض الملخص المتاح من موجز الأخبار إن وجد.</p>}
              </div>
              <footer className="dzd-news-modal-footer">
                <a className="dzd-news-modal-source" href={newsArticle?.canonicalUrl || newsArticle?.url || selectedNewsArticle.link || '#'} target="_blank" rel="noopener noreferrer">
                  <img
                    src={'https://www.google.com/s2/favicons?sz=64&domain_url=' + encodeURIComponent(selectedNewsArticle.sourceUrl || selectedNewsArticle.link)}
                    alt=""
                    onError={event => { event.currentTarget.style.display = 'none' }}
                  />
                  <span>{selectedNewsArticle.feedName}</span>
                </a>
                <a className="dzd-news-modal-original" href={newsArticle?.canonicalUrl || newsArticle?.url || selectedNewsArticle.link || '#'} target="_blank" rel="noopener noreferrer">
                  قراءة المقال في الموقع الأصلي <ExternalLink size={13} />
                </a>
              </footer>
            </section>
          </div>
        )}

      </div>
    </div>
  )
}
