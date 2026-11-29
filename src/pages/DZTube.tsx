import { useState, useEffect, useCallback, useRef, KeyboardEvent, useMemo } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router-dom'
import {
  ArrowLeft, Download, Loader2, Search, Music, Video, Eye, Clock, History, Trash2,
  RotateCw, X, Play, Headphones, ChevronDown, Plus, Sparkles, Radio, BookOpen,
  GraduationCap, Trophy, Newspaper, Film, TrendingUp, CheckSquare, Square, ListChecks,
  SkipForward, Heart,
} from 'lucide-react'
import { useMiniPlayer } from '../context/MiniPlayerContext'
import { warmTrackUrl } from '../utils/playerEnhancements'
import '../styles/dz-tube.css'

interface SearchResult {
  id: string
  title: string
  url: string
  thumbnail: string
  duration: number
  channel: string
  views: number
}

interface HistoryItem {
  id: string
  url: string
  title: string
  thumbnail: string | null
  format: 'mp4' | 'mp3' | 'audio'
  quality: string
  timestamp: number
}

const HISTORY_KEY = 'dz-tube-history'
const HISTORY_MAX = 30
const FAVORITES_KEY = 'dz-tube-favorites'
const FAVORITES_MAX = 100

interface FavoriteItem {
  id: string
  url: string
  title: string
  thumbnail: string
  channel: string
  duration: number
  addedAt: number
}
function loadFavorites(): FavoriteItem[] {
  try { const r = localStorage.getItem(FAVORITES_KEY); return r ? (JSON.parse(r) || []) : [] } catch { return [] }
}
function saveFavorites(items: FavoriteItem[]) {
  try { localStorage.setItem(FAVORITES_KEY, JSON.stringify(items.slice(0, FAVORITES_MAX))) } catch {}
}

interface Category {
  key: string
  label: string
  query: string
  icon: typeof Sparkles
}

const CATEGORIES: Category[] = [
  { key: 'trending',  label: 'الأكثر رواجاً',  query: 'trending Algeria',                icon: TrendingUp },
  { key: 'quran',     label: 'القرآن الكريم',  query: 'القرآن الكريم سعود الشريم',       icon: BookOpen },
  { key: 'news',      label: 'أخبار مباشر',    query: 'الشروق نيوز بث مباشر',           icon: Newspaper },
  { key: 'live',      label: 'قنوات حية',      query: 'قنوات جزائرية بث مباشر',         icon: Radio },
  { key: 'sports',    label: 'رياضة',          query: 'بي إن سبورت مباشر',              icon: Trophy },
  { key: 'edu',       label: 'تعليم',          query: 'دروس تعليمية الجزائر',           icon: GraduationCap },
  { key: 'music',     label: 'موسيقى',         query: 'lofi music',                      icon: Music },
  { key: 'movies',    label: 'أفلام',          query: 'أفلام جزائرية',                  icon: Film },
]

const QUICK_SUGGESTIONS = [
  'القرآن الكريم سعود الشريم',
  'تعلم اللغة الإنجليزية للمبتدئين',
  'English conversation practice for beginners',
  'BBC Learning English',
  'الشروق نيوز بث مباشر',
  'النهار TV بث مباشر',
  'الجزائرية One بث مباشر',
  'الجزيرة مباشر',
  'العربية بث مباشر',
  'بي إن سبورت مباشر',
]

function loadHistory(): HistoryItem[] {
  try { const r = localStorage.getItem(HISTORY_KEY); return r ? (JSON.parse(r) || []) : [] } catch { return [] }
}
function saveHistory(items: HistoryItem[]) {
  try { localStorage.setItem(HISTORY_KEY, JSON.stringify(items.slice(0, HISTORY_MAX))) } catch {}
}
function timeAgo(ts: number): string {
  const d = Math.floor((Date.now() - ts) / 1000)
  if (d < 60) return 'الآن'
  if (d < 3600) return `قبل ${Math.floor(d / 60)} د`
  if (d < 86400) return `قبل ${Math.floor(d / 3600)} س`
  return `قبل ${Math.floor(d / 86400)} يوم`
}
function fmtDuration(s: number): string {
  if (!s) return ''
  const m = Math.floor(s / 60), ss = Math.floor(s % 60)
  if (m >= 60) { const h = Math.floor(m / 60); return `${h}:${(m % 60).toString().padStart(2, '0')}:${ss.toString().padStart(2, '0')}` }
  return `${m}:${ss.toString().padStart(2, '0')}`
}
function fmtViews(n: number): string {
  if (!n) return ''
  if (n >= 1e6) return `${(n / 1e6).toFixed(1)}M`
  if (n >= 1e3) return `${(n / 1e3).toFixed(1)}K`
  return String(n)
}

