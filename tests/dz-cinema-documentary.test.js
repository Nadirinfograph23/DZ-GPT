import assert from 'node:assert/strict';
import { DOCUMENTARY_CATEGORIES, DOCUMENTARY_ITEMS, DOCUMENTARY_SOURCES, DOCUMENTARY_PLAYLIST_DIRECTORIES, ARAB_CREATOR_DIRECTORIES, ARAB_ANIMATION_PLAYLIST_DIRECTORIES, searchDocumentaries } from '../src/lib/dz-cinema-documentary.js';
import { CINEMA_ITEMS, CINEMA_SECTIONS, CINEMA_TRAILER_PUBLISHERS } from '../src/lib/dz-cinema-catalog.js';

assert.ok(DOCUMENTARY_ITEMS.length >= 8, 'documentary catalogue should include multiple title-specific entries');
assert.ok(DOCUMENTARY_ITEMS.some((item) => item.id === 'free-doc-banda-sea' && item.videoId === 'aHuLeiTBR_U' && item.thumbnailUrl === 'https://i.ytimg.com/vi/aHuLeiTBR_U/hqdefault.jpg' && item.sourceId === 'free-documentary-nature'), 'Banda Sea documentary must use the exact verified publisher video and matching thumbnail');
assert.equal(DOCUMENTARY_CATEGORIES.length, 6, 'documentary library must expose all six agreed categories');
assert.ok(DOCUMENTARY_SOURCES.length >= 10, 'documentary directory must include an expanded set of publisher sources');
assert.ok(DOCUMENTARY_SOURCES.some((source) => source.id === 'arte' && source.url === 'https://www.youtube.com/@arte'), 'official ARTE French documentary source must be available');
assert.equal(DOCUMENTARY_ITEMS.find((item) => item.id === 'dw-arabic-journalism-intelligence')?.publishedAt, '2026-04-26');
assert.equal(DOCUMENTARY_ITEMS.find((item) => item.id === 'natgeo-mediterranean-lost-worlds')?.publishedAt, '2026-07-21');
assert.equal(DOCUMENTARY_ITEMS.find((item) => item.id === 'arte-hackers-privacy')?.publishedAt, '2026-10-27');
assert.ok(DOCUMENTARY_ITEMS.some((item) => item.id === 'aljazeera-patagonia-desert-coast' && item.videoId === 'HZDhfJavoJo' && item.duration === '39:45' && item.publishedAt === '2026-10-21' && item.thumbnailUrl === 'https://i.ytimg.com/vi/HZDhfJavoJo/hqdefault.jpg'), 'Al Jazeera Patagonia documentary must use exact official video, date, duration and thumbnail');
assert.ok(DOCUMENTARY_ITEMS.some((item) => item.id === 'dw-human-mystery' && item.videoId === 'R3hXx-OveYI' && item.language === 'العربية' && item.publishedAt === '2026-02-20' && item.thumbnailUrl === 'https://i.ytimg.com/vi/R3hXx-OveYI/hqdefault.jpg'), 'DW Arabic human mystery documentary must use its exact official video and matching thumbnail');
assert.ok(DOCUMENTARY_ITEMS.some((item) => item.id === 'dw-space-power' && item.videoId === 'GC7w_HFW64I' && item.language === 'الإنجليزية' && item.thumbnailUrl === 'https://i.ytimg.com/vi/GC7w_HFW64I/hqdefault.jpg'), 'dw-space-power must include exact publisher video, language and matching thumbnail');
assert.ok(DOCUMENTARY_ITEMS.some((item) => item.id === 'dw-arabic-journalism-intelligence' && item.videoId === 'sT82OsL0OlQ' && item.language === 'العربية' && item.thumbnailUrl === 'https://i.ytimg.com/vi/sT82OsL0OlQ/hqdefault.jpg'), 'dw-arabic-journalism-intelligence must include exact publisher video, language and matching thumbnail');
assert.ok(DOCUMENTARY_ITEMS.some((item) => item.id === 'natgeo-mediterranean-lost-worlds' && item.videoId === 'IKfy_U2-b5Q' && item.language === 'العربية' && item.thumbnailUrl === 'https://i.ytimg.com/vi/IKfy_U2-b5Q/hqdefault.jpg'), 'natgeo-mediterranean-lost-worlds must include exact publisher video, language and matching thumbnail');
assert.ok(DOCUMENTARY_ITEMS.some((item) => item.id === 'arte-hackers-privacy' && item.videoId === 'pmn3RGokZOM' && item.language === 'الفرنسية' && item.thumbnailUrl === 'https://i.ytimg.com/vi/pmn3RGokZOM/hqdefault.jpg'), 'arte-hackers-privacy must include exact publisher video, language and matching thumbnail');
assert.ok(DOCUMENTARY_SOURCES.some((source) => source.id === 'pbs-terra' && source.url === 'https://www.youtube.com/@pbsterra'), 'official PBS Terra source must be available for science and nature discovery');
assert.ok(DOCUMENTARY_SOURCES.some((source) => source.id === 'free-documentary-history' && source.url === 'https://www.youtube.com/@FreeDocumentaryHistory'), 'official Free Documentary History source must be available for history discovery');
assert.ok(DOCUMENTARY_SOURCES.some((source) => source.id === 'free-documentary-nature' && source.url === 'https://www.youtube.com/@FreeDocumentaryNature'), 'official Free Documentary Nature source must be available for wildlife discovery');
assert.ok(DOCUMENTARY_SOURCES.some((source) => source.id === 'free-documentary-ocean' && source.url === 'https://www.youtube.com/@FreeDocumentaryOcean'), 'official Free Documentary Ocean source must be available for marine discovery');
assert.ok(DOCUMENTARY_CATEGORIES.every((category) => category.id && category.label && Array.isArray(category.keywords)), 'each category must have an id, Arabic label and search keywords');
assert.ok(DOCUMENTARY_SOURCES.every((source) => source.url.startsWith('https://') && source.categories.length), 'every source must have an HTTPS publisher link and category mapping');
assert.ok(DOCUMENTARY_ITEMS.every((item) => DOCUMENTARY_SOURCES.some((source) => source.id === item.sourceId)), 'every specific documentary entry must resolve to a known publisher');
assert.ok(DOCUMENTARY_ITEMS.every((item) => item.categoryIds.every((id) => DOCUMENTARY_CATEGORIES.some((category) => category.id === id))), 'every documentary entry must map to known categories');
assert.ok(DOCUMENTARY_ITEMS.every((item) => item.officialUrl && new URL(item.officialUrl).hostname === 'www.youtube.com'), 'specific documentary entries must use exact publisher video URLs');
assert.ok(DOCUMENTARY_ITEMS.every((item) => item.videoId && item.thumbnailUrl?.includes(`/vi/${item.videoId}/`)), 'each documentary thumbnail must match its exact publisher video ID');
assert.ok(DOCUMENTARY_ITEMS.every((item) => CINEMA_ITEMS.some((catalogueItem) => catalogueItem.id === item.id && catalogueItem.videoId === item.videoId && catalogueItem.officialUrl === item.officialUrl && catalogueItem.thumbnailUrl === item.thumbnailUrl)), 'every documentary taxonomy record must be mirrored by the main catalogue with the same video and artwork');
assert.equal(searchDocumentaries('حيوانات').some((item) => item.id === 'aljazeera-animal-navigation'), true);
assert.equal(searchDocumentaries('غير موجود').length, 0);
assert.ok(DOCUMENTARY_ITEMS.some((item) => item.id === 'aljazeera-last-half-hour-syria' && item.videoId === '2J1aMpvqfrw' && item.duration === '49:07' && item.publishedAt === '2026-12-13' && item.language === 'العربية' && item.thumbnailUrl === 'https://i.ytimg.com/vi/2J1aMpvqfrw/hqdefault.jpg'), 'latest Al Jazeera Syria documentary must preserve exact video, date, duration, language and thumbnail');
assert.ok(DOCUMENTARY_ITEMS.some((item) => item.id === 'aljazeera-normandy-landing' && item.videoId === 'CNEB6Xmwyzc' && item.duration === '42:09' && item.publishedAt === '2026-12-09' && item.language === 'العربية' && item.thumbnailUrl === 'https://i.ytimg.com/vi/CNEB6Xmwyzc/hqdefault.jpg'), 'Al Jazeera Normandy documentary must preserve exact video, date, duration, language and thumbnail');
assert.ok(DOCUMENTARY_ITEMS.some((item) => item.id === 'aljazeera-tiktok-rise' && item.videoId === '3DuMaOvjKOc' && item.publishedAt === '2026-10-20' && item.thumbnailUrl === 'https://i.ytimg.com/vi/3DuMaOvjKOc/hqdefault.jpg'), 'aljazeera-tiktok-rise must use exact official video, date and matching thumbnail');
assert.ok(DOCUMENTARY_ITEMS.some((item) => item.id === 'aljazeera-sakiet-sidi-youssef' && item.videoId === 'E9yj7pCIdY0' && item.publishedAt === '2026-10-15' && item.thumbnailUrl === 'https://i.ytimg.com/vi/E9yj7pCIdY0/hqdefault.jpg'), 'aljazeera-sakiet-sidi-youssef must use exact official video, date and matching thumbnail');
assert.ok(DOCUMENTARY_ITEMS.some((item) => item.id === 'aljazeera-photographer-algerian-revolution' && item.videoId === 'rmXwduNTh_E' && item.publishedAt === '2026-07-05' && item.thumbnailUrl === 'https://i.ytimg.com/vi/rmXwduNTh_E/hqdefault.jpg'), 'aljazeera-photographer-algerian-revolution must use exact official video, date and matching thumbnail');
assert.ok(DOCUMENTARY_ITEMS.some((item) => item.id === 'dw-sudan-war-displacement' && item.videoId === 'A5tSj1BJVvA' && item.publishedAt === '2026-08-20' && item.thumbnailUrl === 'https://i.ytimg.com/vi/A5tSj1BJVvA/hqdefault.jpg'), 'dw-sudan-war-displacement must use exact official video, date and matching thumbnail');
assert.ok(DOCUMENTARY_ITEMS.some((item) => item.id === 'aljazeera-storms-young-wildlife' && item.videoId === 'gZJEKGXrgPI' && item.publishedAt === '2026-10-12' && item.duration === '48:01' && item.thumbnailUrl === 'https://i.ytimg.com/vi/gZJEKGXrgPI/hqdefault.jpg'), 'aljazeera-storms-young-wildlife exact metadata');
assert.ok(DOCUMENTARY_ITEMS.some((item) => item.id === 'aljazeera-normandy-landing' && item.videoId === 'CNEB6Xmwyzc' && item.publishedAt === '2026-12-09' && item.duration === '42:09' && item.thumbnailUrl === 'https://i.ytimg.com/vi/CNEB6Xmwyzc/hqdefault.jpg'), 'aljazeera-normandy-landing exact metadata');
assert.ok(DOCUMENTARY_ITEMS.some((item) => item.id === 'aljazeera-tanks-eastern-front' && item.videoId === 'OQRN9oeF6pk' && item.publishedAt === '2026-12-02' && item.duration === '43:54' && item.thumbnailUrl === 'https://i.ytimg.com/vi/OQRN9oeF6pk/hqdefault.jpg'), 'aljazeera-tanks-eastern-front exact metadata');
assert.ok(DOCUMENTARY_ITEMS.some((item) => item.id === 'aljazeera-bashir-ibrahimi-part-one' && item.videoId === '1kcsp88gvh4' && item.publishedAt === '2026-11-26' && item.duration === '48:26' && item.thumbnailUrl === 'https://i.ytimg.com/vi/1kcsp88gvh4/hqdefault.jpg'), 'aljazeera-bashir-ibrahimi-part-one exact metadata');
assert.ok(DOCUMENTARY_ITEMS.some((item) => item.id === 'natgeo-river-jaguar' && item.videoId === 'UtWvmuBaaP4' && item.publishedAt === '2026-11-28' && item.duration === '42:22' && item.thumbnailUrl === 'https://i.ytimg.com/vi/UtWvmuBaaP4/hqdefault.jpg'), 'natgeo-river-jaguar exact metadata');
assert.ok(DOCUMENTARY_ITEMS.some((item) => item.id === 'natgeo-ghost-snake-hunt' && item.videoId === 'O3DuNvUD2wA' && item.publishedAt === '2026-11-25' && item.duration === '43:35' && item.thumbnailUrl === 'https://i.ytimg.com/vi/O3DuNvUD2wA/hqdefault.jpg'), 'natgeo-ghost-snake-hunt exact metadata');
assert.ok(DOCUMENTARY_ITEMS.some((item) => item.id === 'natgeo-desert-lions' && item.videoId === 'PMKSYo9dk6c' && item.publishedAt === '2026-11-15' && item.duration === '45:13' && item.thumbnailUrl === 'https://i.ytimg.com/vi/PMKSYo9dk6c/hqdefault.jpg'), 'natgeo-desert-lions exact metadata');
assert.ok(DOCUMENTARY_ITEMS.some((item) => item.id === 'natgeo-submarine-raiders' && item.videoId === 'aR8PCZpeoaA' && item.publishedAt === '2026-11-16' && item.duration === '44:11' && item.thumbnailUrl === 'https://i.ytimg.com/vi/aR8PCZpeoaA/hqdefault.jpg'), 'natgeo-submarine-raiders exact metadata');
assert.ok(DOCUMENTARY_ITEMS.some((item) => item.id === 'aljazeera-moriscos-roots' && item.videoId === 'lWcSRzyByms' && item.publishedAt === '2026-10-18' && item.thumbnailUrl === 'https://i.ytimg.com/vi/lWcSRzyByms/hqdefault.jpg'), 'aljazeera-moriscos-roots exact metadata');
assert.ok(DOCUMENTARY_ITEMS.some((item) => item.id === 'aljazeera-tanks-french-doctrine' && item.videoId === '0MAqmiMfFNA' && item.publishedAt === '2026-10-22' && item.thumbnailUrl === 'https://i.ytimg.com/vi/0MAqmiMfFNA/hqdefault.jpg'), 'aljazeera-tanks-french-doctrine exact metadata');
assert.ok(DOCUMENTARY_ITEMS.some((item) => item.id === 'natgeo-ufo-scientists-edge' && item.videoId === 'gf7xFPZSrVE' && item.publishedAt === '2026-09-10' && item.thumbnailUrl === 'https://i.ytimg.com/vi/gf7xFPZSrVE/hqdefault.jpg'), 'natgeo-ufo-scientists-edge exact metadata');
console.log('DZ VISION documentary taxonomy tests passed');

