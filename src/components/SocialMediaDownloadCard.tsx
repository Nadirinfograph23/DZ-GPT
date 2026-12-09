import { useState } from 'react'
import { Download, ExternalLink, Loader2, CheckCircle2, AlertCircle } from 'lucide-react'

type Platform = 'facebook' | 'tiktok' | 'instagram' | 'pinterest'
type Progress = {
  phase: 'preparing' | 'downloading' | 'complete'
  loaded: number
  total: number | null
}
type Props = {
  url: string
  platform: Platform
}

const PLATFORM_LABEL: Record<Platform, string> = {
  facebook: 'Facebook',
  tiktok: 'TikTok',
  instagram: 'Instagram',
  pinterest: 'Pinterest',
}
const PLATFORM_ICON: Record<Platform, string> = {
  facebook: '📘',
  tiktok: '🎵',
  instagram: '📸',
  pinterest: '📌',
}

function formatBytes(bytes: number) {
  if (!Number.isFinite(bytes) || bytes < 0) return '0 B'
  if (bytes < 1024) return bytes + ' B'
  const units = ['KB', 'MB', 'GB']
  let value = bytes / 1024
  let unit = units[0]
  for (let i = 1; value >= 1024 && i < units.length; i += 1) {
    value /= 1024
    unit = units[i]
  }
  return value.toFixed(value >= 100 ? 0 : 1) + ' ' + unit
}

export default function SocialMediaDownloadCard({ url, platform }: Props) {
  const [loading, setLoading] = useState(false)
  const [progress, setProgress] = useState<Progress | null>(null)
  const [error, setError] = useState('')
  const label = PLATFORM_LABEL[platform]
  const downloadUrl = '/api/social-download?url=' + encodeURIComponent(url)

  const startDownload = async () => {
    setLoading(true)
    setError('')
    setProgress({ phase: 'preparing', loaded: 0, total: null })
    try {
      // Read the same-origin response stream in-page to report actual received bytes.
      const response = await fetch(downloadUrl, {
        method: 'GET',
        cache: 'no-store',
        credentials: 'same-origin',
      })
      if (!response.ok || !response.body) {
        const detail = await response.json().catch(() => ({}))
        throw new Error(detail?.error || 'تعذر بدء تنزيل الملف.')
      }

      const declaredSize = Number(response.headers.get('content-length') || 0)
      const total = Number.isFinite(declaredSize) && declaredSize > 0 ? declaredSize : null
      setProgress({ phase: 'downloading', loaded: 0, total })

      const reader = response.body.getReader()
      const chunks: BlobPart[] = []
      let loaded = 0
      while (true) {
        const part = await reader.read()
        if (part.done) break
        if (!part.value?.byteLength) continue
        loaded += part.value.byteLength
        if (loaded > 500 * 1024 * 1024) {
          await reader.cancel()
          throw new Error('حجم الملف تجاوز الحد الأقصى للواجهة (500 MB).')
        }
        chunks.push(part.value)
        setProgress({ phase: 'downloading', loaded, total })
      }

      if (!loaded) throw new Error('وصل ملف فارغ من خدمة التنزيل.')
      const contentType = response.headers.get('content-type') || 'video/mp4'
      const blob = new Blob(chunks, { type: contentType })
      const objectUrl = URL.createObjectURL(blob)
      const extension = contentType.includes('audio/') ? 'm4a' : 'mp4'
      const safeName = (label.toLowerCase() + '-video')
        .replace(/[^a-z0-9-]/g, '-')
        .slice(0, 60)
      const link = document.createElement('a')
      link.href = objectUrl
      link.download = safeName + '.' + extension
      link.style.display = 'none'
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 60_000)
      setProgress({ phase: 'complete', loaded, total: total || loaded })
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'تعذر الاتصال بخدمة التنزيل.')
      setProgress(null)
    } finally {
      setLoading(false)
    }
  }

  const percent = progress?.total
    ? Math.min(100, Math.round((progress.loaded / progress.total) * 100))
    : null

  return (
    <section className="dz-social-download-card" dir="rtl">
      <div className="dz-social-download-card__head">
        <span className="dz-social-download-card__brand">
          {PLATFORM_ICON[platform]} {label}
        </span>
        <a href={url} target="_blank" rel="noopener noreferrer" aria-label="فتح الرابط الأصلي">
          <ExternalLink size={15} />
        </a>
      </div>
      <p className="dz-social-download-card__note">تم التعرف على رابط الفيديو. يمكنك تنزيل النسخة المتاحة للعامة.</p>
      <button
        type="button"
        className="dz-social-download-card__button"
        onClick={startDownload}
        disabled={loading}
      >
        {loading ? <><Loader2 size={17} className="dz-social-download-card__spin" /> جارٍ التنزيل…</> : <><Download size={17} /> تنزيل الفيديو</>}
      </button>
      {progress && (
        <div className="dz-social-download-card__progress" aria-live="polite">
          <div className="dz-social-download-card__progress-label">
            <span>
              {progress.phase === 'preparing' && 'جارٍ تجهيز الملف…'}
              {progress.phase === 'downloading' && (percent === null ? 'جارٍ تنزيل الملف…' : 'جارٍ التنزيل: ' + percent + '%')}
              {progress.phase === 'complete' && 'اكتمل التنزيل بنجاح'}
            </span>
            {progress.phase !== 'preparing' && (
              <span>{formatBytes(progress.loaded)}{progress.total ? ' / ' + formatBytes(progress.total) : ''}</span>
            )}
          </div>
          <div
            className={'dz-social-download-card__progress-track' + (progress.phase === 'preparing' || (progress.phase === 'downloading' && percent === null) ? ' is-indeterminate' : '')}
            role="progressbar"
            aria-label="تقدم تنزيل الملف"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progress.phase === 'complete' ? 100 : percent ?? undefined}
          >
            <span style={{ width: progress.phase === 'complete' ? '100%' : percent === null ? '35%' : percent + '%' }} />
          </div>
        </div>
      )}
      {progress?.phase === 'complete' && (
        <p className="dz-social-download-card__success"><CheckCircle2 size={14} /> تم إرسال الملف إلى تنزيلات جهازك</p>
      )}
      {error && <p className="dz-social-download-card__error"><AlertCircle size={14} /> {error}</p>}
      <p className="dz-social-download-card__foot">يدعم روابط الفيديو العامة فقط، وقد لا تعمل الروابط الخاصة أو المحمية.</p>
    </section>
  )
}
