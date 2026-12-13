/**
 * DZ CINÉMA — curated source directory.
 * Items are catalogue entries, not claims that a stream is currently playable.
 * A playable source must be verified per title, territory and rights before adding a player URL.
 */
export const CINEMA_SECTIONS = [
  { id: 'home', label: 'الرئيسية', shortLabel: 'الرئيسية' },
  { id: 'movies', label: 'الأفلام والمسلسلات', shortLabel: 'أفلام' },
  { id: 'anime', label: 'الأنمي', shortLabel: 'أنمي' },
  { id: 'animation', label: 'الرسوم المتحركة', shortLabel: 'كرتون' },
  { id: 'documentary', label: 'الوثائقيات', shortLabel: 'وثائقيات' },
  { id: 'kids', label: 'الأطفال', shortLabel: 'أطفال' },
  { id: 'open', label: 'المكتبة المفتوحة', shortLabel: 'مفتوح' },
];

export const CINEMA_SOURCES = [
  { id: 'blender', name: 'Blender Open Movies', type: 'مفتوح الترخيص — افحص رخصة كل عمل', region: 'عالمي', language: 'متعدد', url: 'https://studio.blender.org/films/', sections: ['animation', 'movies', 'open'], note: 'أفلام قصيرة ومشاريع رسوم متحركة مفتوحة؛ المصدر الأساسي للأعمال التي تسمح رخصتها بالتشغيل.' },
  { id: 'archive', name: 'Internet Archive — Animation', type: 'أرشيف — يلزم فحص الحقوق لكل عنوان', region: 'عالمي', language: 'متعدد', url: 'https://archive.org/details/animationandcartoons', sections: ['animation', 'movies', 'open'], note: 'مجموعة أرشيفية كبيرة، لكن وجود العمل في الأرشيف لا يثبت وحده حق إعادة عرضه.' },
  { id: 'tms', name: 'TMS Anime', type: 'قناة رسمية', region: 'حسب الفيديو', language: 'ياباني / إنجليزي', url: 'https://tmsanime.com/anime-on-tms-official-channel', sections: ['anime', 'animation'], note: 'صفحة TMS الرسمية تعرض قوائم حلقات كاملة لعناوين مثل Sonic X وMonster Rancher وLupin؛ يلزم اختبار الإتاحة في الجزائر لكل فيديو.' },
  { id: 'muse', name: 'Muse Asia', type: 'ناشر مرخّص', region: 'آسيا أساساً', language: 'ياباني / ترجمة إنجليزية', url: 'https://www.youtube.com/@MuseAsia', sections: ['anime'], note: 'بعض الأعمال مقيدة جغرافياً؛ لا يظهر زر التشغيل قبل اختبار الجزائر.' },
  { id: 'anione', name: 'Ani-One Asia', type: 'ناشر مرخّص', region: 'آسيا أساساً', language: 'ياباني / ترجمة متعددة حسب العمل', url: 'https://www.youtube.com/@AniOneAsia', sections: ['anime'], note: 'قد يتطلب بعض المحتوى عضوية، وتختلف الحقوق حسب البلد والعنوان.' },
  { id: 'gundam', name: 'GundamInfo', type: 'قناة رسمية', region: 'حسب الفيديو', language: 'ياباني / إنجليزي', url: 'https://www.youtube.com/@GundamInfo', sections: ['anime'], note: 'أعمال مختارة من عالم Gundam؛ يجب فحص توفر كل حلقة.' },
  { id: 'toeianimation', name: 'Toei Animation', type: 'صاحب حقوق رسمي', region: 'حسب الفيديو', language: 'متعدد', url: 'https://www.toei-anim.co.jp/', sections: ['anime', 'animation'], note: 'الموقع الرسمي للاستوديو؛ لا نفترض أن كتالوج الأعمال أو حلقاتها متاح مجاناً.' },
  { id: 'wildbrain', name: 'WildBrain', type: 'ناشر رسمي', region: 'حسب القناة', language: 'إنجليزي / لغات متعددة', url: 'https://www.youtube.com/@WildBrain', sections: ['animation', 'kids'], note: 'رسوم متحركة عائلية وأطفال؛ يلزم تصنيف عمري ومراجعة كل قناة.' },
  { id: 'aljazeera-doc', name: 'الجزيرة الوثائقية', type: 'قناة رسمية', region: 'حسب الفيديو', language: 'العربية', url: 'https://www.youtube.com/@aljazeeradocumentary', sections: ['documentary'], note: 'قناة موثقة تضم أفلاماً وسلاسل كاملة، مع قوائم خاصة ببلدان منها الجزائر؛ يظل اختبار تشغيل كل فيديو ضرورياً.' },
  { id: 'natgeo-abu-dhabi', name: 'National Geographic Abu Dhabi', type: 'قناة رسمية', region: 'حسب الفيديو', language: 'العربية', url: 'https://www.youtube.com/@natgeoabudhabime', sections: ['documentary'], note: 'القناة الرسمية تنشر حلقات وثائقية كاملة بالعربية؛ يجب اختبار كل رابط وتوفره في الجزائر.' },
  { id: 'dw-doc', name: 'DW Documentary', type: 'قناة رسمية', region: 'حسب الفيديو', language: 'لغات متعددة', url: 'https://www.youtube.com/@DWDocumentary', sections: ['documentary'], note: 'قناة DW الرسمية بالإنجليزية؛ توجد قناة عربية مستقلة أيضاً. يجب فحص لغة كل فيديو وحقوق التضمين.' },
  { id: 'dw-doc-ar', name: 'DW Documentary — العربية', type: 'قناة رسمية', region: 'حسب الفيديو', language: 'العربية', url: 'https://www.youtube.com/dwdocarabia', sections: ['documentary'], note: 'القناة العربية الرسمية لـ DW؛ تُفهرس الوثائقيات المنشورة رسمياً فقط.' },
  { id: 'frontline', name: 'FRONTLINE PBS', type: 'ناشر رسمي', region: 'حسب العمل', language: 'الإنجليزية', url: 'https://www.youtube.com/@frontline', sections: ['documentary'], note: 'وثائقيات وتحقيقات؛ بعض الأعمال قد تكون مقيدة إقليمياً.' },
];

