/** Additional user-submitted documentary playlists, deduplicated against the existing catalogue (2026-12-16). */
export const ADDITIONAL_DOCUMENTARY_PLAYLISTS = [["saddam-between-myth-reality","صدام حسين.. بين الأسطورة والواقع","PLfeY8xNQalOtzJlU5EjpXe1vLaQO9vXvN","aljazeera-doc","history"],["ancient-north-africa","تاريخ شمال أفريقيا القديم","PL8bUI2YkXVbAaCyqWZdMs1FqJGJWR6O1x","youtube-community-playlists","history"],["marine-secrets","أسرار الحياة البحرية","PLwO-vp9Tq_qHMcE7fz7VxSFQQWAGeSeZ2","youtube-community-playlists","animals"],["unknown-depths","أعماق مجهولة — أسرار عالم الحيوانات البحرية","PLaTK63Kg3iU4","youtube-community-playlists","animals"],["flight-investigations","رحلات بلا عودة: تحقيقات وألغاز كوارث الطيران","PLXJ2m8q0REiWaFhF_OEbr1-Do8poLV2FU","youtube-community-playlists","accidents"],["intelligence-files","ملفات المخابرات العالمية","PL-5BLU2NbPOmk28eLFq7SybfwZ2OZKRkm","youtube-community-playlists","crime"],["shadow-war-intelligence","وثائقيات المخابرات وحروب الظل والحرب الباردة","PLW65143AxFQw","youtube-community-playlists","crime"],["mystery-archive","أرشيف الغموض: قصص واقعية لم تُحك","PLWJAc5BGIse3pfhu9KQKYoWz1W-UPsac0","youtube-community-playlists","crime"],["edge-unknown","حافة المجهول مع جيمي تشين","PLaZg-cX28hcRjXfBRWtwTKU-p3JcAJxad","natgeo-abu-dhabi","exploration"],["ice-road-rescue","فريق إنقاذ الطرق الجليدية","PLaZg-cX28hcT1ttslILOh9PDD6WZXprzR","natgeo-abu-dhabi","exploration"],["arab-world-cup","العرب في كأس العالم","PLmrET10kAE959GdHvhy_Xar4qrmG7x5ZF","aljazeera-doc","sports"],["sports-doc-archive","أرشيف الأفلام الوثائقية الرياضية","PLmrET10kAE94G24xjWOLNfMPOj9nQVdL9","aljazeera-doc","sports"],["company-success-stories","قصص نجاح شركات — المخبر الاقتصادي","PLettntLzVfXtRfaEytR_IMNO_PPwcSXyb","youtube-community-playlists","economy"],["undercover-billionaire","الملياردير المتخفي","PLRCSMymrD3-34wcHOGltJjouQt4gwzpi4","youtube-community-playlists","economy"],["international-economy","الاقتصاد الدولي","PLsBpZpv83If-LLsmT_hh_sO7oUqnsaG9E","youtube-community-playlists","economy"]];
const PLAYLIST_ARTWORK = {
  "saddam-between-myth-reality": "https://dve-images.imggaming.com/original/p/2025/04/04/afx7rzZdfCpRvsS9IKesYokOCQQ5dNf2-1743780655093.jpg",
  "ancient-north-africa": "https://cdn.generationvoyage.fr/2023/07/ruines-de-lancienne-cite-de-Banasa-Maroc-755x604.jpeg",
  "marine-secrets": "https://media.ngalarabiya.com/store/archive/image/2021/4/30/150f8c3e-6962-4ab0-a438-8bd1eeb11b9d.jpg?format=jpg",
  "unknown-depths": "https://prod.static9.net.au/fs/d23a0b08-032e-4c61-a130-920c92f7db14",
  "flight-investigations": "https://sire-media-natgeo.techops.disn.io/generic/photogallery-photo/302/756582.custom.jpg",
  "intelligence-files": "https://assets-now.asharq.com/images/articles/1600x900/16-9/cfb2344d-0e28-4a5b-9b09-593d90c125be.jpg",
  "shadow-war-intelligence": "https://assets-now.asharq.com/images/articles/1600x900/16-9/05942745-89f6-4f0a-820d-03b8d2a107c3.jpg",
  "mystery-archive": "https://assets-now.asharq.com/images/articles/1600x900/16-9/cfb2344d-0e28-4a5b-9b09-593d90c125be.jpg",
  "edge-unknown": "https://www.laughingplace.com/uploads/2022/08/edge-of-the-unknown-with-jimmy-chin-nat-geo.jpeg",
  "ice-road-rescue": "https://pbs.twimg.com/media/HE_GaH8bsAA3Igu.jpg",
  "arab-world-cup": "https://www.aljazeera.net/wp-content/uploads/2022/05/%D8%A7%D9%84%D8%B9%D8%B1%D8%A8-%D9%81%D9%8A-%D9%83%D8%A3%D8%B3-1986-%D8%B5%D9%88%D8%B1.jpg",
  "sports-doc-archive": "https://www.aljazeera.net/wp-content/uploads/2022/05/%D8%A7%D9%84%D8%B9%D8%B1%D8%A8-%D9%81%D9%8A-%D9%83%D8%A3%D8%B3-1986-%D8%B5%D9%88%D8%B1.jpg",
  "company-success-stories": "https://pbs.twimg.com/amplify_video_thumb/2048415453777948672/img/vmAK-7Jb64OFfVH-.jpg",
  "undercover-billionaire": "https://assets-now.asharq.com/images/articles/1600x900/16-9-title/uONNa0J0SG_1751977958.jpg",
  "international-economy": "https://www.reali.co.il/wp-content/uploads/2017/04/%D7%94%D7%A9%D7%A7%D7%A2%D7%94-%D7%91%D7%A9%D7%95%D7%A7-%D7%94%D7%94%D7%95%D7%9F.jpg"
};
const PLAYLIST_SORT_ORDER = Object.fromEntries(ADDITIONAL_DOCUMENTARY_PLAYLISTS.map(([slug], index) => [slug, index + 1]));
export const ADDITIONAL_DOCUMENTARY_ITEMS = ADDITIONAL_DOCUMENTARY_PLAYLISTS.map(([slug, title, playlistId, sourceId, category]) => ({
  id: `playlist-20261216-${slug}`, title, section: 'documentary', categoryIds: [category], sourceId, thumbnailUrl: PLAYLIST_ARTWORK[slug], sortOrder: PLAYLIST_SORT_ORDER[slug],
  language: 'العربية أو حسب النسخة', duration: 'غير متحقق',
  officialUrl: `https://www.youtube.com/playlist?list=${playlistId}`, playlistId,
  playback: 'catalogue-only',
  description: 'قائمة تشغيل أرسلها المستخدم؛ فهرس اكتشاف يُفتح داخل مشغل DZ VISION. لم يتم التحقق بصورة مستقلة من هوية الناشر أو اكتمال القائمة أو حقوق العرض أو الإتاحة الجغرافية.',
  availability: 'قائمة مقدمة من المستخدم؛ يلزم التحقق من الناشر والتضمين والإتاحة الجغرافية.'
}));
export const ADDITIONAL_ANIMATION_PLAYLISTS = [
  {
    id: 'booba-official-playlist',
    title: 'بوبا — قائمة الحلقات الرسمية',
    originalTitle: 'Booba — Official Episodes Playlist',
    playlistId: 'PLwoShHTwFiwTqmtWu007oC6jZDm_hOjHx',
    section: 'kids',
    kind: 'رسوم متحركة للأطفال — قائمة رسمية',
    language: 'بدون حوار',
    sourceId: 'booba-official',
    description: 'قائمة الحلقات المرتبطة بالقناة الرسمية لبوبا. تُشغّل عبر مشغل YouTube المضمن، وتظل الإتاحة وإعدادات التضمين خاضعة للناشر والبلد.'
  },
  {
    id: 'classic-cartoon-songs-no-music',
    title: 'أناشيد الرسوم المتحركة القديمة بدون موسيقى',
    originalTitle: 'Classic Cartoon Songs — No Music',
    playlistId: 'PLyAUkAlOKmamPcQ_l9law7Xc61Y8DWlS0',
    section: 'animation',
    kind: 'أناشيد كرتونية — قائمة تشغيل',
    language: 'العربية',
    sourceId: 'youtube-community-playlists',
    description: 'قائمة أرسلها المستخدم. هوية الناشر وحقوق كل تسجيل غير مؤكدة؛ تُعرض من خلال مشغل YouTube الرسمي فقط.'
  },
  {
    id: 'shaqs-garage-playlist',
    title: 'كراج شاك أونيل',
    originalTitle: "Shaq's Garage",
    playlistId: 'PLLfAoM7bBTureX87_MyklkunTqi-D_hTf',
    section: 'kids',
    kind: 'رسوم متحركة للأطفال — قائمة تشغيل',
    language: 'حسب الفيديو',
    sourceId: 'youtube-community-playlists',
    description: 'قائمة أرسلها المستخدم لمسلسل Shaq’s Garage. المسلسل مرتبط باستوديو Kartoon Studios، لكن ناشر هذه القائمة لم يتم التحقق منه؛ التشغيل عبر YouTube المضمن فقط.'
  },
  {
    id: 'bel-sebastian-hd-playlist',
    title: 'مغامرات بيل وسيباستيان — كامل HD',
    originalTitle: 'Belle et Sébastien — Full HD Playlist',
    playlistId: 'PL8XovLToH9haVoUuKjEgndZCisJsx1w7V',
    section: 'animation',
    kind: 'مسلسل رسوم متحركة — قائمة تشغيل',
    language: 'العربية — حسب النسخة',
    sourceId: 'youtube-community-playlists',
    description: 'قائمة أرسلها المستخدم. لم يتم التحقق مستقلاً من اكتمال الحلقات أو هوية الناشر أو حقوق النسخة؛ تُشغّل عبر YouTube المضمن فقط.'
  },
  {
    id: 'zina-nahoul-playlist',
    title: 'زينة ونحول',
    originalTitle: 'Zina wa Nahoul',
    playlistId: 'PLzIiwca8jSLxElLmoQ0KKTYwmT2HdRLyb',
    section: 'animation',
    kind: 'رسوم متحركة كلاسيكية — قائمة تشغيل',
    language: 'العربية — حسب النسخة',
    sourceId: 'youtube-community-playlists',
    description: 'قائمة أرسلها المستخدم. لم يتم التحقق مستقلاً من اكتمال الحلقات أو هوية الناشر أو حقوق النسخة؛ تُشغّل عبر YouTube المضمن فقط.'
  }
];
export const ADDITIONAL_ANIMATION_ITEMS = ADDITIONAL_ANIMATION_PLAYLISTS.map((item, index) => ({
  id: item.id,
  title: item.title,
  originalTitle: item.originalTitle,
  section: item.section,
  kind: item.kind,
  language: item.language,
  sourceId: item.sourceId,
  officialUrl: `https://www.youtube.com/playlist?list=${item.playlistId}`,
  playlistId: item.playlistId,
  sortOrder: 100 + index,
  posterUrl: `/dz-vision-covers/${({ 'booba-official-playlist':'booba.svg', 'classic-cartoon-songs-no-music':'cartoon-songs.svg', 'shaqs-garage-playlist':'shaqs-garage.svg', 'bel-sebastian-hd-playlist':'belle-sebastian.svg', 'zina-nahoul-playlist':'zina-nahoul.svg' })[item.id]}`,
  posterFallback: false,
  description: item.description
}));

