import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const page = readFileSync(new URL('../src/pages/DZCinema.tsx', import.meta.url), 'utf8');
const catalogue = readFileSync(new URL('../src/lib/dz-cinema-podcasts.ts', import.meta.url), 'utf8');
const player = readFileSync(new URL('../src/components/DZYouTubePlayer.tsx', import.meta.url), 'utf8');
const css = readFileSync(new URL('../src/styles/dz-cinema.css', import.meta.url), 'utf8');

assert.match(page, /openPodcastProgram = async \(program: PodcastProgram\)/);
assert.match(page, /\/api\/dz-vision\/search\?q=\$\{encodeURIComponent\(searchTerm\)\}&category=all&limit=12/);
assert.ok(page.includes("const searchTerm = `${program.title} ${program.publisher} بودكاست`;"));
assert.match(page, /officialUrl === `https:\/\/www\.youtube\.com\/watch\?v=\$\{entry\.videoId\}`/);
assert.match(page, /setPodcastEpisodes\(episodes\)/);
assert.match(page, /playingPodcastEpisode\?\.videoId && <div className="dzc-podcast-internal-player"><DZYouTubePlayer/);
assert.match(page, /onClick=\{\(\) => setPlayingPodcastEpisode\(episode\)\}/);
assert.match(page, /عرض الحلقات وتشغيلها/);
assert.match(page, /عرض حلقات \$\{program\.title\} داخل DZ VISION/);
assert.match(page, /podcastLoading/);
assert.match(page, /podcastError/);
assert.match(page, /embedStatus === 'verified'/);
assert.match(player, /youtube-nocookie\.com\/embed/);
assert.match(player, /autoplay \? '&autoplay=1' : ''/);
assert.match(css, /\.dzc-podcast-internal-player/);
assert.match(css, /\.dzc-podcast-episode-list/);
assert.match(css, /\.dzc-podcast-episode\.active/);
assert.doesNotMatch(page, /<a className="dzc-podcast-card"/);
assert.doesNotMatch(page, /<a className="dzc-podcast-cover"/);

for (const id of ['atheer', 'magharib', 'african-tales', 'daif-shuaib', 'fenjan', 'da7ee7', 'gusra']) {
  assert.ok(catalogue.includes(`id: '${id}'`), `existing podcast programme ${id} must remain`);
}

assert.match(page, /<nav className="dzc-bottom-nav" aria-label="التنقل السفلي" tabIndex=\{0\}>/);
assert.doesNotMatch(page, /section\.id === 'podcast' \? <Mic2 size=\{18\}/, 'podcast microphone must not appear in bottom navigation');
assert.match(css, /\.dzc-page \.dzc-bottom-nav\{[\s\S]*?overflow-x:auto !important/);
assert.match(css, /\.dzc-page \.dzc-bottom-nav button\{[\s\S]*?flex:0 0 auto !important/);

console.log('DZ VISION internal podcast player tests passed');


assert.match(css, /\.dzc-page \.dzc-header,[\\s\\S]*?background:#000 !important;[\\s\\S]*?backdrop-filter:none !important;/,
  'unified header must be fully opaque so Side Show artwork cannot bleed through');
assert.match(css, /@media\\(max-width:680px\\)\\{[\\s\\S]*?\.dzc-page:has\\(\.dzc-netflix-home\\) \.dzc-header\\{[\\s\\S]*?background:#000 !important;/,
  'mobile homepage header must also remain fully opaque');

console.log('DZ VISION opaque unified header tests passed');