assert.ok(DOCUMENTARY_ITEMS.some((item) => item.id === 'aljazeera-crime-forest-episode-4' && item.videoId === 'v4K23QYuC-E' && item.duration === '44:49' && item.publishedAt === '2026-12-08' && item.thumbnailUrl === 'https://i.ytimg.com/vi/v4K23QYuC-E/hqdefault.jpg'), 'Al Jazeera forest crime episode must preserve exact publisher metadata and artwork');
assert.ok(DOCUMENTARY_ITEMS.some((item) => item.id === 'natgeo-night-of-living-dead' && item.videoId === 'Ja4bpdR1Luo' && item.duration === '43:04' && item.publishedAt === '2026-12-03' && item.thumbnailUrl === 'https://i.ytimg.com/vi/Ja4bpdR1Luo/hqdefault.jpg'), 'Nat Geo night documentary must preserve exact publisher metadata and artwork');

assert.ok(DOCUMENTARY_PLAYLIST_DIRECTORIES.some((item) => item.id === 'aljazeera-doc-playlists' && item.playlistsUrl === 'https://www.youtube.com/@aljazeeradocumentary/playlists'), 'Al Jazeera official playlist directory must be available');
assert.ok(DOCUMENTARY_PLAYLIST_DIRECTORIES.some((item) => item.id === 'natgeo-abu-dhabi-playlists' && item.playlistsUrl === 'https://www.youtube.com/@natgeoabudhabime/playlists'), 'Nat Geo official playlist directory must be available');
assert.ok(DOCUMENTARY_PLAYLIST_DIRECTORIES.every((item) => item.channelUrl.startsWith('https://www.youtube.com/@') && item.playlistsUrl === item.channelUrl + '/playlists' && item.sort === 'newest-first'), 'playlist discovery must use official channel playlist indexes, not fabricated playlist IDs');
assert.ok(DOCUMENTARY_ITEMS.some((item) => item.id === 'natgeo-aircraft-flew-too-high' && item.videoId === 'k-Mf4_R4tmE' && item.duration === '45:11' && item.publishedAt === '2025-08-29'), 'Nat Geo aircraft documentary exact metadata');
assert.ok(DOCUMENTARY_ITEMS.some((item) => item.id === 'natgeo-ufo-witnesses' && item.videoId === 'BsKEcV7cFOc' && item.duration === '42:19' && item.publishedAt === '2026-10-20'), 'Nat Geo UFO witnesses documentary exact metadata');


