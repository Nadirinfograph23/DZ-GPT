import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import * as pdfjsLib from 'pdfjs-dist'
import { renderAsync as renderDocxAsync } from 'docx-preview'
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

export default function BookAccessPanel({ title, previewUrl, downloadUrl, downloadAvailable, format }: {
  title: string; previewUrl?: string; downloadUrl?: string; downloadAvailable?: boolean; format?: string
}) {
  const [open, setOpen] = useState(false)
  const [pdf, setPdf] = useState<PdfDocument | null>(null)
  const [docxLoading, setDocxLoading] = useState(false)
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
  const touchStartRef = useRef<{ x: number; y: number } | null>(null)
  const pinchStartDistanceRef = useRef<number | null>(null)
  const pinchStartZoomRef = useRef(1)
  const wasPinchingRef = useRef(false)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const docxContainerRef = useRef<HTMLDivElement>(null)
  const docxStylesRef = useRef<HTMLDivElement>(null)
  const viewerRef = useRef<HTMLDivElement>(null)
  const previewProxy = previewUrl ? getBookFileProxyUrl(previewUrl) : ''
  const downloadProxy = downloadUrl && downloadAvailable ? getBookFileProxyUrl(downloadUrl, true) : ''
  const previewExtension = (previewUrl || downloadUrl || '').split(/[?#]/)[0].split('.').pop()?.toLowerCase() || ''
  const isDocxPreview = previewExtension === 'docx' || /^docx$/i.test(format || '')
  const isPdfPreview = /\.pdf$/i.test(previewUrl || '')
  const canPreview = !!previewProxy && (isPdfPreview || isDocxPreview)
  const canNavigate = isDocxPreview ? pageCount > 0 && !docxLoading : !!pdf
  const canDownload = !!downloadProxy

  useEffect(() => {
    if (!open || !canPreview || !isPdfPreview) return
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
  }, [open, canPreview, isPdfPreview, previewProxy])

  useEffect(() => {
    if (!open || !canPreview || !isDocxPreview || !docxContainerRef.current) return
    let cancelled = false
    const controller = new AbortController()
    const container = docxContainerRef.current
    const styles = docxStylesRef.current
    setDocxLoading(true)
    setPdfError('')
    setPdf(null)
    setPage(1)
    setPageInput('1')
    setPageCount(0)
    if (container) container.innerHTML = ''
    if (styles) styles.innerHTML = ''
    const loadDocx = async () => {
      try {
        const response = await fetch(previewProxy, { signal: controller.signal })
        if (!response.ok) throw new Error('تعذر جلب ملف Word من المصدر (' + response.status + ')')
        const data = await response.arrayBuffer()
        if (cancelled || !container) return
        await renderDocxAsync(data, container, styles || undefined, {
          breakPages: true,
          ignoreLastRenderedPageBreak: false,
          renderHeaders: true,
          renderFooters: true,
          renderFootnotes: true,
          renderEndnotes: true,
          renderAltChunks: false,
        })
        if (cancelled) return
        const pages = container.querySelectorAll('.docx-wrapper > section.docx, section.docx')
        setPageCount(Math.max(1, pages.length))
        setPage(1)
        setPageInput('1')
      } catch (error) {
        if (!cancelled && (error as Error)?.name !== 'AbortError') {
          setPdfError((error as Error)?.message || 'تعذرت قراءة ملف Word. جرّب فتح صفحة المصدر.')
        }
      } finally {
        if (!cancelled) setDocxLoading(false)
      }
    }
    void loadDocx()
    return () => {
      cancelled = true
      controller.abort()
      if (container) container.innerHTML = ''
      if (styles) styles.innerHTML = ''
    }
  }, [open, canPreview, isDocxPreview, previewProxy])

  useEffect(() => {
    if (!pdf || !canvasRef.current) return
    let cancelled = false
    let renderTask: { promise: Promise<void>; cancel: () => void } | null = null
    setRendering(true)
    pdf.getPage(page).then(pdfPage => {
      if (cancelled || !canvasRef.current) return
      const body = viewerRef.current?.querySelector('.dz-pdf-viewer__body') as HTMLDivElement | null
      const baseViewport = pdfPage.getViewport({ scale: 1 })
      const availableWidth = Math.max(240, (body?.clientWidth || window.innerWidth) - 32)
      const fitScale = Math.min(1, availableWidth / baseViewport.width)
      // zoom is applied to the PDF page render scale, never to the reader shell.
      const viewport = pdfPage.getViewport({ scale: fitScale * zoom })
      const canvas = canvasRef.current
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

  // Show horizontal page-turn guidance every time the reader opens, then hide it after 3 seconds.
  useEffect(() => {
    if (!open) { setTouchHintsVisible(false); return }
    setTouchHintsVisible(true)
    const timeout = window.setTimeout(() => setTouchHintsVisible(false), 3000)
    return () => { window.clearTimeout(timeout); setTouchHintsVisible(false) }
  }, [open])

  const goToPage = useCallback((value: number) => {
    const next = Math.max(1, Math.min(pageCount || 1, Math.trunc(value) || 1))
    setPage(next); setPageInput(String(next))
    if (isDocxPreview) {
      const pages = docxContainerRef.current?.querySelectorAll<HTMLElement>('.docx-wrapper > section.docx, section.docx')
      pages?.[next - 1]?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }, [pageCount, isDocxPreview])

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
      {canPreview && <button type="button" className="dz-book-access__button dz-book-access__button--preview" onClick={() => setOpen(true)}><Eye size={16} /> معاينة {isDocxPreview ? 'Word' : 'PDF'}</button>}
      {canDownload && <button type="button" className="dz-book-access__button dz-book-access__button--download" onClick={downloadBook} disabled={downloading}>
        {downloading ? <Loader2 size={16} className="dz-book-access__spin" /> : downloadDone ? <CheckCircle2 size={16} /> : <Download size={16} />}
        {downloading ? 'جارٍ تحميل الملف' : downloadDone ? 'تم تجهيز الملف' : 'تحميل ' + ((downloadUrl || '').split(/[?#]/)[0].toLowerCase().endsWith('.pdf') ? 'PDF' : (downloadUrl || '').split(/[?#]/)[0].toLowerCase().endsWith('.docx') ? 'Word' : 'الكتاب')}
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
            <header className="dz-pdf-viewer__header"><div className="dz-pdf-viewer__heading"><FileText size={19} /><div><strong>{title}</strong><small>قارئ {isDocxPreview ? 'Word' : 'PDF'} داخل DZ Agent</small></div></div><button type="button" className="dz-pdf-viewer__close" onClick={() => setOpen(false)} aria-label="إغلاق"><X size={20} /></button></header>
            <nav className="dz-pdf-viewer__toolbar" aria-label={'أدوات قارئ ' + (isDocxPreview ? 'Word' : 'PDF')}>
              <div className="dz-pdf-viewer__page-tools">
                <button type="button" onClick={() => goToPage(page - 1)} disabled={!canNavigate || page <= 1} aria-label="الصفحة السابقة"><ChevronRight size={18} /></button>
                <input aria-label="رقم الصفحة" inputMode="numeric" value={pageInput} onChange={event => setPageInput(event.target.value)} onBlur={() => goToPage(Number(pageInput))} onKeyDown={event => { if (event.key === 'Enter') goToPage(Number(pageInput)) }} />
                <span>/ {pageCount || '—'}</span>
                <button type="button" onClick={() => goToPage(page + 1)} disabled={!canNavigate || page >= pageCount} aria-label="الصفحة التالية"><ChevronLeft size={18} /></button>
              </div>
              <div className="dz-pdf-viewer__zoom-tools"><button type="button" onClick={() => setZoom(value => Math.max(.6, Math.round((value - .15) * 100) / 100))} disabled={!canNavigate} aria-label="تصغير"><ZoomOut size={18} /></button><span>{Math.round(zoom * 100)}%</span><button type="button" onClick={() => setZoom(value => Math.min(2.5, Math.round((value + .15) * 100) / 100))} disabled={!canNavigate} aria-label="تكبير"><ZoomIn size={18} /></button><button type="button" onClick={() => viewerRef.current?.requestFullscreen?.()} aria-label="ملء الشاشة"><Maximize2 size={17} /></button></div>
            </nav>
            <main
              className="dz-pdf-viewer__body"
              onTouchStart={event => {
                if (event.touches.length >= 2) {
                  const first = event.touches[0]
                  const second = event.touches[1]
                  const dx = second.clientX - first.clientX
                  const dy = second.clientY - first.clientY
                  pinchStartDistanceRef.current = Math.hypot(dx, dy)
                  pinchStartZoomRef.current = zoom
                  wasPinchingRef.current = true
                  touchStartRef.current = null
                  return
                }
                const touch = event.changedTouches[0]
                if (touch) touchStartRef.current = { x: touch.clientX, y: touch.clientY }
              }}
              onTouchMove={event => {
                if (event.touches.length < 2 || !pinchStartDistanceRef.current) return
                // Keep the browser from zooming the whole page; scale the PDF canvas instead.
                if (event.cancelable) event.preventDefault()
                const first = event.touches[0]
                const second = event.touches[1]
                const dx = second.clientX - first.clientX
                const dy = second.clientY - first.clientY
                const distance = Math.hypot(dx, dy)
                const nextZoom = pinchStartZoomRef.current * (distance / pinchStartDistanceRef.current)
                setZoom(Math.max(.6, Math.min(3, Math.round(nextZoom * 100) / 100)))
              }}
              onTouchEnd={event => {
                if (wasPinchingRef.current) {
                  if (event.touches.length === 0) {
                    wasPinchingRef.current = false
                    pinchStartDistanceRef.current = null
                    touchStartRef.current = null
                  }
                  return
                }
                const start = touchStartRef.current
                const touch = event.changedTouches[0]
                touchStartRef.current = null
                if (!start || !touch || (!pdf && !(isDocxPreview && pageCount > 0)) || pdfLoading || docxLoading || rendering) return
                const dx = touch.clientX - start.x
                const dy = touch.clientY - start.y
                if (Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(dy) * 1.25) return
                // In the Arabic reader, swipe left advances and swipe right goes back.
                if (dx < 0) goToPage(page + 1)
                else goToPage(page - 1)
              }}
            >
              <div className={'dz-pdf-viewer__touch-hints' + (touchHintsVisible ? ' is-visible' : '')} aria-hidden={!touchHintsVisible}>
                <button type="button" className="dz-pdf-viewer__touch-hint dz-pdf-viewer__touch-hint--right" onClick={event => { event.stopPropagation(); goToPage(page - 1) }} disabled={!canNavigate || page <= 1} aria-label="الصفحة السابقة، جهة اليمين">
                  <ChevronRight size={28} /><span>السابق</span>
                </button>
                <button type="button" className="dz-pdf-viewer__touch-hint dz-pdf-viewer__touch-hint--left" onClick={event => { event.stopPropagation(); goToPage(page + 1) }} disabled={!canNavigate || page >= pageCount} aria-label="الصفحة التالية، جهة اليسار">
                  <ChevronLeft size={28} /><span>التالي</span>
                </button>
              </div>
              {(pdfLoading || docxLoading || rendering) && <div className="dz-pdf-viewer__loading"><Loader2 className="dz-book-access__spin" size={24} /> {docxLoading ? 'جارٍ تحميل ملف Word…' : pdfLoading ? 'جارٍ تحميل الكتاب' + (pdfProgress !== null ? ' ' + pdfProgress + '%' : '…') : 'جارٍ عرض الصفحة…'}</div>}
              {isDocxPreview ? <div className="dz-docx-viewer__scale" style={{ zoom } as React.CSSProperties}><div ref={docxStylesRef} className="dz-docx-viewer__styles" /><div ref={docxContainerRef} className="dz-docx-viewer__container" /></div> : <canvas ref={canvasRef} className="dz-pdf-viewer__canvas" />}
              {pdfError && <div className="dz-pdf-viewer__error"><AlertCircle size={20} />{pdfError}<small>قد يمنع المصدر المعاينة المباشرة؛ افتح صفحة المصدر إذا كانت متاحة.</small></div>}
              </main>
            <footer className="dz-pdf-viewer__footer"><span>{canNavigate ? 'صفحة ' + page + ' من ' + pageCount : 'معاينة مرخّصة من المصدر'}</span><button type="button" onClick={() => setOpen(false)}>إغلاق القارئ</button></footer>
          </section>
        </div>, document.body
      )}
    </div>
  )
}
