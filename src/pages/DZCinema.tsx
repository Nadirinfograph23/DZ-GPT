import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Bookmark, Check, ChevronRight, ExternalLink, Film, Mic2, Play, PlayCircle, Search, ShieldCheck, Sparkles, Tv, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { CINEMA_ITEMS, CINEMA_SECTIONS, CINEMA_SOURCES, CINEMA_TRAILER_PUBLISHERS, getCinemaSource, searchCinemaItems } from '../lib/dz-cinema-catalog.js';
import { DOCUMENTARY_CATEGORIES, DOCUMENTARY_ITEMS, DOCUMENTARY_SOURCES, ARAB_CREATOR_DIRECTORIES } from '../lib/dz-cinema-documentary.js';
import type { CinemaItem } from '../lib/dz-cinema-catalog.js';
import { PODCAST_PROGRAMS } from '../lib/dz-cinema-podcasts';
import type { PodcastProgram } from '../lib/dz-cinema-podcasts';
import DZCinemaPlayer from '../components/DZCinemaPlayer';
import DZYouTubePlayer from '../components/DZYouTubePlayer';
import '../styles/dz-cinema.css';

const STORAGE_KEY = 'dz-cinema-my-list-v1';
const RECENT_KEY = 'dz-vision-recently-opened-v1';
const DISCOVERED_KEY = 'dz-vision-discovered-items-v1';

// Curated, topic-matched cover for legacy YouTube uploads whose own thumbnails are missing.
const DOCUMENTARY_VIDEO_ARTWORK: Record<string, string> = {
  '588g6JBGugg': 'https://assets.science.nasa.gov/content/dam/science/cds/svs/a010000/a011500/a011548/c-1920.jpg', // NASA/Juno — Jupiter Arrival (1920×1080)
};
const SECTION_ARTWORK: Record<string, { imageUrl: string; eyebrow: string; description: string }> = {
  'algerian-films': { imageUrl: 'https://i.ytimg.com/vi/gTHZunBn25E/hqdefault.jpg', eyebrow: 'ALGERIAN CINEMA', description: 'كلاسيكيات السينما الجزائرية: الكوميديا والذاكرة الثورية والدراما الاجتماعية.' },
  'algerian-series': { imageUrl: 'https://m.media-amazon.com/images/M/MV5BMDNjYTBiZjAtNmViNy00N2Q0LWIwOGQtMTc4YTE1ZTM2NzYzXkEyXkFqcGc%40._V1_.jpg', eyebrow: 'ALGERIAN SERIES', description: 'مسلسلات وسيت كوم جزائرية مرتبة حسب العمل والموسم.' },
  documentary: { imageUrl: 'https://media.topdocumentaryfilms.com/uploads/2026/06/netflix-documentaries.jpg', eyebrow: 'DOCUMENTARIES', description: 'رحلة بصرية بين الطبيعة والحياة البرية والتاريخ والعلوم والتكنولوجيا.' },
  animation: { imageUrl: 'https://i.ytimg.com/vi/t0Q2otsqC4I/hqdefault.jpg', eyebrow: 'ANIMATION CLASSICS', description: 'كلاسيكيات الرسوم المتحركة ومغامرات الشخصيات المحبوبة.' },
  trailers: { imageUrl: 'https://i.ytimg.com/vi/uJqaGLmZpGo/hqdefault.jpg', eyebrow: 'OFFICIAL TRAILERS', description: 'إعلانات سينمائية رسمية من القنوات والناشرين المعتمدين.' },
  kids: { imageUrl: 'https://i.ytimg.com/vi/gRVIuMe8AXE/hqdefault.jpg', eyebrow: 'KIDS ZONE', description: 'مساحة مرئية للعائلة والصغار، مليئة بالخيال والاكتشاف.' },
  'creators-ar': { imageUrl: 'https://rocketpages.io/images/cef1084a-9ec5-46d4-8bfc-1f7c0c37cab4_best-locations-for-travel-photography-2026.jpg', eyebrow: 'ARAB CREATORS', description: 'رحلات وقصص إنسانية وثقافات ومغامرات من صناع محتوى عرب.' },
  podcast: { imageUrl: 'https://is1-ssl.mzstatic.com/image/thumb/PodcastSource221/v4/75/54/85/755485f6-866a-d1c6-f3a4-b5233f6ee484/d7996052-6deb-47c0-9329-009704390f90.jpg/1200x1200bf-60.jpg', eyebrow: 'DZ VISION PODCAST', description: 'برامج صوتية وحوارات عربية وجزائرية.' },
};
const VISIBLE_CINEMA_SECTIONS = CINEMA_SECTIONS.filter((section) => section.id !== 'home' && section.id !== 'anime' && (section.id === 'creators-ar' || section.id === 'kids' || section.id === 'podcast' || CINEMA_ITEMS.some((item) => item.section === section.id)));

type SourceCheck = { sourceId: string; sourceName?: string; status: string; httpStatus: number | null; checkedAt: string; message: string };
const SOURCE_STATUS_LABELS: Record<string, string> = { reachable: 'الموقع يستجيب', restricted: 'الوصول مقيّد', not_found: 'الرابط غير موجود', redirected: 'يعيد التوجيه', unavailable: 'غير متاح', timeout: 'انتهت المهلة', unreachable: 'تعذّر الاتصال', blocked_by_policy: 'مرفوض بسياسة الأمان', invalid_source: 'مصدر غير معروف' };
type CinemaTrailerPublisherArtwork = { id: string; name: string; url: string; shortName: string; logoUrl: string };
const CINEMA_TRAILER_PUBLISHERS_WITH_ARTWORK = CINEMA_TRAILER_PUBLISHERS as unknown as CinemaTrailerPublisherArtwork[];
type ArabCreatorDirectoryArtwork = { id: string; name: string; channelUrl: string; focus: string[]; region: string; shortName: string; avatarUrl: string };
const ARAB_CREATOR_DIRECTORIES_WITH_ARTWORK = ARAB_CREATOR_DIRECTORIES as unknown as ArabCreatorDirectoryArtwork[];

function readRecentItems(): string[] {
  try {
    const value = JSON.parse(localStorage.getItem(RECENT_KEY) || '[]');
    return Array.isArray(value) ? value.filter((id) => typeof id === 'string').slice(0, 12) : [];
  } catch {
    return [];
  }
}