assert.ok(ARAB_CREATOR_DIRECTORIES.some((creator) => creator.id === 'joe-hattab' && creator.channelUrl === 'https://www.youtube.com/@JoeHattab'), 'Joe Hattab official channel should be listed for travel documentaries');
assert.ok(ARAB_CREATOR_DIRECTORIES.some((creator) => creator.id === 'khoubai' && creator.region === 'الجزائر' && creator.channelUrl === 'https://www.youtube.com/@Khoubai'), 'Algerian creator Khoubai official channel should be listed');
assert.ok(ARAB_CREATOR_DIRECTORIES.some((creator) => creator.id === 'mehdi-chettah' && creator.channelUrl === 'https://www.youtube.com/@mehdi_chettah'), 'Mehdi Chettah official channel should be listed');
assert.ok(ARAB_CREATOR_DIRECTORIES.every((creator) => creator.channelUrl.startsWith('https://www.youtube.com/@') && creator.playlistsUrl.endsWith('/playlists') && creator.focus.length), 'creator directories must use channel and playlist discovery URLs');
assert.ok(DOCUMENTARY_ITEMS.some((item) => item.id === 'natgeo-kathmandu-crash-investigation' && item.videoId === 'yQ-v7ItXdBM' && item.duration === '42:18' && item.publishedAt === '2026-10-31' && item.thumbnailUrl === 'https://i.ytimg.com/vi/yQ-v7ItXdBM/hqdefault.jpg'), 'Nat Geo Kathmandu investigation must have exact metadata and matching thumbnail');
assert.ok(DOCUMENTARY_ITEMS.some((item) => item.id === 'natgeo-flight-corridor-turbulence' && item.videoId === 'qjrP6A5qvLw' && item.duration === '42:23' && item.publishedAt === '2026-09-29' && item.thumbnailUrl === 'https://i.ytimg.com/vi/qjrP6A5qvLw/hqdefault.jpg'), 'Nat Geo flight corridor episode must have exact metadata and matching thumbnail');


