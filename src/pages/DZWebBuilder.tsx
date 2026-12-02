import { useState, useCallback, useEffect } from 'react'
import { useSearchParams, useLocation, useNavigate } from 'react-router-dom'
import '../styles/dz-web-builder.css'
import { saveProject } from './DZMyProjects'

// ── Types ─────────────────────────────────────────────────────────────────────
interface BuildResult {
  htmlCode: string
  message: string
  meta?: { type?: string; style?: string; title?: string; icon?: string }
}

interface SiteType {
  id: string
  icon: string
  label: string
  labelAr: string
  hint: string
}

interface StylePreset {
  id: string
  label: string
  labelAr: string
  colors: string[]
}

// ── Data ──────────────────────────────────────────────────────────────────────
const SITE_TYPES: SiteType[] = [
  { id: 'landing',    icon: '🚀', label: 'Landing Page',  labelAr: 'صفحة هبوط',    hint: 'Hero + Features + Pricing + CTA' },
  { id: 'dashboard',  icon: '📊', label: 'Dashboard',     labelAr: 'لوحة تحكم',    hint: 'Dark Sidebar + KPI Cards + Charts' },
  { id: 'portfolio',  icon: '🎨', label: 'Portfolio',     labelAr: 'بورتفوليو',    hint: 'Split Hero + Projects + Skills' },
  { id: 'ecommerce',  icon: '🛍️', label: 'E-Commerce',    labelAr: 'متجر إلكتروني', hint: 'Product Grid + Cart + Filters' },
  { id: 'saas',       icon: '⚡', label: 'SaaS App',      labelAr: 'تطبيق SaaS',   hint: 'Gradient Hero + Bento Features' },
  { id: 'blog',       icon: '📝', label: 'Blog',          labelAr: 'مدونة',         hint: 'Editorial Cards + Categories' },
  { id: 'restaurant', icon: '🍽️', label: 'Restaurant',   labelAr: 'مطعم',          hint: 'Cinematic Hero + Menu + Booking' },
  { id: 'agency',     icon: '🏢', label: 'Agency',        labelAr: 'وكالة',         hint: 'Bold Type + Work Grid + Team' },
  { id: 'ai',         icon: '🤖', label: 'AI Platform',   labelAr: 'منصة AI',       hint: 'Dark Glass + Streaming Chat UI' },
  { id: 'education',  icon: '🎓', label: 'Education',     labelAr: 'تعليم',         hint: 'Course Cards + Progress + FAQ' },
  { id: 'healthcare',  icon: '🏥', label: 'Healthcare',    labelAr: 'عيادة وصحة',     hint: 'Services + Doctors + Appointment flow' },
  { id: 'realestate',  icon: '🏠', label: 'Real Estate',   labelAr: 'عقارات',         hint: 'Property search + Listings + Details' },
  { id: 'travel',      icon: '✈️', label: 'Travel',        labelAr: 'سياحة وسفر',     hint: 'Destinations + Packages + Booking' },
  { id: 'finance',     icon: '💳', label: 'Fintech',       labelAr: 'مالية وفنتك',    hint: 'Financial overview + Transactions + Trust' },
  { id: 'fitness',     icon: '💪', label: 'Fitness',       labelAr: 'رياضة ولياقة',   hint: 'Programs + Coaches + Membership' },
  { id: 'event',       icon: '🎟️', label: 'Events',        labelAr: 'فعاليات',        hint: 'Event schedule + Speakers + Tickets' },
  { id: 'logistics',   icon: '🚚', label: 'Logistics',     labelAr: 'لوجستيك',        hint: 'Tracking + Operations + Service areas' },
  { id: 'community',   icon: '🤝', label: 'Community',    labelAr: 'مجتمع',          hint: 'Member stories + Groups + Events' },
]

