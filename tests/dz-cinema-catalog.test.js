import { DOCUMENTARY_ITEMS, DOCUMENTARY_PLAYLIST_DIRECTORIES, DOCUMENTARY_SOURCES } from '../src/lib/dz-cinema-documentary.js';
import assert from 'node:assert/strict';
import { CINEMA_ITEMS, CINEMA_SECTIONS, CINEMA_SOURCES, CINEMA_TRAILER_PUBLISHERS, getCinemaSource, searchCinemaItems } from '../src/lib/dz-cinema-catalog.js';

assert.equal(new Set(CINEMA_ITEMS.filter((item) => item.videoId).map((item) => item.videoId)).size, CINEMA_ITEMS.filter((item) => item.videoId).length, 'the main catalogue must not repeat the same YouTube video ID');
assert.equal(CINEMA_ITEMS.length, 142, 'the visible library should include unique verified videos, documentary entries and indexed playlists');
assert.ok(CINEMA_ITEMS.every((item) => item.videoId ? Boolean(item.thumbnailUrl && item.officialUrl === `https://www.youtube.com/watch?v=${item.videoId}` && item.thumbnailUrl === `https://i.ytimg.com/vi/${item.videoId}/hqdefault.jpg`) : Boolean(item.playlistId && item.posterUrl && item.officialUrl === `https://www.youtube.com/playlist?list=${item.playlistId}`)), 'every visible title must have either an exact publisher video with matching thumbnail or an exact playlist ID with matching poster');
assert.ok(CINEMA_ITEMS.every((item) => getCinemaSource(item.sourceId)), 'every title must point to a known publisher source');
assert.ok(CINEMA_ITEMS.every((item) => !('playUrl' in item)), 'catalogue entries must not imply unverified playable streams');
assert.equal(CINEMA_ITEMS.some((item) => item.sourceId === 'blender'), false, 'Blender titles must not be included');
assert.equal(CINEMA_SOURCES.some((source) => source.id === 'blender'), false, 'Blender must not appear in sources');
assert.equal(CINEMA_TRAILER_PUBLISHERS.some((source) => source.id === 'blender-studio'), false, 'Blender must not appear in trailer publishers');
assert.ok(CINEMA_SECTIONS.some((section) => section.id === 'animation-ar'), 'Arabic-dubbed animation section must exist');
assert.ok(CINEMA_ITEMS.some((item) => item.section === 'animation-ar'), 'Arabic animation section must contain actual playable publisher entries');
assert.ok(CINEMA_ITEMS.some((item) => item.section === 'animation'), 'general animation section must contain actual publisher entries');
assert.ok(CINEMA_ITEMS.some((item) => item.section === 'documentary'), 'documentary section must contain actual publisher entries');
assert.ok(CINEMA_ITEMS.some((item) => item.id === 'spacetoon-calimero-ar' && item.videoId === '8EUAg8A8HdY'), 'Spacetoon Calimero must have exact publisher video');
assert.ok(CINEMA_ITEMS.some((item) => item.id === 'regular-show-lost-tapes-cleaning-house-ar' && item.videoId === 'DTmvQFVw68I' && item.sourceId === 'cartoon-network-mena' && item.section === 'animation-ar'), 'Regular Show Arabic episode must use exact Cartoon Network MENA publisher video');
assert.ok(CINEMA_ITEMS.some((item) => item.id === 'regular-show-lost-tapes-repair-party-ar' && item.videoId === 'JcvOaWtbPiU' && item.sourceId === 'cartoon-network-mena' && item.section === 'animation-ar'), 'Regular Show Arabic special must use exact Cartoon Network MENA publisher video');
assert.ok(CINEMA_ITEMS.some((item) => item.id === 'tom-jerry-warner-classics-vol1' && item.videoId === 'j-88jrkyszQ' && item.sourceId === 'warner-classics' && item.thumbnailUrl === 'https://i.ytimg.com/vi/j-88jrkyszQ/hqdefault.jpg'), 'tom-jerry-warner-classics-vol1 must use its exact official video and matching thumbnail');
assert.ok(CINEMA_ITEMS.some((item) => item.id === 'tom-jerry-warner-classics-vol32' && item.videoId === '8kk4Glh6bKY' && item.sourceId === 'warner-classics' && item.thumbnailUrl === 'https://i.ytimg.com/vi/8kk4Glh6bKY/hqdefault.jpg'), 'tom-jerry-warner-classics-vol32 must use its exact official video and matching thumbnail');
assert.ok(CINEMA_ITEMS.some((item) => item.id === 'tom-jerry-warner-halloween-mega' && item.videoId === 'A8jpLkXDXOk' && item.sourceId === 'warner-classics' && item.thumbnailUrl === 'https://i.ytimg.com/vi/A8jpLkXDXOk/hqdefault.jpg'), 'tom-jerry-warner-halloween-mega must use its exact official video and matching thumbnail');
assert.ok(CINEMA_ITEMS.some((item) => item.id === 'tom-jerry-wb-fullscreen-classics' && item.videoId === 't0Q2otsqC4I' && item.sourceId === 'wb-kids' && item.thumbnailUrl === 'https://i.ytimg.com/vi/t0Q2otsqC4I/hqdefault.jpg'), 'tom-jerry-wb-fullscreen-classics must use its exact official video and matching thumbnail');
assert.ok(CINEMA_ITEMS.some((item) => item.id === 'tom-jerry-gokko-seasons-1-3-part5' && item.videoId === 'kZCqU7m8Y0Y' && item.sourceId === 'wb-kids' && item.thumbnailUrl === 'https://i.ytimg.com/vi/kZCqU7m8Y0Y/hqdefault.jpg'), 'tom-jerry-gokko-seasons-1-3-part5 must use its exact official video and matching thumbnail');
assert.ok(CINEMA_ITEMS.some((item) => item.id === 'tom-jerry-gokko-spooky-season' && item.videoId === 'LwtrMPCg3J8' && item.sourceId === 'wb-kids' && item.thumbnailUrl === 'https://i.ytimg.com/vi/LwtrMPCg3J8/hqdefault.jpg'), 'tom-jerry-gokko-spooky-season must use its exact official video and matching thumbnail');
assert.ok(CINEMA_ITEMS.some((item) => item.id === 'tom-jerry-gokko-mid-autumn' && item.videoId === '1D2ttpeuXX4' && item.sourceId === 'wb-kids' && item.thumbnailUrl === 'https://i.ytimg.com/vi/1D2ttpeuXX4/hqdefault.jpg'), 'tom-jerry-gokko-mid-autumn must use its exact official video and matching thumbnail');
assert.ok(CINEMA_ITEMS.some((item) => item.id === 'tom-jerry-classic-halloween-tricks' && item.videoId === 'tXJTvvmcI9A' && item.sourceId === 'wb-kids' && item.thumbnailUrl === 'https://i.ytimg.com/vi/tXJTvvmcI9A/hqdefault.jpg'), 'tom-jerry-classic-halloween-tricks must use its exact official video and matching thumbnail');
assert.ok(CINEMA_ITEMS.some((item) => item.id === 'tom-jerry-fall-frenzy' && item.videoId === '4-QrivV_sw0' && item.sourceId === 'wb-kids' && item.thumbnailUrl === 'https://i.ytimg.com/vi/4-QrivV_sw0/hqdefault.jpg'), 'tom-jerry-fall-frenzy must use its exact official video and matching thumbnail');
assert.ok(CINEMA_ITEMS.some((item) => item.id === 'tom-jerry-spooky-fun' && item.videoId === '883reT1MQ8w' && item.sourceId === 'wb-kids' && item.thumbnailUrl === 'https://i.ytimg.com/vi/883reT1MQ8w/hqdefault.jpg'), 'tom-jerry-spooky-fun must use its exact official video and matching thumbnail');
assert.equal(getCinemaSource('warner-classics')?.url, 'https://www.youtube.com/@warnerbrosclassics', 'Warner Classics must resolve to its official channel');
assert.ok(CINEMA_ITEMS.some((item) => item.id === 'tom-jerry-doctor-jerry-classic' && item.videoId === 'HJFxTsX0Ok0' && item.sourceId === 'wb-kids' && item.thumbnailUrl === 'https://i.ytimg.com/vi/HJFxTsX0Ok0/hqdefault.jpg'), 'Doctor Jerry in the House must use the exact WB Kids video and thumbnail');
assert.ok(CINEMA_ITEMS.some((item) => item.id === 'tom-jerry-tales-terrifying-special' && item.videoId === 'ugZMQUnfqss' && item.sourceId === 'wb-kids' && item.thumbnailUrl === 'https://i.ytimg.com/vi/ugZMQUnfqss/hqdefault.jpg'), 'Tom and Jerry Tales special must use the exact WB Kids video and thumbnail');
assert.ok(CINEMA_ITEMS.some((item) => item.id === 'tom-jerry-show-seasons-1-4-marathon' && item.videoId === 'm1juNRRnU2o' && item.sourceId === 'wb-kids'), 'Tom and Jerry Show seasons 1-4 marathon must use exact WB Kids video');
assert.ok(CINEMA_ITEMS.some((item) => item.id === 'tom-jerry-gokko-pumpkin-spice' && item.videoId === 'NFPo9SRS5hI' && item.sourceId === 'wb-kids'), 'Tom and Jerry Gokko compilation must use exact WB Kids video');
assert.ok(CINEMA_ITEMS.some((item) => item.id === 'spacetoon-katuri-compilation' && item.videoId === 'IY7cSDUluSY' && item.sourceId === 'spacetoon' && item.language === 'العربية — دبلجة'), 'Katuri compilation must use the exact official Spacetoon Arabic video');
assert.ok(CINEMA_ITEMS.some((item) => item.id === 'tom-jerry-85-years-compilation' && item.videoId === '695GrfOHN6o' && item.sourceId === 'wb-kids' && item.language === 'الإنجليزية'), 'Tom and Jerry compilation must use the exact WB Kids publisher video');
assert.ok(CINEMA_ITEMS.some((item) => item.id === 'pink-panther-in-season-compilation' && item.videoId === 'C_IwmjYZnnk' && item.sourceId === 'pink-panther'), 'Pink Panther compilation must use the exact official publisher video');

