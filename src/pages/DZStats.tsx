import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight, BarChart3, Zap, Star, Clock, MessageSquare, Activity, Hash, RefreshCw, Trash2 } from 'lucide-react'
import { getRecentQueries } from '../utils/dzMemory'
import type { UserIntent, StoredQuery } from '../utils/dzMemory'
import VisitorAnalyticsCard from '../components/VisitorAnalyticsCard'
import '../styles/dz-stats.css'

const INTENT_LABELS: Record<string, string> = {
  coding: '💻 برمجة', quran: '📖 قرآن', ocr: '🔍 OCR', news: '📰 أخبار',
  sports: '⚽ رياضة', weather: '🌤️ طقس', github: '🐙 GitHub',
  currency: '💱 صرف', education: '📚 تعليم', general: '💬 عام',
}
const FEATURE_LABELS: Record<string, string> = {
  'web-reader': '🌐 قارئ الويب', 'website-builder': '🏗️ بناء مواقع',
  'doctor-search': '👨‍⚕️ بحث أطباء', github: '🐙 GitHub', youtube: '▶️ YouTube',
  ocr: '🔍 OCR', map: '🗺️ الخرائط', education: '📚 التعليم',
}
const number = (value: number) => value.toLocaleString('ar-DZ')
const safeObject = <T,>(key: string, fallback: T): T => {
  try { return JSON.parse(localStorage.getItem(key) || '') as T } catch { return fallback }
}

