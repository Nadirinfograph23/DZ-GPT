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
assert.match(player, /تفاصيل الرخصة/, 'license attribution must remain visible');
assert.match(player, /onPublisherFallback/, 'failed internal playback must offer the embedded publisher player when available');
assert.match(player, /جرّب مشغّل الناشر داخل DZ VISION/, 'publisher fallback must stay inside the cinema experience');
assert.doesNotMatch(player, /autoplay/, 'playback must remain user-initiated');
assert.doesNotMatch(player, /fetch\s*\(/, 'video must not be proxied through the application worker');
console.log('DZ CINÉMA internal player tests passed');

const cinemaPage = readFileSync(new URL('../src/pages/DZCinema.tsx', import.meta.url), 'utf8');
assert.match(cinemaPage, /setShowInternalPlayer\(false\);\s*setShowPublisherPlayer\(false\);\s*setShowTrailerPlayer\(false\);\s*\}, \[item\?\.id\]\)/, 'changing selected title must reset internal, publisher and trailer player states');

const youtubePlayer = readFileSync(new URL('../src/components/DZYouTubePlayer.tsx', import.meta.url), 'utf8');
assert.match(youtubePlayer, /youtube-nocookie\.com\/embed/);
assert.match(youtubePlayer, /dzv-watermark/);
assert.match(youtubePlayer, /dzv-player-brandbar/);
assert.match(youtubePlayer, /VIDEO_ID_PATTERN/);
assert.match(cinemaPage, /DZYouTubePlayer/);
assert.match(cinemaPage, /'تشغيل'/);
assert.doesNotMatch(cinemaPage, /المشاهدة داخل DZ VISION فقط|تشغيل داخل DZ VISION/);
assert.match(cinemaPage, /fallbackApplied/);

const cinemaCss = readFileSync(new URL('../src/styles/dz-cinema.css', import.meta.url), 'utf8');
assert.match(cinemaCss, /overflow-y:visible/);
assert.match(cinemaCss, /#e50914/);
assert.match(cinemaCss, /dzc-play-button/);
assert.match(cinemaPage, /تصفح المكتبة<\/button>/);
assert.match(cinemaPage, /onClick=\{\(\) => document\.getElementById\('dzc-library-categories'\)\?\.scrollIntoView\(\{ behavior: 'smooth', block: 'start' \}\)\}[^>]*>\s*<Film size=\{18\} \/> تصفح المكتبة/, 'browse library must scroll to the visual library categories instead of opening the empty movies filter');
assert.match(cinemaPage, /id="dzc-library-categories"/, 'the visual category gateway must expose a stable scroll target');
assert.match(cinemaPage, /dzc-library-categories/, 'library landing page must show visual category cards');
assert.match(cinemaPage, /title: 'الوثائقيات'/);
assert.match(cinemaPage, /title: 'الكرتون'/);
assert.match(cinemaPage, /title: 'CINÉMA TRAILERS'/);
assert.match(cinemaPage, /onClick=\{\(\) => setActiveSection\(category\.id\)\}/, 'category cards must open their matching library section');

assert.match(cinemaPage, /const browseShelves = activeSection === 'documentary'/, 'documentary sections must render curated horizontal category shelves');
assert.match(cinemaPage, /Array\.from\(new Set\(sectionItems\.map\(\(item\) => item\.sourceId\)/, 'animation sections must group horizontal shelves by source');
assert.match(cinemaPage, /browseShelves\.map\(\(shelf\) =>/, 'section pages must render horizontal shelves when category groups exist');
assert.match(cinemaPage, /thumbnailFallbackApplied/, 'category artwork must retry a smaller matching publisher thumbnail when the primary image fails');
assert.match(cinemaPage, /dzc-details-player/, 'detail pages must place the player in a dedicated top section');
assert.ok(cinemaPage.indexOf('dzc-details-player') < cinemaPage.indexOf('dzc-details-heading'), 'player must render before the compact title header');
assert.ok(cinemaPage.indexOf('dzc-details-heading') < cinemaPage.indexOf('dzc-details-body'), 'title and optional portrait must appear above the description body');
assert.match(cinemaPage, /maxresdefault\.jpg/, 'YouTube cards must prefer the original high-resolution thumbnail');
assert.match(cinemaPage, /hqFallbackApplied/, 'high-resolution YouTube thumbnails must fall back to the publisher thumbnail');
assert.match(cinemaPage, /dzc-details-portrait/, 'detail view may show a small circular title-matched portrait');
assert.match(cinemaPage, /getCinemaDetailPortrait/, 'detail portrait must use only a title-specific artwork candidate');
assert.doesNotMatch(cinemaPage, /dzc-details-art|dzc-details-image/, 'large poster artwork must not render in the detail view');
assert.match(cinemaPage, /ملصق \$\{item\.title\}/, 'detail artwork must retain title-specific accessible alt text');
assert.match(cinemaPage, /<div className="dzc-source-note"><strong>/, 'source attribution must be reduced to the source name only');
assert.doesNotMatch(cinemaPage, /هذا العنوان في الكتالوج\. قد يختلف تشغيل الناشر/, 'detail page must avoid lengthy source availability copy');
assert.match(cinemaCss, /background:#050505/);
assert.match(cinemaCss, /scroll-snap-type:x proximity/);
assert.match(cinemaCss, /\.dzc-page\{[\s\S]*?touch-action:auto/, 'the page root must not restrict Android touch gestures to one axis');
assert.match(cinemaCss, /\.dzc-page \.dzc-card-row,[\s\S]*?touch-action:pan-x pan-y/, 'horizontal shelves must allow both horizontal shelf swipes and vertical page gestures');
assert.match(cinemaCss, /overscroll-behavior-y:auto/, 'vertical gestures must be allowed to chain from shelves to the page');
assert.match(cinemaCss, /-webkit-overflow-scrolling:touch/, 'mobile scroll containers must use native momentum scrolling');
const cinemaCatalog = readFileSync(new URL('../src/lib/dz-cinema-catalog.js', import.meta.url), 'utf8');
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
const sectionArtworkIds = ['documentary', 'animation-ar', 'animation', 'trailers', 'kids', 'creators-ar'];
for (const sectionId of sectionArtworkIds) {
  assert.ok(cinemaPage.includes(`${sectionId}: { imageUrl:`) || cinemaPage.includes(`'${sectionId}': { imageUrl:`), `section ${sectionId} must have a curated hero image fallback`);
  assert.ok(cinemaPage.includes(`id: '${sectionId}'`), `home library must expose the ${sectionId} visual category`);
}
assert.match(cinemaPage, /dzc-section-hero dzc-section-hero-\$\{activeSection\}/, 'every section page must render its own image-led hero');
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