assert.ok(CINEMA_ITEMS.some((item) => item.id === 'aljazeera-patagonia-desert-coast' && item.videoId === 'HZDhfJavoJo' && item.sourceId === 'aljazeera-doc'), 'Al Jazeera Patagonia documentary must be in the main catalogue');
assert.ok(CINEMA_ITEMS.some((item) => item.id === 'dw-human-mystery' && item.videoId === 'R3hXx-OveYI' && item.sourceId === 'dw-doc-ar'), 'DW Arabic human mystery documentary must be in the main catalogue');
assert.ok(CINEMA_ITEMS.some((item) => item.id === 'dw-space-power' && item.videoId === 'GC7w_HFW64I'), 'DW documentary must have exact publisher video');
assert.ok(CINEMA_ITEMS.some((item) => item.id === 'aljazeera-last-half-hour-syria' && item.videoId === '2J1aMpvqfrw'), 'Al Jazeera documentary must have exact publisher video');
for (const id of ['spacetoon-slugterra-full-stream','spacetoon-hani-tiger-garden','spacetoon-saud-rescue-s2e1','spacetoon-adventure-palace-s6e7','spacetoon-adventure-palace-s6e8','spacetoon-saud-rescue-episode8']) assert.ok(CINEMA_ITEMS.some((item) => item.id === id && item.sourceId === 'spacetoon' && item.section === 'animation-ar'), `${id} must be an exact Spacetoon animation item`);
assert.ok(CINEMA_ITEMS.some((item) => item.id === 'wb-kids-tom-jerry-looney-full-episodes' && item.videoId === 'Yijgc5ShFws' && item.sourceId === 'wb-kids'), 'WB Kids full-episode compilation must be present');
for (const [id, videoId] of [['majid-zakia-toy-shop-ar', 'x2s2lgMs6II'], ['majid-fateen-balls-ar', '8NoBhui-Lx4'], ['cn-ben10-classic-ar', 'TMIzM9oIZjE'], ['cn-ben10-ar', 'CqnTLtJN0_8']]) assert.ok(CINEMA_ITEMS.some((item) => item.id === id && item.videoId === videoId), `${id} must use its exact official video`);
assert.equal(searchCinemaItems('كاليميرو').some((item) => item.id === 'spacetoon-calimero-ar'), true);
assert.equal(searchCinemaItems('غير موجود').length, 0);
assert.equal(getCinemaSource('unknown'), null);
assert.ok(CINEMA_TRAILER_PUBLISHERS.length >= 10);
assert.ok(CINEMA_SOURCES.length >= 8);
assert.ok(CINEMA_ITEMS.some((item) => item.id === 'aljazeera-tiktok-rise' && item.videoId === '3DuMaOvjKOc' && item.sourceId === 'aljazeera-doc'), 'aljazeera-tiktok-rise must be in the main catalogue');
assert.ok(CINEMA_ITEMS.some((item) => item.id === 'aljazeera-sakiet-sidi-youssef' && item.videoId === 'E9yj7pCIdY0' && item.sourceId === 'aljazeera-doc'), 'aljazeera-sakiet-sidi-youssef must be in the main catalogue');
assert.ok(CINEMA_ITEMS.some((item) => item.id === 'aljazeera-photographer-algerian-revolution' && item.videoId === 'rmXwduNTh_E' && item.sourceId === 'aljazeera-doc'), 'aljazeera-photographer-algerian-revolution must be in the main catalogue');
assert.ok(CINEMA_ITEMS.some((item) => item.id === 'dw-sudan-war-displacement' && item.videoId === 'A5tSj1BJVvA' && item.sourceId === 'dw-doc-ar'), 'dw-sudan-war-displacement must be in the main catalogue');
assert.ok(CINEMA_ITEMS.some((item) => item.id === 'aljazeera-storms-young-wildlife' && item.videoId === 'gZJEKGXrgPI' && item.sourceId === 'aljazeera-doc'), 'aljazeera-storms-young-wildlife in main catalogue');
assert.ok(CINEMA_ITEMS.some((item) => item.id === 'aljazeera-normandy-landing' && item.videoId === 'CNEB6Xmwyzc' && item.sourceId === 'aljazeera-doc'), 'aljazeera-normandy-landing in main catalogue');
assert.ok(CINEMA_ITEMS.some((item) => item.id === 'aljazeera-tanks-eastern-front' && item.videoId === 'OQRN9oeF6pk' && item.sourceId === 'aljazeera-doc'), 'aljazeera-tanks-eastern-front in main catalogue');
assert.ok(CINEMA_ITEMS.some((item) => item.id === 'aljazeera-bashir-ibrahimi-part-one' && item.videoId === '1kcsp88gvh4' && item.sourceId === 'aljazeera-doc'), 'aljazeera-bashir-ibrahimi-part-one in main catalogue');
assert.ok(CINEMA_ITEMS.some((item) => item.id === 'natgeo-river-jaguar' && item.videoId === 'UtWvmuBaaP4' && item.sourceId === 'natgeo-abu-dhabi'), 'natgeo-river-jaguar in main catalogue');
assert.ok(CINEMA_ITEMS.some((item) => item.id === 'natgeo-ghost-snake-hunt' && item.videoId === 'O3DuNvUD2wA' && item.sourceId === 'natgeo-abu-dhabi'), 'natgeo-ghost-snake-hunt in main catalogue');
assert.ok(CINEMA_ITEMS.some((item) => item.id === 'natgeo-desert-lions' && item.videoId === 'PMKSYo9dk6c' && item.sourceId === 'natgeo-abu-dhabi'), 'natgeo-desert-lions in main catalogue');
assert.ok(CINEMA_ITEMS.some((item) => item.id === 'natgeo-submarine-raiders' && item.videoId === 'aR8PCZpeoaA' && item.sourceId === 'natgeo-abu-dhabi'), 'natgeo-submarine-raiders in main catalogue');
assert.ok(CINEMA_ITEMS.some((item) => item.id === 'aljazeera-moriscos-roots' && item.videoId === 'lWcSRzyByms'), 'aljazeera-moriscos-roots in main catalogue');
assert.ok(CINEMA_ITEMS.some((item) => item.id === 'aljazeera-tanks-french-doctrine' && item.videoId === '0MAqmiMfFNA'), 'aljazeera-tanks-french-doctrine in main catalogue');
assert.ok(CINEMA_ITEMS.some((item) => item.id === 'natgeo-ufo-scientists-edge' && item.videoId === 'gf7xFPZSrVE'), 'natgeo-ufo-scientists-edge in main catalogue');