assert.equal(ARAB_ANIMATION_PLAYLIST_DIRECTORIES.length, 12, 'Arabic animation discovery shelf must include the requested classic series');
assert.ok(ARAB_ANIMATION_PLAYLIST_DIRECTORIES.some((item) => item.id === 'captain-majid-ar' && item.playlistsUrl === 'https://www.youtube.com/@CaptainMajidArabic/playlists'), 'Captain Majid playlist directory must use the discovered channel playlist index');
for (const id of ['detective-conan-ar', 'tiger-mask-ar', 'senan-ar', 'maruko-ar']) {
  const item = ARAB_ANIMATION_PLAYLIST_DIRECTORIES.find((entry) => entry.id === id);
  assert.ok(item?.searchOnly && item.channelUrl.includes('youtube.com/results?search_query=') && item.playlistsUrl.includes('playlist'), `${id} must remain a search directory until an authorized channel is verified`);
}
assert.ok(ARAB_ANIMATION_PLAYLIST_DIRECTORIES.every((item) => item.status && item.focus.length), 'animation directories must disclose verification status and content focus');

assert.ok(ARAB_ANIMATION_PLAYLIST_DIRECTORIES.some((item) => item.id === 'spacetoon-classics-ar' && item.channelUrl === 'https://www.youtube.com/@SpacetoonYouTube' && !item.searchOnly), 'verified Spacetoon channel must be available as a publisher discovery directory');
assert.ok(ARAB_ANIMATION_PLAYLIST_DIRECTORIES.some((item) => item.id === 'captain-majid-ar' && item.playlistsUrl === 'https://www.youtube.com/@CaptainMajidArabic/playlists'), 'Captain Majid must link to the exact discovered Season 1 playlist');