export const ADDITIONAL_ACTION_TRAILER_PLAYLISTS = [
  {
    id: 'action-trailers-playlist-best-new-action',
    seriesId: 'action-trailers-playlist-seasons',
    seasonNumber: 1,
    sortOrder: 1,
    title: 'Best New ACTION Movie Trailers! (أكثر من 1,300 فيديو)',
    originalTitle: 'Best New ACTION Movie Trailers!',
    section: 'trailers',
    year: 2026,
    kind: 'قائمة تشغيل إعلانات أكشن — موسم',
    language: 'الإنجليزية',
    sourceId: 'youtube-community-playlists',
    playlistId: 'PLiBtXoPuGzs7psc8FbT3Yy7Uj2cR9IQ6x',
    expectedVideoCount: 1300,
    officialUrl: 'https://www.youtube.com/playlist?list=PLiBtXoPuGzs7psc8FbT3Yy7Uj2cR9IQ6x',
    thumbnailUrl: '/dz-vision-covers/default-poster.svg',
    posterUrl: '/dz-vision-covers/default-poster.svg',
    posterFallback: true,
    description: 'قائمة تشغيل لإعلانات أفلام الأكشن الجديدة. عدد الفيديوهات (أكثر من 1,300) كما ورد في وصف المستخدم، وقد يتغير العدد أو ترتيب العناصر لدى YouTube.'
  },
  {
    id: 'action-trailers-playlist-2026-2027',
    seriesId: 'action-trailers-playlist-seasons',
    seasonNumber: 2,
    sortOrder: 2,
    title: 'ALL NEW ACTION & SCI-FI MOVIE TRAILERS 2026 & 2027 (30 فيديو)',
    originalTitle: 'ALL NEW ACTION & SCI-FI MOVIE TRAILERS 2026 & 2027',
    section: 'trailers',
    year: 2027,
    kind: 'قائمة تشغيل إعلانات أكشن وخيال علمي — موسم',
    language: 'الإنجليزية',
    sourceId: 'youtube-community-playlists',
    playlistId: 'PLWQ6tER_nOfg',
    officialUrl: 'https://www.youtube.com/playlist?list=PLWQ6tER_nOfg',
    thumbnailUrl: '/dz-vision-covers/default-poster.svg',
    posterUrl: '/dz-vision-covers/default-poster.svg',
    posterFallback: true,
    description: 'قائمة إعلانات أفلام الأكشن والخيال العلمي لعامي 2026 و2027. عدد الفيديوهات (30) وفق المعلومات التي أرسلها المستخدم.'
  },
  {
    id: 'action-trailers-playlist-kinocheck-best-new',
    seriesId: 'action-trailers-playlist-seasons',
    seasonNumber: 3,
    sortOrder: 3,
    title: 'The Best NEW Action Movies (Trailers) - KinoCheck',
    originalTitle: 'The Best NEW Action Movies (Trailers) - KinoCheck',
    section: 'trailers',
    year: 2026,
    kind: 'قائمة تشغيل إعلانات أكشن — KinoCheck',
    language: 'الإنجليزية',
    sourceId: 'youtube-community-playlists',
    playlistId: 'PLHPzyeLtiTBQSEnNz0FXWcb5xpKbVc6NP',
    officialUrl: 'https://www.youtube.com/playlist?list=PLHPzyeLtiTBQSEnNz0FXWcb5xpKbVc6NP',
    thumbnailUrl: '/dz-vision-covers/default-poster.svg',
    posterUrl: '/dz-vision-covers/default-poster.svg',
    posterFallback: true,
    description: 'قائمة تشغيل إعلانات أفلام الأكشن الجديدة من KinoCheck؛ فهرس قائمة تشغيل على YouTube، وتبقى إتاحة كل فيديو حسب إعدادات الناشر والبلد.'
  },
  {
    id: 'action-trailers-playlist-kinocheck-2024',
    seriesId: 'action-trailers-playlist-seasons',
    seasonNumber: 4,
    sortOrder: 4,
    title: 'THE BEST NEW ACTION MOVIES 2024 (Trailers) - KinoCheck',
    originalTitle: 'THE BEST NEW ACTION MOVIES 2024 (Trailers) - KinoCheck',
    section: 'trailers',
    year: 2024,
    kind: 'قائمة تشغيل إعلانات أكشن 2024 — KinoCheck',
    language: 'الإنجليزية',
    sourceId: 'youtube-community-playlists',
    playlistId: 'PLHPzyeLtiTBRtaG4DCq6McqrK0_iQN_kd',
    officialUrl: 'https://www.youtube.com/playlist?list=PLHPzyeLtiTBRtaG4DCq6McqrK0_iQN_kd',
    thumbnailUrl: '/dz-vision-covers/default-poster.svg',
    posterUrl: '/dz-vision-covers/default-poster.svg',
    posterFallback: true,
    description: 'قائمة تشغيل إعلانات أفلام الأكشن الجديدة لعام 2024 من KinoCheck.'
  },
  {
    id: 'action-trailers-playlist-upcoming-2025',
    seriesId: 'action-trailers-playlist-seasons',
    seasonNumber: 5,
    sortOrder: 5,
    title: 'NEW UPCOMING ACTION MOVIES 2025 (Trailers)',
    originalTitle: 'NEW UPCOMING ACTION MOVIES 2025 (Trailers)',
    section: 'trailers',
    year: 2025,
    kind: 'قائمة تشغيل إعلانات أفلام أكشن قادمة 2025',
    language: 'الإنجليزية',
    sourceId: 'youtube-community-playlists',
    playlistId: 'PLwel5CmxrWAnL8N-fDNfASLpvnxfRVXcU',
    officialUrl: 'https://www.youtube.com/playlist?list=PLwel5CmxrWAnL8N-fDNfASLpvnxfRVXcU',
    thumbnailUrl: '/dz-vision-covers/default-poster.svg',
    posterUrl: '/dz-vision-covers/default-poster.svg',
    posterFallback: true,
    description: 'قائمة إعلانات أفلام الأكشن القادمة لعام 2025؛ أشار المستخدم إلى وجود إعلانات مثل Mission: Impossible وJack Ryan ضمنها، ويُعرض محتواها كما هو لدى YouTube.'
  },
  {
    id: 'action-trailers-playlist-siege',
    seriesId: 'action-trailers-playlist-seasons',
    seasonNumber: 6,
    sortOrder: 6,
    title: 'Best Action Movies Siege',
    originalTitle: 'Best Action Movies Siege',
    section: 'trailers',
    year: 2026,
    kind: 'قائمة تشغيل إعلانات أكشن وحصار',
    language: 'الإنجليزية',
    sourceId: 'youtube-community-playlists',
    playlistId: 'PLOE_07e92eX4',
    officialUrl: 'https://www.youtube.com/playlist?list=PLOE_07e92eX4',
    thumbnailUrl: '/dz-vision-covers/default-poster.svg',
    posterUrl: '/dz-vision-covers/default-poster.svg',
    posterFallback: true,
    description: 'قائمة إعلانات أفلام الأكشن والحصار. ترتيب ومحتوى الفيديوهات يعتمدان على قائمة YouTube الأصلية.'
  }
];

export const ADDITIONAL_CINEMA_ITEMS = [
  ...ADDITIONAL_DOCUMENTARY_ITEMS.map((item) => ({
    id: item.id, title: item.title, originalTitle: item.title, section: 'documentary',
    shelfId: item.categoryIds[0], kind: 'سلسلة وثائقية — قائمة تشغيل', language: item.language,
    sourceId: item.sourceId, categoryIds: item.categoryIds, officialUrl: item.officialUrl, playlistId: item.playlistId,
    thumbnailUrl: item.thumbnailUrl, sortOrder: item.sortOrder, posterFallback: !item.thumbnailUrl, description: item.description
  })),
  ...ADDITIONAL_ANIMATION_ITEMS,
  ...ADDITIONAL_ACTION_TRAILER_PLAYLISTS
];