assert.ok(DOCUMENTARY_ITEMS.some((item) => item.id === 'asharq-daxing-airport-engineering' && item.videoId === 'ZqaxBQ_SPkw' && item.sourceId === 'asharq-documentary' && item.duration === '51:39'), 'Asharq Daxing airport documentary must use the exact official video and duration');
assert.ok(DOCUMENTARY_ITEMS.some((item) => item.id === 'daheeh-history-of-astronomy' && item.videoId === 'ul2BmQM1XA4' && item.sourceId === 'daheeh-new-media-academy' && item.duration === '23:39'), 'Daheeh history of astronomy must use the exact official video and duration');
assert.ok(DOCUMENTARY_ITEMS.some((item) => item.id === 'daheeh-quantum-computer' && item.videoId === 'XMrTrxP6ZnQ' && item.sourceId === 'daheeh-new-media-academy' && item.duration === '26:39'), 'Daheeh quantum computer episode must use its exact official video');
assert.ok(DOCUMENTARY_ITEMS.some((item) => item.id === 'daheeh-end-of-cold-war' && item.videoId === 'YrDrtS4bnhI' && item.sourceId === 'daheeh-new-media-academy' && item.duration === '18:12'), 'Daheeh end of the Cold War episode must use the exact official video and duration');


const documentaryVideoIds = DOCUMENTARY_ITEMS.map((item) => item.videoId);
assert.equal(new Set(documentaryVideoIds).size, documentaryVideoIds.length, 'documentary catalogue must not contain duplicate video IDs');
assert.ok(DOCUMENTARY_ITEMS.some((item) => item.id === 'daheeh-aids' && item.videoId === 'uuy4Qs873mE' && item.sourceId === 'daheeh-new-media-academy' && item.duration === '24:20'), 'الدحيح | الإيدز must use its exact official video and verified duration');
assert.ok(DOCUMENTARY_ITEMS.some((item) => item.id === 'daheeh-we-love-to-fight' && item.videoId === 'o0D338ZgGzA' && item.sourceId === 'daheeh-new-media-academy' && item.duration === '16:51'), 'الدحيح | بنحب نحارب must use its exact official video and verified duration');
assert.ok(DOCUMENTARY_ITEMS.some((item) => item.id === 'daheeh-human-beats-cheetah' && item.videoId === 'B6JdDNN0soU' && item.sourceId === 'daheeh-new-media-academy' && item.duration === '20:46'), 'الدحيح | الإنسان يمكنه الفوز على الفهد must use its exact official video and verified duration');
assert.ok(DOCUMENTARY_ITEMS.some((item) => item.id === 'daheeh-viruses' && item.videoId === 'dbPotaUWC08' && item.sourceId === 'daheeh-new-media-academy' && item.duration === '23:04'), 'الدحيح | الفيروسات must use its exact official video and verified duration');
assert.ok(DOCUMENTARY_ITEMS.some((item) => item.id === 'daheeh-womens-pain' && item.videoId === 'V_SwWCz5-8E' && item.sourceId === 'daheeh-new-media-academy' && item.duration === '14:56'), 'الدحيح | وجع البنات must use its exact official video and verified duration');
assert.ok(DOCUMENTARY_ITEMS.some((item) => item.id === 'daheeh-focus-on-the-game' && item.videoId === 'R6Z1a8tkX-U' && item.sourceId === 'daheeh-new-media-academy' && item.duration === '18:52'), 'الدحيح | ركز في اللعب must use its exact official video and verified duration');
assert.ok(DOCUMENTARY_ITEMS.some((item) => item.id === 'daheeh-cold-war' && item.videoId === 'xXvU3Dr554Y' && item.sourceId === 'daheeh-new-media-academy' && item.duration === '27:24'), 'الدحيح | الحرب الباردة must use its exact official video and verified duration');
assert.ok(DOCUMENTARY_ITEMS.some((item) => item.id === 'daheeh-pride-of-arabs' && item.videoId === '0gxgHRda7Do' && item.sourceId === 'daheeh-new-media-academy' && item.duration === '21:36'), 'الدحيح | فخر العرب must use its exact official video and verified duration');
assert.ok(DOCUMENTARY_ITEMS.some((item) => item.id === 'daheeh-greatest-physics-experiment' && item.videoId === 'gPJhjnnBNAs' && item.sourceId === 'daheeh-new-media-academy' && item.duration === '23:36'), 'الدحيح | أعظم تجربة في الفيزياء must use its exact official video and verified duration');
assert.ok(DOCUMENTARY_ITEMS.some((item) => item.id === 'daheeh-upper-egypt-serial-killer' && item.videoId === 'bVnoFtZH5iI' && item.sourceId === 'daheeh-new-media-academy' && item.duration === '19:41'), 'الدحيح | سفاح الصعيد must use its exact official video and verified duration');
assert.ok(DOCUMENTARY_ITEMS.some((item) => item.id === 'daheeh-charlie-chaplin' && item.videoId === '2GWf-doE-Gg' && item.sourceId === 'daheeh-new-media-academy' && item.duration === '28:36'), 'الدحيح | تشارلي شابلن must use its exact official video and verified duration');
assert.ok(DOCUMENTARY_ITEMS.some((item) => item.id === 'daheeh-drug-state' && item.videoId === 'gJJDkVFQf8s' && item.sourceId === 'daheeh-new-media-academy' && item.duration === '23:59'), 'الدحيح | دولة المخدرات must use its exact official video and verified duration');
assert.ok(DOCUMENTARY_ITEMS.some((item) => item.id === 'daheeh-mcdonalds' && item.videoId === 'ch7nwiRd7UA' && item.sourceId === 'daheeh-new-media-academy' && item.duration === '27:33'), 'الدحيح | ماكدونالدز must use its exact official video and verified duration');
assert.ok(DOCUMENTARY_ITEMS.some((item) => item.id === 'daheeh-car-engineering' && item.videoId === 'Za9EEd2bWlY' && item.sourceId === 'daheeh-new-media-academy' && item.duration === '20:28'), 'الدحيح | هندسة السيارات must use its exact official video and verified duration');
assert.ok(DOCUMENTARY_ITEMS.some((item) => item.id === 'daheeh-marital-conflicts' && item.videoId === 'lR8SHxBFmC0' && item.sourceId === 'daheeh-new-media-academy' && item.duration === '22:36'), 'الدحيح | خناقات المتجوزين must use its exact official video and verified duration');
assert.ok(DOCUMENTARY_ITEMS.some((item) => item.id === 'daheeh-facebook-court' && item.videoId === 'FXBdC9glLn8' && item.sourceId === 'daheeh-new-media-academy' && item.duration === '20:32'), 'الدحيح | محكمة الفيسبوك must use its exact official video and verified duration');
assert.ok(DOCUMENTARY_ITEMS.some((item) => item.id === 'daheeh-translation' && item.videoId === 'MYANNltgLbk' && item.sourceId === 'daheeh-new-media-academy' && item.duration === '21:53'), 'الدحيح | الترجمة must use its exact official video and verified duration');
assert.ok(DOCUMENTARY_ITEMS.some((item) => item.id === 'daheeh-medical-architecture' && item.videoId === 'Y27q4vAvfy4' && item.sourceId === 'daheeh-new-media-academy' && item.duration === '16:12'), 'الدحيح | هندسة العمارة الطبية must use its exact official video and verified duration');
assert.ok(DOCUMENTARY_ITEMS.some((item) => item.id === 'daheeh-socks' && item.videoId === 'QhmzdMoi96A' && item.sourceId === 'daheeh-new-media-academy' && item.duration === '18:30'), 'الدحيح | الشرابات must use its exact official video and verified duration');
assert.ok(DOCUMENTARY_ITEMS.some((item) => item.id === 'daheeh-migraine' && item.videoId === 'gAgan7hxEOA' && item.sourceId === 'daheeh-new-media-academy' && item.duration === '18:43'), 'الدحيح | الصداع النصفي must use its exact official video and verified duration');
assert.ok(DOCUMENTARY_ITEMS.some((item) => item.id === 'daheeh-war-therapy' && item.videoId === 'kKWy6cO-Je0' && item.sourceId === 'daheeh-new-media-academy' && item.duration === '14:48'), 'الدحيح | العلاج بالحرب must use its exact official video and verified duration');
console.log('DZ VISION verified media catalogue tests passed');
assert.ok(CINEMA_ITEMS.some((item) => item.id === 'aljazeera-crime-forest-episode-4' && item.videoId === 'v4K23QYuC-E' && item.thumbnailUrl === 'https://i.ytimg.com/vi/v4K23QYuC-E/hqdefault.jpg'), 'Al Jazeera forest crime documentary must use exact publisher video and thumbnail');
assert.ok(CINEMA_ITEMS.some((item) => item.id === 'natgeo-night-of-living-dead' && item.videoId === 'Ja4bpdR1Luo' && item.thumbnailUrl === 'https://i.ytimg.com/vi/Ja4bpdR1Luo/hqdefault.jpg'), 'Nat Geo night documentary must use exact publisher video and thumbnail');