assert.ok(ARAB_ANIMATION_PLAYLIST_DIRECTORIES.some((item) => item.id === 'tom-and-jerry-ar' && item.channelUrl === 'https://www.youtube.com/@wbkids' && !item.searchOnly), 'Tom and Jerry must link to WB Kids official channel');
assert.ok(ARAB_ANIMATION_PLAYLIST_DIRECTORIES.some((item) => item.id === 'pink-panther-ar' && item.channelUrl === 'https://www.youtube.com/@pinkpanther' && !item.searchOnly), 'Pink Panther must link to its official channel');
for (const id of ['al-manahil-ar', 'labiba-ar', 'uncle-wahid-ar']) {
  const item = ARAB_ANIMATION_PLAYLIST_DIRECTORIES.find((entry) => entry.id === id);
  assert.ok(item?.searchOnly, `${id} must remain discovery-only until official publisher/video rights are verified`);
}
assert.ok(ARAB_ANIMATION_PLAYLIST_DIRECTORIES.find((item) => item.id === 'al-manahil-ar')?.referenceUrl?.includes('starzplay.com'), 'Al Manahil should expose the official streaming listing as a reference');
assert.ok(ARAB_ANIMATION_PLAYLIST_DIRECTORIES.find((item) => item.id === 'labiba-ar')?.referenceUrl?.includes('arabiccartoon.org'), 'Labiba should expose its episode index as a reference');


