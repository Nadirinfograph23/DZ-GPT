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
assert.match(cinemaPage, /Array\.from\(new Set\(sectionItems\.map\(\(item\) => item\.sourceId\)/, 'animation and anime sections must group horizontal shelves by source');
assert.match(cinemaPage, /browseShelves\.map\(\(shelf\) =>/, 'section pages must render horizontal shelves when category groups exist');
assert.match(cinemaPage, /thumbnailFallbackApplied/, 'category artwork must retry a smaller matching publisher thumbnail when the primary image fails');
assert.match(cinemaPage, /dzc-details-player/, 'detail pages must place the player in a dedicated top section');
assert.ok(cinemaPage.indexOf('dzc-details-player') < cinemaPage.indexOf('dzc-details-art'), 'player must render above the title artwork and details');
assert.match(cinemaPage, /maxresdefault\.jpg/, 'YouTube cards must prefer the original high-resolution thumbnail');
assert.match(cinemaPage, /hqFallbackApplied/, 'high-resolution YouTube thumbnails must fall back to the publisher thumbnail');
assert.match(cinemaPage, /dzc-details-image/, 'detail hero must use a real image element for resilient image fallback');
assert.match(cinemaPage, /ملصق \$\{item\.title\}/, 'detail artwork must retain title-specific accessible alt text');
assert.match(cinemaPage, /<div className="dzc-source-note"><strong>/, 'source attribution must be reduced to the source name only');
assert.doesNotMatch(cinemaPage, /هذا العنوان في الكتالوج\. قد يختلف تشغيل الناشر/, 'detail page must avoid lengthy source availability copy');
assert.match(cinemaCss, /background:#050505/);
assert.match(cinemaCss, /scroll-snap-type:x proximity/);