assert.ok(CINEMA_ITEMS.some((item) => item.id === 'natgeo-aircraft-flew-too-high' && item.videoId === 'k-Mf4_R4tmE' && item.thumbnailUrl === 'https://i.ytimg.com/vi/k-Mf4_R4tmE/hqdefault.jpg'), 'Nat Geo aircraft investigation must use exact official video and thumbnail');
assert.ok(CINEMA_ITEMS.some((item) => item.id === 'natgeo-ufo-witnesses' && item.videoId === 'BsKEcV7cFOc' && item.thumbnailUrl === 'https://i.ytimg.com/vi/BsKEcV7cFOc/hqdefault.jpg'), 'Nat Geo UFO witnesses episode must use exact official video and thumbnail');


assert.ok(CINEMA_ITEMS.some((item) => item.id === 'natgeo-kathmandu-crash-investigation' && item.videoId === 'yQ-v7ItXdBM' && item.thumbnailUrl === 'https://i.ytimg.com/vi/yQ-v7ItXdBM/hqdefault.jpg'), 'Nat Geo Kathmandu investigation must use exact official video and thumbnail');
assert.ok(CINEMA_ITEMS.some((item) => item.id === 'natgeo-flight-corridor-turbulence' && item.videoId === 'qjrP6A5qvLw' && item.thumbnailUrl === 'https://i.ytimg.com/vi/qjrP6A5qvLw/hqdefault.jpg'), 'Nat Geo flight corridor episode must use exact official video and thumbnail');

