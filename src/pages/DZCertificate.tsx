import certificateHtml from '../../public/dz-agent-certificate.html?raw'

export default function DZCertificate() {
  return (
    <main dir="rtl" style={{ width: '100%', maxWidth: '100vw', minWidth: 0, height: '100dvh', minHeight: 0, overflow: 'hidden', background: '#0b1020' }}>
      <iframe
        title="شهادة تقييم DZ Agent — Replit وOpenAI"
        srcDoc={certificateHtml}
        loading="eager"
        style={{ width: '100%', maxWidth: '100%', minWidth: 0, height: '100dvh', minHeight: 0, border: 0, display: 'block', background: '#0e1525', overscrollBehavior: 'contain' }}
      />
    </main>
  )
}
