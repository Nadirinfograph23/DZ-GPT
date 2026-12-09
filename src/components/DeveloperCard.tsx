import '../styles/dev-card.css'

export const DEVELOPER = {
  name: 'Nadir Infograph',
  fullName: 'نذير حوامرية',
  avatar: 'https://i.postimg.cc/Y0zgGHqt/FB-IMG-1775858111445.jpg',
  facebookUsername: 'nadir.infograph.2025',
  facebookWeb: 'https://www.facebook.com/nadir.infograph.2025/',
  instagram: 'https://www.instagram.com/nadir.infograph?igsh=ZmJsZGhheXB0emli',
  tiktok: 'https://www.tiktok.com/@nadirinfograph2',
  youtube: 'https://www.youtube.com/@Nadirinfograph',
  tv: 'https://youtu.be/-DPOFfvRS-Q?si=TOkP1VFTApMcktJ7',
  certificate: 'https://dzagent.app/dz-agent-certificate.html',
}

export function DeveloperCard() {
  return (
    <section className="dev-card dev-card--profile" dir="rtl" aria-label="السيرة الذاتية للمطور">
      <div className="dev-card-cover">
        <span className="dev-card-kicker">ملف تعريفي · DEVELOPER PROFILE</span>
        <span className="dev-card-flag">🇩🇿</span>
      </div>
      <div className="dev-card-main">
        <div className="dev-card-identity">
          <span className="dev-card-avatar-wrap">
            <img className="dev-card-avatar" src={DEVELOPER.avatar} alt={DEVELOPER.name} />
            <svg className="dev-card-verified" viewBox="0 0 24 24" role="img" aria-label="شارة توثيق زرقاء">
              <circle cx="12" cy="12" r="11" fill="#1877F2" />
              <path d="m6.8 12.2 3.35 3.35 7.1-7.1" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
          <div className="dev-card-info">
            <span className="dev-card-label">مطور DZ AGENT</span>
            <h3 className="dev-card-name">{DEVELOPER.fullName}</h3>
            <span className="dev-card-handle">{DEVELOPER.name}</span>
            <span className="dev-card-role">مطوّر ومهندس ذكاء اصطناعي · الجزائر</span>
          </div>
        </div>

        <p className="dev-card-bio">
          منشئ منصة <strong>DZ AGENT</strong>، يعمل على تطوير حلول الذكاء الاصطناعي والأنظمة متعددة الوكلاء،
          مع اهتمام بمعالجة اللغة الطبيعية ودعم الدارجة الجزائرية.
        </p>

        <div className="dev-card-section">
          <span className="dev-card-section-title">مجالات التخصص</span>
          <div className="dev-card-skills">
            <span>AI Development</span>
            <span>Multi-Agent Systems</span>
            <span>NLP</span>
            <span>Full-Stack</span>
            <span>الدارجة الجزائرية</span>
          </div>
        </div>

        <a className="dev-card-feature" href={DEVELOPER.tv} target="_blank" rel="noopener noreferrer">
          <span className="dev-card-feature-icon">📺</span>
          <span><strong>ظهور إعلامي</strong><small>ضيف بالتلفزيون الوطني الجزائري في موضوع الذكاء الاصطناعي</small></span>
          <span className="dev-card-arrow">↗</span>
        </a>

        <a className="dev-card-certificate" href={DEVELOPER.certificate} target="_blank" rel="noopener noreferrer">
          🏅 الاطلاع على شهادة Replit الرسمية <span>↗</span>
        </a>

        <div className="dev-card-socials" aria-label="روابط التواصل">
          <a className="dev-social dev-social--facebook" href={DEVELOPER.facebookWeb} target="_blank" rel="noopener noreferrer">Facebook · حساب المطور ↗</a>
          <a className="dev-social" href={DEVELOPER.instagram} target="_blank" rel="noopener noreferrer">Instagram ↗</a>
          <a className="dev-social" href={DEVELOPER.tiktok} target="_blank" rel="noopener noreferrer">TikTok ↗</a>
          <a className="dev-social" href={DEVELOPER.youtube} target="_blank" rel="noopener noreferrer">YouTube ↗</a>
        </div>
      </div>
    </section>
  )
}

export default DeveloperCard