assert.ok(CINEMA_SECTIONS.some((section) => section.id === 'creators-ar' && section.label === 'المدوّنون العرب'), 'Arab creators must have a dedicated navigation section');

assert.ok(CINEMA_ITEMS.some((item) => item.id === 'voltron-force-playlist' && item.playlistId === 'PLUawYlBAqf5M' && item.seriesId === 'voltron-force' && item.section === 'animation-ar' && item.posterUrl), 'فولترون فورس | Voltron Force Series must be indexed as an embedded playlist with matching artwork');
assert.ok(CINEMA_ITEMS.some((item) => item.id === 'grendizer-ar-complete-playlist' && item.playlistId === 'PLThi5OGrBkHgH4PfeRIfXierKTf4V0ruR' && item.seriesId === 'grendizer-1975' && item.section === 'animation-ar' && item.posterUrl), 'جرانديزر | قائمة كل الحلقات must be indexed as an embedded playlist with matching artwork');
assert.ok(CINEMA_ITEMS.some((item) => item.id === 'grendizer-ufo-robot-playlist' && item.playlistId === 'PLK6bpu_4c1dXk8xLkFyD9OZopqqpbPVx1' && item.seriesId === 'grendizer-1975' && item.section === 'animation-ar' && item.posterUrl), 'UFO Robot Grendizer | جريندايزر must be indexed as an embedded playlist with matching artwork');
assert.ok(CINEMA_ITEMS.some((item) => item.id === 'jonker-arabic-playlist' && item.playlistId === 'PLg18i8BkU_hMWSlx9F4CNRCaWFb8fUuzV' && item.seriesId === 'astroganger-jonker' && item.section === 'animation-ar' && item.posterUrl), 'جونكر | غزاة من الفضاء — مدبلج عربي must be indexed as an embedded playlist with matching artwork');
assert.ok(CINEMA_ITEMS.some((item) => item.id === 'jonker-qatar-tv-playlist' && item.playlistId === 'PLjl_YBGtKzip72xyRiNy5FeRyAElA-k0o' && item.seriesId === 'astroganger-jonker' && item.section === 'animation-ar' && item.posterUrl), 'جونكر | غزاة من الفضاء — تلفزيون قطر must be indexed as an embedded playlist with matching artwork');
assert.ok(CINEMA_ITEMS.some((item) => item.id === 'tiger-mask-ar-playlist' && item.playlistId === 'PLlfEx5cnUy_ccFMb1WgP_r3ZkVcf35M9t' && item.seriesId === 'tiger-mask-ar' && item.section === 'animation-ar' && item.posterUrl), 'النمر المقنع | قائمة الحلقات must be indexed as an embedded playlist with matching artwork');
assert.ok(CINEMA_ITEMS.some((item) => item.id === 'adnan-and-lina-full-playlist' && item.playlistId === 'PLDwLWSTtcqGH0FNgqnNlFuKJOZZTltE0y' && item.seriesId === 'adnan-and-lina-ar' && item.section === 'animation-ar' && item.posterUrl), 'عدنان ولينا | القصة الكاملة must be indexed as an embedded playlist with matching artwork');
assert.ok(CINEMA_ITEMS.some((item) => item.id === 'treasure-island-ar-playlist' && item.playlistId === 'PLDwLWSTtcqGGFyMme9qYZJxlaDvKlnrRY' && item.seriesId === 'treasure-island-ar' && item.section === 'animation-ar' && item.posterUrl), 'جزيرة الكنز | القصة الكاملة must be indexed as an embedded playlist with matching artwork');
assert.ok(CINEMA_ITEMS.some((item) => item.id === 'spacetoon-romeo-ep1' && item.videoId === '3eS7JevK3Dk' && item.sourceId === 'spacetoon' && item.section === 'animation-ar'), 'Spacetoon Romeo episode 1 must use the verified official video');
assert.ok(CINEMA_ITEMS.some((item) => item.id === 'spacetoon-romeo-ep2' && item.videoId === 'Iont5G3Yv6o' && item.sourceId === 'spacetoon' && item.section === 'animation-ar'), 'Spacetoon Romeo episode 2 must use the verified official video');
const romeoEpisodes = CINEMA_ITEMS.filter((item) => item.seriesId === 'romeo-and-black-brothers').sort((a, b) => a.episodeNumber - b.episodeNumber);
assert.deepEqual(romeoEpisodes.map((item) => item.episodeNumber), [1, 2], 'series episodes must carry stable playlist order metadata');
assert.ok(CINEMA_ITEMS.some((item) => item.id === 'spacetoon-adventure-palace-s6e7' && item.seriesId === 'adventure-palace' && item.episodeNumber === 7 && item.seasonNumber === 6), 'Adventure Palace season six episodes must be grouped and numbered');
assert.ok(CINEMA_ITEMS.some((item) => item.id === 'spacetoon-adventure-palace-s6e8' && item.seriesId === 'adventure-palace' && item.episodeNumber === 8 && item.seasonNumber === 6), 'Adventure Palace season six episodes must be grouped and numbered');
assert.ok(CINEMA_ITEMS.some((item) => item.id === 'spacetoon-red-haired-anne-ep1' && item.videoId === 'JMW6ks3HA40' && item.sourceId === 'spacetoon' && item.section === 'animation-ar'), 'Spacetoon Anne episode 1 must use the verified official video');

