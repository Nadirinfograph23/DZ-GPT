import { useState, useEffect, useRef } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import {
  LayoutGrid, Home, Bot, MessageCircle, BookOpenCheck,
  Video, BarChart2, Wrench, Globe, ScanText, X, ChevronRight,
  FileSpreadsheet, Gamepad2, Github, Radio, Award, Clapperboard, FolderOpen, Image, Box
} from 'lucide-react'
import '../styles/quick-nav.css'

interface NavItem {
  path: string
  label: string
  labelEn: string
  icon: React.ReactNode
  color: string
  external?: boolean
}

const NAV_ITEMS: NavItem[] = [
  { path: '/',             label: 'الرئيسية',     labelEn: 'Home',         icon: <Home size={18} />,            color: '#c8ff00' },
  { path: '/dz-agent',     label: 'DZ Agent',     labelEn: 'AI Chat',      icon: <Bot size={18} />,             color: '#4ade80' },
  { path: '/dzchat',       label: 'DZ Chat',      labelEn: 'Live Chat',    icon: <MessageCircle size={18} />,   color: '#38bdf8' },
  { path: '/quran',        label: 'موسوعة المسلم', labelEn: 'Muslim Encyclopedia', icon: <BookOpenCheck size={18} />, color: '#d6b56d' },
  { path: '/dz-tube',      label: 'DZ Tube',      labelEn: 'Video AI',     icon: <Video size={18} />,           color: '#f87171' },
  { path: '/dz-cinema',    label: 'DZ VISION',    labelEn: 'Cinema & Docs', icon: <Clapperboard size={18} />,     color: '#c084fc' },
  { path: '/stats',        label: 'الإحصائيات',   labelEn: 'Stats',        icon: <BarChart2 size={18} />,       color: '#34d399' },
  { path: '/tools',        label: 'الأدوات',      labelEn: 'Tools',        icon: <Wrench size={18} />,          color: '#fb923c' },
  { path: '/web-builder',  label: 'Web Builder',  labelEn: 'Site Builder', icon: <Globe size={18} />,           color: '#a78bfa' },
  { path: '/ocr-dz',       label: 'OCR DZ',       labelEn: 'Text Scanner', icon: <ScanText size={18} />,        color: '#f472b6' },
  { path: '/excel',        label: 'DZ Excel',     labelEn: 'Smart Sheets', icon: <FileSpreadsheet size={18} />, color: '#4ade80' },
  { path: '/le3ba',        label: 'DZ Le3ba',     labelEn: 'Word Games',   icon: <Gamepad2 size={18} />,        color: '#fb7185' },
  { path: '/dz-3d-g',       label: 'DZ 3D G',       labelEn: '3D Browser Games', icon: <Box size={18} />,           color: '#a78bfa' },
  { path: '/github-agent', label: 'DZ GitHub',    labelEn: 'Git Deploy',   icon: <Github size={18} />,          color: '#60a5fa' },
  { path: '/radio',        label: 'DZ Radio',     labelEn: 'Live Radio',   icon: <Radio size={18} />,           color: '#38bdf8' },
  { path: '/media',        label: 'DZ Media',     labelEn: 'صور وفيديو AI', icon: <Image size={18} />,           color: '#e879f9' },
  { path: '/my-projects',  label: 'مشاريعي',      labelEn: 'My Projects',  icon: <FolderOpen size={18} />,      color: '#34d399' },
  {
    path: '/certificate',
    label: 'Certificate',
    labelEn: 'شهادة DZ Agent',
    icon: <Award size={18} />,
    color: '#f59e0b',
  },
]

const HIDE_ON: string[] = []

