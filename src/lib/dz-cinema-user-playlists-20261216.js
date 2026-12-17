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
export const ADDITIONAL_CINEMA_ITEMS = ADDITIONAL_DOCUMENTARY_ITEMS.map((item) => ({
  id: item.id, title: item.title, originalTitle: item.title, section: 'documentary',
  shelfId: item.categoryIds[0], kind: 'سلسلة وثائقية — قائمة تشغيل', language: item.language,
  sourceId: item.sourceId, categoryIds: item.categoryIds, officialUrl: item.officialUrl, playlistId: item.playlistId,
  thumbnailUrl: item.thumbnailUrl, sortOrder: item.sortOrder, posterFallback: !item.thumbnailUrl, description: item.description
}));