assert.ok(CINEMA_ITEMS.some((item) => item.id === 'trailer-how-to-train-dragon-2-2027' && item.videoId === 'M34P44nuRRc' && item.trailerVideoId === item.videoId), 'Universal official trailer must satisfy the exact video URL invariant');
assert.ok(CINEMA_ITEMS.some((item) => item.id === 'trailer-dune-part-three-2026' && item.videoId === 'uJqaGLmZpGo' && item.trailerVideoId === item.videoId), 'Warner official trailer must satisfy the exact video URL invariant');

assert.ok(CINEMA_ITEMS.some((item) => item.id === 'trailer-godzilla-x-kong-supernova-2027' && item.videoId === '7-H5jiGZeTM' && item.trailerVideoId === item.videoId && item.publishedAt === '2026-12-08'), 'Warner official Godzilla x Kong teaser must be catalogued exactly');
assert.ok(CINEMA_ITEMS.some((item) => item.id === 'trailer-spider-man-beyond-spider-verse-2027' && item.videoId === 'pDFKv81BxFU' && item.trailerVideoId === item.videoId && item.publishedAt === '2026-12-07'), 'Sony official Spider-Verse trailer must be catalogued exactly');

assert.equal(getCinemaSource('sony')?.name, 'Sony Pictures Entertainment', 'official trailer publishers must resolve as known cinema sources');
assert.equal(getCinemaSource('warner')?.sections.includes('trailers'), true, 'Warner trailer publisher must be typed as a trailer source');

assert.equal(getCinemaSource('asharq-documentary')?.name, 'الشرق الوثائقية | Asharq Documentary', 'documentary publishers must resolve as known catalogue sources');
assert.ok(CINEMA_ITEMS.some((item) => item.id === 'dw-arabic-forensic-science-ai' && item.videoId === 'b4xHD81Iolw'), 'DW forensic science documentary must be mirrored in the main catalogue');

const captainMajidPlaylist = CINEMA_ITEMS.find((item) => item.id === 'captain-majid-season1-playlist');
assert.equal(captainMajidPlaylist?.playlistId, 'PLZ-CdRG36aUQ4iZuv-Ki8-GmD0-uBhV98', 'Captain Majid must use the official season-one playlist');
assert.equal(captainMajidPlaylist?.sourceId, 'captain-majid-ar', 'Captain Majid playlist must resolve to its publisher channel');
assert.equal(captainMajidPlaylist?.thumbnailUrl, 'https://i.ytimg.com/vi/KsRSEMu6ljY/hqdefault.jpg', 'Captain Majid playlist must show the matching episode artwork');

const manahilPlaylist = CINEMA_ITEMS.find((item) => item.id === 'al-manahil-community-playlist');
assert.equal(manahilPlaylist?.playlistId, 'PL7IOjT4VB-I6dObd-KXvagIAdb5N9XYd5', 'Manahil community playlist must retain the discovered playlist ID');
assert.equal(manahilPlaylist?.sourceId, 'youtube-community-playlists', 'Manahil playlist must be disclosed as community-curated, not official');
assert.equal(manahilPlaylist?.thumbnailUrl, 'https://i.ytimg.com/vi/MD6__vdZ6Ms/hqdefault.jpg', 'Manahil playlist card must show matching video artwork');

assert.ok(CINEMA_ITEMS.some((item) => item.id === 'tiger-mask-ar-episode-3-community' && item.videoId === 'QIfFnK0UAhc' && item.seriesId === 'tiger-mask-ar' && item.episodeNumber === 3 && item.sourceId === 'youtube-community-playlists'), 'Tiger Mask episode 3 must be included as a community video');
assert.ok(CINEMA_ITEMS.some((item) => item.id === 'tiger-mask-ar-episode-9-community' && item.videoId === 'dyaRbMhoY6I' && item.seriesId === 'tiger-mask-ar' && item.episodeNumber === 9 && item.sourceId === 'youtube-community-playlists'), 'Tiger Mask episode 9 must be included as a community video');

assert.ok(CINEMA_ITEMS.some((item) => item.id === 'tiger-mask-ar-episode-33-community' && item.videoId === 'BYFt6GwVvNs' && item.seriesId === 'tiger-mask-ar' && item.episodeNumber === 33 && item.sourceId === 'youtube-community-playlists'), 'Tiger Mask episode 33 must be included as a community video');

