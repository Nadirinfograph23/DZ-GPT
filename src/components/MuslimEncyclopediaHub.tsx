import { useState } from 'react'
import type { ReactNode } from 'react'
import {
  ArrowUpLeft, BookMarked, BookOpen, BookOpenText, Bookmark, Compass,
  ExternalLink, Feather, Heart, Landmark, Library, MapPin, MoonStar,
  Navigation, ScrollText, Search, ShieldCheck, Sparkles, Sun, Stars,
} from 'lucide-react'

export type MuslimLibrarySection =
  | 'home' | 'quran' | 'hadith' | 'takhrij' | 'hisn' | 'nawawi' | 'qudsi' | 'qibla' | 'sciences'

interface Props {
  section: MuslimLibrarySection
  onSectionChange: (section: MuslimLibrarySection) => void
}

const sections: { id: MuslimLibrarySection; label: string; icon: typeof BookOpen }[] = [
  { id: 'home', label: 'الرئيسية', icon: Sparkles },
  { id: 'quran', label: 'القرآن الكريم', icon: BookOpen },
  { id: 'hadith', label: 'الحديث الشريف', icon: BookMarked },
  { id: 'takhrij', label: 'التخريج والشرح', icon: ScrollText },
  { id: 'hisn', label: 'حصن المسلم', icon: ShieldCheck },
  { id: 'nawawi', label: 'الأربعون النووية', icon: Feather },
  { id: 'qudsi', label: 'الأحاديث القدسية', icon: Stars },
  { id: 'qibla', label: 'القبلة', icon: Compass },
  { id: 'sciences', label: 'علوم إسلامية', icon: Landmark },
]

const collections = [
  { title: 'صحيح البخاري', subtitle: 'الإمام محمد بن إسماعيل البخاري', count: 'الجامع الصحيح', href: 'https://sunnah.com/bukhari', symbol: 'ب' },
  { title: 'صحيح مسلم', subtitle: 'الإمام مسلم بن الحجاج', count: 'الجامع الصحيح', href: 'https://sunnah.com/muslim', symbol: 'م' },
  { title: 'سنن أبي داود', subtitle: 'الإمام أبو داود السجستاني', count: 'من كتب السنن', href: 'https://sunnah.com/abudawud', symbol: 'د' },
  { title: 'جامع الترمذي', subtitle: 'الإمام محمد الترمذي', count: 'من كتب السنن', href: 'https://sunnah.com/tirmidhi', symbol: 'ت' },
  { title: 'سنن النسائي', subtitle: 'الإمام أحمد النسائي', count: 'من كتب السنن', href: 'https://sunnah.com/nasai', symbol: 'ن' },
  { title: 'سنن ابن ماجه', subtitle: 'الإمام ابن ماجه القزويني', count: 'من كتب السنن', href: 'https://sunnah.com/ibnmajah', symbol: 'ج' },
  { title: 'موطأ الإمام مالك', subtitle: 'الإمام مالك بن أنس', count: 'الموطأ', href: 'https://sunnah.com/malik', symbol: 'و' },
  { title: 'رياض الصالحين', subtitle: 'الإمام يحيى النووي', count: 'أبواب جامعة', href: 'https://sunnah.com/riyadussalihin', symbol: 'ر' },
]

const knowledgeCards = [
  { title: 'العقيدة', detail: 'أصول الإيمان ومباحث الاعتقاد', href: 'https://dorar.net/aqeeda', icon: ShieldCheck },
  { title: 'الفقه', detail: 'العبادات والمعاملات وأبواب الفقه', href: 'https://dorar.net/feqhia', icon: BookMarked },
  { title: 'الأخلاق والسلوك', detail: 'تزكية النفس والآداب الإسلامية', href: 'https://dorar.net/alakhlaq', icon: Heart },
  { title: 'السيرة والتاريخ', detail: 'السيرة النبوية ومحطات التاريخ الإسلامي', href: 'https://dorar.net/history', icon: Landmark },
]

function SourceLink({ href, children }: { href: string; children: ReactNode }) {
  return <a className="me-source-link" href={href} target="_blank" rel="noreferrer">{children}<ExternalLink size={13} /></a>
}