export const CINEMA_ITEMS = [
  { id: 'big-buck-bunny', title: 'Big Buck Bunny', originalTitle: 'Big Buck Bunny', section: 'animation', year: 2008, kind: 'فيلم رسوم متحركة', language: 'بدون حوار تقريباً', sourceId: 'blender', license: 'Creative Commons — راجع شروط النسخة', featured: true, description: 'فيلم رسوم متحركة ثلاثي الأبعاد من مشروع Blender Open Movies.' },
  { id: 'sintel', title: 'Sintel', originalTitle: 'Sintel', section: 'animation', year: 2010, kind: 'فيلم رسوم متحركة', language: 'إنجليزي', sourceId: 'blender', license: 'Creative Commons — راجع شروط النسخة', description: 'فيلم قصير خيالي من إنتاج Blender Foundation.' },
  { id: 'tears-of-steel', title: 'Tears of Steel', originalTitle: 'Tears of Steel', section: 'movies', year: 2012, kind: 'فيلم خيال علمي', language: 'إنجليزي', sourceId: 'blender', license: 'Creative Commons — راجع شروط النسخة', description: 'فيلم قصير يجمع التصوير الحي والمؤثرات البصرية المفتوحة.' },
  { id: 'elephants-dream', title: 'Elephants Dream', originalTitle: 'Elephants Dream', section: 'animation', year: 2006, kind: 'فيلم رسوم متحركة', language: 'إنجليزي', sourceId: 'blender', license: 'Creative Commons — راجع شروط النسخة', description: 'من أوائل أفلام الرسوم المتحركة المفتوحة الإنتاج.' },
  { id: 'spring', title: 'Spring', originalTitle: 'Spring', section: 'animation', year: 2019, kind: 'فيلم رسوم متحركة', language: 'بدون حوار تقريباً', sourceId: 'blender', license: 'Creative Commons — راجع شروط النسخة', description: 'فيلم رسوم متحركة قصير من Blender Studio.' },
  { id: 'sonic-x', title: 'Sonic X', originalTitle: 'Sonic X', section: 'anime', year: 2003, kind: 'مسلسل أنمي', language: 'ياباني / إنجليزي حسب النسخة', sourceId: 'tms', description: 'مدرج كعنوان للفهرسة؛ لا نؤكد توفر كل المواسم أو الحلقات في الجزائر.' },
  { id: 'lupin', title: 'Lupin the 3rd', originalTitle: 'ルパン三世', section: 'anime', kind: 'مسلسل أنمي', language: 'ياباني / دبلجات مختارة', sourceId: 'tms', description: 'سلسلة كلاسيكية؛ تُربط فقط بالحلقات الرسمية المتاحة.' },
  { id: 'monster-rancher', title: 'Monster Rancher', originalTitle: 'モンスターファーム', section: 'anime', kind: 'مسلسل أنمي', language: 'ياباني / إنجليزي حسب المصدر', sourceId: 'tms', description: 'عنوان أرشيفي للفهرسة؛ توفر الحلقات يخضع للفحص الإقليمي.' },
  { id: 'gundam-series', title: 'Gundam', originalTitle: '機動戦士ガンダム', section: 'anime', kind: 'عالم أنمي وسلاسل', language: 'ياباني / ترجمة حسب الفيديو', sourceId: 'gundam', description: 'تُفهرس الأعمال والحلقات المنشورة رسمياً فقط.' },
  { id: 'classic-cartoons', title: 'كرتون كلاسيكي', originalTitle: 'Classic Cartoons', section: 'animation', kind: 'مجموعة أرشيفية', language: 'متعدد', sourceId: 'archive', description: 'مجموعة اكتشاف؛ كل عنوان يحتاج مراجعة منفصلة لحقوقه وجودة ملفه.' },
  { id: 'kids-animation', title: 'رسوم تعليمية للأطفال', originalTitle: 'Educational Animation', section: 'kids', kind: 'مجموعة أطفال', language: 'العربية ولغات أخرى', sourceId: 'wildbrain', description: 'مجموعة تصنيفية؛ لا تُعرض إلا الأعمال التي تجتاز مراجعة الملاءمة العمرية.' },
  { id: 'aljazeera-docs', title: 'وثائقيات الجزيرة', originalTitle: 'Al Jazeera Documentary', section: 'documentary', kind: 'سلاسل وثائقية', language: 'العربية', sourceId: 'aljazeera-doc', description: 'فهرس للقناة الرسمية؛ التشغيل يعتمد على الفيديو الرسمي وتوفره.' },
  { id: 'natgeo-docs', title: 'وثائقيات ناشيونال جيوغرافيك', originalTitle: 'National Geographic Abu Dhabi', section: 'documentary', kind: 'سلاسل وثائقية', language: 'العربية', sourceId: 'natgeo-abu-dhabi', description: 'فهرس للقناة الرسمية؛ لا يعني توفر جميع برامج القناة مجاناً.' },
  { id: 'dw-docs', title: 'وثائقيات DW', originalTitle: 'DW Documentary', section: 'documentary', kind: 'سلاسل وثائقية', language: 'متعدد', sourceId: 'dw-doc', description: 'فهرس للقناة الرسمية مع تحديد لغة كل فيديو على حدة.' },
  { id: 'dw-docs-ar', title: 'وثائقيات DW بالعربية', originalTitle: 'DW Documentary وثائقية دي دبليو', section: 'documentary', kind: 'سلاسل وثائقية', language: 'العربية', sourceId: 'dw-doc-ar', description: 'قناة عربية مستقلة تابعة لـ DW؛ تُراجع الترجمة والحقوق لكل فيديو.' },
];

export function getCinemaSource(sourceId) {
  return CINEMA_SOURCES.find((source) => source.id === sourceId) || null;
}

export function searchCinemaItems(query, items = CINEMA_ITEMS) {
  const normalized = String(query || '').trim().toLocaleLowerCase();
  if (!normalized) return items;
  return items.filter((item) =>
    [item.title, item.originalTitle, item.kind, item.language, item.description]
      .filter(Boolean)
      .some((value) => String(value).toLocaleLowerCase().includes(normalized))
  );
}
