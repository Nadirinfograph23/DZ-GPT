/**
 * DZ DOCUMENTARY — discovery taxonomy and verified publisher entries.
 * A publisher link is not an assertion of ad-free playback or redistribution rights.
 * Only exact, publisher-owned video URLs belong in DOCUMENTARY_ITEMS.
 */
export const DOCUMENTARY_CATEGORIES = [
  { id: 'animals', label: 'الحيوانات والطبيعة', keywords: ['حيوانات', 'الحياة البرية', 'البحار', 'المحيطات', 'الطيور', 'الحشرات', 'الغابات', 'الصحراء'] },
  { id: 'technology', label: 'التكنولوجيا والاختراعات', keywords: ['التكنولوجيا', 'الذكاء الاصطناعي', 'الروبوتات', 'الاختراعات', 'الهندسة', 'الفضاء', 'الطائرات', 'السيارات'] },
  { id: 'history', label: 'التاريخ والحضارات', keywords: ['التاريخ', 'الحضارات', 'الآثار', 'الجزائر', 'الثورة', 'الحروب', 'الشخصيات التاريخية'] },
  { id: 'facts', label: 'الحقائق والاكتشافات', keywords: ['حقائق', 'أسرار', 'اكتشافات', 'ألغاز', 'العلوم', 'الكون', 'الظواهر الطبيعية'] },
  { id: 'accidents', label: 'الحوادث والكوارث', keywords: ['حوادث', 'كوارث', 'الطائرات', 'السفن', 'القطارات', 'الزلازل', 'البراكين', 'الحرائق', 'الإنقاذ'] },
  { id: 'engineering', label: 'الهندسة والمشاريع العملاقة', keywords: ['الهندسة', 'الجسور', 'الأنفاق', 'السدود', 'المصانع', 'الآلات', 'المشاريع العملاقة'] },
];

export const DOCUMENTARY_SOURCES = [
  { id: 'natgeo-abu-dhabi', name: 'National Geographic Abu Dhabi', language: 'العربية', url: 'https://www.youtube.com/@natgeoabudhabime', categories: ['animals', 'technology', 'facts', 'accidents', 'engineering', 'history'] },
  { id: 'aljazeera-doc', name: 'الجزيرة الوثائقية', language: 'العربية', url: 'https://www.youtube.com/@aljazeeradocumentary', categories: ['animals', 'history', 'facts', 'accidents', 'technology'] },
  { id: 'dw-doc-ar', name: 'DW Documentary العربية', language: 'العربية', url: 'https://www.youtube.com/@dwdocarabia', categories: ['technology', 'history', 'facts', 'accidents', 'animals', 'engineering'] },
  { id: 'dw-doc', name: 'DW Documentary', language: 'الإنجليزية ولغات متعددة', url: 'https://www.youtube.com/@DWDocumentary', categories: ['technology', 'history', 'facts', 'accidents', 'animals', 'engineering'] },
  { id: 'free-documentary', name: 'Free Documentary', language: 'الإنجليزية', url: 'https://www.youtube.com/@FreeDocumentary', categories: ['animals', 'history', 'facts', 'accidents', 'engineering'] },
  { id: 'frontline', name: 'FRONTLINE PBS', language: 'الإنجليزية', url: 'https://www.youtube.com/@frontline', categories: ['history', 'facts', 'accidents', 'technology'] },
  { id: 'pbs-nova', name: 'PBS NOVA', language: 'الإنجليزية', url: 'https://www.youtube.com/@novapbs', categories: ['technology', 'facts', 'animals', 'engineering'] },
  { id: 'smithsonian', name: 'Smithsonian Channel', language: 'الإنجليزية', url: 'https://www.youtube.com/@SmithsonianChannel', categories: ['history', 'animals', 'facts', 'engineering'] },
  { id: 'pbs-terra', name: 'PBS Terra', language: 'الإنجليزية', url: 'https://www.youtube.com/@pbsterra', categories: ['animals', 'technology', 'facts', 'accidents', 'engineering'] },
  { id: 'free-documentary-history', name: 'Free Documentary — History', language: 'الإنجليزية', url: 'https://www.youtube.com/@FreeDocumentaryHistory', categories: ['history', 'facts'] },
  { id: 'free-documentary-nature', name: 'Free Documentary — Nature', language: 'الإنجليزية', url: 'https://www.youtube.com/@FreeDocumentaryNature', categories: ['animals', 'facts', 'accidents'] },
  { id: 'free-documentary-ocean', name: 'Free Documentary — Ocean', language: 'الإنجليزية', url: 'https://www.youtube.com/@FreeDocumentaryOcean', categories: ['animals', 'facts', 'engineering'] },
];