export default function MuslimEncyclopediaHub({ section, onSectionChange }: Props) {
  const [hadithQuery, setHadithQuery] = useState('')
  const [qiblaLoading, setQiblaLoading] = useState(false)
  const [qiblaError, setQiblaError] = useState('')
  const [qiblaDirection, setQiblaDirection] = useState<number | null>(null)
  const [coordinates, setCoordinates] = useState<{ lat: number; lon: number } | null>(null)

  const locateQibla = () => {
    if (!navigator.geolocation) {
      setQiblaError('المتصفح لا يدعم تحديد الموقع. يمكنك تجربة متصفح آخر أو تفعيل خدمات الموقع.')
      return
    }
    setQiblaLoading(true)
    setQiblaError('')
    navigator.geolocation.getCurrentPosition(async position => {
      const lat = position.coords.latitude
      const lon = position.coords.longitude
      try {
        const response = await fetch(`https://api.aladhan.com/v1/qibla/${lat}/${lon}`)
        if (!response.ok) throw new Error('تعذر الاتصال بخدمة القبلة')
        const payload = await response.json()
        const direction = Number(payload?.data?.direction)
        if (!Number.isFinite(direction)) throw new Error('لم تصل زاوية القبلة بصورة صحيحة')
        setCoordinates({ lat, lon })
        setQiblaDirection(direction)
      } catch (error) {
        setQiblaError(error instanceof Error ? error.message : 'تعذر تحديد اتجاه القبلة حالياً.')
      } finally {
        setQiblaLoading(false)
      }
    }, error => {
      setQiblaLoading(false)
      setQiblaError(error.code === error.PERMISSION_DENIED
        ? 'لم يتم السماح بالوصول إلى الموقع. فعّل إذن الموقع ثم أعد المحاولة.'
        : 'تعذر تحديد موقعك. تحقق من نظام تحديد المواقع وحاول مجدداً.')
    }, { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 })
  }

  const openSection = (next: MuslimLibrarySection) => onSectionChange(next)

  return (
    <section className="me-hub" aria-label="موسوعة المسلم">
      <nav className="me-section-nav" aria-label="أقسام الموسوعة">
        {sections.map(item => {
          const Icon = item.icon
          return (
            <button key={item.id} className={`me-nav-chip ${section === item.id ? 'is-active' : ''}`} onClick={() => openSection(item.id)} aria-current={section === item.id ? 'page' : undefined}>
              <Icon size={15} /><span>{item.label}</span>
            </button>
          )
        })}
      </nav>

      {section === 'home' && (
        <div className="me-home-view">
          <div className="me-hero">
            <div className="me-hero-pattern" aria-hidden="true" />
            <div className="me-hero-copy">
              <span className="me-eyebrow"><MoonStar size={14} /> نور العلم والهداية</span>
              <h1>موسوعة المسلم</h1>
              <p>رحلتك الهادئة بين القرآن الكريم والسنة النبوية والذكر والعلوم الإسلامية.</p>
              <div className="me-hero-actions">
                <button onClick={() => openSection('quran')} className="me-primary-action"><BookOpen size={17} /> افتح المصحف</button>
                <button onClick={() => openSection('hadith')} className="me-secondary-action"><Library size={17} /> تصفح الحديث</button>
              </div>
            </div>
            <div className="me-hero-emblem" aria-hidden="true"><span>۞</span><small>اقرأ · تدبّر · تعلّم</small></div>
          </div>

          <div className="me-welcome-row">
            <div><span className="me-section-kicker">بوابتك المعرفية</span><h2>استكشف أقسام الموسوعة</h2></div>
            <span className="me-soft-note">مصادر واضحة وتجربة قراءة مريحة</span>
          </div>
          <div className="me-category-grid">
            {[
              { id: 'quran' as const, title: 'القرآن الكريم', detail: 'المصحف والتلاوات والمساعد القرآني', icon: BookOpen, tone: 'quran' },
              { id: 'hadith' as const, title: 'الحديث الشريف', detail: 'الصحيحان وكتب السنة المعتمدة', icon: BookMarked, tone: 'hadith' },
              { id: 'takhrij' as const, title: 'التخريج والشرح', detail: 'الراوي والمصدر ودرجة الحديث', icon: ScrollText, tone: 'takhrij' },
              { id: 'hisn' as const, title: 'حصن المسلم', detail: 'أذكار اليوم والليلة والأدعية', icon: ShieldCheck, tone: 'hisn' },
              { id: 'nawawi' as const, title: 'الأربعون النووية', detail: 'أحاديث جامعة مع مراجعها', icon: Feather, tone: 'nawawi' },
              { id: 'qudsi' as const, title: 'الأحاديث القدسية', detail: 'مجموعة مستقلة مع توثيق المصدر', icon: Stars, tone: 'qudsi' },
              { id: 'qibla' as const, title: 'اتجاه القبلة', detail: 'تحديد الاتجاه بحسب موقعك', icon: Compass, tone: 'qibla' },
              { id: 'sciences' as const, title: 'علوم إسلامية', detail: 'العقيدة والفقه والسيرة والأخلاق', icon: Landmark, tone: 'sciences' },
            ].map(item => {
              const Icon = item.icon
              return (
                <button key={item.id} className={`me-category-card me-tone-${item.tone}`} onClick={() => openSection(item.id)}>
                  <span className="me-category-icon"><Icon size={23} strokeWidth={1.6} /></span>
                  <span className="me-category-copy"><strong>{item.title}</strong><small>{item.detail}</small></span>
                  <ArrowUpLeft className="me-category-arrow" size={17} />
                </button>
              )
            })}
          </div>

          <div className="me-feature-strip">
            <div className="me-feature-symbol"><Sun size={23} /></div>
            <div><strong>ابدأ يومك بالذكر</strong><span>اجعل للأذكار مكاناً ثابتاً في يومك.</span></div>
            <button onClick={() => openSection('hisn')}>حصن المسلم <ArrowUpLeft size={14} /></button>
          </div>
          <div className="me-footer-note"><ShieldCheck size={14} /> نحرص على إظهار مصدر النص ومرجعه، وعدم نسبة قول أو حكم إلى غير صاحبه.</div>
        </div>
      )}

      {section === 'hadith' && (
        <div className="me-detail-view">
          <div className="me-detail-heading"><span className="me-section-kicker">السنة النبوية</span><h1>مكتبة الحديث الشريف</h1><p>تصفح أمهات كتب السنة ومجاميع الحديث من خلال مراجعها المعروفة.</p></div>
          <div className="me-search-card"><Search size={18} /><input value={hadithQuery} onChange={e => setHadithQuery(e.target.value)} placeholder="ابحث عن حديث أو كلمة..." /><a href={`https://dorar.net/hadith/search?q=${encodeURIComponent(hadithQuery.trim() || 'الرحمة')}`} target="_blank" rel="noreferrer">بحث موثّق</a></div>
          <div className="me-collection-grid">{collections.map((book, index) => (
            <a className="me-book-card" href={book.href} target="_blank" rel="noreferrer" key={book.title}>
              <span className={`me-book-seal me-seal-${index % 4}`}>{book.symbol}</span>
              <span className="me-book-meta"><small>{book.count}</small><strong>{book.title}</strong><em>{book.subtitle}</em></span>
              <ArrowUpLeft size={16} />
            </a>
          ))}</div>
          <div className="me-source-notice"><ShieldCheck size={17} /><div><strong>التوثيق قبل العرض</strong><p>تظهر درجة الحديث وبيانات التخريج مع النص عند توفرها من مصدر موثوق. لا نضع وصف «صحيح» على كتاب أو رواية دون سند مرجعي واضح.</p><SourceLink href="https://dorar.net/api-services">خدمات الدرر السنية</SourceLink></div></div>
        </div>
      )}

      {section === 'takhrij' && (
        <div className="me-detail-view">
          <div className="me-detail-heading"><span className="me-section-kicker">التحقق العلمي</span><h1>تخريج الحديث وشرحه</h1><p>ابحث بعبارة من الحديث للوصول إلى الراوي والمصدر وخلاصة حكم المحدّث.</p></div>
          <div className="me-takhrij-panel"><div className="me-takhrij-mark"><ScrollText size={28} /></div><h2>تحقق من الرواية قبل نشرها</h2><p>اكتب جزءاً من الحديث، ثم افتح نتيجة البحث في الموسوعة الحديثية.</p><div className="me-search-card"><Search size={18} /><input value={hadithQuery} onChange={e => setHadithQuery(e.target.value)} placeholder="اكتب نص الحديث أو كلمة منه..." /><a href={`https://dorar.net/hadith/search?q=${encodeURIComponent(hadithQuery.trim() || 'النية')}`} target="_blank" rel="noreferrer">تخريج الحديث</a></div><div className="me-integrity-points"><span><ShieldCheck size={15} /> نص الرواية</span><span><BookMarked size={15} /> المصدر والكتاب</span><span><ScrollText size={15} /> خلاصة حكم المحدّث</span></div></div>
          <div className="me-source-notice"><ShieldCheck size={17} /><div><strong>مرجع التخريج</strong><p>تُعرض أحكام المحدثين كما وردت في المصدر، دون تعديل أو استنتاج آلي.</p><SourceLink href="https://dorar.net/hadith">الموسوعة الحديثية</SourceLink></div></div>
        </div>
      )}

      {section === 'hisn' && (
        <div className="me-detail-view">
          <div className="me-detail-heading"><span className="me-section-kicker">الذكر والدعاء</span><h1>حصن المسلم</h1><p>أذكار وأدعية مرتبة لتكون قريبة منك في تفاصيل يومك.</p></div>
          <div className="me-hisn-banner"><div className="me-hisn-ornament">۞</div><div><span>وردك اليومي</span><h2>اذكر الله في كل أحوالك</h2><p>اختر باب الذكر من المرجع، وتحقق من النص وعدد مرات التكرار قبل الحفظ.</p><SourceLink href="https://hisnmuslim.com/">فتح حصن المسلم</SourceLink></div></div>
          <div className="me-hisn-grid">{[
            ['أذكار الصباح والمساء', 'ورد بداية اليوم وختامه', Sun, 'https://hisnmuslim.com/i/ar/1'],
            ['الأذكار بعد الصلاة', 'أذكار ما بعد السلام', BookOpen, 'https://hisnmuslim.com/i/ar/25'],
            ['أذكار النوم', 'أذكار قبل النوم', MoonStar, 'https://hisnmuslim.com/i/ar/0'],
            ['أذكار الاستيقاظ', 'ما يقال عند الاستيقاظ', MoonStar, 'https://hisnmuslim.com/i/ar/28'],
            ['أذكار السفر', 'دعاء السفر', Navigation, 'https://hisnmuslim.com/i/ar/96'],
            ['دعاء دخول المسجد', 'ذكر دخول المسجد', Landmark, 'https://hisnmuslim.com/i/ar/13'],
            ['الذكر عند دخول المنزل', 'ذكر الدخول إلى المنزل', Heart, 'https://hisnmuslim.com/i/ar/11'],
            ['الدعاء قبل الطعام', 'ما يقال قبل تناول الطعام', Bookmark, 'https://hisnmuslim.com/i/ar/69'],
          ].map(([title, detail, Icon, href]) => {
            const HisnIcon = Icon as typeof Sun
            return <a className="me-hisn-item" href={href as string} target="_blank" rel="noreferrer" key={title as string}><span><HisnIcon size={20} /></span><strong>{title as string}</strong><small>{detail as string}</small><ArrowUpLeft size={14} /></a>
          })}</div>
          <div className="me-source-caption">المصدر المرجعي: حصن المسلم — <SourceLink href="https://hisnmuslim.com/">الموقع</SourceLink></div>
        </div>
      )}

      {section === 'nawawi' && (
        <div className="me-detail-view">
          <div className="me-detail-heading"><span className="me-section-kicker">جوامع الكلم</span><h1>الأربعون النووية</h1><p>أحاديث جامعة في أصول الدين وآدابه، مع إبقاء النص والشرح منسوبين إلى مصادرهما.</p></div>
          <div className="me-special-book"><span className="me-special-number">٤٠</span><div><small>الإمام يحيى بن شرف النووي</small><h2>الأربعون حديثاً</h2><p>مجموعة مختارة اشتهرت بجمع أصول عظيمة من معاني الإسلام.</p><SourceLink href="https://sunnah.com/nawawi40">قراءة المجموعة</SourceLink></div></div>
          <div className="me-reading-guides"><div><BookOpenText size={19} /><strong>متن الحديث</strong><span>يُقرأ من مصدره المعتمد.</span></div><div><ScrollText size={19} /><strong>الشرح والفوائد</strong><span>تُنسب الشروح إلى أصحابها.</span></div><div><Bookmark size={19} /><strong>علامات القراءة</strong><span>تساعدك على متابعة موضعك.</span></div></div>
        </div>
      )}

      {section === 'qudsi' && (
        <div className="me-detail-view">
          <div className="me-detail-heading"><span className="me-section-kicker">حديث رباني</span><h1>الأحاديث القدسية</h1><p>مجموعة مستقلة للقراءة والبحث، مع التمييز بين الحديث القدسي والقرآن الكريم.</p></div>
          <div className="me-special-book me-qudsi-book"><span className="me-special-number">۞</span><div><small>مجموعة الأحاديث القدسية</small><h2>اقرأ مع التوثيق</h2><p>يُعرض كل حديث مع مصدره ودرجة صحته عند توفر حكم موثق، ولا تُسوّى الأحاديث في الدرجة.</p><SourceLink href="https://sunnah.com/qudsi40">فتح مجموعة الأحاديث القدسية</SourceLink></div></div>
          <div className="me-source-notice"><ShieldCheck size={17} /><div><strong>تنبيه علمي</strong><p>ليس كل ما يُتداول بعنوان حديث قدسي صحيحاً؛ لا بد من التثبت من الإسناد والحكم.</p><SourceLink href="https://dorar.net/hadith">تحقق في الموسوعة الحديثية</SourceLink></div></div>
        </div>
      )}

      {section === 'qibla' && (
        <div className="me-detail-view me-qibla-view">
          <div className="me-detail-heading"><span className="me-section-kicker">دليل العبادة</span><h1>اتجاه القبلة</h1><p>حدد موقعك للحصول على زاوية اتجاه الكعبة المشرفة من موقعك الحالي.</p></div>
          <div className="me-qibla-card">
            <div className="me-compass">
              <span className="me-compass-north">ش</span><span className="me-compass-east">ق</span><span className="me-compass-south">ج</span><span className="me-compass-west">غ</span>
              <div className="me-compass-ring"><div className="me-compass-needle" style={{ transform: `rotate(${qiblaDirection ?? 0}deg)` }}><Navigation size={42} fill="currentColor" /></div><div className="me-compass-center">الكعبة</div></div>
            </div>
            <div className="me-qibla-info"><span>زاوية القبلة من الشمال</span><strong>{qiblaDirection === null ? '— —' : `${qiblaDirection.toFixed(1)}°`}</strong><p>{coordinates ? `الموقع: ${coordinates.lat.toFixed(3)} ، ${coordinates.lon.toFixed(3)}` : 'اسمح بتحديد موقعك لحساب الاتجاه بدقة.'}</p><button onClick={locateQibla} disabled={qiblaLoading}>{qiblaLoading ? 'جارٍ تحديد الموقع...' : <><MapPin size={16} /> تحديد موقعي وحساب القبلة</>}</button>{qiblaError && <small className="me-qibla-error" role="alert">{qiblaError}</small>}</div>
          </div>
          <div className="me-source-caption">الزاوية محسوبة من الشمال الحقيقي؛ طابق أعلى الهاتف مع الشمال قبل اتباع السهم. لا يُطلب موقعك إلا عند الضغط على زر التحديد، ولا نحفظ الإحداثيات.</div><div className="me-source-caption">مصدر الحساب: <SourceLink href="https://aladhan.com/qibla-api">خدمة القبلة من AlAdhan</SourceLink>.</div>
        </div>
      )}

      {section === 'sciences' && (
        <div className="me-detail-view">
          <div className="me-detail-heading"><span className="me-section-kicker">مسارات المعرفة</span><h1>علوم إسلامية</h1><p>مداخل منظمة إلى أبواب العلم، مع إحالة القارئ إلى مراجع متخصصة.</p></div>
          <div className="me-knowledge-grid">{knowledgeCards.map(item => { const Icon = item.icon; return <a className="me-knowledge-card" href={item.href} target="_blank" rel="noreferrer" key={item.title}><span><Icon size={23} /></span><strong>{item.title}</strong><small>{item.detail}</small><ArrowUpLeft size={16} /></a> })}</div>
          <div className="me-knowledge-foot"><Library size={18} /><div><strong>مكتبة موثوقة ومتدرجة</strong><p>يمكن إضافة السيرة وقصص الأنبياء وأسماء الله الحسنى والتقويم الهجري في وحدات مستقلة، مع مراجعة مصادر كل مادة قبل إدراج نصوصها.</p></div></div>
        </div>
      )}

      <footer className="me-footer"><span>موسوعة المسلم</span><span>علمٌ موثّق · تصميمٌ هادئ · تجربةٌ قريبة</span></footer>
    </section>
  )
}