const STYLE_PRESETS: StylePreset[] = [
  { id: 'glassmorphism', label: 'Glassmorphism', labelAr: 'زجاجي',      colors: ['#6366f1','#8b5cf6','#06b6d4'] },
  { id: 'minimal',       label: 'Minimal',       labelAr: 'مينيمال',    colors: ['#f5f5f5','#222','#555'] },
  { id: 'neon',          label: 'Neon Dark',     labelAr: 'نيون',        colors: ['#00ff88','#ff0080','#0d0d0d'] },
  { id: 'gradient',      label: 'Gradient',      labelAr: 'تدرجات',     colors: ['#f97316','#ec4899','#8b5cf6'] },
  { id: 'corporate',     label: 'Corporate',     labelAr: 'كوربوريت',   colors: ['#1e40af','#0ea5e9','#f8fafc'] },
  { id: 'luxury',        label: 'Luxury Gold',   labelAr: 'فاخر ذهبي',  colors: ['#d4af37','#1a1a1a','#fff'] },
  { id: 'editorial',     label: 'Editorial',     labelAr: 'تحريري',      colors: ['#f3eee5','#25221f','#a44b35'] },
  { id: 'soft',          label: 'Soft Modern',   labelAr: 'ناعم وعصري',  colors: ['#dbeafe','#f8fafc','#6366f1'] },
  { id: 'brutalist',     label: 'Neo Brutalist', labelAr: 'جريء',        colors: ['#facc15','#171717','#f97316'] },
  { id: 'nature',        label: 'Organic',       labelAr: 'طبيعي',       colors: ['#dce8d5','#243b2d','#b7a66a'] },
]

const TECH_FEATURES = [
  { id: 'tailwind',  label: 'Tailwind CSS' },
  { id: 'animation', label: 'Animations' },
  { id: 'darkmode',  label: 'Dark Mode Toggle' },
  { id: 'rtl',       label: 'RTL Arabic' },
  { id: 'charts',    label: 'Chart.js' },
  { id: 'forms',     label: 'Forms + Validation' },
  { id: 'aos',       label: 'Scroll Animations' },
  { id: 'icons',     label: 'Font Awesome' },
]

const EXAMPLES = [
  { icon: '🚀', text: 'موقع SaaS احترافي لأداة AI مع Hero متحرك وصفحة تسعير وشهادات عملاء' },
  { icon: '📊', text: 'لوحة تحكم تحليلية داكنة مع KPI cards وCharts ونظام sidebar متحرك' },
  { icon: '🎨', text: 'Portfolio مصمم جرافيك إبداعي مع معرض أعمال تفاعلي وتأثيرات hover' },
  { icon: '🛍️', text: 'متجر إلكتروني لمنتجات عصرية مع شبكة منتجات وسلة تسوق وفلترة' },
  { icon: '🤖', text: 'منصة AI chatbot بتصميم glassmorphism وواجهة محادثة متحركة' },
  { icon: '🏢', text: 'موقع وكالة تسويق إبداعية مع Bold typography وعرض أعمال cinematic' },
  { icon: '🏥', text: 'موقع عيادة طبية حديثة يعرض التخصصات والأطباء ومواعيد الحجز مع تجربة سهلة للمرضى' },
  { icon: '🏠', text: 'منصة عقارات مع بحث متقدم وفلترة حسب السعر والموقع وبطاقات عقارات احترافية' },
  { icon: '✈️', text: 'موقع وكالة سفر يعرض الوجهات والرحلات والباقات مع نموذج طلب حجز' },
  { icon: '💳', text: 'تطبيق Fintech لإدارة المصاريف والمعاملات والميزانية بلوحة بيانات واضحة' },
  { icon: '🎟️', text: 'منصة فعاليات ومؤتمرات مع برنامج زمني والمتحدثين والتذاكر والتسجيل' },
  { icon: '🚚', text: 'لوحة لوجستية لتتبع الشحنات وإدارة الطلبات وحالة التسليم' },
]

