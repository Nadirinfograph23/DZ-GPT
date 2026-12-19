import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const player = readFileSync(new URL('../src/components/DZCinemaPlayer.tsx', import.meta.url), 'utf8');
assert.match(player, /controls\s/,'internal player must expose native playback controls');
assert.match(player, /'mp4' \| 'hls' \| 'mov'/, 'direct player must support approved MP4, HLS and MOV media types');
assert.match(player, /playsInline/, 'player must support inline playback on mobile');
assert.match(player, /preload="metadata"/, 'player must avoid eagerly downloading full media');
assert.match(player, /Hls\.isSupported\(\)/, 'HLS.js fallback must be available');
assert.match(player, /application\/vnd\.apple\.mpegurl/, 'native HLS must be preferred when supported');
assert.match(player, /onError=\{\(\) =>/, 'MP4 and native media errors must be surfaced');
assert.match(player, /data\?\.fatal/, 'fatal HLS errors must be surfaced');
assert.doesNotMatch(player, /dzc-player-attribution|dzc-watermark|تفاصيل الرخصة/, 'the video frame must not be followed by extra player labels or overlays');
assert.match(player, /onPublisherFallback/, 'failed internal playback must offer the embedded publisher player when available');
assert.match(player, /جرّب مشغّل الناشر داخل DZ VISION/, 'publisher fallback must stay inside the cinema experience');
assert.doesNotMatch(player, /autoplay/, 'playback must remain user-initiated');
assert.doesNotMatch(player, /fetch\s*\(/, 'video must not be proxied through the application worker');
const cinemaStyles = readFileSync(new URL('../src/styles/dz-cinema.css', import.meta.url), 'utf8');
assert.match(cinemaStyles, /\.dzc-page \.dzc-doc-source-grid\s*\{[^}]*display:flex/s, 'documentary publisher logos must use a horizontal rail');
assert.match(cinemaStyles, /\.dzc-page \.dzc-doc-source-grid\s*\{[^}]*overflow-x:auto/s, 'documentary publisher rail must scroll horizontally');
assert.match(cinemaStyles, /\.dzc-page \.dzc-doc-channel-logo\s*\{[^}]*width:54px/s, 'documentary publisher logos must be smaller and compact');
assert.match(cinemaStyles, /touch-action:pan-x/, 'documentary publisher rail must support horizontal touch gestures');
console.log('DZ CINÉMA documentary publisher rail tests passed');

console.log('DZ CINÉMA internal player tests passed');

const cinemaPage = readFileSync(new URL('../src/pages/DZCinema.tsx', import.meta.url), 'utf8');
assert.doesNotMatch(cinemaPage, /className="dzc-back"[\s\S]{0,180}navigate\(-1\)/, 'the redundant back button beside the DZ VISION search bar must stay removed');
assert.match(cinemaPage, /const hasInternalPlayback = Boolean\(autoPlay && item\?\.playbackUrl && item\?\.playbackType\)/, 'selecting an internal episode must open its player immediately');
assert.match(cinemaPage, /const hasPublisherPlayback = Boolean\(autoPlay && !hasInternalPlayback && !hasTrailerPlayback && \(item\?\.videoId \|\| item\?\.playlistId\) && \(item\?\.section !== 'trailers' \|\| item\?\.discoverySource === 'youtube-search'\)\)/, 'publisher playback must support catalogue and discovered trailer results');
assert.match(cinemaPage, /detailsScrollRef\.current\?\.scrollTo\(\{ top: 0, behavior: 'smooth' \}\)/, 'selecting an episode must return the detail scroller to the docked player');
assert.match(cinemaPage, /autoPlay=\{autoPlayItemId === selectedItem\.id\}/, 'episode selection must explicitly request immediate playback');
assert.match(cinemaPage, /dzc-series-episode-thumb/, 'episode rows must show thumbnail previews');
assert.match(cinemaPage, /selectRelatedItem = \(item: CinemaItem\) =>/, 'episode selection must use the dedicated playback handler');

const youtubePlayer = readFileSync(new URL('../src/components/DZYouTubePlayer.tsx', import.meta.url), 'utf8');
assert.match(youtubePlayer, /youtube-nocookie\.com\/embed/);
assert.match(youtubePlayer, /autoplay \? '&autoplay=1' : ''/, 'selected YouTube episodes must request autoplay on load');
assert.match(youtubePlayer, /loading=\{autoplay \? 'eager' : 'lazy'\}/, 'autoplay selection must not be delayed by lazy iframe loading');
assert.doesNotMatch(youtubePlayer, /dzv-watermark|dzv-player-brandbar|dzv-youtube-attribution/, 'YouTube playback must stay free of text overlays and extra labels');
assert.match(youtubePlayer, /VIDEO_ID_PATTERN/);
assert.match(cinemaPage, /DZYouTubePlayer/);
assert.match(cinemaPage, /'تشغيل'/);
assert.doesNotMatch(cinemaPage, /المشاهدة داخل DZ VISION فقط|تشغيل داخل DZ VISION/);
assert.match(cinemaPage, /fallbackApplied/);

const cinemaCss = readFileSync(new URL('../src/styles/dz-cinema.css', import.meta.url), 'utf8');
assert.match(cinemaCss, /overflow-y:visible/);
assert.match(cinemaCss, /#e50914/);
assert.match(cinemaCss, /dzc-play-button/);
assert.match(cinemaPage, /تصفح المكتبة/, 'browse library control must retain its visible Arabic label');
assert.match(cinemaPage, /onClick=\{\(\) => document\.getElementById\('dzc-library-categories'\)\?\.scrollIntoView\(\{ behavior: 'smooth', block: 'start' \}\)\}[^>]*>\s*<Film size=\{18\} \/> تصفح المكتبة/, 'browse library must scroll to the visual library categories instead of opening the empty movies filter');
assert.match(cinemaPage, /id="dzc-library-categories"/, 'the visual category gateway must expose a stable scroll target');
assert.match(cinemaPage, /dzc-library-categories/, 'library landing page must show visual category cards');
assert.match(cinemaPage, /title: 'الوثائقيات'/);
assert.match(cinemaPage, /title: 'الكرتون'/);
assert.match(cinemaPage, /title: 'CINÉMA TRAILERS'/);
assert.match(cinemaPage, /onClick=\{\(\) => setActiveSection\(category\.id\)\}/, 'category cards must open their matching library section');

assert.ok(cinemaPage.includes("const browseShelves = activeSection === 'creators-ar'") && cinemaPage.includes(": activeSection === 'documentary'"), 'creator and documentary sections must render curated horizontal category shelves');
assert.match(cinemaPage, /Array\.from\(new Set\(sectionItems\.map\(\(item\) => item\.sourceId\)/, 'animation sections must group horizontal shelves by source');
assert.match(cinemaPage, /browseShelves\.map\(\(shelf\) =>/, 'section pages must render horizontal shelves when category groups exist');
assert.match(cinemaPage, /thumbnailFallbackApplied/, 'category artwork must retry a smaller matching publisher thumbnail when the primary image fails');
assert.match(cinemaPage, /dzc-details-player/, 'detail pages must place the player in a dedicated top section');
assert.ok(cinemaPage.indexOf('dzc-details-player') < cinemaPage.indexOf('dzc-details-heading'), 'player must render before the compact title header');
assert.ok(cinemaPage.indexOf('dzc-details-heading') < cinemaPage.indexOf('dzc-details-body'), 'title and optional portrait must appear above the description body');
assert.match(cinemaPage, /maxresdefault\.jpg/, 'YouTube cards must prefer the original high-resolution thumbnail');
assert.match(cinemaPage, /hqFallbackApplied/, 'high-resolution YouTube thumbnails must fall back to the publisher thumbnail');
assert.match(cinemaPage, /className="dzc-details-heading dzc-player-title"/, 'the only text immediately below the video must be its compact title');
assert.doesNotMatch(cinemaPage, /dzc-details-portrait|dzc-details-kicker/, 'the player header must not add portraits, badges, or extra copy');
assert.doesNotMatch(cinemaPage, /dzc-details-art|dzc-details-image/, 'large poster artwork must not render in the detail view');
assert.ok(cinemaPage.indexOf('<p>{item.description}</p>') < cinemaPage.indexOf('dzc-season-library'), 'the season and episode guide must follow the title description');
assert.match(cinemaPage, /const seasonGroups = item\.seriesId \? Array\.from/, 'series and animation details must group catalogue entries by season');
assert.match(cinemaPage, /new Map<number, CinemaItem\[\]>\(\)/, 'season grouping must preserve typed catalogue entries');
assert.match(cinemaPage, /const episodeCandidates = entries\s*\.filter\(\(entry\) => Boolean\(entry\.videoId\) && Number\.isInteger\(entry\.episodeNumber\)\)/, 'each season must consider only individually indexed playable episodes');
assert.match(cinemaPage, /const episodesByNumber = new Map<number, CinemaItem>\(\)/, 'each season must collapse duplicate uploads to one row per episode number');
assert.match(cinemaPage, /if \(!current \|\| \(isIndexedPlaylistEntry && !currentIsIndexedPlaylistEntry\)\)/, 'playlist-indexed sources must be preferred over duplicate manually curated uploads');
assert.match(cinemaPage, /Array\.from\(episodesByNumber\.values\(\)\)\s*\.sort/, 'deduplicated episodes must remain numerically sorted');
assert.match(cinemaPage, /\.sort\(\(a, b\) => \(a\.episodeNumber \|\| 0\) - \(b\.episodeNumber \|\| 0\)/, 'episodes must be sorted numerically within each season');
assert.match(cinemaPage, /setExpandedSeasonNumber\(isExpanded \? null : season\.seasonNumber\)/, 'each season must expand and collapse independently');
assert.match(cinemaPage, /season\.episodes\.length > 0 \? `\$\{season\.episodes\.some\(\(episode\) => episode\.playlistCountComplete === false\) \? 'على الأقل ' : ''\}\$\{season\.episodes\.length\} فيديو مفهرس`/, 'season headers must show the count of indexed public playlist videos without claiming every item is a canonical episode');
assert.match(cinemaPage, /className="dzc-season-index-note"/, 'episode guide must explain explicit title numbering versus playlist-order numbering');
assert.match(cinemaPage, /className="dzc-season-group-content"/, 'episodes must render inside their own season group');
assert.match(cinemaPage, /className="dzc-series-playlist-fallback"/, 'playlist-only seasons must offer their playlist without inventing an episode count');
assert.match(cinemaPage, /season\.groupLabel/, 'content may label a grouped run as a season or a part');
assert.match(cinemaPage, /aria-expanded=\{isExpanded\}/, 'season accordion must expose its expanded state accessibly');
assert.match(cinemaPage, /dzc-season-library/, 'the same season guide must apply to series and animation');
assert.match(cinemaCss, /\.dzc-season-groups\{display:flex;flex-direction:column/, 'season cards must stack vertically');
assert.match(cinemaCss, /\.dzc-season-group-content \.dzc-series-episodes\{display:flex;flex-direction:column/, 'episodes must stack vertically from top to bottom');
assert.match(cinemaCss, /\.dzc-season-group-content \.dzc-series-episode\{width:100%;min-height:62px;display:flex/, 'each episode must have a full-width row');
assert.match(cinemaCss, /\.dzc-season-group\.expanded\{border-color:rgba\(229,9,20/, 'the open season must be visually highlighted');

assert.match(cinemaCss, /\.dzc-details-portrait[^}]*border-radius:50%/, 'optional character artwork must be displayed as a circular portrait');
assert.match(cinemaCss, /\.dzc-details-heading h2/, 'detail title must use the compact heading below the player');
assert.match(cinemaPage, /<div className="dzc-source-note"><strong>/, 'source attribution must be reduced to the source name only');
assert.doesNotMatch(cinemaPage, /هذا العنوان في الكتالوج\. قد يختلف تشغيل الناشر/, 'detail page must avoid lengthy source availability copy');
assert.match(cinemaCss, /background:#050505/);
assert.match(cinemaCss, /scroll-snap-type:x proximity/);
assert.match(cinemaCss, /\.dzc-page\{[\s\S]*?touch-action:auto/, 'the page root must not restrict Android touch gestures to one axis');
assert.match(cinemaCss, /\.dzc-page \.dzc-card-row,[\s\S]*?touch-action:pan-x pan-y/, 'horizontal shelves must allow both horizontal shelf swipes and vertical page gestures');
assert.match(cinemaCss, /overscroll-behavior-y:auto/, 'vertical gestures must be allowed to chain from shelves to the page');
assert.match(cinemaCss, /-webkit-overflow-scrolling:touch/, 'mobile scroll containers must use native momentum scrolling');
const cinemaCatalog = readFileSync(new URL('../src/lib/dz-cinema-catalog.js', import.meta.url), 'utf8');
const aylaEntry = cinemaCatalog.split('\n').find((line) => line.includes("id: 'dz-film-ayla-ki-nas'"));
const imraatanEntry = cinemaCatalog.split('\n').find((line) => line.includes("id: 'dz-film-imraatan'"));
assert.ok(aylaEntry?.includes("videoId: 'SwJMuB6B6Gc'"), 'Ayla Ki Nass must use the researched replacement full-film source');
assert.ok(imraatanEntry?.includes("videoId: 'clcB77UeXPY'"), 'Deux Femmes must use the researched replacement full-film source');
assert.ok(!aylaEntry.includes('xkyrz4c6Es8') && !imraatanEntry.includes('m4wYoifOL60'), 'broken film video IDs must not remain on the two catalogue entries');
const publisherDirectory = cinemaCatalog.slice(cinemaCatalog.indexOf('export const CINEMA_TRAILER_PUBLISHERS'), cinemaCatalog.indexOf('export const CINEMA_ITEMS'));
const publisherEntries = publisherDirectory.split('\n  { id:');
for (const publisherId of ['warner', 'universal', 'sony', 'paramount', 'disney', 'lionsgate', 'a24', 'netflix', 'prime-video', 'apple-tv', 'studiocanal']) {
  const publisherEntry = publisherEntries.find((entry) => entry.includes(`'${publisherId}'`));
  assert.ok(publisherEntry, `official trailer publisher ${publisherId} must remain in the directory`);
  assert.ok(publisherEntry.includes("logoUrl: 'https://"), `publisher ${publisherId} must have researched image artwork`);
  assert.ok(publisherEntry.includes('shortName:'), `publisher ${publisherId} must have an accessible visual fallback`);
}
assert.ok(cinemaPage.includes('dzc-publisher-art'), 'official trailer publishers must render a dedicated artwork area');
assert.ok(cinemaPage.includes('src={publisher.logoUrl}'), 'publisher artwork must use the curated image URL');
assert.ok(cinemaPage.includes('alt={`شعار ${publisher.name}`}'), 'publisher artwork must have a company-specific accessible alt label');
assert.ok(cinemaPage.includes('publisher.shortName'), 'publisher artwork must retain a readable fallback when an image fails');
assert.match(cinemaCss, /\.dzc-publisher-art img\{[\s\S]*?object-fit:contain/, 'company logos must fit without cropping');
assert.match(cinemaCss, /\.dzc-publisher-netflix\{--dzc-publisher-glow:rgba\(229,9,20/, 'publisher tiles must carry brand-matched cinematic accent lighting');
assert.match(cinemaCss, /\.dzc-publisher-art\{[\s\S]*?border-radius:50%/, 'publisher artwork must render as circular company buttons');
assert.match(cinemaCss, /@media\(max-width:600px\)[\s\S]*?\.dzc-publisher-art\{flex-basis:94px;width:94px;height:94px;min-height:94px\}/, 'circular publisher buttons must remain compact on mobile');
const sectionArtworkIds = ['documentary', 'animation', 'trailers', 'kids', 'creators-ar'];
for (const sectionId of sectionArtworkIds) {
  assert.ok(cinemaPage.includes(`${sectionId}: { imageUrl:`) || cinemaPage.includes(`'${sectionId}': { imageUrl:`), `section ${sectionId} must have a curated hero image fallback`);
  assert.ok(cinemaPage.includes(`id: '${sectionId}'`), `home library must expose the ${sectionId} visual category`);
}
assert.match(cinemaPage, /dzc-section-hero dzc-section-hero-\$\{activeSection\}/, 'every section page must render its own image-led hero');
assert.match(cinemaPage, /const featuredDocumentaries = \[/, 'the home hero must use a curated documentary feature list');
for (const featuredId of ['natgeo-mediterranean-lost-worlds', 'aljazeera-tikal-lost-cities', 'aljazeera-animal-navigation', 'dw-space-power', 'aljazeera-al-jazari-candle-clock', 'dw-arabic-journalism-intelligence']) {
  assert.ok(cinemaPage.includes(`'${featuredId}'`), `the six-title home documentary slideshow must include ${featuredId}`);
}
assert.match(cinemaPage, /setActiveFeaturedDocumentaryIndex\(\(current\) => \(current \+ 1\) % featuredDocumentaries\.length\)/, 'the documentary slideshow must rotate automatically');
assert.match(cinemaPage, /onClick=\{\(\) => selectRelatedItem\(heroItem\)\}/, 'the Netflix-style watch button must open and autoplay the selected documentary in DZ VISION');
assert.match(cinemaPage, /maxresdefault\.jpg/, 'featured documentaries must request high-resolution video artwork first');
assert.match(cinemaPage, /thumbnailFallbackApplied/, 'featured documentary artwork must fall back to the catalogue thumbnail when editorial artwork is unavailable');
assert.match(cinemaPage, /dzc-featured-dots/, 'the slideshow must expose manual slide selectors');
assert.match(cinemaPage, /onTouchStart=\{\(event\) => \{ featuredTouchStartX\.current/, 'documentary hero images must support touch swipes');
assert.match(cinemaCss, /\.dzc-hero-documentary \.dzc-hero-feature\{[\s\S]*?aspect-ratio:2\/3/, 'all documentary hero covers must use the same vertical 2:3 ratio');
assert.match(cinemaCss, /\.dzc-hero-documentary \.dzc-hero-feature\{[\s\S]*?touch-action:pan-y/, 'hero touch gestures must preserve vertical page scrolling while accepting horizontal swipes');
assert.match(cinemaCss, /\.dzc-featured-dots button\.active\{width:42px;background:#e50914\}/, 'active slideshow selector must use the DZ VISION red Netflix-style treatment');
assert.match(cinemaPage, /sectionHeroItem\s*\? sectionHeroItem\.thumbnailUrl/, 'section heroes must prefer artwork from the actual catalogue item');
assert.match(cinemaPage, /SECTION_ARTWORK\[activeSection\]\?\.imageUrl/, 'empty sections must use a matching curated visual fallback');
assert.match(cinemaPage, /className="dzc-section-hero-image" src=\{sectionHeroImage\}/, 'section hero artwork must render as an image');
assert.match(cinemaCss, /\.dzc-section-hero-image\{[\s\S]*?object-fit:cover/, 'section hero artwork must fill the cinematic banner');
assert.match(cinemaCss, /\.dzc-section-hero-shade\{[\s\S]*?linear-gradient/, 'hero artwork must have dark readability overlays');
assert.match(cinemaCss, /grid-template-columns:repeat\(4,minmax\(0,1fr\)\)/, 'home library categories must be image-led desktop cards');
assert.match(cinemaCss, /\.dzc-library-categories\{[\s\S]*?overflow-x:auto/, 'mobile category cards must scroll horizontally like streaming shelves');
assert.match(cinemaCss, /background:linear-gradient\(180deg,rgba\(18,18,18/, 'supporting section surfaces must stay within the black cinematic theme');
assert.match(cinemaPage, /type CinemaTrailerPublisherArtwork = \{ id: string; name: string; url: string; shortName: string; logoUrl: string \}/, 'trailer publisher artwork fields must have an explicit TypeScript shape');
assert.match(cinemaPage, /CINEMA_TRAILER_PUBLISHERS_WITH_ARTWORK\.map/, 'publisher cards must render through the typed artwork collection');
assert.match(cinemaPage, /dzc-doc-category-card/, 'documentary subcategories must use image-led category cards');
assert.match(cinemaPage, /categoryItem\?\.thumbnailUrl/, 'documentary category cards must prefer matching programme thumbnails');
assert.match(cinemaPage, /alt=\{`صورة \$\{category\.label\}`\}/, 'documentary category artwork must have descriptive alt text');
assert.match(cinemaCss, /\.dzc-doc-category-card\{[\s\S]*?border-radius:50%/, 'documentary category shortcuts must use circular image buttons');
assert.match(cinemaCss, /\.dzc-doc-category-card img\{[\s\S]*?object-fit:cover/, 'documentary category images must fill their circular buttons');
assert.match(cinemaCss, /\.dzc-doc-category-card\.active\{[\s\S]*?e50914/, 'selected documentary category must retain the red active state');
assert.match(cinemaCss, /\.dzc-page\{--dzc-bg:#000;[\s\S]*?background:#000;/, 'the main DZ VISION canvas must remain pure black');

assert.match(cinemaCss, /overflow-x:clip;\s*overflow-y:visible;\s*touch-action:auto;/, 'the page must keep native vertical scrolling while allowing horizontal shelf gestures');
assert.match(cinemaCss, /\.dzc-page \.dzc-card-row,[\s\S]*?touch-action:pan-x pan-y;[\s\S]*?overflow-y:hidden;[\s\S]*?overscroll-behavior-x:auto;/, 'horizontal shelves must respond to sideways swipes and yield vertical gestures');
assert.match(cinemaCss, /\.dzc-page \.dzc-mobile-tabs,[\s\S]*?touch-action:pan-x pan-y/, 'mobile navigation tabs must remain swipeable');
assert.match(cinemaCss, /\.dzc-page\{[\s\S]*?background:#000 !important;[\s\S]*?background-image:none !important;/, 'all DZ VISION screens must use a pure black page canvas');
assert.match(cinemaCss, /\.dzc-page \.dzc-header,[\s\S]*?background:#000 !important/, 'header and structural page surfaces must stay pure black');
assert.match(cinemaCss, /\.dzc-page \.dzc-details,[\s\S]*?background:#000 !important/, 'detail and modal surfaces must stay pure black');

assert.doesNotMatch(cinemaPage, /id: 'movies'|SECTION_ARTWORK\.movies|section === 'movies'\)\s*\}\s*,?\s*\{ id: 'movies'/, 'the standalone movies and series corner must be removed from DZ VISION navigation and shelves');
assert.match(cinemaPage, /CINEMA_ITEMS\.filter\(\(item\) => item\.section !== 'movies'\)/, 'movie-corner entries must not leak into search or the main catalogue');
assert.match(cinemaCss, /height:100dvh;[\s\S]*?overflow-y:auto !important;[\s\S]*?overflow-x:hidden !important/, 'DZ VISION must own a vertically scrollable viewport on mobile');
assert.match(cinemaCss, /\.dzc-page \.dzc-card-row,[\s\S]*?touch-action:pan-x pan-y/, 'horizontal shelves must keep native touch gestures without blocking page scrolling');

assert.match(cinemaPage, /className="dzc-details-toolbar"/, 'player navigation must live in a dedicated sticky toolbar');
assert.match(cinemaPage, /aria-label="رجوع إلى المكتبة"/, 'the player must expose a persistent back control');
assert.match(cinemaPage, /aria-label="إغلاق المشغل"/, 'the player must expose a persistent close control');
assert.match(cinemaCss, /\.dzc-page \.dzc-details-toolbar\{position:sticky;top:0;z-index:20/, 'player navigation must remain pinned while the detail scroller moves');
assert.match(cinemaPage, /season\.playlistItem\?\.episodeCount/, 'verified episode totals must be shown even before individual playlist videos are indexed');
const catalogue = readFileSync(new URL('../src/lib/dz-cinema-catalog.js', import.meta.url), 'utf8');
assert.match(catalogue, /id: 'dz-series-awlad-el-halal'[\s\S]*?seriesId: 'dz-series-awlad-el-halal'[\s\S]*?seasonNumber: 1[\s\S]*?episodeCount: 28/, 'Awlad El Halal must be grouped as a 28-episode first season');

assert.match(cinemaPage, /const pendingReview = item\.reviewStatus === 'pending' && item\.section !== 'trailers'/, 'discovered trailer uploads must remain playable through the embedded YouTube publisher player while other unreviewed items stay gated');
assert.match(cinemaPage, /const initialShelfCount = 40/, 'large catalogue shelves must render in manageable batches');
assert.match(cinemaPage, /shelf\.items\.slice\(0, visibleCountByShelf\[shelf\.id\] \|\| initialShelfCount\)/, 'category shelves must progressively render playlist videos');
assert.match(cinemaPage, /تحميل المزيد/, 'large categories must provide a load-more control');
assert.match(cinemaPage, /className="dzc-trailer-publisher-strip"/, 'CINEMA publisher logos must use a dedicated horizontal rail');
assert.match(cinemaPage, /أحدث الإعلانات والمقاطع السينمائية/, 'trailer publisher rail must be followed by an organized content section');
assert.match(cinemaPage, /\['animation-ar', 'animation', 'trailers'\]\.includes\(activeSection\)/, 'CINEMA trailers must use the same source-grouped shelf layout as Cartoon');
assert.match(cinemaPage, /CINEMA_TRAILER_PUBLISHERS\.find\(\(publisher\) => publisher\.id === sourceId\)\?\.name/, 'CINEMA shelves must be titled with the matching studio or publisher');
assert.match(cinemaPage, /items: sortCatalogueItems\(sectionItems\.filter\(\(item\) => item\.sourceId === sourceId\)\)/, 'CINEMA content must be sorted and grouped into horizontal publisher shelves');
assert.doesNotMatch(cinemaPage, /<a className=\{[^\n]*dzc-trailer-publisher/, 'publisher logos must not navigate users out of DZ VISION');
assert.match(cinemaCss, /\.dzc-trailer-publisher-strip\{display:flex[\s\S]*?overflow-x:auto/, 'publisher logos must scroll horizontally');
assert.match(cinemaCss, /\.dzc-trailer-publisher-icon\{[\s\S]*?width:48px;height:48px/, 'publisher logos must be compact');

assert.match(cinemaPage, /setPlaylistSummaryById/, 'the public playlist index summary must be loaded for each series season');
assert.match(cinemaPage, /playlistIndexedCount: summary\.totalVideos/, 'catalogue seasons must inherit their public playlist video totals');
assert.match(cinemaPage, /فيديو في القائمة · \$\{season\.episodes\.length\} حلقة مفهرسة/, 'the season guide must distinguish playlist video totals from extracted episode entries');

assert.match(cinemaPage, /showPublisherPlayer && \(item\.videoId \|\| item\.playlistId\) && <DZYouTubePlayer/, 'trailer RSS entries without a curated trailerVideoId must still play inside the embedded publisher player');

assert.match(cinemaPage, /src=\{item\.posterUrl \|\| \(item\.videoId \? `https:\/\/i\.ytimg\.com\/vi\/\$\{item\.videoId\}\/maxresdefault\.jpg` : item\.thumbnailUrl \|\| '\/dz-vision-covers\/default-poster\.svg'\)\}/, 'every catalogue card must prioritize curated poster artwork and retain a default thumbnail fallback');
assert.match(cinemaPage, /posterFallbackApplied/, 'failed curated posters must fall back to the matching YouTube artwork before the generic default');
assert.ok(cinemaPage.includes("image.src = '/dz-vision-covers/default-poster.svg'"), 'failed thumbnail requests must fall back to a visible default poster');
assert.ok(cinemaPage.includes("item.id !== 'tom-and-jerry-unified-playlist'"), 'Tom & Jerry entries must be represented by one unified playlist card');
assert.ok(cinemaPage.includes("item.seriesId === 'tom-and-jerry-classic'"), 'Tom & Jerry entries must be grouped as one series');

assert.match(cinemaPage, /FEATURED_DOCUMENTARY_ARTWORK: Record<string, string>/, 'the six documentary hero titles must use curated editorial artwork independent from official video thumbnails');
assert.match(cinemaPage, /'aljazeera-animal-navigation': 'https:\/\/i\.assetzen\.net\//, 'حيوانات ترى المستقبل must have a dedicated wildlife cover instead of relying on a broken YouTube thumbnail');
assert.match(cinemaPage, /FEATURED_DOCUMENTARY_ARTWORK\[heroItem\.id\]/, 'hero artwork must be selected by documentary title');
assert.match(cinemaPage, /defaultPosterApplied/, 'hero artwork must retain a visible fallback when remote editorial and publisher images fail');
assert.match(cinemaPage, /\}, 10000\)/, 'the documentary hero must rotate less frequently to reduce motion fatigue');
assert.match(cinemaCss, /\.dzc-hero-feature>img\{[^}]*transition:opacity \.18s ease/, 'the documentary hero must use a subtle opacity transition instead of zoom motion');

const creatorDirectory = readFileSync(new URL('../src/lib/dz-cinema-documentary.js', import.meta.url), 'utf8');
const creatorCatalog = readFileSync(new URL('../src/lib/dz-cinema-catalog.js', import.meta.url), 'utf8');
assert.match(cinemaPage, /dzc-creator-rail/, 'Arab creators must render as a dedicated horizontal channel rail');
assert.match(cinemaPage, /dzc-creator-avatar/, 'Arab creator channel icons must be circular avatars');
assert.ok(cinemaPage.includes("activeSection === 'creators-ar'") && cinemaPage.includes('const browseShelves'), 'Arab creators must use the section shelf renderer');
assert.ok(cinemaCss.includes('.dzc-creator-avatar{') && cinemaCss.includes('border-radius:50%'), 'creator channel artwork must be circular');
assert.ok(cinemaCss.includes('.dzc-creator-rail{') && cinemaCss.includes('overflow-x:auto'), 'creator channel rail must support horizontal touch scrolling');
for (const creatorId of ['ibn-hattuta', 'omar-farooq', 'rahalista', 'ibra-traveler', 'lgawri']) {
  assert.ok(creatorDirectory.includes(`id: '${creatorId}'`), `creator directory must include ${creatorId}`);
}
for (const videoId of ['RWV8gR1OGNQ', 'EhlEOxN9MjY']) {
  assert.ok(creatorCatalog.includes(`videoId: '${videoId}'`), `verified Ibn Hattuta video ${videoId} must appear as a playable catalogue card`);
}
