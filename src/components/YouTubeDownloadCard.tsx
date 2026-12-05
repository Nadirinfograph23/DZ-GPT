import { useState } from 'react'
import { Download, Film, Music, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react'

type DownloadMode = 'video' | 'audio'
type Props = { url: string; title?: string }

export default function YouTubeDownloadCard({ url, title }: Props) {
  const [loading, setLoading] = useState<DownloadMode | null>(null)
  const [links, setLinks] = useState<Partial<Record<DownloadMode, string>>>({})
  const [error, setError] = useState('')
  const [progress, setProgress] = useState('')

  const waitForRenderJob = async (jobId: string, statusUrl?: string) => {
    const endpoint = statusUrl || ('/api/dz-tube/render-job?job=' + encodeURIComponent(jobId))
    const deadline = Date.now() + 20 * 60 * 1000
    while (Date.now() < deadline) {
      const response = await fetch(endpoint, { cache: 'no-store', headers: { 'Cache-Control': 'no-store' } })
      const data = await response.json().catch(() => ({}))
      if (!response.ok || !data?.ok) {
        throw new Error(data?.error || 'تعذر متابعة تجهيز الملف.')
      }
      if (data.status === 'ready' && typeof data.downloadUrl === 'string') return data.downloadUrl
      if (data.status === 'failed') {
        throw new Error(data.error || 'تعذر تجهيز الملف من YouTube. حاول مرة أخرى.')
      }
      setProgress(data.status === 'queued'
        ? 'تم استلام الطلب، جارٍ وضعه في قائمة التجهيز…'
        : 'جارٍ تجهيز الملف على الخادم، يمكنك إبقاء هذه الصفحة مفتوحة…')
      await new Promise(resolve => window.setTimeout(resolve, 3000))
    }
    throw new Error('استغرق تجهيز الملف وقتاً أطول من المتوقع. يمكنك إعادة المحاولة.')
  }

  const prepareDownload = async (mode: DownloadMode) => {
    setLoading(mode)
    setError('')
    setProgress('جارٍ إرسال طلب التنزيل…')
    try {
      const response = await fetch('/api/youtube-download', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
        cache: 'no-store',
        body: JSON.stringify({ url, mode }),
      })
      const data = await response.json().catch(() => ({}))
      if (!response.ok || !data?.ok) {
        throw new Error(data?.error || 'تعذر بدء مهمة التنزيل.')
      }

      let downloadUrl = data.downloadUrl
      if (data.provider === 'render' && typeof data.jobId === 'string') {
        setProgress('تم إنشاء مهمة التنزيل بنجاح. جارٍ تجهيز الملف…')
        downloadUrl = await waitForRenderJob(data.jobId, data.statusUrl)
      }
      if (typeof downloadUrl !== 'string' || !downloadUrl) {
        throw new Error('لم يصل رابط تنزيل صالح من الخدمة.')
      }
      setLinks(previous => ({ ...previous, [mode]: downloadUrl }))
      setProgress('اكتمل تجهيز الملف. اضغط على رابط التنزيل الظاهر أدناه لبدء التحميل.')
    } catch (cause) {
      setProgress('')
      setError(cause instanceof Error ? cause.message : 'تعذر الاتصال بخدمة التنزيل.')
    } finally {
      setLoading(null)
    }
  }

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
          صوت MP3
        </button>
      </div>
      {progress && <small className="dz-youtube-download__status" role="status" aria-live="polite">{progress}</small>}
      {links.video && <a className="dz-youtube-download__ready" href={links.video} download><CheckCircle2 size={15} /> إذا لم يبدأ التنزيل تلقائياً، اضغط هنا لتنزيل الفيديو</a>}
      {links.audio && <a className="dz-youtube-download__ready" href={links.audio} download><CheckCircle2 size={15} /> إذا لم يبدأ التنزيل تلقائياً، اضغط هنا لتنزيل الصوت</a>}
      {error && <p className="dz-youtube-download__error"><AlertCircle size={14} /> {error}</p>}
      <small>استخدم التنزيل للمحتوى الذي تملكه أو لديك إذن بتنزيله.</small>
    </section>
  )
}
