import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ChevronLeft, ChevronRight, ExternalLink, Gamepad2, Pause, Play, Search, Sparkles, Smartphone, MonitorPlay, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { DZ_3D_CATEGORIES, DZ_3D_FEATURED_IDS, DZ_3D_GAMES, type DZ3DCategory, type DZ3DGame } from '../lib/dz-3d-games';
import '../styles/dz-3d-g.css';

function GameCard({ game, index, onPlayEmbedded }: { game: DZ3DGame; index: number; onPlayEmbedded: (game: DZ3DGame) => void }) {
  return (
    <article className="dz3dg-card" style={{ animationDelay: `${Math.min(index, 12) * 35}ms` }}>
      <a className="dz3dg-card-art" href={game.url} target="_blank" rel="noopener noreferrer" style={{ background: game.gradient }} aria-label={`العب ${game.title} في المتصفح`}>
        <span className="dz3dg-card-symbol" aria-hidden="true">{game.symbol}</span>
        <span className="dz3dg-card-art-shade" />
        <span className="dz3dg-card-category">{DZ_3D_CATEGORIES.find((category) => category.id === game.category)?.label}</span>
        {game.aiBuilt && <span className="dz3dg-ai-mark"><Sparkles size={12} /> AI</span>}
        <span className="dz3dg-card-play"><Gamepad2 size={18} /> العب الآن</span>
      </a>
      <div className="dz3dg-card-info">
        <div className="dz3dg-card-title-row">
          <h3>{game.title}</h3>
          {game.mobile === 'yes' ? <Smartphone size={15} aria-label="يدعم اللمس" /> : null}
        </div>
        <p className="dz3dg-card-subtitle">{game.subtitle}</p>
        <p className="dz3dg-card-description">{game.description}</p>
        {game.embedUrl && <button className="dz3dg-embed-link" type="button" onClick={() => onPlayEmbedded(game)}><MonitorPlay size={15} /> تشغيل داخل DZ 3D G</button>}
        <a className="dz3dg-play-link" href={game.url} target="_blank" rel="noopener noreferrer">فتح صفحة اللعبة الأصلية <ExternalLink size={14} /></a>
      </div>
    </article>
  );
}

