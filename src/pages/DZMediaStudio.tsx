import { useState, useCallback, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import '../styles/dz-media-studio.css'

// ── Interfaces ───────────────────────────────────────────────────────────────
interface ModelDef { id: string; label: string; badge?: string; tier: 'fast' | 'premium'; group: string; desc?: string }
interface PuterUsageInfo { allowanceInfo?: { monthUsageAllowance?: number; remaining?: number } }
interface PuterUserInfo { username?: string; [key: string]: unknown }
interface PuterProfileInfo { username?: string; display_name?: string; picture?: string | null }
declare global { interface Window { puter?: { ai?: { txt2img: (prompt: string, options: Record<string, unknown>) => Promise<HTMLImageElement> }; auth?: { isSignedIn?: () => boolean; signIn?: (options?: { request_auth?: boolean }) => Promise<unknown>; signOut?: () => void; getUser?: () => Promise<PuterUserInfo | null>; getProfile?: () => Promise<PuterProfileInfo | null>; getMonthlyUsage?: () => Promise<PuterUsageInfo> } } } }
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

async function fileToDataUrl(file: File): Promise<string> {
  return await new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => typeof reader.result === 'string' ? resolve(reader.result) : reject(new Error('تعذّر قراءة الصورة'))
    reader.onerror = () => reject(new Error('تعذّر قراءة الصورة المرفوعة'))
    reader.readAsDataURL(file)
  })
}

