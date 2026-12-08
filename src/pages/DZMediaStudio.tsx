import { useState, useCallback, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import '../styles/dz-media-studio.css'

// ── Interfaces ───────────────────────────────────────────────────────────────
interface ModelDef { id: string; label: string; badge?: string; tier: 'fast' | 'premium'; group: string; desc?: string; free?: boolean }
interface PuterCatalogModel { id?: string; name?: string; provider?: string; puterId?: string; modalities?: { input?: string[]; output?: string[] } }
interface PuterUsageInfo { allowanceInfo?: { monthUsageAllowance?: number; remaining?: number } }
declare global { interface Window { puter?: { ai?: { txt2img: (prompt: string, options: Record<string, unknown>) => Promise<HTMLImageElement>; listModels?: () => Promise<PuterCatalogModel[]> }; auth?: { isSignedIn?: () => boolean; signIn?: () => Promise<unknown>; getMonthlyUsage?: () => Promise<PuterUsageInfo> } } } }
let puterSdkPromise: Promise<void> | null = null
function loadPuterSdk(): Promise<void> {
  if (window.puter?.ai?.txt2img) return Promise.resolve()
  if (puterSdkPromise) return puterSdkPromise
  puterSdkPromise = new Promise<void>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>('script[data-dz-puter-sdk]')
    const script = existing || document.createElement('script')
    script.src = 'https://js.puter.com/v2/'; script.async = true; script.dataset.dzPuterSdk = 'true'
    script.onload = () => window.puter?.ai?.txt2img ? resolve() : reject(new Error('تعذّر تهيئة Puter.js'))
    script.onerror = () => reject(new Error('تعذّر تحميل Puter.js'))
    if (!existing) document.head.appendChild(script)
  }).catch(error => { puterSdkPromise = null; throw error })
  return puterSdkPromise
}
interface AspectPreset {
  label: string; sub: string; w: number; h: number; shape: 'tall'|'square'|'wide'|'photo'
}
interface ImageResult {
  type: 'image'; url: string; prompt: string; model: string; provider: string
  translatedPrompt?: string
}
interface SearchImage {
  url: string; fullUrl?: string; title: string
  source: string; sourceUrl: string
  width?: number; height?: number; license?: string; creator?: string
}

// ── Constants ─────────────────────────────────────────────────────────────────
const IMG_PRESETS: AspectPreset[] = [
  { label: 'عمودي',  sub: '9:16', w: 576,  h: 1024, shape: 'tall'   },
  { label: 'مربع',   sub: '1:1',  w: 768,  h: 768,  shape: 'square' },
  { label: 'أفقي',   sub: '16:9', w: 1024, h: 576,  shape: 'wide'   },
  { label: 'كلاسيك', sub: '4:3',  w: 1024, h: 768,  shape: 'photo'  },
]

const IMAGE_MODELS: ModelDef[] = [
  { id: 'gemini-3-pro-image', label: 'Nano Banana Pro', badge: 'تفاصيل دقيقة', tier: 'premium', group: 'Google', desc: 'صور دقيقة وملصقات وتحرير إبداعي' },
  { id: 'gpt-image-2.6-flare', label: 'GPT Image 2.6 Flare', badge: 'احترافي', tier: 'premium', group: 'OpenAI', desc: 'جودة عالية وتكوين مشاهد متقدم' },
  { id: 'grok-imagine-image-2.0', label: 'Grok Imagine 2.0', badge: 'إبداعي', tier: 'premium', group: 'xAI', desc: 'مشاهد فنية وسينمائية' },
  { id: 'replicate:black-forest-labs/flux-2-pro', label: 'FLUX.2 Pro', badge: 'واقعية', tier: 'premium', group: 'Black Forest Labs', desc: 'واقعية وتفاصيل فوتوغرافية' },
  { id: 'replicate:ideogram-ai/ideogram-4-5', label: 'Ideogram 4.5', badge: 'تصميم وكتابة', tier: 'premium', group: 'Ideogram', desc: 'ملصقات وتصاميم تحتوي على كتابة' },
  { id: 'seedream-4-5-251128', label: 'Seedream 4.5', badge: 'متعدد الاستخدامات', tier: 'premium', group: 'BytePlus', desc: 'توليد صور وتصميم بجودة عالية' },
  { id: 'replicate:black-forest-labs/flux-2-klein-9b-base', label: 'FLUX.2 Klein 9B', badge: 'أسرع', tier: 'fast', group: 'Black Forest Labs', desc: 'خيار أسرع للتجارب' },
]
const PRO_FILTERS = [
  'Portrait', 'Landscape', 'Anime', 'Realistic', 'Painting',
  'Fantasy', 'Sci-Fi', 'Architecture', 'Logo', 'Character Design',
  'Vehicle', 'Nature', 'Algeria', 'Historical', 'Islamic Art', 'Minimal',
]

const PRO_EXAMPLES = [
  'مسجد جزائري مستقبلي', 'Algiers Cyberpunk city',
  'محارب نوميدي', 'صحراء الجزائر غروب',
  'قسنطينة ليلاً', 'سيارة مستقبلية',
]