export default function DZ3DG() {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<'all' | DZ3DCategory>('all');
  const [aiOnly, setAiOnly] = useState(false);
  const [embeddedGame, setEmbeddedGame] = useState<DZ3DGame | null>(null);
  const [activeSlide, setActiveSlide] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);
  const carouselRef = useRef<HTMLDivElement | null>(null);

  const filteredGames = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase();
    return DZ_3D_GAMES.filter((game) => {
      const categoryMatches = activeCategory === 'all' || game.category === activeCategory;
      const aiMatches = !aiOnly || game.aiBuilt;
      const queryMatches = !normalized || `${game.title} ${game.subtitle} ${game.description}`.toLocaleLowerCase().includes(normalized);
      return categoryMatches && aiMatches && queryMatches;
    });
  }, [query, activeCategory, aiOnly]);

  const featuredGames = useMemo(() => DZ_3D_FEATURED_IDS
    .map((id) => DZ_3D_GAMES.find((game) => game.id === id))
    .filter((game): game is DZ3DGame => Boolean(game)), []);

  useEffect(() => {
    const viewport = carouselRef.current;
    if (!viewport || featuredGames.length < 1) return;
    viewport.scrollTo({ left: activeSlide * viewport.clientWidth, behavior: 'smooth' });
  }, [activeSlide, featuredGames.length]);

  useEffect(() => {
    if (!autoPlay || featuredGames.length < 2) return;
    const timer = window.setInterval(() => {
      setActiveSlide((current) => (current + 1) % featuredGames.length);
    }, 5200);
    return () => window.clearInterval(timer);
  }, [autoPlay, featuredGames.length]);

  return (
    <main className="dz3dg-root" dir="rtl">
      <header className="dz3dg-header">
        <button className="dz3dg-back" onClick={() => navigate('/')} aria-label="العودة إلى الرئيسية"><ArrowLeft size={19} /></button>
        <a className="dz3dg-brand" href="#top" aria-label="DZ 3D G"><span className="dz3dg-brand-mark">DZ</span><span>3D G</span></a>
        <span className="dz3dg-header-tag"><Gamepad2 size={15} /> BROWSER GAMES</span>
      </header>

      <section className="dz3dg-hero" id="top">
        <div className="dz3dg-hero-copy">
          <span className="dz3dg-eyebrow"><Sparkles size={14} /> NEXT-GEN BROWSER ARCADE</span>
          <h1>DZ <em>3D G</em></h1>
          <p>عالم من الألعاب ثلاثية الأبعاد — شغّل ألعابك مباشرة من المتصفح، دون تثبيت أو تحميل تطبيقات.</p>
          <div className="dz3dg-hero-actions">
            <a href={featuredGames[0]?.url} target="_blank" rel="noopener noreferrer" className="dz3dg-primary-btn"><Gamepad2 size={17} /> اكتشف الألعاب</a>
            <span className="dz3dg-live-note"><span /> {DZ_3D_GAMES.length} لعبة في المكتبة</span>
          </div>
        </div>
        <a className="dz3dg-hero-art" href={featuredGames[0]?.url} target="_blank" rel="noopener noreferrer" style={{ background: featuredGames[0]?.gradient }}>
          <span className="dz3dg-hero-orbit dz3dg-orbit-one" /><span className="dz3dg-hero-orbit dz3dg-orbit-two" />
          <span className="dz3dg-hero-ghost">👻</span><span className="dz3dg-hero-game-label">FEATURED GAME</span>
          <strong>GHOSTRUN<br />ARCADE</strong><span className="dz3dg-hero-play"><Gamepad2 size={18} /> العب الآن <ExternalLink size={13} /></span>
        </a>
      </section>

      {embeddedGame?.embedUrl && (
        <section className="dz3dg-player-section" aria-label={`مشغل ${embeddedGame.title}`}>
          <div className="dz3dg-player-heading">
            <div><span>PLAYING INSIDE DZ 3D G</span><h2>{embeddedGame.title}</h2></div>
            <div className="dz3dg-player-actions">
              <a href={embeddedGame.url} target="_blank" rel="noopener noreferrer">فتح المصدر <ExternalLink size={14} /></a>
              <button type="button" onClick={() => setEmbeddedGame(null)} aria-label="إغلاق المشغل"><X size={18} /> إغلاق</button>
            </div>
          </div>
          <div className="dz3dg-iframe-wrap">
            <iframe key={embeddedGame.id} src={embeddedGame.embedUrl} title={`لعبة ${embeddedGame.title}`} loading="lazy" allow="fullscreen; autoplay; gamepad; accelerometer; gyroscope; screen-wake-lock; orientation-lock" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" sandbox={embeddedGame.source === 'MWO' ? undefined : "allow-scripts allow-same-origin allow-forms allow-pointer-lock allow-popups allow-downloads"} />
          </div>
          <p className="dz3dg-player-note">{embeddedGame.source === 'MWO' ? 'يتم تشغيل اللعبة من خوادم Most Wanted Online. أول تشغيل قد يستهلك قرابة 2 GB من البيانات؛ استخدم Wi‑Fi، واسمح بالعرض الأفقي على الهاتف. إذا منع الناشر التضمين أو لم تعمل اللعبة داخل الإطار، افتح المصدر في تبويب مستقل.' : 'اللعبة تُحمّل من خوادم الناشر مباشرة. إذا منع الناشر التضمين أو لم تعمل على جهازك، استخدم رابط فتح المصدر.'}</p>
        </section>
      )}

      <section className="dz3dg-toolbar" aria-label="البحث والتصنيفات">
        <label className="dz3dg-search"><Search size={18} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="ابحث عن لعبة..." aria-label="ابحث عن لعبة" /></label>
        <button className={`dz3dg-ai-filter${aiOnly ? ' active' : ''}`} onClick={() => setAiOnly((value) => !value)}><Sparkles size={15} /> ألعاب AI فقط</button>
      </section>

      <nav className="dz3dg-categories" aria-label="تصنيفات الألعاب">
        {DZ_3D_CATEGORIES.map((category) => <button key={category.id} className={`dz3dg-category${activeCategory === category.id ? ' active' : ''}`} onClick={() => setActiveCategory(category.id)}>{category.label}</button>)}
      </nav>

      {!query && activeCategory === 'all' && !aiOnly && featuredGames.length > 0 && (
        <section className="dz3dg-section dz3dg-featured-section" aria-label="أفضل الألعاب">
          <div className="dz3dg-section-heading"><div><span>HAND-PICKED BROWSER GAMES</span><h2>أفضل الألعاب</h2></div><span className="dz3dg-section-count">تتغير تلقائياً · {featuredGames.length} ألعاب</span></div>
          <div className="dz3dg-carousel-shell">
            <div className="dz3dg-carousel-viewport" ref={carouselRef} onScroll={(event) => {
              const width = event.currentTarget.clientWidth;
              if (width > 0) setActiveSlide(Math.max(0, Math.min(featuredGames.length - 1, Math.round(event.currentTarget.scrollLeft / width))));
            }} aria-label="اسحب يميناً أو يساراً للتنقل بين الألعاب">
              {featuredGames.map((game) => (
                <article className="dz3dg-slide" key={game.id} style={{ background: game.gradient }}>
                  <div className="dz3dg-slide-glow" />
                  <div className="dz3dg-slide-art" aria-hidden="true">{game.symbol}</div>
                  <div className="dz3dg-slide-copy">
                    <span className="dz3dg-slide-kicker">{game.aiBuilt ? 'AI GAME PICK' : 'FEATURED BROWSER GAME'}</span>
                    <span className="dz3dg-slide-category">{DZ_3D_CATEGORIES.find((category) => category.id === game.category)?.label}</span>
                    <h3>{game.title}</h3>
                    <p>{game.description}</p>
                    <a className="dz3dg-slide-play" href={game.url} target="_blank" rel="noopener noreferrer"><Gamepad2 size={17} /> العب الآن <ExternalLink size={13} /></a>
                  </div>
                </article>
              ))}
            </div>
            <div className="dz3dg-carousel-controls">
              <div className="dz3dg-carousel-dots" aria-label="اختيار اللعبة المعروضة">
                {featuredGames.map((game, index) => <button key={game.id} type="button" className={activeSlide === index ? 'active' : ''} onClick={() => setActiveSlide(index)} aria-label={`عرض ${game.title}`} aria-current={activeSlide === index ? 'true' : undefined} />)}
              </div>
              <div className="dz3dg-carousel-actions">
                <button type="button" onClick={() => setAutoPlay((value) => !value)} aria-label={autoPlay ? 'إيقاف العرض التلقائي' : 'تشغيل العرض التلقائي'}>{autoPlay ? <Pause size={16} /> : <Play size={16} />}</button>
                <button type="button" onClick={() => setActiveSlide((value) => (value - 1 + featuredGames.length) % featuredGames.length)} aria-label="اللعبة السابقة"><ChevronRight size={19} /></button>
                <button type="button" onClick={() => setActiveSlide((value) => (value + 1) % featuredGames.length)} aria-label="اللعبة التالية"><ChevronLeft size={19} /></button>
              </div>
            </div>
          </div>
        </section>
      )}

      <section className="dz3dg-section dz3dg-library">
        <div className="dz3dg-section-heading"><div><span>THE GAME LIBRARY</span><h2>{activeCategory === 'all' ? 'مكتبة الألعاب' : DZ_3D_CATEGORIES.find((category) => category.id === activeCategory)?.label}</h2></div><span className="dz3dg-section-count">{filteredGames.length} لعبة</span></div>
        {filteredGames.length ? <div className="dz3dg-grid">{filteredGames.map((game, index) => <GameCard key={game.id} game={game} index={index} onPlayEmbedded={setEmbeddedGame} />)}</div> : <div className="dz3dg-empty"><Gamepad2 size={30} /><strong>لم نعثر على ألعاب مطابقة</strong><span>جرّب تغيير كلمة البحث أو التصنيف.</span></div>}
      </section>

      <footer className="dz3dg-footer">
        <div><strong>DZ 3D G</strong><span>مكتبة ألعاب تعمل عبر المتصفح</span></div>
        <p><MonitorPlay size={14} /> يتم تشغيل الألعاب على مواقع ناشريها الأصليين. التوافق مع الهاتف يختلف من لعبة لأخرى.</p>
      </footer>
    </main>
  );
}