assert.ok(CINEMA_ITEMS.some((item) => item.id === 'nils-ar-episode-1-community' && item.videoId === 'ObuDHdqEnWw' && item.seriesId === 'nils-ar' && item.episodeNumber === 1 && item.sourceId === 'youtube-community-playlists'), 'Nils episode 1 must be included as a community video');
assert.ok(CINEMA_ITEMS.some((item) => item.id === 'nils-ar-episode-3-community' && item.videoId === 'AKMZBDsUHGw' && item.seriesId === 'nils-ar' && item.episodeNumber === 3 && item.sourceId === 'youtube-community-playlists'), 'Nils episode 3 must be included as a community video');

assert.ok(CINEMA_ITEMS.some((item) => item.id === 'tomtom-green-garden-ep1-community' && item.videoId === 'v-d4Zk-zDSI' && item.seriesId === 'tomtom-green-garden' && item.episodeNumber === 1 && item.sourceId === 'youtube-community-playlists'), 'Tomtom episode 1 must be included as a community video');
assert.ok(CINEMA_ITEMS.some((item) => item.id === 'tomtom-green-garden-ep3-arasale' && item.videoId === 'G5yhxSQP7vw' && item.seriesId === 'tomtom-green-garden' && item.episodeNumber === 3 && item.sourceId === 'arasale-channel'), 'Tomtom episode 3 from Arasale must be catalogued and numbered');
assert.ok(CINEMA_ITEMS.some((item) => item.id === 'tomtom-green-garden-ep6-arasale' && item.videoId === 'LCl3U4PaBbU' && item.seriesId === 'tomtom-green-garden' && item.episodeNumber === 6 && item.sourceId === 'arasale-channel'), 'Tomtom episode 6 from Arasale must be catalogued and numbered');
assert.ok(CINEMA_ITEMS.some((item) => item.id === 'tomtom-green-garden-ep10-arasale' && item.videoId === 'WNAKPHHJ7qc' && item.seriesId === 'tomtom-green-garden' && item.episodeNumber === 10 && item.sourceId === 'arasale-channel'), 'Tomtom episode 10 from Arasale must be catalogued and numbered');
assert.ok(CINEMA_ITEMS.some((item) => item.id === 'tomtom-green-garden-ep33-arasale' && item.videoId === 'EeVz791R4z8' && item.seriesId === 'tomtom-green-garden' && item.episodeNumber === 33 && item.sourceId === 'arasale-channel'), 'Tomtom episode 33 from Arasale must be catalogued and numbered');
assert.equal(getCinemaSource('arasale-channel')?.url, 'https://www.youtube.com/@ArasaleChannel/playlists');

assert.ok(CINEMA_ITEMS.some((item) => item.id === 'dania-uncle-waheed-ep1-community' && item.videoId === '-nFpzuAcDLM' && item.seriesId === 'dania-uncle-waheed' && item.episodeNumber === 1 && item.sourceId === 'youtube-community-playlists'), 'Dania and Uncle Waheed episode 1 must be included as a community video');

assert.ok(CINEMA_ITEMS.some((item) => item.id === 'ask-lebiba-ep1-community' && item.videoId === 'VHpPJj4XS1Y' && item.seriesId === 'ask-lebiba' && item.episodeNumber === 1 && item.sourceId === 'youtube-community-playlists'), 'Ask Labiba episode 1 must be included as a community video');

assert.ok(CINEMA_ITEMS.some((item) => item.id === 'tom-jerry-classic-nibbles-dec2026' && item.videoId === '7YgGngG2aBQ' && item.seriesId === 'tom-and-jerry-classic' && item.sourceId === 'warner-classics' && item.thumbnailUrl === 'https://i.ytimg.com/vi/7YgGngG2aBQ/hqdefault.jpg'), 'Classic Nibbles compilation must use its exact official Warner Classics video and matching thumbnail');
assert.ok(CINEMA_ITEMS.some((item) => item.id === 'tom-jerry-holiday-classics-2026' && item.videoId === '5u52v31YnKU' && item.seriesId === 'tom-and-jerry-classic' && item.sourceId === 'wb-kids' && item.thumbnailUrl === 'https://i.ytimg.com/vi/5u52v31YnKU/hqdefault.jpg'), 'Holiday Classics compilation must use its exact official WB Kids video and matching thumbnail');
assert.ok(CINEMA_ITEMS.filter((item) => item.id.startsWith('tom-jerry-') || item.id.startsWith('wb-kids-tom-jerry-')).every((item) => item.seriesId === 'tom-and-jerry-classic'), 'all Tom and Jerry items from different official publishers must share one stable seriesId');

assert.ok(CINEMA_ITEMS.some((item) => item.id === 'tom-jerry-warner-vol50' && item.videoId === 'iSOBPFII0no' && item.seriesId === 'tom-and-jerry-classic' && item.sourceId === 'warner-classics'), 'Warner Classics Vol. 50 must use its exact official video');
assert.ok(CINEMA_ITEMS.some((item) => item.id === 'tom-jerry-warner-vol49' && item.videoId === 'hr8MJxHN4LE' && item.seriesId === 'tom-and-jerry-classic' && item.sourceId === 'warner-classics'), 'Warner Classics Vol. 49 must use its exact official video');
assert.ok(CINEMA_ITEMS.some((item) => item.id === 'tom-jerry-warner-vol48' && item.videoId === 'qDm3SaNjJdE' && item.seriesId === 'tom-and-jerry-classic' && item.sourceId === 'warner-classics'), 'Warner Classics Vol. 48 must use its exact official video');
assert.ok(CINEMA_ITEMS.some((item) => item.id === 'tom-jerry-warner-vol47' && item.videoId === 'riZ-WualjYA' && item.seriesId === 'tom-and-jerry-classic' && item.sourceId === 'warner-classics'), 'Warner Classics Vol. 47 must use its exact official video');
assert.ok(CINEMA_ITEMS.some((item) => item.id === 'tom-jerry-warner-vol46' && item.videoId === 'IeMA6HpU7HQ' && item.seriesId === 'tom-and-jerry-classic' && item.sourceId === 'warner-classics'), 'Warner Classics Vol. 46 must use its exact official video');
assert.ok(CINEMA_ITEMS.some((item) => item.id === 'tom-jerry-tall-in-the-trap-full' && item.videoId === 'NAjaOUbfCDs' && item.seriesId === 'tom-and-jerry-classic' && item.sourceId === 'warner-classics'), 'Tall in the Trap must use its exact official full episode');
assert.ok(CINEMA_ITEMS.some((item) => item.id === 'tom-jerry-quiet-please-full' && item.videoId === 'Gkysb_8N9os' && item.seriesId === 'tom-and-jerry-classic' && item.sourceId === 'warner-classics'), 'Quiet Please must use its exact official full episode');