export default function DZMediaStudio() {
  const navigate = useNavigate()

  // ── Mode ──────────────────────────────────────────────────────────────────
  const [mode, setMode] = useState<'generate' | 'search'>('generate')

  // ── Generate states ────────────────────────────────────────────────────────
  const [prompt, setPrompt]             = useState('')
  const [model, setModel]               = useState('gemini-3-pro-image')
  const [quality, setQuality]           = useState('high')
  const [freeModels, setFreeModels]     = useState<ModelDef[]>([])
  const [puterUsage, setPuterUsage]     = useState<{ remaining: number; total: number } | null>(null)
  const [puterAccountStatus, setPuterAccountStatus] = useState('جارٍ التحقق من حصة Puter...')
  const [usageLoading, setUsageLoading] = useState(false)
  const [width, setWidth]               = useState(768)
  const [height, setHeight]             = useState(768)
  const [loading, setLoading]           = useState(false)
  const [enhancing, setEnhancing]       = useState(false)
  const [imgLoading, setImgLoading]     = useState(false)
  const [result, setResult]             = useState<ImageResult | null>(null)
  const [error, setError]               = useState('')
  const [progress, setProgress]         = useState('')
  const [elapsed, setElapsed]           = useState(0)
  const [enhancedHint, setEnhancedHint] = useState('')
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  // ── Search (AI DZ img PRO) states ─────────────────────────────────────────
  const [searchPrompt, setSearchPrompt]   = useState('')
  const [searchResults, setSearchResults] = useState<SearchImage[]>([])
  const [searchLoading, setSearchLoading] = useState(false)
  const [searchPage, setSearchPage]       = useState(0)
  const [hasMore, setHasMore]             = useState(false)
  const [searchFilter, setSearchFilter]   = useState('')
  const [searchStatus, setSearchStatus]   = useState('')
  const [searchError, setSearchError]     = useState('')
  const [searchDone, setSearchDone]       = useState(false)
  const [copiedUrl, setCopiedUrl]         = useState('')
  const sentinelRef  = useRef<HTMLDivElement>(null)
  const searchDoneRef = useRef(false)

  // ── Generate timer ────────────────────────────────────────────────────────
  useEffect(() => {
    if (loading) {
      setElapsed(0)
      timerRef.current = setInterval(() => setElapsed(s => s + 1), 1000)
    } else {
      if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null }
    }
    return () => { if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null } }
  }, [loading])

  const selectedModel = freeModels.find(m => m.id === model) || IMAGE_MODELS.find(m => m.id === model) || IMAGE_MODELS[0]
  const formatPuterCredits = (microcents: number) => '$' + (microcents / 100_000_000).toFixed(4)

  const refreshPuterAccount = useCallback(async () => {
    setUsageLoading(true)
    try {
      await loadPuterSdk()
      const api = window.puter
      const catalogPromise = api?.ai?.listModels ? api.ai.listModels().catch(() => []) : Promise.resolve([])
      const signedIn = api?.auth?.isSignedIn ? api.auth.isSignedIn() : false
      const usagePromise = signedIn && api?.auth?.getMonthlyUsage
        ? api.auth.getMonthlyUsage().catch(() => null)
        : Promise.resolve(null)
      const [catalog, usage] = await Promise.all([catalogPromise, usagePromise])
      const freeImageModels = (catalog as PuterCatalogModel[])
        .filter(item => {
          const modelId = String(item.id || item.puterId || '')
          return modelId.endsWith(':free') && (item.modalities?.output || []).some(value => value.toLowerCase().includes('image'))
        })
        .map(item => ({
          id: String(item.id || item.puterId),
          label: (item.name || String(item.id || '').replace(/:free$/, '')) + ' · مجاني',
          badge: 'حصة مجانية',
          tier: 'fast' as const,
          group: item.provider || 'Puter',
          desc: 'نسخة مجانية بحصة يومية يحددها مزود النموذج',
          free: true,
        }))
      setFreeModels(freeImageModels)
      if (freeImageModels.length && model === 'gemini-3-pro-image') setModel(freeImageModels[0].id)
      if (usage?.allowanceInfo && Number.isFinite(usage.allowanceInfo.remaining) && Number.isFinite(usage.allowanceInfo.monthUsageAllowance)) {
        setPuterUsage({ remaining: usage.allowanceInfo.remaining!, total: usage.allowanceInfo.monthUsageAllowance! })
        setPuterAccountStatus('حصة الحساب الشهرية من Puter')
      } else if (!signedIn) {
        setPuterUsage(null)
        setPuterAccountStatus('سجّل الدخول إلى Puter لعرض حصتك الشهرية')
      } else {
        setPuterUsage(null)
        setPuterAccountStatus('تعذّر قراءة تفاصيل الحصة؛ ستظل حدود Puter مطبّقة')
      }
    } catch {
      setPuterAccountStatus('تعذّر الاتصال بـ Puter حالياً')
    } finally { setUsageLoading(false) }
  }, [model])

  useEffect(() => { refreshPuterAccount() }, [refreshPuterAccount])

  const connectPuterAccount = useCallback(async () => {
    try {
      await loadPuterSdk()
      await window.puter?.auth?.signIn?.()
      await refreshPuterAccount()
    } catch {
      setPuterAccountStatus('لم يكتمل تسجيل الدخول إلى Puter')
    }
  }, [refreshPuterAccount])


  const handleEnhance = useCallback(async () => {
    if (!prompt.trim()) { setError('الرجاء كتابة وصف أولاً'); return }
    setEnhancing(true); setError(''); setEnhancedHint('')
    try {
      const ac = new AbortController()
      const tid = setTimeout(() => ac.abort(), 22_000)
      const res = await fetch('/api/chatimg/enhance-prompt', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt }), signal: ac.signal,
      })
      clearTimeout(tid)
      const data = await res.json() as { ok: boolean; enhanced?: string; fallback?: boolean; error?: string }
      if (data.ok && data.enhanced) {
        setPrompt(data.enhanced)
        setEnhancedHint(data.fallback ? '✅ تم تحسين البرومبت (قاعدة محلية)' : '✨ تم تحسين البرومبت بالذكاء الاصطناعي!')
        setTimeout(() => setEnhancedHint(''), 5000)
      } else {
        setError(data.error || 'فشل التحسين — حاول مرة أخرى')
      }
    } catch (err: unknown) {
      const isAbort = err instanceof Error && err.name === 'AbortError'
      setError(isAbort ? 'انتهت مهلة التحسين' : 'فشل الاتصال بخادم التحسين')
    }
    setEnhancing(false)
  }, [prompt])

  const handleGenerate = useCallback(async () => {
    if (!prompt.trim()) { setError('الرجاء كتابة وصف الصورة أولاً'); return }
    if (!window.confirm(selectedModel.free ? 'هذا النموذج يستخدم حصة مجانية يحددها مزوده، وقد تتوقف أو تتغير دون إشعار. هل تريد المتابعة؟' : 'قد تستهلك العملية من الحصة الشهرية المجانية أو الكريديت المدفوع في حساب Puter. راجع رصيدك قبل المتابعة. هل تريد الاستمرار؟')) return
    setLoading(true); setError(''); setResult(null); setImgLoading(false)
    setProgress('جاري الاتصال بمحرك Puter AI...')
    try {
      await loadPuterSdk()
      setProgress('جارٍ إنشاء الصورة بالنموذج المختار...')
      const generationOptions: Record<string, unknown> = { model, width, height }
      if (model.startsWith('gemini-')) generationOptions.quality = quality === 'xhigh' ? '4K' : quality === 'medium' || quality === 'low' ? '1K' : '2K'
      else if (model.startsWith('gpt-image-')) generationOptions.quality = quality
      else if (model.startsWith('grok-imagine-')) generationOptions.quality = quality === 'high' || quality === 'xhigh' ? 'auto' : quality
      else if (model.startsWith('seedream-')) generationOptions.quality = quality === 'low' || quality === 'medium' ? '2K' : '4K'
      else if (model.includes('flux-2-pro')) generationOptions.output_megapixels = quality === 'xhigh' ? '2' : '1'
      const image = await window.puter!.ai!.txt2img(prompt.trim(), generationOptions)
      if (!image?.src) throw new Error('لم يُرجع النموذج صورة صالحة')
      setImgLoading(true)
      setResult({ type: 'image', url: image.src, prompt, model: selectedModel.label, provider: 'Puter.js · ' + selectedModel.group })
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'خطأ غير معروف'
      const detail = err as { code?: string; errorCode?: string }
      const code = String(detail?.errorCode || detail?.code || '')
      if (code === 'insufficient_funds' || /insufficient.funds|402/i.test(message)) { setError('انتهت الحصة أو الكريديت المتاح في حساب Puter. انتظر تجديد الحصة الشهرية أو اشترِ كريديت من Puter، أو اختر نموذجاً مجانياً إن توفر.'); refreshPuterAccount() }
      else if (code === 'too_many_requests' || /429|too.many.requests/i.test(code + message)) setError('تم بلوغ حد الطلبات المؤقت لهذا النموذج. انتظر قليلاً ثم أعد المحاولة.')
      else if (code === 'subscription_required') setError('هذا النموذج يتطلب خطة مدفوعة. اختر نموذجاً مجانياً متاحاً إن وجد.')
      else if (/moderation_flagged/i.test(code + message)) setError('تم رفض الوصف بواسطة فلتر المحتوى. عدّل الوصف ثم أعد المحاولة.')
      else setError('تعذّر توليد الصورة: ' + message.slice(0, 180))
    } finally { setLoading(false); setProgress('') }
  }, [prompt, model, quality, width, height, selectedModel, refreshPuterAccount])

  // ── Search handlers ───────────────────────────────────────────────────────
  const handleSearch = useCallback(async (pg = 0, filterOverride?: string) => {
    const q   = searchPrompt.trim()
    const flt = filterOverride !== undefined ? filterOverride : searchFilter
    if (!q) { setSearchError('الرجاء كتابة وصف للبحث'); return }

    setSearchLoading(true); setSearchError('')
    if (pg === 0) {
      setSearchResults([]); setSearchDone(false)
      setSearchStatus('🔍 AI DZ img PRO يبحث عن أفضل صور AI...')
    } else {
      setSearchStatus('⏳ جاري تحميل المزيد...')
    }

    try {
      const res = await fetch('/api/dz-media/ai-img-pro/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: q, page: pg, filter: flt }),
      })
      const data = await res.json() as {
        ok: boolean; images?: SearchImage[]; total?: number; page?: number; hasMore?: boolean; error?: string
      }
      if (!data.ok) throw new Error(data.error || 'فشل البحث')

      const imgs = data.images || []
      setSearchResults(prev => pg === 0 ? imgs : [...prev, ...imgs])
      setHasMore(data.hasMore || false)
      setSearchPage(pg)
      setSearchDone(true)
      searchDoneRef.current = true
      setSearchStatus(imgs.length > 0
        ? '✅ تم العثور على أفضل النتائج المطابقة لوصفك.'
        : '⚠️ لم يتم العثور على نتائج — جرّب وصفاً مختلفاً')
    } catch (e) {
      setSearchError(`فشل البحث — ${e instanceof Error ? e.message : 'خطأ غير معروف'}`)
      setSearchStatus('')
    }
    setSearchLoading(false)
  }, [searchPrompt, searchFilter])

  // إعادة البحث عند تغيير الفلتر (بعد أول بحث)
  useEffect(() => {
    if (searchDoneRef.current && searchPrompt.trim()) {
      handleSearch(0, searchFilter)
    }
  }, [searchFilter]) // eslint-disable-line react-hooks/exhaustive-deps

  // Infinite scroll
  useEffect(() => {
    const sentinel = sentinelRef.current
    if (!sentinel) return
    const observer = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && hasMore && !searchLoading) {
        handleSearch(searchPage + 1)
      }
    }, { threshold: 0.1 })
    observer.observe(sentinel)
    return () => observer.disconnect()
  }, [hasMore, searchLoading, searchPage, handleSearch])

  const handleCopy = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url)
      setCopiedUrl(url)
      setTimeout(() => setCopiedUrl(''), 2000)
    } catch { /* ignored */ }
  }

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div className="dms-root" dir="rtl">

      {/* ── Header ── */}
      <header className="dms-header">
        <button className="dms-back-btn" onClick={() => navigate('/')}>← الرئيسية</button>
        <div className="dms-header-title">
          <span className="dms-header-icon">🎨</span>
          <h1>DZ Media Studio</h1>
          <span className="dms-badge">AI</span>
        </div>
        <p className="dms-header-sub">توليد الصور بالذكاء الاصطناعي</p>
      </header>

      {/* ── Mode Tabs ── */}
      <div className="dms-tabs">
        <button className={`dms-tab${mode === 'generate' ? ' dms-tab--active' : ''}`} onClick={() => setMode('generate')}>
          <span className="dms-tab-icon">🎨</span>
          توليد الصور
        </button>
        <button className={`dms-tab${mode === 'search' ? ' dms-tab--active' : ''}`} onClick={() => setMode('search')}>
          <span className="dms-tab-icon">🔍</span>
          AI DZ img PRO
          <span className="dms-pro-new-badge">جديد</span>
        </button>
      </div>

      {/* ══════════════════════════════════════════════════════
          GENERATE MODE
      ══════════════════════════════════════════════════════ */}
      {mode === 'generate' && (
        <div className="dms-body">

          {/* لوحة الإدخال */}
          <div className="dms-panel">
            <p className="dms-tab-desc">
              <span style={{ color: '#c8ff00' }}>🎨</span> اكتب وصفاً وسيولّد الذكاء الاصطناعي صورة احترافية
            </p>

            <div className="dms-prompt-wrap">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
                <label className="dms-label" style={{ margin: 0 }}>✏️ وصف المشهد</label>
                <button
                  onClick={handleEnhance}
                  disabled={enhancing || loading || !prompt.trim()}
                  title="يُحوّل وصفك القصير إلى برومبت احترافي مفصّل"
                  style={{
                    display: 'flex', alignItems: 'center', gap: 5,
                    background: enhancing ? '#1a2a1a' : 'linear-gradient(135deg,#c8ff00,#a3cc00)',
                    color: enhancing ? '#c8ff00' : '#0a1a0a',
                    border: 'none', borderRadius: 8, padding: '4px 10px',
                    fontSize: 12, fontWeight: 700, cursor: enhancing ? 'wait' : 'pointer',
                    opacity: (!prompt.trim() || loading) ? 0.5 : 1, transition: 'all 0.2s',
                  }}
                >
                  {enhancing ? <><span className="dms-spinner" style={{ width: 12, height: 12, borderWidth: 2 }} /> جاري التحسين…</> : <>✨ تحسين</>}
                </button>
              </div>
              <textarea
                className="dms-textarea" rows={3}
                placeholder="مثال: قصبة الجزائر عند الغروب — اكتب بالعربية أو الإنجليزية"
                value={prompt}
                onChange={e => { setPrompt(e.target.value); setEnhancedHint('') }}
                onKeyDown={e => { if (e.key === 'Enter' && e.ctrlKey) handleGenerate() }}
              />
              {enhancedHint && (
                <div style={{ marginTop: 6, padding: '6px 10px', borderRadius: 8, background: '#0f2b0f', border: '1px solid #2d6a2d', color: '#86efac', fontSize: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
                  {enhancedHint}
                </div>
              )}
            </div>

            {/* نموذج التوليد */}
            <div className="dms-section">
              <div style={{ border: '1px solid rgba(233,255,100,.22)', borderRadius: 12, padding: 12, marginBottom: 14, background: 'rgba(233,255,100,.045)' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
                  <strong style={{ color: '#e9ff64', fontSize: 13 }}>حصة Puter الشهرية</strong>
                  <button type="button" onClick={refreshPuterAccount} disabled={usageLoading} style={{ background: 'transparent', border: '1px solid rgba(233,255,100,.35)', color: '#e9ff64', borderRadius: 8, padding: '5px 9px', fontSize: 11 }}>
                    {usageLoading ? 'جارٍ التحديث…' : 'تحديث الرصيد'}
                  </button>
                </div>
                {puterUsage ? (
                  <div style={{ marginTop: 8, color: '#f1f5f9', fontSize: 12 }}>
                    <div>المتبقي من الحصة الشهرية المجانية: <b>{formatPuterCredits(puterUsage.remaining)}</b></div>
                    <div style={{ color: '#9ca3af', marginTop: 3 }}>إجمالي الحصة الشهرية: {formatPuterCredits(puterUsage.total)} · هذه بيانات حصة الحساب بالكامل وليست رصيداً مدفوعاً متبقياً أو رصيد DZ Agent.</div>
                  </div>
                ) : <p style={{ color: '#cbd5e1', fontSize: 12, margin: '8px 0 0' }}>{puterAccountStatus}</p>}
                {!puterUsage && <button type="button" onClick={connectPuterAccount} style={{ marginTop: 8, background: '#e9ff64', color: '#111827', border: 0, borderRadius: 8, padding: '7px 12px', fontWeight: 700, fontSize: 12 }}>تسجيل الدخول إلى Puter</button>}
                <p style={{ color: '#9ca3af', fontSize: 11, margin: '8px 0 0' }}>Puter يمنح الحساب حصة شهرية تختلف حسب الخطة؛ بعد استهلاكها قد يُستخدم الكريديت المشترى تلقائياً (لا يظهر رصيده المدفوع هنا). الكريديت المشترى لا تنتهي صلاحيته، بينما نماذج :free تخضع لحصص يومية يحددها مزود النموذج وقد يزيلها.</p>
              </div>
              {freeModels.length > 0 && <>
                <label className="dms-label">نماذج مجانية متاحة الآن</label>
                <div className="dms-model-grid dms-model-grid--premium">
                  {freeModels.map(m => <button key={m.id} type="button" title={m.desc} aria-pressed={model === m.id}
                    className={`dms-model-card dms-model-card--premium${model === m.id ? ' dms-model-card--active' : ''}`} onClick={() => setModel(m.id)}>
                    <span className="dms-model-label">{m.label}</span><span className="dms-model-badge dms-model-badge--tag">مجاني · حصة محدودة</span><small>{m.desc}</small>
                  </button>)}
                </div>
              </>}
              <label className="dms-label">النماذج الاحترافية</label>
              <div className="dms-model-grid dms-model-grid--premium">
                {IMAGE_MODELS.map(m => <button key={m.id} type="button" title={m.desc} aria-pressed={model === m.id}
                  className={`dms-model-card dms-model-card--premium${model === m.id ? ' dms-model-card--active' : ''}`} onClick={() => setModel(m.id)}>
                  <span className="dms-model-label">{m.label}</span><span className="dms-model-badge dms-model-badge--tag">{m.badge}</span><small>{m.desc}</small>
                </button>)}
              </div>
              <label className="dms-label" htmlFor="dms-quality">جودة الإخراج</label>
              <select id="dms-quality" className="dms-input" value={quality} onChange={e => setQuality(e.target.value)}>
                <option value="low">اقتصادية</option><option value="medium">متوسطة</option><option value="high">عالية</option><option value="xhigh">فائقة (للنماذج الداعمة)</option>
              </select>
              <p className="dms-cost-note">الأولوية للنماذج المجانية المتاحة في كتالوج Puter. إذا لم يظهر نموذج مجاني، يمكنك استخدام النماذج الاحترافية بعد مراجعة الحصة والكريديت. قد لا يحترم كل مزود أبعاداً مخصصة أو جودة الإخراج نفسها.</p>
            </div>

            {/* مقياس الإطار */}
            <div className="dms-section">
              <label className="dms-label">📐 مقياس الإطار</label>
              <div className="dms-aspect-row">
                {IMG_PRESETS.map(p => {
                  const active = width === p.w && height === p.h
                  return (
                    <button key={p.shape}
                      className={`dms-aspect-btn${active ? ' dms-aspect-btn--active' : ''}`}
                      onClick={() => { setWidth(p.w); setHeight(p.h) }} title={`${p.w}×${p.h}`}
                    >
                      <span className={`dms-aspect-frame dms-aspect-frame--${p.shape}`} />
                      <span className="dms-aspect-label">{p.label}</span>
                      <span className="dms-aspect-sub">{p.sub}</span>
                    </button>
                  )
                })}
              </div>
              <div className="dms-custom-dimensions">
                <label>العرض <input aria-label="عرض الصورة بالبكسل" type="number" min="256" max="3840" step="16" value={width} onChange={e => setWidth(Math.min(3840, Math.max(256, Number(e.target.value) || 256)))} /></label>
                <span>×</span>
                <label>الارتفاع <input aria-label="ارتفاع الصورة بالبكسل" type="number" min="256" max="3840" step="16" value={height} onChange={e => setHeight(Math.min(3840, Math.max(256, Number(e.target.value) || 256)))} /></label>
              </div>
              <p className="dms-dim-hint">{width} × {height} px · أبعاد مخصصة</p>
            </div>

            {error && <div className="dms-error">⚠️ {error}</div>}
            {loading && (
              <div className="dms-progress">
                <span>{progress || '⏳ جاري العمل...'}</span>
                <span className="dms-elapsed-badge">{elapsed}ث</span>
              </div>
            )}

            <button className="dms-generate-btn" onClick={handleGenerate} disabled={loading}
              style={{ background: loading ? undefined : 'linear-gradient(135deg, #c8ff00, #a3cc00)' }}>
              {loading ? <><span className="dms-spinner" /> {progress || 'جاري...'} <span className="dms-elapsed-inline">{elapsed}ث</span></> : <>🎨 ولّد الصورة</>}
            </button>
            <p className="dms-hint">يتم التوليد مباشرة عبر Puter.js في متصفحك</p>
          </div>

          {/* لوحة النتيجة */}
          <div className="dms-result-panel dms-result-panel--text2img">
            {!result && !loading && (
              <div className="dms-empty-state">
                <div className="dms-empty-icon" style={{ color: '#c8ff00' }}>🎨</div>
                <p className="dms-empty-title" style={{ color: '#c8ff00' }}>الصورة ستظهر هنا</p>
                <p className="dms-empty-sub">اكتب وصفاً واختر نموذجاً وانقر "ولّد الصورة"</p>
              </div>
            )}
            {loading && (
              <div className="dms-loading-anim">
                <div className="dms-loading-ring" style={{ borderTopColor: '#c8ff00' }} />
                <p className="dms-loading-text">{progress || '⏳ جاري التوليد...'}</p>
                <div className="dms-loading-timer">
                  <span className="dms-timer-count">{elapsed}</span>
                  <span className="dms-timer-unit">ثانية</span>
                  {elapsed >= 10 && <span className="dms-timer-hint"> — يُرجى الانتظار…</span>}
                  {elapsed >= 40 && <span className="dms-timer-hint" style={{ color: '#fbbf24' }}> — يجرّب نموذجاً بديلاً…</span>}
                </div>
                <p className="dms-loading-sub">يختلف وقت التوليد حسب النموذج والضغط على الخدمة</p>
              </div>
            )}
            {result && (
              <div className="dms-result-card">
                <div className="dms-result-img-wrap" style={{ position: 'relative' }}>
                  {imgLoading && (
                    <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.6)', zIndex: 2, borderRadius: '8px' }}>
                      <div className="dms-loading-ring" style={{ borderTopColor: '#c8ff00', width: 40, height: 40, marginBottom: 10 }} />
                      <span style={{ color: '#c8ff00', fontSize: 13 }}>جاري تحميل الصورة…</span>
                    </div>
                  )}
                  <img src={result.url} alt={result.prompt} className="dms-result-img" loading="eager"
                    onLoad={() => setImgLoading(false)}
                    onError={e => { setImgLoading(false); setError('تعذّر تحميل الصورة — حاول مرة أخرى.'); (e.target as HTMLImageElement).style.display = 'none' }}
                    style={{ opacity: imgLoading ? 0 : 1, transition: 'opacity 0.4s' }}
                  />
                </div>
                <div className="dms-result-meta">
                  <span className="dms-result-model" style={{ color: '#c8ff00' }}>✨ {result.model}</span>
                  <span className="dms-result-sep">·</span>
                  <span className="dms-result-provider">{result.provider}</span>
                </div>
                {result.translatedPrompt && (
                  <div className="dms-translated-box">
                    <span className="dms-translated-title">🔤 تُرجم تلقائياً:</span>
                    <span className="dms-translated-text" dir="ltr">"{result.translatedPrompt}"</span>
                  </div>
                )}
                <div className="dms-result-actions">
                  <a href={result.url} download={`dz-media-${Date.now()}.png`} target="_blank" rel="noopener noreferrer" className="dms-action-btn dms-action-btn--dl">⬇ تحميل</a>
                  <button className="dms-action-btn" onClick={handleGenerate} disabled={loading || imgLoading}>🔄 جديد</button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════
          SEARCH MODE — AI DZ img PRO
      ══════════════════════════════════════════════════════ */}
      {mode === 'search' && (
        <div className="dms-pro-root">

          {/* Search bar */}
          <div className="dms-pro-searchbar">
            <div className="dms-pro-logo">
              <span className="dms-pro-logo-icon">🔍</span>
              <span className="dms-pro-logo-text">AI DZ img PRO</span>
              <span className="dms-pro-logo-sub">بحث ذكي عن صور AI في Pinterest</span>
            </div>
            <div className="dms-pro-input-row">
              <textarea
                className="dms-pro-input"
                rows={2}
                placeholder="اكتب وصف الصورة... مثال: مدينة الجزائر Cyberpunk، محارب نوميدي، مسجد مستقبلي"
                value={searchPrompt}
                onChange={e => setSearchPrompt(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSearch(0) } }}
              />
              <button className="dms-pro-search-btn" onClick={() => handleSearch(0)} disabled={searchLoading}>
                {searchLoading && searchPage === 0 ? <span className="dms-spinner" /> : '🔍 بحث'}
              </button>
            </div>
          </div>

          {/* Filters */}
          <div className="dms-pro-filters">
            <button className={`dms-pro-filter${searchFilter === '' ? ' dms-pro-filter--active' : ''}`} onClick={() => setSearchFilter('')}>
              🌐 الكل
            </button>
            {PRO_FILTERS.map(f => (
              <button key={f} className={`dms-pro-filter${searchFilter === f ? ' dms-pro-filter--active' : ''}`} onClick={() => setSearchFilter(f)}>
                {f}
              </button>
            ))}
          </div>

          {/* Status bar */}
          {(searchStatus || searchLoading) && !searchError && (
            <div className={`dms-pro-status${searchLoading ? ' dms-pro-status--busy' : ''}`}>
              {searchLoading && <span className="dms-spinner dms-spinner--xs" />}
              <span>{searchStatus}</span>
            </div>
          )}
          {searchError && <div className="dms-pro-error-bar">⚠️ {searchError}</div>}

          {/* Empty / Welcome state */}
          {!searchResults.length && !searchLoading && !searchDone && (
            <div className="dms-pro-welcome">
              <div className="dms-pro-welcome-icon">🎨</div>
              <p className="dms-pro-welcome-title">ابحث عن أفضل صور الذكاء الاصطناعي</p>
              <p className="dms-pro-welcome-sub">يبحث AI DZ img PRO داخل Pinterest ويجمع أجود الصور لك تلقائياً</p>
              <div className="dms-pro-examples">
                {PRO_EXAMPLES.map(ex => (
                  <button key={ex} className="dms-pro-example" onClick={() => { setSearchPrompt(ex); handleSearch(0) }}>
                    {ex}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* No results */}
          {searchDone && !searchLoading && searchResults.length === 0 && !searchError && (
            <div className="dms-pro-welcome">
              <div className="dms-pro-welcome-icon">😕</div>
              <p className="dms-pro-welcome-title">لم يتم العثور على نتائج</p>
              <p className="dms-pro-welcome-sub">جرّب وصفاً مختلفاً أو أزل الفلتر المحدد</p>
            </div>
          )}

          {/* Results grid */}
          {searchResults.length > 0 && (
            <>
              <div className="dms-pro-count">
                🖼️ {searchResults.length} صورة{hasMore ? '+' : ''} — {searchPrompt}
              </div>
              <div className="dms-pro-grid">
                {searchResults.map((img, i) => (
                  <div key={`${img.url}-${i}`} className="dms-pro-card">
                    <div className="dms-pro-card-img-wrap">
                      <img
                        src={img.url}
                        alt={img.title}
                        className="dms-pro-card-img"
                        loading="lazy"
                        onError={e => {
                          const el = e.target as HTMLImageElement
                          el.src = `data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'><rect width='200' height='200' fill='%23111827'/><text x='100' y='105' text-anchor='middle' fill='%23374151' font-size='13' font-family='sans-serif'>No image</text></svg>`
                        }}
                      />
                      <div className="dms-pro-card-overlay">
                        <div className="dms-pro-card-actions">
                          <a href={img.sourceUrl} target="_blank" rel="noopener noreferrer" className="dms-pro-card-btn" title="فتح في Pinterest">📌</a>
                          <a href={img.url} target="_blank" rel="noopener noreferrer" className="dms-pro-card-btn" title="فتح الصورة">⬇</a>
                          <button className="dms-pro-card-btn" title="نسخ الرابط" onClick={() => handleCopy(img.url)}>
                            {copiedUrl === img.url ? '✅' : '🔗'}
                          </button>
                          <button className="dms-pro-card-btn" title="مشاركة" onClick={() => {
                            if (navigator.share) navigator.share({ title: img.title, url: img.url }).catch(() => {})
                            else handleCopy(img.url)
                          }}>↗</button>
                        </div>
                      </div>
                    </div>
                    <div className="dms-pro-card-info">
                      <p className="dms-pro-card-title" title={img.title}>{img.title.slice(0, 55)}{img.title.length > 55 ? '…' : ''}</p>
                      <span className="dms-pro-card-src">📌 Pinterest</span>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* Infinite scroll sentinel */}
          <div ref={sentinelRef} className="dms-pro-sentinel">
            {searchLoading && searchPage > 0 && (
              <div className="dms-pro-loadmore">
                <span className="dms-spinner" />
                <span>جاري تحميل المزيد...</span>
              </div>
            )}
            {!hasMore && searchDone && searchResults.length > 0 && (
              <div className="dms-pro-end">✅ تم عرض جميع النتائج ({searchResults.length} صورة)</div>
            )}
          </div>
        </div>
      )}

      <footer className="dms-footer">
        <span className="dms-footer-text">DZ MEDIA STUDIO 2026</span>
        <span className="dms-footer-flag"> 🇩🇿</span>
      </footer>
    </div>
  )
}

 + (microcents / 100_000_000).toFixed(4)

  const refreshPuterAccount = useCallback(async () => {
    setUsageLoading(true)
    try {
      await loadPuterSdk()
      const api = window.puter
      const catalogPromise = api?.ai?.listModels ? api.ai.listModels().catch(() => []) : Promise.resolve([])
      const signedIn = api?.auth?.isSignedIn ? api.auth.isSignedIn() : false
      const usagePromise = signedIn && api?.auth?.getMonthlyUsage
        ? api.auth.getMonthlyUsage().catch(() => null)
        : Promise.resolve(null)
      const [catalog, usage] = await Promise.all([catalogPromise, usagePromise])
      const freeImageModels = (catalog as PuterCatalogModel[])
        .filter(item => {
          const modelId = String(item.id || item.puterId || '')
          return modelId.endsWith(':free') && (item.modalities?.output || []).some(value => value.toLowerCase().includes('image'))
        })
        .map(item => ({
          id: String(item.id || item.puterId),
          label: (item.name || String(item.id || '').replace(/:free$/, '')) + ' · مجاني',
          badge: 'حصة مجانية',
          tier: 'fast' as const,
          group: item.provider || 'Puter',
          desc: 'نسخة مجانية بحصة يومية يحددها مزود النموذج',
          free: true,
        }))
      setFreeModels(freeImageModels)
      if (freeImageModels.length && model === 'gemini-3-pro-image') setModel(freeImageModels[0].id)
      if (usage?.allowanceInfo && Number.isFinite(usage.allowanceInfo.remaining) && Number.isFinite(usage.allowanceInfo.monthUsageAllowance)) {
        setPuterUsage({ remaining: usage.allowanceInfo.remaining!, total: usage.allowanceInfo.monthUsageAllowance! })
        setPuterAccountStatus('رصيد وحصة الحساب من Puter')
      } else if (!signedIn) {
        setPuterUsage(null)
        setPuterAccountStatus('سجّل الدخول إلى Puter لعرض رصيدك الشهري')
      } else {
        setPuterUsage(null)
        setPuterAccountStatus('تعذّر قراءة تفاصيل الرصيد؛ ستظل حدود Puter مطبّقة')
      }
    } catch {
      setPuterAccountStatus('تعذّر الاتصال بـ Puter حالياً')
    } finally { setUsageLoading(false) }
  }, [model])

  useEffect(() => { refreshPuterAccount() }, [refreshPuterAccount])

  const connectPuterAccount = useCallback(async () => {
    try {
      await loadPuterSdk()
      await window.puter?.auth?.signIn?.()
      await refreshPuterAccount()
    } catch {
      setPuterAccountStatus('لم يكتمل تسجيل الدخول إلى Puter')
    }
  }, [refreshPuterAccount])

  // ── Generate handlers ─────────────────────────────────────────────────────
  const handleEnhance = useCallback(async () => {
    if (!prompt.trim()) { setError('الرجاء كتابة وصف أولاً'); return }
    setEnhancing(true); setError(''); setEnhancedHint('')
    try {
      const ac = new AbortController()
      const tid = setTimeout(() => ac.abort(), 22_000)
      const res = await fetch('/api/chatimg/enhance-prompt', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt }), signal: ac.signal,
      })
      clearTimeout(tid)
      const data = await res.json() as { ok: boolean; enhanced?: string; fallback?: boolean; error?: string }
      if (data.ok && data.enhanced) {
        setPrompt(data.enhanced)
        setEnhancedHint(data.fallback ? '✅ تم تحسين البرومبت (قاعدة محلية)' : '✨ تم تحسين البرومبت بالذكاء الاصطناعي!')
        setTimeout(() => setEnhancedHint(''), 5000)
      } else {
        setError(data.error || 'فشل التحسين — حاول مرة أخرى')
      }
    } catch (err: unknown) {
      const isAbort = err instanceof Error && err.name === 'AbortError'
      setError(isAbort ? 'انتهت مهلة التحسين' : 'فشل الاتصال بخادم التحسين')
    }
    setEnhancing(false)
  }, [prompt])

  const handleGenerate = useCallback(async () => {
    if (!prompt.trim()) { setError('الرجاء كتابة وصف الصورة أولاً'); return }
    if (!window.confirm('قد تُحتسب تكلفة أو تُستهلك حصة من حساب Puter الخاص بك حسب النموذج المختار. هل تريد المتابعة؟')) return
    setLoading(true); setError(''); setResult(null); setImgLoading(false)
    setProgress('جاري الاتصال بمحرك Puter AI...')
    try {
      await loadPuterSdk()
      setProgress('جارٍ إنشاء الصورة بالنموذج المختار...')
      const generationOptions: Record<string, unknown> = { model, width, height }
      if (model.startsWith('google/')) generationOptions.quality = quality === 'xhigh' ? '4K' : quality === 'medium' || quality === 'low' ? '1K' : '2K'
      else if (model.startsWith('openai/')) generationOptions.quality = quality
      else if (model.startsWith('x-ai/')) generationOptions.quality = quality === 'high' || quality === 'xhigh' ? 'auto' : quality
      else if (model.startsWith('seedream-')) generationOptions.quality = quality === 'low' || quality === 'medium' ? '2K' : '4K'
      else if (model.includes('flux-2-pro')) generationOptions.output_megapixels = quality === 'xhigh' ? '2' : '1'
      const image = await window.puter!.ai!.txt2img(prompt.trim(), generationOptions)
      if (!image?.src) throw new Error('لم يُرجع النموذج صورة صالحة')
      setImgLoading(true)
      setResult({ type: 'image', url: image.src, prompt, model: selectedModel.label, provider: 'Puter.js · ' + selectedModel.group })
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'خطأ غير معروف'
      const detail = err as { code?: string; errorCode?: string }
      const code = String(detail?.errorCode || detail?.code || '')
      if (code === 'insufficient_funds' || /insufficient.funds|402/i.test(message)) setError('رصيد حساب Puter لا يكفي لهذا النموذج. تحقق من رصيدك أو اختر نموذجاً آخر.')
      else if (/moderation_flagged/i.test(code + message)) setError('تم رفض الوصف بواسطة فلتر المحتوى. عدّل الوصف ثم أعد المحاولة.')
      else setError('تعذّر توليد الصورة: ' + message.slice(0, 180))
    } finally { setLoading(false); setProgress('') }
  }, [prompt, model, quality, width, height, selectedModel])

  // ── Search handlers ───────────────────────────────────────────────────────
  const handleSearch = useCallback(async (pg = 0, filterOverride?: string) => {
    const q   = searchPrompt.trim()
    const flt = filterOverride !== undefined ? filterOverride : searchFilter
    if (!q) { setSearchError('الرجاء كتابة وصف للبحث'); return }

    setSearchLoading(true); setSearchError('')
    if (pg === 0) {
      setSearchResults([]); setSearchDone(false)
      setSearchStatus('🔍 AI DZ img PRO يبحث عن أفضل صور AI...')
    } else {
      setSearchStatus('⏳ جاري تحميل المزيد...')
    }

    try {
      const res = await fetch('/api/dz-media/ai-img-pro/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: q, page: pg, filter: flt }),
      })
      const data = await res.json() as {
        ok: boolean; images?: SearchImage[]; total?: number; page?: number; hasMore?: boolean; error?: string
      }
      if (!data.ok) throw new Error(data.error || 'فشل البحث')

      const imgs = data.images || []
      setSearchResults(prev => pg === 0 ? imgs : [...prev, ...imgs])
      setHasMore(data.hasMore || false)
      setSearchPage(pg)
      setSearchDone(true)
      searchDoneRef.current = true
      setSearchStatus(imgs.length > 0
        ? '✅ تم العثور على أفضل النتائج المطابقة لوصفك.'
        : '⚠️ لم يتم العثور على نتائج — جرّب وصفاً مختلفاً')
    } catch (e) {
      setSearchError(`فشل البحث — ${e instanceof Error ? e.message : 'خطأ غير معروف'}`)
      setSearchStatus('')
    }
    setSearchLoading(false)
  }, [searchPrompt, searchFilter])

  // إعادة البحث عند تغيير الفلتر (بعد أول بحث)
  useEffect(() => {
    if (searchDoneRef.current && searchPrompt.trim()) {
      handleSearch(0, searchFilter)
    }
  }, [searchFilter]) // eslint-disable-line react-hooks/exhaustive-deps

  // Infinite scroll
  useEffect(() => {
    const sentinel = sentinelRef.current
    if (!sentinel) return
    const observer = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && hasMore && !searchLoading) {
        handleSearch(searchPage + 1)
      }
    }, { threshold: 0.1 })
    observer.observe(sentinel)
    return () => observer.disconnect()
  }, [hasMore, searchLoading, searchPage, handleSearch])

  const handleCopy = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url)
      setCopiedUrl(url)
      setTimeout(() => setCopiedUrl(''), 2000)
    } catch { /* ignored */ }
  }

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div className="dms-root" dir="rtl">

      {/* ── Header ── */}
      <header className="dms-header">
        <button className="dms-back-btn" onClick={() => navigate('/')}>← الرئيسية</button>
        <div className="dms-header-title">
          <span className="dms-header-icon">🎨</span>
          <h1>DZ Media Studio</h1>
          <span className="dms-badge">AI</span>
        </div>
        <p className="dms-header-sub">توليد الصور بالذكاء الاصطناعي</p>
      </header>

      {/* ── Mode Tabs ── */}
      <div className="dms-tabs">
        <button className={`dms-tab${mode === 'generate' ? ' dms-tab--active' : ''}`} onClick={() => setMode('generate')}>
          <span className="dms-tab-icon">🎨</span>
          توليد الصور
        </button>
        <button className={`dms-tab${mode === 'search' ? ' dms-tab--active' : ''}`} onClick={() => setMode('search')}>
          <span className="dms-tab-icon">🔍</span>
          AI DZ img PRO
          <span className="dms-pro-new-badge">جديد</span>
        </button>
      </div>

      {/* ══════════════════════════════════════════════════════
          GENERATE MODE
      ══════════════════════════════════════════════════════ */}
      {mode === 'generate' && (
        <div className="dms-body">

          {/* لوحة الإدخال */}
          <div className="dms-panel">
            <p className="dms-tab-desc">
              <span style={{ color: '#c8ff00' }}>🎨</span> اكتب وصفاً وسيولّد الذكاء الاصطناعي صورة احترافية
            </p>

            <div className="dms-prompt-wrap">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
                <label className="dms-label" style={{ margin: 0 }}>✏️ وصف المشهد</label>
                <button
                  onClick={handleEnhance}
                  disabled={enhancing || loading || !prompt.trim()}
                  title="يُحوّل وصفك القصير إلى برومبت احترافي مفصّل"
                  style={{
                    display: 'flex', alignItems: 'center', gap: 5,
                    background: enhancing ? '#1a2a1a' : 'linear-gradient(135deg,#c8ff00,#a3cc00)',
                    color: enhancing ? '#c8ff00' : '#0a1a0a',
                    border: 'none', borderRadius: 8, padding: '4px 10px',
                    fontSize: 12, fontWeight: 700, cursor: enhancing ? 'wait' : 'pointer',
                    opacity: (!prompt.trim() || loading) ? 0.5 : 1, transition: 'all 0.2s',
                  }}
                >
                  {enhancing ? <><span className="dms-spinner" style={{ width: 12, height: 12, borderWidth: 2 }} /> جاري التحسين…</> : <>✨ تحسين</>}
                </button>
              </div>
              <textarea
                className="dms-textarea" rows={3}
                placeholder="مثال: قصبة الجزائر عند الغروب — اكتب بالعربية أو الإنجليزية"
                value={prompt}
                onChange={e => { setPrompt(e.target.value); setEnhancedHint('') }}
                onKeyDown={e => { if (e.key === 'Enter' && e.ctrlKey) handleGenerate() }}
              />
              {enhancedHint && (
                <div style={{ marginTop: 6, padding: '6px 10px', borderRadius: 8, background: '#0f2b0f', border: '1px solid #2d6a2d', color: '#86efac', fontSize: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
                  {enhancedHint}
                </div>
              )}
            </div>

            {/* نموذج التوليد */}
            <div className="dms-section">
              <label className="dms-label">النماذج الاحترافية</label>
              <div className="dms-model-grid dms-model-grid--premium">
                {IMAGE_MODELS.map(m => <button key={m.id} type="button" title={m.desc} aria-pressed={model === m.id}
                  className={`dms-model-card dms-model-card--premium${model === m.id ? ' dms-model-card--active' : ''}`} onClick={() => setModel(m.id)}>
                  <span className="dms-model-label">{m.label}</span><span className="dms-model-badge dms-model-badge--tag">{m.badge}</span><small>{m.desc}</small>
                </button>)}
              </div>
              <label className="dms-label" htmlFor="dms-quality">جودة الإخراج</label>
              <select id="dms-quality" className="dms-input" value={quality} onChange={e => setQuality(e.target.value)}>
                <option value="low">اقتصادية</option><option value="medium">متوسطة</option><option value="high">عالية</option><option value="xhigh">فائقة (للنماذج الداعمة)</option>
              </select>
              <p className="dms-cost-note">التكلفة والحصة تختلف حسب النموذج وحساب Puter. قد يطلب منك تسجيل الدخول؛ لا نضمن أن كل نموذج مجاني أو بلا حدود.</p>
            </div>

            {/* مقياس الإطار */}
            <div className="dms-section">
              <label className="dms-label">📐 مقياس الإطار</label>
              <div className="dms-aspect-row">
                {IMG_PRESETS.map(p => {
                  const active = width === p.w && height === p.h
                  return (
                    <button key={p.shape}
                      className={`dms-aspect-btn${active ? ' dms-aspect-btn--active' : ''}`}
                      onClick={() => { setWidth(p.w); setHeight(p.h) }} title={`${p.w}×${p.h}`}
                    >
                      <span className={`dms-aspect-frame dms-aspect-frame--${p.shape}`} />
                      <span className="dms-aspect-label">{p.label}</span>
                      <span className="dms-aspect-sub">{p.sub}</span>
                    </button>
                  )
                })}
              </div>
              <div className="dms-custom-dimensions">
                <label>العرض <input aria-label="عرض الصورة بالبكسل" type="number" min="256" max="3840" step="16" value={width} onChange={e => setWidth(Math.min(3840, Math.max(256, Number(e.target.value) || 256)))} /></label>
                <span>×</span>
                <label>الارتفاع <input aria-label="ارتفاع الصورة بالبكسل" type="number" min="256" max="3840" step="16" value={height} onChange={e => setHeight(Math.min(3840, Math.max(256, Number(e.target.value) || 256)))} /></label>
              </div>
              <p className="dms-dim-hint">{width} × {height} px · أبعاد مخصصة</p>
            </div>

            {error && <div className="dms-error">⚠️ {error}</div>}
            {loading && (
              <div className="dms-progress">
                <span>{progress || '⏳ جاري العمل...'}</span>
                <span className="dms-elapsed-badge">{elapsed}ث</span>
              </div>
            )}

            <button className="dms-generate-btn" onClick={handleGenerate} disabled={loading}
              style={{ background: loading ? undefined : 'linear-gradient(135deg, #c8ff00, #a3cc00)' }}>
              {loading ? <><span className="dms-spinner" /> {progress || 'جاري...'} <span className="dms-elapsed-inline">{elapsed}ث</span></> : <>🎨 ولّد الصورة</>}
            </button>
            <p className="dms-hint">يتم التوليد مباشرة عبر Puter.js في متصفحك</p>
          </div>

          {/* لوحة النتيجة */}
          <div className="dms-result-panel dms-result-panel--text2img">
            {!result && !loading && (
              <div className="dms-empty-state">
                <div className="dms-empty-icon" style={{ color: '#c8ff00' }}>🎨</div>
                <p className="dms-empty-title" style={{ color: '#c8ff00' }}>الصورة ستظهر هنا</p>
                <p className="dms-empty-sub">اكتب وصفاً واختر نموذجاً وانقر "ولّد الصورة"</p>
              </div>
            )}
            {loading && (
              <div className="dms-loading-anim">
                <div className="dms-loading-ring" style={{ borderTopColor: '#c8ff00' }} />
                <p className="dms-loading-text">{progress || '⏳ جاري التوليد...'}</p>
                <div className="dms-loading-timer">
                  <span className="dms-timer-count">{elapsed}</span>
                  <span className="dms-timer-unit">ثانية</span>
                  {elapsed >= 10 && <span className="dms-timer-hint"> — يُرجى الانتظار…</span>}
                  {elapsed >= 40 && <span className="dms-timer-hint" style={{ color: '#fbbf24' }}> — يجرّب نموذجاً بديلاً…</span>}
                </div>
                <p className="dms-loading-sub">يختلف وقت التوليد حسب النموذج والضغط على الخدمة</p>
              </div>
            )}
            {result && (
              <div className="dms-result-card">
                <div className="dms-result-img-wrap" style={{ position: 'relative' }}>
                  {imgLoading && (
                    <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.6)', zIndex: 2, borderRadius: '8px' }}>
                      <div className="dms-loading-ring" style={{ borderTopColor: '#c8ff00', width: 40, height: 40, marginBottom: 10 }} />
                      <span style={{ color: '#c8ff00', fontSize: 13 }}>جاري تحميل الصورة…</span>
                    </div>
                  )}
                  <img src={result.url} alt={result.prompt} className="dms-result-img" loading="eager"
                    onLoad={() => setImgLoading(false)}
                    onError={e => { setImgLoading(false); setError('تعذّر تحميل الصورة — حاول مرة أخرى.'); (e.target as HTMLImageElement).style.display = 'none' }}
                    style={{ opacity: imgLoading ? 0 : 1, transition: 'opacity 0.4s' }}
                  />
                </div>
                <div className="dms-result-meta">
                  <span className="dms-result-model" style={{ color: '#c8ff00' }}>✨ {result.model}</span>
                  <span className="dms-result-sep">·</span>
                  <span className="dms-result-provider">{result.provider}</span>
                </div>
                {result.translatedPrompt && (
                  <div className="dms-translated-box">
                    <span className="dms-translated-title">🔤 تُرجم تلقائياً:</span>
                    <span className="dms-translated-text" dir="ltr">"{result.translatedPrompt}"</span>
                  </div>
                )}
                <div className="dms-result-actions">
                  <a href={result.url} download={`dz-media-${Date.now()}.png`} target="_blank" rel="noopener noreferrer" className="dms-action-btn dms-action-btn--dl">⬇ تحميل</a>
                  <button className="dms-action-btn" onClick={handleGenerate} disabled={loading || imgLoading}>🔄 جديد</button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════
          SEARCH MODE — AI DZ img PRO
      ══════════════════════════════════════════════════════ */}
      {mode === 'search' && (
        <div className="dms-pro-root">

          {/* Search bar */}
          <div className="dms-pro-searchbar">
            <div className="dms-pro-logo">
              <span className="dms-pro-logo-icon">🔍</span>
              <span className="dms-pro-logo-text">AI DZ img PRO</span>
              <span className="dms-pro-logo-sub">بحث ذكي عن صور AI في Pinterest</span>
            </div>
            <div className="dms-pro-input-row">
              <textarea
                className="dms-pro-input"
                rows={2}
                placeholder="اكتب وصف الصورة... مثال: مدينة الجزائر Cyberpunk، محارب نوميدي، مسجد مستقبلي"
                value={searchPrompt}
                onChange={e => setSearchPrompt(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSearch(0) } }}
              />
              <button className="dms-pro-search-btn" onClick={() => handleSearch(0)} disabled={searchLoading}>
                {searchLoading && searchPage === 0 ? <span className="dms-spinner" /> : '🔍 بحث'}
              </button>
            </div>
          </div>

          {/* Filters */}
          <div className="dms-pro-filters">
            <button className={`dms-pro-filter${searchFilter === '' ? ' dms-pro-filter--active' : ''}`} onClick={() => setSearchFilter('')}>
              🌐 الكل
            </button>
            {PRO_FILTERS.map(f => (
              <button key={f} className={`dms-pro-filter${searchFilter === f ? ' dms-pro-filter--active' : ''}`} onClick={() => setSearchFilter(f)}>
                {f}
              </button>
            ))}
          </div>

          {/* Status bar */}
          {(searchStatus || searchLoading) && !searchError && (
            <div className={`dms-pro-status${searchLoading ? ' dms-pro-status--busy' : ''}`}>
              {searchLoading && <span className="dms-spinner dms-spinner--xs" />}
              <span>{searchStatus}</span>
            </div>
          )}
          {searchError && <div className="dms-pro-error-bar">⚠️ {searchError}</div>}

          {/* Empty / Welcome state */}
          {!searchResults.length && !searchLoading && !searchDone && (
            <div className="dms-pro-welcome">
              <div className="dms-pro-welcome-icon">🎨</div>
              <p className="dms-pro-welcome-title">ابحث عن أفضل صور الذكاء الاصطناعي</p>
              <p className="dms-pro-welcome-sub">يبحث AI DZ img PRO داخل Pinterest ويجمع أجود الصور لك تلقائياً</p>
              <div className="dms-pro-examples">
                {PRO_EXAMPLES.map(ex => (
                  <button key={ex} className="dms-pro-example" onClick={() => { setSearchPrompt(ex); handleSearch(0) }}>
                    {ex}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* No results */}
          {searchDone && !searchLoading && searchResults.length === 0 && !searchError && (
            <div className="dms-pro-welcome">
              <div className="dms-pro-welcome-icon">😕</div>
              <p className="dms-pro-welcome-title">لم يتم العثور على نتائج</p>
              <p className="dms-pro-welcome-sub">جرّب وصفاً مختلفاً أو أزل الفلتر المحدد</p>
            </div>
          )}

          {/* Results grid */}
          {searchResults.length > 0 && (
            <>
              <div className="dms-pro-count">
                🖼️ {searchResults.length} صورة{hasMore ? '+' : ''} — {searchPrompt}
              </div>
              <div className="dms-pro-grid">
                {searchResults.map((img, i) => (
                  <div key={`${img.url}-${i}`} className="dms-pro-card">
                    <div className="dms-pro-card-img-wrap">
                      <img
                        src={img.url}
                        alt={img.title}
                        className="dms-pro-card-img"
                        loading="lazy"
                        onError={e => {
                          const el = e.target as HTMLImageElement
                          el.src = `data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'><rect width='200' height='200' fill='%23111827'/><text x='100' y='105' text-anchor='middle' fill='%23374151' font-size='13' font-family='sans-serif'>No image</text></svg>`
                        }}
                      />
                      <div className="dms-pro-card-overlay">
                        <div className="dms-pro-card-actions">
                          <a href={img.sourceUrl} target="_blank" rel="noopener noreferrer" className="dms-pro-card-btn" title="فتح في Pinterest">📌</a>
                          <a href={img.url} target="_blank" rel="noopener noreferrer" className="dms-pro-card-btn" title="فتح الصورة">⬇</a>
                          <button className="dms-pro-card-btn" title="نسخ الرابط" onClick={() => handleCopy(img.url)}>
                            {copiedUrl === img.url ? '✅' : '🔗'}
                          </button>
                          <button className="dms-pro-card-btn" title="مشاركة" onClick={() => {
                            if (navigator.share) navigator.share({ title: img.title, url: img.url }).catch(() => {})
                            else handleCopy(img.url)
                          }}>↗</button>
                        </div>
                      </div>
                    </div>
                    <div className="dms-pro-card-info">
                      <p className="dms-pro-card-title" title={img.title}>{img.title.slice(0, 55)}{img.title.length > 55 ? '…' : ''}</p>
                      <span className="dms-pro-card-src">📌 Pinterest</span>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* Infinite scroll sentinel */}
          <div ref={sentinelRef} className="dms-pro-sentinel">
            {searchLoading && searchPage > 0 && (
              <div className="dms-pro-loadmore">
                <span className="dms-spinner" />
                <span>جاري تحميل المزيد...</span>
              </div>
            )}
            {!hasMore && searchDone && searchResults.length > 0 && (
              <div className="dms-pro-end">✅ تم عرض جميع النتائج ({searchResults.length} صورة)</div>
            )}
          </div>
        </div>
      )}

      <footer className="dms-footer">
        <span className="dms-footer-text">DZ MEDIA STUDIO 2026</span>
        <span className="dms-footer-flag"> 🇩🇿</span>
      </footer>
    </div>
  )
}

