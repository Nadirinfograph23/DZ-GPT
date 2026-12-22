import { useEffect, useMemo, useRef, useState } from 'react'
import { getFawazBook, getFawazBooks } from '../api/fawazProvider'
import { getAhmedBook, NINE_BOOKS } from '../api/ahmedBasetProvider'
import { filterHadith } from '../utils/searchHadith'
import type { HadithRecord } from '../utils/normalizeHadith'

type Provider = 'fawaz' | 'ahmed'
type BookOption = { id: string; name: string; edition?: any }

export default function HadithLibrary() {
  const [provider, setProvider] = useState<Provider>('fawaz')
  const [books, setBooks] = useState<BookOption[]>([])
  const [bookId, setBookId] = useState('')
  const [records, setRecords] = useState<HadithRecord[]>([])
  const [query, setQuery] = useState('')
  const [chapterId, setChapterId] = useState('')
  const [grade, setGrade] = useState('')
  const [selected, setSelected] = useState<HadithRecord | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [retryKey, setRetryKey] = useState(0)
  const detailRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    let active = true
    setLoading(true); setError('')
    const load = provider === 'fawaz'
      ? getFawazBooks().then(items => items.map(item => ({ id: item.book, name: ({ bukhari: 'صحيح البخاري', muslim: 'صحيح مسلم', abudawud: 'سنن أبي داود', tirmidhi: 'جامع الترمذي', nasai: 'سنن النسائي', ibnmajah: 'سنن ابن ماجه', malik: 'موطأ مالك', ahmad: 'مسند أحمد', darimi: 'سنن الدارمي' } as Record<string, string>)[item.book] || 'كتاب السنة', edition: item })))
      : Promise.resolve(NINE_BOOKS.map(item => ({ id: item.id, name: item.name })))
    load.then(items => {
      if (!active) return
      const unique = items.filter((item, index, all) => all.findIndex(other => other.id === item.id) === index)
      setBooks(unique); setBookId(unique[0]?.id || '')
    }).catch(reason => active && setError(reason instanceof Error ? reason.message : 'تعذر تحميل قائمة الكتب.'))
      .finally(() => active && setLoading(false))
    return () => { active = false }
  }, [provider, retryKey])

  useEffect(() => {
    if (!bookId) return
    let active = true
    setLoading(true); setError(''); setRecords([]); setSelected(null); setChapterId(''); setGrade('')
    const book = books.find(item => item.id === bookId)
    const request = provider === 'fawaz' && book?.edition
      ? getFawazBook(book.edition)
      : getAhmedBook(bookId)
    request.then(items => { if (active) setRecords(items) })
      .catch(reason => active && setError(reason instanceof Error ? reason.message : 'تعذر تحميل أحاديث الكتاب.'))
      .finally(() => active && setLoading(false))
    return () => { active = false }
  }, [provider, bookId, books, retryKey])

  const chapters = useMemo(() => {
    const values = new Map<string, string>()
    records.forEach(item => { if (item.chapterId) values.set(item.chapterId, item.chapterName || `الباب ${item.chapterId}`) })
    return [...values.entries()].sort((a, b) => Number(a[0]) - Number(b[0]))
  }, [records])
  const grades = useMemo(() => [...new Set(records.map(item => item.grade).filter(Boolean))], [records])
  const results = useMemo(() => filterHadith(records, { query, chapterId, grade }), [records, query, chapterId, grade])
  const openRecord = (item: HadithRecord) => {
    setSelected(item)
    window.setTimeout(() => detailRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 0)
  }

  return <div className="me-hadith-library" dir="rtl">
    <div className="me-hadith-toolbar">
      <label>مصدر البيانات<select value={provider} onChange={event => setProvider(event.target.value as Provider)}><option value="fawaz">المصدر الأساسي — فواز أحمد</option><option value="ahmed">المصدر الثانوي — أحمد بسيط</option></select></label>
      <label>الكتاب<select value={bookId} onChange={event => setBookId(event.target.value)}>{books.map(book => <option key={book.id} value={book.id}>{book.name}</option>)}</select></label>
      <label>الباب<select value={chapterId} onChange={event => setChapterId(event.target.value)}><option value="">كل الأبواب</option>{chapters.map(([id, name]) => <option key={id} value={id}>{name}</option>)}</select></label>
      <label>درجة الحديث<select value={grade} onChange={event => setGrade(event.target.value)}><option value="">كل الدرجات المتاحة</option>{grades.map(value => <option key={value} value={value}>{value}</option>)}</select></label>
    </div>
    <div className="me-hadith-search"><input value={query} onChange={event => setQuery(event.target.value)} placeholder="ابحث في المتن أو السند أو الراوي أو رقم الحديث..." aria-label="البحث في الأحاديث" /></div>
    {loading && <div className="me-hadith-state" role="status">جارٍ تحميل بيانات الأحاديث...</div>}
    {error && <div className="me-hadith-error" role="alert">{error}<button type="button" onClick={() => setRetryKey(value => value + 1)}>إعادة المحاولة</button></div>}
    {!loading && !error && <p className="me-hadith-count">عدد النتائج: {results.length.toLocaleString('ar')} من {records.length.toLocaleString('ar')} حديث</p>}
    {selected && <article ref={detailRef} className="me-reading-card me-hadith-reader" aria-live="polite">
      <button type="button" className="me-reading-close" onClick={() => setSelected(null)}>إغلاق</button>
      <span className="me-section-kicker">نص الحديث الكامل حسب المصدر</span>
      <h2>{selected.bookName} — الحديث رقم {selected.number}</h2>
      {selected.chapterName && <p><strong>الباب:</strong> {selected.chapterName}</p>}
      {selected.sanad && <p><strong>السند:</strong> {selected.sanad}</p>}
      <p className="me-reading-text">{selected.text}</p>
      {selected.narrator && <p><strong>الراوي:</strong> {selected.narrator}</p>}
      <p><strong>الدرجة:</strong> {selected.grade || 'غير متوفرة في بيانات هذا السجل'}</p>
      <small>المصدر: {selected.source === 'fawaz' ? 'المصدر الأساسي للأحاديث' : 'المصدر الثانوي للكتب التسعة'}</small>
    </article>}
    {!loading && !error && <div className="me-hadith-results">{results.slice(0, 120).map(item => <button type="button" key={item.id} className={selected?.id === item.id ? 'is-selected' : ''} onClick={() => openRecord(item)}>
      <span className="me-hadith-result-meta">{item.bookName} · رقم {item.number}{item.chapterName ? ` · ${item.chapterName}` : ''}</span>
      <span className="me-hadith-result-text">{item.text}</span>
      {item.grade && <small>{item.grade}</small>}
    </button>)}</div>}
    {!loading && !error && results.length > 120 && <p className="me-hadith-count">تُعرض أول 120 نتيجة لتسهيل التصفح؛ استخدم البحث لتضييق النتائج.</p>}
    {!loading && !error && results.length === 0 && <div className="me-hadith-state">لا توجد نتائج مطابقة للفلاتر الحالية.</div>}
    <p className="me-hadith-disclaimer">تُعرض درجة الحديث والسند فقط إذا وردت في بيانات المصدر. في المصدر الثانوي قد يكون السند والمتن مدمجين في النص العربي، لذلك نعرضهما كما وردا دون فصل تخميني.</p>
  </div>
}