function readSavedItems(): string[] {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(value) ? value.filter((id) => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

function readDiscoveredItems(): CinemaItem[] {
  try {
    const value = JSON.parse(localStorage.getItem(DISCOVERED_KEY) || '[]');
    return Array.isArray(value) ? value.filter((item) =>
      item && typeof item.id === 'string' && /^youtube-search-[A-Za-z0-9_-]{11}$/.test(item.id) &&
      typeof item.videoId === 'string' && /^[A-Za-z0-9_-]{11}$/.test(item.videoId) &&
      typeof item.title === 'string' && item.title.length > 1 &&
      typeof item.officialUrl === 'string' && item.officialUrl === `https://www.youtube.com/watch?v=${item.videoId}`
    ).slice(0, 80) as CinemaItem[] : [];
  } catch {
    return [];
  }
}

function isRecentlyPublished(publishedAt?: string) {
  if (!publishedAt || !/^\d{4}-\d{2}-\d{2}$/.test(publishedAt)) return false;
  const published = new Date(`${publishedAt}T00:00:00Z`).getTime();
  const age = Date.now() - published;
  return Number.isFinite(published) && age >= 0 && age <= 14 * 24 * 60 * 60 * 1000;
}

function sortCatalogueItems(items: CinemaItem[]) {
  return items.map((item, index) => ({ item, index }))
    .sort((a, b) => {
      const aOrder = Number.isFinite(a.item.sortOrder) ? Number(a.item.sortOrder) : 100000 + a.index;
      const bOrder = Number.isFinite(b.item.sortOrder) ? Number(b.item.sortOrder) : 100000 + b.index;
      return aOrder - bOrder || a.index - b.index;
    })
    .map(({ item }) => item);
}

function itemTone(section: string, index: number) {
  const tones: Record<string, string[]> = {
    anime: ['violet', 'blue', 'rose', 'indigo'],
    animation: ['teal', 'orange', 'sky', 'lime'],
    documentary: ['slate', 'blue', 'amber', 'cyan'],
    kids: ['pink', 'yellow', 'mint', 'purple'],
    movies: ['red', 'gold', 'indigo', 'teal'],
  };
  return tones[section]?.[index % tones[section].length] || 'indigo';
}

function CinemaCard({ item, index, saved, onToggleSaved, onOpen }: { item: CinemaItem; index: number; saved: boolean; onToggleSaved: (id: string) => void; onOpen: (item: CinemaItem) => void }) {
  const pendingReview = item.reviewStatus === 'pending' && item.section !== 'trailers';
  return (
    <article className={`dzc-card dzc-tone-${itemTone(item.section, index)}`}>
      <button className={`dzc-card-art ${item.posterFallback ? 'dzc-card-art-typographic' : ''}`} onClick={() => onOpen(item)} disabled={pendingReview} aria-label={pendingReview ? `${item.title} — قيد المراجعة` : `تفاصيل ${item.title}`}>
        <img className="dzc-card-image" src={item.posterUrl || DOCUMENTARY_VIDEO_ARTWORK[item.videoId || ''] || (item.videoId ? `https://i.ytimg.com/vi/${item.videoId}/maxresdefault.jpg` : item.thumbnailUrl || '/dz-vision-covers/default-poster.svg')} alt={`صورة ${item.title}`} loading={index < 4 ? 'eager' : 'lazy'} decoding="async" onError={(event) => { const image = event.currentTarget; if (item.posterUrl && image.dataset.posterFallbackApplied !== 'true') { image.dataset.posterFallbackApplied = 'true'; image.src = item.videoId ? `https://i.ytimg.com/vi/${item.videoId}/maxresdefault.jpg` : item.thumbnailUrl || '/dz-vision-covers/default-poster.svg'; } else if (item.videoId && image.dataset.hqFallbackApplied !== 'true') { image.dataset.hqFallbackApplied = 'true'; image.src = item.thumbnailUrl || `https://i.ytimg.com/vi/${item.videoId}/hqdefault.jpg`; } else if (item.videoId && image.dataset.fallbackApplied !== 'true') { image.dataset.fallbackApplied = 'true'; image.src = `https://img.youtube.com/vi/${item.videoId}/mqdefault.jpg`; } else if (image.dataset.defaultPosterApplied !== 'true') { image.dataset.defaultPosterApplied = 'true'; image.src = '/dz-vision-covers/default-poster.svg'; } }} /><span className="dzc-card-orbit" />
        <span className="dzc-card-kind">{item.kind}</span>
        {isRecentlyPublished(item.publishedAt) && <span className="dzc-new-badge" aria-label="أضيف حديثاً">جديد</span>}
        {pendingReview && <span className="dzc-review-badge">قيد المراجعة</span>}
        {item.videoId && <span className="dzc-card-source">YouTube</span>}
        <span className="dzc-card-title">{item.title}</span>
        <span className="dzc-card-original">{item.originalTitle}</span>
        <span className="dzc-card-mark"><Film size={19} /></span>
      </button>
      <div className="dzc-card-meta">
        <div>
          <strong>{item.title}</strong>
          <span>{[item.year, item.language].filter(Boolean).join(' · ')}</span>
        </div>
        <button className={`dzc-save ${saved ? 'is-saved' : ''}`} onClick={() => onToggleSaved(item.id)} disabled={pendingReview} aria-label={saved ? 'إزالة من قائمتي' : 'إضافة إلى قائمتي'} title={saved ? 'إزالة من قائمتي' : 'إضافة إلى قائمتي'}>
          {saved ? <Check size={16} /> : <Bookmark size={16} />}
        </button>
      </div>
    </article>
  );
}

function CinemaDetails({ item, onClose, saved, onToggleSaved, onMarkRecentlyOpened, relatedItems, onSelectRelated, autoPlay = false }: { item: CinemaItem | null; onClose: () => void; saved: boolean; onToggleSaved: (id: string) => void; onMarkRecentlyOpened: (id: string) => void; relatedItems: CinemaItem[]; onSelectRelated: (item: CinemaItem) => void; autoPlay?: boolean }) {
  const [showPublisherPlayer, setShowPublisherPlayer] = useState(false);
  const [showTrailerPlayer, setShowTrailerPlayer] = useState(false);
  const [showInternalPlayer, setShowInternalPlayer] = useState(false);
  const [expandedSeasonNumber, setExpandedSeasonNumber] = useState<number | null>(item?.seasonNumber || 1);
  const detailsScrollRef = useRef<HTMLElement | null>(null);
  useEffect(() => {
    const hasInternalPlayback = Boolean(autoPlay && item?.playbackUrl && item?.playbackType);
    const hasTrailerPlayback = Boolean(autoPlay && item?.section === 'trailers' && item?.trailerVideoId);
    const hasPublisherPlayback = Boolean(autoPlay && !hasInternalPlayback && !hasTrailerPlayback && (item?.videoId || item?.playlistId) && (item?.section !== 'trailers' || item?.discoverySource === 'youtube-search'));
    setShowInternalPlayer(hasInternalPlayback);
    setShowTrailerPlayer(hasTrailerPlayback);
    setShowPublisherPlayer(hasPublisherPlayback);
    if (autoPlay) detailsScrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  }, [item, autoPlay]);
  useEffect(() => {
    setExpandedSeasonNumber(item?.seasonNumber || 1);
  }, [item?.id, item?.seasonNumber]);
  if (!item) return null;
  const source = getCinemaSource(item.sourceId);
  // Playlist-only entries share the same season guide, so each CINEMA playlist can act as a selectable season.
  const seasonGroups = item.seriesId ? Array.from(
    relatedItems
      .filter((entry) => entry.seriesId === item.seriesId && (entry.videoId || entry.playlistId))
      .reduce((groups, entry) => {
        const seasonNumber = entry.seasonNumber || 1;
        const group = groups.get(seasonNumber) || [];
        group.push(entry);
        groups.set(seasonNumber, group);
        return groups;
      }, new Map<number, CinemaItem[]>())
      .entries(),
  ).sort(([seasonA], [seasonB]) => seasonA - seasonB).map(([seasonNumber, entries]) => {
    const episodeCandidates = entries
      .filter((entry) => Boolean(entry.videoId) && Number.isInteger(entry.episodeNumber));
    const episodesByNumber = new Map<number, CinemaItem>();
    for (const entry of episodeCandidates) {
      const episodeNumber = Number(entry.episodeNumber);
      const current = episodesByNumber.get(episodeNumber);
      const isIndexedPlaylistEntry = Boolean(entry.playlistId) || entry.id.startsWith('playlist-episode-');
      const currentIsIndexedPlaylistEntry = Boolean(current?.playlistId) || Boolean(current?.id.startsWith('playlist-episode-'));
      if (!current || (isIndexedPlaylistEntry && !currentIsIndexedPlaylistEntry)) {
        episodesByNumber.set(episodeNumber, entry);
      }
    }
    const episodes = Array.from(episodesByNumber.values())
      .sort((a, b) => (a.episodeNumber || 0) - (b.episodeNumber || 0) || (a.sortOrder || 999) - (b.sortOrder || 999) || a.title.localeCompare(b.title, 'ar'));
    const playlistItem = entries.find((entry) => Boolean(entry.playlistId));
    const groupLabel = entries.some((entry) => /جزء|مجلد|part|volume|vol\\.?/i.test([entry.title, entry.originalTitle, entry.kind].filter(Boolean).join(' '))) ? 'الجزء' : 'الموسم';
    return { seasonNumber, entries, episodes, playlistItem, groupLabel };
  }) : [];
  const currentSeasonNumber = item.seasonNumber || 1;
  const recommendedItems = relatedItems
    .filter((entry) => entry.id !== item.id && entry.section === item.section && entry.reviewStatus !== 'pending' && (
      item.section === 'documentary'
        ? (DOCUMENTARY_ITEMS.find((record) => record.id === entry.id)?.categoryIds || []).some((category) => (DOCUMENTARY_ITEMS.find((record) => record.id === item.id)?.categoryIds || []).includes(category))
        : item.section === 'algerian-series' || item.section === 'algerian-films'
          ? entry.shelfId === item.shelfId
          : entry.sourceId === item.sourceId
    ))
    .slice(0, 6);
  const isFilm = item.section === 'trailers' || /film|movie|فيلم|أفلام/i.test([item.kind, item.title, item.originalTitle].filter(Boolean).join(' ')) || item.section === 'movies';
  return (
    <div className="dzc-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section ref={detailsScrollRef} className={`dzc-details dzc-tone-${itemTone(item.section, 1)}`} role="dialog" aria-modal="true" aria-labelledby="dzc-details-title">
        <div className="dzc-details-toolbar" aria-label="التنقل في المشغل">
          <button className="dzc-details-back" onClick={onClose} aria-label="رجوع إلى المكتبة"><ArrowLeft size={19} /><span>رجوع</span></button>
          <button className="dzc-modal-close" onClick={onClose} aria-label="إغلاق المشغل"><X size={20} /><span>إغلاق المشغل</span></button>
        </div>
        {(showInternalPlayer || showTrailerPlayer || showPublisherPlayer) && <div className="dzc-details-player" aria-label="مشغّل DZ VISION">
          {showInternalPlayer && item.playbackUrl && item.playbackType && <DZCinemaPlayer src={item.playbackUrl} type={item.playbackType} title={item.title} attribution={item.playbackAttribution || 'مصدر مرخّص'} licenseUrl={item.playbackLicenseUrl} onPublisherFallback={item.videoId ? () => { setShowInternalPlayer(false); setShowPublisherPlayer(true); } : undefined} />}
          {showTrailerPlayer && item.trailerVideoId && <DZYouTubePlayer videoId={item.trailerVideoId} title={item.title} attribution={item.trailerSource || 'الناشر الرسمي'} autoplay={showTrailerPlayer} />}
          {showPublisherPlayer && (item.videoId || item.playlistId) && <DZYouTubePlayer videoId={item.videoId} playlistId={item.playlistId} title={item.title} attribution={source?.name || item.sourceName || 'YouTube'} autoplay={showPublisherPlayer} />}
        </div>}
        <div className="dzc-details-heading dzc-player-title">
          <h2 id="dzc-details-title">{item.title}</h2>
        </div>
        <div className="dzc-details-body">
          <div className="dzc-details-facts">{[item.year, item.kind, item.language].filter(Boolean).map((fact) => <span key={fact}>{fact}</span>)}</div>
          <p>{item.description}</p>
          {seasonGroups.length > 0 && <section className="dzc-season-library" aria-label="قائمة المواسم والحلقات">
            <div className="dzc-season-library-heading"><div><span>EPISODE GUIDE</span><strong>المواسم والحلقات</strong></div><small>{seasonGroups.length} {seasonGroups.length === 1 ? 'قسم' : 'أقسام'}</small></div>
            <div className="dzc-season-groups">{seasonGroups.map((season) => {
              const isExpanded = expandedSeasonNumber === season.seasonNumber;
              const countLabel = season.playlistItem?.episodeCount ? `${season.playlistItem.episodeCount} حلقة موثقة · ${season.episodes.length} فيديو مفهرس` : season.playlistItem?.playlistIndexedCount ? `${season.playlistItem.playlistIndexedCount} فيديو في القائمة · ${season.episodes.length} حلقة مفهرسة` : season.episodes.length > 0 ? `${season.episodes.some((episode) => episode.playlistCountComplete === false) ? 'على الأقل ' : ''}${season.episodes.length} فيديو مفهرس` : season.playlistItem ? 'قائمة تشغيل' : 'لا توجد حلقات مفهرسة';
              const explicitNumberCount = season.episodes.filter((episode) => episode.episodeNumberSource === 'title').length;
              const playlistOrderCount = season.episodes.length - explicitNumberCount;
              return <section className={`dzc-season-group ${isExpanded ? 'expanded' : ''}`} key={season.seasonNumber}>
                <button className="dzc-season-group-toggle" onClick={() => setExpandedSeasonNumber(isExpanded ? null : season.seasonNumber)} aria-expanded={isExpanded}>
                  <span className="dzc-season-group-index">{String(season.seasonNumber).padStart(2, '0')}</span>
                  <span className="dzc-season-group-title"><strong>{season.groupLabel} {season.seasonNumber}</strong><small>{countLabel}</small></span>
                  <ChevronRight className="dzc-season-group-chevron" size={19} />
                </button>
                {isExpanded && <div className="dzc-season-group-content">
                  {season.episodes.length > 0 ? <><p className="dzc-season-index-note">{explicitNumberCount} برقم مستخرج من العنوان · {playlistOrderCount} حسب ترتيب قائمة الناشر</p><div className="dzc-series-episodes">{season.episodes.map((episode) => <button key={episode.id} className={`dzc-series-episode ${episode.id === item.id ? 'active' : ''}`} onClick={() => onSelectRelated(episode)} aria-current={episode.id === item.id ? 'true' : undefined}>
                    <span className="dzc-series-episode-number">{String(episode.episodeNumber).padStart(2, '0')}</span><img className="dzc-series-episode-thumb" src={episode.thumbnailUrl || (episode.videoId ? `https://i.ytimg.com/vi/${episode.videoId}/hqdefault.jpg` : '')} alt="" loading="lazy" decoding="async" onError={(event) => { event.currentTarget.style.visibility = 'hidden'; }} /><span className="dzc-series-episode-copy"><strong>{episode.title}</strong><small>{season.groupLabel} {season.seasonNumber} · {episode.episodeNumberSource === 'playlist-order' ? 'ترتيب القائمة' : 'الحلقة'} {episode.episodeNumber}</small></span><PlayCircle size={18} />
                  </button>)}</div></> : season.playlistItem ? <button className="dzc-series-playlist-fallback" onClick={() => onSelectRelated(season.playlistItem!)}><PlayCircle size={20}/><span><strong>فتح قائمة حلقات {season.groupLabel} {season.seasonNumber}</strong><small>تُعرض حلقات القائمة عبر مشغّل YouTube المضمن</small></span><ChevronRight size={18}/></button> : <p className="dzc-season-empty">لم تُفهرس حلقات هذا القسم بعد.</p>}
                </div>}
              </section>;
            })}</div>
          </section>}
          <div className="dzc-source-note"><strong>{source?.name || item.trailerSource || item.sourceName || 'المصدر غير محدد'}</strong></div>
          <div className="dzc-details-actions">
            {(item.playbackUrl && item.playbackType || item.trailerVideoId || ((item.videoId || item.playlistId) && (item.section !== 'trailers' || item.discoverySource === 'youtube-search'))) && (
              <button className="dzc-play-button" onClick={() => {
                if (item.playbackUrl && item.playbackType) {
                  const next = !showInternalPlayer;
                  setShowInternalPlayer(next);
                  setShowPublisherPlayer(false);
                  setShowTrailerPlayer(false);
                  if (next) onMarkRecentlyOpened(item.id);
                } else if (item.section === 'trailers' && item.trailerVideoId) {
                  const next = !showTrailerPlayer;
                  setShowTrailerPlayer(next);
                  setShowInternalPlayer(false);
                  setShowPublisherPlayer(false);
                  if (next) onMarkRecentlyOpened(item.id);
                } else if (item.videoId || item.playlistId) {
                  const next = !showPublisherPlayer;
                  setShowPublisherPlayer(next);
                  setShowInternalPlayer(false);
                  setShowTrailerPlayer(false);
                  if (next) onMarkRecentlyOpened(item.id);
                }
              }}>
                {(showInternalPlayer || showPublisherPlayer || showTrailerPlayer) ? 'إيقاف العرض' : 'تشغيل'} <PlayCircle size={17} />
              </button>
            )}
            <button className="dzc-secondary-button" onClick={() => onToggleSaved(item.id)}>{saved ? <Check size={17} /> : <Bookmark size={17} />}{saved ? 'في قائمتي' : 'أضف إلى قائمتي'}</button>
          </div>

          {recommendedItems.length > 0 && <section className="dzc-shelf dzc-recommendations" aria-label="قد يعجبك أيضاً">
            <div className="dzc-shelf-heading"><h3>قد يعجبك أيضاً</h3><span>من التصنيف نفسه</span></div>
            <div className="dzc-card-row">{recommendedItems.map((entry, index) => <CinemaCard key={entry.id} item={entry} index={index} saved={false} onToggleSaved={onToggleSaved} onOpen={onSelectRelated} />)}</div>
          </section>}

        </div>
      </section>
    </div>
  );
}

export default function DZCinema() {
  const navigate = useNavigate();
  const [activeSection, setActiveSection] = useState('home');
  const [activeDocumentaryCategory, setActiveDocumentaryCategory] = useState('all');
  const [activeFeaturedDocumentaryIndex, setActiveFeaturedDocumentaryIndex] = useState(0);
  const featuredTouchStartX = useRef<number | null>(null);
  const [query, setQuery] = useState('');
  const [savedIds, setSavedIds] = useState<string[]>(readSavedItems);
  const [recentIds, setRecentIds] = useState<string[]>(readRecentItems);
  const [selectedItem, setSelectedItem] = useState<CinemaItem | null>(null);
  const [autoPlayItemId, setAutoPlayItemId] = useState<string | null>(null);
  const [showSources, setShowSources] = useState(false);
  const [showDiscovery, setShowDiscovery] = useState(false);
  const [discoveryCategory, setDiscoveryCategory] = useState('all');
  const [discoveryResults, setDiscoveryResults] = useState<CinemaItem[]>([]);
  const [discoveredItems, setDiscoveredItems] = useState<CinemaItem[]>(readDiscoveredItems);
  const [discoveryLoading, setDiscoveryLoading] = useState(false);
  const [discoveryError, setDiscoveryError] = useState('');
  const [discoveryMessage, setDiscoveryMessage] = useState('');
  const [selectedPodcastProgram, setSelectedPodcastProgram] = useState<PodcastProgram | null>(null);
  const [podcastEpisodes, setPodcastEpisodes] = useState<CinemaItem[]>([]);
  const [podcastLoading, setPodcastLoading] = useState(false);
  const [podcastError, setPodcastError] = useState('');
  const [playingPodcastEpisode, setPlayingPodcastEpisode] = useState<CinemaItem | null>(null);
  const podcastRequestRef = useRef(0);
  const podcastEpisodePanelRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (activeSection !== 'podcast' || !selectedPodcastProgram) return;
    const frame = requestAnimationFrame(() => {
      podcastEpisodePanelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    return () => cancelAnimationFrame(frame);
  }, [activeSection, selectedPodcastProgram]);

  const [sourceChecks, setSourceChecks] = useState<Record<string, SourceCheck>>({});
  const [checkingSourceId, setCheckingSourceId] = useState<string | null>(null);
  const [autoFeedItems, setAutoFeedItems] = useState<CinemaItem[]>([]);
  const [playlistIndexItems, setPlaylistIndexItems] = useState<CinemaItem[]>([]);
  const [playlistSummaryById, setPlaylistSummaryById] = useState<Record<string, { playlistId: string; title: string; totalVideos: number; indexedVideos: number; status: string; truncated: boolean; section?: string; sourceId?: string; sourceName?: string; kind?: string; language?: string; description?: string }>>({});
  const [visibleCountByShelf, setVisibleCountByShelf] = useState<Record<string, number>>({});
  const initialShelfCount = 40;
  const homeShelfCount = 12;
  const loadMoreShelf = (shelfId: string, currentCount: number) => {
    setVisibleCountByShelf((current) => ({ ...current, [shelfId]: currentCount + initialShelfCount }));
  };

  useEffect(() => {
    let active = true;
    fetch('/dz-cinema-playlist-index.json', { cache: 'no-store', headers: { accept: 'application/json' } })
      .then((response) => response.ok ? response.json() : null)
      .then((payload) => {
        if (!active || !Array.isArray(payload?.items)) return;
        if (Array.isArray(payload?.playlists)) {
          const summaries: Record<string, { playlistId: string; title: string; totalVideos: number; indexedVideos: number; status: string; truncated: boolean; section?: string; sourceId?: string; sourceName?: string; kind?: string; language?: string; description?: string }> = {};
          for (const entry of payload.playlists) {
            if (typeof entry?.playlistId === 'string' && /^[-A-Za-z0-9_]{10,}$/.test(entry.playlistId)) {
              summaries[entry.playlistId] = {
                playlistId: entry.playlistId,
                title: typeof entry.title === 'string' ? entry.title : entry.playlistId,
                totalVideos: Number.isInteger(entry.totalVideos) ? entry.totalVideos : 0,
                indexedVideos: Number.isInteger(entry.indexedVideos) ? entry.indexedVideos : 0,
                status: typeof entry.status === 'string' ? entry.status : 'unknown',
                truncated: entry.truncated === true,
                section: typeof entry.section === 'string' ? entry.section : undefined,
                sourceId: typeof entry.sourceId === 'string' ? entry.sourceId : undefined,
                sourceName: typeof entry.sourceName === 'string' ? entry.sourceName : undefined,
                kind: typeof entry.kind === 'string' ? entry.kind : undefined,
                language: typeof entry.language === 'string' ? entry.language : undefined,
                description: typeof entry.description === 'string' ? entry.description : undefined,
              };
            }
          }
          setPlaylistSummaryById(summaries);
        }
        const safeItems = payload.items.filter((item: any) => {
          const videoId = String(item?.videoId || '');
          return /^[A-Za-z0-9_-]{11}$/.test(videoId) &&
            typeof item?.playlistId === 'string' && /^[A-Za-z0-9_-]{10,}$/.test(item.playlistId) &&
            ((!item?.seriesId && !Number.isInteger(item?.episodeNumber)) ||
              (typeof item?.seriesId === 'string' && item.seriesId.length > 0 &&
                Number.isInteger(item?.seasonNumber) && item.seasonNumber > 0 &&
                Number.isInteger(item?.episodeNumber) && item.episodeNumber > 0)) &&
            item?.officialUrl === `https://www.youtube.com/watch?v=${videoId}` &&
            typeof item?.title === 'string' && item.title.length > 1;
        }).slice(0, 5000).map((item: any) => {
          const videoId = String(item.videoId);
          let thumbnailUrl = `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
          if (typeof item.thumbnailUrl === 'string') {
            try {
              const candidate = new URL(item.thumbnailUrl);
              const allowedHost = ['i.ytimg.com', 'img.youtube.com'].includes(candidate.hostname);
              const expectedPath = `/vi/${videoId}/`;
              if (candidate.protocol === 'https:' && allowedHost && candidate.pathname.startsWith(expectedPath) && /\.(?:jpg|jpeg|webp)$/i.test(candidate.pathname)) {
                thumbnailUrl = candidate.href;
              }
            } catch {}
          }
          return { ...item, thumbnailUrl };
        });
        setPlaylistIndexItems(safeItems as CinemaItem[]);
      })
      .catch(() => { if (active) setPlaylistIndexItems([]); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    let active = true;
    fetch('/dz-cinema-feed.json', { cache: 'no-store', headers: { accept: 'application/json' } })
      .then((response) => response.ok ? response.json() : null)
      .then((payload) => {
        if (!active || !Array.isArray(payload?.items)) return;
        const allowedSections = new Set([...CINEMA_SECTIONS.map((section) => section.id).filter((id) => id !== 'home'), 'animation-ar']);
        const safeItems = payload.items.filter((item: any) => {
          const videoId = String(item?.videoId || '');
          return item?.reviewStatus === 'published' && /^[A-Za-z0-9_-]{11}$/.test(videoId) &&
            item?.officialUrl === `https://www.youtube.com/watch?v=${videoId}` &&
            item?.thumbnailUrl === `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg` &&
            allowedSections.has(item?.section) && typeof item?.title === 'string' && item.title.length > 2 &&
            typeof item?.publishedAt === 'string' && Number.isFinite(Date.parse(item.publishedAt));
        }).slice(0, 300);
        setAutoFeedItems(safeItems as CinemaItem[]);
      })
      .catch(() => { if (active) setAutoFeedItems([]); });
    return () => { active = false; };
  }, []);

  const verifySource = async (sourceId: string) => {
    if (checkingSourceId) return;
    setCheckingSourceId(sourceId);
    try {
      const response = await fetch(`/api/dz-cinema/verify?sourceId=${encodeURIComponent(sourceId)}`, { cache: 'no-store', headers: { accept: 'application/json' } });
      const result = await response.json();
      if (!response.ok) throw new Error(result?.error || `HTTP ${response.status}`);
      setSourceChecks((current) => ({ ...current, [sourceId]: result as SourceCheck }));
    } catch {
      setSourceChecks((current) => ({ ...current, [sourceId]: { sourceId, status: 'unreachable', httpStatus: null, checkedAt: new Date().toISOString(), message: 'تعذر الوصول إلى خدمة التحقق حالياً.' } }));
    } finally {
      setCheckingSourceId(null);
    }
  };

  const openPodcastProgram = async (program: PodcastProgram) => {
    const requestId = ++podcastRequestRef.current;
    setActiveSection('podcast');
    setSelectedPodcastProgram(program);
    setPodcastEpisodes([]);
    setPlayingPodcastEpisode(null);
    setPodcastError('');
    setPodcastLoading(true);
    try {
      const searchTerm = `${program.title} ${program.publisher} بودكاست`;
      const response = await fetch(`/api/dz-vision/search?q=${encodeURIComponent(searchTerm)}&category=all&limit=12`, {
        headers: { accept: 'application/json' },
        cache: 'no-store',
      });
      const payload = await response.json();
      if (requestId !== podcastRequestRef.current) return;
      if (!response.ok) throw new Error(payload?.message || payload?.error || `HTTP ${response.status}`);
      const episodes = (Array.isArray(payload?.items) ? payload.items : [])
        .filter((entry: any) => /^[A-Za-z0-9_-]{11}$/.test(String(entry?.videoId || '')) &&
          typeof entry?.title === 'string' && entry.title.length > 1 &&
          entry?.officialUrl === `https://www.youtube.com/watch?v=${entry.videoId}`)
        .map((entry: any, index: number) => ({
          id: `podcast-${program.id}-${entry.videoId}`,
          title: entry.title,
          originalTitle: entry.title,
          section: 'podcast',
          kind: 'حلقة بودكاست',
          language: 'عربي / متعدد اللغات',
          sourceId: 'youtube-podcast',
          sourceName: entry.channel ? `YouTube · ${entry.channel}` : program.publisher,
          videoId: entry.videoId,
          officialUrl: entry.officialUrl,
          thumbnailUrl: entry.thumbnailUrl || `https://i.ytimg.com/vi/${entry.videoId}/hqdefault.jpg`,
          posterUrl: entry.thumbnailUrl || `https://i.ytimg.com/vi/${entry.videoId}/hqdefault.jpg`,
          description: entry.description || `حلقة من ${program.title} منشورة عبر YouTube.`,
          discoverySource: 'youtube-search',
          embedStatus: entry.embedStatus || 'unverified',
          durationSeconds: Number(entry.duration || 0),
          viewCount: Number(entry.views || 0),
          sortOrder: index,
        })) as CinemaItem[];
      if (requestId !== podcastRequestRef.current) return;
      setPodcastEpisodes(episodes);
      if (!episodes.length) setPodcastError('لم نعثر على حلقات مطابقة لهذا البرنامج حالياً. جرّب لاحقاً أو افتح القناة الرسمية.');
    } catch (error: any) {
      if (requestId === podcastRequestRef.current) setPodcastError(error?.message || 'تعذر تحميل الحلقات حالياً. حاول مجدداً.');
    } finally {
      if (requestId === podcastRequestRef.current) setPodcastLoading(false);
    }
  };

  const markRecentlyOpened = (id: string) => {
    setRecentIds((current) => {
      const next = [id, ...current.filter((value) => value !== id)].slice(0, 12);
      try { localStorage.setItem(RECENT_KEY, JSON.stringify(next)); } catch {}
      return next;
    });
  };

  const selectRelatedItem = (item: CinemaItem) => {
    setAutoPlayItemId(item.id);
    markRecentlyOpened(item.id);
    setSelectedItem(item);
  };

  const toggleSaved = (id: string) => {
    setSavedIds((current) => {
      const next = current.includes(id) ? current.filter((value) => value !== id) : [...current, id];
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch {}
      return next;
    });
  };

  const runDiscoverySearch = async () => {
    const term = query.trim();
    if (term.length < 2) {
      setDiscoveryError('اكتب اسم فيلم أو مسلسل أو موضوعاً من كلمتين على الأقل.');
      setDiscoveryResults([]);
      return;
    }
    setDiscoveryLoading(true);
    setDiscoveryError('');
    setDiscoveryMessage('');
    try {
      const response = await fetch(`/api/dz-vision/search?q=${encodeURIComponent(term)}&category=${encodeURIComponent(discoveryCategory)}&limit=12`, {
        headers: { accept: 'application/json' },
        cache: 'no-store',
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload?.message || payload?.error || `HTTP ${response.status}`);
      const sectionByCategory: Record<string, string> = {
        all: 'discovered', trailers: 'trailers', movies: 'movies', animation: 'animation',
        'algerian-series': 'algerian-series', 'turkish-series': 'turkish-series', documentary: 'documentary',
      };
      const results = (Array.isArray(payload?.items) ? payload.items : []).filter((entry: any) =>
        /^[A-Za-z0-9_-]{11}$/.test(String(entry?.videoId || '')) &&
        typeof entry?.title === 'string' && entry.title.length > 1 &&
        entry?.officialUrl === `https://www.youtube.com/watch?v=${entry.videoId}`
      ).map((entry: any) => ({
        id: `youtube-search-${entry.videoId}`,
        title: entry.title,
        originalTitle: entry.title,
        section: sectionByCategory[discoveryCategory] || 'trailers',
        kind: payload.categoryLabel || 'نتيجة بحث من YouTube',
        language: 'متعدد اللغات',
        sourceId: 'youtube-discovery',
        sourceName: entry.channel ? `YouTube · ${entry.channel}` : 'YouTube · نتيجة بحث',
        videoId: entry.videoId,
        officialUrl: entry.officialUrl,
        thumbnailUrl: entry.thumbnailUrl || `https://i.ytimg.com/vi/${entry.videoId}/hqdefault.jpg`,
        posterUrl: entry.thumbnailUrl || `https://i.ytimg.com/vi/${entry.videoId}/hqdefault.jpg`,
        description: entry.description || 'نتيجة بحث عامة من YouTube. إمكانية التضمين والتوفر في الجزائر يتأكدان عند تشغيل الفيديو.',
        discoverySource: 'youtube-search',
        embedStatus: entry.embedStatus || 'unverified',
        durationSeconds: entry.duration || 0,
        viewCount: entry.views || 0,
      })) as CinemaItem[];
      setDiscoveryResults(results);
      setDiscoveryMessage(payload.message || '');
      setDiscoveredItems((current) => {
        const merged = new Map<string, CinemaItem>();
        for (const item of current) merged.set(item.id, item);
        for (const item of results) merged.set(item.id, item);
        const next = Array.from(merged.values()).slice(-80);
        try { localStorage.setItem(DISCOVERED_KEY, JSON.stringify(next)); } catch {}
        return next;
      });
      if (!results.length) setDiscoveryError('لم نعثر على فيديوهات مطابقة. جرّب عنواناً آخر أو غيّر التصنيف.');
    } catch (error: any) {
      setDiscoveryResults([]);
      setDiscoveryError(error?.message || 'تعذر البحث الآن. حاول مجدداً بعد قليل.');
    } finally {
      setDiscoveryLoading(false);
    }
  };

  const allItems = useMemo(() => {
    const creatorPlaylistItems: CinemaItem[] = Object.values(playlistSummaryById)
      .filter((summary) => summary.section === 'creators-ar' && summary.sourceId && summary.playlistId)
      .map((summary) => ({
        id: `creator-playlist-${summary.playlistId}`,
        title: summary.title,
        originalTitle: summary.title,
        section: 'creators-ar',
        kind: summary.kind || 'قائمة تشغيل',
        language: summary.language || 'العربية',
        sourceId: summary.sourceId!,
        sourceName: summary.sourceName,
        playlistId: summary.playlistId,
        playlistIndexedCount: summary.totalVideos,
        playlistCountComplete: summary.status === 'indexed' && !summary.truncated,
        thumbnailUrl: playlistIndexItems.find((item) => item.playlistId === summary.playlistId)?.thumbnailUrl || '',
        description: summary.description || 'قائمة تشغيل من قناة المدون. تُعرض عبر مشغّل YouTube المضمن وفق إتاحة الناشر.',
      }));
    const curatedItems = [...CINEMA_ITEMS.filter((item) => item.section !== 'movies'), ...creatorPlaylistItems].map((item) => {
      const summary = item.playlistId ? playlistSummaryById[item.playlistId] : undefined;
      return summary ? { ...item, playlistIndexedCount: summary.totalVideos, playlistCountComplete: summary.status === 'indexed' && !summary.truncated } : item;
    });
    const knownVideoIds = new Set(curatedItems.map((item) => item.videoId).filter(Boolean));
    const indexedEpisodes = playlistIndexItems.filter((item) => item.section !== 'movies' && !knownVideoIds.has(item.videoId));
    for (const item of indexedEpisodes) if (item.videoId) knownVideoIds.add(item.videoId);
    const feedItems = autoFeedItems.filter((item) => item.section !== 'movies' && !knownVideoIds.has(item.videoId));
    const discovered = discoveredItems.filter((item) => !knownVideoIds.has(item.videoId));
    return [...curatedItems, ...indexedEpisodes, ...feedItems, ...discovered].map((item) => item.section === 'animation-ar' ? { ...item, section: 'animation' } : item);
  }, [autoFeedItems, discoveredItems, playlistIndexItems, playlistSummaryById]);
  const matchingItems = useMemo(() => searchCinemaItems(query, allItems), [query, allItems]);
  const documentaryCategoryById = useMemo(() => new Map<string, string[]>(DOCUMENTARY_ITEMS.map((item) => [item.id, item.categoryIds || []] as [string, string[]])), []);
  const sectionItems = useMemo(() => {
    if (activeSection === 'home') return matchingItems;
    if (activeSection === 'open') return matchingItems.filter((item) => Boolean(item.license));
    if (activeSection === 'kids') return matchingItems.filter((item) => item.section === 'kids' || (item.section === 'animation' && item.kind.includes('أطفال')));
    const items = matchingItems.filter((item) => item.section === activeSection && !(activeSection === 'animation' && item.seriesId === 'tom-and-jerry-classic' && item.id !== 'tom-and-jerry-unified-playlist'));
    if (activeSection !== 'documentary' || activeDocumentaryCategory === 'all') return items;
    return items.filter((item) => (documentaryCategoryById.get(item.id) || []).includes(activeDocumentaryCategory));
  }, [activeSection, activeDocumentaryCategory, documentaryCategoryById, matchingItems]);

  const title = CINEMA_SECTIONS.find((section) => section.id === activeSection)?.label || 'الرئيسية';
  const sectionHeroItem = sectionItems.find((item) => item.thumbnailUrl || item.posterUrl || item.videoId) || null;
  const sectionHeroImage = sectionHeroItem
    ? sectionHeroItem.thumbnailUrl || sectionHeroItem.posterUrl || (sectionHeroItem.videoId ? `https://i.ytimg.com/vi/${sectionHeroItem.videoId}/hqdefault.jpg` : '')
    : SECTION_ARTWORK[activeSection]?.imageUrl || '';
  // Editorial hero artwork is intentionally independent from the publisher's video thumbnail.
  // Use high-quality topic-matched photography so the feature carousel feels like a curated streaming service.
  const FEATURED_DOCUMENTARY_ARTWORK: Record<string, string> = {
    'natgeo-mediterranean-lost-worlds': 'https://dm0qx8t0i9gc9.cloudfront.net/thumbnails/video/SfTpJr9C1lm9gs5v63/04-max-0022-kk1026ujjj_thumbnail-1080_15.png',
    'aljazeera-tikal-lost-cities': 'https://images.squarespace-cdn.com/content/v1/6047d405b02148755fb6e601/60babcd3-2a8b-4c4f-aae8-f55e992a67c5/Dima_Svetlolazarovic_Ancient_Metropolis_of_Teyuna_b62c1680-6d5b-4a9c-ab67-2eda33e78480%2B%281%29.png?format=1500w',
    'aljazeera-animal-navigation': 'https://i.assetzen.net/i/zv0ilAKUripE/w%3A782/h%3A482/q%3A70.jpg',
    'dw-space-power': 'https://www.sciencing.com/img/gallery/the-unexpected-place-we-found-water-beyond-earth/intro-1730398507.jpg',
    'aljazeera-al-jazari-candle-clock': 'https://awkafonline.gov.eg/web/image/blog.post/4005/image_content_thumbnail',
    'dw-arabic-journalism-intelligence': 'https://img.lemde.fr/2025/09/02/0/0/2953/1949/1992/0/75/0/da3acce_upload-1-twzkzxqu2wfa-lesempoisonneursauservicedepoutine-3.jpg',
  };
  const featuredDocumentaries = [
    'natgeo-mediterranean-lost-worlds',
    'aljazeera-tikal-lost-cities',
    'aljazeera-animal-navigation',
    'dw-space-power',
    'aljazeera-al-jazari-candle-clock',
    'dw-arabic-journalism-intelligence',
  ].map((id) => allItems.find((item) => item.id === id && item.section === 'documentary')).filter((item): item is CinemaItem => Boolean(item));
  const heroItems = CINEMA_ITEMS.filter((item) => item.section !== 'movies');
  const heroItem = featuredDocumentaries[activeFeaturedDocumentaryIndex % Math.max(featuredDocumentaries.length, 1)]
    || heroItems.find((item) => item.featured && item.thumbnailUrl)
    || heroItems.find((item) => item.section === 'documentary' && item.thumbnailUrl)
    || heroItems.find((item) => item.videoId && item.thumbnailUrl)
    || null;

  useEffect(() => {
    if (activeSection !== 'home' || query || featuredDocumentaries.length < 2) return;
    const timer = window.setInterval(() => {
      setActiveFeaturedDocumentaryIndex((current) => (current + 1) % featuredDocumentaries.length);
    }, 10000);
    return () => window.clearInterval(timer);
  }, [activeSection, query, featuredDocumentaries.length]);
  const recentItems = recentIds.map((id) => allItems.find((item) => item.id === id)).filter((item): item is CinemaItem => Boolean(item));
  const discoveryShelfItems = discoveryResults.length ? discoveryResults : discoveredItems;
  const shelves = activeSection === 'home'
    ? [
        { id: 'recent', title: 'تابع المشاهدة', items: recentItems.filter((item) => matchingItems.some((match) => match.id === item.id)) },
        { id: 'algerian-films', title: 'من ذاكرة السينما الجزائرية', items: matchingItems.filter((item) => item.section === 'algerian-films') },
        { id: 'algerian-series', title: 'مسلسلات جزائرية تستحق المشاهدة', items: matchingItems.filter((item) => item.section === 'algerian-series') },
        { id: 'documentary', title: 'مختارات وثائقية من DZ VISION', items: matchingItems.filter((item) => item.section === 'documentary') },
        { id: 'animation', title: 'الكرتون والرسوم المتحركة', items: matchingItems.filter((item) => item.section === 'animation') },
        { id: 'creators-ar', title: 'وثائقيات وصناع محتوى عرب', items: matchingItems.filter((item) => item.section === 'creators-ar') },
        { id: 'trailers', title: 'CINÉMA — أحدث الإعلانات الرسمية', items: matchingItems.filter((item) => item.section === 'trailers') },
        { id: 'kids', title: 'مساحة الأطفال', items: matchingItems.filter((item) => item.section === 'kids') },
      ]
    : [{ id: activeSection, title, items: sectionItems }];

  // Section pages use Netflix-style horizontal shelves instead of a flat poster grid.
  const browseShelves = activeSection === 'creators-ar'
    ? ARAB_CREATOR_DIRECTORIES.map((creator) => {
        const creatorItems = sortCatalogueItems(sectionItems.filter((item) => item.sourceId === creator.id));
        const playlistItems = creatorItems.filter((item) => item.id.startsWith('creator-playlist-'));
        const videoItems = creatorItems.filter((item) => !item.id.startsWith('creator-playlist-'));
        const uniqueVideoCount = new Set(videoItems.map((item) => item.videoId).filter(Boolean)).size;
        const playlistVideoCount = playlistItems.reduce((sum, item) => sum + (Number(item.playlistIndexedCount) || 0), 0);
        return {
          id: creator.id,
          title: creator.name,
          countLabel: uniqueVideoCount ? `${uniqueVideoCount} فيديو مفهرس` : playlistVideoCount ? `${playlistVideoCount} فيديو ضمن القوائم` : 'تُحدّث المكتبة',
          items: [...playlistItems, ...videoItems],
        };
      })
    : activeSection === 'documentary'
    ? [
        {
          id: 'prophet-stories',
          title: 'قصص الأنبياء | وثائقيات تمثيلية موثّقة',
          items: sortCatalogueItems(sectionItems.filter((item) => item.seriesId === 'prophet-stories-mishkat')),
        },
        ...DOCUMENTARY_CATEGORIES.map((category) => ({
        id: category.id,
        title: category.label,
        items: sortCatalogueItems(sectionItems.filter((item) => {
          const assigned = documentaryCategoryById.get(item.id) || [];
          const searchable = [item.title, item.originalTitle, item.description, item.kind].filter(Boolean).join(' ').toLocaleLowerCase();
          return assigned.includes(category.id) || category.keywords.some((keyword) => searchable.includes(keyword.toLocaleLowerCase()));
        })),
      })),
    ].filter((shelf) => shelf.items.length > 0)
    : ['algerian-films', 'algerian-series'].includes(activeSection)
      ? (activeSection === 'algerian-films' ? [{ id: 'comedy', title: 'الأفلام الجزائرية الكوميدية والخالدة', items: sectionItems.filter((item) => item.shelfId === 'comedy') }, { id: 'historical', title: 'الأفلام الجزائرية الثورية والتاريخية', items: sectionItems.filter((item) => item.shelfId === 'historical') }, { id: 'drama', title: 'الأفلام الجزائرية الاجتماعية والدرامية', items: sectionItems.filter((item) => item.shelfId === 'drama') }] : [{ id: 'comedy', title: 'الكوميديا والسيت كوم', items: sectionItems.filter((item) => item.shelfId === 'comedy') }, { id: 'drama', title: 'الدراما والتاريخ والمجتمع', items: sectionItems.filter((item) => item.shelfId === 'drama') }]).filter((shelf) => shelf.items.length > 0)
    : ['animation-ar', 'animation', 'trailers'].includes(activeSection)
      ? Array.from(new Set(sectionItems.map((item) => item.sourceId).filter(Boolean))).map((sourceId) => ({
          id: sourceId,
          title: activeSection === 'trailers'
            ? CINEMA_TRAILER_PUBLISHERS.find((publisher) => publisher.id === sourceId)?.name
              || CINEMA_SOURCES.find((source) => source.id === sourceId)?.name
              || sourceId
            : CINEMA_SOURCES.find((source) => source.id === sourceId)?.name
              || DOCUMENTARY_SOURCES.find((source) => source.id === sourceId)?.name
              || sourceId,
          items: sortCatalogueItems(sectionItems.filter((item) => item.sourceId === sourceId)),
        })).filter((shelf) => shelf.items.length > 0).sort((a, b) => b.items.length - a.items.length || a.title.localeCompare(b.title, 'ar'))
      : [];

  const libraryCategoryCards = [
    { id: 'documentary', title: 'الوثائقيات', subtitle: 'الطبيعة والحيوانات والتاريخ والتكنولوجيا', item: matchingItems.find((item) => item.section === 'documentary') },
    { id: 'algerian-films', title: 'الأفلام الجزائرية', subtitle: 'كوميديا وكلاسيكيات وثورة ودراما', item: matchingItems.find((item) => item.section === 'algerian-films'), imageUrl: SECTION_ARTWORK['algerian-films'].imageUrl },
    { id: 'algerian-series', title: 'المسلسلات الجزائرية', subtitle: 'سيت كوم ودراما ومواسم كاملة', item: matchingItems.find((item) => item.section === 'algerian-series'), imageUrl: SECTION_ARTWORK['algerian-series'].imageUrl },
    { id: 'animation', title: 'الكرتون', subtitle: 'سبيستون والكلاسيكيات العربية والعالمية', item: matchingItems.find((item) => item.section === 'animation'), imageUrl: SECTION_ARTWORK.animation.imageUrl },
    { id: 'kids', title: 'عالم الأطفال', subtitle: 'محتوى مرئي للصغار والعائلة', item: matchingItems.find((item) => item.section === 'kids'), imageUrl: SECTION_ARTWORK.kids.imageUrl },
    { id: 'trailers', title: 'CINÉMA TRAILERS', subtitle: 'إعلانات الأفلام والمسلسلات الرسمية', item: matchingItems.find((item) => item.section === 'trailers') },
    { id: 'creators-ar', title: 'صناع محتوى عرب', subtitle: 'رحلات وثقافات وقصص إنسانية', item: matchingItems.find((item) => item.section === 'creators-ar'), imageUrl: SECTION_ARTWORK['creators-ar'].imageUrl },
    { id: 'podcast', title: 'البودكاست', subtitle: 'حصص الأثير والدحيح وفنجان وبودكاست جزائري', imageUrl: SECTION_ARTWORK.podcast.imageUrl },
  ];

  return (
    <main className="dzc-page" dir="rtl">
      <header className="dzc-header">
        <button className="dzc-brand" onClick={() => setActiveSection('home')} aria-label="DZ VISION الرئيسية">
          <span className="dzc-brand-symbol">DZ</span><span>DZ <b>VISION</b></span>
        </button>
        <nav className="dzc-desktop-nav" aria-label="أقسام DZ VISION">
          {VISIBLE_CINEMA_SECTIONS.map((section) => (
            <button key={section.id} className={activeSection === section.id ? 'active' : ''} onClick={() => setActiveSection(section.id)}>{section.shortLabel}</button>
          ))}
        </nav>
        <div className="dzc-header-actions">
          <label className="dzc-search"><Search size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter') { setShowDiscovery(true); void runDiscoverySearch(); } }} placeholder="ابحث عن فيلم أو مسلسل أو وثائقي أو كرتون..." aria-label="بحث في DZ VISION" /></label>
          <button className={`dzc-discovery-trigger ${showDiscovery ? 'active' : ''}`} onClick={() => setShowDiscovery((open) => !open)} aria-label="فتح محرك البحث الشامل" aria-expanded={showDiscovery}><Search size={15}/><span>بحث شامل</span></button>
          
        </div>
        <div className="dzc-mobile-tabs">
          {VISIBLE_CINEMA_SECTIONS.map((section) => (
            <button key={section.id} className={activeSection === section.id ? 'active' : ''} onClick={() => setActiveSection(section.id)}>{section.shortLabel}</button>
          ))}
        </div>
      </header>

      {activeSection === 'home' && !query && (
        <section className="dzc-hero dzc-hero-documentary dzc-netflix-home" aria-label="مختارات DZ VISION">
          <div className="dzc-hero-art">
            {heroItem ? (
              <div className="dzc-hero-feature" aria-label="اسحب الصورة للتنقل بين المختارات الوثائقية" onTouchStart={(event) => { featuredTouchStartX.current = event.touches[0]?.clientX ?? null; }} onTouchEnd={(event) => { const startX = featuredTouchStartX.current; const endX = event.changedTouches[0]?.clientX; featuredTouchStartX.current = null; if (startX === null || endX === undefined || Math.abs(endX - startX) < 38) return; setActiveFeaturedDocumentaryIndex((current) => (current + (endX < startX ? 1 : -1) + featuredDocumentaries.length) % featuredDocumentaries.length); }}>
                <img key={heroItem.id} src={FEATURED_DOCUMENTARY_ARTWORK[heroItem.id] || DOCUMENTARY_VIDEO_ARTWORK[heroItem.videoId || ''] || heroItem.thumbnailUrl || (heroItem.videoId ? `https://i.ytimg.com/vi/${heroItem.videoId}/maxresdefault.jpg` : '/dz-vision-covers/default-poster.svg')} alt={`غلاف بصري: ${heroItem.title}`} loading="eager" fetchPriority="high" decoding="async" referrerPolicy="no-referrer" onError={(event) => {
                  const image = event.currentTarget;
                  if (image.dataset.videoFallbackApplied !== 'true' && heroItem.videoId) {
                    image.dataset.videoFallbackApplied = 'true';
                    image.src = `https://i.ytimg.com/vi/${heroItem.videoId}/maxresdefault.jpg`;
                  } else if (image.dataset.thumbnailFallbackApplied !== 'true' && heroItem.thumbnailUrl) {
                    image.dataset.thumbnailFallbackApplied = 'true';
                    image.src = heroItem.thumbnailUrl;
                  } else if (image.dataset.defaultPosterApplied !== 'true') {
                    image.dataset.defaultPosterApplied = 'true';
                    image.src = '/dz-vision-covers/default-poster.svg';
                  }
                }} />
                <span className="dzc-hero-feature-shade" />
                <span className="dzc-netflix-slide-count">{String((activeFeaturedDocumentaryIndex % Math.max(featuredDocumentaries.length, 1)) + 1).padStart(2, '0')} / {String(featuredDocumentaries.length).padStart(2, '0')}</span>
              </div>
            ) : null}
          </div>
          <div className="dzc-hero-copy">
            <span className="dzc-eyebrow"><Sparkles size={14} /> مختارات DZ VISION</span>
            <h1>{heroItem?.title || 'اكتشف عالماً من الحكايات.'}</h1>
            <div className="dzc-netflix-meta">{[heroItem?.year, heroItem?.kind, heroItem?.language].filter(Boolean).join(' · ')}</div>
            <p>{heroItem?.description || 'وثائقيات مختارة من قنوات موثوقة في التاريخ والطبيعة والعلوم والتكنولوجيا.'}</p>
            <div className="dzc-hero-actions">
              {heroItem && <button className="dzc-primary-button dzc-netflix-play" onClick={() => selectRelatedItem(heroItem)}><Play size={18} fill="currentColor" strokeWidth={1.5} /> تشغيل</button>}
              <button className="dzc-secondary-button" onClick={() => document.getElementById('dzc-library-categories')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}><Film size={18} /> تصفح المكتبة</button>
            </div>
            <div className="dzc-featured-dots" role="group" aria-label="اختيار العمل المميز">
              {featuredDocumentaries.map((item, index) => (
                <button key={item.id} className={index === activeFeaturedDocumentaryIndex ? 'active' : ''} onClick={() => setActiveFeaturedDocumentaryIndex(index)} aria-label={`عرض ${index + 1}: ${item.title}`} aria-pressed={index === activeFeaturedDocumentaryIndex} />
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="dzc-content">
        {activeSection === 'home' && !query && (
          <section className="dzc-home-channels" aria-label="قنوات DZ VISION">
            <div className="dzc-channel-group">
              <div className="dzc-shelf-heading"><h3>القنوات الوثائقية</h3><button onClick={() => setActiveSection('documentary')}>كل الوثائقيات <ChevronRight size={15}/></button></div>
              <div className="dzc-channel-rail">
                {DOCUMENTARY_SOURCES.filter((source) => source.logoUrl).slice(0, 18).map((source) => (
                  <button className="dzc-channel-item" key={source.id} onClick={() => setActiveSection('documentary')} aria-label={`فتح قسم الوثائقيات عبر ${source.name}`} title={source.name}>
                    <span className="dzc-channel-avatar"><img src={source.logoUrl} alt="" loading="lazy" onError={(event) => { event.currentTarget.style.display = 'none'; }} /><b>{source.name.slice(0, 1)}</b></span>
                    <strong>{source.name}</strong>
                  </button>
                ))}
              </div>
            </div>
            <div className="dzc-channel-group">
              <div className="dzc-shelf-heading"><h3>قنوات الإعلانات السينمائية</h3><button onClick={() => setActiveSection('trailers')}>قسم CINEMA <ChevronRight size={15}/></button></div>
              <div className="dzc-channel-rail">
                {CINEMA_TRAILER_PUBLISHERS_WITH_ARTWORK.filter((source) => ['action-movies-trailers','uk-action-movie-trailer','kinocheck-trailers','filmspot-trailer','rotten-tomatoes-trailers','hd-trailer'].includes(source.id)).map((source) => (
                  <button className="dzc-channel-item" key={source.id} onClick={() => setActiveSection('trailers')} aria-label={`فتح قسم الإعلانات عبر ${source.name}`} title={source.name}>
                    <span className="dzc-channel-avatar"><img src={source.logoUrl} alt="" loading="lazy" onError={(event) => { event.currentTarget.style.display = 'none'; }} /><b>{source.shortName.slice(0, 1)}</b></span>
                    <strong>{source.name}</strong>
                  </button>
                ))}
              </div>
            </div>
            <div className="dzc-channel-group">
              <div className="dzc-shelf-heading"><h3>استوديوهات الإنتاج السينمائي</h3><button onClick={() => setActiveSection('trailers')}>اكتشف الأفلام <ChevronRight size={15}/></button></div>
              <div className="dzc-channel-rail">
                {CINEMA_TRAILER_PUBLISHERS_WITH_ARTWORK.filter((source) => ['warner','universal','sony','paramount','disney','lionsgate','a24','netflix','prime-video','apple-tv','studiocanal'].includes(source.id)).map((source) => (
                  <button className="dzc-channel-item" key={source.id} onClick={() => setActiveSection('trailers')} aria-label={`فتح قسم CINEMA عبر ${source.name}`} title={source.name}>
                    <span className="dzc-channel-avatar"><img src={source.logoUrl} alt="" loading="lazy" onError={(event) => { event.currentTarget.style.display = 'none'; }} /><b>{source.shortName.slice(0, 1)}</b></span>
                    <strong>{source.name}</strong>
                  </button>
                ))}
              </div>
            </div>
          </section>
        )}
        <div className="dzc-section-heading">
          <div><span className="dzc-section-kicker">DZ VISION</span><h2>{activeSection === 'home' ? 'اكتشف مكتبتنا' : title}</h2></div>
          <span className="dzc-count">{sectionItems.length} عنواناً في الفهرس</span>
        </div>

        {showDiscovery && (
          <section className="dzc-discovery-panel" aria-label="محرك بحث DZ VISION">
            <div className="dzc-shelf-heading"><div><span className="dzc-section-kicker">DZ VISION DISCOVERY</span><h3>ابحث في فيديوهات YouTube حسب اختصاصها</h3></div><button onClick={() => { setShowDiscovery(false); setDiscoveryResults([]); }}>إغلاق <X size={15}/></button></div>
            <div className="dzc-discovery-categories" role="group" aria-label="تصنيف البحث">
              {[
                ['all','الكل'],['trailers','إعلانات الأفلام'],['movies','الأفلام'],['animation','الرسوم المتحركة'],
                ['algerian-series','المسلسلات الجزائرية'],['turkish-series','التاريخية التركية'],['documentary','الوثائقيات'],
              ].map(([id,label]) => <button key={id} className={discoveryCategory === id ? 'active' : ''} onClick={() => setDiscoveryCategory(id)} aria-pressed={discoveryCategory === id}>{label}</button>)}
            </div>
            <div className="dzc-discovery-action">
              <span>{query.trim() ? `بحث عن: ${query.trim()}` : 'اكتب اسم الفيلم أو المسلسل في خانة البحث بالأعلى'}</span>
              <button className="dzc-primary-button" onClick={runDiscoverySearch} disabled={discoveryLoading || query.trim().length < 2}>{discoveryLoading ? 'جارٍ البحث…' : 'ابحث الآن'}</button>
            </div>
            {discoveryError && <p className="dzc-discovery-error" role="alert">{discoveryError}</p>}
            {discoveryMessage && <p className="dzc-discovery-note">{discoveryMessage} التشغيل يعتمد على سماح الناشر بالتضمين وإتاحة الفيديو في الجزائر.</p>}
            {discoveryShelfItems.length > 0 && <><div className="dzc-shelf-heading"><h3>{discoveryResults.length ? 'نتائج البحث' : 'اكتشافاتك السابقة'}</h3><span>{discoveryShelfItems.length} فيديو</span></div>
              <div className="dzc-card-row">{discoveryShelfItems.map((item,index) => <CinemaCard key={item.id} item={item} index={index} saved={savedIds.includes(item.id)} onToggleSaved={toggleSaved} onOpen={(entry) => { setAutoPlayItemId(null); setSelectedItem(entry); }} />)}</div>
              <p className="dzc-discovery-note">يمكنك فتح الفيديو وتشغيله داخل DZ VISION ثم إضافته إلى «قائمتي» أو متابعة مشاهدته لاحقاً. لا نعيد رفع الفيديو أو استضافته.</p>
            </>}
          </section>
        )}



        {activeSection !== 'home' && !query && (
          <section className={`dzc-section-hero dzc-section-hero-${activeSection}`} aria-label={`قسم ${title}`}>
            {sectionHeroImage && <img className="dzc-section-hero-image" src={sectionHeroImage} alt={`صورة رئيسية لقسم ${title}`} loading="eager" decoding="async" onError={(event) => { event.currentTarget.style.display = 'none'; }} />}
            <span className="dzc-section-hero-shade" />
            <div className="dzc-section-hero-copy">
              <span className="dzc-section-hero-eyebrow">{SECTION_ARTWORK[activeSection]?.eyebrow || 'DZ VISION'}</span>
              <h2>{title}</h2>
              <p>{SECTION_ARTWORK[activeSection]?.description || `اكتشف مختارات ${title} داخل مكتبة DZ VISION.`}</p>
              {sectionHeroItem && (
                <button className="dzc-section-hero-play" onClick={() => setSelectedItem(sectionHeroItem)}>
                  <PlayCircle size={18} /> استكشف: {sectionHeroItem.title}
                </button>
              )}
            </div>
          </section>
        )}

        {activeSection === 'home' && !query && (
          <section id="dzc-library-categories" className="dzc-library-categories" aria-label="أقسام مكتبة DZ VISION">
            {libraryCategoryCards.map((category) => {
              const imageUrl = category.item?.thumbnailUrl || category.item?.posterUrl || (category.item?.videoId ? `https://i.ytimg.com/vi/${category.item.videoId}/hqdefault.jpg` : category.imageUrl || SECTION_ARTWORK[category.id]?.imageUrl || '');
              return (
                <button key={category.id} className={`dzc-library-category dzc-library-category-${category.id}`} onClick={() => setActiveSection(category.id)} aria-label={`تصفح قسم ${category.title}`}>
                  <span className="dzc-library-category-fallback" />{imageUrl && <img src={imageUrl} alt={`صور قسم ${category.title}`} loading="lazy" decoding="async" onError={(event) => {
                    const image = event.currentTarget;
                    if (category.item?.posterUrl && image.dataset.posterFallbackApplied !== 'true') {
                      image.dataset.posterFallbackApplied = 'true';
                      image.src = category.item.posterUrl;
                    } else if (category.item?.videoId && image.dataset.thumbnailFallbackApplied !== 'true') {
                      image.dataset.thumbnailFallbackApplied = 'true';
                      image.src = `https://img.youtube.com/vi/${category.item.videoId}/mqdefault.jpg`;
                    } else {
                      image.style.display = 'none';
                    }
                  }} />}
                  <span className="dzc-library-category-shade" />
                  <span className="dzc-library-category-copy"><strong>{category.title}</strong><small>{category.subtitle}</small><b>استكشف القسم <ChevronRight size={15} /></b></span>
                </button>
              );
            })}
          </section>
        )}

        {activeSection === 'home' && !query && (
          <section className="dzc-shelf dzc-podcast-home">
            <div className="dzc-shelf-heading"><h3>بودكاست مختار لك</h3><button onClick={() => setActiveSection('podcast')}>استكشف البودكاست <ChevronRight size={16} /></button></div>
            <div className="dzc-podcast-rail">
              {PODCAST_PROGRAMS.filter((program) => program.featured).map((program) => (
                <button type="button" className="dzc-podcast-card" onClick={() => { void openPodcastProgram(program); }} key={program.id} aria-label={`عرض حلقات ${program.title} داخل DZ VISION`}>
                  <span className="dzc-podcast-card-art"><img src={program.imageUrl} alt={`غلاف ${program.title}`} loading="lazy" decoding="async" onError={(event) => { event.currentTarget.style.display = 'none'; }} /><span className="dzc-podcast-play"><Play size={19} fill="currentColor" /></span></span>
                  <strong>{program.title}</strong><small>{program.subtitle}</small>
                </button>
              ))}
            </div>
          </section>
        )}

        {activeSection === 'podcast' && (
          <section className="dzc-podcast-library" aria-label="مكتبة البودكاست">
            <div className="dzc-podcast-intro"><span><Mic2 size={18} /> DZ VISION AUDIO</span><h3>استمع إلى الحكايات والأفكار</h3><p>برامج مختارة من ناشريها، مع أغلفة أصلية وروابط مشاهدة واستماع رسمية.</p></div>
            {selectedPodcastProgram && <section ref={podcastEpisodePanelRef} className="dzc-podcast-episode-panel" aria-label={`حلقات ${selectedPodcastProgram.title}`}>
              <div className="dzc-podcast-selected-heading"><img src={selectedPodcastProgram.imageUrl} alt="" /><div><span>{selectedPodcastProgram.publisher}</span><h4>{selectedPodcastProgram.title}</h4><small>اختر حلقة لتشغيلها داخل DZ VISION</small></div><button type="button" onClick={() => { podcastRequestRef.current += 1; setSelectedPodcastProgram(null); setPodcastEpisodes([]); setPlayingPodcastEpisode(null); setPodcastLoading(false); setPodcastError(''); }} aria-label="إغلاق قائمة الحلقات"><X size={18} /></button></div>
              {playingPodcastEpisode?.videoId && <div className="dzc-podcast-internal-player"><DZYouTubePlayer videoId={playingPodcastEpisode.videoId} title={playingPodcastEpisode.title} attribution={selectedPodcastProgram.publisher} autoplay /></div>}
              {podcastLoading && <p className="dzc-podcast-state" role="status">جارٍ البحث عن حلقات البرنامج...</p>}
              {podcastError && <p className="dzc-podcast-state is-error" role="status">{podcastError}</p>}
              {podcastEpisodes.length > 0 && <div className="dzc-podcast-episode-list" aria-label="قائمة الحلقات">{podcastEpisodes.map((episode, index) => <button type="button" className={`dzc-podcast-episode ${playingPodcastEpisode?.id === episode.id ? 'active' : ''}`} key={episode.id} onClick={() => setPlayingPodcastEpisode(episode)} aria-pressed={playingPodcastEpisode?.id === episode.id}>
                <img src={episode.thumbnailUrl} alt="" loading="lazy" decoding="async" onError={(event) => { event.currentTarget.src = '/dz-vision-covers/default-poster.svg'; }} /><span><strong>{episode.title}</strong><small>{episode.sourceName || selectedPodcastProgram.publisher} · {episode.embedStatus === 'verified' ? 'قابل للتضمين' : 'تشغيل تجريبي داخل المشغّل'}</small></span><PlayCircle size={19} />
              </button>)}</div>}
              {!podcastLoading && !podcastEpisodes.length && !podcastError && <p className="dzc-podcast-state">اضغط على برنامج لعرض حلقاته المتاحة.</p>}
            </section>}
            <div className="dzc-podcast-grid">
              {PODCAST_PROGRAMS.map((program) => (
                <article className={`dzc-podcast-feature dzc-podcast-${program.category}`} key={program.id}>
                  <button type="button" className="dzc-podcast-cover" onClick={() => { void openPodcastProgram(program); }} aria-label={`عرض حلقات ${program.title} داخل DZ VISION`}>
                    <img src={program.imageUrl} alt={`غلاف ${program.title}`} loading="lazy" decoding="async" onError={(event) => { event.currentTarget.style.display = 'none'; }} />
                    <span className="dzc-podcast-cover-shade" /><span className="dzc-podcast-cover-play"><Play size={22} fill="currentColor" /></span>
                  </button>
                  <div className="dzc-podcast-feature-copy"><span>{program.publisher}</span><h4>{program.title}</h4><small>{program.subtitle}</small><p>{program.description}</p>
                    <div className="dzc-podcast-actions">
                      <button type="button" onClick={() => { void openPodcastProgram(program); }}><PlayCircle size={16} /> عرض الحلقات وتشغيلها</button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
            <p className="dzc-podcast-note">يعرض DZ VISION نتائج YouTube المرتبطة بكل برنامج، ويشغّل الحلقة المختارة داخل المشغّل المضمّن دون مغادرة الموقع أو إعادة رفع المحتوى. قد تختلف الإتاحة حسب البلد وإعدادات التضمين لدى الناشر.</p>
          </section>
        )}

        {activeSection === 'trailers' && (
          <section className="dzc-trailer-publisher-panel" aria-label="قنوات إعلانات السينما">
            <div className="dzc-shelf-heading"><h3>استوديوهات وقنوات الإعلانات</h3><span>{CINEMA_TRAILER_PUBLISHERS.length} مصدراً</span></div>
            <div className="dzc-trailer-publisher-strip" role="list" aria-label="مرّر أفقياً لاستكشاف القنوات">
              {CINEMA_TRAILER_PUBLISHERS_WITH_ARTWORK.map((publisher) => (
                <div className={`dzc-trailer-publisher dzc-publisher-${publisher.id}`} key={publisher.id} role="listitem" title={publisher.name}>
                  <span className="dzc-trailer-publisher-icon">
                    <span className="dzc-publisher-art-fallback" aria-hidden="true">{publisher.shortName}</span>
                    <img src={publisher.logoUrl} alt={`شعار ${publisher.name}`} loading="lazy" decoding="async" onError={(event) => { event.currentTarget.style.display = 'none'; }} />
                  </span>
                  <strong>{publisher.name}</strong>
                </div>
              ))}
            </div>
            <div className="dzc-shelf-heading dzc-trailer-content-heading"><h3>أحدث الإعلانات والمقاطع السينمائية</h3><span>{sectionItems.length} إعلاناً</span></div>
            <p className="dzc-doc-source-note">تُعرض الإعلانات في صفوف أفقية مستقلة حسب الاستوديو أو الناشر، مثل قسم كرتون. التشغيل يبقى داخل DZ VISION عبر المشغّل الرسمي، وفق إعدادات الناشر وإتاحة البلد.</p>
          </section>
        )}

        {activeSection === 'documentary' && (
          <>
            <div className="dzc-doc-category-bar" role="group" aria-label="تصنيف الوثائقيات">
              <button className={`dzc-doc-category-card dzc-doc-category-card-all ${activeDocumentaryCategory === 'all' ? 'active' : ''}`} onClick={() => setActiveDocumentaryCategory('all')} aria-pressed={activeDocumentaryCategory === 'all'}>
                <img src={SECTION_ARTWORK.documentary.imageUrl} alt="مختارات وثائقية" loading="lazy" decoding="async" onError={(event) => { event.currentTarget.style.display = 'none'; }} />
                <span className="dzc-doc-category-shade" />
                <strong>كل الوثائقيات</strong>
                <small>اكتشف جميع التصنيفات</small>
              </button>
              {DOCUMENTARY_CATEGORIES.map((category) => {
                const categoryItem = sectionItems.find((item) => {
                  const assigned = documentaryCategoryById.get(item.id) || [];
                  const searchable = [item.title, item.originalTitle, item.description, item.kind].filter(Boolean).join(' ').toLocaleLowerCase();
                  return assigned.includes(category.id) || category.keywords.some((keyword) => searchable.includes(keyword.toLocaleLowerCase()));
                });
                const categoryImageUrl = categoryItem?.thumbnailUrl || categoryItem?.posterUrl || (categoryItem?.videoId ? `https://i.ytimg.com/vi/${categoryItem.videoId}/hqdefault.jpg` : SECTION_ARTWORK.documentary.imageUrl);
                return (
                  <button key={category.id} className={`dzc-doc-category-card ${activeDocumentaryCategory === category.id ? 'active' : ''}`} onClick={() => setActiveDocumentaryCategory(category.id)} aria-pressed={activeDocumentaryCategory === category.id}>
                    <img src={categoryImageUrl} alt={`صورة ${category.label}`} loading="lazy" decoding="async" onError={(event) => { event.currentTarget.style.display = 'none'; }} />
                    <span className="dzc-doc-category-shade" />
                    <strong>{category.label}</strong>
                    <small>{categoryItem?.title || 'مختارات من المكتبة الوثائقية'}</small>
                  </button>
                );
              })}
            </div>
            <section className="dzc-doc-source-panel">
              <div className="dzc-shelf-heading"><h3>قنوات وثائقية موثوقة</h3><span>{DOCUMENTARY_SOURCES.length} مصادر</span></div>
              <div className="dzc-doc-channel-rail" aria-label="قنوات وثائقية موثوقة">
                {DOCUMENTARY_SOURCES.filter((source) => Boolean(source.logoUrl) && (activeDocumentaryCategory === 'all' || source.categories.includes(activeDocumentaryCategory))).map((source) => (
                  <article className="dzc-doc-channel-card" key={source.id}>
                    <div className="dzc-doc-channel-logo">{source.logoUrl && <img src={source.logoUrl} alt="" loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={(event) => { event.currentTarget.style.display = 'none'; }} />}</div>
                    <strong>{source.name}</strong>
                    
                  </article>
                ))}
              </div>
              <p className="dzc-doc-source-note">هذه بطاقات تعريف بالمصادر وليست روابط مشاهدة خارجية. لا يظهر زر التشغيل إلا للعناوين التي تم التحقق من فيديو الناشر وصورته وإمكانية تضمينها؛ </p>
            </section>
          </>
        )}

        {activeSection === 'creators-ar' && (
          <section className="dzc-doc-source-panel dzc-creator-panel">
            <div className="dzc-shelf-heading"><h3>مدوّنون وصنّاع محتوى عرب</h3><span>{ARAB_CREATOR_DIRECTORIES.length} قنوات</span></div>
            <div className="dzc-creator-rail" aria-label="قنوات المدوّنين العرب">
              {ARAB_CREATOR_DIRECTORIES_WITH_ARTWORK.map((creator) => (
                <a className="dzc-creator-channel" key={creator.id} href={creator.channelUrl} target="_blank" rel="noreferrer" aria-label={`قناة ${creator.name}`}>
                  <span className="dzc-creator-avatar">
                    <span className="dzc-creator-avatar-fallback">{creator.shortName}</span>
                    {creator.avatarUrl && <img src={creator.avatarUrl} alt="" loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={(event) => { event.currentTarget.style.display = 'none'; }} />}
                  </span>
                  <strong>{creator.name}</strong>
                  <small>{creator.region} · {new Set(allItems.filter((item) => item.section === 'creators-ar' && item.sourceId === creator.id && !item.id.startsWith('creator-playlist-')).map((item) => item.videoId).filter(Boolean)).size} فيديو</small>
                </a>
              ))}
            </div>
            <p className="dzc-doc-source-note">اختر أيقونة القناة لاستكشاف أعمال صاحبها. تُعرض هنا الفيديوهات التي أمكن تحديد رابطها من القناة؛ وتظل إمكانية التضمين والإتاحة خاضعة لإعدادات الناشر.</p>
          </section>
        )}

        {activeSection === 'animation-ar' && (
          <section className="dzc-doc-source-panel">
            <div className="dzc-shelf-heading"><h3>قنوات الرسوم المتحركة العربية</h3><span>{CINEMA_SOURCES.filter((source) => source.sections?.includes('animation-ar')).length} مصادر</span></div>
            <div className="dzc-doc-source-grid">
              {CINEMA_SOURCES.filter((source) => source.sections?.includes('animation-ar')).map((source) => (
                <a key={source.id} href={source.url} target="_blank" rel="noreferrer"><strong>{source.name}</strong><span>{source.language}</span><small>استكشف القناة الرسمية ↗</small></a>
              ))}
            </div>
            <p className="dzc-doc-source-note">المصادر الرسمية للاكتشاف؛ لا نعرض فيديو كحلقة كاملة إلا إذا كان رابط الناشر وصورته مطابقين. الإتاحة والإعلانات والتضمين تخضع لسياسة كل ناشر.</p>
          </section>
        )}

        {activeSection === 'home' ? shelves.map((shelf) => shelf.items.length > 0 && (
          <section className="dzc-shelf" key={shelf.id}>
            <div className="dzc-shelf-heading"><h3>{shelf.title}</h3>{shelf.id !== 'recent' && <button onClick={() => shelf.id === 'discovered' ? setShowDiscovery(true) : setActiveSection(shelf.id)}>عرض الكل <ChevronRight size={16} /></button>}</div>
            <div className="dzc-card-row">{shelf.items.slice(0, homeShelfCount).map((item, index) => <CinemaCard key={item.id} item={item} index={index} saved={savedIds.includes(item.id)} onToggleSaved={toggleSaved} onOpen={setSelectedItem} />)}</div>
          </section>
        )) : browseShelves.length > 0 ? (
          browseShelves.map((shelf) => (
            <section className="dzc-shelf" key={shelf.id}>
              <div className="dzc-shelf-heading"><h3>{shelf.title}</h3><span>{'countLabel' in shelf ? String(shelf.countLabel) : `${shelf.items.length} عنواناً`}</span></div>
              {shelf.items.length > 0 ? <div className="dzc-card-row">{shelf.items.slice(0, visibleCountByShelf[shelf.id] || initialShelfCount).map((item, index) => <CinemaCard key={item.id} item={item} index={index} saved={savedIds.includes(item.id)} onToggleSaved={toggleSaved} onOpen={setSelectedItem} />)}</div> : <p className="dzc-empty">لم تُفهرس فيديوهات هذا المدون بعد. سيظهر محتواه هنا عند توفر بيانات القناة أو قوائم التشغيل.</p>}
            {shelf.items.length > (visibleCountByShelf[shelf.id] || initialShelfCount) && <div className="dzc-load-more-row"><button className="dzc-secondary-button dzc-load-more" onClick={() => loadMoreShelf(shelf.id, visibleCountByShelf[shelf.id] || initialShelfCount)}>تحميل المزيد · {shelf.items.length - (visibleCountByShelf[shelf.id] || initialShelfCount)} متبقٍ</button></div>}
            </section>
          ))
        ) : (
          <>
            <div className="dzc-card-grid">{sectionItems.slice(0, visibleCountByShelf[activeSection] || initialShelfCount).map((item, index) => <CinemaCard key={item.id} item={item} index={index} saved={savedIds.includes(item.id)} onToggleSaved={toggleSaved} onOpen={setSelectedItem} />)}</div>
            {sectionItems.length > (visibleCountByShelf[activeSection] || initialShelfCount) && <div className="dzc-load-more-row"><button className="dzc-secondary-button dzc-load-more" onClick={() => loadMoreShelf(activeSection, visibleCountByShelf[activeSection] || initialShelfCount)}>تحميل المزيد · {sectionItems.length - (visibleCountByShelf[activeSection] || initialShelfCount)} متبقٍ</button></div>}
          </>
        )}

        {activeSection === 'home' && (
          <section className="dzc-shelf dzc-source-shelf dzc-powered-shelf" aria-label="المنصات الداعمة">
            <div className="dzc-shelf-heading"><h3>DZ VISION مدعوم عبر</h3></div>
            <div className="dzc-powered-by">
              <a className="dzc-powered-brand dzc-powered-youtube" href="https://www.youtube.com/" target="_blank" rel="noreferrer" aria-label="YouTube">
                <img src="https://cdn.simpleicons.org/youtube/FF0033" alt="YouTube" loading="lazy" decoding="async" />
                <strong>YouTube</strong>
              </a>
              <a className="dzc-powered-brand dzc-powered-openai" href="https://openai.com/" target="_blank" rel="noreferrer" aria-label="OpenAI">
                <svg viewBox="0 0 24 24" role="img" aria-label="OpenAI" focusable="false"><path fill="currentColor" d="M22.2819 9.8211a5.9847 5.9847 0 0 0-.5157-4.9108 6.0462 6.0462 0 0 0-6.5098-2.9A6.0651 6.0651 0 0 0 4.9807 4.1818a5.9847 5.9847 0 0 0-3.9977 2.9 6.0462 6.0462 0 0 0 .7427 7.0966 5.98 5.98 0 0 0 .511 4.9107 6.051 6.051 0 0 0 6.5146 2.9001A5.9847 5.9847 0 0 0 13.2599 24a6.0557 6.0557 0 0 0 5.7718-4.2058 5.9894 5.9894 0 0 0 3.9977-2.9001 6.0557 6.0557 0 0 0-.7475-7.0729zm-9.022 12.6081a4.4755 4.4755 0 0 1-2.8764-1.0408l.1419-.0804 4.7783-2.7582a.7948.7948 0 0 0 .3927-.6813v-6.7369l2.02 1.1686a.071.071 0 0 1 .038.052v5.5826a4.504 4.504 0 0 1-4.4945 4.4944zm-9.6607-4.1254a4.4708 4.4708 0 0 1-.5346-3.0137l.142.0852 4.783 2.7582a.7712.771 0 0 0 .7806 0l5.8428-3.3685v2.3324a.0804.0804 0 0 1-.0332.0615L9.74 19.9502a4.4992 4.4992 0 0 1-6.1408-1.6464zM2.3408 7.8956a4.485 4.485 0 0 1 2.3655-1.9728V11.6a.7664.7664 0 0 0 .3879.6765l5.8144 3.3543-2.0201 1.1685a.0757.0757 0 0 1-.071 0l-4.8303-2.7865A4.504 4.504 0 0 1 2.3408 7.872zm16.5963 3.8558L13.1038 8.364 15.1192 7.2a.0757.0757 0 0 1 .071 0l4.8303 2.7913a4.4944 4.4944 0 0 1-.6765 8.1042v-5.6772a.79.79 0 0 0-.407-.667zm2.0107-3.0231l-.142-.0852-4.7735-2.7818a.7759.7759 0 0 0-.7854 0L9.409 9.2297V6.8974a.0662.0662 0 0 1 .0284-.0615l4.8303-2.7866a4.4992 4.4992 0 0 1 6.6802 4.66zM8.3065 12.863l-2.02-1.1638a.0804.0804 0 0 1-.038-.0567V6.0742a4.4992 4.4992 0 0 1 7.3757-3.4537l-.142.0805L8.704 5.459a.7948.7948 0 0 0-.3927.6813zm1.0976-2.3654l2.602-1.4998l2.6069 1.4998v2.9994l-2.5974 1.4997-2.6067-1.4997Z"/></svg>
                <strong>OpenAI</strong>
              </a>
            </div>
          </section>
        )}

        {activeSection === 'home' && (
          <section className="dzc-shelf dzc-saved-shelf">
            <div className="dzc-shelf-heading"><h3>قائمتي</h3><span>{savedIds.length} محفوظ</span></div>
            {savedIds.length ? <div className="dzc-card-row">{allItems.filter((item) => savedIds.includes(item.id)).map((item, index) => <CinemaCard key={item.id} item={item} index={index} saved onToggleSaved={toggleSaved} onOpen={setSelectedItem} />)}</div> : <p className="dzc-empty">أضف العناوين التي تهمك لتجدها هنا لاحقاً.</p>}
          </section>
        )}

        {!sectionItems.length && activeSection !== 'podcast' && <div className="dzc-empty-state"><Film size={28} /><strong>لا توجد نتائج مطابقة</strong><span>جرّب كلمة بحث أخرى أو اختر قسماً مختلفاً.</span></div>}
      </section>

      <footer className="dzc-footer"><span>DZ VISION</span><p>كتالوج مستقل يجمع المصادر الرسمية والمفتوحة. لا نعرض زر تشغيل إلا بعد التحقق من الحقوق والتوفر.</p><button onClick={() => setShowSources(true)}>سياسة المصادر</button></footer>

      <nav className="dzc-bottom-nav" aria-label="التنقل السفلي" tabIndex={0}>
        <button className={activeSection === 'home' ? 'active' : ''} onClick={() => setActiveSection('home')}><Tv size={18} /><span>الرئيسية</span></button>
        {VISIBLE_CINEMA_SECTIONS.map((section) => (
          <button key={section.id} className={activeSection === section.id ? 'active' : ''} onClick={() => setActiveSection(section.id)}>
            {section.id === 'documentary' ? <ShieldCheck size={18} /> : section.id === 'animation-ar' ? <Sparkles size={18} /> : <Film size={18} />}
            <span>{section.shortLabel}</span>
          </button>
        ))}
      </nav>

      {selectedItem && <CinemaDetails item={selectedItem} autoPlay={autoPlayItemId === selectedItem.id} onClose={() => { setSelectedItem(null); setAutoPlayItemId(null); }} saved={savedIds.includes(selectedItem.id)} onToggleSaved={toggleSaved} onMarkRecentlyOpened={markRecentlyOpened} relatedItems={allItems} onSelectRelated={selectRelatedItem} />}
      {showSources && (
        <div className="dzc-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowSources(false); }}>
          <section className="dzc-sources-modal" role="dialog" aria-modal="true" aria-labelledby="dzc-sources-title">
            <button className="dzc-modal-close" onClick={() => setShowSources(false)} aria-label="إغلاق"><X size={20} /></button>
            <span className="dzc-section-kicker">SOURCE DIRECTORY</span><h2 id="dzc-sources-title">مصادر المكتبة</h2>
            <p>هذه قائمة اكتشاف لمصادر رسمية أو أرشيفية. لا تعني أن كل أعمالها مجانية أو متاحة في الجزائر.</p>
            <p className="dzc-source-warning">الفحص يقيس استجابة صفحة الناشر فقط. لا يثبت أن فيديو بعينه يعمل أو أن حقوق عرضه متاحة أو أنه غير محجوب في الجزائر.</p>
            {CINEMA_SOURCES.map((source) => {
              const check = sourceChecks[source.id];
              return <div className="dzc-source-row" key={source.id}>
                <span><ShieldCheck size={18} /></span>
                <div className="dzc-source-row-copy">
                  <a href={source.url} target="_blank" rel="noreferrer"><strong>{source.name}</strong><ArrowLeft size={13} /></a>
                  <small>{source.type} · {source.region} · {source.language}</small>
                  <p>{source.note}</p>
                  {check && <div className={`dzc-source-result dzc-result-${check.status}`}><b>{SOURCE_STATUS_LABELS[check.status] || 'حالة غير معروفة'}</b><span>{check.message}</span><small>{check.httpStatus ? `HTTP ${check.httpStatus} · ` : ''}{new Date(check.checkedAt).toLocaleString('ar-DZ')}</small></div>}
                </div>
                <button className="dzc-source-check" onClick={() => verifySource(source.id)} disabled={Boolean(checkingSourceId)}>{checkingSourceId === source.id ? 'يفحص…' : check ? 'إعادة الفحص' : 'تحقق'}</button>
              </div>;
            })}
            <div className="dzc-trailer-directory">
              <h3>قنوات الإعلانات والتشويقات الرسمية</h3>
              <div>{CINEMA_TRAILER_PUBLISHERS.map((publisher) => <article key={publisher.id}><strong>{publisher.name}</strong><span>إعلانات رسمية تُعرض داخل مشغّل DZ VISION وفق إتاحة الناشر</span></article>)}</div>
              <p>تُستخدم هذه القنوات للعثور على الإعلان المطابق لكل فيلم. لا نخلط الإعلان بالفيلم الكامل، ولا نعتمد مقاطع المعجبين على أنها إعلانات رسمية.</p>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
