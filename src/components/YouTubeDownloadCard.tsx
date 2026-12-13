import { useState } from 'react'
import { Download, Film, Music, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react'

type DownloadMode = 'video' | 'audio'
type DownloadProgress = {
  mode: DownloadMode
  phase: 'preparing' | 'downloading' | 'complete'
  loaded: number
  total: number | null
}
type Props = { url: string; title?: string }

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

export default function YouTubeDownloadCard({ url, title }: Props) {
  const [loading, setLoading] = useState<DownloadMode | null>(null)
  const [progress, setProgress] = useState<DownloadProgress | null>(null)
  const [error, setError] = useState('')

  const prepareDownload = async (mode: DownloadMode) => {
    setLoading(mode)
    setError('')
    setProgress({ mode, phase: 'preparing', loaded: 0, total: null })
    try {
      // Stream directly from the dedicated yt-dlp Vercel function.
      // This avoids the external Cobalt hand-off and preserves in-page progress.
      const mediaResponse = await fetch('/api/dz-tube/download', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
        cache: 'no-store',
        body: JSON.stringify({ url, format: mode === 'video' ? 'mp4' : 'm4a', quality: 'best' }),
      })
      if (!mediaResponse.ok || !mediaResponse.body) {
        const failure = await mediaResponse.json().catch(() => ({}))
        throw new Error(failure?.error || 'تعذر بدء تنزيل الملف.')
      }

      const declaredSize = Number(mediaResponse.headers.get('content-length') || 0)
      const total = Number.isFinite(declaredSize) && declaredSize > 0 ? declaredSize : null
      setProgress({ mode, phase: 'downloading', loaded: 0, total })

      const reader = mediaResponse.body.getReader()
      const chunks: BlobPart[] = []
      let loaded = 0
      while (true) {
        const part = await reader.read()
        if (part.done) break
        if (!part.value?.byteLength) continue
        loaded += part.value.byteLength
        if (loaded > 500 * 1024 * 1024) {
          await reader.cancel()
          throw new Error('حجم الملف تجاوز الحد الأقصى المسموح (500 MB).')
        }
        chunks.push(part.value)
        setProgress({ mode, phase: 'downloading', loaded, total })
      }

      if (!loaded) throw new Error('وصل ملف فارغ من مزود التنزيل.')
      const contentType = mediaResponse.headers.get('content-type') || (mode === 'audio' ? 'audio/mp4' : 'video/mp4')
      const disposition = mediaResponse.headers.get('content-disposition') || ''
      const encodedName = disposition.match(/filename\\*=UTF-8''([^;]+)/i)?.[1]
      const plainName = disposition.match(/filename="([^"]+)"/i)?.[1]
      let suggestedName = ''
      try { suggestedName = encodedName ? decodeURIComponent(encodedName) : (plainName || '') } catch { suggestedName = plainName || '' }
      const blob = new Blob(chunks, { type: contentType })
      const objectUrl = URL.createObjectURL(blob)
      const extension = mode === 'audio' ? (suggestedName.match(/\\.(mp3|m4a)$/i)?.[1]?.toLowerCase() || 'm4a') : 'mp4'
      const safeName = String(suggestedName || title || 'youtube-' + mode)
        .replace(/[\\\\/:*?"<>|\\u0000-\\u001f]/g, '-')
        .replace(/\\.[a-z0-9]{2,5}$/i, '')
        .slice(0, 100) || 'youtube-' + mode
      const link = document.createElement('a')
      link.href = objectUrl
      link.download = safeName + '.' + extension
      link.style.display = 'none'
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 60_000)
      setProgress({ mode, phase: 'complete', loaded, total: total || loaded })
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'تعذر الاتصال بخدمة التنزيل.')
      setProgress(null)
    } finally {
      setLoading(null)
    }
  }

  const percent = progress?.total
    ? Math.min(100, Math.round((progress.loaded / progress.total) * 100))
    : null

  return (
    <section className="dz-youtube-download" dir="rtl">
      <div className="dz-youtube-download__heading">
        <span className="dz-youtube-download__icon"><Download size={18} /></span>
        <div className="dz-youtube-download__title-wrap">
          <strong>تنزيل من YouTube</strong>
          <span>{title || 'اختر الصيغة المناسبة للفيديو'}</span>
        </div>
      </div>
      <div className="dz-youtube-download__actions">
        <button type="button" onClick={() => prepareDownload('video')} disabled={!!loading}>
          {loading === 'video' ? <Loader2 size={15} className="dz-youtube-download__spin" /> : <Film size={15} />}
          فيديو
        </button>
        <button type="button" onClick={() => prepareDownload('audio')} disabled={!!loading}>
          {loading === 'audio' ? <Loader2 size={15} className="dz-youtube-download__spin" /> : <Music size={15} />}
          صوت M4A
        </button>
      </div>
      {progress && (
        <div className="dz-youtube-download__progress" aria-live="polite">
          <div className="dz-youtube-download__progress-label">
            <span>
              {progress.phase === 'preparing' && 'جارٍ تجهيز الملف…'}
              {progress.phase === 'downloading' && (percent === null ? 'جارٍ تنزيل الملف…' : 'جارٍ التنزيل: ' + percent + '%')}
              {progress.phase === 'complete' && 'اكتمل التنزيل بنجاح'}
            </span>
            {progress.phase !== 'preparing' && <span>{formatBytes(progress.loaded)}{progress.total ? ' / ' + formatBytes(progress.total) : ''}</span>}
          </div>
          <div
            className={'dz-youtube-download__progress-track' + (progress.phase === 'preparing' || (progress.phase === 'downloading' && percent === null) ? ' is-indeterminate' : '')}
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
      {progress?.phase === 'complete' && <p className="dz-youtube-download__success"><CheckCircle2 size={14} /> تم إرسال الملف إلى تنزيلات جهازك</p>}
      {error && <p className="dz-youtube-download__error"><AlertCircle size={14} /> {error}</p>}
      <small>استخدم التنزيل للمحتوى الذي تملكه أو لديك إذن بتنزيله.</small>
    </section>
  )
}
