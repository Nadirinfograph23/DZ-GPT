import { useState } from 'react'
import { Download, ExternalLink, Loader2, CheckCircle2, AlertCircle, Package, ShieldCheck } from 'lucide-react'
import '../styles/android-app-results.css'

export interface AndroidAppResult {
  id: string
  name: string
  description: string
  icon: string
  version: string
  category: string
  size: string
  author: string
  packageName: string
  sourceUrl: string
  downloadAvailable: boolean
  downloadPath: string
  sourceType: string
}

type DownloadState = { status: 'idle' | 'downloading' | 'done' | 'error'; progress: number | null; error?: string }

function AppIcon({ app }: { app: AndroidAppResult }) {
  const [failed, setFailed] = useState(false)
  return (
    <div className="dz-app-result__icon">
      {app.icon && !failed
        ? <img src={app.icon} alt={app.name + ' icon'} loading="lazy" referrerPolicy="no-referrer" onError={() => setFailed(true)} />
        : <Package size={27} />}
    </div>
  )
}

export default function AndroidAppResultsPanel({ apps }: { apps: AndroidAppResult[] }) {
  const [states, setStates] = useState<Record<string, DownloadState>>({})

  const update = (id: string, state: DownloadState) => setStates(previous => ({ ...previous, [id]: state }))

  const downloadApp = async (app: AndroidAppResult) => {
    if (!app.downloadAvailable || !app.downloadPath) return
    update(app.id, { status: 'downloading', progress: 0 })
    try {
      const response = await fetch(app.downloadPath, { cache: 'no-store' })
      if (!response.ok || !response.body) {
        const error = await response.json().catch(() => ({}))
        throw new Error(error.error || 'تعذر تنزيل التطبيق من المصدر.')
      }
      const total = Number(response.headers.get('content-length') || 0)
      const reader = response.body.getReader()
      const chunks: Uint8Array[] = []
      let received = 0
      while (true) {
        const part = await reader.read()
        if (part.done) break
        if (part.value) {
          chunks.push(part.value)
          received += part.value.byteLength
          update(app.id, {
            status: 'downloading',
            progress: total > 0 ? Math.min(100, Math.round(received / total * 100)) : null,
          })
        }
      }
      const blob = new Blob(chunks as unknown as BlobPart[], { type: response.headers.get('content-type') || 'application/vnd.android.package-archive' })
      const objectUrl = URL.createObjectURL(blob)
      const anchor = document.createElement('a')
      anchor.href = objectUrl
      const disposition = response.headers.get('content-disposition') || ''
      const fileMatch = disposition.match(/filename=\"?([^\";]+)\"?/i)
      anchor.download = fileMatch?.[1] || (app.id + '.apk')
      document.body.appendChild(anchor)
      anchor.click()
      anchor.remove()
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 30000)
      update(app.id, { status: 'done', progress: 100 })
    } catch (error) {
      update(app.id, { status: 'error', progress: null, error: error instanceof Error ? error.message : 'حدث خطأ أثناء التحميل.' })
    }
  }

  return (
    <section className="dz-app-results" dir="rtl" aria-label="نتائج تطبيقات أندرويد">
      <header className="dz-app-results__header">
        <div className="dz-app-results__heading">
          <span className="dz-app-results__mark">A</span>
          <div>
            <strong>Orion Store · تطبيقات أندرويد</strong>
            <small>{apps.length ? 'التطبيقات المطابقة لوصفك' : 'لم نعثر على تطبيق مطابق بدرجة كافية'}</small>
          </div>
        </div>
        <span className="dz-app-results__count">{apps.length} تطبيق</span>
      </header>

      {apps.length === 0 ? (
        <div className="dz-app-results__empty">
          <Package size={25} />
          <strong>لم نعثر على نتيجة مناسبة</strong>
          <span>جرّب وصف وظيفة التطبيق بشكل أدق، مثل: مدير ملفات، مشغل موسيقى، أو تحميل الفيديو.</span>
        </div>
      ) : (
        <div className="dz-app-results__list">
          {apps.map(app => {
            const state = states[app.id] || { status: 'idle' as const, progress: null }
            return (
              <article className="dz-app-result" key={app.id}>
                <AppIcon app={app} />
                <div className="dz-app-result__body">
                  <div className="dz-app-result__title-row">
                    <strong>{app.name}</strong>
                    <span className="dz-app-result__category">{app.category}</span>
                  </div>
                  <p>{app.description}</p>
                  <div className="dz-app-result__meta">
                    <span>الإصدار: {app.version}</span>
                    {app.size && <span>الحجم: {app.size}</span>}
                    {app.author && <span>المطور: {app.author}</span>}
                    {app.sourceType && <span>مصدر الملف: {app.sourceType}</span>}
                  </div>
                  {app.packageName && <code>{app.packageName}</code>}
                  {state.status === 'downloading' && (
                    <div className="dz-app-result__progress" aria-live="polite">
                      <div className="dz-app-result__progress-track">
                        <i className={state.progress === null ? 'is-indeterminate' : ''} style={state.progress === null ? undefined : { width: state.progress + '%' }} />
                      </div>
                      <span>{state.progress === null ? 'جارٍ التحميل…' : state.progress + '%'}</span>
                    </div>
                  )}
                  {state.status === 'done' && <div className="dz-app-result__success"><CheckCircle2 size={14} /> اكتمل التحميل. افتح الملف لتثبيته.</div>}
                  {state.status === 'error' && <div className="dz-app-result__error"><AlertCircle size={14} /> {state.error}</div>}
                  <div className="dz-app-result__actions">
                    {app.downloadAvailable ? (
                      <button type="button" onClick={() => downloadApp(app)} disabled={state.status === 'downloading'}>
                        {state.status === 'downloading' ? <Loader2 size={15} className="dz-app-spin" /> : state.status === 'done' ? <CheckCircle2 size={15} /> : <Download size={15} />}
                        {state.status === 'downloading' ? 'جارٍ التحميل' : state.status === 'done' ? 'إعادة التحميل' : 'تحميل التطبيق'}
                      </button>
                    ) : (
                      <span className="dz-app-result__unavailable">لا يتوفر ملف تنزيل مباشر حالياً</span>
                    )}
                    <a href={app.sourceUrl} target="_blank" rel="noopener noreferrer"><ExternalLink size={13} /> المصدر</a>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      )}
      <footer className="dz-app-results__footer">
        <ShieldCheck size={14} />
        <span>التحميل من المصادر التي يسجلها Orion فقط. لا يتم تثبيت التطبيقات تلقائياً؛ راجع المصدر والأذونات قبل التثبيت.</span>
      </footer>
    </section>
  )
}
