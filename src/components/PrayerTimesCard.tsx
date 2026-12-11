import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { BookOpen, Calculator, Radio as RadioIcon } from 'lucide-react'
import { useRadioPlayer } from '../context/RadioPlayerContext'
import {
  CalendarDays, Clock3, CloudMoon, CloudSun, MapPin, Moon,
  Sunrise, Sun, Sunset, Navigation,
} from 'lucide-react'
import wilayaDirectory from '../../data/algeria-wilayas.json'
import './PrayerTimesCard.css'

export interface PrayerTimesData {
  city: string
  date: string
  hijri?: string
  hijriMonth?: string
  timeZone?: string
  source?: string
  calculationMethod?: string
  status?: string
  times: Record<string, string>
}

type WilayaOption = { code: string; name: string; nameAr: string; lat: number; lon: number }
const WILAYAS = (wilayaDirectory.wilayas || []) as WilayaOption[]

const PRAYERS = [
  { name: 'الفجر', icon: Moon, tone: 'dawn' },
  { name: 'الشروق', icon: Sunrise, tone: 'sunrise' },
  { name: 'الظهر', icon: Sun, tone: 'noon' },
  { name: 'العصر', icon: CloudSun, tone: 'afternoon' },
  { name: 'المغرب', icon: Sunset, tone: 'sunset' },
  { name: 'العشاء', icon: CloudMoon, tone: 'night' },
] as const

const OBLIGATORY_PRAYERS = ['الفجر', 'الظهر', 'العصر', 'المغرب', 'العشاء']

function formatClockTime(value?: string) {
  const match = String(value || '').match(/(\d{1,2}):(\d{2})/)
  if (!match) return '--:--'
  return `${match[1].padStart(2, '0')}:${match[2]}`
}

function getClockParts(now: Date, timeZone: string) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone, hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
  }).formatToParts(now)
  const read = (type: string) => Number(parts.find(part => part.type === type)?.value || 0)
  return { hour: read('hour'), minute: read('minute'), second: read('second') }
}

function parsePrayerTime(value?: string) {
  const match = String(value || '').match(/(\d{1,2}):(\d{2})/)
  if (!match) return null
  const hour = Number(match[1])
  const minute = Number(match[2])
  if (hour > 23 || minute > 59) return null
  return { hour, minute }
}

function getNextPrayer(now: Date, data: PrayerTimesData) {
  const zone = data.timeZone || 'Africa/Algiers'
  let clock
  try { clock = getClockParts(now, zone) } catch { clock = getClockParts(now, 'Africa/Algiers') }
  const currentSeconds = clock.hour * 3600 + clock.minute * 60 + clock.second
  const candidates = OBLIGATORY_PRAYERS.flatMap(name => {
    const time = parsePrayerTime(data.times?.[name])
    if (!time) return []
    let targetSeconds = time.hour * 3600 + time.minute * 60
    if (targetSeconds <= currentSeconds) targetSeconds += 86400
    return [{ name, time: data.times[name], remaining: targetSeconds - currentSeconds }]
  })
  candidates.sort((a, b) => a.remaining - b.remaining)
  return candidates[0] || null
}

function formatRemaining(totalSeconds: number) {
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  return [hours, minutes].map(value => String(value).padStart(2, '0')).join(':')
}