const MODEL_GENERATION_ESTIMATES: Record<string, number> = {
  'gemini-3-pro-image': 55, 'gpt-image-2.6-flare': 45, 'grok-imagine-image-2.0': 35,
  'replicate:black-forest-labs/flux-2-pro': 35, 'replicate:ideogram-ai/ideogram-4-5': 45,
  'seedream-4-5-251128': 40, 'replicate:black-forest-labs/flux-2-klein-9b-base': 25,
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
  { id: 'gemini-3-pro-image', label: 'NANO BANANA PRO 🍌', badge: 'الافتراضي · تفاصيل دقيقة', tier: 'premium', group: 'Google', desc: 'صور دقيقة وملصقات وتحرير إبداعي' },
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
  const [showPuterQuota, setShowPuterQuota] = useState(true)
  const [lastImageCost, setLastImageCost] = useState<number | null>(null)
  const [lastImageCostConfig, setLastImageCostConfig] = useState<string | null>(null)
  const [referenceImage, setReferenceImage] = useState<File | null>(null)
  const [referenceImagePreview, setReferenceImagePreview] = useState('')
  const [quality, setQuality]           = useState('high')
  const [puterUsage, setPuterUsage]     = useState<{ remaining: number; total: number } | null>(null)
  const [puterSignedIn, setPuterSignedIn] = useState(false)
  const [puterUser, setPuterUser] = useState<{ username: string; displayName: string; picture: string } | null>(null)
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
  const [remainingSeconds, setRemainingSeconds] = useState(0)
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
      setRemainingSeconds(MODEL_GENERATION_ESTIMATES[model] || 40)
      timerRef.current = setInterval(() => setRemainingSeconds(s => Math.max(0, s - 1)), 1000)
    } else if (timerRef.current) {
      clearInterval(timerRef.current)
      timerRef.current = null
    }
    return () => { if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null } }
  }, [loading, model])

  useEffect(() => () => {
    if (referenceImagePreview) URL.revokeObjectURL(referenceImagePreview)
  }, [referenceImagePreview])

  const selectedModel = IMAGE_MODELS.find(m => m.id === model) || IMAGE_MODELS[0]
  const formatPuterCredits = (microcents: number) => '$' + (microcents / 100_000_000).toFixed(4)

  const refreshPuterAccount = useCallback(async () => {
    setUsageLoading(true)
    try {
      await loadPuterSdk()
      const api = window.puter
      const signedIn = api?.auth?.isSignedIn ? api.auth.isSignedIn() : false
      setPuterSignedIn(signedIn)
      if (!signedIn) {
        setPuterUser(null)
        setPuterUsage(null)
        setPuterAccountStatus('سجّل الدخول إلى Puter لعرض حسابك وحصتك الشهرية')
        return
      }
      const [usage, user, profile] = await Promise.all([
        api?.auth?.getMonthlyUsage?.().catch(() => null),
        api?.auth?.getUser?.().catch(() => null),
        api?.auth?.getProfile?.().catch(() => null),
      ])
      const username = String(user?.username || profile?.username || '')
      const displayName = String(profile?.display_name || username || 'حساب Puter')
      setPuterUser({ username, displayName, picture: String(profile?.picture || '') })
      if (usage?.allowanceInfo && Number.isFinite(usage.allowanceInfo.remaining) && Number.isFinite(usage.allowanceInfo.monthUsageAllowance)) {
        setPuterUsage({ remaining: usage.allowanceInfo.remaining!, total: usage.allowanceInfo.monthUsageAllowance! })
        setPuterAccountStatus('الحساب متصل — حصة Puter الشهرية')
      } else {
        setPuterUsage(null)
        setPuterAccountStatus('الحساب متصل؛ تعذّر قراءة تفاصيل الحصة حالياً')
      }
    } catch {
      setPuterAccountStatus('تعذّر الاتصال بـ Puter حالياً')
    } finally { setUsageLoading(false) }
  }, [])

  useEffect(() => { refreshPuterAccount() }, [refreshPuterAccount])

  const connectPuterAccount = useCallback(async (switchAccount = false) => {
    try {
      await loadPuterSdk()
      await window.puter?.auth?.signIn?.(switchAccount ? { request_auth: true } : undefined)
      await refreshPuterAccount()
    } catch {
      setPuterAccountStatus('لم يكتمل تسجيل الدخول إلى Puter')
      await refreshPuterAccount()
    }
  }, [refreshPuterAccount])

  const disconnectPuterAccount = useCallback(async () => {
    if (!window.confirm('هل تريد تسجيل الخروج من حساب Puter فقط؟ سيبقى حساب DZ Agent متصلاً.')) return
    try {
      await loadPuterSdk()
      window.puter?.auth?.signOut?.()
      setPuterSignedIn(false)
      setPuterUser(null)
      setPuterUsage(null)
      setPuterAccountStatus('تم تسجيل الخروج من Puter')
      await refreshPuterAccount()
    } catch {
      setPuterAccountStatus('تعذّر تسجيل الخروج من Puter؛ حاول مرة أخرى')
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
    if (!prompt.trim() && !referenceImage) { setError('اكتب وصف الصورة أو أرفق صورة تريد تعديلها'); return }
    if (!window.confirm('قد تُستهلك حصة Puter الشهرية أو الكريديت المدفوع عند التوليد أو تعديل الصورة. تختلف التكلفة حسب النموذج والجودة والحجم. هل تريد المتابعة؟')) return
    setLoading(true); setError(''); setResult(null); setImgLoading(false)
    setProgress(referenceImage ? 'جاري تجهيز الصورة المرجعية...' : 'جاري الاتصال بمحرك Puter AI...')
    try {
      await loadPuterSdk()
      const finalPrompt = prompt.trim() || 'Edit the provided image while preserving its main subject and improving the overall visual quality.'
      const generationOptions: Record<string, unknown> = { model, ratio: { w: width, h: height } }
      if (model.startsWith('gemini-')) generationOptions.quality = quality === 'xhigh' ? '4K' : quality === 'medium' || quality === 'low' ? '1K' : '2K'
      else if (model.startsWith('gpt-image-')) generationOptions.quality = quality
      else if (model.startsWith('grok-imagine-')) generationOptions.quality = quality === 'high' || quality === 'xhigh' ? 'auto' : quality
      else if (model.startsWith('seedream-')) generationOptions.quality = quality === 'low' || quality === 'medium' ? '2K' : '4K'
      else if (model.includes('flux-2-pro')) generationOptions.output_megapixels = quality === 'xhigh' ? '2' : '1'
      if (referenceImage) generationOptions.input_images = [await fileToDataUrl(referenceImage)]
      const api = window.puter
      const signedIn = api?.auth?.isSignedIn ? api.auth.isSignedIn() : false
      const usageBefore = signedIn && api?.auth?.getMonthlyUsage ? await api.auth.getMonthlyUsage().catch(() => null) : null
      setProgress(referenceImage ? 'جارٍ تعديل الصورة بالنموذج المختار...' : 'جارٍ إنشاء الصورة بالنموذج المختار...')
      const image = await window.puter!.ai!.txt2img(finalPrompt, generationOptions)
      if (!image?.src) throw new Error('لم يُرجع النموذج صورة صالحة')
      setImgLoading(true)
      setResult({ type: 'image', url: image.src, prompt: finalPrompt, model: selectedModel.label, provider: 'Puter.js · ' + selectedModel.group })
      if (usageBefore?.allowanceInfo && api?.auth?.getMonthlyUsage) {
        const usageAfter = await api.auth.getMonthlyUsage().catch(() => null)
        const before = usageBefore.allowanceInfo.remaining
        const after = usageAfter?.allowanceInfo?.remaining
        if (Number.isFinite(before) && Number.isFinite(after)) {
          const spent = Number(before) - Number(after)
          if (spent > 0) { setLastImageCost(spent); setLastImageCostConfig(`${model}|${quality}|${width}x${height}`) }
          if (usageAfter?.allowanceInfo && Number.isFinite(usageAfter.allowanceInfo.monthUsageAllowance)) setPuterUsage({ remaining: Number(after), total: Number(usageAfter.allowanceInfo.monthUsageAllowance) })
        }
      }
      void refreshPuterAccount()
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'خطأ غير معروف'
      const detail = err as { code?: string; errorCode?: string }
      const code = String(detail?.errorCode || detail?.code || '')
      if (code === 'insufficient_funds' || /insufficient.funds|402/i.test(message)) { setError('انتهت الحصة أو الكريديت المتاح في حساب Puter. انتظر تجديد الحصة الشهرية أو راجع رصيدك في Puter.'); refreshPuterAccount() }
      else if (code === 'too_many_requests' || /429|too.many.requests/i.test(code + message)) setError('تم بلوغ حد الطلبات المؤقت لهذا النموذج. انتظر قليلاً ثم أعد المحاولة.')
      else if (code === 'subscription_required') setError('هذا النموذج يتطلب خطة أو رصيداً غير متاح لحسابك حالياً.')
      else if (/moderation_flagged/i.test(code + message)) setError('تم رفض الوصف بواسطة فلتر المحتوى. عدّل الوصف ثم أعد المحاولة.')
      else setError('تعذّر توليد الصورة: ' + message.slice(0, 180))
    } finally { setLoading(false); setProgress('') }
  }, [prompt, referenceImage, model, quality, width, height, selectedModel, refreshPuterAccount])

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

      {/* ── Puter account profile ── */}
      <section className="dms-puter-profile" aria-label="حساب Puter" aria-live="polite">
        <div className="dms-puter-profile-main">
          {puterUser?.picture
            ? <img className="dms-puter-avatar" src={puterUser.picture} alt="صورة حساب Puter" />
            : <span className="dms-puter-avatar dms-puter-avatar--fallback">P</span>}
          <div className="dms-puter-profile-copy">
            <strong>{puterSignedIn ? (puterUser?.displayName || 'حساب Puter متصل') : 'حساب Puter غير متصل'}</strong>
            {puterSignedIn && puterUser?.username && <span dir="ltr">@{puterUser.username}</span>}
            <small>{usageLoading ? 'جارٍ التحقق من الحساب…' : puterAccountStatus}</small>
          </div>
        </div>
        <div className="dms-puter-profile-actions">
          {puterSignedIn ? (
            <>
              <button type="button" onClick={() => connectPuterAccount(true)} disabled={usageLoading}>تبديل الحساب</button>
              <button type="button" className="dms-puter-logout" onClick={disconnectPuterAccount} disabled={usageLoading}>تسجيل الخروج</button>
            </>
          ) : (
            <button type="button" className="dms-puter-login" onClick={() => connectPuterAccount(false)} disabled={usageLoading}>تسجيل الدخول إلى Puter</button>
          )}
        </div>
      </section>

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
              <div className="dms-reference-upload">
                <label className="dms-label" htmlFor="dms-reference-image">🖼️ أضف صورة لتعديلها (اختياري)</label>
                <input id="dms-reference-image" type="file" accept="image/*" disabled={loading}
                  onChange={e => {
                    const file = e.target.files?.[0]
                    if (!file) return
                    if (!file.type.startsWith('image/')) { setError('اختر ملف صورة صالحاً'); e.target.value = ''; return }
                    if (file.size > 10 * 1024 * 1024) { setError('حجم الصورة يجب ألا يتجاوز 10 ميغابايت'); e.target.value = ''; return }
                    setError('')
                    setReferenceImage(file)
                    setReferenceImagePreview(URL.createObjectURL(file))
                  }} />
                {referenceImagePreview && (
                  <div className="dms-reference-preview">
                    <img src={referenceImagePreview} alt="معاينة الصورة المراد تعديلها" />
                    <div><span>{referenceImage?.name}</span><button type="button" disabled={loading} onClick={() => { setReferenceImage(null); setReferenceImagePreview(''); const input = document.getElementById('dms-reference-image') as HTMLInputElement | null; if (input) input.value = '' }}>إزالة الصورة</button></div>
                  </div>
                )}
                <p className="dms-upload-hint">إذا أرفقت صورة يمكنك ترك الوصف فارغاً لتنفيذ تعديل عام، أو اكتب التعديلات المطلوبة. دعم الصور يعتمد على النموذج المختار، وتُطبق حصة Puter أو رسومه المعتادة.</p>
              </div>
              {enhancedHint && (
                <div style={{ marginTop: 6, padding: '6px 10px', borderRadius: 8, background: '#0f2b0f', border: '1px solid #2d6a2d', color: '#86efac', fontSize: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
                  {enhancedHint}
                </div>
              )}
            </div>

            {/* نموذج التوليد */}
            <div className="dms-section">
              {showPuterQuota && (
                <div className="dms-quota-card">
                  <div className="dms-quota-heading">
                    <strong>حصة Puter الشهرية</strong>
                    <div className="dms-quota-actions">
                      <button type="button" onClick={refreshPuterAccount} disabled={usageLoading}>{usageLoading ? 'جارٍ التحديث…' : 'تحديث الحصة'}</button>
                      <button type="button" className="dms-quota-close" aria-label="إغلاق رسالة الحصة" title="إغلاق" onClick={() => setShowPuterQuota(false)}>×</button>
                    </div>
                  </div>
                  {puterUsage ? (
                    <div className="dms-quota-values">
                      <div>المتبقي من الحصة: <b>{formatPuterCredits(puterUsage.remaining)}</b></div>
                      <div className="dms-quota-muted">إجمالي الحصة: {formatPuterCredits(puterUsage.total)} · حصة حساب Puter بالكامل، وليست رصيد DZ Agent.</div>
                      {lastImageCost && lastImageCost > 0 && lastImageCostConfig === `${model}|${quality}|${width}x${height}`
                        ? <div className="dms-quota-estimate">الصور المتبقية تقديرياً: <b>{Math.floor(Math.max(0, puterUsage.remaining) / lastImageCost)}</b> صورة تقريباً، وفق آخر عملية بنفس النموذج والجودة والأبعاد.</div>
                        : <div className="dms-quota-muted">سيظهر تقدير عدد الصور بعد أول عملية ناجحة؛ فالتكلفة تتغير حسب النموذج والجودة والأبعاد.</div>}
                    </div>
                  ) : <p className="dms-quota-muted">{puterAccountStatus}</p>}
                  {!puterSignedIn && <button type="button" onClick={() => connectPuterAccount(false)} className="dms-quota-signin">تسجيل الدخول إلى Puter</button>}
                  <p className="dms-quota-footnote">تُستخدم الحصة الشهرية أولاً، ثم الكريديت المدفوع إن وجد. قد تختلف التكلفة حسب النموذج والجودة والأبعاد.</p>
                </div>
              )}
              <label className="dms-label">النماذج الاحترافية</label>
              <select id="dms-model-select" className="dms-input dms-model-select" value={model} disabled={loading} onChange={e => setModel(e.target.value)}>
                {IMAGE_MODELS.map(m => <option key={m.id} value={m.id}>{m.label} — {m.group}</option>)}
              </select>
              <p className="dms-model-selected-hint">{selectedModel.badge} · {selectedModel.desc}</p>
              <label className="dms-label" htmlFor="dms-quality">جودة الإخراج</label>
              <select id="dms-quality" className="dms-input" value={quality} onChange={e => setQuality(e.target.value)}>
                <option value="low">اقتصادية</option><option value="medium">متوسطة</option><option value="high">عالية</option><option value="xhigh">فائقة (للنماذج الداعمة)</option>
              </select>
              <p className="dms-cost-note">تُطبّق حصة Puter الشهرية المتاحة في حسابك قبل الكريديت المدفوع. تختلف تكلفة التوليد حسب النموذج والجودة والأبعاد؛ وقد يقرّب المزود الأبعاد إلى أقرب قياس مدعوم.</p>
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
                <span className="dms-elapsed-badge">{remainingSeconds > 0 ? `متبقي تقريباً ${remainingSeconds}ث` : 'تجاوز الوقت المتوقع'}</span>
              </div>
            )}

            <button className="dms-generate-btn" onClick={handleGenerate} disabled={loading}
              style={{ background: loading ? undefined : 'linear-gradient(135deg, #c8ff00, #a3cc00)' }}>
              {loading ? <><span className="dms-spinner" /> {progress || 'جاري...'} <span className="dms-elapsed-inline">{remainingSeconds > 0 ? `متبقي ${remainingSeconds}ث` : 'جارٍ الإكمال'}</span></> : <>🎨 ولّد الصورة</>}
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
                  <span className="dms-timer-count">{remainingSeconds > 0 ? remainingSeconds : '…'}</span>
                  <span className="dms-timer-unit">ثانية متبقية (تقديري)</span>
                  {remainingSeconds === 0 && <span className="dms-timer-hint"> — التوليد ما زال جارياً وقد يحتاج وقتاً إضافياً</span>}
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