export const DOCUMENTARY_ITEMS = [
  {
    id: 'aljazeera-al-jazari-candle-clock',
    title: 'ساعة الجزري | كيف تعمل ساعة الشمع؟',
    section: 'documentary',
    categoryIds: ['technology', 'history', 'engineering', 'facts'],
    sourceId: 'aljazeera-doc',
    language: 'العربية',
    duration: '06:36',
    publishedAt: '2026-12-03',
    officialUrl: 'https://www.youtube.com/watch?v=hTH0oaSkOEQ',
    videoId: 'hTH0oaSkOEQ',
    thumbnailUrl: 'https://i.ytimg.com/vi/hTH0oaSkOEQ/hqdefault.jpg',
    playback: 'publisher-embed',
    description: 'حلقة من سلسلة آلات صنعها المسلمون عن ساعة الشمع التي صممها بديع الزمان الجزري وآلية قياس الوقت.',
    availability: 'رابط فيديو محدد من قناة الجزيرة الوثائقية؛ يلزم فحص الإتاحة والتضمين في الجزائر.',
  },
  {
    id: 'aljazeera-banu-musa-excavator',
    title: 'الحفارة | كيف استُخدمت لحفر الآبار واستخراج اللؤلؤ؟',
    section: 'documentary',
    categoryIds: ['technology', 'history', 'engineering'],
    sourceId: 'aljazeera-doc',
    language: 'العربية',
    duration: 'غير مثبتة في بيانات الفهرس',
    publishedAt: '2026-10-21',
    officialUrl: 'https://www.youtube.com/watch?v=lZ4mmzUKzmo',
    videoId: 'lZ4mmzUKzmo',
    thumbnailUrl: 'https://i.ytimg.com/vi/lZ4mmzUKzmo/hqdefault.jpg',
    playback: 'publisher-embed',
    description: 'وثائقي عن آلة حفر صممها بنو موسى في القرن التاسع ومبادئها الميكانيكية وتطورها.',
    availability: 'رابط فيديو محدد من القناة الرسمية؛ يلزم فحص التضمين والتوفر في الجزائر.',
  },
  {
    id: 'aljazeera-bashir-ibrahimi',
    title: 'البشير الإبراهيمي | مقاومة الاستعمار وما بعد الاستقلال',
    section: 'documentary',
    categoryIds: ['history', 'facts'],
    sourceId: 'aljazeera-doc',
    language: 'العربية',
    duration: '45:47',
    publishedAt: '2026-12-03',
    officialUrl: 'https://www.youtube.com/watch?v=PHRqAg_SXX0',
    videoId: 'PHRqAg_SXX0',
    thumbnailUrl: 'https://i.ytimg.com/vi/PHRqAg_SXX0/hqdefault.jpg',
    playback: 'publisher-embed',
    description: 'وثائقي عن الشيخ محمد البشير الإبراهيمي ومسيرته الإصلاحية ومواقفه في زمن الاستعمار وبعد الاستقلال.',
    availability: 'رابط فيديو محدد من قناة الجزيرة الوثائقية؛ يلزم فحص الإتاحة والتضمين في الجزائر.',
  },
  {
    id: 'aljazeera-storm-born-wildlife',
    title: 'من رحم العواصف.. كيف تتعلّم صغار الحيوانات الاعتماد على نفسها؟',
    section: 'documentary',
    categoryIds: ['animals', 'facts'],
    sourceId: 'aljazeera-doc',
    language: 'العربية',
    duration: '48:01',
    publishedAt: '2026-10-12',
    officialUrl: 'https://www.youtube.com/watch?v=gZJEKGXrgPI',
    videoId: 'gZJEKGXrgPI',
    thumbnailUrl: 'https://i.ytimg.com/vi/gZJEKGXrgPI/hqdefault.jpg',
    playback: 'publisher-embed',
    description: 'حلقة من القناة الرسمية عن تعلّم صغار الحيوانات مهارات البقاء في البيئات الشمالية.',
    availability: 'رابط الناشر الرسمي؛ يجب اختبار التضمين والتوفر في الجزائر عند التشغيل.',
  },
  {
    id: 'aljazeera-tikal-lost-cities',
    title: 'أسرار المدن المفقودة | تيكال',
    section: 'documentary',
    categoryIds: ['history', 'engineering', 'facts'],
    sourceId: 'aljazeera-doc',
    language: 'العربية',
    duration: '45:01',
    publishedAt: '2026-12-07',
    officialUrl: 'https://www.youtube.com/watch?v=jdpowAnxE6s',
    videoId: 'jdpowAnxE6s',
    thumbnailUrl: 'https://i.ytimg.com/vi/jdpowAnxE6s/hqdefault.jpg',
    playback: 'publisher-embed',
    description: 'وثائقي عن مدينة تيكال وحضارة المايا، ومعارفها المعمارية والفلكية والهندسية وأسباب انهيارها.',
    availability: 'رابط فيديو محدد من قناة الجزيرة الوثائقية؛ يلزم فحص الإتاحة الجغرافية والتضمين.',
  },
  {
    id: 'natgeo-kathmandu-crash',
    title: 'الانهيار فوق كاتماندو',
    section: 'documentary',
    categoryIds: ['accidents', 'facts'],
    sourceId: 'natgeo-abu-dhabi',
    language: 'العربية',
    duration: '42:18',
    publishedAt: '2026-10-31',
    officialUrl: 'https://www.youtube.com/watch?v=yQ-v7ItXdBM',
    videoId: 'yQ-v7ItXdBM',
    thumbnailUrl: 'https://i.ytimg.com/vi/yQ-v7ItXdBM/hqdefault.jpg',
    playback: 'publisher-embed',
    description: 'حلقة من سلسلة تحقيقات الكوارث الجوية حول حادث طيران قرب كاتماندو والتحقيق في أسبابه.',
    availability: 'رابط الناشر الرسمي؛ يجب اختبار التضمين والتوفر في الجزائر عند التشغيل.',
  },
  {
    id: 'aljazeera-animal-navigation',
    title: 'حيوانات ترى المستقبل | هل تستطيع الحيوانات التنبؤ بالعواصف والزلازل؟',
    section: 'documentary',
    categoryIds: ['animals', 'facts'],
    sourceId: 'aljazeera-doc',
    language: 'العربية',
    duration: 'غير مثبتة في بيانات الفهرس',
    publishedAt: '2025-11-26',
    officialUrl: 'https://www.youtube.com/watch?v=MU6_ZT5zo_s',
    videoId: 'MU6_ZT5zo_s',
    thumbnailUrl: 'https://i.ytimg.com/vi/MU6_ZT5zo_s/hqdefault.jpg',
    playback: 'publisher-embed',
    description: 'فيلم من القناة الرسمية للجزيرة الوثائقية عن ملاحة الحيوانات وإشارات الطبيعة وقدراتها على الاستدلال على التغيرات البيئية.',
    availability: 'يُفتح عبر مشغّل الناشر؛ يجب اختبار التضمين والتوفر في الجزائر عند التشغيل.',
  },
];

export function searchDocumentaries(query, items = DOCUMENTARY_ITEMS) {
  const normalized = String(query || '').trim().toLocaleLowerCase();
  if (!normalized) return items;
  return items.filter((item) =>
    [item.title, item.description, item.language, ...(item.categoryIds || [])]
      .filter(Boolean)
      .some((value) => String(value).toLocaleLowerCase().includes(normalized))
  );
}