// ── Component ─────────────────────────────────────────────────────────────────
export default function DZWebBuilder() {
  const [searchParams] = useSearchParams()
  const location = useLocation()
  const navigate = useNavigate()

  const [prompt, setPrompt]               = useState('')
  const [siteType, setSiteType]           = useState('landing')
  const [stylePreset, setStylePreset]     = useState('glassmorphism')
  const [techFeatures, setTechFeatures]   = useState<string[]>(['tailwind','animation','icons'])
  const [loading, setLoading]             = useState(false)
  const [result, setResult]               = useState<BuildResult | null>(null)
  const [activeTab, setActiveTab]         = useState<'preview'|'code'>('preview')
  const [statusText, setStatusText]       = useState('')
  const [errorMsg, setErrorMsg]           = useState('')
  const [cloneUrl, setCloneUrl]           = useState('')
  const [showCloneBar, setShowCloneBar]   = useState(false)
  const [cloneInputVal, setCloneInputVal] = useState('')
  const [previewHtml, setPreviewHtml]     = useState<string>('')
  const [saveToast, setSaveToast]         = useState('')
  const [currentProjectId, setCurrentProjectId] = useState<string | null>(null)
  const [editInstruction, setEditInstruction] = useState('')

  const cloneInputRef = { current: null as HTMLInputElement | null }

  // ── Restore project from My Projects page ──────────────────────────────────
  useEffect(() => {
    const state = location.state as { restoreProject?: { id?: string; htmlCode: string; prompt: string; siteType: string; stylePreset: string; title: string } } | null
    if (state?.restoreProject) {
      const rp = state.restoreProject
      setCurrentProjectId(rp.id || null)
      setPrompt(rp.prompt || '')
      setSiteType(rp.siteType || 'landing')
      setStylePreset(rp.stylePreset || 'glassmorphism')
      setResult({ htmlCode: rp.htmlCode, message: `✅ تم استعادة "${rp.title}" بنجاح!` })
      setPreviewHtml(rp.htmlCode)
      setActiveTab('preview')
      window.history.replaceState({}, document.title)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const showSaveToast = (msg: string) => {
    setSaveToast(msg)
    setTimeout(() => setSaveToast(''), 3000)
  }

  const handleSaveProject = () => {
    if (!result?.htmlCode) return
    const title = result.meta?.title || prompt.slice(0, 40) || `موقع ${new Date().toLocaleDateString('ar-DZ')}`
    try {
      const saved = saveProject({ projectId: currentProjectId || undefined, title, htmlCode: result.htmlCode, siteType, stylePreset, prompt })
      setCurrentProjectId(saved.id)
      showSaveToast('✅ تم حفظ المشروع وتحديث نسخته')
    } catch (error) {
      showSaveToast(error instanceof Error ? error.message : 'تعذّر حفظ المشروع') 
    }
  }

  // ── Clone bar ───────────────────────────────────────────────────────────────
  const openCloneBar = () => {
    setShowCloneBar(true)
    setTimeout(() => cloneInputRef.current?.focus(), 80)
  }
  const closeCloneBar = () => { setShowCloneBar(false); setCloneInputVal('') }
  const submitClone = () => {
    const url = cloneInputVal.trim()
    if (!url) return
    closeCloneBar()
    setCloneUrl(url)
    triggerCloneFromUrl(url)
  }
  const handleCloneKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') submitClone()
    if (e.key === 'Escape') closeCloneBar()
  }

  // ── Auto-clone from URL param (?clone=https://...) ────────────────────────
  useEffect(() => {
    const urlToClone = searchParams.get('clone')
    if (urlToClone) {
      setCloneUrl(urlToClone)
      setPrompt(`استنسخ هذا الموقع بدقة عالية وأعد بناءه: ${urlToClone}`)
      setTimeout(() => { triggerCloneFromUrl(urlToClone) }, 300)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const triggerCloneFromUrl = useCallback(async (url: string) => {
    setLoading(true)
    setErrorMsg('')
    setResult(null)
    setPreviewHtml('')
    setStatusText('🌐 يقرأ محتوى الموقع…')

    const steps = [
      '🔍 يحلل هيكل الصفحة…',
      '🎨 يُنشئ CSS مطابق…',
      '⚡ يكتب JavaScript…',
      '🔧 يُطبق التصميم…',
      '✅ يتحقق من الجودة…',
    ]
    let si = 0
    const stInt = setInterval(() => { if (si < steps.length) setStatusText(steps[si++]) }, 1800)

    try {
      const cloneMsg = `ابني نسخة احترافية ومتجاوبة من هذا الموقع باستخدام HTML + CSS + JS مع تصميم حديث وجذاب مستوحى من نفس الأسلوب: ${url}`
      const res = await fetch('/api/dz-agent-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: [{ role: 'user', content: cloneMsg }], lang: 'ar', source: 'web-builder' }),
      })
      clearInterval(stInt)
      if (!res.ok) throw new Error(`Server error ${res.status}`)
      const data = await res.json()
      if (data.isWebsite && data.htmlCode) {
        setResult({ htmlCode: data.htmlCode, message: data.content || `✅ تم استنساخ الموقع بنجاح!`, meta: data.webBuilderMeta })
        setPreviewHtml(data.htmlCode)
        setActiveTab('preview')
        setStatusText('✅ تم الاستنساخ!')
        const saved = saveProject({ projectId: currentProjectId || undefined, title: `نسخة ${url.replace(/https?:\/\//,'').slice(0,30)}`, htmlCode: data.htmlCode, siteType, stylePreset, prompt: url })
        setCurrentProjectId(saved.id)
        showSaveToast('💾 حُفظ المشروع في "مشاريعي"')
      } else {
        setErrorMsg(data.content || 'لم يتم توليد الموقع. يرجى المحاولة مجدداً.')
      }
    } catch (err: unknown) {
      clearInterval(stInt)
      setErrorMsg(`خطأ: ${err instanceof Error ? err.message : String(err)}`)
    } finally {
      setLoading(false)
    }
  }, [currentProjectId, siteType, stylePreset])

  const toggleFeature = (id: string) => {
    setTechFeatures(prev => prev.includes(id) ? prev.filter(f => f !== id) : [...prev, id])
  }

  const buildSitePrompt = useCallback((): string => {
    const type  = SITE_TYPES.find(t => t.id === siteType)
    const style = STYLE_PRESETS.find(s => s.id === stylePreset)
    const feats = techFeatures.map(f => TECH_FEATURES.find(t => t.id === f)?.label).filter(Boolean).join(', ')
    const year  = new Date().getFullYear()
    return `أنشئ موقع ويب احترافي كامل من النوع "${type?.label}" (${type?.hint}).

نظام التصميم المطلوب:
- النمط: ${style?.labelAr} / ${style?.label}
- لوحة الألوان المقصودة: ${style?.colors.join(', ')}
- الميزات: ${feats || 'Responsive layout, accessible components, purposeful motion, semantic HTML'}
- المجال: اختر تخطيطاً ومحتوى يناسب هذا النشاط تحديداً، ولا تستخدم قالب SaaS عاماً لكل المجالات.
- اللغة والاتجاه: استنتج اللغة من وصف المستخدم؛ ادعم RTL حقيقياً عند العربية وLTR عند الإنجليزية/الفرنسية.
${prompt ? `- متطلبات المستخدم: ${prompt}` : ''}

معايير التنفيذ والجودة:
1. ملف HTML5 كامل وصالح مع metadata وSEO وعناوين واضحة.
2. بنية دلالية، تسلسل عناوين صحيح، وأسماء واضحة للأقسام والعناصر.
3. تصميم متجاوب mobile-first واختبر ذهنياً 360px و768px و1280px و1440px دون تمرير أفقي.
4. تباين نصوص واضح (4.5:1 للنص العادي)، focus states، labels، aria-labels، ولوحة مفاتيح.
5. كل زر ورابط ونموذج يجب أن يؤدي وظيفة حقيقية؛ لا أزرار وهمية ولا بيانات أو شهادات عملاء مختلقة.
6. محتوى واقعي مناسب للمجال، لا Lorem ipsum ولا نصوص حشو ولا أرقام/تقييمات توحي بأنها حقيقية دون مصدر.
7. استخدم نظام spacing وtypography وألوان متسقاً؛ تجنب ازدحام البطاقات والتدرجات والمؤثرات الزائدة.
8. الحركة هادئة وذات غرض، واحترم prefers-reduced-motion.
9. الصور ذات صلة ومحمّلة lazy مع alt وصورة بديلة عند الفشل.
10. لا تفرض الوضع الداكن أو الزجاجي أو Bento على كل المجالات؛ اختر الاتجاه البصري الأنسب للنشاط ولوحة الألوان.
11. حقوق النشر © ${year}.
12. أعد HTML كاملاً فقط، ولا تحذف أي وظيفة طلبها المستخدم.

ابدأ الكود مباشرة بـ <!DOCTYPE html>`
  }, [prompt, siteType, stylePreset, techFeatures])

  const generate = useCallback(async () => {
    setLoading(true)
    setErrorMsg('')
    setResult(null)
    setPreviewHtml('')
    setStatusText('يحلل المتطلبات…')

    const steps = [
      'يصمم هيكل الصفحة…',
      'يُنشئ CSS المتقدم…',
      'يكتب JavaScript التفاعلي…',
      'يُطبق الـ Animations…',
      'يتحقق من الجودة…',
    ]
    let si = 0
    const stInt = setInterval(() => { if (si < steps.length) setStatusText(steps[si++]) }, 1800)

    try {
      const res = await fetch('/api/dz-agent-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: [{ role: 'user', content: buildSitePrompt() }], lang: 'ar', source: 'web-builder' }),
      })
      clearInterval(stInt)
      if (!res.ok) throw new Error(`Server error ${res.status}`)
      const data = await res.json()
      let htmlCode = data.htmlCode || ''
      if (!htmlCode && data.content) {
        const m = data.content.match(/```(?:html)?\s*([\s\S]*?)```/i)
        if (m) htmlCode = m[1].trim()
        else if (/<html|<!DOCTYPE/i.test(data.content)) htmlCode = data.content
      }
      if ((data.isWebsite && data.htmlCode) || htmlCode) {
        const finalHtml = htmlCode || data.htmlCode
        setResult({ htmlCode: finalHtml, message: data.content || '✅ تم إنشاء الموقع بنجاح!', meta: data.webBuilderMeta })
        setPreviewHtml(finalHtml)
        setActiveTab('preview')
        setStatusText('✅ اكتمل البناء!')
        const autoTitle = data.webBuilderMeta?.title || prompt.slice(0, 40) || `موقع ${new Date().toLocaleDateString('ar-DZ')}`
        const saved = saveProject({ projectId: currentProjectId || undefined, title: autoTitle, htmlCode: finalHtml, siteType, stylePreset, prompt })
        setCurrentProjectId(saved.id)
        showSaveToast('💾 حُفظ المشروع تلقائياً في "مشاريعي"')
      } else {
        setErrorMsg(data.content || data.error || 'لم يتم توليد موقع — تحقق من مفاتيح الـ API.')
      }
    } catch (err: unknown) {
      clearInterval(stInt)
      setErrorMsg(`خطأ: ${err instanceof Error ? err.message : String(err)}`)
    } finally {
      setLoading(false)
    }
  }, [buildSitePrompt, currentProjectId, siteType, stylePreset])

  const applyEdit = useCallback(async () => {
    const instruction = editInstruction.trim()
    if (!result?.htmlCode || !instruction || loading) return

    setLoading(true)
    setErrorMsg('')
    setStatusText('يفهم طلب التعديل ويحافظ على بنية المشروع…')
    const editPrompt = `أنشئ موقع ويب كامل بعد إجراء التعديل التالي على المشروع الحالي.
تعليمات المستخدم (نفّذها بدقة): ${instruction}

قواعد التعديل:
- اعتبر HTML الحالي هو المصدر الأساسي للمشروع، وليس مجرد مرجع بصري.
- نفّذ المطلوب فقط: أضف أو احذف أو عدّل الأقسام والعناصر التي طلبها المستخدم.
- حافظ على الهوية البصرية والمحتوى والروابط والوظائف الحالية التي لم يطلب المستخدم تغييرها.
- لا تحذف أي ميزة قائمة لمجرد تبسيط الكود.
- أصلح أي خلل واضح تصادفه، ولا تضف مكتبات أو خدمات مدفوعة.
- أعد ملف HTML كاملاً صالحاً للمعاينة، وليس مقتطفاً أو شرحاً.

نوع المشروع: ${siteType}
النمط: ${stylePreset}`

    try {
      const res = await fetch('/api/dz-agent-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: [{ role: 'user', content: editPrompt }], lang: 'ar', source: 'web-builder-edit', webBuilderCurrentHtml: result.htmlCode.slice(0, 70000) }),
      })
      if (!res.ok) throw new Error(`Server error ${res.status}`)
      const data = await res.json()
      let htmlCode = data.htmlCode || ''
      if (!htmlCode && data.content) {
        const match = data.content.match(/```(?:html)?\s*([\s\S]*?)```/i)
        if (match) htmlCode = match[1].trim()
        else if (/<html|<!DOCTYPE/i.test(data.content)) htmlCode = data.content
      }
      if (!htmlCode || !/<html/i.test(htmlCode) || !/<\/html>/i.test(htmlCode)) {
        throw new Error(data.content || 'لم يُرجع محرك البناء ملف HTML كاملاً؛ احتفظنا بالنسخة الحالية.')
      }
      const nextResult = { htmlCode, message: data.content || 'تم تطبيق التعديل بنجاح', meta: data.webBuilderMeta || result.meta }
      setResult(nextResult)
      setPreviewHtml(htmlCode)
      setActiveTab('preview')
      const saved = saveProject({
        projectId: currentProjectId || undefined,
        title: nextResult.meta?.title || prompt.slice(0, 40) || 'مشروع Web Builder',
        htmlCode,
        siteType,
        stylePreset,
        prompt: prompt || instruction,
      })
      setCurrentProjectId(saved.id)
      setEditInstruction('')
      setStatusText('اكتمل التعديل وحُفظ إصدار جديد')
      showSaveToast('✅ تم التعديل وحفظ نسخة جديدة في مشاريعي')
    } catch (error) {
      setErrorMsg(error instanceof Error ? error.message : 'تعذّر تطبيق التعديل')
    } finally {
      setLoading(false)
    }
  }, [editInstruction, result, loading, siteType, stylePreset, currentProjectId, prompt])

  const downloadHtml = () => {
    if (!result?.htmlCode) return
    const blob = new Blob([result.htmlCode], { type: 'text/html;charset=utf-8' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `dz-website-${Date.now()}.html`
    a.click()
  }

  const copyCode = () => {
    if (!result?.htmlCode) return
    navigator.clipboard.writeText(result.htmlCode).catch(() => {})
  }

  const refreshPreview = () => {
    if (result?.htmlCode) setPreviewHtml(result.htmlCode + ' ')
  }

  return (
    <div className="dzwb">

      {/* ── Header ── */}
      <header className="dzwb-header">
        <div className="dzwb-logo-wrap">
          <div className="dzwb-logo">🌐</div>
          <div>
            <h1 className="dzwb-title">DZ Web Builder</h1>
            <p className="dzwb-subtitle">أنشئ موقعك بالـ AI</p>
          </div>
        </div>
        <div className="dzwb-header-badges">
          <span className="dzwb-badge dzwb-badge--blue">Framer Motion</span>
          <span className="dzwb-badge dzwb-badge--amber">Aceternity</span>
        </div>
        <div className="dzwb-header-actions">
          <button
            className="dzwb-action-btn dzwb-action-btn--myprojects"
            onClick={() => navigate('/my-projects')}
            title="مشاريعي المحفوظة"
          >
            💾 <span className="dzwb-clone-btn-text">مشاريعي</span>
          </button>
          <button
            className={`dzwb-action-btn dzwb-action-btn--clone ${showCloneBar ? 'dzwb-action-btn--clone-active' : ''}`}
            onClick={showCloneBar ? closeCloneBar : openCloneBar}
            title="استنسخ أي موقع من رابطه"
          >
            🔗 <span className="dzwb-clone-btn-text">استنسخ موقعاً</span>
          </button>
        </div>
      </header>

      {/* ── Save Toast ── */}
      {saveToast && (
        <div style={{
          position:'fixed', top:'20px', left:'50%', transform:'translateX(-50%)',
          background:'rgba(74,222,128,0.95)', color:'#fff', padding:'10px 24px',
          borderRadius:'30px', fontSize:'14px', fontWeight:700, zIndex:9999,
          boxShadow:'0 4px 24px rgba(74,222,128,0.4)', animation:'none'
        }}>
          {saveToast}
        </div>
      )}

      {/* ── Clone Bar ── */}
      {showCloneBar && (
        <div className="dzwb-clone-bar">
          <span className="dzwb-clone-bar-icon">🔗</span>
          <input
            ref={el => { cloneInputRef.current = el }}
            className="dzwb-clone-input"
            type="url"
            placeholder="https://stripe.com أو أي موقع تريد استنساخه…"
            value={cloneInputVal}
            onChange={e => setCloneInputVal(e.target.value)}
            onKeyDown={handleCloneKeyDown}
            dir="ltr"
          />
          <button className="dzwb-clone-submit" onClick={submitClone} disabled={!cloneInputVal.trim() || loading}>
            ⚡ استنسخ الآن
          </button>
          <button className="dzwb-clone-close" onClick={closeCloneBar} title="إغلاق">✕</button>
        </div>
      )}

      {/* ── Clone URL Banner ── */}
      {cloneUrl && (
        <div style={{ background:'rgba(138,43,226,0.12)', borderBottom:'1px solid rgba(138,43,226,0.3)', padding:'8px 20px', display:'flex', alignItems:'center', gap:'8px', fontSize:'13px', color:'#c4b5fd' }}>
          <span>🔗</span>
          <span>جارٍ استنساخ:</span>
          <a href={cloneUrl} target="_blank" rel="noopener noreferrer" style={{ color:'#a78bfa', textDecoration:'underline', maxWidth:'400px', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{cloneUrl}</a>
        </div>
      )}

      {/* ── Main Scrollable Body ── */}
      <div className="dzwb-scroll-body">

        {/* ── Config Grid ── */}
        <div className="dzwb-config-grid">

          {/* Site Type */}
          <div className="dzwb-config-card">
            <h3 className="dzwb-section-title">
              <span>نوع الموقع</span>
              <span className="dzwb-section-hint">Site Type</span>
            </h3>
            <div className="dzwb-type-grid">
              {SITE_TYPES.map(t => (
                <button
                  key={t.id}
                  className={`dzwb-type-btn ${siteType === t.id ? 'dzwb-type-btn--active' : ''}`}
                  onClick={() => setSiteType(t.id)}
                  title={t.hint}
                >
                  <span className="dzwb-type-icon">{t.icon}</span>
                  <span className="dzwb-type-label">{t.labelAr}</span>
                </button>
              ))}
            </div>
            {siteType && (
              <p className="dzwb-type-hint-text">{SITE_TYPES.find(t => t.id === siteType)?.hint}</p>
            )}
          </div>

          {/* Style + Features */}
          <div className="dzwb-config-card">
            <h3 className="dzwb-section-title">
              <span>النمط المرئي</span>
              <span className="dzwb-section-hint">Visual Style</span>
            </h3>
            <div className="dzwb-style-grid">
              {STYLE_PRESETS.map(s => (
                <button
                  key={s.id}
                  className={`dzwb-style-btn ${stylePreset === s.id ? 'dzwb-style-btn--active' : ''}`}
                  onClick={() => setStylePreset(s.id)}
                >
                  <span className="dzwb-style-dots">
                    {s.colors.map((c, i) => <span key={i} className="dzwb-dot" style={{ background: c }} />)}
                  </span>
                  <span>{s.labelAr}</span>
                </button>
              ))}
            </div>

            <h3 className="dzwb-section-title" style={{ marginTop: '16px' }}>
              <span>الميزات التقنية</span>
              <span className="dzwb-section-hint">Tech Features</span>
            </h3>
            <div className="dzwb-tech-wrap">
              {TECH_FEATURES.map(f => (
                <button
                  key={f.id}
                  className={`dzwb-tech-chip ${techFeatures.includes(f.id) ? 'dzwb-tech-chip--on' : ''}`}
                  onClick={() => toggleFeature(f.id)}
                >
                  {techFeatures.includes(f.id) ? '✓ ' : ''}{f.label}
                </button>
              ))}
            </div>
          </div>

          {/* Prompt */}
          <div className="dzwb-config-card dzwb-config-card--prompt">
            <h3 className="dzwb-section-title">
              <span>وصف إضافي</span>
              <span className="dzwb-section-hint">Your Vision</span>
            </h3>
            <textarea
              className="dzwb-prompt"
              placeholder="صف رؤيتك بدقة… مثال: موقع لشركة تسويق ذكاء اصطناعي، باللغتين العربية والإنجليزية، مع خاصية dark/light mode…"
              value={prompt}
              onChange={e => setPrompt(e.target.value)}
              rows={4}
              dir="auto"
            />
            <div className="dzwb-examples">
              {EXAMPLES.map((ex, i) => (
                <button
                  key={i}
                  className="dzwb-example-btn"
                  onClick={() => setPrompt(ex.text)}
                  title={ex.text}
                >
                  {ex.icon} {ex.text.slice(0, 45)}…
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* ── Generate Button ── */}
        <div className="dzwb-generate-wrap">
          <button
            className={`dzwb-generate ${loading ? 'dzwb-generate--loading' : ''}`}
            onClick={generate}
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="dzwb-spinner" />
                <span>{statusText || 'يبني الموقع…'}</span>
              </>
            ) : (
              <>
                <span>⚡</span>
                <span>ابنِ الموقع الآن</span>
              </>
            )}
          </button>
        </div>

        {/* ── Result Section (below button) ── */}
        {(loading || result || errorMsg) && (
          <div className="dzwb-result-section">

            {/* Loading */}
            {loading && (
              <div className="dzwb-building">
                <div className="dzwb-building-ring">
                  <div className="dzwb-building-ring-inner" />
                </div>
                <div className="dzwb-building-steps">
                  <p className="dzwb-building-status">{statusText}</p>
                  <div className="dzwb-building-bar">
                    <div className="dzwb-building-bar-fill" />
                  </div>
                </div>
                <p className="dzwb-building-hint">يتم توليد موقع بمستوى Vercel / Linear / Stripe…</p>
              </div>
            )}

            {/* Error */}
            {errorMsg && !loading && (
              <div className="dzwb-error">
                <span>⚠️</span>
                <p>{errorMsg}</p>
                <button className="dzwb-error-retry" onClick={generate}>إعادة المحاولة</button>
              </div>
            )}

            {/* Result Tabs + Preview */}
            {result && !loading && (
              <>
                <div className="dzwb-tabs">
                  <button
                    className={`dzwb-tab ${activeTab === 'preview' ? 'dzwb-tab--active' : ''}`}
                    onClick={() => setActiveTab('preview')}
                  >🌐 معاينة مباشرة</button>
                  <button
                    className={`dzwb-tab ${activeTab === 'code' ? 'dzwb-tab--active' : ''}`}
                    onClick={() => setActiveTab('code')}
                  >💻 كود HTML</button>
                  <button className="dzwb-tab-refresh" onClick={refreshPreview} title="تحديث المعاينة">↺</button>
                  <div className="dzwb-tabs-meta">
                    {result.meta?.icon} {result.meta?.title || 'موقع جاهز'}
                  </div>
                  <div className="dzwb-tabs-downloads">
                    <button className="dzwb-dl-btn dzwb-dl-btn--save" onClick={handleSaveProject} title="حفظ في مشاريعي">
                      💾 حفظ
                    </button>
                    <button className="dzwb-dl-btn" onClick={downloadHtml} title="تحميل index.html">
                      ⬇ index.html
                    </button>
                    <button className="dzwb-dl-btn dzwb-dl-btn--zip" onClick={() => {
                      if (!result?.htmlCode) return
                      import('jszip').then(({ default: JSZip }) => {
                        const zip = new JSZip()
                        zip.file('index.html', result.htmlCode)
                        zip.generateAsync({ type: 'blob' }).then(blob => {
                          const a = document.createElement('a')
                          a.href = URL.createObjectURL(blob)
                          a.download = `dz-website-${Date.now()}.zip`
                          a.click()
                        })
                      })
                    }} title="تحميل الموقع كاملاً ZIP">
                      📦 تحميل ZIP
                    </button>
                  </div>
                </div>

                <section className="dzwb-edit-panel" aria-label="تعديل المشروع بالأوامر">
                  <div className="dzwb-edit-heading">
                    <div>
                      <strong>✦ عدّل مشروعك بالأوامر</strong>
                      <p>أضف قسماً، احذف عنصراً، غيّر الألوان أو أعد تصميم جزء محدد — مع الحفاظ على بقية الموقع.</p>
                    </div>
                    <span className="dzwb-edit-project-state">{currentProjectId ? 'مشروع محفوظ · إصدار قابل للتحديث' : 'مشروع جديد'}</span>
                  </div>
                  <textarea
                    className="dzwb-edit-input"
                    value={editInstruction}
                    onChange={event => setEditInstruction(event.target.value)}
                    placeholder="مثال: أضف صفحة من نحن وقسم آراء العملاء، واحذف قسم الأسعار، واجعل زر الحجز يفتح نموذجاً..."
                    rows={3}
                    dir="auto"
                    aria-label="تعليمات تعديل الموقع"
                  />
                  <div className="dzwb-edit-actions">
                    <span>يمكنك طلب الإضافة أو الإزالة أو إعادة التصميم بلغة طبيعية.</span>
                    <button type="button" className="dzwb-edit-submit" onClick={applyEdit} disabled={!editInstruction.trim() || loading}>
                      {loading ? 'جارٍ تطبيق التعديل…' : '✦ تطبيق التعديل وحفظ نسخة'}
                    </button>
                  </div>
                </section>

                {activeTab === 'preview' && (
                  <div className="dzwb-iframe-wrap">
                    <iframe
                      key={previewHtml.length}
                      srcDoc={previewHtml}
                      className="dzwb-iframe"
                      sandbox="allow-scripts allow-forms allow-popups allow-modals"
                      title="Website Preview"
                    />
                  </div>
                )}

                {activeTab === 'code' && (
                  <div className="dzwb-code-wrap">
                    <div className="dzwb-code-header">
                      <span className="dzwb-code-lang">HTML • CSS • JavaScript</span>
                      <button className="dzwb-code-copy" onClick={copyCode}>📋 نسخ الكود</button>
                    </div>
                    <pre className="dzwb-code"><code>{result.htmlCode}</code></pre>
                  </div>
                )}
              </>
            )}
          </div>
        )}

      </div>
    </div>
  )
}
