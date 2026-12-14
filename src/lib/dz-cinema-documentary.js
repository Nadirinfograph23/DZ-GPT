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
];

export const DOCUMENTARY_ITEMS = [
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