// Build a normalized third-party downloader URL for a public YouTube video.
// This only redirects the user; DZ Agent does not proxy or process the media.
function getExternalDownloaderUrl(videoUrl: string, videoId: string, provider: 'video' | 'audio'): string | null {
  if (!videoId || !/^[\w-]{11}$/.test(videoId)) return null
  try {
    const parsed = new URL(videoUrl)
    const host = parsed.hostname.toLowerCase().replace(/^www\./, '')
    if (!['youtube.com', 'm.youtube.com', 'music.youtube.com', 'youtu.be'].includes(host)) return null
    const destination = new URL(provider === 'video' ? 'https://www.ssyoutube.com/watch' : 'https://audiofetcher.com/watch')
    destination.searchParams.set('v', videoId)
    return destination.toString()
  } catch {
    return null
  }
}

function isYouTubeUrl(u: string): boolean {
  try { const x = new URL(u); return /youtube\.com|youtu\.be/i.test(x.hostname) } catch { return false }
}

export default function DZTube() {
  const navigate = useNavigate()
  const player = useMiniPlayer()
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchResult[]>([])
  const [searching, setSearching] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [embedId, setEmbedId] = useState<string | null>(null)
  const [embedTitle, setEmbedTitle] = useState<string>('')
  const [downloadMenuFor, setDownloadMenuFor] = useState<string | null>(null)
  const [externalFrame, setExternalFrame] = useState<{ url: string; kind: 'video' | 'audio'; title: string } | null>(null)
  const [activeCategory, setActiveCategory] = useState<string | null>(null)
  const [history, setHistory] = useState<HistoryItem[]>(() => loadHistory())
  const [historyOpen, setHistoryOpen] = useState(false)
  const [favorites, setFavorites] = useState<FavoriteItem[]>(() => loadFavorites())
  const favoriteIds = useMemo(() => new Set(favorites.map(f => f.id)), [favorites])
  const [toast, setToast] = useState<{ msg: string; kind: 'ok' | 'err' } | null>(null)
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const [showBgTip, setShowBgTip] = useState(false)
  const showToast = useCallback((msg: string, kind: 'ok' | 'err' = 'ok') => {
    setToast({ msg, kind })
    if (toastTimer.current) clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => setToast(null), 2400)
  }, [])
  const inputRef = useRef<HTMLInputElement>(null)
  const resultsTopRef = useRef<HTMLDivElement>(null)

  // DZTUBE uses external providers only: SS for video and AudioFetcher for audio.
  const openExternalDownload = (r: Pick<SearchResult, 'id' | 'url' | 'title'>, kind: 'video' | 'audio') => {
    const destination = getExternalDownloaderUrl(r.url, r.id, kind)
    if (!destination) {
      showToast('تعذر إنشاء رابط الخدمة الخارجية لهذا الفيديو', 'err')
      return
    }
    setExternalFrame({ url: destination, kind, title: r.title })
    setDownloadMenuFor(null)
  }

  useEffect(() => { saveHistory(history) }, [history])
  useEffect(() => { saveFavorites(favorites) }, [favorites])
  useEffect(() => { inputRef.current?.focus() }, [])

  const toggleFavorite = useCallback((r: Pick<SearchResult, 'id' | 'url' | 'title' | 'thumbnail' | 'channel' | 'duration'>) => {
    setFavorites(prev => {
      if (prev.some(f => f.id === r.id)) {
        showToast('💔 أُزيل من المفضلة')
        return prev.filter(f => f.id !== r.id)
      }
      showToast('❤️ أُضيف للمفضلة')
      return [{
        id: r.id, url: r.url, title: r.title, thumbnail: r.thumbnail,
        channel: r.channel, duration: r.duration, addedAt: Date.now(),
      }, ...prev].slice(0, FAVORITES_MAX)
    })
  }, [showToast])

  const playFavorite = useCallback((f: FavoriteItem) => {
    void player.play({ id: f.id, url: f.url, title: f.title, thumbnail: f.thumbnail, channel: f.channel, duration: f.duration })
    showToast('▶️ يُشغَّل الآن')
  }, [player, showToast])

  // Lock background scroll while the download modal is open and close on Esc
  useEffect(() => {
    if (!downloadMenuFor) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: globalThis.KeyboardEvent) => { if (e.key === 'Escape') setDownloadMenuFor(null) }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKey)
    }
  }, [downloadMenuFor])

  const search = useCallback(async (q: string, categoryKey: string | null = null) => {
    const trimmed = q.trim()
    if (!trimmed) return
    setError(null)
    setSearching(true)
    setResults([])
    setEmbedId(null)
    setActiveCategory(categoryKey)
    try {
      if (isYouTubeUrl(trimmed)) {
        const r = await fetch('/api/dz-tube/info', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ url: trimmed }),
        })
        const d = await r.json()
        if (!r.ok) throw new Error(d.error || 'فشل')
        const m = trimmed.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([\w-]{11})/)
        const id = m?.[1] || ''
        setResults([{ id, title: d.title, url: trimmed, thumbnail: d.thumbnail, duration: d.duration, channel: d.uploader, views: d.view_count }])
        if (id) { setEmbedId(id); setEmbedTitle(d.title || '') }
      } else {
        const r = await fetch(`/api/dz-tube/search?q=${encodeURIComponent(trimmed)}&limit=18`)
        const d = await r.json()
        if (!r.ok) throw new Error(d.error || 'فشل البحث')
        setResults(d.results || [])
      }
      setTimeout(() => resultsTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'فشل البحث')
    } finally {
      setSearching(false)
    }
  }, [])

  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); search(query) }
  }

  // SYNC by design: must call player.play() in the same task as the user's
  // click so HTMLMediaElement.play() inherits the gesture activation. Any
  // `await` between click and play() triggers NotAllowedError on Safari/iOS
  // and increasingly on Chrome too. See MiniPlayerCtx.play comment.
  const playInBackground = useCallback((r: SearchResult) => {
    if (!r.id || !r.url) {
      showToast('بيانات الفيديو غير مكتملة', 'err')
      return
    }
    setEmbedId(null)
    showToast(`جاري تحميل: ${r.title.slice(0, 50)}…`)
    player.play({
      id: r.id,
      url: r.url,
      title: r.title,
      thumbnail: r.thumbnail,
      channel: r.channel,
      duration: r.duration,
    })
    setShowBgTip(true)
  }, [player, showToast])

  const playInFrame = useCallback((r: SearchResult) => {
    player.stop()
    setEmbedId(r.id)
    setEmbedTitle(r.title)
    setTimeout(() => document.querySelector('.dzt-embed')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 50)
  }, [player])

  const removeHistory = (id: string) => setHistory(prev => prev.filter(h => h.id !== id))
  const clearHistory = () => { if (confirm('حذف كل السجل؟')) setHistory([]) }

  const showWelcome = useMemo(() => results.length === 0 && !searching && !error && !embedId, [results, searching, error, embedId])

  return (
    <div className="dzt-app">
      <header className="dzt-header">
        <button className="dzt-back-btn" onClick={() => navigate('/')}>
          <ArrowLeft size={18} /><span>رجوع</span>
        </button>
        <div className="dzt-logo">
          <div className="dzt-logo-badge"><Video size={18} /></div>
          <div className="dzt-logo-text">
            <span className="dzt-logo-title">DZ Tube</span>
            <span className="dzt-logo-sub">شاهد · حمّل · استمع</span>
          </div>
        </div>
        <div className="dzt-header-actions">
          <button className="dzt-history-btn" onClick={() => setHistoryOpen(p => !p)} title="السجل">
            <History size={16} /><span className="dzt-history-label">السجل</span>
            {history.length > 0 && <span className="dzt-history-count">{history.length}</span>}
          </button>
        </div>
      </header>

      <div className="dzt-search-bar">
        <div className="dzt-search-wrap">
          <Search size={18} className="dzt-search-icon" />
          <input
            ref={inputRef}
            className="dzt-search-input"
            placeholder="ابحث على YouTube أو الصق رابط الفيديو..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={onKey}
            disabled={searching}
          />
          {query && !searching && (
            <button className="dzt-search-clear" onClick={() => { setQuery(''); inputRef.current?.focus() }}>
              <X size={14} />
            </button>
          )}
          <button className="dzt-search-btn" onClick={() => search(query)} disabled={searching || !query.trim()}>
            {searching ? <Loader2 size={16} className="dzt-spin" /> : <Sparkles size={16} />}
            <span>بحث</span>
          </button>
        </div>
      </div>

      <nav className="dzt-categories" aria-label="فئات">
        {CATEGORIES.map(cat => {
          const Icon = cat.icon
          const active = activeCategory === cat.key
          return (
            <button
              key={cat.key}
              className={`dzt-cat${active ? ' dzt-cat-active' : ''}`}
              onClick={() => { setQuery(cat.query); search(cat.query, cat.key) }}
              disabled={searching}
            >
              <Icon size={14} />
              <span>{cat.label}</span>
            </button>
          )
        })}
      </nav>

      <main className="dzt-main">
        {showWelcome && (
          <div className="dzt-welcome">
            <div className="dzt-welcome-hero">
              <div className="dzt-welcome-glow" />
              <Video size={56} className="dzt-welcome-icon" />
              <h1 className="dzt-welcome-title">DZ <span>Tube</span></h1>
              <p className="dzt-welcome-credit">تطوير نذير حوامرية</p>
              <p className="dzt-welcome-sub">
                ابحث عن أي فيديو على YouTube، شاهده داخل التطبيق، أو حمّله بصيغة فيديو أو صوت بأعلى جودة
              </p>
            </div>
            {favorites.length > 0 && (
              <div className="dzt-fav-section">
                <h3 className="dzt-fav-title">
                  <Heart size={14} fill="currentColor" /> المفضلة
                  <span className="dzt-fav-count">{favorites.length}</span>
                </h3>
                <div className="dzt-fav-grid">
                  {favorites.map(f => (
                    <article key={f.id} className="dzt-fav-card">
                      <button className="dzt-fav-thumb-btn" onClick={() => playFavorite(f)} title="تشغيل">
                        <img className="dzt-fav-thumb" src={f.thumbnail} alt={f.title} loading="lazy" />
                        <span className="dzt-fav-play-overlay"><Play size={20} fill="currentColor" /></span>
                        {f.duration > 0 && <span className="dzt-fav-dur">{fmtDuration(f.duration)}</span>}
                      </button>
                      <div className="dzt-fav-info">
                        <div className="dzt-fav-card-title" title={f.title}>{f.title}</div>
                        {f.channel && <div className="dzt-fav-channel">{f.channel}</div>}
                      </div>
                      <div className="dzt-fav-actions">
                        <button
                          className="dzt-fav-act"
                          onClick={() => playFavorite(f)}
                          title="تشغيل"
                        >
                          <Play size={12} fill="currentColor" />
                        </button>
                        <button
                          className="dzt-fav-act dzt-fav-act-mp3"
                          onClick={() => openExternalDownload(f, 'audio')}
                          title="فتح الصوت عبر AudioFetcher"
                        >
                          <Music size={12} />
                        </button>
                        <button
                          className="dzt-fav-act dzt-fav-act-rm"
                          onClick={() => toggleFavorite(f)}
                          title="إزالة من المفضلة"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            )}
            <div className="dzt-quick-grid">
              <h3 className="dzt-quick-title"><Sparkles size={14} /> اقتراحات سريعة</h3>
              <div className="dzt-suggestions">
                {QUICK_SUGGESTIONS.map(s => (
                  <button key={s} className="dzt-suggestion" onClick={() => { setQuery(s); search(s) }}>
                    {s}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {error && (
          <div className="dzt-alert">
            <span>{error}</span>
            <button onClick={() => setError(null)}><X size={14} /></button>
          </div>
        )}

        {embedId && (
          <div className="dzt-embed">
            <div className="dzt-embed-header">
              <div className="dzt-now-playing">
                <span className="dzt-live-dot" /> قيد التشغيل
              </div>
              <button className="dzt-embed-close" onClick={() => setEmbedId(null)}>
                <X size={14} /> إغلاق
              </button>
            </div>
            <div className="dzt-embed-frame">
              <iframe
                src={`https://www.youtube.com/embed/${embedId}?autoplay=1&rel=0&modestbranding=1`}
                title={embedTitle || 'YouTube player'}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                loading="lazy"
              />
            </div>
            {embedTitle && <div className="dzt-embed-title">{embedTitle}</div>}
          </div>
        )}

        {searching && (
          <div className="dzt-skeleton-grid">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="dzt-skeleton-card">
                <div className="dzt-skeleton-thumb" />
                <div className="dzt-skeleton-line dzt-skeleton-line-lg" />
                <div className="dzt-skeleton-line dzt-skeleton-line-sm" />
              </div>
            ))}
          </div>
        )}

        <div ref={resultsTopRef} />

        {results.length > 0 && (
          <>
            <div className="dzt-results-header">
              <h2><Video size={16} /> النتائج <span className="dzt-results-count">{results.length}</span></h2>
            </div>
            <div className="dzt-results-grid">
              {results.map(r => (
                <article
                  key={r.id}
                  className="dzt-card"
                  onMouseEnter={() => warmTrackUrl(r.url)}
                  onTouchStart={() => warmTrackUrl(r.url)}
                >
                  <div className="dzt-card-thumb-wrap" onClick={() => playInFrame(r)}>
                    <img className="dzt-card-thumb" src={r.thumbnail} alt={r.title} loading="lazy" />
                    {r.duration > 0 && (
                      <span className="dzt-card-duration">
                        <Clock size={10} /> {fmtDuration(r.duration)}
                      </span>
                    )}
                    <div className="dzt-card-play-overlay">
                      <div className="dzt-play-circle"><Play size={26} fill="#fff" /></div>
                    </div>
                  </div>
                  <div className="dzt-card-body">
                    <h3 className="dzt-card-title" title={r.title}>{r.title}</h3>
                    <div className="dzt-card-meta">
                      {r.channel && <span className="dzt-card-channel">{r.channel}</span>}
                      {r.views > 0 && (
                        <span className="dzt-card-views"><Eye size={11} /> {fmtViews(r.views)}</span>
                      )}
                    </div>
                    <div className="dzt-card-actions">
                      <button className="dzt-act dzt-act-play" onClick={() => playInFrame(r)} title="تشغيل داخل الإطار">
                        <Play size={13} fill="currentColor" /> تشغيل
                      </button>
                      <button className="dzt-act dzt-act-bg" onClick={() => playInBackground(r)} title="استمع في الخلفية">
                        <Headphones size={13} />
                      </button>
                      <button
                        className="dzt-act dzt-act-q"
                        onClick={() => {
                          player.playNext({ id: r.id, url: r.url, title: r.title, thumbnail: r.thumbnail, channel: r.channel, duration: r.duration })
                          showToast('⏭️ سيُشغَّل بعد المقطع الحالي')
                        }}
                        title="تشغيل بعد الحالي"
                      >
                        <SkipForward size={13} />
                      </button>
                      <button
                        className="dzt-act dzt-act-q"
                        onClick={() => {
                          player.enqueue({ id: r.id, url: r.url, title: r.title, thumbnail: r.thumbnail, channel: r.channel, duration: r.duration })
                          showToast('➕ أُضيف إلى قائمة التشغيل')
                        }}
                        title="إضافة للقائمة"
                      >
                        <Plus size={13} />
                      </button>
                      <button
                        className={`dzt-act dzt-act-fav${favoriteIds.has(r.id) ? ' active' : ''}`}
                        onClick={() => toggleFavorite(r)}
                        title={favoriteIds.has(r.id) ? 'إزالة من المفضلة' : 'إضافة للمفضلة'}
                      >
                        <Heart size={13} fill={favoriteIds.has(r.id) ? 'currentColor' : 'none'} />
                      </button>
                      <div className="dzt-act-dl-wrap">
                        <button
                          className="dzt-act dzt-act-dl"
                          onClick={() => {
                            if (downloadMenuFor === r.id) { setDownloadMenuFor(null); return }
                            setDownloadMenuFor(r.id)
                          }}
                          title="اختيار فيديو أو صوت"
                        >
                          <Download size={13} />
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}
      </main>

      {downloadMenuFor && (() => {
        const r = results.find(x => x.id === downloadMenuFor)
        if (!r) return null
        return createPortal(
          <div className="dzt-dl-modal-root" role="dialog" aria-modal="true" aria-labelledby="dzt-dl-modal-title">
            <div className="dzt-dl-modal-overlay" onClick={() => setDownloadMenuFor(null)} />
            <div className="dzt-dl-modal-card" onClick={(e) => e.stopPropagation()}>
              <header className="dzt-dl-modal-head">
                <div className="dzt-dl-modal-head-l">
                  <div className="dzt-dl-modal-icon"><Download size={16} /></div>
                  <div>
                    <h3 id="dzt-dl-modal-title" className="dzt-dl-modal-title">اختيار نوع التحميل</h3>
                    <p className="dzt-dl-modal-sub" title={r.title}>{r.title}</p>
                  </div>
                </div>
                <button className="dzt-dl-modal-close" onClick={() => setDownloadMenuFor(null)} aria-label="إغلاق">
                  <X size={18} />
                </button>
              </header>

              <div className="dzt-dl-modal-body">
                <div className="dzt-dl-section">
                  <div className="dzt-dl-section-title"><Download size={12} /> اختر نوع الملف</div>
                  <p className="dzt-dl-empty">اختر فيديو لفتحه عبر SSYouTube، أو صوت لاستخراجه عبر AudioFetcher. ستتم عملية التحويل والتنزيل داخل الموقع الخارجي.</p>
                  <div className="dzt-dl-grid">
                    <button
                      type="button"
                      className="dzt-dl-tile"
                      onClick={() => openExternalDownload(r, 'video')}
                      aria-label="فتح تنزيل الفيديو عبر SSYouTube"
                    >
                      <span className="dzt-dl-tile-q"><Video size={19} /></span>
                      <span className="dzt-dl-tile-tag">فيديو · SSYouTube</span>
                    </button>
                    <button
                      type="button"
                      className="dzt-dl-tile dzt-dl-tile-audio"
                      onClick={() => openExternalDownload(r, 'audio')}
                      aria-label="فتح استخراج الصوت عبر AudioFetcher"
                    >
                      <span className="dzt-dl-tile-q"><Music size={19} /></span>
                      <span className="dzt-dl-tile-tag">صوت · AudioFetcher</span>
                    </button>
                  </div>
                  <p className="dzt-dl-empty">AudioFetcher يوفر MP3 وM4A وصيغاً صوتية أخرى. التحويل المجاني محدود عادةً بـ60 دقيقة للفيديو، وقد تنفد السعة اليومية. استخدمه للمحتوى الذي تملك حق تنزيله فقط.</p>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )
      })()}


      {externalFrame && createPortal(
        <div className="dzt-provider-frame-root" role="dialog" aria-modal="true" aria-label={externalFrame.kind === 'video' ? 'تنزيل الفيديو عبر SSYouTube' : 'تنزيل الصوت عبر AudioFetcher'}>
          <button className="dzt-provider-frame-backdrop" onClick={() => setExternalFrame(null)} aria-label="إغلاق نافذة الخدمة" />
          <section className="dzt-provider-frame-panel">
            <header className="dzt-provider-frame-header">
              <div className="dzt-provider-frame-heading">
                <strong>{externalFrame.kind === 'video' ? 'SSYouTube · تنزيل الفيديو' : 'AudioFetcher · استخراج الصوت'}</strong>
                <span title={externalFrame.title}>{externalFrame.title}</span>
              </div>
              <div className="dzt-provider-frame-actions">
                <a href={externalFrame.url} target="_blank" rel="noopener noreferrer">فتح خارجياً</a>
                <button onClick={() => setExternalFrame(null)} aria-label="إغلاق"><X size={18} /></button>
              </div>
            </header>
            <iframe
              className="dzt-provider-frame"
              src={externalFrame.url}
              title={externalFrame.kind === 'video' ? 'SSYouTube' : 'AudioFetcher'}
              referrerPolicy="strict-origin-when-cross-origin"
              allow="clipboard-read; clipboard-write; fullscreen"
              allowFullScreen
            />
            <p className="dzt-provider-frame-hint">إذا لم تظهر الصفحة أو منع الموقع عرضها داخل الإطار، استخدم «فتح خارجياً». قد يفرض الموقع الخارجي قيوداً على التضمين.</p>
          </section>
        </div>,
        document.body
      )}

      {toast && (
        <div className={`dzt-toast dzt-toast-${toast.kind}`} role="status">
          {toast.msg}
        </div>
      )}

      {showBgTip && (
        <div className="dzt-bgtip-overlay" onClick={() => setShowBgTip(false)}>
          <div className="dzt-bgtip" onClick={e => e.stopPropagation()} role="dialog" aria-modal="true">
            <div className="dzt-bgtip-header">
              <span className="dzt-bgtip-icon">🎧</span>
              <span className="dzt-bgtip-title">DZ Tube</span>
              <button className="dzt-bgtip-close" onClick={() => setShowBgTip(false)} aria-label="إغلاق">
                <X size={16} />
              </button>
            </div>
            <p className="dzt-bgtip-lead">إذا أردت التشغيل مع قفل الشاشة:</p>
            <ol className="dzt-bgtip-steps">
              <li>قم بفتح نافذة جديدة</li>
              <li>إذا كان الصوت متوقفاً قم بالضغط على <strong>play</strong> في لوحة إشعارات الهاتف</li>
            </ol>
            <button className="dzt-bgtip-ok" onClick={() => setShowBgTip(false)}>حسناً</button>
          </div>
        </div>
      )}

      {historyOpen && (
        <>
          <div className="dzt-history-overlay" onClick={() => setHistoryOpen(false)} />
          <aside className="dzt-history-panel">
            <div className="dzt-history-header">
              <span className="dzt-history-title"><History size={16} /> سجل التحميلات</span>
              <div className="dzt-history-actions">
                {history.length > 0 && (
                  <button className="dzt-history-clear" onClick={clearHistory} title="مسح الكل"><Trash2 size={14} /></button>
                )}
                <button className="dzt-history-close" onClick={() => setHistoryOpen(false)}><X size={16} /></button>
              </div>
            </div>
            <div className="dzt-history-body">
              {history.length === 0 ? (
                <div className="dzt-history-empty"><History size={28} /><p>لا توجد تحميلات بعد</p></div>
              ) : history.map(h => (
                <div key={h.id} className="dzt-history-item">
                  {h.thumbnail && <img className="dzt-history-thumb" src={h.thumbnail} alt={h.title} loading="lazy" />}
                  <div className="dzt-history-info">
                    <span className="dzt-history-item-title" title={h.title}>{h.title}</span>
                    <span className="dzt-history-meta">{h.format === 'mp3' ? 'MP3' : `MP4 ${h.quality}p`} · {timeAgo(h.timestamp)}</span>
                  </div>
                  <div className="dzt-history-item-actions">
                    <button className="dzt-history-redo" onClick={() => { setQuery(h.url); setHistoryOpen(false); search(h.url) }} title="فتح مجدداً">
                      <RotateCw size={13} />
                    </button>
                    <button className="dzt-history-remove" onClick={() => removeHistory(h.id)}><X size={13} /></button>
                  </div>
                </div>
              ))}
            </div>
          </aside>
        </>
      )}
    </div>
  )
}