const samiScience = ARAB_ANIMATION_PLAYLIST_DIRECTORIES.find((item) => item.id === 'sami-amateur-scientist-ar');
assert.ok(samiScience?.searchOnly && samiScience.name.includes('سامي هاوي التجارب العلمية') && samiScience.status.includes('غير مثبتة الحقوق'), 'Sami amateur scientist must remain discovery-only until an authorized internal-playback source is verified');

for (const id of ['alwathaeqya-egypt','quest-arabiya','animal-planet','history-channel','asharq-documentary','aljazeera-360','discovery-channel','rt-arabic-docs','shahid-docs']) {
  assert.ok(DOCUMENTARY_SOURCES.some((source) => source.id === id), 'requested documentary publisher ' + id + ' must be represented in the source directory');
}
for (const id of ['alwathaeqya-playlists','quest-arabiya-playlists','animal-planet-playlists','history-channel-playlists','asharq-documentary-playlists','aljazeera-360-playlists','dw-arabic-documentary-playlists']) {
  assert.ok(DOCUMENTARY_PLAYLIST_DIRECTORIES.some((playlist) => playlist.id === id && playlist.playlistsUrl.endsWith('/playlists') && playlist.sort === 'newest-first'), 'verified publisher playlist directory ' + id + ' must be available');
}
for (const pair of [['alwathaeqya-sadat-and-the-battle','4NbeDiJ6hyM'],['dw-arabic-ai-fears','lXobxamMTk8'],['alwathaeqya-last-days-group','V11-QEIHww8']]) {
  const item = DOCUMENTARY_ITEMS.find((entry) => entry.id === pair[0]);
  assert.ok(item && item.videoId === pair[1] && item.thumbnailUrl === 'https://i.ytimg.com/vi/' + pair[1] + '/hqdefault.jpg' && item.playback === 'publisher-embed', pair[0] + ' must use its exact publisher video and matching thumbnail');
}
assert.ok(DOCUMENTARY_ITEMS.some((item) => item.id === 'alwathaeqya-june-hours-deliverance' && item.videoId === 'AU8tFYc8Ioc' && item.sourceId === 'alwathaeqya-egypt' && item.thumbnailUrl === 'https://i.ytimg.com/vi/AU8tFYc8Ioc/hqdefault.jpg' && item.playback === 'publisher-embed'), 'AlWathaeqya June documentary must use its exact official video and matching thumbnail');
assert.ok(DOCUMENTARY_ITEMS.some((item) => item.id === 'asharq-stalins-daughter' && item.videoId === 'aXjHZw8SfEY' && item.sourceId === 'asharq-documentary' && item.thumbnailUrl === 'https://i.ytimg.com/vi/aXjHZw8SfEY/hqdefault.jpg' && item.playback === 'publisher-embed'), 'Asharq Stalin documentary must use its exact verified publisher video and matching thumbnail');

