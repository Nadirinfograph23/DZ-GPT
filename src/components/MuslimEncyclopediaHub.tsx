import { useState } from 'react'
import {
  ArrowUpLeft, BookMarked, BookOpen, Compass,
  Feather, Landmark, Library, MapPin, MoonStar,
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

type LibraryEntry = { title: string; text: string; source: string; note?: string; category?: string }
const hadithLibrary: LibraryEntry[] = [
{title:'إنما الأعمال بالنيات',text:'إنما الأعمال بالنيات، وإنما لكل امرئ ما نوى، فمن كانت هجرته إلى دنيا يصيبها أو إلى امرأة ينكحها فهجرته إلى ما هاجر إليه.',source:'صحيح البخاري، حديث 1؛ وصحيح مسلم، حديث 1907',category:'الإخلاص'},
{title:'الدين النصيحة',text:'الدين النصيحة. قلنا: لمن؟ قال: لله، ولكتابه، ولرسوله، ولأئمة المسلمين وعامتهم.',source:'صحيح مسلم، حديث 55',category:'النصيحة'},
{title:'حب الخير للناس',text:'لا يؤمن أحدكم حتى يحب لأخيه ما يحب لنفسه.',source:'صحيح البخاري، حديث 13؛ وصحيح مسلم، حديث 45',category:'الأخلاق'},
{title:'الكلمة الطيبة',text:'من كان يؤمن بالله واليوم الآخر فليقل خيراً أو ليصمت.',source:'صحيح البخاري، حديث 6018؛ وصحيح مسلم، حديث 47',category:'الأخلاق'},
{title:'يسروا ولا تعسروا',text:'يسروا ولا تعسروا، وبشروا ولا تنفروا.',source:'صحيح البخاري، حديث 69؛ وصحيح مسلم، حديث 1734',category:'الدعوة'},
{title:'من حسن إسلام المرء',text:'من حسن إسلام المرء تركه ما لا يعنيه.',source:'جامع الترمذي، حديث 2317',note:'يُعرض النص ومرجعه دون إضافة حكم غير متحقق منه.',category:'الآداب'},
{title:'الراحمون يرحمهم الرحمن',text:'الراحمون يرحمهم الرحمن، ارحموا من في الأرض يرحمكم من في السماء.',source:'سنن أبي داود، حديث 4941؛ جامع الترمذي، حديث 1924',category:'الرحمة'},
{title:'لا تغضب',text:'أن رجلاً قال للنبي ﷺ: أوصني. قال: لا تغضب. فردد مراراً، قال: لا تغضب.',source:'صحيح البخاري، حديث 6116',category:'تهذيب النفس'}]
const adhkarLibrary: LibraryEntry[] = [
{title:'ذكر الاستيقاظ',text:'الحمد لله الذي أحيانا بعدما أماتنا وإليه النشور.',source:'صحيح البخاري، حديث 6312',category:'الصباح',note:'مرة واحدة عند الاستيقاظ.'},
{title:'ذكر دخول المسجد',text:'اللهم افتح لي أبواب رحمتك.',source:'صحيح مسلم، حديث 713',category:'المسجد',note:'عند دخول المسجد.'},
{title:'ذكر الخروج من المسجد',text:'اللهم إني أسألك من فضلك.',source:'صحيح مسلم، حديث 713',category:'المسجد',note:'عند الخروج من المسجد.'},
{title:'ذكر قبل النوم',text:'باسمك اللهم أموت وأحيا.',source:'صحيح البخاري، حديث 6324',category:'المساء',note:'عند الاضطجاع للنوم.'},
{title:'ذكر الطعام',text:'بسم الله.',source:'صحيح البخاري، حديث 5376؛ وصحيح مسلم، حديث 2022',category:'الطعام',note:'يقال في بداية الطعام.'},
{title:'التسبيح والتحميد والتكبير بعد الصلاة',text:'سبحان الله، والحمد لله، والله أكبر.',source:'صحيح مسلم، حديث 595',category:'بعد الصلاة',note:'وردت صيغ صحيحة متعددة؛ لا تختزل الروايات في صيغة واحدة.'},
{title:'سيد الاستغفار',text:'اللهم أنت ربي لا إله إلا أنت، خلقتني وأنا عبدك، وأنا على عهدك ووعدك ما استطعت، أعوذ بك من شر ما صنعت، أبوء لك بنعمتك علي، وأبوء بذنبي، فاغفر لي؛ فإنه لا يغفر الذنوب إلا أنت.',source:'صحيح البخاري، حديث 6306',category:'الاستغفار',note:'يقال صباحاً ومساءً.'},
{title:'دعاء الكرب',text:'لا إله إلا الله العظيم الحليم، لا إله إلا الله رب العرش العظيم، لا إله إلا الله رب السماوات ورب الأرض ورب العرش الكريم.',source:'صحيح البخاري، حديث 6346؛ وصحيح مسلم، حديث 2730',category:'الدعاء',note:'من الأدعية الواردة عند الكرب.'}]
const nawawiLibrary: LibraryEntry[] = [
{title:'الحديث الأول: الأعمال بالنيات',text:hadithLibrary[0].text,source:hadithLibrary[0].source,category:'الأربعون النووية'},
{title:'الحديث الثاني: مراتب الدين',text:'حديث جبريل في الإسلام والإيمان والإحسان وأشراط الساعة.',source:'صحيح مسلم، حديث 8',note:'عرض تعريفي؛ لم يُدرج المتن الكامل في هذه النسخة.',category:'الأربعون النووية'},
{title:'الحديث الثالث: بني الإسلام على خمس',text:'بني الإسلام على خمس: شهادة أن لا إله إلا الله وأن محمداً رسول الله، وإقام الصلاة، وإيتاء الزكاة، والحج، وصوم رمضان.',source:'صحيح البخاري، حديث 8؛ وصحيح مسلم، حديث 16',category:'الأربعون النووية'},
{title:'الحديث الرابع: مراحل خلق الإنسان',text:'إن أحدكم يجمع خلقه في بطن أمه أربعين يوماً، ثم يكون علقة مثل ذلك، ثم يكون مضغة مثل ذلك...',source:'صحيح البخاري، حديث 3208؛ وصحيح مسلم، حديث 2643',note:'مقتطف وليس المتن الكامل.',category:'الأربعون النووية'},
{title:'الحديث الخامس: النهي عن الابتداع',text:'من أحدث في أمرنا هذا ما ليس منه فهو رد.',source:'صحيح البخاري، حديث 2697؛ وصحيح مسلم، حديث 1718',category:'الأربعون النووية'}]
const qudsiLibrary: LibraryEntry[] = [
{title:'تحريم الظلم',text:'يا عبادي، إني حرمت الظلم على نفسي، وجعلته بينكم محرماً، فلا تظالموا...',source:'صحيح مسلم، حديث 2577',note:'مطلع من حديث قدسي طويل.'},
{title:'أنا عند ظن عبدي بي',text:'قال الله تعالى: أنا عند ظن عبدي بي، وأنا معه إذا ذكرني...',source:'صحيح البخاري، حديث 7405؛ وصحيح مسلم، حديث 2675',note:'مطلع من حديث قدسي طويل.'},
{title:'فضل التقرب إلى الله',text:'وما تقرب إلي عبدي بشيء أحب إلي مما افترضت عليه، وما يزال عبدي يتقرب إلي بالنوافل حتى أحبه...',source:'صحيح البخاري، حديث 6502',note:'مطلع من حديث قدسي طويل.'}]
const knowledgeCards = [
{title:'العقيدة',detail:'أصول الإيمان ومعاني التوحيد',text:'تتناول العقيدة أركان الإيمان الستة: الإيمان بالله وملائكته وكتبه ورسله واليوم الآخر والقدر خيره وشره. ويُتعلم هذا الباب بالرجوع إلى النصوص المحكمة وفهم أهل العلم، مع تجنب التسرع في الأحكام.'},
{title:'الفقه والعبادات',detail:'أحكام الطهارة والصلاة والصيام والزكاة',text:'الفقه هو معرفة الأحكام الشرعية العملية من أدلتها. رتّب تعلمك على أبواب الطهارة والصلاة والصيام والزكاة والحج. قد تختلف بعض الفروع بين المذاهب المعتبرة؛ لذا ينبغي عرض الخلاف بأمانة.'},
{title:'الأخلاق والسلوك',detail:'الصدق والرحمة والأمانة وحسن المعاملة',text:'من جوامع الأخلاق: الصدق، والأمانة، والوفاء، والرحمة، وكف الأذى، وحفظ اللسان. يظهر أثر العبادة في السلوك اليومي وفي حقوق الناس.'},
{title:'السيرة النبوية',detail:'محطات من حياة النبي ﷺ',text:'تُدرس السيرة بترتيب زمني يبدأ بمكة قبل البعثة، ثم نزول الوحي والدعوة، فالهجرة إلى المدينة وبناء المجتمع، ثم المحطات اللاحقة حتى حجة الوداع. ينبغي التمييز بين الروايات الثابتة والأخبار المختلف في صحتها.'}]

export default function MuslimEncyclopediaHub({ section, onSectionChange }: Props) {
  const [hadithQuery, setHadithQuery] = useState('')
  const [selectedEntry, setSelectedEntry] = useState<LibraryEntry | null>(null)
  const [adhkarCounts, setAdhkarCounts] = useState<Record<string, number>>({})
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
        const toRad = (degrees: number) => degrees * Math.PI / 180
        const toDeg = (radians: number) => radians * 180 / Math.PI
        const kaabaLat = toRad(21.4225)
        const deltaLon = toRad(39.8262 - lon)
        const userLat = toRad(lat)
        const y = Math.sin(deltaLon)
        const x = Math.cos(userLat) * Math.tan(kaabaLat) - Math.sin(userLat) * Math.cos(deltaLon)
        const direction = (toDeg(Math.atan2(y, x)) + 360) % 360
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
          <div className="me-detail-heading"><span className="me-section-kicker">السنة النبوية</span><h1>مكتبة الحديث الشريف</h1><p>اقرأ النصوص المختارة وابحث فيها داخل موسوعة المسلم دون مغادرة الصفحة.</p></div>
          <div className="me-search-card"><Search size={18}/><input value={hadithQuery} onChange={e=>setHadithQuery(e.target.value)} placeholder="ابحث في نص الحديث أو عنوانه أو مصدره..."/></div>
          <div className="me-collection-grid">{hadithLibrary.filter(item=>!hadithQuery.trim()||(item.title+item.text+item.source+(item.category||'')).includes(hadithQuery.trim())).map((item,index)=><button type="button" className="me-book-card" key={item.title} onClick={()=>setSelectedEntry(item)}><span className={`me-book-seal me-seal-${index%4}`}>{index+1}</span><span className="me-book-meta"><small>{item.category}</small><strong>{item.title}</strong><em>{item.source}</em></span><ArrowUpLeft size={16}/></button>)}</div>
          {selectedEntry&&<article className="me-reading-card"><button className="me-reading-close" onClick={()=>setSelectedEntry(null)}>إغلاق</button><span className="me-section-kicker">نص الحديث</span><h2>{selectedEntry.title}</h2><p className="me-reading-text">{selectedEntry.text}</p><small>المرجع: {selectedEntry.source}</small>{selectedEntry.note&&<p>{selectedEntry.note}</p>}</article>}
          <div className="me-source-notice"><ShieldCheck size={17}/><div><strong>منهج التوثيق</strong><p>مكتبة داخلية أولية من نصوص منتقاة ومراجعها. البحث محلي في المحتوى المضمّن، ولا ندّعي أنها تضم جميع روايات كتب السنة.</p></div></div>
        </div>
      )}
      {section === 'takhrij' && (
        <div className="me-detail-view">
          <div className="me-detail-heading"><span className="me-section-kicker">التحقق العلمي</span><h1>التخريج والشرح</h1><p>ابحث في الروايات المضمّنة لعرض المرجع وبياناتها داخل الموقع.</p></div>
          <div className="me-search-card"><Search size={18}/><input value={hadithQuery} onChange={e=>setHadithQuery(e.target.value)} placeholder="اكتب كلمة من الحديث أو عنوانه..."/></div>
          <div className="me-takhrij-panel"><div className="me-takhrij-mark"><ScrollText size={28}/></div><h2>نتائج البحث الداخلي</h2>
          {hadithLibrary.filter(item=>hadithQuery.trim()&&(item.title+item.text+item.source).includes(hadithQuery.trim())).map(item=><button className="me-result-row" key={item.title} onClick={()=>setSelectedEntry(item)}><strong>{item.title}</strong><span>{item.source}</span></button>)}
          {!hadithQuery.trim()&&<p>اكتب عبارة للبحث في النصوص المتاحة محلياً.</p>}
          {hadithQuery.trim()&&!hadithLibrary.some(item=>(item.title+item.text+item.source).includes(hadithQuery.trim()))&&<p>لا توجد نتيجة في المكتبة الحالية. لا يعني ذلك عدم وجود الحديث في المصادر الأخرى.</p>}</div>
          {selectedEntry&&<article className="me-reading-card"><button className="me-reading-close" onClick={()=>setSelectedEntry(null)}>إغلاق</button><h2>{selectedEntry.title}</h2><p className="me-reading-text">{selectedEntry.text}</p><small>المرجع: {selectedEntry.source}</small></article>}
        </div>
      )}
      {section === 'hisn' && (
        <div className="me-detail-view">
          <div className="me-detail-heading"><span className="me-section-kicker">الذكر والدعاء</span><h1>حصن المسلم</h1><p>أذكار مختارة مع نصوصها ومواضعها ومراجعها، داخل الموقع.</p></div>
          <div className="me-hisn-grid">{adhkarLibrary.map(item=><article className="me-hisn-item me-hisn-entry" key={item.title}><span><Sun size={20}/></span><strong>{item.title}</strong><small>{item.note}</small><p className="me-adhkar-text">{item.text}</p><small>المرجع: {item.source}</small><div className="me-adhkar-counter"><button onClick={()=>setAdhkarCounts(prev=>({...prev,[item.title]:Math.max(0,(prev[item.title]||0)-1)}))}>−</button><b>{adhkarCounts[item.title]||0}</b><button onClick={()=>setAdhkarCounts(prev=>({...prev,[item.title]:(prev[item.title]||0)+1}))}>+</button><button onClick={()=>setAdhkarCounts(prev=>({...prev,[item.title]:0}))}>إعادة</button></div></article>)}</div>
        </div>
      )}
      {section === 'nawawi' && (
        <div className="me-detail-view">
          <div className="me-detail-heading"><span className="me-section-kicker">جوامع الكلم</span><h1>الأربعون النووية</h1><p>متون مختارة من أبواب الأربعين، مع إظهار المرجع وحالة اكتمال النص.</p></div>
          <div className="me-collection-grid">{nawawiLibrary.map((item,index)=><button className="me-book-card" key={item.title} onClick={()=>setSelectedEntry(item)}><span className={`me-book-seal me-seal-${index%4}`}>{index+1}</span><span className="me-book-meta"><small>الإمام النووي</small><strong>{item.title}</strong><em>{item.source}</em></span><ArrowUpLeft size={16}/></button>)}</div>
          {selectedEntry&&<article className="me-reading-card"><button className="me-reading-close" onClick={()=>setSelectedEntry(null)}>إغلاق</button><h2>{selectedEntry.title}</h2><p className="me-reading-text">{selectedEntry.text}</p><small>المرجع: {selectedEntry.source}</small>{selectedEntry.note&&<p>{selectedEntry.note}</p>}</article>}
          <div className="me-source-notice"><ShieldCheck size={17}/><div><strong>حالة المحتوى</strong><p>المعروض حالياً مجموعة أولية من خمسة أحاديث، وبعضها مقتطف أو تعريف لا متن كامل. لن نعرضها على أنها الأربعون كاملة حتى استكمال النصوص ومراجعتها.</p></div></div>
        </div>
      )}
      {section === 'qudsi' && (
        <div className="me-detail-view">
          <div className="me-detail-heading"><span className="me-section-kicker">حديث رباني</span><h1>الأحاديث القدسية</h1><p>نصوص مختارة تُقرأ داخل الموسوعة مع بيان المرجع والتنبيه إلى الاقتطاع.</p></div>
          <div className="me-collection-grid">{qudsiLibrary.map((item,index)=><button className="me-book-card" key={item.title} onClick={()=>setSelectedEntry(item)}><span className={`me-book-seal me-seal-${index%4}`}>۞</span><span className="me-book-meta"><small>حديث قدسي</small><strong>{item.title}</strong><em>{item.source}</em></span><ArrowUpLeft size={16}/></button>)}</div>
          {selectedEntry&&<article className="me-reading-card"><button className="me-reading-close" onClick={()=>setSelectedEntry(null)}>إغلاق</button><h2>{selectedEntry.title}</h2><p className="me-reading-text">{selectedEntry.text}</p><small>المرجع: {selectedEntry.source}</small>{selectedEntry.note&&<p>{selectedEntry.note}</p>}</article>}
        </div>
      )}
      {section === 'sciences' && (
        <div className="me-detail-view">
          <div className="me-detail-heading"><span className="me-section-kicker">مسارات المعرفة</span><h1>علوم إسلامية</h1><p>مقالات تمهيدية تُقرأ بالكامل داخل الموسوعة.</p></div>
          <div className="me-knowledge-grid">{knowledgeCards.map((item,index)=><button type="button" className="me-knowledge-card" key={item.title} onClick={()=>setSelectedEntry({title:item.title,text:item.text,source:'مادة تعليمية تمهيدية داخل موسوعة المسلم'})}><span>{index+1}</span><strong>{item.title}</strong><small>{item.detail}</small><ArrowUpLeft size={16}/></button>)}</div>
          {selectedEntry&&<article className="me-reading-card"><button className="me-reading-close" onClick={()=>setSelectedEntry(null)}>إغلاق</button><h2>{selectedEntry.title}</h2><p className="me-reading-text">{selectedEntry.text}</p><small>{selectedEntry.source}</small></article>}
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
          <div className="me-source-caption">الزاوية محسوبة محلياً من إحداثيات موقعك إلى الكعبة المشرفة، دون إرسال موقعك إلى خدمة خارجية. طابق أعلى الهاتف مع الشمال الحقيقي قبل اتباع السهم.</div>
        </div>
      )}

      {section === 'sciences' && (
        <div className="me-detail-view">
          <div className="me-detail-heading"><span className="me-section-kicker">مسارات المعرفة</span><h1>علوم إسلامية</h1><p>مقالات تمهيدية تُقرأ بالكامل داخل الموسوعة.</p></div>
          <div className="me-knowledge-grid">{knowledgeCards.map((item,index)=><button type="button" className="me-knowledge-card" key={item.title} onClick={()=>setSelectedEntry({title:item.title,text:item.text,source:'مادة تعليمية تمهيدية داخل موسوعة المسلم'})}><span>{index+1}</span><strong>{item.title}</strong><small>{item.detail}</small><ArrowUpLeft size={16}/></button>)}</div>
          {selectedEntry&&<article className="me-reading-card"><button className="me-reading-close" onClick={()=>setSelectedEntry(null)}>إغلاق</button><h2>{selectedEntry.title}</h2><p className="me-reading-text">{selectedEntry.text}</p><small>{selectedEntry.source}</small></article>}
        </div>
      )}

      <footer className="me-footer"><span>موسوعة المسلم</span><span>علمٌ موثّق · تصميمٌ هادئ · تجربةٌ قريبة</span></footer>
    </section>
  )
}
