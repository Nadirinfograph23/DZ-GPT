/** Additional user-submitted documentary playlists, deduplicated against the existing catalogue (2026-12-16). */
export const ADDITIONAL_DOCUMENTARY_PLAYLISTS = [["saddam-between-myth-reality","صدام حسين.. بين الأسطورة والواقع","PLfeY8xNQalOtzJlU5EjpXe1vLaQO9vXvN","aljazeera-doc","history"],["ancient-north-africa","تاريخ شمال أفريقيا القديم","PL8bUI2YkXVbAaCyqWZdMs1FqJGJWR6O1x","youtube-community-playlists","history"],["marine-secrets","أسرار الحياة البحرية","PLwO-vp9Tq_qHMcE7fz7VxSFQQWAGeSeZ2","youtube-community-playlists","animals"],["unknown-depths","أعماق مجهولة — أسرار عالم الحيوانات البحرية","PLaTK63Kg3iU4","youtube-community-playlists","animals"],["flight-investigations","رحلات بلا عودة: تحقيقات وألغاز كوارث الطيران","PLXJ2m8q0REiWaFhF_OEbr1-Do8poLV2FU","youtube-community-playlists","accidents"],["intelligence-files","ملفات المخابرات العالمية","PL-5BLU2NbPOmk28eLFq7SybfwZ2OZKRkm","youtube-community-playlists","crime"],["shadow-war-intelligence","وثائقيات المخابرات وحروب الظل والحرب الباردة","PLW65143AxFQw","youtube-community-playlists","crime"],["mystery-archive","أرشيف الغموض: قصص واقعية لم تُحك","PLWJAc5BGIse3pfhu9KQKYoWz1W-UPsac0","youtube-community-playlists","crime"],["edge-unknown","حافة المجهول مع جيمي تشين","PLaZg-cX28hcRjXfBRWtwTKU-p3JcAJxad","natgeo-abu-dhabi","facts"],["ice-road-rescue","فريق إنقاذ الطرق الجليدية","PLaZg-cX28hcT1ttslILOh9PDD6WZXprzR","natgeo-abu-dhabi","accidents"],["arab-world-cup","العرب في كأس العالم","PLmrET10kAE959GdHvhy_Xar4qrmG7x5ZF","aljazeera-doc","sports"],["sports-doc-archive","أرشيف الأفلام الوثائقية الرياضية","PLmrET10kAE94G24xjWOLNfMPOj9nQVdL9","aljazeera-doc","sports"],["company-success-stories","قصص نجاح شركات — المخبر الاقتصادي","PLettntLzVfXtRfaEytR_IMNO_PPwcSXyb","youtube-community-playlists","economy"],["undercover-billionaire","الملياردير المتخفي","PLRCSMymrD3-34wcHOGltJjouQt4gwzpi4","youtube-community-playlists","economy"],["international-economy","الاقتصاد الدولي","PLsBpZpv83If-LLsmT_hh_sO7oUqnsaG9E","youtube-community-playlists","economy"]];
export const ADDITIONAL_DOCUMENTARY_ITEMS = ADDITIONAL_DOCUMENTARY_PLAYLISTS.map(([slug, title, playlistId, sourceId, category]) => ({
  id: `playlist-20261216-${slug}`, title, section: 'documentary', categoryIds: [category], sourceId,
  language: 'العربية أو حسب النسخة', duration: 'غير متحقق',
  officialUrl: `https://www.youtube.com/playlist?list=${playlistId}`, playlistId,
  playback: 'catalogue-only',
  description: 'قائمة تشغيل أرسلها المستخدم؛ فهرس اكتشاف يُفتح داخل مشغل DZ VISION. لم يتم التحقق بصورة مستقلة من هوية الناشر أو اكتمال القائمة أو حقوق العرض أو الإتاحة الجغرافية.',
  availability: 'قائمة مقدمة من المستخدم؛ يلزم التحقق من الناشر والتضمين والإتاحة الجغرافية.'
}));
export const ADDITIONAL_CINEMA_ITEMS = ADDITIONAL_DOCUMENTARY_ITEMS.map((item) => ({
  id: item.id, title: item.title, originalTitle: item.title, section: 'documentary',
  shelfId: item.categoryIds[0], kind: 'سلسلة وثائقية — قائمة تشغيل', language: item.language,
  sourceId: item.sourceId, officialUrl: item.officialUrl, playlistId: item.playlistId,
  posterFallback: true, description: item.description
}));
