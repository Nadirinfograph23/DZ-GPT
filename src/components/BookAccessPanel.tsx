import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import * as pdfjsLib from 'pdfjs-dist'
import { Download, Eye, X, ZoomIn, ZoomOut, ChevronLeft, ChevronRight, Maximize2, Loader2, FileText, AlertCircle, CheckCircle2 } from 'lucide-react'
import { getBookFileProxyUrl } from '../../lib/book-file-access.js'
import '../styles/book-pdf-viewer.css'

pdfjsLib.GlobalWorkerOptions.workerSrc = new URL('pdfjs-dist/build/pdf.worker.mjs', import.meta.url).toString()

type PdfPage = {
  getViewport: (options: { scale: number }) => { width: number; height: number }
  render: (options: { canvasContext: CanvasRenderingContext2D; viewport: { width: number; height: number } }) => { promise: Promise<void>; cancel: () => void }
}
type PdfDocument = { numPages: number; getPage: (page: number) => Promise<PdfPage>; destroy: () => Promise<void> }

function safeFilename(title: string, extension: string) {
  return (title.replace(/[\\/:*?"<>|]/g, '-').replace(/\s+/g, ' ').trim().slice(0, 90) || 'book') + '.' + extension
}

export default function BookAccessPanel({ title, previewUrl, downloadUrl, downloadAvailable }: {
  title: string; previewUrl?: string; downloadUrl?: string; downloadAvailable?: boolean
}) {
  const [open, setOpen] = useState(false)
  const [pdf, setPdf] = useState<PdfDocument | null>(null)
  const [page, setPage] = useState(1)
  const [pageInput, setPageInput] = useState('1')
  const [pageCount, setPageCount] = useState(0)
  const [zoom, setZoom] = useState(1)
  const [pdfLoading, setPdfLoading] = useState(false)
  const [pdfProgress, setPdfProgress] = useState<number | null>(null)
  const [pdfError, setPdfError] = useState('')
  const [rendering, setRendering] = useState(false)
  const [downloadProgress, setDownloadProgress] = useState<number | null>(null)
  const [downloading, setDownloading] = useState(false)
  const [downloadError, setDownloadError] = useState('')
  const [downloadDone, setDownloadDone] = useState(false)
  const [touchHintsVisible, setTouchHintsVisible] = useState(false)
  const touchStartRef = useRef<{ x: number; y: number; scrollLeft: number; scrollTop: number } | null>(null)
  const pinchStartRef = useRef<{ distance: number; zoom: number } | null>(null)
  const wasPinchingRef = useRef(false)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const viewerRef = useRef<HTMLDivElement>(null)
  const previewProxy = previewUrl ? getBookFileProxyUrl(previewUrl) : ''
  const downloadProxy = downloadUrl && downloadAvailable ? getBookFileProxyUrl(downloadUrl, true) : ''
  const canPreview = !!previewProxy && /\.pdf$/i.test(previewUrl || '')
  const canDownload = !!downloadProxy

  useEffect(() => {
    if (!open || !canPreview) return
    let cancelled = false
    let timedOut = false
    let settled = false
    // Archive/Gutenberg range responses can stall on some mobile networks and
    // leave PDF.js waiting forever. Stream one normal response progressively instead.
    const task = pdfjsLib.getDocument({
      url: previewProxy,
      withCredentials: false,
      disableRange: true,
      disableStream: false,
      rangeChunkSize: 64 * 1024,
      useSystemFonts: true,
    })
    setPdfLoading(true); setPdfProgress(0); setPdfError(''); setPdf(null); setPage(1); setPageInput('1')
    task.onProgress = ({ loaded, total }: { loaded: number; total: number }) => {
      if (!cancelled && total > 0) setPdfProgress(Math.min(99, Math.round((loaded / total) * 100)))
    }
    const timeoutId = window.setTimeout(() => {
      if (cancelled || settled) return
      timedOut = true
      setPdfLoading(false)
      setPdfError('استغرق تحميل الكتاب وقتاً طويلاً. تحقق من اتصال الإنترنت ثم أعد فتح المعاينة.')
      void task.destroy().catch(() => {})
    }, 60000)
    task.promise.then((document: PdfDocument) => {
      settled = true
      window.clearTimeout(timeoutId)
      if (cancelled) { void document.destroy(); return }
      setPdf(document); setPageCount(document.numPages); setPdfProgress(100)
    }).catch((error: Error) => {
      settled = true
      window.clearTimeout(timeoutId)
      if (!cancelled && !timedOut) setPdfError(error.message || 'تعذرت قراءة ملف PDF من المصدر.')
    }).finally(() => {
      if (!cancelled && !timedOut) setPdfLoading(false)
    })
    return () => { cancelled = true; window.clearTimeout(timeoutId); void task.destroy().catch(() => {}) }
  }, [open, canPreview, previewProxy])

  useEffect(() => {
    if (!pdf || !canvasRef.current) return
    let cancelled = false
    let renderTask: { promise: Promise<void>; cancel: () => void } | null = null
    setRendering(true)
    pdf.getPage(page).then(pdfPage => {
      if (cancelled || !canvasRef.current) return
      const canvas = canvasRef.current
      const baseViewport = pdfPage.getViewport({ scale: 1 })
      const availableWidth = canvas.parentElement?.clientWidth || window.innerWidth
      const fitScale = Math.min(1, Math.max(.1, (availableWidth - 24) / baseViewport.width))
      const viewport = pdfPage.getViewport({ scale: fitScale * zoom })
      const context = canvas.getContext('2d')
      if (!context) throw new Error('Canvas غير متاح في هذا المتصفح')
      canvas.width = Math.ceil(viewport.width); canvas.height = Math.ceil(viewport.height)
      renderTask = pdfPage.render({ canvasContext: context, viewport })
      return renderTask.promise
    }).catch((error: Error) => {
      if (!cancelled && error.name !== 'RenderingCancelledException') setPdfError(error.message || 'تعذر عرض الصفحة.')
    }).finally(() => { if (!cancelled) setRendering(false) })
    return () => { cancelled = true; renderTask?.cancel() }
  }, [pdf, page, zoom])

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') setOpen(false) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  // Show the directional controls only on the reader's first visit on this device.
  useEffect(() => {
    if (!open) return
    const hintKey = 'dz-pdf-reader-touch-hint-seen'
    try {
      if (window.localStorage.getItem(hintKey) === '1') { setTouchHintsVisible(false); return }
      setTouchHintsVisible(true)
      window.localStorage.setItem(hintKey, '1')
    } catch {
      setTouchHintsVisible(true)
    }
    const timeout = window.setTimeout(() => setTouchHintsVisible(false), 3200)
    return () => { window.clearTimeout(timeout); setTouchHintsVisible(false) }
  }, [open])

  const goToPage = useCallback((value: number) => {
    const next = Math.max(1, Math.min(pageCount || 1, Math.trunc(value) || 1))
    setPage(next); setPageInput(String(next))
  }, [pageCount])

  const downloadBook = useCallback(async () => {
    if (!canDownload || downloading) return
    setDownloading(true); setDownloadProgress(0); setDownloadError(''); setDownloadDone(false)
    try {
      const response = await fetch(downloadProxy)
      if (!response.ok) throw new Error('تعذر جلب الملف من المصدر (' + response.status + ')')
      const total = Number(response.headers.get('content-length')) || 0
      const chunks: Uint8Array[] = []
      if (response.body) {
        const reader = response.body.getReader()
        let loaded = 0
        while (true) {
          const { done, value } = await reader.read()
          if (done) break
          if (value) { chunks.push(value); loaded += value.byteLength; setDownloadProgress(total ? Math.min(99, Math.round(loaded / total * 100)) : null) }
        }
      } else {
        chunks.push(new Uint8Array(await response.arrayBuffer()))
      }
      const blob = new Blob(chunks as BlobPart[], { type: response.headers.get('content-type') || 'application/octet-stream' })
      const objectUrl = URL.createObjectURL(blob)
      const anchor = document.createElement('a')
      const extension = (downloadUrl || '').split(/[?#]/)[0].split('.').pop()?.toLowerCase() || 'pdf'
      anchor.href = objectUrl; anchor.download = safeFilename(title, extension)
      document.body.appendChild(anchor); anchor.click(); anchor.remove()
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 60000)
      setDownloadProgress(100); setDownloadDone(true)
    } catch (error) {
      setDownloadError(error instanceof Error ? error.message : 'تعذر تنزيل الملف. جرّب فتح صفحة المصدر.')
    } finally { setDownloading(false) }
  }, [canDownload, downloading, downloadProxy, downloadUrl, title])

  if (!canPreview && !canDownload) return null
  return (
    <div className="dz-book-access">
      {canPreview && <button type="button" className="dz-book-access__button dz-book-access__button--preview" onClick={() => setOpen(true)}><Eye size={16} /> معاينة PDF</button>}
      {canDownload && <button type="button" className="dz-book-access__button dz-book-access__button--download" onClick={downloadBook} disabled={downloading}>
        {downloading ? <Loader2 size={16} className="dz-book-access__spin" /> : downloadDone ? <CheckCircle2 size={16} /> : <Download size={16} />}
        {downloading ? 'جارٍ تحميل الملف' : downloadDone ? 'تم تجهيز الملف' : 'تحميل ' + ((downloadUrl || '').split(/[?#]/)[0].toLowerCase().endsWith('.pdf') ? 'PDF' : 'الكتاب')}
      </button>}
      {downloading && <div className="dz-book-access__progress" role="status" aria-live="polite"><div className="dz-book-access__progress-track"><span style={{ width: downloadProgress === null ? '35%' : downloadProgress + '%' }} className={downloadProgress === null ? 'is-indeterminate' : ''} /></div><small>{downloadProgress === null ? 'جارٍ نقل الملف…' : downloadProgress + '%'}</small></div>}
      {downloadError && <small className="dz-book-access__error">{downloadError}</small>}
      {downloadDone && !downloading && <small className="dz-book-access__success">الملف جاهز على جهازك</small>}
      {open && createPortal(
        <div className="dz-pdf-viewer__backdrop" role="dialog" aria-modal="true" aria-label={'معاينة ' + title} onMouseDown={event => { if (event.target === event.currentTarget) setOpen(false) }}>
          <section
            className="dz-pdf-viewer"
            ref={viewerRef}
            dir="rtl"
            onClick={event => event.stopPropagation()}
            onTouchStart={event => event.stopPropagation()}
            onTouchEnd={event => event.stopPropagation()}
          >
            <header className="dz-pdf-viewer__header"><div className="dz-pdf-viewer__heading"><FileText size={19} /><div><strong>{title}</strong><small>قارئ PDF داخل DZ Agent</small></div></div><button type="button" className="dz-pdf-viewer__close" onClick={() => setOpen(false)} aria-label="إغلاق"><X size={20} /></button></header>
            <nav className="dz-pdf-viewer__toolbar" aria-label="أدوات قارئ PDF">
              <div className="dz-pdf-viewer__page-tools">
                <button type="button" onClick={() => goToPage(page - 1)} disabled={!pdf || page <= 1} aria-label="الصفحة السابقة"><ChevronRight size={18} /></button>
                <input aria-label="رقم الصفحة" inputMode="numeric" value={pageInput} onChange={event => setPageInput(event.target.value)} onBlur={() => goToPage(Number(pageInput))} onKeyDown={event => { if (event.key === 'Enter') goToPage(Number(pageInput)) }} />
                <span>/ {pageCount || '—'}</span>
                <button type="button" onClick={() => goToPage(page + 1)} disabled={!pdf || page >= pageCount} aria-label="الصفحة التالية"><ChevronLeft size={18} /></button>
              </div>
              <div className="dz-pdf-viewer__zoom-tools"><button type="button" onClick={() => setZoom(value => Math.max(.6, Math.round((value - .15) * 100) / 100))} disabled={!pdf} aria-label="تصغير"><ZoomOut size={18} /></button><span>{Math.round(zoom * 100)}%</span><button type="button" onClick={() => setZoom(value => Math.min(2.5, Math.round((value + .15) * 100) / 100))} disabled={!pdf} aria-label="تكبير"><ZoomIn size={18} /></button><button type="button" onClick={() => viewerRef.current?.requestFullscreen?.()} aria-label="ملء الشاشة"><Maximize2 size={17} /></button></div>
            </nav>
            <main
              className="dz-pdf-viewer__body"
              onTouchStart={event => {
                if (event.touches.length >= 2) {
                  const first = event.touches[0]
                  const second = event.touches[1]
                  const distance = Math.hypot(second.clientX - first.clientX, second.clientY - first.clientY)
                  if (distance > 0) pinchStartRef.current = { distance, zoom }
                  wasPinchingRef.current = true
                  touchStartRef.current = null
                  return
                }
                const touch = event.changedTouches[0]
                if (touch && !wasPinchingRef.current) touchStartRef.current = { x: touch.clientX, y: touch.clientY, scrollLeft: event.currentTarget.scrollLeft, scrollTop: event.currentTarget.scrollTop }
              }}
              onTouchMove={event => {
                if (event.touches.length >= 2 && pinchStartRef.current) {
                  // Handle pinch on the PDF canvas itself; never scale the surrounding reader UI.
                  event.preventDefault()
                  const first = event.touches[0]
                  const second = event.touches[1]
                  const distance = Math.hypot(second.clientX - first.clientX, second.clientY - first.clientY)
                  const start = pinchStartRef.current
                  if (!start.distance || !distance) return
                  const nextZoom = Math.max(.6, Math.min(3, start.zoom * distance / start.distance))
                  setZoom(Math.round(nextZoom * 100) / 100)
                  return
                }
                // At enlarged zoom, one finger pans around the PDF instead of changing pages.
                if (event.touches.length === 1 && zoom > 1.02 && touchStartRef.current) {
                  event.preventDefault()
                  const touch = event.touches[0]
                  const start = touchStartRef.current
                  event.currentTarget.scrollLeft = start.scrollLeft + start.x - touch.clientX
                  event.currentTarget.scrollTop = start.scrollTop + start.y - touch.clientY
                }
              }}
              onTouchEnd={event => {
                if (wasPinchingRef.current) {
                  touchStartRef.current = null
                  if (event.touches.length === 0) {
                    wasPinchingRef.current = false
                    pinchStartRef.current = null
                  }
                  return
                }
                const start = touchStartRef.current
                const touch = event.changedTouches[0]
                touchStartRef.current = null
                if (!start || !touch || !pdf || pdfLoading || rendering || event.touches.length > 0 || zoom > 1.02) return
                const dx = touch.clientX - start.x
                const dy = touch.clientY - start.y
                if (Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(dy) * 1.25) return
                // In the Arabic reader, swipe left advances and swipe right goes back.
                if (dx < 0) goToPage(page + 1)
                else goToPage(page - 1)
              }}
            >
              <div className={'dz-pdf-viewer__touch-hints' + (touchHintsVisible ? ' is-visible' : '')} aria-hidden={!touchHintsVisible}>
                <button type="button" className="dz-pdf-viewer__touch-hint dz-pdf-viewer__touch-hint--right" onClick={event => { event.stopPropagation(); goToPage(page - 1) }} disabled={!pdf || page <= 1} aria-label="الصفحة السابقة، جهة اليمين">
                  <ChevronRight size={28} /><span>اسحب لليمين • السابق</span>
                </button>
                <button type="button" className="dz-pdf-viewer__touch-hint dz-pdf-viewer__touch-hint--left" onClick={event => { event.stopPropagation(); goToPage(page + 1) }} disabled={!pdf || page >= pageCount} aria-label="الصفحة التالية، جهة اليسار">
                  <ChevronLeft size={28} /><span>اسحب لليسار • التالي</span>
                </button>
              </div>
              {(pdfLoading || rendering) && <div className="dz-pdf-viewer__loading"><Loader2 className="dz-book-access__spin" size={24} /> {pdfLoading ? 'جارٍ تحميل الكتاب' + (pdfProgress !== null ? ' ' + pdfProgress + '%' : '…') : 'جارٍ عرض الصفحة…'}</div>}
              {pdfError && <div className="dz-pdf-viewer__error"><AlertCircle size={20} />{pdfError}<small>قد يمنع المصدر المعاينة المباشرة؛ افتح صفحة المصدر إذا كانت متاحة.</small></div>}
              <canvas ref={canvasRef} className="dz-pdf-viewer__canvas" />
            </main>
            <footer className="dz-pdf-viewer__footer"><span>{pdf ? 'صفحة ' + page + ' من ' + pageCount : 'معاينة مرخّصة من المصدر'}</span><button type="button" onClick={() => setOpen(false)}>إغلاق القارئ</button></footer>
          </section>
        </div>, document.body
      )}
    </div>
  )
}
