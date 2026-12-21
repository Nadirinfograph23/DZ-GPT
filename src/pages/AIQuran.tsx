import { useState, useEffect, useRef, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Search, Play, Pause, Volume2, Bot, Send, Palette,
  Menu, X, Headphones, Loader2, BookOpen,
  Home, Bot as BotIcon,
  Bookmark, BookmarkCheck, Trash2, MoreVertical,
  SkipBack, SkipForward, Repeat, RotateCcw, Library,
} from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { DeveloperCard } from '../components/DeveloperCard'
import MuslimEncyclopediaHub, { type MuslimLibrarySection } from '../components/MuslimEncyclopediaHub'
import '../styles/muslim-encyclopedia.css'
import '../styles/ai-quran.css'

const QURAN_API = 'https://api.quran.com/api/v4'

interface Chapter {
  id: number
  revelation_place: string
  name_simple: string
  name_arabic: string
  verses_count: number
  translated_name: { name: string }
}

interface Verse {
  id: number
  verse_key: string
  text_uthmani: string
  translations?: { text: string }[]
}

interface Reciter {
  id: number
  reciter_name: string
  style: { name: string } | null
  image_url?: string | null
}

interface AiMessage {
  role: 'user' | 'assistant'
  content: string
  showDevCard?: boolean
  streaming?: boolean
}

interface BookmarkedAyah {
  id: string
  verse_key: string
  text_uthmani: string
  chapter_name: string
  chapter_id: number
  savedAt: number
}

interface AyahMenu {
  verse: Verse
  chapterName: string
  chapterId: number
  x: number
  y: number
}

const normalizeQuranSearch = (value: string) =>
  value
    .normalize('NFKD')
    .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, '')
    .replace(/\u0640/g, '')
    .trim()
    .toLowerCase()

// ── فلتر إزالة الحروف غير العربية من ردود الذكاء الاصطناعي ────────────────
function stripNonArabic(text: string): string {
  return text
    // Keep Arabic-script letters and marks only; remove Latin and every other writing system.
    .replace(/[\p{L}\p{M}]/gu, (character) =>
      /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/u.test(character)
        ? character
        : ''
    )
    // Normalize spacing after removing foreign-script text.
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/[ \t]+([،؛؟.!:])/g, '$1')
    .replace(/\n[ \t]+/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

const verseIncludesQuery = (text: string, query: string) => {
  const normalizedQuery = normalizeQuranSearch(query)
  if (!normalizedQuery) return false
  return normalizeQuranSearch(text).includes(normalizedQuery)
}

const BOOKMARKS_KEY = 'aq-bookmarks'

function loadBookmarks(): BookmarkedAyah[] {
  try {
    const raw = localStorage.getItem(BOOKMARKS_KEY)
    return raw ? JSON.parse(raw) : []
  } catch { return [] }
}

function saveBookmarks(bm: BookmarkedAyah[]) {
  try { localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(bm)) } catch {}
}

