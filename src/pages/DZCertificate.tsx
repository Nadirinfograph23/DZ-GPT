import { useNavigate } from 'react-router-dom'
import { ArrowRight, Award } from 'lucide-react'
import certificateHtml from '../../public/dz-agent-certificate.html?raw'

export default function DZCertificate() {
  const navigate = useNavigate()

  return (
    <main dir="rtl" style={{ width: '100%', maxWidth: '100vw', minWidth: 0, height: '100dvh', minHeight: 0, overflow: 'hidden', background: '#0b1020', color: '#e8ecf4', display: 'flex', flexDirection: 'column' }}>
      <header style={{ minHeight: 58, flex: '0 0 58px', padding: '10px 16px', display: 'flex', alignItems: 'center', gap: 12, borderBottom: '1px solid rgba(148,163,184,.16)', background: 'rgba(11,16,32,.92)' }}>
        <button type="button" onClick={() => navigate(-1)} aria-label="العودة" style={{ width: 38, height: 38, borderRadius: 12, border: '1px solid rgba(148,163,184,.22)', background: 'rgba(255,255,255,.06)', color: 'inherit', display: 'grid', placeItems: 'center', cursor: 'pointer' }}><ArrowRight size={19} /></button>
        <Award size={21} color="#f5c842" />
        <strong style={{ fontSize: 15 }}>شهادة التقييم التقني — DZ AGENT</strong>
      </header>
      <iframe
        title="شهادة تقييم DZ Agent — Replit وChatGPT"
        srcDoc={certificateHtml}
        loading="eager"
        style={{ width: '100%', maxWidth: '100%', minWidth: 0, height: 'calc(100dvh - 58px)', minHeight: 0, flex: '1 1 0', border: 0, display: 'block', background: '#0e1525', overscrollBehavior: 'contain' }}
      />
    </main>
  )
}
