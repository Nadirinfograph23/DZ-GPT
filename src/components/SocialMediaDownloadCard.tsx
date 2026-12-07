import { useState } from 'react'
import { Download, ExternalLink, Loader2 } from 'lucide-react'

type Props = {
  url: string
  platform: 'facebook' | 'tiktok'
}

export default function SocialMediaDownloadCard({ url, platform }: Props) {
  const [starting, setStarting] = useState(false)
  const label = platform === 'facebook' ? 'Facebook' : 'TikTok'
  const downloadUrl = '/api/social-download?url=' + encodeURIComponent(url)

  return (
    <section className="dz-social-download-card" dir="rtl">
      <div className="dz-social-download-card__head">
        <span className="dz-social-download-card__brand">
          {platform === 'facebook' ? '📘' : '🎵'} {label}
        </span>
        <a href={url} target="_blank" rel="noopener noreferrer" aria-label="فتح الرابط الأصلي">
          <ExternalLink size={15} />
        </a>
      </div>
      <p className="dz-social-download-card__note">تم التعرف على رابط الفيديو. يمكنك تنزيل النسخة المتاحة للعامة.</p>
      <a
        className="dz-social-download-card__button"
        href={downloadUrl}
        onClick={() => setStarting(true)}
        aria-disabled={starting}
      >
        {starting ? <><Loader2 size={17} className="dz-social-download-card__spin" /> جارٍ بدء التنزيل…</> : <><Download size={17} /> تنزيل الفيديو</>}
      </a>
      <p className="dz-social-download-card__foot">يدعم روابط الفيديو العامة فقط، وقد لا تعمل الروابط الخاصة أو المحمية.</p>
    </section>
  )
}
