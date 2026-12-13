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
  { id: 'god-mars', title: 'God Mars', originalTitle: '六神合体ゴッドマーズ', section: 'anime', year: 1981, kind: 'مسلسل أنمي', language: 'ياباني / حسب الحلقة', sourceId: 'tms', officialUrl: 'https://www.youtube.com/playlist?list=PLj2Ugc-vxcWGDWFMIlD5i-gz3u2s4tMa-', description: 'مدرج في صفحة TMS الرسمية، ولديه قائمة حلقات كاملة رسمية على YouTube؛ تحقق من إتاحة كل حلقة في الجزائر.' },
  { id: 'gutsy-frog', title: 'The Gutsy Frog', originalTitle: 'ど根性ガエル', section: 'anime', year: 1972, kind: 'مسلسل أنمي كوميدي', language: 'ياباني / ترجمة حسب الفيديو', sourceId: 'tms', officialUrl: 'https://www.youtube.com/playlist?list=PLj2Ugc-vxcWG_zTnv_Bzlo_T9tG2xDmzD', description: 'لدى TMS قائمة رسمية معنونة بالحلقات الكاملة؛ الإتاحة الإقليمية تتغير.' },
  { id: 'galaxy-high', title: 'Galaxy High', originalTitle: 'Galaxy High School', section: 'animation', year: 1986, kind: 'مسلسل رسوم متحركة', language: 'إنجليزي', sourceId: 'tms', description: 'عنوان رسوم متحركة مدرج في دليل TMS الرسمي؛ يلزم فحص الحلقات المتاحة.' },
  { id: 'cats-eye', title: "Cat's Eye", originalTitle: 'キャッツ♥アイ', section: 'anime', year: 1983, kind: 'مسلسل أنمي', language: 'ياباني / حسب الفيديو', sourceId: 'tms', description: 'مدرج ضمن مكتبة TMS الرسمية للحلقات الكاملة.' },
  { id: 'space-cobra', title: 'Space Adventure Cobra', originalTitle: 'スペースコブラ', section: 'anime', year: 1982, kind: 'مسلسل أنمي خيال علمي', language: 'ياباني / حسب الفيديو', sourceId: 'tms', description: 'عنوان مدرج ضمن مكتبة TMS الرسمية؛ يلزم التحقق من توفر كل حلقة.' },
  { id: 'itakiss', title: 'Itazura na Kiss', originalTitle: 'イタズラなKiss', section: 'anime', year: 2008, kind: 'مسلسل أنمي رومانسي', language: 'ياباني / حسب الفيديو', sourceId: 'tms', description: 'مدرج في قائمة أعمال TMS؛ لا نفترض توفر جميع الحلقات.' },
  { id: 'actually-i-am', title: 'Actually, I Am...', originalTitle: '実は私は', section: 'anime', year: 2015, kind: 'مسلسل أنمي', language: 'ياباني / حسب الفيديو', sourceId: 'tms', description: 'مدرج في صفحة TMS الرسمية ضمن عناوين الحلقات الكاملة.' },
  { id: 'brave-10', title: 'Brave 10', originalTitle: 'ブレイブ・テン', section: 'anime', year: 2012, kind: 'مسلسل أنمي أكشن', language: 'ياباني / حسب الفيديو', sourceId: 'tms', description: 'عنوان في كتالوج TMS الرسمي؛ حالة كل حلقة تحتاج فحصاً.' },
  { id: 'kenichi', title: 'Kenichi: The Mightiest Disciple', originalTitle: '史上最強の弟子ケンイチ', section: 'anime', year: 2006, kind: 'مسلسل أنمي فنون قتالية', language: 'ياباني / حسب الفيديو', sourceId: 'tms', description: 'مدرج في صفحة TMS الرسمية للحلقات الكاملة.' },
  { id: 'virtua-fighter', title: 'Virtua Fighter', originalTitle: 'バーチャファイター', section: 'anime', year: 1995, kind: 'مسلسل أنمي', language: 'ياباني / حسب الفيديو', sourceId: 'tms', description: 'عنوان كلاسيكي مدرج في مكتبة TMS الرسمية.' },
  { id: 'magic-knight-rayearth', title: 'Magic Knight Rayearth', originalTitle: '魔法騎士レイアース', section: 'anime', year: 1994, kind: 'مسلسل أنمي فانتازيا', language: 'ياباني / حسب الفيديو', sourceId: 'tms', description: 'مدرج في دليل TMS الرسمي؛ تختلف قوائم الحلقات واللغات حسب المنطقة.' },
  { id: 'saint-seiya-lost-canvas', title: 'Saint Seiya: The Lost Canvas', originalTitle: '聖闘士星矢 THE LOST CANVAS', section: 'anime', year: 2009, kind: 'أنمي OVA', language: 'ياباني / حسب الفيديو', sourceId: 'tms', description: 'عنوان مدرج ضمن صفحة TMS الرسمية؛ يلزم فحص كل فيديو.' },
  { id: 'cybersix', title: 'Cybersix', originalTitle: 'Cybersix', section: 'animation', year: 1999, kind: 'مسلسل رسوم متحركة', language: 'إنجليزي', sourceId: 'tms', description: 'عمل رسوم متحركة مدرج في كتالوج TMS الرسمي.' },
  { id: 'sherlock-hound', title: 'Sherlock Hound', originalTitle: '名探偵ホームズ', section: 'anime', year: 1984, kind: 'مسلسل أنمي', language: 'ياباني / حسب الفيديو', sourceId: 'tms', description: 'مدرج في مكتبة TMS الرسمية للحلقات الكاملة.' },
  { id: 'yowamushi-pedal', title: 'Yowamushi Pedal', originalTitle: '弱虫ペダル', section: 'anime', year: 2013, kind: 'مسلسل أنمي رياضي', language: 'ياباني / حسب الفيديو', sourceId: 'tms', description: 'لدى TMS قوائم رسمية للمسلسل وأجزاء لاحقة؛ الإتاحة في الجزائر غير مؤكدة.' },
  { id: 'treasure-island', title: 'Treasure Island', originalTitle: '宝島', section: 'anime', year: 1978, kind: 'مسلسل أنمي مغامرات', language: 'ياباني / حسب الفيديو', sourceId: 'tms', description: 'عنوان مدرج في مكتبة TMS الرسمية؛ يلزم فحص حلقاته.' },
  { id: 'cardfight-vanguard', title: 'Cardfight!! Vanguard', originalTitle: 'カードファイト!! ヴァンガード', section: 'anime', year: 2011, kind: 'مسلسل أنمي', language: 'ياباني / إنجليزي حسب القائمة', sourceId: 'tms', description: 'تظهر لدى TMS قوائم رسمية لبعض المواسم؛ لا نفترض توفر جميع المواسم.' },
  { id: 'zinba', title: 'Zinba', originalTitle: 'ZINBA', section: 'anime', kind: 'مسلسل أنمي', language: 'حسب الفيديو', sourceId: 'tms', description: 'مدرج في دليل TMS الرسمي ضمن عناوين الحلقات الكاملة.' },
  { id: 'karate-master', title: 'Karate Master', originalTitle: '空手バカ一代', section: 'anime', kind: 'مسلسل أنمي', language: 'ياباني / حسب الفيديو', sourceId: 'tms', description: 'مدرج في دليل TMS الرسمي؛ يلزم اختبار كل حلقة.' },
  { id: 'god-mazinger', title: 'God Mazinger', originalTitle: 'ゴッドマジンガー', section: 'anime', kind: 'مسلسل أنمي', language: 'ياباني / ترجمة حسب الفيديو', sourceId: 'tms', description: 'توجد قائمة حلقات رسمية على قناة TMS؛ الإتاحة الإقليمية تحتاج اختباراً.' },
  { id: 'tetsujin-28', title: 'Tetsujin 28', originalTitle: '鉄人28号', section: 'anime', kind: 'مسلسل أنمي كلاسيكي', language: 'ياباني / حسب الفيديو', sourceId: 'tms', description: 'مدرج في صفحة TMS الرسمية للحلقات الكاملة.' },
  { id: 'knight-hunters-eternity', title: 'Knight Hunters Eternity', originalTitle: 'Weiß Kreuz Glühen', section: 'anime', kind: 'مسلسل أنمي', language: 'ياباني / حسب الفيديو', sourceId: 'tms', description: 'مدرج في دليل TMS الرسمي؛ يلزم التحقق من الحلقات.' },
  { id: 'devil-lady', title: "Go Nagai's The Devil Lady", originalTitle: 'デビルマンレディー', section: 'anime', kind: 'مسلسل أنمي رعب', language: 'ياباني / حسب الفيديو', sourceId: 'tms', description: 'عنوان مدرج ضمن مكتبة TMS الرسمية؛ راجع التصنيف العمري قبل العرض.' },
  { id: 'requiem-from-darkness', title: 'Requiem from the Darkness', originalTitle: '京極夏彦 巷説百物語', section: 'anime', kind: 'مسلسل أنمي رعب', language: 'ياباني / حسب الفيديو', sourceId: 'tms', description: 'مدرج في صفحة TMS الرسمية؛ يحتاج تصنيفاً عمرياً ومراجعة كل حلقة.' },
  { id: 'yowamushi-pedal-grande-road', title: 'Yowamushi Pedal: Grande Road', originalTitle: '弱虫ペダル GRANDE ROAD', section: 'anime', kind: 'مسلسل أنمي رياضي', language: 'ياباني / حسب الفيديو', sourceId: 'tms', description: 'مدرج في صفحة TMS الرسمية كجزء لاحق من السلسلة.' },
  { id: 'the-journey-home', title: 'The Journey Home', originalTitle: 'THE JOURNEY HOME', section: 'animation', kind: 'فيلم رسوم متحركة', language: 'حسب الفيديو', sourceId: 'tms', description: 'عنوان رسوم متحركة مدرج في دليل TMS الرسمي؛ يلزم التحقق من النسخة المتاحة.' },
  { id: 'anisava', title: 'Anisava', originalTitle: 'アニサバ', section: 'animation', kind: 'مسلسل رسوم متحركة', language: 'حسب الفيديو', sourceId: 'tms', description: 'مدرج في صفحة TMS الرسمية؛ تفاصيل اللغة والإتاحة تحتاج مراجعة.' },
  { id: 'zx-ignition', title: 'Z/X IGNITION', originalTitle: 'Z/X IGNITION', section: 'anime', kind: 'مسلسل أنمي', language: 'ياباني / حسب الفيديو', sourceId: 'tms', description: 'مدرج في مكتبة TMS الرسمية؛ لا نفترض توفر كل الحلقات.' },
  { id: 'we-rent-tsukumogami', title: 'We Rent Tsukumogami', originalTitle: 'つくもがみ貸します', section: 'anime', year: 2018, kind: 'مسلسل أنمي تاريخي', language: 'ياباني / حسب الفيديو', sourceId: 'tms', description: 'TMS تدرجه ضمن جدول الحلقات الأسبوعية الرسمية؛ الإتاحة في الجزائر تحتاج اختباراً.' },
  { id: 'sprite-fright', title: 'Sprite Fright', originalTitle: 'Sprite Fright', section: 'animation', year: 2021, kind: 'فيلم رسوم متحركة', language: 'إنجليزي', sourceId: 'blender', description: 'فيلم رسوم متحركة من Blender Studio؛ يجب توثيق رخصة النسخة المستخدمة قبل التشغيل الداخلي.' },
  { id: 'coffee-run', title: 'Coffee Run', originalTitle: 'Coffee Run', section: 'animation', year: 2020, kind: 'فيلم رسوم متحركة قصير', language: 'بدون حوار تقريباً', sourceId: 'blender', description: 'فيلم قصير من Blender Studio؛ راجع رخصة العمل وملفاته الرسمية.' },
  { id: 'cosmos-laundromat', title: 'Cosmos Laundromat', originalTitle: 'Cosmos Laundromat: First Cycle', section: 'animation', year: 2015, kind: 'فيلم رسوم متحركة قصير', language: 'إنجليزي', sourceId: 'blender', description: 'مشروع رسوم متحركة من Blender Studio؛ الترخيص يراجع على مستوى العمل.' },
  { id: 'agent-327', title: 'Agent 327: Operation Barbershop', originalTitle: 'Agent 327', section: 'animation', year: 2017, kind: 'فيلم رسوم متحركة قصير', language: 'إنجليزي', sourceId: 'blender', description: 'فيلم تجريبي من Blender Studio؛ لا يضاف للمشغل قبل فحص رخصة النسخة.' },
  { id: 'caminandes', title: 'Caminandes', originalTitle: 'Caminandes', section: 'animation', year: 2013, kind: 'سلسلة أفلام رسوم قصيرة', language: 'بدون حوار تقريباً', sourceId: 'blender', description: 'سلسلة أفلام قصيرة من Blender Studio؛ يلزم التحقق من شروط كل إصدار.' },
  { id: 'glass-half', title: 'Glass Half', originalTitle: 'Glass Half', section: 'animation', year: 2015, kind: 'فيلم رسوم متحركة قصير', language: 'بدون حوار تقريباً', sourceId: 'blender', description: 'عمل رسوم متحركة منشور ضمن مشاريع Blender؛ الرخصة تُراجع قبل التشغيل الداخلي.' },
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
