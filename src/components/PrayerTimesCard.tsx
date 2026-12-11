import { useEffect, useMemo, useState } from 'react'
import {
  CalendarDays, Clock3, CloudMoon, CloudSun, MapPin, Moon,
  Sunrise, Sun, Sunset,
} from 'lucide-react'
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

const PRAYERS = [
  { name: 'الفجر', icon: Moon, tone: 'dawn' },
  { name: 'الشروق', icon: Sunrise, tone: 'sunrise' },
  { name: 'الظهر', icon: Sun, tone: 'noon' },
  { name: 'العصر', icon: CloudSun, tone: 'afternoon' },
  { name: 'المغرب', icon: Sunset, tone: 'sunset' },
  { name: 'العشاء', icon: CloudMoon, tone: 'night' },
] as const

const OBLIGATORY_PRAYERS = ['الفجر', 'الظهر', 'العصر', 'المغرب', 'العشاء']

function getClockParts(now: Date, timeZone: string) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone, hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
  }).formatToParts(now)
  const read = (type: string) => Number(parts.find(part => part.type === type)?.value || 0)
  return { hour: read('hour'), minute: read('minute'), second: read('second') }
}

function parsePrayerTime(value?: string) {
  const match = String(value || '').match(/(?:^|\\s)(\\d{1,2}):(\\d{2})/)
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
  const seconds = totalSeconds % 60
  return [hours, minutes, seconds].map(value => String(value).padStart(2, '0')).join(':')
}

export default function PrayerTimesCard({ data }: { data: PrayerTimesData }) {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000)
    return () => window.clearInterval(timer)
  }, [])

  const nextPrayer = useMemo(() => getNextPrayer(now, data), [now, data])
  const localClock = useMemo(() => {
    try {
      return new Intl.DateTimeFormat('ar-DZ', {
        timeZone: data.timeZone || 'Africa/Algiers', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
      }).format(now)
    } catch {
      return new Intl.DateTimeFormat('ar-DZ', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(now)
    }
  }, [now, data.timeZone])

  return (
    <section className="dz-prayer-times" dir="rtl" aria-label="بطاقة مواقيت الصلاة">
      <div className="dz-prayer-times__ornament" aria-hidden="true">۞</div>
      <header className="dz-prayer-times__header">
        <div className="dz-prayer-times__emblem" aria-hidden="true">۞</div>
        <div className="dz-prayer-times__heading">
          <span className="dz-prayer-times__eyebrow">DZ AGENT · أوقات العبادة</span>
          <h3>مواقيت الصلاة</h3>
          <div className="dz-prayer-times__place"><MapPin size={12} /> {data.city}</div>
        </div>
        <div className="dz-prayer-times__clock">
          <Clock3 size={13} />
          <span>{localClock}</span>
        </div>
      </header>

      <div className="dz-prayer-times__divider"><span>✦</span></div>

      {nextPrayer && (
        <div className="dz-prayer-times__next">
          <div className="dz-prayer-times__next-copy">
            <span>الصلاة القادمة</span>
            <strong>{nextPrayer.name}</strong>
            <small>{nextPrayer.time}</small>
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
              <strong className="dz-prayer-times__item-time" dir="ltr">{data.times?.[name] || '--:--'}</strong>
              {isNext && <span className="dz-prayer-times__item-tag">القادمة</span>}
            </div>
          )
        })}
      </div>

      <footer className="dz-prayer-times__footer">
        <div className="dz-prayer-times__date">
          <CalendarDays size={12} />
          <span>{data.date}</span>
          {data.hijri && <span className="dz-prayer-times__hijri">🌙 {data.hijri} {data.hijriMonth || ''}</span>}
        </div>
        <div className="dz-prayer-times__source">
          <span>{data.calculationMethod || 'الطريقة الجزائرية (AlAdhan #19)'}</span>
          <a href="https://aladhan.com/calculation-methods" target="_blank" rel="noreferrer">المصدر وطريقة الحساب</a>
        </div>
      </footer>
      <div className="dz-prayer-times__bottom-ornament" aria-hidden="true">۞ · ۞ · ۞</div>
    </section>
  )
}