assert.ok(DOCUMENTARY_ITEMS.some((item) => item.id === 'dw-arabic-forensic-science-ai' && item.videoId === 'b4xHD81Iolw' && item.sourceId === 'dw-doc-ar' && item.thumbnailUrl === 'https://i.ytimg.com/vi/b4xHD81Iolw/hqdefault.jpg' && item.playback === 'publisher-embed'), 'DW forensic science documentary must use its exact verified video and matching thumbnail');
assert.ok(DOCUMENTARY_ITEMS.some((item) => item.id === 'dw-arabic-living-with-grief' && item.videoId === 'Fh9LqnSDPdo' && item.sourceId === 'dw-doc-ar' && item.thumbnailUrl === 'https://i.ytimg.com/vi/Fh9LqnSDPdo/hqdefault.jpg' && item.playback === 'publisher-embed'), 'DW grief documentary must use its exact verified video and matching thumbnail');

assert.ok(CINEMA_SECTIONS.some((section) => section.id === 'trailers' && section.shortLabel === 'CINÉMA'), 'CINÉMA trailers section must be available in the navigation');
assert.ok(CINEMA_TRAILER_PUBLISHERS.some((publisher) => publisher.id === 'studiocanal' && publisher.url === 'https://www.youtube.com/@studiocanalinternational'), 'official STUDIOCANAL trailer publisher must be listed');
assert.ok(CINEMA_ITEMS.some((item) => item.id === 'trailer-how-to-train-dragon-2-2027' && item.section === 'trailers' && item.trailerVideoId === 'M34P44nuRRc' && item.publishedAt === '2026-12-10' && item.thumbnailUrl === 'https://i.ytimg.com/vi/M34P44nuRRc/hqdefault.jpg'), 'new Universal trailer must have exact video ID, publication date and matching thumbnail');
assert.ok(CINEMA_ITEMS.some((item) => item.id === 'trailer-dune-part-three-2026' && item.section === 'trailers' && item.trailerVideoId === 'uJqaGLmZpGo' && item.publishedAt === '2026-10-27' && item.thumbnailUrl === 'https://i.ytimg.com/vi/uJqaGLmZpGo/hqdefault.jpg'), 'Warner Bros. trailer must have exact video ID, publication date and matching thumbnail');
assert.ok(CINEMA_ITEMS.filter((item) => item.section === 'trailers').every((item) => item.trailerVideoId && item.thumbnailUrl?.includes(`/vi/${item.trailerVideoId}/`) && item.publishedAt), 'every trailer item must have a verified video, matching thumbnail and publication date');

assert.ok(ARAB_ANIMATION_PLAYLIST_DIRECTORIES.some((source) => source.id === 'sami-amateur-scientist-ar' && source.searchOnly === true), 'Sami search-only directory must remain in the animation directory, not the playable documentary catalogue');
assert.ok(DOCUMENTARY_ITEMS.every((item) => item.sourceId && item.categoryIds?.length), 'every documentary item must have a publisher and documentary category metadata');

assert.equal(new Set(DOCUMENTARY_ITEMS.map((item) => item.id)).size, DOCUMENTARY_ITEMS.length, 'documentary item IDs must be unique');

assert.ok(DOCUMENTARY_ITEMS.every((item) => item.categoryIds.every((id) => DOCUMENTARY_CATEGORIES.some((category) => category.id === id))), 'all documentary category tags must map to the six visible categories');