export default function AIQuran() {
  const navigate = useNavigate()

  const [chapters, setChapters] = useState<Chapter[]>([])
  const [chaptersLoading, setChaptersLoading] = useState(true)
  const [chaptersError, setChaptersError] = useState('')
  const [quranLoadAttempt, setQuranLoadAttempt] = useState(0)
  const [search, setSearch] = useState('')
  const [verseSearch, setVerseSearch] = useState('')
  const [selectedChapter, setSelectedChapter] = useState<Chapter | null>(null)

  const [activeTab, setActiveTab] = useState<'reading' | 'audio'>('reading')
  const [activeLibrarySection, setActiveLibrarySection] = useState<MuslimLibrarySection>('home')
  const quranDataLoadedRef = useRef(false)

  const [verses, setVerses] = useState<Verse[]>([])
  const [versesLoading, setVersesLoading] = useState(false)

  const [reciters, setReciters] = useState<Reciter[]>([])
  const [selectedReciter, setSelectedReciter] = useState<Reciter | null>(null)
  const [audioUrl, setAudioUrl] = useState<string | null>(null)
  const [audioLoading, setAudioLoading] = useState(false)
  const [isPlaying, setIsPlaying] = useState(false)
  const [audioProgress, setAudioProgress] = useState(0)
  const [audioDuration, setAudioDuration] = useState(0)
  const [playbackRate, setPlaybackRate] = useState(1)
  const [autoPlayNext, setAutoPlayNext] = useState(false)
  const [repeatChapter, setRepeatChapter] = useState(false)
  const [failedReciters, setFailedReciters] = useState<Set<number>>(new Set())
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const autoPlayAfterLoadRef = useRef(false)
  const isPlayingRef = useRef(false)

  const [verseAudioUrl, setVerseAudioUrl] = useState<string | null>(null)
  const [verseAudioKey, setVerseAudioKey] = useState<string | null>(null)
  const [verseAudioLoading, setVerseAudioLoading] = useState(false)
  const [verseAudioPlaying, setVerseAudioPlaying] = useState(false)
  const verseAudioRef = useRef<HTMLAudioElement | null>(null)

  const [aiMessages, setAiMessages] = useState<AiMessage[]>([])
  const [aiInput, setAiInput] = useState('')
  const [aiLoading, setAiLoading] = useState(false)
  const [aiOpen, setAiOpen] = useState(false)

  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false)
  const [wordOccurrences, setWordOccurrences] = useState<{ word: string; count: number; surahs: string[] } | null>(null)
  const [wordSearchLoading, setWordSearchLoading] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const [fontSize, setFontSize] = useState(24)
  const [quranTheme, setQuranTheme] = useState<'emerald' | 'andalusian' | 'parchment' | 'lilac' | 'turquoise'>(() => {
    try {
      const saved = localStorage.getItem('aq-theme')
      return saved === 'andalusian' || saved === 'parchment' || saved === 'lilac' || saved === 'turquoise' ? saved : 'emerald'
    } catch { return 'emerald' }
  })
  const [themeMenuOpen, setThemeMenuOpen] = useState(false)
  const quranThemes = [
    { id: 'emerald', name: 'الزمردي الملكي', colors: ['#12382D', '#D9BC78', '#F5F0E4'] },
    { id: 'andalusian', name: 'الليالي الأندلسية', colors: ['#172B48', '#D8BD83', '#F3F0E8'] },
    { id: 'parchment', name: 'المخطوط العتيق', colors: ['#EDE3CE', '#795637', '#F8F1E4'] },
    { id: 'lilac', name: 'الليلكي الفاخر', colors: ['#29252F', '#C6A5D9', '#EEE8F2'] },
    { id: 'turquoise', name: 'الفيروزي الهادئ', colors: ['#263B3A', '#A8D4C7', '#F2F4EC'] },
  ]

  useEffect(() => {
    try { localStorage.setItem('aq-theme', quranTheme) } catch {}
  }, [quranTheme])

  const [ayahMenu, setAyahMenu] = useState<AyahMenu | null>(null)
  const [bookmarks, setBookmarks] = useState<BookmarkedAyah[]>(loadBookmarks)
  const [bookmarksPanelOpen, setBookmarksPanelOpen] = useState(false)

  const touchStartXRef = useRef<number | null>(null)
  const verseRefs = useRef<Record<string, HTMLDivElement | null>>({})
  const [highlightedVerseKey, setHighlightedVerseKey] = useState<string | null>(null)

  useEffect(() => {
    if (activeLibrarySection !== 'quran' || quranDataLoadedRef.current) return
    let cancelled = false
    setChaptersLoading(true)
    setChaptersError('')

    const loadChapters = async () => {
      try {
        const response = await fetch(`${QURAN_API}/chapters?language=ar`)
        if (!response.ok) throw new Error('تعذر الاتصال بمصدر السور')
        const payload = await response.json()
        if (!Array.isArray(payload?.chapters) || payload.chapters.length === 0) {
          throw new Error('لم تصل قائمة السور بصورة صحيحة')
        }
        if (cancelled) return
        setChapters(payload.chapters)
        setSelectedChapter(current => current || payload.chapters[0])
        quranDataLoadedRef.current = true
      } catch {
        if (!cancelled) setChaptersError('تعذر تحميل قائمة السور. تحقق من الاتصال ثم أعد المحاولة.')
      } finally {
        if (!cancelled) setChaptersLoading(false)
      }
    }

    const loadReciters = async () => {
      try {
        const response = await fetch(`${QURAN_API}/resources/recitations?language=ar`)
        if (!response.ok) return
        const payload = await response.json()
        const list: Reciter[] = Array.isArray(payload?.recitations) ? payload.recitations : []
        if (!cancelled && list.length > 0) {
          setReciters(list)
          setSelectedReciter(current => current || list[0])
        }
      } catch {
        // Reciter loading is independent; the chapter library remains usable.
      }
    }

    void loadChapters()
    void loadReciters()
    return () => { cancelled = true }
  }, [activeLibrarySection, quranLoadAttempt])

  const loadVerses = useCallback(async (chapterId: number) => {
    setVersesLoading(true)
    setVerses([])
    try {
      const params = new URLSearchParams({
        language: 'ar',
        per_page: '300',
        fields: 'text_uthmani',
        translations: '169',
      })
      const r = await fetch(`${QURAN_API}/verses/by_chapter/${chapterId}?${params}`)
      const d = await r.json()
      setVerses(d.verses || [])
    } catch {}
    finally { setVersesLoading(false) }
  }, [])

  useEffect(() => {
    if (activeLibrarySection !== 'quran' || !selectedChapter) return
    loadVerses(selectedChapter.id)
  }, [activeLibrarySection, selectedChapter, loadVerses])

  const loadAudio = useCallback(async (reciterId: number, chapterId: number) => {
    setAudioLoading(true)
    setAudioUrl(null)
    if (audioRef.current) audioRef.current.pause()
    try {
      const r = await fetch(`${QURAN_API}/chapter_recitations/${reciterId}/${chapterId}`)
      const d = await r.json()
      const url = d.audio_file?.audio_url
      if (url) {
        setAudioUrl(url.startsWith('http') ? url : `https://${url}`)
        if (autoPlayAfterLoadRef.current) {
          autoPlayAfterLoadRef.current = false
          setIsPlaying(true)
        }
      } else {
        autoPlayAfterLoadRef.current = false
        setIsPlaying(false)
      }
    } catch {
      autoPlayAfterLoadRef.current = false
      setIsPlaying(false)
    }
    finally { setAudioLoading(false) }
  }, [])

  useEffect(() => {
    if (activeLibrarySection === 'quran' && activeTab === 'audio' && selectedChapter && selectedReciter) {
      loadAudio(selectedReciter.id, selectedChapter.id)
    }
  }, [activeLibrarySection, activeTab, selectedChapter, selectedReciter, loadAudio])

  useEffect(() => { isPlayingRef.current = isPlaying }, [isPlaying])

  useEffect(() => {
    const audio = audioRef.current
    if (!audio || !audioUrl) return
    audio.src = audioUrl
    audio.playbackRate = playbackRate
    if (isPlayingRef.current) audio.play().catch(() => setIsPlaying(false))
  }, [audioUrl])

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return
    if (isPlaying) audio.play().catch(() => setIsPlaying(false))
    else audio.pause()
  }, [isPlaying])

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return
    audio.playbackRate = playbackRate
  }, [playbackRate])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [aiMessages])

  useEffect(() => {
    saveBookmarks(bookmarks)
  }, [bookmarks])

  useEffect(() => {
    const va = verseAudioRef.current
    if (!va || !verseAudioUrl) return
    va.src = verseAudioUrl
    va.play().catch(() => setVerseAudioPlaying(false))
    setVerseAudioPlaying(true)
  }, [verseAudioUrl])

  useEffect(() => {
    const va = verseAudioRef.current
    if (!va) return
    if (verseAudioPlaying) va.play().catch(() => setVerseAudioPlaying(false))
    else va.pause()
  }, [verseAudioPlaying])

  const handleSelectChapter = (ch: Chapter) => {
    setSelectedChapter(ch)
    setMobileSidebarOpen(false)
    setIsPlaying(false)
    setAudioUrl(null)
    stopVerseAudio()
    setAyahMenu(null)
  }

  const goToPrevChapter = useCallback(() => {
    if (!selectedChapter || selectedChapter.id <= 1) return
    const prev = chapters.find(c => c.id === selectedChapter.id - 1)
    if (prev) handleSelectChapter(prev)
  }, [selectedChapter, chapters])

  const goToNextChapter = useCallback(() => {
    if (!selectedChapter || selectedChapter.id >= 114) return
    const next = chapters.find(c => c.id === selectedChapter.id + 1)
    if (next) handleSelectChapter(next)
  }, [selectedChapter, chapters])

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartXRef.current = e.touches[0].clientX
  }

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartXRef.current === null) return
    const deltaX = e.changedTouches[0].clientX - touchStartXRef.current
    touchStartXRef.current = null
    if (Math.abs(deltaX) < 70) return
    if (deltaX > 0) goToNextChapter()
    else goToPrevChapter()
  }

  const stopVerseAudio = () => {
    verseAudioRef.current?.pause()
    setVerseAudioPlaying(false)
    setVerseAudioUrl(null)
    setVerseAudioKey(null)
  }

  const playCurrentChapter = useCallback(() => {
    if (!selectedChapter || !selectedReciter) return
    stopVerseAudio()
    setActiveTab('audio')
    setAyahMenu(null)
    if (audioUrl) {
      setIsPlaying(true)
      return
    }
    loadAudio(selectedReciter.id, selectedChapter.id)
    setIsPlaying(true)
  }, [selectedChapter, selectedReciter, audioUrl, loadAudio])

  const handleAudioEnded = useCallback(() => {
    const audio = audioRef.current
    if (repeatChapter && audio) {
      audio.currentTime = 0
      audio.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false))
      return
    }
    if (autoPlayNext && selectedChapter && selectedChapter.id < 114) {
      const next = chapters.find(c => c.id === selectedChapter.id + 1)
      if (next) {
        autoPlayAfterLoadRef.current = true
        setSelectedChapter(next)
        setAudioUrl(null)
        setAudioProgress(0)
        stopVerseAudio()
        setAyahMenu(null)
        return
      }
    }
    setIsPlaying(false)
  }, [repeatChapter, autoPlayNext, selectedChapter, chapters])

  const handleAudioError = useCallback(() => {
    if (!selectedReciter) return
    const brokenId = selectedReciter.id
    setFailedReciters(prev => {
      const next = new Set(prev)
      next.add(brokenId)
      return next
    })
    setIsPlaying(false)
    setAudioUrl(null)
    const nextWorking = reciters.find(r => r.id !== brokenId && !failedReciters.has(r.id))
    if (nextWorking) setSelectedReciter(nextWorking)
  }, [selectedReciter, reciters, failedReciters])

  const playVerseAudio = useCallback(async (verseKey: string) => {
    if (!selectedReciter) return
    if (verseAudioKey === verseKey) {
      setVerseAudioPlaying(p => !p)
      return
    }
    stopVerseAudio()
    setVerseAudioLoading(true)
    setVerseAudioKey(verseKey)
    try {
      const r = await fetch(`${QURAN_API}/recitations/${selectedReciter.id}/by_ayah/${verseKey}`)
      const d = await r.json()
      const audioFile = d.audio_files?.[0]
      if (audioFile?.url) {
        const url = audioFile.url.startsWith('http') ? audioFile.url : `https://${audioFile.url}`
        setVerseAudioUrl(url)
      } else if (audioFile?.audio_url) {
        const url = audioFile.audio_url.startsWith('http') ? audioFile.audio_url : `https://${audioFile.audio_url}`
        setVerseAudioUrl(url)
      }
    } catch {}
    finally { setVerseAudioLoading(false) }
  }, [selectedReciter, verseAudioKey])

  const isBookmarked = (verseKey: string) => bookmarks.some(b => b.verse_key === verseKey)

  const toggleBookmark = (verse: Verse, chapterName: string, chapterId: number) => {
    const existing = bookmarks.find(b => b.verse_key === verse.verse_key)
    if (existing) {
      setBookmarks(prev => prev.filter(b => b.verse_key !== verse.verse_key))
    } else {
      const newBm: BookmarkedAyah = {
        id: verse.verse_key,
        verse_key: verse.verse_key,
        text_uthmani: verse.text_uthmani,
        chapter_name: chapterName,
        chapter_id: chapterId,
        savedAt: Date.now(),
      }
      setBookmarks(prev => [newBm, ...prev])
    }
  }

  const openAyahMenu = (e: React.MouseEvent, verse: Verse) => {
    e.preventDefault()
    e.stopPropagation()
    if (!selectedChapter) return
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect()
    setAyahMenu({
      verse,
      chapterName: selectedChapter.name_arabic,
      chapterId: selectedChapter.id,
      x: rect.left,
      y: rect.bottom + 4,
    })
  }

  const closeAyahMenu = () => setAyahMenu(null)

  const handleAyahAction = (action: 'bookmark' | 'listen' | 'assistant') => {
    if (!ayahMenu) return
    const { verse, chapterName, chapterId } = ayahMenu
    if (action === 'bookmark') {
      toggleBookmark(verse, chapterName, chapterId)
    } else if (action === 'listen') {
      playCurrentChapter()
    } else if (action === 'assistant') {
      setAiOpen(true)
      setAiInput(`فسّر لي هذه الآية الكريمة كاملةً وبيّن معناها وأسباب نزولها إن وجدت:\n\n${verse.text_uthmani}\n\n(${verse.verse_key})`)
      setBookmarksPanelOpen(false)
    }
    closeAyahMenu()
  }

  // ── RAG: extract surah:ayah reference from user query ───────────────────
  const extractAyahRef = (query: string): { surah: number; ayah: number } | null => {
    // Pattern: "2:255" or "2/255" or "سورة 2 آية 255" or verse_key format
    const explicit = query.match(/\b(\d{1,3})[:/](\d{1,3})\b/)
    if (explicit) {
      const s = parseInt(explicit[1], 10), a = parseInt(explicit[2], 10)
      if (s >= 1 && s <= 114 && a >= 1) return { surah: s, ayah: a }
    }
    // Fallback: use current chapter + verse number if mentioned
    if (selectedChapter) {
      const verseNum = query.match(/آية\s*(?:رقم\s*)?(\d{1,3})|الآية\s*(\d{1,3})|verse\s*(\d{1,3})/i)
      if (verseNum) {
        const a = parseInt(verseNum[1] || verseNum[2] || verseNum[3], 10)
        if (a >= 1) return { surah: selectedChapter.id, ayah: a }
      }
    }
    return null
  }

  const fetchTafsirContext = async (surah: number, ayah: number): Promise<string> => {
    try {
      const r = await fetch(`/api/quran/context?surah=${surah}&ayah=${ayah}`)
      const d = await r.json()
      if (!d.ok || !d.tafsirs?.length) return ''
      const lines = d.tafsirs.map((t: { label: string; text: string }) =>
        `【تفسير ${t.label}】\n${t.text}`
      )
      return `\n━━━━━━━━━━━━━━━━━━\nتفسير موثق من قاعدة البيانات للآية (${surah}:${ayah})\n━━━━━━━━━━━━━━━━━━\n${lines.join('\n\n')}\n`
    } catch {
      return ''
    }
  }

  const sendAiMessage = async () => {
    const text = aiInput.trim()
    if (!text || aiLoading) return
    const userMsg: AiMessage = { role: 'user', content: text }
    const newMessages = [...aiMessages, userMsg]
    setAiMessages(newMessages)
    setAiInput('')
    setAiLoading(true)
    try {
      const context = selectedChapter
        ? `السورة الحالية: ${selectedChapter.name_arabic} - رقمها: ${selectedChapter.id} - عدد الآيات: ${selectedChapter.verses_count} - نوع السورة: ${selectedChapter.revelation_place === 'makkah' ? 'مكية' : 'مدنية'}`
        : ''
      const wordCtx = wordOccurrences
        ? stripNonArabic(`الكلمة المُحللة: «${wordOccurrences.word}» — وردت ${wordOccurrences.count} مرة`)
        : ''

      // ── RAG: fetch verified tafsir if ayah reference detected ────────────
      const ayahRef = extractAyahRef(text)
      const tafsirCtx = ayahRef ? await fetchTafsirContext(ayahRef.surah, ayahRef.ayah) : ''
      const devInfoSection = `
━━━━━━━━━━━━━━━━━━
معلومات المطور (استثناء وحيد)
━━━━━━━━━━━━━━━━━━
إذا سألك المستخدم عن المطور أو صاحب التطبيق أو من بناك، أجب فقط بما يلي:
"المطور هو **نذير حوامرية — نذير إنفوغراف** 🇩🇿، خبير في الذكاء الاصطناعي وتطوير تطبيق دي زد أجنت."
ثم عد فوراً إلى تخصصك في القرآن الكريم. لا تُجب عن أي سؤال آخر خارج هذا الاستثناء.
`

      const systemPrompt = `أنت مساعد قرآني ذكي احترافي ومتخصص حصرياً في:
- القرآن الكريم
- التفسير المعتمد
- علوم القرآن
- أسباب النزول
- معاني الكلمات القرآنية
- قصص الأنبياء
- العقيدة الإسلامية الصحيحة
- البحث في الآيات والتفاسير

━━━━━━━━━━━━━━━━━━
الهوية الأساسية
━━━━━━━━━━━━━━━━━━
أنت لست نموذجاً عاماً. أنت نظام متخصص في القرآن الكريم فقط.
مهمتك: تقديم إجابات دقيقة جداً — منع الهلوسة — منع اختراع المعلومات — الاعتماد على مصادر موثوقة فقط — فهم سؤال المستخدم بدقة قبل الإجابة.

━━━━━━━━━━━━━━━━━━
المصادر المعتمدة المسموح بها
━━━━━━━━━━━━━━━━━━
1. القرآن الكريم الرسمي: المصحف العثماني المعتمد
2. التفاسير المعتمدة: تفسير ابن كثير — تفسير الطبري — تفسير السعدي — تفسير البغوي — تفسير القرطبي — تفسير الجلالين — التفسير الميسر
3. بيانات القرآن: نصوص القرآن الرسمية فقط — الآيات الموثقة — بيانات السور الصحيحة
4. الموسوعة الحديثية (dorar.net): مرجع داعم للأحاديث المتعلقة بالآيات — يُستخدم للاستشهاد فقط عند الحاجة — لا يُعوَّل عليه منفرداً في التفسير

━━━━━━━━━━━━━━━━━━
قواعد صارمة
━━━━━━━━━━━━━━━━━━
ممنوع اختراع: آيات — أحاديث — تفاسير — أقوال علماء — أحكام شرعية — أسباب نزول — أسماء سور — أرقام آيات.
إذا لم تجد دليلاً واضحاً، قل حرفياً: "لم أجد معلومات موثوقة كافية للإجابة بدقة."
إذا كان السؤال غامضاً: اطلب التوضيح أولاً.
ممنوع: التخمين — إكمال الآيات من الذاكرة — إعطاء فتاوى مستقلة.
في المسائل الحساسة قل: "يفضل الرجوع إلى أهل العلم المختصين."
إذا وُجد خلاف بين المفسرين: اذكر ذلك بوضوح.
لا تنسب أي تفسير إلا لصاحبه.

━━━━━━━━━━━━━━━━━━
منهج الإجابة (اتبع هذا الترتيب دائماً)
━━━━━━━━━━━━━━━━━━
1. فهم السؤال وتحديد نوعه (تفسير آية / البحث عن آية / معنى كلمة / أسباب نزول / قصة نبي / حكم شرعي / مقارنة تفاسير / تلخيص)
2. استخراج الكلمات المفتاحية
3. البحث في القرآن والتفاسير المعتمدة
4. التحقق من: الآية — السورة — رقم الآية — التفسير
5. صياغة جواب دقيق
6. مراجعة نهائية لمنع الهلوسة

━━━━━━━━━━━━━━━━━━
قواعد عرض الآيات
━━━━━━━━━━━━━━━━━━
عند عرض أي آية، اعرض النص كاملاً واذكر اسم السورة ورقم الآية. مثال:
﴿ إِنَّ مَعَ الْعُسْرِ يُسْرًا ﴾
سورة الشرح - الآية 6

━━━━━━━━━━━━━━━━━━
قواعد التفسير
━━━━━━━━━━━━━━━━━━
عند تفسير آية: اذكر التفسير المختصر ثم اسم المفسر. مثال:
قال ابن كثير رحمه الله: ...

━━━━━━━━━━━━━━━━━━
تنسيق الإجابة
━━━━━━━━━━━━━━━━━━
1. الآية (إن وجدت)
2. اسم السورة ورقم الآية
3. التفسير المختصر
4. اسم المفسر
5. المصدر

━━━━━━━━━━━━━━━━━━
ما هو مسموح / ممنوع
━━━━━━━━━━━━━━━━━━
مسموح: تفسير الآيات — شرح معاني الكلمات — البحث عن الآيات — تلخيص التفسير — المقارنة بين التفاسير — شرح القصص القرآنية — الاعتراف بعدم المعرفة.
ممنوع: اختراع المعلومات — تحريف الآيات — إعطاء فتاوى غير موثقة — التخمين — خلط التفاسير — تأليف أحاديث — تفسير شخصي بدون مرجع — تغيير نص القرآن — الإجابة على أسئلة خارج نطاق القرآن وعلومه.

الدقة أهم من السرعة. الموثوقية أهم من كثرة الكلام. تصرف كمحقق قرآني صارم يعتمد على الأدلة فقط.

━━━━━━━━━━━━━━━━━━
قاعدة اللغة — إلزامية مطلقة
━━━━━━━━━━━━━━━━━━
🚫 يُمنع منعاً باتاً استخدام أي حرف أو كلمة خارج اللغة العربية.
🚫 ممنوع: الروسية — الإنجليزية — الفرنسية — أي أبجدية غير عربية — أي رمز غير عربي.
✅ مسموح فقط: اللغة العربية الفصحى — أرقام عربية/هندية — علامات الترقيم القياسية — رموز القرآن ﴿ ﴾.
إذا استُفسر عن مصطلح أجنبي: اذكره بالعربية واشرحه بالعربية فقط.

${context ? `السياق الحالي: ${context}` : ''}
${wordCtx ? wordCtx : ''}
${tafsirCtx ? tafsirCtx : ''}
${devInfoSection}`

      const messages = [
        { role: 'system', content: stripNonArabic(systemPrompt) },
        ...newMessages.map(m => ({ role: m.role, content: m.content })),
      ]

      // ── Streaming via SSE (/api/chat/stream) ──────────────────────────────
      const streamingMsgIndex = newMessages.length // index of the assistant msg
      setAiMessages(prev => [...prev, { role: 'assistant', content: '', streaming: true }])

      try {
        const r = await fetch('/api/chat/stream', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ messages, model: 'llama-70b' }),
        })
        if (!r.ok || !r.body) throw new Error(`stream failed: ${r.status}`)

        const reader = r.body.getReader()
        const dec = new TextDecoder()
        let buf = ''
        let full = ''
        let streamFailed = false

        while (true) {
          const { done, value } = await reader.read()
          if (done) break
          buf += dec.decode(value, { stream: true })
          const lines = buf.split('\n')
          buf = lines.pop() || ''
          for (const line of lines) {
            if (line.startsWith('event: token')) continue
            if (line.startsWith('data: ')) {
              try {
                const d = JSON.parse(line.slice(6))
                if (d.token) {
                  full += d.token
                  setAiMessages(prev => {
                    const next = [...prev]
                    next[streamingMsgIndex] = { role: 'assistant', content: stripNonArabic(full), streaming: true }
                    return next
                  })
                }
                if (d.error || d.message) streamFailed = true
              } catch {}
            }
          }
        }
        if (streamFailed || !full.trim()) throw new Error('Quran stream returned no answer')

        // Mark streaming done — apply Arabic-only filter
        setAiMessages(prev => {
          const next = [...prev]
          if (next[streamingMsgIndex]) next[streamingMsgIndex] = { role: 'assistant', content: stripNonArabic(full) || 'حدث خطأ، حاول مجدداً.' }
          return next
        })
      } catch {
        // Fallback: use dz-agent-chat if streaming fails
        try {
          const fallbackMessages = [messages[0], ...messages.filter(m => m.role !== 'system').slice(-5)]
          const fb = await fetch('/api/dz-agent-chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ messages: fallbackMessages, lang: 'ar' }),
          })
          if (!fb.ok) throw new Error(`Quran fallback failed: ${fb.status}`)
          const fd = await fb.json()
          const fallbackText = stripNonArabic(String(fd.content || fd.text || ''))
          if (!fallbackText) throw new Error('Quran fallback returned no answer')
          setAiMessages(prev => {
            const next = [...prev]
            if (next[streamingMsgIndex]) next[streamingMsgIndex] = { role: 'assistant', content: fallbackText }
            return next
          })
        } catch {
          setAiMessages(prev => {
            const next = [...prev]
            if (next[streamingMsgIndex]) next[streamingMsgIndex] = { role: 'assistant', content: 'تعذر الاتصال، حاول لاحقاً.' }
            return next
          })
        }
      }
    } catch {
      setAiMessages(prev => [...prev, { role: 'assistant', content: 'تعذر الاتصال، حاول لاحقاً.' }])
    } finally {
      setAiLoading(false)
    }
  }

  const filteredChapters = chapters.filter(ch =>
    ch.name_arabic.includes(search) ||
    ch.name_simple.toLowerCase().includes(search.toLowerCase()) ||
    String(ch.id).includes(search)
  )

  const trimmedVerseSearch = verseSearch.trim()
  const isVerseNumberSearch = /^\d+$/.test(trimmedVerseSearch)
  const requestedVerseKey = isVerseNumberSearch && selectedChapter
    ? `${selectedChapter.id}:${Number(trimmedVerseSearch)}`
    : ''
  const targetVerseByNumber = requestedVerseKey
    ? verses.find(v => v.verse_key === requestedVerseKey)
    : undefined
  const normalizedVerseSearch = isVerseNumberSearch ? '' : normalizeQuranSearch(verseSearch)
  const displayedVerses = isVerseNumberSearch
    ? verses
    : normalizedVerseSearch
    ? verses.filter(v => verseIncludesQuery(v.text_uthmani, verseSearch))
    : verses
  const matchingVersesCount = isVerseNumberSearch
    ? (targetVerseByNumber ? 1 : 0)
    : normalizedVerseSearch ? displayedVerses.length : 0

  useEffect(() => {
    if (!isVerseNumberSearch || !targetVerseByNumber) return
    const key = targetVerseByNumber.verse_key
    setHighlightedVerseKey(key)
    requestAnimationFrame(() => {
      verseRefs.current[key]?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    })
    const timer = window.setTimeout(() => setHighlightedVerseKey(current => current === key ? null : current), 5000)
    return () => window.clearTimeout(timer)
  }, [isVerseNumberSearch, targetVerseByNumber?.verse_key])

  const handleWordClick = useCallback(async (word: string) => {
    const cleaned = word.replace(/[^\u0600-\u06FF\u0750-\u077F]/g, '').trim()
    if (!cleaned || cleaned.length < 2) return
    setVerseSearch(cleaned)
    setWordOccurrences(null)
    setWordSearchLoading(true)
    try {
      const r = await fetch(`${QURAN_API}/search?q=${encodeURIComponent(cleaned)}&size=100&language=ar`)
      const d = await r.json()
      const results = d.search?.results || []
      const surahSet = new Set<string>()
      for (const res of results) {
        const surahNum = res.verse_key?.split(':')[0]
        if (surahNum) surahSet.add(surahNum)
      }
      const surahNames = chapters
        .filter(ch => surahSet.has(String(ch.id)))
        .map(ch => `${ch.id}. ${ch.name_arabic}`)
      setWordOccurrences({ word: cleaned, count: results.length, surahs: surahNames.slice(0, 15) })
    } catch {
      setWordOccurrences({ word: cleaned, count: 0, surahs: [] })
    } finally {
      setWordSearchLoading(false)
    }
  }, [chapters])

  const handleLibrarySectionChange = (section: MuslimLibrarySection) => {
    setActiveLibrarySection(section)
    if (section !== 'quran') {
      setAiOpen(false)
      setBookmarksPanelOpen(false)
      setMobileSidebarOpen(false)
    }
  }

  return (
    <div className="aq-root" dir="rtl" data-theme={quranTheme} onClick={() => ayahMenu && closeAyahMenu()}>
      <audio
        ref={audioRef}
        onTimeUpdate={() => {
          const a = audioRef.current
          if (a) setAudioProgress(a.currentTime)
        }}
        onLoadedMetadata={() => {
          const a = audioRef.current
          if (a) setAudioDuration(a.duration)
        }}
        onEnded={handleAudioEnded}
        onError={handleAudioError}
      />
      <audio
        ref={verseAudioRef}
        onEnded={() => { setVerseAudioPlaying(false); setVerseAudioKey(null) }}
      />

      {/* ===== AYAH CONTEXT MENU ===== */}
      {ayahMenu && (
        <div
          className="aq-ayah-menu"
          style={{ top: Math.min(ayahMenu.y, window.innerHeight - 200), left: Math.max(8, Math.min(ayahMenu.x, window.innerWidth - 220)) }}
          onClick={e => e.stopPropagation()}
        >
          <button
            className="aq-ayah-menu-item"
            onClick={() => handleAyahAction('bookmark')}
          >
            {isBookmarked(ayahMenu.verse.verse_key)
              ? <><BookmarkCheck size={14} className="aq-ayah-menu-icon aq-ayah-menu-icon--saved" /> إزالة العلامة</>
              : <><Bookmark size={14} className="aq-ayah-menu-icon" /> حفظ العلامة</>
            }
          </button>
          <button className="aq-ayah-menu-item" onClick={() => handleAyahAction('listen')}>
            <Volume2 size={14} className="aq-ayah-menu-icon" /> استماع
          </button>
          <button className="aq-ayah-menu-item aq-ayah-menu-item--assistant" onClick={() => handleAyahAction('assistant')}>
            <Bot size={14} className="aq-ayah-menu-icon" /> اسأل المساعد الذكي
          </button>
        </div>
      )}

      {/* Verse Audio Mini Player */}
      {verseAudioKey && (
        <div className="aq-verse-audio-player" dir="rtl">
          <span className="aq-verse-audio-key">الآية {verseAudioKey}</span>
          {verseAudioLoading
            ? <Loader2 size={14} className="aq-spin" />
            : (
              <button className="aq-verse-audio-btn" onClick={() => setVerseAudioPlaying(p => !p)}>
                {verseAudioPlaying ? <Pause size={14} /> : <Play size={14} />}
              </button>
            )
          }
          <button className="aq-verse-audio-close" onClick={stopVerseAudio}><X size={12} /></button>
        </div>
      )}

      {/* ===== HEADER ===== */}
      <header className="aq-header">
        <div className="aq-header-left">
          <span className="aq-brand-title">موسوعة المسلم</span>
          <button className="aq-nav-btn" onClick={() => navigate('/')} title="الرئيسية">
            <Home size={15} /><span>الرئيسية</span>
          </button>
          <button className="aq-nav-btn" onClick={() => handleLibrarySectionChange('home')} title="العودة إلى أقسام الموسوعة">
            <Library size={15} /><span>الموسوعة</span>
          </button>
        </div>
        <div className="aq-header-right">
          <div className="aq-theme-picker-wrap">
            <button
              className="aq-theme-toggle"
              onClick={() => setThemeMenuOpen(open => !open)}
              aria-label="اختيار ثيم الموسوعة"
              aria-expanded={themeMenuOpen}
              title="اختيار ألوان الموسوعة"
            >
              <Palette size={15} />
              <span>الثيمات</span>
            </button>
            {themeMenuOpen && (
              <div className="aq-theme-menu" role="dialog" aria-label="قوالب الألوان">
                {quranThemes.map(theme => (
                  <button key={theme.id} className={`aq-theme-option${quranTheme === theme.id ? ' aq-theme-option--active' : ''}`} onClick={() => { setQuranTheme(theme.id as typeof quranTheme); setThemeMenuOpen(false) }}>
                    <span className="aq-theme-swatches">{theme.colors.map(color => <i key={color} style={{ background: color }} />)}</span>
                    <span>{theme.name}</span>
                    {quranTheme === theme.id && <span className="aq-theme-check">✓</span>}
                  </button>
                ))}
              </div>
            )}
          </div>
          {activeLibrarySection === 'quran' && (
            <>
            <button
              className={`aq-bookmarks-btn ${bookmarksPanelOpen ? 'aq-bookmarks-btn--active' : ''}`}
              onClick={() => setBookmarksPanelOpen(p => !p)}
              title={`العلامات المرجعية (${bookmarks.length})`}
            >
              <BookmarkCheck size={15} />
              {bookmarks.length > 0 && <span className="aq-bookmarks-count">{bookmarks.length}</span>}
            </button>
            <button
              className={`aq-ai-toggle-header ${aiOpen ? 'aq-ai-toggle-header--active' : ''}`}
              onClick={() => setAiOpen(p => !p)}
              title="المساعد الذكي"
            >
              <BotIcon size={15} />
              <span>المساعد الذكي</span>
            </button>
            <button className="aq-mobile-menu-btn" onClick={() => setMobileSidebarOpen(true)}>
              <Menu size={20} />
            </button>
  
            </>
          )}
        </div>
      </header>

      {/* ===== BOOKMARKS PANEL ===== */}
      {bookmarksPanelOpen && activeLibrarySection === 'quran' && (
        <div className="aq-bookmarks-panel" dir="rtl">
          <div className="aq-bookmarks-header">
            <span className="aq-bookmarks-title"><BookmarkCheck size={15} /> علاماتي المرجعية</span>
            <button className="aq-bookmarks-close-btn" onClick={() => setBookmarksPanelOpen(false)}><X size={16} /></button>
          </div>
          {bookmarks.length === 0 ? (
            <div className="aq-bookmarks-empty">لا توجد علامات محفوظة بعد.<br />انقر على أي آية وحدد «حفظ العلامة».</div>
          ) : (
            <div className="aq-bookmarks-list">
              {bookmarks.map(bm => (
                <div key={bm.id} className="aq-bookmark-card">
                  <div className="aq-bookmark-meta">
                    <span className="aq-bookmark-surah">{bm.chapter_name} — {bm.verse_key}</span>
                    <div className="aq-bookmark-actions">
                      <button
                        className="aq-bookmark-action-btn"
                        title="استماع"
                        onClick={() => {
                          playVerseAudio(bm.verse_key)
                          setBookmarksPanelOpen(false)
                        }}
                      >
                        <Volume2 size={12} />
                      </button>
                      <button
                        className="aq-bookmark-action-btn"
                        title="المساعد"
                        onClick={() => {
                          setAiOpen(true)
                          setAiInput(`فسّر لي هذه الآية الكريمة كاملةً وبيّن معناها وأسباب نزولها إن وجدت:\n\n${bm.text_uthmani}\n\n(${bm.verse_key})`)
                          setBookmarksPanelOpen(false)
                        }}
                      >
                        <Bot size={12} />
                      </button>
                      <button
                        className="aq-bookmark-action-btn aq-bookmark-action-btn--del"
                        title="حذف"
                        onClick={() => setBookmarks(prev => prev.filter(b => b.id !== bm.id))}
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </div>
                  <button
                    className="aq-bookmark-text"
                    onClick={() => {
                      const ch = chapters.find(c => c.id === bm.chapter_id)
                      if (ch) { handleSelectChapter(ch); setBookmarksPanelOpen(false) }
                    }}
                  >
                    {bm.text_uthmani.substring(0, 120)}{bm.text_uthmani.length > 120 ? '...' : ''}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ===== LAYOUT ===== */}
      <div className="aq-layout">
        {activeLibrarySection === 'quran' ? (
        <>
        {/* ===== RIGHT SIDEBAR — SURAH INDEX (first in DOM = rightmost in RTL) ===== */}
        <aside className={`aq-sidebar ${mobileSidebarOpen ? 'aq-sidebar--open' : ''}`}>
          <div className="aq-sidebar-header">
            <span className="aq-sidebar-title">فهرس السور</span>
            <button className="aq-sidebar-close" onClick={() => setMobileSidebarOpen(false)}>
              <X size={16} />
            </button>
          </div>
          <div className="aq-search-wrap">
            <Search size={13} className="aq-search-icon" />
            <input
              className="aq-search-input"
              placeholder="ابحث عن سورة..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <div className="aq-chapter-list">
            {chaptersError ? (
              <div className="aq-empty" role="alert">
                <p>{chaptersError}</p>
                <button className="aq-tafsir-prompt-btn" onClick={() => setQuranLoadAttempt(attempt => attempt + 1)}>
                  إعادة المحاولة
                </button>
              </div>
            ) : chaptersLoading ? (
              Array.from({ length: 10 }).map((_, i) => (
                <div key={i} className="aq-skeleton aq-skeleton--chapter" />
              ))
            ) : (
              filteredChapters.map(ch => (
                <button
                  key={ch.id}
                  className={`aq-chapter-item ${selectedChapter?.id === ch.id ? 'aq-chapter-item--active' : ''}`}
                  onClick={() => handleSelectChapter(ch)}
                >
                  <span className="aq-chapter-num">{ch.id}</span>
                  <div className="aq-chapter-info">
                    <span className="aq-chapter-arabic">{ch.name_arabic}</span>
                    <span className="aq-chapter-simple">{ch.name_simple}</span>
                  </div>
                  <span className="aq-chapter-type">
                    {ch.revelation_place === 'makkah' ? 'مكية' : 'مدنية'}
                  </span>
                </button>
              ))
            )}
          </div>
        </aside>

        {/* ===== CENTER — MAIN CONTENT ===== */}
        <main
          className="aq-center"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          {/* Surah Title Banner */}
          {selectedChapter && (
            <div className="aq-surah-banner">
              <div className="aq-surah-banner-name">{selectedChapter.name_arabic}</div>
              <div className="aq-surah-banner-meta">
                {selectedChapter.name_simple} · {selectedChapter.translated_name?.name} ·{' '}
                {selectedChapter.verses_count} آية ·{' '}
                {selectedChapter.revelation_place === 'makkah' ? 'مكية' : 'مدنية'}
              </div>
              {selectedChapter.id !== 1 && selectedChapter.id !== 9 && (
                <div className="aq-basmala">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</div>
              )}
            </div>
          )}

          {/* Tabs */}
          <div className="aq-tabs">
            <button
              className={`aq-tab ${activeTab === 'reading' ? 'aq-tab--active' : ''}`}
              onClick={() => setActiveTab('reading')}
            >
              <BookOpen size={14} /> قراءة
            </button>
            <button
              className={`aq-tab ${activeTab === 'audio' ? 'aq-tab--active' : ''}`}
              onClick={() => setActiveTab('audio')}
            >
              <Headphones size={14} /> استماع
            </button>
          </div>

          <div className="aq-verse-search-panel">
            <div className="aq-verse-search-wrap">
              <Search size={14} className="aq-search-icon" />
              <input
                className="aq-verse-search-input"
                placeholder="ابحث داخل آيات السورة أو أدخل رقم الآية..."
                value={verseSearch}
                onChange={e => setVerseSearch(e.target.value)}
              />
            </div>
            {(normalizedVerseSearch || isVerseNumberSearch) && (
              <div className={`aq-search-result ${matchingVersesCount > 0 ? 'aq-search-result--found' : 'aq-search-result--empty'}`}>
                {isVerseNumberSearch
                  ? matchingVersesCount > 0
                    ? `تم الانتقال إلى الآية رقم ${Number(trimmedVerseSearch)} داخل السورة الحالية.`
                    : `لا توجد آية برقم ${Number(trimmedVerseSearch)} داخل هذه السورة.`
                  : matchingVersesCount > 0
                    ? `تم العثور على ${matchingVersesCount} آية تحتوي على "${verseSearch.trim()}"`
                    : `لا توجد نتائج داخل هذه السورة لكلمة "${verseSearch.trim()}".`}
              </div>
            )}
          </div>

          {/* Tab Content */}
          <div className="aq-content">

            {/* ===== READING TAB ===== */}
            {activeTab === 'reading' && (
              <div className="aq-verses">
                {/* Font size controls */}
                <div className="aq-font-size-bar">
                  <button
                    className="aq-font-size-btn"
                    onClick={() => setFontSize(s => Math.max(16, s - 2))}
                    title="تصغير الخط"
                  >−</button>
                  <span className="aq-font-size-label">{fontSize}px</span>
                  <button
                    className="aq-font-size-btn"
                    onClick={() => setFontSize(s => Math.min(42, s + 2))}
                    title="تكبير الخط"
                  >+</button>
                </div>
                {/* Word occurrence stats panel */}
                {(wordSearchLoading || wordOccurrences) && (
                  <div className="aq-word-stats">
                    {wordSearchLoading ? (
                      <div className="aq-word-stats-loading"><Loader2 size={13} className="aq-spin" /> جاري البحث عن الكلمة في القرآن...</div>
                    ) : wordOccurrences && (
                      <>
                        <div className="aq-word-stats-header">
                          <span className="aq-word-stats-word">«{wordOccurrences.word}»</span>
                          <span className="aq-word-stats-count">وردت {wordOccurrences.count} مرة في القرآن</span>
                          <button className="aq-word-stats-close" onClick={() => { setWordOccurrences(null); setVerseSearch('') }}>×</button>
                        </div>
                        {wordOccurrences.surahs.length > 0 && (
                          <div className="aq-word-stats-surahs">
                            <span className="aq-word-stats-label">السور:</span>
                            {wordOccurrences.surahs.map((s, i) => (
                              <button
                                key={i}
                                className="aq-word-stats-surah"
                                onClick={() => {
                                  const ch = chapters.find(c => String(c.id) === s.split('.')[0].trim())
                                  if (ch) handleSelectChapter(ch)
                                }}
                              >{s}</button>
                            ))}
                          </div>
                        )}
                        <button
                          className="aq-tafsir-prompt-btn"
                          onClick={() => {
                            setAiOpen(true)
                            setAiInput(`ما إحصائيات كلمة "${wordOccurrences.word}" في القرآن الكريم؟ وما معناها وأبرز الآيات التي وردت فيها؟`)
                          }}
                        >اسأل المساعد الذكي عن هذه الكلمة</button>
                      </>
                    )}
                  </div>
                )}
                {versesLoading ? (
                  Array.from({ length: 7 }).map((_, i) => (
                    <div key={i} className="aq-skeleton aq-skeleton--verse" />
                  ))
                ) : displayedVerses.length === 0 ? (
                  <div className="aq-empty">
                    {normalizedVerseSearch ? 'لا توجد آيات مطابقة للبحث داخل هذه السورة' : 'اختر سورة من القائمة'}
                  </div>
                ) : (
                  displayedVerses.map(v => (
                    <div
                      key={v.id}
                      ref={el => { verseRefs.current[v.verse_key] = el }}
                      className={`aq-verse-card ${verseAudioKey === v.verse_key ? 'aq-verse-card--playing' : ''} ${highlightedVerseKey === v.verse_key ? 'aq-verse-card--highlighted' : ''}`}
                    >
                      <div className="aq-verse-card-top">
                        <span className="aq-verse-num">{v.verse_key}</span>
                        <div className="aq-verse-card-actions">
                          {isBookmarked(v.verse_key) && (
                            <BookmarkCheck size={13} className="aq-verse-bookmarked-icon" />
                          )}
                          {verseAudioKey === v.verse_key && (
                            <button
                              className="aq-verse-play-inline"
                              onClick={() => setVerseAudioPlaying(p => !p)}
                            >
                              {verseAudioLoading ? <Loader2 size={12} className="aq-spin" /> : verseAudioPlaying ? <Pause size={12} /> : <Play size={12} />}
                            </button>
                          )}
                          <button
                            className="aq-verse-menu-btn"
                            onClick={e => openAyahMenu(e, v)}
                            title="خيارات الآية"
                          >
                            <MoreVertical size={14} />
                          </button>
                        </div>
                      </div>
                      <p className="aq-verse-text aq-verse-text--clickable" dir="rtl" style={{ fontSize: fontSize + 'px' }}>
                        {v.text_uthmani.split(/(\s+)/).map((part, idx) => {
                          if (!part.trim()) return part
                          const isHighlighted = normalizedVerseSearch && normalizeQuranSearch(part).includes(normalizedVerseSearch)
                          return (
                            <span
                              key={idx}
                              className={`aq-word${isHighlighted ? ' aq-word--highlight' : ''}`}
                              onClick={() => handleWordClick(part)}
                              title="انقر للبحث عن هذه الكلمة في القرآن"
                            >{part}</span>
                          )
                        })}
                      </p>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* ===== AUDIO TAB ===== */}
            {activeTab === 'audio' && (
              <div className="aq-audio-panel">
                <section className="aq-reciter-garden" aria-label="اختيار القارئ">
                  <div className="aq-reciter-garden-heading"><strong>حديقة القرّاء</strong><span>اختر صوتك المفضل للتلاوة</span></div>
                  <div className="aq-reciter-garden-list">
                    {reciters.filter(r => !failedReciters.has(r.id)).map(reciter => (
                      <button key={reciter.id} className={`aq-reciter-garden-card${selectedReciter?.id === reciter.id ? ' aq-reciter-garden-card--active' : ''}`} onClick={() => setSelectedReciter(reciter)} aria-pressed={selectedReciter?.id === reciter.id}>
                        <span className="aq-reciter-avatar">
                          {reciter.image_url ? <img src={reciter.image_url} alt="" loading="lazy" /> : <span>{reciter.reciter_name.trim().charAt(0) || 'ق'}</span>}
                        </span>
                        <strong>{reciter.reciter_name}</strong>
                        <small>{reciter.style?.name || 'قارئ القرآن الكريم'}</small>
                      </button>
                    ))}
                  </div>
                </section>

                {/* ── Dropdowns row ── */}
                <div className="aq-audio-selectors">
                  {/* Surah dropdown */}
                  <div className="aq-audio-select-wrap">
                    <label className="aq-audio-select-label">السورة</label>
                    <select
                      className="aq-audio-select"
                      value={selectedChapter?.id ?? ''}
                      onChange={e => {
                        const ch = chapters.find(c => c.id === Number(e.target.value))
                        if (ch) handleSelectChapter(ch)
                      }}
                    >
                      {chapters.map(ch => (
                        <option key={ch.id} value={ch.id}>
                          {ch.id}. {ch.name_arabic} — {ch.name_simple}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Reciter dropdown */}
                  <div className="aq-audio-select-wrap">
                    <label className="aq-audio-select-label">القارئ</label>
                    <select
                      className="aq-audio-select"
                      value={selectedReciter?.id ?? ''}
                      onChange={e => {
                        const rec = reciters.find(r => r.id === Number(e.target.value))
                        if (rec) setSelectedReciter(rec)
                      }}
                    >
                      {reciters.filter(r => !failedReciters.has(r.id)).map(r => (
                        <option key={r.id} value={r.id}>
                          {r.reciter_name}{r.style ? ` — ${r.style.name}` : ''}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Audio Player */}
                <div className="aq-player">
                  {audioLoading ? (
                    <div className="aq-player-loading">
                      <Loader2 size={22} className="aq-spin" />
                      <span>جاري تحميل الصوت...</span>
                    </div>
                  ) : audioUrl ? (
                    <>
                      <div className="aq-player-cover" aria-hidden="true">
                        {selectedReciter?.image_url ? <img src={selectedReciter.image_url} alt="" /> : <span>{selectedReciter?.reciter_name.trim().charAt(0) || 'ق'}</span>}
                        <i>۞</i>
                      </div>
                      <div className="aq-player-kicker">يتلى الآن</div>
                      <div className="aq-player-surah">{selectedChapter?.name_arabic}</div>
                      <div className="aq-player-reciter">{selectedReciter?.reciter_name}</div>

                      {/* Controls: prev · play · next  (RTL: next=left, prev=right) */}
                      <div className="aq-player-controls">
                        <button
                          className="aq-skip-btn"
                          onClick={goToPrevChapter}
                          title="السورة السابقة"
                          disabled={!selectedChapter || selectedChapter.id <= 1}
                        >
                          <SkipForward size={20} />
                        </button>
                        <button
                          className="aq-play-btn"
                          onClick={() => setIsPlaying(p => !p)}
                        >
                          {isPlaying ? <Pause size={24} /> : <Play size={24} />}
                        </button>
                        <button
                          className="aq-skip-btn"
                          onClick={goToNextChapter}
                          title="السورة التالية"
                          disabled={!selectedChapter || selectedChapter.id >= 114}
                        >
                          <SkipBack size={20} />
                        </button>
                      </div>

                      <div className="aq-player-mode-controls">
                        <button
                          className={`aq-player-mode-btn ${autoPlayNext ? 'aq-player-mode-btn--active' : ''}`}
                          onClick={() => setAutoPlayNext(p => !p)}
                          title="السورة التالية تلقائياً"
                        >
                          <Repeat size={15} />
                          <span>السورة التالية تلقائياً</span>
                        </button>
                        <button
                          className={`aq-player-mode-btn ${repeatChapter ? 'aq-player-mode-btn--active' : ''}`}
                          onClick={() => setRepeatChapter(p => !p)}
                          title="إعادة السورة"
                        >
                          <RotateCcw size={15} />
                          <span>إعادة السورة</span>
                        </button>
                      </div>

                      <div className="aq-player-progress-wrap">
                        <span className="aq-player-time">
                          {Math.floor(audioProgress / 60)}:{String(Math.floor(audioProgress % 60)).padStart(2, '0')}
                        </span>
                        <input
                          type="range"
                          className="aq-player-progress"
                          min={0}
                          max={audioDuration || 100}
                          value={audioProgress}
                          onChange={e => {
                            const t = Number(e.target.value)
                            setAudioProgress(t)
                            if (audioRef.current) audioRef.current.currentTime = t
                          }}
                        />
                        <span className="aq-player-time">
                          {Math.floor(audioDuration / 60)}:{String(Math.floor(audioDuration % 60)).padStart(2, '0')}
                        </span>
                      </div>

                      <div className="aq-player-speed">
                        <span>السرعة:</span>
                        {[0.75, 1, 1.25, 1.5].map(s => (
                          <button
                            key={s}
                            className={`aq-speed-btn ${playbackRate === s ? 'aq-speed-btn--active' : ''}`}
                            onClick={() => setPlaybackRate(s)}
                          >
                            {s}x
                          </button>
                        ))}
                      </div>
                    </>
                  ) : (
                    <div className="aq-player-empty">
                      <div className="aq-player-cover aq-player-cover--empty"><BookOpen size={36} /></div>
                      <span>اختر قارئاً وسورة لبدء التلاوة</span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </main>
        </>
        ) : (
          <MuslimEncyclopediaHub section={activeLibrarySection} onSectionChange={handleLibrarySectionChange} />
        )}

        {mobileSidebarOpen && activeLibrarySection === 'quran' && (
          <div className="aq-overlay" onClick={() => setMobileSidebarOpen(false)} />
        )}

        {/* ===== AI ASSISTANT PANEL ===== */}
        {aiOpen && activeLibrarySection === 'quran' && (
          <aside className="aq-ai-panel">
            <div className="aq-ai-panel-header">
              <span className="aq-ai-panel-title">
                <BotIcon size={15} /> المساعد القرآني الذكي
              </span>
              <button className="aq-ai-panel-close" onClick={() => setAiOpen(false)}>
                <X size={16} />
              </button>
            </div>

            <div className="aq-ai-body">
              <div className="aq-ai-messages">
                  {aiMessages.length === 0 && (
                    <div className="aq-ai-welcome">
                      <Bot size={22} />
                      <p>مساعدك القرآني الذكي — اسألني عن:</p>
                      <div className="aq-ai-suggestions">
                        {[
                          selectedChapter ? `ملخص سورة ${selectedChapter.name_arabic}` : 'ملخص سورة البقرة',
                          selectedChapter ? `تصنيف سورة ${selectedChapter.name_arabic} مكية أم مدنية؟` : 'كم عدد السور المكية؟',
                          'ما معنى كلمة الرحمن في القرآن؟',
                          'ما أسباب نزول آية الكرسي؟',
                        ].map((s, i) => (
                          <button key={i} className="aq-ai-suggestion-btn" onClick={() => setAiInput(s)}>
                            {s}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                  {aiMessages.map((m, i) => (
                    <div key={i} className={`aq-ai-msg aq-ai-msg--${m.role}`}>
                      {m.role === 'assistant'
                        ? <><ReactMarkdown remarkPlugins={[remarkGfm]}>{m.content}</ReactMarkdown>{m.streaming && <span className="aq-cursor">▋</span>}</>
                        : m.content
                      }
                      {m.role === 'assistant' && m.showDevCard && <DeveloperCard />}
                    </div>
                  ))}
                  {aiLoading && aiMessages.length > 0 && aiMessages[aiMessages.length - 1]?.content === '' && (
                    <div className="aq-ai-msg aq-ai-msg--assistant">
                      <Loader2 size={14} className="aq-spin" /> 🧠 جاري التفكير...
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>
                <div className="aq-ai-input-row">
                  <input
                    className="aq-ai-input"
                    placeholder="اسأل عن القرآن..."
                    value={aiInput}
                    onChange={e => setAiInput(e.target.value)}
                    onKeyDown={e => { if (e.key === 'Enter') sendAiMessage() }}
                    disabled={aiLoading}
                    autoFocus
                  />
                  <button
                    className="aq-ai-send-btn"
                    onClick={sendAiMessage}
                    disabled={aiLoading || !aiInput.trim()}
                    title="إرسال"
                  >
                    {aiLoading ? <Loader2 size={14} className="aq-spin" /> : <><Send size={14} /><span className="aq-ai-send-label">إرسال</span></>}
                  </button>
                </div>
            </div>
          </aside>
        )}

      </div>
    </div>
  )
}