export default function QuickNav() {
  const [open, setOpen]       = useState(false)
  const [visible, setVisible] = useState(false)
  const navigate    = useNavigate()
  const { pathname } = useLocation()
  const drawerRef   = useRef<HTMLDivElement>(null)
  const fabRef = useRef<HTMLButtonElement>(null)
  const dragRef = useRef<{ pointerId: number; startX: number; startY: number; originX: number; originY: number; currentX: number; currentY: number; moved: boolean } | null>(null)
  const suppressClickRef = useRef(false)
  const [fabPosition, setFabPosition] = useState<{ x: number; y: number } | null>(null)
  const [showDragHint, setShowDragHint] = useState(false)
  // Native Android / installed PWA experience: persistent navigation, no floating FAB.
  const appMode = typeof window !== 'undefined' && (
    window.matchMedia?.('(display-mode: standalone)').matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true ||
    Boolean((window as Window & { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor?.isNativePlatform?.()) ||
    new URLSearchParams(window.location.search).get('dzapp') === 'android'
  )

  useEffect(() => {
    try {
      const saved = localStorage.getItem('dz-qnav-fab-position')
      if (!saved) return
      const parsed = JSON.parse(saved)
      if (Number.isFinite(parsed?.x) && Number.isFinite(parsed?.y)) {
        const width = fabRef.current?.offsetWidth || 50
        const height = fabRef.current?.offsetHeight || 50
        setFabPosition({
          x: Math.max(8, Math.min(window.innerWidth - width - 8, parsed.x)),
          y: Math.max(8, Math.min(window.innerHeight - height - 8, parsed.y)),
        })
      }
    } catch { /* Ignore invalid or unavailable saved position */ }
  }, [])

  const onFabPointerDown = (event: React.PointerEvent<HTMLButtonElement>) => {
    if (event.button !== 0) return
    const rect = event.currentTarget.getBoundingClientRect()
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      originX: rect.left,
      originY: rect.top,
      currentX: rect.left,
      currentY: rect.top,
      moved: false,
    }
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  const onFabPointerMove = (event: React.PointerEvent<HTMLButtonElement>) => {
    const drag = dragRef.current
    if (!drag || drag.pointerId !== event.pointerId) return
    const dx = event.clientX - drag.startX
    const dy = event.clientY - drag.startY
    if (!drag.moved && Math.hypot(dx, dy) < 5) return
    drag.moved = true
    drag.currentX = Math.max(8, Math.min(window.innerWidth - event.currentTarget.offsetWidth - 8, drag.originX + dx))
    drag.currentY = Math.max(8, Math.min(window.innerHeight - event.currentTarget.offsetHeight - 8, drag.originY + dy))
    suppressClickRef.current = true
    const width = event.currentTarget.offsetWidth
    const height = event.currentTarget.offsetHeight
    setFabPosition({ x: drag.currentX, y: drag.currentY })
  }

  const onFabPointerUp = (event: React.PointerEvent<HTMLButtonElement>) => {
    const drag = dragRef.current
    if (!drag || drag.pointerId !== event.pointerId) return
    dragRef.current = null
    if (drag.moved) {
      const next = { x: drag.currentX, y: drag.currentY }
      setFabPosition(next)
      try { localStorage.setItem('dz-qnav-fab-position', JSON.stringify(next)) } catch { /* Storage is optional */ }
    }
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
  }

  useEffect(() => {
    if (HIDE_ON.includes(pathname)) { setVisible(false); return }
    setVisible(true)
  }, [pathname])

  // Show the drag hint only on the homepage, for four seconds per visit/reload.
  useEffect(() => {
    if (appMode || pathname !== '/') {
      setShowDragHint(false)
      return
    }
    setShowDragHint(true)
    const timer = window.setTimeout(() => setShowDragHint(false), 4000)
    return () => window.clearTimeout(timer)
  }, [pathname, appMode])

  useEffect(() => {
    const handler = () => setOpen(true)
    window.addEventListener('dz:open-quicknav', handler)
    return () => window.removeEventListener('dz:open-quicknav', handler)
  }, [])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  useEffect(() => {
    if (!open) return
    const onClickOut = (e: MouseEvent) => {
      if (drawerRef.current && !drawerRef.current.contains(e.target as Node)) setOpen(false)
    }
    setTimeout(() => document.addEventListener('mousedown', onClickOut), 10)
    return () => document.removeEventListener('mousedown', onClickOut)
  }, [open])

  if (!visible) return null

  const go = (item: NavItem) => {
    setOpen(false)
    if (item.external) {
      window.open(item.path, '_blank')
    } else {
      navigate(item.path)
    }
  }

  return (
    <>
      {open && <div className="qnav-backdrop" onClick={() => setOpen(false)} />}

      {appMode ? (
        <nav className="qnav-app-bar" aria-label="التنقل الرئيسي">
          {[
            { path: '/', label: 'الرئيسية', icon: <Home size={21} /> },
            { path: '/dz-agent', label: 'المساعد', icon: <Bot size={21} /> },
            { path: '/dz-cinema', label: 'DZ VISION', icon: <Clapperboard size={21} /> },
            { path: '/tools', label: 'الأدوات', icon: <Wrench size={21} /> },
          ].map(item => {
            const active = item.path === '/' ? pathname === '/' : pathname === item.path || pathname.startsWith(item.path + '/')
            return <button key={item.path} className={`qnav-app-tab${active ? ' qnav-app-tab--active' : ''}`} onClick={() => navigate(item.path)} aria-current={active ? 'page' : undefined}>
              <span className="qnav-app-tab-icon">{item.icon}</span><span>{item.label}</span>
            </button>
          })}
          <button className={`qnav-app-tab qnav-app-services${open ? ' qnav-app-tab--active' : ''}`} onClick={() => setOpen(v => !v)} aria-expanded={open}>
            <span className="qnav-app-tab-icon"><LayoutGrid size={21} /></span><span>الخدمات</span>
          </button>
        </nav>
      ) : (
      <button
        ref={fabRef}
        className={`qnav-fab${open ? ' qnav-fab--open' : ''}`}
        style={fabPosition ? { left: fabPosition.x, top: fabPosition.y, right: 'auto', transform: 'none' } : undefined}
        onPointerDown={onFabPointerDown}
        onPointerMove={onFabPointerMove}
        onPointerUp={onFabPointerUp}
        onPointerCancel={onFabPointerUp}
        onClick={() => {
          if (suppressClickRef.current) { suppressClickRef.current = false; return }
          setOpen(v => !v)
        }}
        title="قائمة التنقل السريع"
        aria-label="Quick navigation"
      >
        {open ? <X size={20} /> : <LayoutGrid size={20} />}
      </button>
      )}

      {showDragHint && (
        <div
          className="qnav-drag-hint"
          role="status"
          aria-live="polite"
          style={fabPosition ? {
            left: Math.max(8, Math.min(window.innerWidth - 192, fabPosition.x + (fabRef.current?.offsetWidth || 50) / 2 - 92)),
            top: Math.max(8, fabPosition.y - 42),
            right: 'auto',
          } : undefined}
        >
          يمكنك تحريك زر القائمة
          <span className="qnav-drag-hint-arrow" aria-hidden="true" />
        </div>
      )}

      <div ref={drawerRef} className={`qnav-drawer${appMode ? ' qnav-app-drawer' : ''}${open ? ' qnav-drawer--open' : ''}`}>
        <div className="qnav-drawer-header">
          <span className="qnav-drawer-title">{appMode ? "كل خدمات DZ AGENT" : "تنقل سريع"}</span>
          <button className="qnav-drawer-close" onClick={() => setOpen(false)} aria-label="Close">
            <X size={16} />
          </button>
        </div>

        <nav className="qnav-list">
          {NAV_ITEMS.map(item => {
            const active = !item.external && (pathname === item.path ||
              (item.path !== '/' && pathname.startsWith(item.path)))
            return (
              <button
                key={item.path}
                className={`qnav-item${active ? ' qnav-item--active' : ''}`}
                style={{ '--item-color': item.color } as React.CSSProperties}
                onClick={() => go(item)}
              >
                <span className="qnav-item-icon">{item.icon}</span>
                <span className="qnav-item-text">
                  <span className="qnav-item-label">{item.label}</span>
                  <span className="qnav-item-sub">{item.labelEn}</span>
                </span>
                {active && <span className="qnav-item-active-dot" />}
                {!active && <ChevronRight size={14} className="qnav-item-arrow" />}
              </button>
            )
          })}
        </nav>

        <div className="qnav-drawer-footer">
          <span>{appMode ? "DZ AGENT · مساحة واحدة لكل خدماتك" : "DZ AGENT"}</span>
          <span className="qnav-version">v5</span>
        </div>
      </div>
    </>
  )
}
