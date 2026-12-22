import { useNavigate } from 'react-router-dom'
import { ArrowRight, Award } from 'lucide-react'

export default function DZCertificate() {
  const navigate = useNavigate()

  return (
    <main dir="rtl" style={{ minHeight: '100vh', background: '#0b1020', color: '#e8ecf4', display: 'flex', flexDirection: 'column' }}>
      <header style={{ minHeight: 58, padding: '10px 16px', display: 'flex', alignItems: 'center', gap: 12, borderBottom: '1px solid rgba(148,163,184,.16)', background: 'rgba(11,16,32,.92)' }}>
        <button type="button" onClick={() => navigate(-1)} aria-label="العودة" style={{ width: 38, height: 38, borderRadius: 12, border: '1px solid rgba(148,163,184,.22)', background: 'rgba(255,255,255,.06)', color: 'inherit', display: 'grid', placeItems: 'center', cursor: 'pointer' }}><ArrowRight size={19} /></button>
        <Award size={21} color="#f5c842" />
        <strong style={{ fontSize: 15 }}>شهادة التقييم التقني — DZ AGENT</strong>
      </header>
      <iframe title="شهادة تقييم DZ Agent — Replit وChatGPT" src="/dz-agent-certificate.html" style={{ width: '100%', flex: '1 1 auto', minHeight: 'calc(100vh - 59px)', border: 0, display: 'block', background: '#0e1525' }} />
    </main>
  )
}
