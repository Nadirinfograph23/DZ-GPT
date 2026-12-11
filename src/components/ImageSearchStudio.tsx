import { useEffect, useMemo, useRef, useState } from 'react'
import JSZip from 'jszip'
import { buildImageSearchPlan, searchClientImages, downloadImageDirect } from '../../lib/image-search/client.js'
import '../styles/image-search-studio.css'

type SearchPayload = Awaited<ReturnType<typeof searchClientImages>>
type SearchResult = SearchPayload['results'][number]

export function ImageSearchStudio({ query }: { query: string }) {
  const [payload, setPayload] = useState<SearchPayload | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [activeIndex, setActiveIndex] = useState<number | null>(null)
  const touchStartRef = useRef<{ x: number; y: number } | null>(null)
  const [zoom, setZoom] = useState(1)
  const [downloadState, setDownloadState] = useState('')
  const [albumLoading, setAlbumLoading] = useState(false)
  const [albumMessage, setAlbumMessage] = useState('')
  const plan = useMemo(() => buildImageSearchPlan(query), [query])

  useEffect(() => {
    const controller = new AbortController()
    let alive = true
    setLoading(true)
    setError('')
    setPayload(null)
    searchClientImages(plan, { signal: controller.signal, limit: 18 })
      .then((data) => { if (alive) setPayload(data) })
      .catch((err) => { if (alive && err?.name !== 'AbortError') setError('تعذّر جلب الصور حالياً. يمكنك استخدام روابط البحث المباشر أدناه.') })
      .finally(() => { if (alive) setLoading(false) })
    return () => { alive = false; controller.abort() }
  }, [plan])

  const results = payload?.results || []
  const active = activeIndex === null ? null : results[activeIndex] || null

  useEffect(() => {
    if (activeIndex === null) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setActiveIndex(null)
      if (event.key === 'ArrowRight') setActiveIndex((i) => i === null ? null : (i + 1) % Math.max(1, results.length))
      if (event.key === 'ArrowLeft') setActiveIndex((i) => i === null ? null : (i - 1 + results.length) % Math.max(1, results.length))
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [activeIndex, results.length])

  const handleDownload = async (item: SearchResult) => {
    setDownloadState(item.id)
    const downloaded = await downloadImageDirect(item.full_image_url, 'dz-agent-' + item.id.replace(/[^a-z0-9_-]/gi, '-') + '.jpg')
    setDownloadState((downloaded ? 'done:' : 'fallback:') + item.id)
    window.setTimeout(() => setDownloadState(''), 5000)
  }

  const handleDownloadAlbum = async () => {
    if (!results.length || albumLoading) return
    setAlbumLoading(true)
    setAlbumMessage('')
    try {
      const zip = new JSZip()
      const outcomes = await Promise.allSettled(results.map(async (item, index) => {
        const response = await fetch(item.full_image_url, { mode: 'cors', credentials: 'omit' })
        if (!response.ok) throw new Error('Image unavailable')
        const blob = await response.blob()
        if (!blob.type.startsWith('image/')) throw new Error('Not an image')
        const extension = blob.type.split('/')[1]?.split('+')[0] || 'jpg'
        const safeTitle = (item.title || 'image').normalize('NFKD')
          .replace(/[^a-z0-9_-]+/gi, '-').replace(/^-+|-+$/g, '').slice(0, 48) || 'image'
        zip.file(String(index + 1).padStart(2, '0') + '-' + safeTitle + '.' + extension, blob)
      }))
      const added = outcomes.filter((item) => item.status === 'fulfilled').length
      if (!added) throw new Error('تعذر تنزيل الصور من المصادر الحالية')
      const archive = await zip.generateAsync({ type: 'blob', compression: 'STORE' })
      const objectUrl = URL.createObjectURL(archive)
      const anchor = document.createElement('a')
      anchor.href = objectUrl
      anchor.download = 'dz-agent-image-album.zip'
      anchor.rel = 'noopener'
      document.body.appendChild(anchor)
      anchor.click()
      anchor.remove()
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 30000)
      const skipped = results.length - added
      setAlbumMessage(skipped ? `تم تجهيز الألبوم: ${added} صورة، وتعذر إدراج ${skipped} بسبب قيود المصدر.` : `تم تجهيز الألبوم كاملاً: ${added} صورة.`)
    } catch (err) {
      setAlbumMessage(err instanceof Error ? err.message : 'تعذر تجهيز الألبوم حالياً.')
    } finally {
      setAlbumLoading(false)
    }
  }

  return (
    <section className="dza-is-studio" dir="rtl" aria-label="معرض البحث عن الصور">
      <header className="dza-is-header">
        <div>
          <div className="dza-is-eyebrow">DZ AGENT · VISUAL STUDIO</div>
          <h3>استوديو البحث البصري</h3>
          <p>Pinterest والمصادر المفتوحة — نتائج مع المصدر والترخيص</p>
        </div>
        <span className="dza-is-live"><i /> بحث حي</span>
      </header>

      <div className="dza-is-query">
        <span>الطلب الأصلي</span>
        <strong>{payload?.original_query || query}</strong>
        <span>صياغة البحث</span>
        <b dir="ltr">{payload?.searched_query || plan.translated_query_en}</b>
        <span>النمط المستنتج</span>
        <b>{plan.detected_style}</b>
        <span>الألوان والدقة</span>
        <b>{plan.detected_colors.length ? plan.detected_colors.join('، ') : 'غير محددة'} · {plan.detected_resolution === 'high-resolution' ? 'دقة عالية' : 'الدقة غير محددة'}</b>
      </div>

      <div className="dza-is-source-row">
        {(payload?.external_searches || []).map((source) => (
          <a key={source.source} href={source.url} target="_blank" rel="noopener noreferrer" className="dza-is-source-link">
            {source.source}
            <small>{source.description}</small>
          </a>
        ))}
      </div>

      {loading && <div className="dza-is-loading"><span className="dza-is-spinner" /> جاري البحث في Pinterest والمصادر المفتوحة...</div>}
      {error && <p className="dza-is-error">{error}</p>}
      {!loading && results.length === 0 && (
        <div className="dza-is-empty">لم تُرجع المصادر صوراً لهذا الاستعلام. استخدم أحد روابط المصادر أعلاه لفتح نتائج البحث مباشرة.</div>
      )}

      {results.length > 0 && (
        <>
          <div className="dza-is-results-toolbar">
            <div className="dza-is-count">{results.length} نتيجة قابلة للعرض · {payload?.fetched_at ? new Date(payload.fetched_at).toLocaleTimeString() : ''}</div>
            <button type="button" className="dza-is-download-album" onClick={handleDownloadAlbum} disabled={albumLoading}>
              {albumLoading ? 'جارٍ تجهيز الألبوم…' : '⬇ تحميل الألبوم ZIP'}
            </button>
          </div>
          {albumMessage && <p className="dza-is-album-message" role="status">{albumMessage}</p>}
          <div className="dza-is-grid">
            {results.map((item, index) => (
              <article className="dza-is-card" key={item.id}>
                <button type="button" className="dza-is-thumb" onClick={() => { setActiveIndex(index); setZoom(1) }} aria-label={'معاينة ' + item.title}>
                  <img src={item.thumbnail_url} alt={item.title} loading="lazy" />
                  <span className="dza-is-zoom-hint">معاينة</span>
                </button>
                <div className="dza-is-card-meta">
                  <div className="dza-is-card-top">
                    <span className={'dza-is-badge ' + (item.source === 'Pinterest' ? 'is-pinterest' : item.source === 'Openverse' ? 'is-openverse' : 'is-commons')}>{item.source}</span>
                    <small>{item.dimensions.width && item.dimensions.height ? item.dimensions.width + ' × ' + item.dimensions.height : 'الأبعاد غير متاحة'}</small>
                  </div>
                  <p title={item.title}>{item.title}</p>
                  <div className="dza-is-card-actions">
                    <button type="button" onClick={() => handleDownload(item)}>{downloadState === item.id ? '...' : '⬇ تحميل'}</button>
                    {downloadState === 'fallback:' + item.id && <a href={item.full_image_url} target="_blank" rel="noopener noreferrer">فتح الصورة ↗</a>}
                    <a href={item.source_page_url} target="_blank" rel="noopener noreferrer">المصدر ↗</a>
                  </div>
                  {item.license && <small className="dza-is-license">{item.license}</small>}
                </div>
              </article>
            ))}
          </div>
        </>
      )}

      {active && (
        <div className="dza-is-lightbox" role="dialog" aria-modal="true" aria-label="معاينة الصورة" onMouseDown={(event) => { if (event.target === event.currentTarget) setActiveIndex(null) }}>
          <div className="dza-is-lightbox-toolbar">
            <button type="button" onClick={() => setActiveIndex(null)} aria-label="إغلاق">✕</button>
            <span>{activeIndex! + 1} / {results.length}</span>
            <button type="button" onClick={() => setZoom((v) => Math.min(3, +(v + 0.25).toFixed(2)))}>＋</button>
            <button type="button" onClick={() => setZoom((v) => Math.max(0.5, +(v - 0.25).toFixed(2)))}>－</button>
            <button type="button" onClick={() => setZoom(1)}>إعادة</button>
          </div>
          <div className="dza-is-lightbox-stage"
            onTouchStart={(event) => {
              if (event.touches.length !== 1) { touchStartRef.current = null; return }
              const touch = event.touches[0]
              touchStartRef.current = { x: touch.clientX, y: touch.clientY }
            }}
            onTouchEnd={(event) => {
              const start = touchStartRef.current
              touchStartRef.current = null
              if (!start || event.changedTouches.length !== 1 || results.length < 2) return
              const touch = event.changedTouches[0]
              const deltaX = touch.clientX - start.x
              const deltaY = touch.clientY - start.y
              if (Math.abs(deltaX) < 48 || Math.abs(deltaX) < Math.abs(deltaY) * 1.25) return
              setActiveIndex((i) => i === null ? null : (deltaX < 0 ? (i + 1) % results.length : (i - 1 + results.length) % results.length))
              setZoom(1)
            }}
            onTouchCancel={() => { touchStartRef.current = null }}>
            <button type="button" className="dza-is-nav dza-is-prev" onClick={() => { setActiveIndex((i) => i === null ? null : (i - 1 + results.length) % results.length); setZoom(1) }} aria-label="السابق">‹</button>
            <img src={active.full_image_url} alt={active.title} style={{ transform: 'scale(' + zoom + ')' }} />
            <button type="button" className="dza-is-nav dza-is-next" onClick={() => { setActiveIndex((i) => i === null ? null : (i + 1) % results.length); setZoom(1) }} aria-label="التالي">›</button>
          </div>
          <footer className="dza-is-lightbox-footer">
            <div><strong>{active.title}</strong><small>{active.source} · {active.dimensions.width || '?'} × {active.dimensions.height || '?'}</small></div>
            <a href={active.source_page_url} target="_blank" rel="noopener noreferrer">فتح المصدر الأصلي ↗</a>
            <button type="button" onClick={() => handleDownload(active)}>⬇ تحميل الصورة</button>
            {downloadState === 'fallback:' + active.id && <a href={active.full_image_url} target="_blank" rel="noopener noreferrer">فتح الصورة مباشرة ↗</a>}
          </footer>
        </div>
      )}
    </section>
  )
}
