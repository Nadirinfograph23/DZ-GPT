import { useState, useEffect, useCallback, useRef, KeyboardEvent, useMemo } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router-dom'
import {
  ArrowLeft, Download, Loader2, Search, Music, Video, Eye, Clock, History, Trash2,
  RotateCw, X, Play, Headphones, ChevronDown, Plus, Sparkles, Radio, BookOpen,
  GraduationCap, Trophy, Newspaper, Film, TrendingUp, CheckSquare, Square, ListChecks,
  SkipForward, Heart, Tv, ExternalLink,
} from 'lucide-react'
import { useMiniPlayer } from '../context/MiniPlayerContext'
import { warmTrackUrl } from '../utils/playerEnhancements'
import { LIVE_CHANNELS, type LiveLanguage } from '../lib/dz-tube-live'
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
    const destination = provider === 'video'
      ? new URL('https://www.ssyoutube.com/watch')
      : new URL('https://ytmp3.nz/')
    if (provider === 'video') destination.searchParams.set('v', videoId)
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
  const [activeCategory, setActiveCategory] = useState<string | null>(null)
  const [history, setHistory] = useState<HistoryItem[]>(() => loadHistory())
  const [historyOpen, setHistoryOpen] = useState(false)
  const [liveOpen, setLiveOpen] = useState(false)
  const [liveLanguage, setLiveLanguage] = useState<LiveLanguage>('ar')
  const [selectedLiveId, setSelectedLiveId] = useState('aljazeera-ar')
  const selectedLiveChannel = LIVE_CHANNELS.find(channel => channel.id === selectedLiveId) || LIVE_CHANNELS[0]
  const visibleLiveChannels = LIVE_CHANNELS.filter(channel => channel.language === liveLanguage)
  const [favorites, setFavorites] = useState<FavoriteItem[]>(() => loadFavorites())
  const favoriteIds = useMemo(() => new Set(favorites.map(f => f.id)), [favorites])
  const [toast, setToast] = useState<{ msg: string; kind: 'ok' | 'err' } | null>(null)
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const showToast = useCallback((msg: string, kind: 'ok' | 'err' = 'ok') => {
    setToast({ msg, kind })
    if (toastTimer.current) clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => setToast(null), 2400)
  }, [])
  const inputRef = useRef<HTMLInputElement>(null)
  const resultsTopRef = useRef<HTMLDivElement>(null)

  // DZTUBE uses external providers only: SS for video and YTMP3 for audio.
  const openExternalDownload = (r: Pick<SearchResult, 'id' | 'url' | 'title'>, kind: 'video' | 'audio') => {
    const destination = getExternalDownloaderUrl(r.url, r.id, kind)
    if (!destination) {
      showToast('تعذر إنشاء رابط الخدمة الخارجية لهذا الفيديو', 'err')
      return
    }
    // YTMP3 accepts a pasted YouTube URL; copy the source URL before opening its MP3 tool.
    if (kind === 'audio') void navigator.clipboard?.writeText(r.url).catch(() => {})
    // Open the provider in a separate tab so DZ Tube and its player remain available.
    const link = document.createElement('a')
    link.href = destination
    link.target = '_blank'
    link.rel = 'noopener noreferrer'
    link.click()
    setDownloadMenuFor(null)
    showToast(kind === 'audio'
      ? 'تم فتح YTMP3 — الصق رابط الفيديو في الخانة لتحويله إلى MP3'
      : 'تم فتح SSYouTube في تبويب جديد — DZ Tube ما زال مفتوحاً')
  }

  useEffect(() => { saveHistory(history) }, [history])
  useEffect(() => { saveFavorites(favorites) }, [favorites])
  useEffect(() => { inputRef.current?.focus() }, [])

  useEffect(() => {
    if (!liveOpen) return
    const onKey = (event: globalThis.KeyboardEvent) => { if (event.key === 'Escape') setLiveOpen(false) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [liveOpen])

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
    player.play({
      id: r.id,
      url: r.url,
      title: r.title,
      thumbnail: r.thumbnail,
      channel: r.channel,
      duration: r.duration,
    })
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
        <button className="dzt-live-btn" onClick={() => setLiveOpen(true)} aria-label="فتح القنوات المباشرة" title="قنوات مباشرة">
          <span className="dzt-live-btn-dot" /><Tv size={16} /><span>Live</span>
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

      {liveOpen && createPortal(
        <div className="dzt-live-modal-root" role="dialog" aria-modal="true" aria-labelledby="dzt-live-title" dir="rtl">
          <button className="dzt-live-modal-backdrop" onClick={() => setLiveOpen(false)} aria-label="إغلاق القنوات المباشرة" />
          <section className="dzt-live-modal-card">
            <header className="dzt-live-modal-head">
              <div className="dzt-live-modal-heading">
                <span className="dzt-live-modal-icon"><Tv size={19} /></span>
                <div><h2 id="dzt-live-title">البث المباشر</h2><p>قنوات إخبارية مجانية من المصادر الرسمية</p></div>
              </div>
              <button className="dzt-live-modal-close" onClick={() => setLiveOpen(false)} aria-label="إغلاق"><X size={19} /></button>
            </header>
            <div className="dzt-live-languages" role="tablist" aria-label="لغة القنوات">
              {([{id:'ar',label:'العربية',flag:'🇩🇿'},{id:'fr',label:'Français',flag:'🇫🇷'},{id:'en',label:'English',flag:'🇬🇧'}] as const).map(language => (
                <button key={language.id} role="tab" aria-selected={liveLanguage === language.id} className={liveLanguage === language.id ? 'active' : ''} onClick={() => { setLiveLanguage(language.id); const first = LIVE_CHANNELS.find(channel => channel.language === language.id); if (first) setSelectedLiveId(first.id) }}>
                  <span>{language.flag}</span>{language.label}
                </button>
              ))}
            </div>
            <div className="dzt-live-content">
              <div className="dzt-live-channel-list" aria-label="قائمة القنوات">
                {visibleLiveChannels.map(channel => (
                  <button key={channel.id} className={selectedLiveId === channel.id ? 'dzt-live-channel active' : 'dzt-live-channel'} onClick={() => setSelectedLiveId(channel.id)}>
                    <span className="dzt-live-channel-mark"><Tv size={16} /></span>
                    <span className="dzt-live-channel-copy"><strong>{channel.name}</strong><small>{channel.description}</small></span>
                    {channel.externalUrl ? <ExternalLink size={14} /> : <span className="dzt-live-channel-dot" />}
                  </button>
                ))}
              </div>
              <div className="dzt-live-viewer">
                <div className="dzt-live-viewer-title"><span className="dzt-live-channel-dot" />{selectedLiveChannel.name}</div>
                {selectedLiveChannel.channelId ? (
                  <div className="dzt-live-video"><iframe src={`https://www.youtube.com/embed/live_stream?channel=${selectedLiveChannel.channelId}&autoplay=1&rel=0`} title={`بث مباشر ${selectedLiveChannel.name}`} allow="autoplay; encrypted-media; picture-in-picture; web-share" allowFullScreen /></div>
                ) : (
                  <div className="dzt-live-external"><Tv size={34} /><strong>{selectedLiveChannel.name}</strong><p>{selectedLiveChannel.note}</p><a href={selectedLiveChannel.externalUrl} target="_blank" rel="noopener noreferrer">فتح البث عبر beIN الرسمي <ExternalLink size={14} /></a></div>
                )}
                <p className="dzt-live-disclaimer">البث مقدم من القنوات المالكة عبر YouTube أو موقعها الرسمي. قد يتوقف أو يُحجب حسب البلد وحقوق البث.</p>
              </div>
            </div>
          </section>
        </div>, document.body
      )}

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
                          title="فتح الصوت عبر YTMP3"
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
                  <p className="dzt-dl-empty">اختر فيديو لفتحه عبر SSYouTube، أو صوت لاستخراجه عبر YTMP3. ستتم عملية التحويل والتنزيل داخل الموقع الخارجي.</p>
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
                      aria-label="فتح استخراج الصوت عبر YTMP3"
                    >
                      <span className="dzt-dl-tile-q"><Music size={19} /></span>
                      <span className="dzt-dl-tile-tag">صوت · YTMP3</span>
                    </button>
                  </div>
                  <p className="dzt-dl-empty">YTMP3 يفتح أداة تحويل MP3 خارجية. انسخ DZ Tube رابط الفيديو تلقائياً لتلصقه في خانة التحويل؛ شروط الخدمة وحدودها قد تتغير. استخدمه للمحتوى الذي تملك حق تنزيله فقط.</p>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )
      })()}


      {toast && (
        <div className={`dzt-toast dzt-toast-${toast.kind}`} role="status">
          {toast.msg}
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
