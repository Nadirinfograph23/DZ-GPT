import { useState } from 'react'
import '../styles/dzc-youtube.css'
import { Download, Loader2, AlertCircle, CheckCircle2, ExternalLink, Film } from 'lucide-react'

type Props = {
  url: string
  platform: string
  title?: string
  thumbnail?: string
  duration?: number
  downloadAvailable?: boolean
  previewError?: string
}

const PLATFORM_NAMES: Record<string, string> = {
  facebook: 'Facebook',
  tiktok: 'TikTok',
  instagram: 'Instagram',
  pinterest: 'Pinterest',
  x: 'X',
  vimeo: 'Vimeo',
  dailymotion: 'Dailymotion',
  reddit: 'Reddit',
  twitch: 'Twitch',
  threads: 'Threads',
  snapchat: 'Snapchat',
  streamable: 'Streamable',
  rumble: 'Rumble',
  vk: 'VK',
  ok: 'OK.ru',
}

function formatDuration(value?: number) {
  const seconds = Math.max(0, Math.floor(Number(value) || 0))
  if (!seconds) return ''
  return [Math.floor(seconds / 3600), Math.floor((seconds % 3600) / 60), seconds % 60]
    .filter((part, index) => part > 0 || index > 0)
    .map(part => String(part).padStart(2, '0'))
    .join(':')
}

export default function UniversalMediaDownloadCard({ url, platform, title, thumbnail, duration, downloadAvailable = true, previewError }: Props) {
  const [busy, setBusy] = useState(false)
  const [progress, setProgress] = useState(0)
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')

  const download = async () => {
    if (busy) return
    setBusy(true)
    setError('')
    setStatus('جارٍ تجهيز التنزيل…')
    setProgress(0)
    try {
      const start = await fetch('/api/media-link/download', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
        cache: 'no-store',
        body: JSON.stringify({ url, title, thumbnail }),
      })
      const job = await start.json().catch(() => ({}))
      if (!start.ok || job.success !== true || typeof job.job_id !== 'string') {
        throw new Error(job.detail || job.error || 'تعذر بدء التنزيل.')
      }

      const deadline = Date.now() + 5 * 60 * 1000
      let completed = false
      while (Date.now() < deadline) {
        await new Promise(resolve => window.setTimeout(resolve, 1800))
        const response = await fetch('/api/media-link/downloads/' + encodeURIComponent(job.job_id), {
          cache: 'no-store',
          headers: { 'Cache-Control': 'no-store' },
        })
        const data = await response.json().catch(() => ({}))
        if (!response.ok) throw new Error(data.detail || data.error || 'تعذر متابعة التنزيل.')
        const nextProgress = Math.max(0, Math.min(100, Number(data.progress) || 0))
        setProgress(nextProgress)
        if (data.status === 'completed') {
          completed = true
          setStatus('اكتمل التجهيز، جارٍ حفظ الملف…')
          const link = document.createElement('a')
          link.href = '/api/media-link/downloads/' + encodeURIComponent(job.job_id) + '/file'
          link.download = ''
          link.rel = 'noopener'
          link.style.display = 'none'
          document.body.appendChild(link)
          link.click()
          link.remove()
          setProgress(100)
          setStatus('تم إرسال الفيديو إلى تنزيلات جهازك.')
          break
        }
        if (data.status === 'failed' || data.status === 'cancelled') {
          throw new Error(data.error || 'فشل تنزيل الفيديو من المنصة.')
        }
        setStatus(data.status === 'downloading' ? 'جارٍ تنزيل الفيديو…' : 'الفيديو في قائمة الانتظار…')
      }
      if (!completed && Date.now() >= deadline) throw new Error('استغرق التنزيل وقتاً أطول من المتوقع. حاول مجدداً.')
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'تعذر الاتصال بخدمة التنزيل.')
      setStatus('')
    } finally {
      setBusy(false)
    }
  }

  const platformName = PLATFORM_NAMES[platform] || platform
  return (
    <section className="dz-universal-media-card" dir="rtl">
      <div className="dz-universal-media-card__head">
        <span className="dz-universal-media-card__brand"><Film size={17} /> {platformName}</span>
        <a href={url} target="_blank" rel="noopener noreferrer" aria-label="فتح الرابط الأصلي"><ExternalLink size={15} /></a>
      </div>
      {thumbnail ? (
        <a className="dz-universal-media-card__thumb" href={url} target="_blank" rel="noopener noreferrer">
          <img src={thumbnail} alt={title || 'معاينة الفيديو'} loading="lazy" referrerPolicy="no-referrer" />
          {Number(duration) > 0 && <span>{formatDuration(duration)}</span>}
        </a>
      ) : (
        <div className="dz-universal-media-card__placeholder"><Film size={30} /><span>معاينة {platformName}</span></div>
      )}
      <div className="dz-universal-media-card__body">
        <strong>{title || 'فيديو من ' + platformName}</strong>
        <button type="button" onClick={download} disabled={busy || !downloadAvailable}>
          {busy ? <Loader2 size={16} className="dz-universal-media-card__spin" /> : <Download size={16} />}
          {!downloadAvailable ? 'التنزيل غير مهيأ' : busy ? 'جارٍ التحميل…' : 'تحميل الفيديو'}
        </button>
        {previewError && <div className="dz-universal-media-card__preview-note">{previewError}</div>}
        {(busy || status) && <div className="dz-universal-media-card__status" aria-live="polite">{status}</div>}
        {busy && <div className="dz-universal-media-card__track"><span style={{ width: progress + '%' }} /></div>}
        {progress === 100 && !busy && <p className="dz-universal-media-card__success"><CheckCircle2 size={14} /> اكتمل التنزيل</p>}
        {error && <p className="dz-universal-media-card__error"><AlertCircle size={14} /> {error}</p>}
        <small>يُتاح التنزيل للمحتوى العام الذي تملك حق تنزيله فقط.</small>
      </div>
    </section>
  )
}
