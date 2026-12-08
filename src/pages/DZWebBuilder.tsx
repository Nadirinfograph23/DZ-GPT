import { useState, useCallback, useEffect } from 'react'
import { useSearchParams, useLocation, useNavigate } from 'react-router-dom'
import '../styles/dz-web-builder.css'
import { saveProject } from './DZMyProjects'
import { buildUIUXSystemPrompt } from '../../lib/programming/uiux-skill.js'
import { buildProgrammingIntentPrompt, parseProgrammingIntent } from '../../lib/programming/skill-engine.js'
import { buildWebProjectFiles } from '../lib/web-project-export.js'
import { buildWebPreviewHtml } from '../lib/web-project-preview'

 // Adapted, lightweight design-quality rules inspired by google-gemini/demolab.
 // Applied only to explicit Web Builder requests; no global chat prompt changes.
const DEMOLAB_DESIGN_QUALITY = [
  'اعتمد هوية بصرية واضحة ومقصودة تناسب مجال المشروع، وتجنب القوالب العامة والتصميم المتكرر.',
  'أنشئ تسلسلاً بصرياً واضحاً بين العنوان والمحتوى والإجراءات، مع مساحات بيضاء وتباين لوني مقروء.',
  'اجعل التخطيط mobile-first ومتجاوباً فعلياً، واختبر العرض الضيق واللوحي وسطح المكتب دون تمرير أفقي غير مقصود.',
  'استخدم HTML دلالياً، وتسميات واضحة للنماذج، وحالات focus مرئية، وتبايناً مناسباً وإمكانية استخدام لوحة المفاتيح.',
  'اجعل كل زر ورابط وعنصر تفاعلي يؤدي وظيفة حقيقية؛ أضف حالات loading وempty وerror عند الحاجة ولا تترك عناصر وهمية.',
  'استخدم الحركة باعتدال، واحترم prefers-reduced-motion، وتجنب المؤثرات التي تضر الأداء أو سهولة القراءة.',
  'قبل التسليم راجع الاتساق البصري، الروابط، التفاعلات، الأخطاء في JavaScript، الاستجابة للهاتف، وعدم وجود عناصر مقطوعة.'
].map((rule, index) => `${index + 1}. ${rule}`).join('\n')

// ── Types ─────────────────────────────────────────────────────────────────────
interface BuildResult {
  htmlCode: string
  cssCode?: string
  jsCode?: string
  files?: Record<string, string>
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
]

