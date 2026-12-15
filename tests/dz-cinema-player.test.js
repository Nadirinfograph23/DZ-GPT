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
assert.match(cinemaPage, /'تشغيل'/);\nassert.doesNotMatch(cinemaPage, /المشاهدة داخل DZ VISION فقط|تشغيل داخل DZ VISION/);\nassert.match(cinemaPage, /fallbackApplied/);\n\nconst cinemaCss = readFileSync(new URL('../src/styles/dz-cinema.css', import.meta.url), 'utf8');\nassert.match(cinemaCss, /overflow-y:visible/);\nassert.match(cinemaCss, /#e50914/);\nassert.match(cinemaCss, /dzc-play-button/);