export default function PrayerTimesCard({ data, onAsk }: { data: PrayerTimesData; onAsk?: (text: string) => void }) {
  const navigate = useNavigate()
  const { stations, currentStation, playing, playStation } = useRadioPlayer()
  const [currentData, setCurrentData] = useState(data)
  const [now, setNow] = useState(() => new Date())
  const [selectedWilaya, setSelectedWilaya] = useState(() =>
    WILAYAS.find(w => w.nameAr === data.city || w.name === data.city)?.nameAr || 'الجزائر'
  )
  const [isLoadingLocation, setIsLoadingLocation] = useState(false)
  const [locationError, setLocationError] = useState('')

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000)
    return () => window.clearInterval(timer)
  }, [])

  async function loadPrayerTimes(url: string) {
    setIsLoadingLocation(true)
    setLocationError('')
    try {
      const response = await fetch(url, { headers: { accept: 'application/json' } })
      if (!response.ok) throw new Error('تعذر الاتصال بمصدر المواقيت')
      const result = await response.json() as PrayerTimesData
      if (result.status !== 'ok' || !result.times) throw new Error('تعذر جلب مواقيت هذه المنطقة حالياً')
      setCurrentData(result)
    } catch (error) {
      setLocationError(error instanceof Error ? error.message : 'تعذر تحديث مواقيت الصلاة')
    } finally {
      setIsLoadingLocation(false)
    }
  }

  function handleWilayaChange(value: string) {
    setSelectedWilaya(value)
    if (value) void loadPrayerTimes(`/api/dz-agent/prayer?city=${encodeURIComponent(value)}`)
  }

  function useCurrentLocation() {
    setLocationError('')
    if (!navigator.geolocation) {
      setLocationError('المتصفح لا يدعم تحديد الموقع؛ اختر ولايتك من القائمة.')
      return
    }
    setIsLoadingLocation(true)
    navigator.geolocation.getCurrentPosition(
      position => {
        setSelectedWilaya('')
        const { latitude, longitude } = position.coords
        void loadPrayerTimes(`/api/dz-agent/prayer?city=${encodeURIComponent('موقعي الحالي')}&lat=${latitude}&lon=${longitude}`)
      },
      error => {
        setIsLoadingLocation(false)
        if (error.code === error.PERMISSION_DENIED) {
          setLocationError('لم تسمح بالوصول للموقع. اختر ولايتك من القائمة بدلاً من ذلك.')
        } else if (error.code === error.TIMEOUT) {
          setLocationError('انتهت مهلة تحديد الموقع. حاول مجدداً أو اختر ولايتك.')
        } else {
          setLocationError('تعذر تحديد الموقع الحالي. يمكنك اختيار ولايتك يدوياً.')
        }
      },
      { enableHighAccuracy: false, timeout: 12000, maximumAge: 300000 },
    )
  }

  const prayerArea = currentData.city && currentData.city !== 'موقعي الحالي'
    ? currentData.city
    : selectedWilaya || 'المنطقة المحددة'

  function playQuranRadio() {
    const station = stations.find(item => item.stationuuid === 'dz-coran')
      || stations.find(item => item.stationuuid === 'dz-radiocoran')
      || stations.find(item => /quran|قرآن/i.test(item.name + ' ' + item.tags))
    if (!station) {
      navigate('/radio')
      return
    }
    if (currentStation?.stationuuid !== station.stationuuid || !playing) playStation(station)
  }

  const nextPrayer = useMemo(() => getNextPrayer(now, currentData), [now, currentData])
  const localClock = useMemo(() => {
    try {
      return new Intl.DateTimeFormat('en-GB', {
        timeZone: currentData.timeZone || 'Africa/Algiers', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
      }).format(now)
    } catch {
      return new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(now)
    }
  }, [now, currentData.timeZone])

  return (
    <section className="dz-prayer-times" dir="rtl" aria-label="بطاقة مواقيت الصلاة">
      <div className="dz-prayer-times__ornament" aria-hidden="true">۞</div>
      <header className="dz-prayer-times__header">
        <div className="dz-prayer-times__emblem" aria-hidden="true">۞</div>
        <div className="dz-prayer-times__heading">
          <span className="dz-prayer-times__eyebrow">DZ AGENT · أوقات العبادة</span>
          <h3>مواقيت الصلاة</h3>
          <div className="dz-prayer-times__place"><MapPin size={12} /> {currentData.city}</div>
        </div>
        <div className="dz-prayer-times__clock">
          <Clock3 size={13} />
          <span>{localClock}</span>
        </div>
      </header>

      <div className="dz-prayer-times__location-tools">
        <label className="dz-prayer-times__select-wrap">
          <span className="sr-only">اختر الولاية</span>
          <select
            aria-label="اختر ولايتك"
            value={selectedWilaya}
            onChange={event => handleWilayaChange(event.target.value)}
            disabled={isLoadingLocation}
          >
            <option value="">موقعي الحالي</option>
            {WILAYAS.map(wilaya => (
              <option key={wilaya.code} value={wilaya.nameAr}>{wilaya.code} — {wilaya.nameAr}</option>
            ))}
          </select>
        </label>
        <button
          type="button"
          className="dz-prayer-times__locate"
          onClick={useCurrentLocation}
          disabled={isLoadingLocation}
        >
          <Navigation size={13} />
          {isLoadingLocation ? 'جارٍ التحديث…' : 'استخدم موقعي'}
        </button>
      </div>
      {locationError && <p className="dz-prayer-times__location-error" role="status">{locationError}</p>}

      <div className="dz-prayer-times__divider"><span>✦</span></div>

      {nextPrayer && (
        <div className="dz-prayer-times__next">
          <div className="dz-prayer-times__next-copy">
            <span>الصلاة القادمة</span>
            <strong>{nextPrayer.name}</strong>
            <small>{formatClockTime(nextPrayer.time)}</small>
          </div>
          <div className="dz-prayer-times__countdown">
            <span>الوقت المتبقي</span>
            <strong dir="ltr">{formatRemaining(nextPrayer.remaining)}</strong>
          </div>
          <div className="dz-prayer-times__next-star" aria-hidden="true">✧</div>
        </div>
      )}

      <div className="dz-prayer-times__grid">
        {PRAYERS.map(({ name, icon: Icon, tone }) => {
          const isNext = nextPrayer?.name === name
          return (
            <div key={name} className={`dz-prayer-times__item dz-prayer-times__item--${tone}${isNext ? ' is-next' : ''}`}>
              <span className="dz-prayer-times__item-icon"><Icon size={17} strokeWidth={1.7} /></span>
              <span className="dz-prayer-times__item-name">{name}</span>
              <strong className="dz-prayer-times__item-time" dir="ltr">{formatClockTime(currentData.times?.[name])}</strong>
              {isNext && <span className="dz-prayer-times__item-tag">القادمة</span>}
            </div>
          )
        })}
      </div>

      <footer className="dz-prayer-times__footer">
        <div className="dz-prayer-times__date">
          <CalendarDays size={12} />
          <span>{currentData.date}</span>
          {currentData.hijri && <span className="dz-prayer-times__hijri">🌙 {currentData.hijri} {currentData.hijriMonth || ''}</span>}
        </div>
        <div className="dz-prayer-times__source">
          <span>{currentData.calculationMethod || 'الطريقة الجزائرية (AlAdhan #19)'}</span>
          <a href="https://aladhan.com/calculation-methods" target="_blank" rel="noreferrer">المصدر وطريقة الحساب</a>
        </div>
      </footer>
      <nav className="dz-prayer-times__actions" aria-label="اقتراحات إسلامية">
        <button type="button" onClick={() => navigate('/quran')}>
          <BookOpen size={15} /> <span>القرآن الكريم والتفسير</span>
        </button>
        <button type="button" onClick={() => onAsk?.('مسجد في ' + prayerArea)}>
          <MapPin size={15} /> <span>إبحث عن مسجد</span>
        </button>
        <button type="button" onClick={playQuranRadio}>
          <RadioIcon size={15} /> <span>استمع إلى إذاعة القرآن الكريم</span>
        </button>
        <button type="button" onClick={() => navigate('/tools?tool=zakat')}>
          <Calculator size={15} /> <span>حساب الزكاة والنصاب</span>
        </button>
      </nav>
      <div className="dz-prayer-times__bottom-ornament" aria-hidden="true">۞ · ۞ · ۞</div>
    </section>
  )
}
