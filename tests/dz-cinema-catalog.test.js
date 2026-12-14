import assert from 'node:assert/strict';
import { CINEMA_ITEMS, CINEMA_SECTIONS, CINEMA_SOURCES, CINEMA_TRAILER_PUBLISHERS, getCinemaSource, searchCinemaItems } from '../src/lib/dz-cinema-catalog.js';

assert.ok(CINEMA_ITEMS.length >= 30, 'catalog should include a broad initial set of anime, animation, documentary and movie titles');
assert.ok(CINEMA_TRAILER_PUBLISHERS.length >= 10, 'official trailer publisher directory should cover major studios and streaming publishers');
assert.ok(CINEMA_TRAILER_PUBLISHERS.every((publisher) => publisher.url.startsWith('https://www.youtube.com/@')), 'trailer publishers must link to specific YouTube channels');
assert.ok(CINEMA_ITEMS.every((item) => !item.trailerVideoId || (item.trailerUrl || item.trailerSource)), 'embedded trailer IDs must carry a source URL or source label');
assert.ok(CINEMA_SOURCES.length >= 8, 'source directory should include multiple official/open providers');
assert.ok(CINEMA_ITEMS.every((item) => getCinemaSource(item.sourceId)), 'every catalogue item must point to a known source');
assert.ok(CINEMA_ITEMS.every((item) => !('playUrl' in item)), 'catalogue entries must not imply unverified playable streams');
const internalTitles = CINEMA_ITEMS.filter((item) => item.playbackUrl);
assert.ok(internalTitles.length >= 1, 'at least one explicitly licensed title should demonstrate internal playback');
assert.ok(internalTitles.every((item) => item.playbackUrl.startsWith('https://download.blender.org/') && ['mp4', 'mov', 'hls'].includes(item.playbackType) && item.playbackAttribution && item.playbackLicenseUrl), 'internal playback must use the official Blender host and carry explicit attribution and license metadata');
assert.ok(CINEMA_ITEMS.some((item) => item.id === 'big-buck-bunny' && item.playbackType === 'mp4' && item.playbackLicenseUrl === 'https://creativecommons.org/licenses/by/3.0/'), 'Big Buck Bunny must retain its verified MP4 and CC BY 3.0 metadata');
assert.ok(CINEMA_ITEMS.some((item) => item.id === 'tears-of-steel' && item.playbackType === 'mov' && item.playbackUrl === 'https://download.blender.org/demo/movies/ToS/tears_of_steel_720p.mov' && item.playbackLicenseUrl === 'https://creativecommons.org/licenses/by/3.0/' && item.videoId === 'R6MlUcmOul8'), 'Tears of Steel must expose its official MOV stream, exact publisher fallback and CC BY 3.0 attribution');
assert.ok(CINEMA_ITEMS.some((item) => item.id === 'big-buck-bunny' && item.playbackUrl), 'Big Buck Bunny must use the internal player as the first licensed example');
assert.ok(CINEMA_ITEMS.some((item) => item.id === 'cosmos-laundromat' && item.videoId === 'Y-rmzh0PI3c' && item.officialUrl === 'https://www.youtube.com/watch?v=Y-rmzh0PI3c' && item.thumbnailUrl === 'https://i.ytimg.com/vi/Y-rmzh0PI3c/hqdefault.jpg' && !item.playbackUrl), 'Cosmos Laundromat must use its exact official publisher video and matching thumbnail without implying an internal stream');
assert.ok(CINEMA_ITEMS.some((item) => item.id === 'cosmos-laundromat' && item.trailerVideoId === 'u8Y6S6ev-Vg' && item.trailerUrl === 'https://www.youtube.com/watch?v=u8Y6S6ev-Vg' && item.trailerSource.includes('Blender Foundation')), 'Cosmos Laundromat must use its exact Blender Foundation trailer separately from the full film');
assert.ok(CINEMA_ITEMS.some((item) => item.id === 'elephants-dream' && item.trailerVideoId === '9hadPkDuTrE' && item.trailerUrl === 'https://www.youtube.com/watch?v=9hadPkDuTrE' && item.trailerSource.includes('Blender')), 'Elephants Dream must use its exact Blender teaser separately from the full film');
assert.ok(CINEMA_ITEMS.some((item) => item.id === 'sintel' && item.videoId === 'eRsGyueVLvQ' && item.license.includes('CC BY 3.0') && item.thumbnailUrl === 'https://i.ytimg.com/vi/eRsGyueVLvQ/hqdefault.jpg' && !item.playbackUrl), 'Sintel must use its official Blender video and matching artwork without implying direct playback');
assert.ok(CINEMA_ITEMS.some((item) => item.id === 'spring' && item.videoId === 'WhWc3b3KhnY' && item.license.includes('CC BY 4.0') && item.thumbnailUrl === 'https://i.ytimg.com/vi/WhWc3b3KhnY/hqdefault.jpg' && !item.playbackUrl), 'Spring must use its official Blender Studio video and matching artwork without implying direct playback');
assert.ok(CINEMA_SECTIONS.some((section) => section.id === 'animation-ar'), 'a dedicated Arabic-dubbed animation section must exist');
assert.ok(CINEMA_ITEMS.some((item) => item.id === 'spacetoon-calimero-ar' && item.section === 'animation-ar' && item.language === 'العربية — دبلجة' && item.sourceId === 'spacetoon' && item.videoId === '8EUAg8A8HdY' && item.officialUrl === 'https://www.youtube.com/watch?v=8EUAg8A8HdY' && item.thumbnailUrl === 'https://i.ytimg.com/vi/8EUAg8A8HdY/hqdefault.jpg'), 'Spacetoon Arabic-dubbed Calimero entry must have an exact official video and matching thumbnail');
assert.ok(getCinemaSource('spacetoon'), 'official Spacetoon source must be catalogued');
for (const id of ['cartoon-network-mena', 'nickelodeon-arabia', 'majid-kids']) {
  assert.ok(getCinemaSource(id), `${id} official Arabic animation source must be catalogued`);
}
for (const [id, videoId] of [['majid-zakia-toy-shop-ar', 'x2s2lgMs6II'], ['majid-fateen-balls-ar', '8NoBhui-Lx4']]) {
  assert.ok(CINEMA_ITEMS.some((item) => item.id === id && item.section === 'animation-ar' && item.language === 'العربية' && item.sourceId === 'majid-kids' && item.videoId === videoId && item.officialUrl === `https://www.youtube.com/watch?v=${videoId}` && item.thumbnailUrl === `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`), `${id} must pair the exact official Majid video with its matching thumbnail`);
}
for (const [id, videoId] of [['cn-ben10-classic-ar', 'TMIzM9oIZjE'], ['cn-ben10-ar', 'CqnTLtJN0_8']]) {
  assert.ok(CINEMA_ITEMS.some((item) => item.id === id && item.section === 'animation-ar' && item.language === 'العربية — دبلجة' && item.sourceId === 'cartoon-network-mena' && item.videoId === videoId && item.officialUrl === `https://www.youtube.com/watch?v=${videoId}` && item.thumbnailUrl === `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`), `${id} must pair the exact official video with its matching thumbnail`);
}
assert.equal(searchCinemaItems('كاليميرو').some((item) => item.id === 'spacetoon-calimero-ar'), true);
assert.ok(CINEMA_ITEMS.some((item) => item.section === 'anime'), 'anime section must exist');
assert.ok(CINEMA_ITEMS.some((item) => item.section === 'animation'), 'animation section must exist');
assert.ok(CINEMA_ITEMS.some((item) => item.section === 'documentary'), 'documentary section must exist');
assert.ok(CINEMA_ITEMS.some((item) => item.id === 'dw-space-power' && item.videoId === 'GC7w_HFW64I' && item.thumbnailUrl === 'https://i.ytimg.com/vi/GC7w_HFW64I/hqdefault.jpg' && item.sourceId === 'dw-doc'), 'dw-space-power must have an exact publisher video and matching thumbnail');
assert.ok(CINEMA_ITEMS.some((item) => item.id === 'dw-arabic-journalism-intelligence' && item.videoId === 'sT82OsL0OlQ' && item.thumbnailUrl === 'https://i.ytimg.com/vi/sT82OsL0OlQ/hqdefault.jpg' && item.sourceId === 'dw-doc-ar'), 'dw-arabic-journalism-intelligence must have an exact publisher video and matching thumbnail');
assert.ok(CINEMA_ITEMS.some((item) => item.id === 'natgeo-mediterranean-lost-worlds' && item.videoId === 'IKfy_U2-b5Q' && item.thumbnailUrl === 'https://i.ytimg.com/vi/IKfy_U2-b5Q/hqdefault.jpg' && item.sourceId === 'natgeo-abu-dhabi'), 'natgeo-mediterranean-lost-worlds must have an exact publisher video and matching thumbnail');
assert.ok(CINEMA_ITEMS.some((item) => item.id === 'arte-hackers-privacy' && item.videoId === 'pmn3RGokZOM' && item.thumbnailUrl === 'https://i.ytimg.com/vi/pmn3RGokZOM/hqdefault.jpg' && item.sourceId === 'arte'), 'arte-hackers-privacy must have an exact publisher video and matching thumbnail');
assert.ok(CINEMA_ITEMS.some((item) => item.id === 'free-doc-banda-sea' && item.videoId === 'aHuLeiTBR_U' && item.sourceId === 'free-documentary-nature' && item.thumbnailUrl === 'https://i.ytimg.com/vi/aHuLeiTBR_U/hqdefault.jpg'), 'Banda Sea title must be present in the main cinema cards with matching official artwork');
assert.ok(CINEMA_ITEMS.some((item) => item.section === 'kids'), 'kids section must exist');
assert.ok(CINEMA_ITEMS.some((item) => item.id === 'sesame-street'), 'official Sesame Street content must be catalogued');
assert.ok(CINEMA_ITEMS.some((item) => item.id === 'tom-jerry'), 'classic cartoon catalogue must include Tom and Jerry');
assert.ok(CINEMA_ITEMS.filter((item) => item.officialUrl).every((item) => new URL(item.officialUrl).hostname === 'www.youtube.com'), 'title-specific official links must point to YouTube publisher pages');
assert.ok(CINEMA_ITEMS.filter((item) => item.videoId).every((item) => item.officialUrl === `https://www.youtube.com/watch?v=${item.videoId}` && item.thumbnailUrl === `https://i.ytimg.com/vi/${item.videoId}/hqdefault.jpg`), 'every video-backed catalogue card must use its exact publisher URL and matching thumbnail');
assert.equal(searchCinemaItems('Sonic').some((item) => item.id === 'sonic-x'), true);
assert.equal(searchCinemaItems('Cat').some((item) => item.id === 'cats-eye'), true);
assert.equal(searchCinemaItems('Sprite Fright').some((item) => item.id === 'sprite-fright'), true);
assert.equal(searchCinemaItems('غير موجود').length, 0);
assert.equal(getCinemaSource('unknown'), null);
assert.ok(getCinemaSource('viz'), 'VIZ Media official source must be catalogued');
for (const id of ['viz-death-note', 'viz-hunter-x-hunter', 'viz-inuyasha', 'viz-naruto']) {
  assert.ok(CINEMA_ITEMS.some((item) => item.id === id && item.sourceId === 'viz' && item.officialUrl), `${id} must link to its official VIZ playlist`);
}
for (const id of ['viz-bleach-movies', 'viz-rwby', 'viz-yashahime', 'viz-yaiba', 'viz-blue-dragon', 'viz-captain-tsubasa', 'viz-captain-tsubasa-junior', 'viz-bakuman', 'viz-genie-family', 'viz-zom-100', 'viz-sailor-moon', 'viz-ranma', 'viz-vampire-knight', 'viz-mr-osomatsu']) {
  assert.ok(CINEMA_ITEMS.some((item) => item.id === id && item.sourceId === 'viz'), `${id} must be linked to the official VIZ source`);
}
assert.ok(CINEMA_ITEMS.some((item) => item.id === 'aljazeera-last-half-hour-syria' && item.videoId === '2J1aMpvqfrw' && item.officialUrl === 'https://www.youtube.com/watch?v=2J1aMpvqfrw' && item.thumbnailUrl === 'https://i.ytimg.com/vi/2J1aMpvqfrw/hqdefault.jpg' && item.sourceId === 'aljazeera-doc'), 'latest Al Jazeera Syria documentary must have exact publisher video and matching thumbnail');
assert.ok(CINEMA_ITEMS.some((item) => item.id === 'aljazeera-normandy-landing' && item.videoId === 'CNEB6Xmwyzc' && item.officialUrl === 'https://www.youtube.com/watch?v=CNEB6Xmwyzc' && item.thumbnailUrl === 'https://i.ytimg.com/vi/CNEB6Xmwyzc/hqdefault.jpg' && item.sourceId === 'aljazeera-doc'), 'Al Jazeera Normandy documentary must have exact publisher video and matching thumbnail');
console.log('DZ VISION catalogue tests passed');
