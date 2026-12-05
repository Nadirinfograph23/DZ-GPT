import { useState } from 'react'
import { Download, Film, Music, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react'

type DownloadMode = 'video' | 'audio'
type Props = { url: string; title?: string }

export default function YouTubeDownloadCard({ url, title }: Props) {
  const [loading, setLoading] = useState<DownloadMode | null>(null)
  const [links, setLinks] = useState<Partial<Record<DownloadMode, string>>>({})
  const [error, setError] = useState('')

  const prepareDownload = async (mode: DownloadMode) => {
    // Open the destination synchronously during the tap. Mobile browsers often
    // block a new download tab opened only after the asynchronous prepare call.
    const downloadWindow = window.open('about:blank', '_blank')
    setLoading(mode)
    setError('')
    try {
      const response = await fetch('/api/youtube-download', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
        cache: 'no-store',
        body: JSON.stringify({ url, mode, filename: title || 'youtube-' + mode }),
      })
      const data = await response.json().catch(() => ({}))
      if (!response.ok || !data?.ok || typeof data.downloadUrl !== 'string') {
        downloadWindow?.close()
        throw new Error(data?.error || 'تعذر تجهيز رابط التنزيل.')
      }
      setLinks(previous => ({ ...previous, [mode]: data.downloadUrl }))

      if (downloadWindow && !downloadWindow.closed) {
        downloadWindow.location.replace(new URL(data.downloadUrl, window.location.origin).toString())
      } else {
        // Keep a visible same-origin link as a reliable manual retry when the
        // browser blocks the synchronously opened destination tab.
        const downloadLink = document.createElement('a')
        downloadLink.href = data.downloadUrl
        downloadLink.download = ''
        downloadLink.rel = 'noopener'
        document.body.appendChild(downloadLink)
        downloadLink.click()
        downloadLink.remove()
      }
    } catch (cause) {
      downloadWindow?.close()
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
          صوت M4A
        </button>
      </div>
      {links.video && <a className="dz-youtube-download__ready" href={links.video} download><CheckCircle2 size={15} /> إذا لم يبدأ التنزيل تلقائياً، اضغط هنا لتنزيل الفيديو</a>}
      {links.audio && <a className="dz-youtube-download__ready" href={links.audio} download><CheckCircle2 size={15} /> إذا لم يبدأ التنزيل تلقائياً، اضغط هنا لتنزيل الصوت</a>}
      {error && <p className="dz-youtube-download__error"><AlertCircle size={14} /> {error}</p>}
      <small>استخدم التنزيل للمحتوى الذي تملكه أو لديك إذن بتنزيله.</small>
    </section>
  )
}