assert.ok(DOCUMENTARY_SOURCES.some((source) => source.id === 'aljazeera-doc' && source.url === 'https://www.youtube.com/@aljazeeradocumentary'), 'Al Jazeera Documentary official source must be present');
assert.ok(DOCUMENTARY_SOURCES.some((source) => source.id === 'asharq-documentary' && source.url === 'https://www.youtube.com/@AsharqDoc'), 'Asharq Documentary official source must be present');
assert.ok(DOCUMENTARY_PLAYLIST_DIRECTORIES.some((entry) => entry.id === 'our-planet-hd-arabic-playlist' && entry.playlistsUrl === 'https://www.youtube.com/playlist?list=PL-RGV0tjvaHuir3GYoRRISteypul4aKnN'), 'the supplied Our Planet Arabic playlist must be indexed as a discovery directory');
assert.ok(DOCUMENTARY_PLAYLIST_DIRECTORIES.some((entry) => entry.id === 'aljazeera-doc-playlists'), 'Al Jazeera Documentary playlists must be indexed');
assert.ok(DOCUMENTARY_PLAYLIST_DIRECTORIES.some((entry) => entry.id === 'asharq-documentary-playlists'), 'Asharq Documentary playlists must be indexed');
assert.ok(DOCUMENTARY_ITEMS.some((item) => item.id === 'asharq-khaddam-hariri-memoirs' && item.videoId === 'Iakolpptiek' && item.sourceId === 'asharq-documentary' && item.duration === '47:01'), 'Asharq Khaddam episode must use exact publisher video and confirmed duration');
assert.ok(DOCUMENTARY_ITEMS.some((item) => item.id === 'asharq-khaddam-baath-power' && item.videoId === 'lgfO_9NDif4' && item.sourceId === 'asharq-documentary' && item.duration === '47:01'), 'Asharq Baath documentary must use exact publisher video and confirmed duration');
assert.ok(DOCUMENTARY_ITEMS.some((item) => item.id === 'aljazeera-last-half-hour-syria' && item.videoId === '2J1aMpvqfrw'), 'Al Jazeera last-half-hour documentary must remain catalogued');

assert.ok(DOCUMENTARY_SOURCES.some((source) => source.id === 'natgeo-abu-dhabi' && source.url === 'https://www.youtube.com/@natgeoabudhabime'), 'Nat Geo Abu Dhabi source must be present');
assert.ok(DOCUMENTARY_SOURCES.some((source) => source.id === 'dw-doc-ar' && source.url === 'https://www.youtube.com/@dwdocarabia'), 'DW Arabic documentary source must be present');
assert.ok(DOCUMENTARY_SOURCES.some((source) => source.id === 'rt-arabic-docs' && source.url === 'https://www.youtube.com/@RTArabicDoc'), 'RT Arabic documentary directory must use the supplied YouTube channel');
assert.ok(DOCUMENTARY_SOURCES.some((source) => source.id === 'al-arabiya-doc' && source.url === 'https://www.youtube.com/@AlArabiyaDoc'), 'Al Arabiya documentary directory must be present');
assert.ok(DOCUMENTARY_SOURCES.some((source) => source.id === 'bbc-news-arabic-docs' && source.url === 'https://www.youtube.com/@BBCNewsArabic'), 'BBC News Arabic documentary directory must be present');
assert.ok(DOCUMENTARY_SOURCES.some((source) => source.id === 'daheeh-new-media-academy' && source.url === 'https://www.youtube.com/@NewMedia_Life'), 'Al Daheeh science and knowledge directory must be present');
for (const id of ['natgeo-abu-dhabi-playlists','dw-arabic-documentary-playlists','aljazeera-doc-playlists','asharq-documentary-playlists','rt-arabic-documentary-playlists','al-arabiya-doc-playlists','bbc-news-arabic-documentaries','daheeh-documentary-playlists']) {
  assert.ok(DOCUMENTARY_PLAYLIST_DIRECTORIES.some((entry) => entry.id === id), `documentary playlist directory ${id} must be indexed`);
}

assert.ok(DOCUMENTARY_ITEMS.some((item) => item.id === 'asharq-khaddam-72-hours-succession' && item.videoId === 'jSs9kCSIbwc' && item.sourceId === 'asharq-documentary' && item.duration === '33:47'), 'Asharq Khaddam 72-hour succession documentary must use exact publisher video and confirmed duration');

assert.ok(DOCUMENTARY_ITEMS.some((item) => item.id === 'natgeo-dhafra-turtles-full-episode' && item.videoId === 'PsdPpQptNCM' && item.sourceId === 'natgeo-abu-dhabi' && item.duration === '41:23'), 'Nat Geo Dhafra turtles full episode must use exact publisher video and confirmed duration');

assert.ok(DOCUMENTARY_ITEMS.some((item) => item.id === 'asharq-khaddam-family-rule-syria' && item.videoId === 'G1cK63SOKgY' && item.sourceId === 'asharq-documentary' && item.duration === '44:45'), 'Asharq Khaddam family rule documentary must use exact video and duration');
assert.ok(DOCUMENTARY_ITEMS.some((item) => item.id === 'daheeh-boredom-science' && item.videoId === 'tLUqvthSY6s' && item.sourceId === 'daheeh-new-media-academy' && item.duration === '15:05'), 'Daheeh science episode must use exact official video and duration');
assert.equal(DOCUMENTARY_SOURCES.find((source) => source.id === 'daheeh-new-media-academy')?.url, 'https://www.youtube.com/@NewMedia_Life', 'Daheeh source must resolve to verified New Media Academy Life handle');