const STYLE_PRESETS: StylePreset[] = [
  { id: 'glassmorphism', label: 'Glassmorphism', labelAr: 'زجاجي',      colors: ['#6366f1','#8b5cf6','#06b6d4'] },
  { id: 'minimal',       label: 'Minimal',       labelAr: 'مينيمال',    colors: ['#f5f5f5','#222','#555'] },
  { id: 'neon',          label: 'Neon Dark',     labelAr: 'نيون',        colors: ['#00ff88','#ff0080','#0d0d0d'] },
  { id: 'gradient',      label: 'Gradient',      labelAr: 'تدرجات',     colors: ['#f97316','#ec4899','#8b5cf6'] },
  { id: 'corporate',     label: 'Corporate',     labelAr: 'كوربوريت',   colors: ['#1e40af','#0ea5e9','#f8fafc'] },
  { id: 'luxury',        label: 'Luxury Gold',   labelAr: 'فاخر ذهبي',  colors: ['#d4af37','#1a1a1a','#fff'] },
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
  const [selectedCodeFile, setSelectedCodeFile] = useState('index.html')
  const [projectId, setProjectId] = useState<string | undefined>(undefined)
  const [statusText, setStatusText]       = useState('')
  const [errorMsg, setErrorMsg]           = useState('')
  const [cloneUrl, setCloneUrl]           = useState('')
  const [showCloneBar, setShowCloneBar]   = useState(false)
  const [cloneInputVal, setCloneInputVal] = useState('')
  const [previewHtml, setPreviewHtml]     = useState<string>('')
  const [saveToast, setSaveToast]         = useState('')

  const cloneInputRef = { current: null as HTMLInputElement | null }

  // ── Restore project from My Projects page ──────────────────────────────────
  useEffect(() => {
    const state = location.state as { restoreProject?: { id?: string; htmlCode: string; cssCode?: string; jsCode?: string; files?: Record<string, string>; prompt: string; siteType: string; stylePreset: string; title: string } } | null
    if (state?.restoreProject) {
      const rp = state.restoreProject
      setProjectId(rp.id)
      setPrompt(rp.prompt || '')
      setSiteType(rp.siteType || 'landing')
      setStylePreset(rp.stylePreset || 'glassmorphism')
      setResult({ htmlCode: rp.htmlCode, cssCode: rp.cssCode, jsCode: rp.jsCode, files: rp.files, message: `✅ تم استعادة "${rp.title}" بنجاح!` })
      setPreviewHtml(buildWebPreviewHtml({ htmlCode: rp.htmlCode, cssCode: rp.cssCode, jsCode: rp.jsCode, files: rp.files }))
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
    const saved = saveProject({ id: projectId, title, htmlCode: result.htmlCode, cssCode: result.cssCode, jsCode: result.jsCode, files: result.files, siteType, stylePreset, prompt })
    setProjectId(saved.id)
    showSaveToast('✅ تم حفظ التعديلات في "مشاريعي"')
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
    setProjectId(undefined)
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
      const cloneSkill = buildUIUXSystemPrompt({ query: 'إعادة بناء موقع ويب مع دعم العربية وRTL عند الحاجة: ' + url, taskType: 'web', allowGitHubDiscovery: false })
      const cloneMsg = `ابني نسخة احترافية ومتجاوبة من هذا الموقع باستخدام HTML + CSS + JS مع تصميم حديث وجذاب مستوحى من نفس الأسلوب: ${url}\n\nمعايير الجودة والتصميم:\n${DEMOLAB_DESIGN_QUALITY}\n\nمهارات UI/UX ودعم العربية والتراخيص ونسبة الإنتاج:\n${cloneSkill}`
      const res = await fetch('/api/dz-agent-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: [{ role: 'user', content: cloneMsg }], lang: 'ar', source: 'web-builder' }),
      })
      clearInterval(stInt)
      if (!res.ok) throw new Error(`Server error ${res.status}`)
      const data = await res.json()
      if (data.isWebsite && data.htmlCode) {
        setResult({ htmlCode: data.htmlCode, cssCode: data.cssCode || '', jsCode: data.jsCode || '', files: data.files || undefined, message: data.content || `✅ تم استنساخ الموقع بنجاح!`, meta: data.webBuilderMeta })
        setPreviewHtml(buildWebPreviewHtml({ htmlCode: data.htmlCode, cssCode: data.cssCode || '', jsCode: data.jsCode || '', files: data.files || undefined }))
        setActiveTab('preview')
        setStatusText('✅ تم الاستنساخ!')
        const saved = saveProject({ title: `نسخة ${url.replace(/https?:\/\//,'').slice(0,30)}`, htmlCode: data.htmlCode, cssCode: data.cssCode || '', jsCode: data.jsCode || '', files: data.files || undefined, siteType, stylePreset, prompt: url })
        setProjectId(saved.id)
        showSaveToast('💾 حُفظ تلقائياً في "مشاريعي"')
      } else {
        setErrorMsg(data.content || 'لم يتم توليد الموقع. يرجى المحاولة مجدداً.')
      }
    } catch (err: unknown) {
      clearInterval(stInt)
      setErrorMsg(`خطأ: ${err instanceof Error ? err.message : String(err)}`)
    } finally {
      setLoading(false)
    }
  }, [])

  const toggleFeature = (id: string) => {
    setTechFeatures(prev => prev.includes(id) ? prev.filter(f => f !== id) : [...prev, id])
  }

  const buildSitePrompt = useCallback((): string => {
    const intent = parseProgrammingIntent(prompt)
    const hasCurrentProject = Boolean(result?.htmlCode)
    const intentSkill = buildProgrammingIntentPrompt({ query: prompt, taskType: 'web', surface: 'web-builder' })
    const uiuxSkill = buildUIUXSystemPrompt({ query: prompt + ' ' + siteType, taskType: 'web', allowGitHubDiscovery: false })
    const currentFiles = hasCurrentProject ? buildWebProjectFiles({ htmlCode: result?.htmlCode || '', cssCode: result?.cssCode, jsCode: result?.jsCode, files: result?.files }) : {}
    const currentProjectContext = hasCurrentProject
      ? '\n\nملفات المشروع الحالي المطلوب تعديله (مصدر العمل المعتمد — حافظ على الملفات والوظائف غير المطلوبة):\n' + Object.entries(currentFiles).slice(0, 16).map(([path, content]) => '\n--- ' + path + ' ---\n' + String(content).slice(0, 9000)).join('\n').slice(0, 52000) + '\n'
      : ''
    const updateIntent = hasCurrentProject && ['add', 'edit', 'design', 'remove', 'debug'].includes(intent.operation)
    const changeNeedsCurrentProject = !hasCurrentProject && ['add', 'edit', 'remove', 'debug'].includes(intent.operation)
    const type  = SITE_TYPES.find(t => t.id === siteType)
    const style = STYLE_PRESETS.find(s => s.id === stylePreset)
    const feats = techFeatures.map(f => TECH_FEATURES.find(t => t.id === f)?.label).filter(Boolean).join(', ')
    const year  = new Date().getFullYear()
    const projectAction = updateIntent
      ? 'عدّل المشروع الحالي نفسه وفق طلب المستخدم. لا تنشئ موقعاً جديداً ولا تستبدل البنية كاملة؛ نفّذ التغيير المحدد فقط.'
      : changeNeedsCurrentProject
        ? 'لا يوجد مشروع مفتوح حالياً. لا تخترع ملفات أو تعدّل مشروعاً غير محمّل؛ اطلب من المستخدم فتح المشروع من «مشاريعي» ثم إعادة أمر التعديل.'
        : 'أنشئ موقع ويب احترافي كامل من النوع "' + (type?.label || 'موقع ويب') + '" (' + (type?.hint || 'مشروع ويب متجاوب') + ').'
    return `${projectAction}

التصميم المطلوب:
- النمط المرئي: ${style?.label} — استخدم بالضبط هذه الألوان: ${style?.colors.join(', ')}
- الميزات التقنية: ${feats || 'Tailwind CSS, Smooth Animations, Font Awesome Icons'}
${prompt ? `- متطلبات إضافية: ${prompt}` : ''}

قواعد صارمة:
1. الكود يجب أن يكون HTML كامل ومكتفٍ بذاته (DOCTYPE + head + body)
2. استخدم CDN فقط (Tailwind CDN، Font Awesome CDN)
3. التصميم حديث جداً لسنة ${year} — لا تستخدم أي تصميم قديم
4. حقوق النشر: © ${year} — استخدم السنة الصحيحة دائماً
5. الموقع متجاوب 100% (mobile-first)
6. أضف animations ناعمة على العناصر (fade-in, slide-up)
7. الجودة يجب أن تكون على مستوى Vercel/Linear/Stripe\n\nمعايير التصميم والتنفيذ الإضافية (مطلوبة):\n${DEMOLAB_DESIGN_QUALITY}

فهم نية المستخدم والأوامر العربية/الدارجة:
${intentSkill}

مهارات UI/UX ودعم العربية والتراخيص ونسبة الإنتاج:
${uiuxSkill}${currentProjectContext}

ابدأ الكود مباشرة بـ <!DOCTYPE html>`
  }, [prompt, siteType, stylePreset, techFeatures, result])

  const generate = useCallback(async () => {
    const updatingSavedProject = Boolean(result?.htmlCode && projectId)
    if (!updatingSavedProject) setProjectId(undefined)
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
        setResult({ htmlCode: finalHtml, cssCode: data.cssCode || '', jsCode: data.jsCode || '', files: data.files || undefined, message: data.content || '✅ تم إنشاء الموقع بنجاح!', meta: data.webBuilderMeta })
        setPreviewHtml(buildWebPreviewHtml({ htmlCode: finalHtml, cssCode: data.cssCode || '', jsCode: data.jsCode || '', files: data.files || undefined }))
        setActiveTab('preview')
        setStatusText('✅ اكتمل البناء!')
        const autoTitle = data.webBuilderMeta?.title || prompt.slice(0, 40) || `موقع ${new Date().toLocaleDateString('ar-DZ')}`
        const saved = saveProject({ id: updatingSavedProject ? projectId : undefined, title: autoTitle, htmlCode: finalHtml, cssCode: data.cssCode || '', jsCode: data.jsCode || '', files: data.files || undefined, siteType, stylePreset, prompt })
        setProjectId(saved.id)
        showSaveToast('💾 حُفظ تلقائياً في "مشاريعي"')
      } else {
        setErrorMsg(data.content || data.error || 'لم يتم توليد موقع — تحقق من مفاتيح الـ API.')
      }
    } catch (err: unknown) {
      clearInterval(stInt)
      setErrorMsg(`خطأ: ${err instanceof Error ? err.message : String(err)}`)
    } finally {
      setLoading(false)
    }
  }, [buildSitePrompt, projectId, result])

  const downloadHtml = () => {
    if (!result?.htmlCode) return
    const blob = new Blob([result.htmlCode], { type: 'text/html;charset=utf-8' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `dz-website-${Date.now()}.html`
    a.click()
  }

  const projectCodeFiles: Record<string, string> = result
    ? (result.htmlCode.trim()
      ? buildWebProjectFiles({ htmlCode: result.htmlCode, cssCode: result.cssCode, jsCode: result.jsCode, files: result.files })
      : { 'index.html': '' })
    : {}

  const selectedCode = projectCodeFiles[selectedCodeFile] ?? projectCodeFiles['index.html'] ?? ''

  const updateSelectedCodeFile = (value: string) => {
    if (!result) return
    let next: BuildResult
    if (selectedCodeFile === 'index.html') next = { ...result, htmlCode: value }
    else if (selectedCodeFile === 'assets/styles.css') next = { ...result, cssCode: value, files: { ...(result.files || {}), 'assets/styles.css': value } }
    else if (selectedCodeFile === 'assets/script.js') next = { ...result, jsCode: value, files: { ...(result.files || {}), 'assets/script.js': value } }
    else next = { ...result, files: { ...(result.files || {}), [selectedCodeFile]: value } }
    setResult(next)
    setPreviewHtml(next.htmlCode.trim() ? buildWebPreviewHtml({ htmlCode: next.htmlCode, cssCode: next.cssCode, jsCode: next.jsCode, files: next.files }) : '')
  }

  const copyCode = () => {
    if (!selectedCode) return
    navigator.clipboard.writeText(selectedCode).catch(() => {})
  }

  const refreshPreview = () => {
    if (result?.htmlCode) setPreviewHtml(buildWebPreviewHtml({ htmlCode: result.htmlCode, cssCode: result.cssCode, jsCode: result.jsCode, files: result.files }))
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
                  >💻 ملفات المشروع</button>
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
                      const projectFiles = buildWebProjectFiles({ htmlCode: result.htmlCode, cssCode: result.cssCode, jsCode: result.jsCode, files: result.files })
                      import('jszip').then(({ default: JSZip }) => {
                        const zip = new JSZip()
                        Object.entries(projectFiles).forEach(([path, content]) => zip.file(path, content))
                        zip.generateAsync({ type: 'blob' }).then(blob => {
                          const url = URL.createObjectURL(blob)
                          const a = document.createElement('a')
                          a.href = url
                          a.download = `dz-website-${Date.now()}.zip`
                          a.click()
                          window.setTimeout(() => URL.revokeObjectURL(url), 1000)
                        })
                      })
                    }} title="تحميل المشروع متعدد الملفات ZIP">
                      📦 تحميل ZIP
                    </button>
                  </div>
                </div>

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
                      <span className="dzwb-code-lang">{selectedCodeFile}</span>
                      <div className="dzwb-code-actions">
                        <button className="dzwb-code-copy" onClick={copyCode}>📋 نسخ الملف</button>
                        <button className="dzwb-code-copy dzwb-code-save" onClick={handleSaveProject}>💾 حفظ التعديل</button>
                      </div>
                    </div>
                    <div className="dzwb-code-file-list" role="tablist" aria-label="ملفات المشروع" style={{ display:'flex', flexWrap:'wrap', gap:6, padding:'10px 12px', borderBottom:'1px solid rgba(148,163,184,.18)' }}>
                      {Object.keys(projectCodeFiles).map(path => (
                        <button key={path} role="tab" aria-selected={selectedCodeFile === path} onClick={() => setSelectedCodeFile(path)} style={{ border:'1px solid rgba(148,163,184,.25)', borderRadius:8, padding:'6px 10px', background:selectedCodeFile === path ? 'rgba(99,102,241,.22)' : 'transparent', color:'inherit', cursor:'pointer', fontSize:12 }}>
                          {path}
                        </button>
                      ))}
                    </div>
                    <textarea
                      className="dzwb-code-editor"
                      aria-label={`تعديل الملف ${selectedCodeFile}`}
                      spellCheck={false}
                      dir="auto"
                      value={selectedCode}
                      onChange={e => updateSelectedCodeFile(e.target.value)}
                    />
                    <p className="dzwb-code-hint">يمكنك تعديل الكود مباشرة. تُحدّث المعاينة تلقائياً، ثم اضغط «حفظ التعديل» لحفظ المشروع في «مشاريعي».</p>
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