export default function DZStats() {
  const navigate = useNavigate()
  const [queries, setQueries] = useState<StoredQuery[]>([])
  const [topIntents, setTopIntents] = useState<{ intent: UserIntent; count: number }[]>([])
  const [features, setFeatures] = useState<{ name: string; count: number }[]>([])
  const [conversationCount, setConversationCount] = useState<number | null>(null)
  const [tokens, setTokens] = useState<number | null>(null)
  const [ratings, setRatings] = useState({ up: 0, down: 0 })
  const [updatedAt, setUpdatedAt] = useState(Date.now())

  const loadStats = () => {
    const recent = getRecentQueries(30)
    setQueries(recent)
    const intents = safeObject<Record<string, number>>('dza-memory-intents', {})
    setTopIntents(Object.entries(intents).filter(([, count]) => Number.isFinite(count) && count > 0)
      .sort((a, b) => b[1] - a[1]).slice(0, 6)
      .map(([intent, count]) => ({ intent: intent as UserIntent, count })))
    const featureCounts = safeObject<Record<string, number>>('dza-memory-features', {})
    setFeatures(Object.entries(featureCounts).filter(([, count]) => Number.isFinite(count) && count > 0)
      .sort((a, b) => b[1] - a[1]).slice(0, 8).map(([name, count]) => ({ name, count })))
    const ratingData = safeObject<Record<string, string>>('dz-msg-ratings', {})
    let up = 0, down = 0
    Object.values(ratingData).forEach(value => { if (value === 'up') up++; else if (value === 'down') down++ })
    setRatings({ up, down })
    const conversationRaw = localStorage.getItem('dz-conv-count')
    const conversations = conversationRaw === null ? NaN : Number(conversationRaw)
    setConversationCount(Number.isFinite(conversations) && conversations >= 0 ? conversations : null)
    const tokenCount = Number(localStorage.getItem('dz-total-tokens'))
    setTokens(Number.isFinite(tokenCount) && tokenCount >= 0 && localStorage.getItem('dz-total-tokens') !== null ? tokenCount : null)
    setUpdatedAt(Date.now())
  }

  useEffect(() => { loadStats() }, [])

  const totalIntentEvents = topIntents.reduce((sum, item) => sum + item.count, 0)
  const totalFeatureEvents = features.reduce((sum, item) => sum + item.count, 0)
  const todayCount = useMemo(() => queries.filter(q => Date.now() - q.ts < 86400000).length, [queries, updatedAt])
  const weekCount = useMemo(() => queries.filter(q => Date.now() - q.ts < 7 * 86400000).length, [queries, updatedAt])
  const lastActivity = queries[0]?.ts
  const ratingTotal = ratings.up + ratings.down
  const satisfaction = ratingTotal ? Math.round(ratings.up / ratingTotal * 100) : null

  const relativeTime = (ts: number) => {
    const diff = Math.max(0, (Date.now() - ts) / 1000)
    if (diff < 60) return 'الآن'
    if (diff < 3600) return `منذ ${Math.floor(diff / 60)} د`
    if (diff < 86400) return `منذ ${Math.floor(diff / 3600)} س`
    return `منذ ${Math.floor(diff / 86400)} يوم`
  }

  return (
    <main className="dzs-layout" dir="rtl">
      <div className="dzs-shell">
        <header className="dzs-header">
          <button className="dzs-icon-button" aria-label="العودة" onClick={() => navigate('/dz-agent')}><ArrowRight size={19} /></button>
          <div className="dzs-heading">
            <div className="dzs-eyebrow"><Activity size={13} /> DZ AGENT ANALYTICS</div>
            <h1 className="dzs-title">مركز الإحصائيات</h1>
            <p className="dzs-subtitle">نظرة واضحة على نشاطك واستخدامك للوكيل</p>
          </div>
          <button className="dzs-refresh" onClick={loadStats}><RefreshCw size={15} /> تحديث</button>
        </header>

        <section className="dzs-overview">
          <div className="dzs-overview-copy">
            <span className="dzs-live-dot" />
            <span>ملخص نشاطك</span>
            <small>آخر تحديث {new Date(updatedAt).toLocaleTimeString('ar-DZ', { hour: '2-digit', minute: '2-digit' })}</small>
          </div>
          <div className="dzs-grid">
            <article className="dzs-card dzs-card-primary"><span className="dzs-card-icon"><MessageSquare /></span><strong className="dzs-card-value">{number(queries.length)}</strong><span className="dzs-card-label">طلبات محفوظة</span><small>من آخر ٣٠ طلباً يحتفظ بها المتصفح</small></article>
            <article className="dzs-card"><span className="dzs-card-icon"><Clock /></span><strong className="dzs-card-value">{number(todayCount)}</strong><span className="dzs-card-label">طلبات آخر ٢٤ ساعة</span></article>
            <article className="dzs-card"><span className="dzs-card-icon"><Activity /></span><strong className="dzs-card-value">{number(weekCount)}</strong><span className="dzs-card-label">طلبات آخر ٧ أيام</span><small>ضمن سجل الطلبات المحفوظ</small></article>
            <article className="dzs-card"><span className="dzs-card-icon"><Zap /></span><strong className="dzs-card-value">{conversationCount === null ? '—' : number(conversationCount)}</strong><span className="dzs-card-label">المحادثات</span><small>{conversationCount === null ? 'عداد المحادثات غير متاح على هذا الجهاز' : 'حسب عداد التطبيق المحلي'}</small></article>
            <article className="dzs-card"><span className="dzs-card-icon"><Hash /></span><strong className="dzs-card-value">{tokens === null ? '—' : number(tokens)}</strong><span className="dzs-card-label">الرموز المستخدمة</span><small>{tokens === null ? 'لا يوجد عداد رموز محفوظ حالياً' : 'حسب العداد المحلي المتاح'}</small></article>
            <article className="dzs-card"><span className="dzs-card-icon"><Star /></span><strong className="dzs-card-value">{satisfaction === null ? '—' : `${satisfaction}%`}</strong><span className="dzs-card-label">نسبة التقييم الإيجابي</span><small>{ratingTotal ? `${number(ratingTotal)} تقييماً مسجلاً` : 'لم تسجل تقييمات بعد'}</small></article>
          </div>
        </section>

        <section className="dzs-section">
          <div className="dzs-section-head"><div><span className="dzs-section-icon"><BarChart3 /></span><div><h2>المواضيع الأكثر اهتماماً</h2><p>توزيع تراكمي حسب سجل التصنيفات المحلي</p></div></div><span className="dzs-total">{number(totalIntentEvents)} تفاعلاً</span></div>
          {topIntents.length ? <div className="dzs-bars">{topIntents.map(({ intent, count }) => <div className="dzs-bar-row" key={intent}><span className="dzs-bar-label">{INTENT_LABELS[intent] || intent}</span><div className="dzs-bar-track"><i style={{ width: `${Math.max(3, count / topIntents[0].count * 100)}%` }} /></div><b>{number(count)}</b></div>)}</div> : <p className="dzs-muted">ستظهر المواضيع بعد استخدام الوكيل.</p>}
        </section>

        <section className="dzs-section">
          <div className="dzs-section-head"><div><span className="dzs-section-icon"><Zap /></span><div><h2>استخدام الميزات</h2><p>عدد مرات تشغيل الميزات التي يسجلها التطبيق</p></div></div><span className="dzs-total">{number(totalFeatureEvents)} استخدام</span></div>
          {features.length ? <div className="dzs-feature-grid">{features.map(({ name, count }) => <div className="dzs-feature" key={name}><span>{FEATURE_LABELS[name] || name}</span><b>{number(count)}</b></div>)}</div> : <p className="dzs-muted">لا توجد بيانات ميزات مسجلة بعد.</p>}
        </section>

        <section className="dzs-section">
          <div className="dzs-section-head"><div><span className="dzs-section-icon"><Star /></span><div><h2>تقييمات الردود</h2><p>ملخص تقييماتك المحفوظة على هذا الجهاز</p></div></div></div>
          <div className="dzs-rating-grid"><div className="dzs-rating dzs-rating-good"><b>{number(ratings.up)}</b><span>إيجابي</span></div><div className="dzs-rating dzs-rating-bad"><b>{number(ratings.down)}</b><span>يحتاج تحسين</span></div><div className="dzs-rating"><b>{number(ratingTotal)}</b><span>الإجمالي</span></div></div>
        </section>

        <section className="dzs-section">
          <div className="dzs-section-head"><div><span className="dzs-section-icon"><Clock /></span><div><h2>آخر الطلبات</h2><p>آخر التفاعلات المحفوظة محلياً</p></div></div><span className="dzs-total">{queries.length}/30</span></div>
          {queries.length ? <div className="dzs-query-list">{queries.slice(0, 12).map((query, index) => <div className="dzs-query" key={`${query.ts}-${index}`}><span className="dzs-query-badge">{INTENT_LABELS[query.intent] || query.intent}</span><span className="dzs-query-text">{query.text}</span><time>{relativeTime(query.ts)}</time></div>)}</div> : <div className="dzs-empty"><BarChart3 size={30} /><b>لا توجد بيانات بعد</b><span>ابدأ محادثة مع DZ Agent لتظهر نشاطاتك هنا.</span></div>}
          {lastActivity && <p className="dzs-last-activity">آخر نشاط مسجل: {relativeTime(lastActivity)}</p>}
        </section>

        <section className="dzs-visitors">
          <div className="dzs-visitors-intro"><h2>إحصائيات زوار الموقع</h2><p>بيانات إجمالية من خدمة تحليلات الموقع، منفصلة عن إحصاءاتك المحلية.</p></div>
          <VisitorAnalyticsCard initialPeriod="last7days" />
        </section>

        <footer className="dzs-footer">
          <span>🔐 إحصاءاتك الشخصية محفوظة محلياً على هذا المتصفح؛ قد لا تنتقل إلى جهاز آخر.</span>
          <div>
            <button className="dzs-danger-button" onClick={() => { if (window.confirm('هل تريد مسح إحصاءاتك المحلية؟ لن يؤثر ذلك على بيانات زوار الموقع.')) { ['dza-memory-queries','dza-memory-intents','dza-memory-features','dz-msg-ratings','dz-conv-count','dz-total-tokens','dz-user-memory'].forEach(key => localStorage.removeItem(key)); loadStats() } }}><Trash2 size={15} /> مسح إحصاءاتي</button>
            <button className="dzs-home-button" onClick={() => navigate('/dz-agent')}><MessageSquare size={15} /> العودة للوكيل</button>
          </div>
        </footer>
      </div>
    </main>
  )
}
