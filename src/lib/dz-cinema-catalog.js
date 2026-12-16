import { DOCUMENTARY_SOURCES } from './dz-cinema-documentary.js';

/**
 * DZ VISION — curated source directory.
 * Items are catalogue entries, not claims that a stream is currently playable.
 * A playable source must be verified per title, territory and rights before adding a player URL.
 */
export const CINEMA_SECTIONS = [
  { id: 'home', label: 'الرئيسية', shortLabel: 'الرئيسية' },
  { id: 'trailers', label: 'CINÉMA — الإعلانات الرسمية', shortLabel: 'CINÉMA' },
  { id: 'animation-ar', label: 'الرسوم المتحركة بالعربية', shortLabel: 'كرتون عربي' },
  { id: 'animation', label: 'الرسوم المتحركة', shortLabel: 'كرتون' },
  { id: 'documentary', label: 'الوثائقيات', shortLabel: 'وثائقيات' },
  { id: 'creators-ar', label: 'المدوّنون العرب', shortLabel: 'مدوّنون' },
  { id: 'kids', label: 'الأطفال', shortLabel: 'أطفال' },
  { id: 'open', label: 'المكتبة المفتوحة', shortLabel: 'مفتوح' },
];

export const CINEMA_SOURCES = [
  { id: 'youtube-community-playlists', name: 'قوائم تشغيل YouTube المجتمعية', type: 'قائمة مجتمعية — ليست قناة الناشر', region: 'حسب الفيديو', language: 'العربية', url: 'https://www.youtube.com/', sections: ['animation-ar', 'documentary'], note: 'قوائم عامة مجمعة من مستخدمين؛ لا تُنسب إلى صاحب الحقوق، ويجب فحص كل فيديو وإتاحته.' },
  { id: 'arasale-channel', name: 'Arasale', type: 'قناة YouTube — مصدر رفع مجتمعي', region: 'حسب الفيديو', language: 'العربية', url: 'https://www.youtube.com/@ArasaleChannel/playlists', sections: ['animation-ar'], note: 'قناة رافعة للحلقات؛ لا تُعامل كجهة إنتاج أو مالك حقوق. تُفهرس الحلقات بأرقامها وعناوينها، ويجب احترام إعدادات التضمين والإتاحة.' },
  { id: 'captain-majid-ar', name: 'الكابتن ماجد | Captain Majid Arabic', type: 'قناة رسمية على YouTube', region: 'حسب الفيديو', language: 'العربية', url: 'https://www.youtube.com/@CaptainMajidArabic', sections: ['animation-ar'], note: 'قناة الكابتن ماجد العربية؛ قوائم حلقات منشورة من القناة نفسها.' },
  { id: 'archive', name: 'Internet Archive — Animation', type: 'أرشيف — يلزم فحص الحقوق لكل عنوان', region: 'عالمي', language: 'متعدد', url: 'https://archive.org/details/animationandcartoons', sections: ['animation', 'open'], note: 'مجموعة أرشيفية كبيرة، لكن وجود العمل في الأرشيف لا يثبت وحده حق إعادة عرضه.' },
  { id: 'tms', name: 'TMS Anime', type: 'قناة رسمية', region: 'حسب الفيديو', language: 'ياباني / إنجليزي', url: 'https://tmsanime.com/anime-on-tms-official-channel', sections: ['anime', 'animation'], note: 'صفحة TMS الرسمية تعرض قوائم حلقات كاملة لعناوين مثل Sonic X وMonster Rancher وLupin؛ يلزم اختبار الإتاحة في الجزائر لكل فيديو.' },
  { id: 'muse', name: 'Muse Asia', type: 'ناشر مرخّص', region: 'آسيا أساساً', language: 'ياباني / ترجمة إنجليزية', url: 'https://www.youtube.com/@MuseAsia', sections: ['anime'], note: 'بعض الأعمال مقيدة جغرافياً؛ لا يظهر زر التشغيل قبل اختبار الجزائر.' },
  { id: 'anione', name: 'Ani-One Asia', type: 'ناشر مرخّص', region: 'آسيا أساساً', language: 'ياباني / ترجمة متعددة حسب العمل', url: 'https://www.youtube.com/@AniOneAsia', sections: ['anime'], note: 'قد يتطلب بعض المحتوى عضوية، وتختلف الحقوق حسب البلد والعنوان.' },
  { id: 'gundam', name: 'GundamInfo', type: 'قناة رسمية', region: 'حسب الفيديو', language: 'ياباني / إنجليزي', url: 'https://www.youtube.com/@GundamInfo', sections: ['anime'], note: 'أعمال مختارة من عالم Gundam؛ يجب فحص توفر كل حلقة.' },
  { id: 'toeianimation', name: 'Toei Animation', type: 'صاحب حقوق رسمي', region: 'حسب الفيديو', language: 'متعدد', url: 'https://www.toei-anim.co.jp/', sections: ['anime', 'animation'], note: 'الموقع الرسمي للاستوديو؛ لا نفترض أن كتالوج الأعمال أو حلقاتها متاح مجاناً.' },
  { id: 'wildbrain', name: 'WildBrain', type: 'ناشر رسمي', region: 'حسب القناة', language: 'إنجليزي / لغات متعددة', url: 'https://www.youtube.com/@WildBrainKids', sections: ['animation', 'kids'], note: 'قناة موثقة من WildBrain تعرض حلقات كاملة وتجميعات أسبوعية؛ التوفر والإعلانات يختلفان حسب الفيديو والبلد.' },
  { id: 'aljazeera-doc', name: 'الجزيرة الوثائقية', type: 'قناة رسمية', region: 'حسب الفيديو', language: 'العربية', url: 'https://www.youtube.com/@aljazeeradocumentary', sections: ['documentary'], note: 'قناة موثقة تضم أفلاماً وسلاسل كاملة، مع قوائم خاصة ببلدان منها الجزائر؛ يظل اختبار تشغيل كل فيديو ضرورياً.' },
  { id: 'natgeo-abu-dhabi', name: 'National Geographic Abu Dhabi', type: 'قناة رسمية', region: 'حسب الفيديو', language: 'العربية', url: 'https://www.youtube.com/@natgeoabudhabime', sections: ['documentary'], note: 'القناة الرسمية تنشر حلقات وثائقية كاملة بالعربية؛ يجب اختبار كل رابط وتوفره في الجزائر.' },
  { id: 'dw-doc', name: 'DW Documentary', type: 'قناة رسمية', region: 'حسب الفيديو', language: 'لغات متعددة', url: 'https://www.youtube.com/@DWDocumentary', sections: ['documentary'], note: 'قناة DW الرسمية بالإنجليزية؛ توجد قناة عربية مستقلة أيضاً. يجب فحص لغة كل فيديو وحقوق التضمين.' },
  { id: 'dw-doc-ar', name: 'DW Documentary — العربية', type: 'قناة رسمية', region: 'حسب الفيديو', language: 'العربية', url: 'https://www.youtube.com/dwdocarabia', sections: ['documentary'], note: 'القناة العربية الرسمية لـ DW؛ تُفهرس الوثائقيات المنشورة رسمياً فقط.' },
  { id: 'wildbrain-action', name: 'WildBrain Action Arena', type: 'قناة رسمية موثقة', region: 'حسب الفيديو', language: 'إنجليزي / لغات متعددة', url: 'https://www.youtube.com/@WildBrainActionArena', sections: ['animation', 'kids'], note: 'تنشر حلقات كاملة وتجميعات من علامات WildBrain؛ تحقق من كل فيديو ومن ملاءمته العمرية.' },
  { id: 'pink-panther', name: 'Official Pink Panther', type: 'قناة رسمية موثقة', region: 'حسب الفيديو', language: 'الإنجليزية', url: 'https://www.youtube.com/@pinkpanther', sections: ['animation', 'kids'], note: 'القناة الرسمية لمحتوى Pink Panther؛ أُدرجت التجميعات المنشورة من الناشر فقط، واللغة والإتاحة تُفحصان لكل فيديو.' },
  { id: 'wb-kids', name: 'WB Kids', type: 'قناة رسمية موثقة', region: 'حسب الفيديو', language: 'إنجليزي', url: 'https://www.youtube.com/@wbkids', sections: ['animation', 'kids'], note: 'مقاطع وتجميعات رسمية من Looney Tunes وTom & Jerry وScooby-Doo؛ ليست كل المنشورات حلقات كاملة.' },
  { id: 'warner-classics', name: 'Warner Bros. Classics', type: 'قناة رسمية موثقة — صاحب الحقوق', region: 'حسب الفيديو', language: 'الإنجليزية', url: 'https://www.youtube.com/@warnerbrosclassics', sections: ['animation', 'kids'], note: 'تنشر تجميعات رسمية لحلقات توم وجيري الكلاسيكية؛ تُسجل أسماء الحلقات داخل كل تجميعة عندما يذكرها الناشر.' },
  { id: 'sesame-street', name: 'Sesame Street', type: 'قناة رسمية موثقة', region: 'حسب الفيديو', language: 'إنجليزي', url: 'https://www.youtube.com/@SesameStreet', sections: ['animation', 'kids'], note: 'تنشر حلقات كاملة ومحتوى تعليمي للأطفال؛ يوتيوب أعلن عن أكثر من 100 حلقة كاملة متاحة مجاناً، لكن الإتاحة الجغرافية لكل فيديو تحتاج اختباراً.' },
  { id: 'pbs-kids', name: 'PBS KIDS', type: 'موقع رسمي', region: 'قد يكون مقيداً جغرافياً', language: 'إنجليزي', url: 'https://pbskids.org/videos', sections: ['animation', 'kids', 'documentary'], note: 'صفحة فيديو رسمية تعرض حلقات كاملة من برامج أطفال؛ لا نفترض عمل المشغل خارج الولايات المتحدة.' },
  { id: 'frontline', name: 'FRONTLINE PBS', type: 'ناشر رسمي', region: 'حسب العمل', language: 'الإنجليزية', url: 'https://www.youtube.com/@frontline', sections: ['documentary'], note: 'وثائقيات وتحقيقات؛ بعض الأعمال قد تكون مقيدة إقليمياً.' },
  { id: 'pbs-terra', name: 'PBS Terra', type: 'ناشر رسمي من PBS Digital Studios', region: 'حسب الفيديو', language: 'الإنجليزية', url: 'https://www.youtube.com/@pbsterra', sections: ['documentary'], note: 'علوم وطبيعة ومناخ وتكنولوجيا؛ قناة رسمية من PBS Digital Studios. التوفر والتضمين يتغيران حسب الفيديو والبلد.' },
  { id: 'free-documentary-history', name: 'Free Documentary — History', type: 'ناشر وثائقي', region: 'حسب الفيديو', language: 'الإنجليزية', url: 'https://www.youtube.com/@FreeDocumentaryHistory', sections: ['documentary'], note: 'قناة تاريخية تابعة لشبكة Free Documentary؛ أضف الأعمال المحددة فقط بعد التأكد من اكتمال الفيلم وهوية الناشر.' },
  { id: 'free-documentary-nature', name: 'Free Documentary — Nature', type: 'ناشر وثائقي', region: 'حسب الفيديو', language: 'الإنجليزية', url: 'https://www.youtube.com/@FreeDocumentaryNature', sections: ['documentary'], note: 'قناة الطبيعة والحياة البرية التابعة لشبكة Free Documentary؛ تشمل أفلاماً طويلة عن الحيوانات والبحار والبيئات الطبيعية.' },
  { id: 'free-documentary-ocean', name: 'Free Documentary — Ocean', type: 'ناشر وثائقي', region: 'حسب الفيديو', language: 'الإنجليزية', url: 'https://www.youtube.com/@FreeDocumentaryOcean', sections: ['documentary'], note: 'قناة المحيطات التابعة لشبكة Free Documentary؛ تعرض وثائقيات عن الحياة البحرية والشعاب والبحار العميقة.' },
  { id: 'spacetoon', name: 'Spacetoon — سبيستون', type: 'قناة رسمية موثقة', region: 'حسب الفيديو', language: 'العربية — دبلجة', url: 'https://www.youtube.com/@spacetoonyoutube', sections: ['animation-ar', 'kids'], note: 'القناة الرسمية لسبيستون تنشر أعمال أنمي ورسوم متحركة باللغة العربية ومجموعات حلقات كاملة؛ أُدرجت العناوين ذات الفيديوهات المحددة فقط، ويظل التوفر الجغرافي وسياسة التضمين تابعين للناشر.' },
  { id: 'cartoon-network-mena', name: 'Cartoon Network MENA — كرتون نتورك بالعربية', type: 'قناة رسمية موثقة', region: 'حسب الفيديو', language: 'العربية — دبلجة', url: 'https://www.youtube.com/@CartoonNetworkMENA', sections: ['animation-ar', 'kids'], note: 'قناة كرتون نتورك الرسمية للشرق الأوسط وشمال أفريقيا؛ تنشر تجميعات وحلقات ومقاطع عربية من أعمالها. يجب التحقق من طبيعة كل فيديو وإتاحته.' },
  { id: 'nickelodeon-arabia', name: 'Nickelodeon Arabia — نيكلوديون العربية', type: 'قناة رسمية موثقة', region: 'حسب الفيديو', language: 'العربية — دبلجة', url: 'https://www.youtube.com/@NickelodeonArabia', sections: ['animation-ar', 'kids'], note: 'قناة عربية رسمية لأعمال مثل سبونج بوب ومنزل لاود والسنافر؛ تُضاف العناوين المحددة فقط مع صورها المطابقة.' },
  { id: 'majid-kids', name: 'Majid Kids — ماجد', type: 'قناة رسمية موثقة', region: 'حسب الفيديو', language: 'العربية', url: 'https://www.youtube.com/@MajidKids', sections: ['animation-ar', 'kids'], note: 'قناة ماجد الرسمية التابعة لشبكة أبوظبي للإعلام؛ تضم حلقات كرتونية عربية أصلية ومدبلجة ومحتوى تعليمياً للأطفال.' },
  { id: 'arte', name: 'ARTE — وثائقيات بالفرنسية', type: 'ناشر رسمي موثق', region: 'حسب الفيديو', language: 'الفرنسية', url: 'https://www.youtube.com/@arte', sections: ['documentary'], note: 'قناة ARTE الرسمية تنشر وثائقيات كاملة وتقارير بالفرنسية؛ قد تكون بعض الأعمال محددة المدة أو مقيدة حسب البلد.' },
  { id: 'viz', name: 'VIZ Media', type: 'ناشر / صاحب حقوق رسمي', region: 'حسب الفيديو؛ يلزم فحص الجزائر', language: 'ياباني / ترجمة إنجليزية حسب العمل', url: 'https://www.youtube.com/@vizmedia/playlists', sections: ['anime'], note: 'VIZ أعلن عن قوائم حلقات وأفلام رسمية على YouTube لعناوين منها Naruto وDeath Note وHunter x Hunter وInuyasha. التوفر يختلف حسب البلد؛ تقارير 2023 وثّقت حجب بعض القوائم خارج الولايات المتحدة، لذلك لا تُعرض كمتاحة في الجزائر قبل اختبار التشغيل.' },
  {
    id: 'our-planet-hd-arabic-playlist',
    name: 'OUR PLANET HD | حلقات كاملة | الترجمة العربية',
    type: 'قناة أو مصدر وثائقي',
    region: 'حسب الفيديو',
    language: 'العربية',
    url: 'https://www.youtube.com/playlist?list=PL-RGV0tjvaHuir3GYoRRISteypul4aKnN',
    sections: ['documentary'],
    note: 'قائمة تشغيل عامة وليست قناة ناشرة مؤكدة؛ تُفهرس كمدخل اكتشاف فقط، ولا تُضاف حلقاتها للمشغل إلا بعد التحقق من الناشر الأصلي ومدة الفيديو وإمكانية التضمين.'
  },
  {
    id: 'free-documentary',
    name: 'Free Documentary',
    type: 'قناة أو مصدر وثائقي',
    region: 'حسب الفيديو',
    language: 'الإنجليزية',
    url: 'https://www.youtube.com/@FreeDocumentary',
    sections: ['documentary'],
    note: 'مصدر مرجعي؛ يجب التحقق من هوية الناشر وإمكانية التضمين والإتاحة لكل فيديو.'
  },
  {
    id: 'pbs-nova',
    name: 'PBS NOVA',
    type: 'قناة أو مصدر وثائقي',
    region: 'حسب الفيديو',
    language: 'الإنجليزية',
    url: 'https://www.youtube.com/@novapbs',
    sections: ['documentary'],
    note: 'مصدر مرجعي؛ يجب التحقق من هوية الناشر وإمكانية التضمين والإتاحة لكل فيديو.'
  },
  {
    id: 'smithsonian',
    name: 'Smithsonian Channel',
    type: 'قناة أو مصدر وثائقي',
    region: 'حسب الفيديو',
    language: 'الإنجليزية',
    url: 'https://www.youtube.com/@SmithsonianChannel',
    sections: ['documentary'],
    note: 'مصدر مرجعي؛ يجب التحقق من هوية الناشر وإمكانية التضمين والإتاحة لكل فيديو.'
  },
  {
    id: 'alwathaeqya-egypt',
    name: 'الوثائقية المصرية | AlWathaeqya',
    type: 'قناة أو مصدر وثائقي',
    region: 'حسب الفيديو',
    language: 'العربية',
    url: 'https://www.youtube.com/@AlWathaeqya',
    sections: ['documentary'],
    note: 'قناة موثقة؛ اختر الأفلام الكاملة المنشورة من الحساب الرسمي فقط.'
  },
  {
    id: 'quest-arabiya',
    name: 'كويست عربية | Quest Arabiya',
    type: 'قناة أو مصدر وثائقي',
    region: 'حسب الفيديو',
    language: 'العربية',
    url: 'https://www.youtube.com/@quest.arabiya',
    sections: ['documentary'],
    note: 'قناة موثقة؛ الأولوية للأفلام الطويلة عن البراري والحياة البرية والاستكشاف.'
  },
  {
    id: 'animal-planet',
    name: 'Animal Planet',
    type: 'قناة أو مصدر وثائقي',
    region: 'حسب الفيديو',
    language: 'الإنجليزية',
    url: 'https://www.youtube.com/@animalplanet',
    sections: ['documentary'],
    note: 'قناة موثقة؛ لا تُضاف إلا الحلقات المتاحة للتضمين.'
  },
  {
    id: 'history-channel',
    name: 'HISTORY Channel',
    type: 'قناة أو مصدر وثائقي',
    region: 'حسب الفيديو',
    language: 'الإنجليزية',
    url: 'https://www.youtube.com/@HISTORY',
    sections: ['documentary'],
    note: 'قناة موثقة؛ قوائم السلاسل والحلقات الكاملة بحسب الإتاحة.'
  },
  {
    id: 'asharq-documentary',
    name: 'الشرق الوثائقية | Asharq Documentary',
    type: 'قناة أو مصدر وثائقي',
    region: 'حسب الفيديو',
    language: 'العربية',
    url: 'https://www.youtube.com/@AsharqDoc',
    sections: ['documentary'],
    note: 'قناة موثقة؛ أفلام طويلة في التاريخ والعلوم والاقتصاد والتحقيقات.'
  },
  {
    id: 'aljazeera-360',
    name: 'الجزيرة 360',
    type: 'قناة أو مصدر وثائقي',
    region: 'حسب الفيديو',
    language: 'العربية',
    url: 'https://www.youtube.com/@aljazeera360',
    sections: ['documentary'],
    note: 'قناة موثقة؛ ننتقي منها الوثائقيات والسلاسل المعرفية فقط.'
  },
  {
    id: 'discovery-channel',
    name: 'Discovery Channel',
    type: 'قناة أو مصدر وثائقي',
    region: 'حسب الفيديو',
    language: 'الإنجليزية',
    url: 'https://www.discovery.com/',
    sections: ['documentary'],
    note: 'مصدر رسمي للناشر؛ لم يُثبت بعد رابط قناة YouTube المناسبة أو قائمة تشغيل رسمية قابلة للتضمين.'
  },
  {
    id: 'rt-arabic-docs',
    name: 'RT Arabic الوثائقية',
    type: 'قناة أو مصدر وثائقي',
    region: 'حسب الفيديو',
    language: 'العربية',
    url: 'https://www.youtube.com/@RTArabicDoc',
    sections: ['documentary'],
    note: 'رابط قناة مقدم من المستخدم؛ تُراجع هوية الناشر والفيديوهات الفردية قبل اعتماد أي مادة قابلة للتشغيل.'
  },
  {
    id: 'al-arabiya-doc',
    name: 'العربية الوثائقية | Al Arabiya Documentary',
    type: 'قناة أو مصدر وثائقي',
    region: 'حسب الفيديو',
    language: 'العربية',
    url: 'https://www.youtube.com/@AlArabiyaDoc',
    sections: ['documentary'],
    note: 'رابط قناة مقدم من المستخدم؛ تُراجع هوية الناشر والفيديوهات الفردية قبل اعتماد أي مادة قابلة للتشغيل.'
  },
  {
    id: 'bbc-news-arabic-docs',
    name: 'BBC News عربي | وثائقيات',
    type: 'قناة أو مصدر وثائقي',
    region: 'حسب الفيديو',
    language: 'العربية',
    url: 'https://www.youtube.com/@BBCNewsArabic',
    sections: ['documentary'],
    note: 'قناة أخبار عربية؛ تُفهرس المواد الوثائقية فقط بعد التحقق من أنها فيلم أو حلقة كاملة وليست تقريراً إخبارياً قصيراً.'
  },
  {
    id: 'daheeh-new-media-academy',
    name: 'الدحيح | New Media Academy Life',
    type: 'قناة أو مصدر وثائقي',
    region: 'حسب الفيديو',
    language: 'العربية',
    url: 'https://www.youtube.com/@NewMedia_Life',
    sections: ['documentary'],
    note: 'محتوى علمي ومعرفي؛ يصنف في قسم الوثائقيات العلمية/المعرفة بعد التحقق من كل فيديو ومدته.'
  },
  {
    id: 'shahid-docs',
    name: 'شاهد | قسم الوثائقيات',
    type: 'قناة أو مصدر وثائقي',
    region: 'حسب الفيديو',
    language: 'العربية',
    url: 'https://shahid.mbc.net/',
    sections: ['documentary'],
    note: 'منصة بث وليست قائمة YouTube عامة؛ لا يُعرض محتواها كقابل للتشغيل دون مسار تضمين مصرح به داخل DZ VISION.'
  },
];

/**
 * Official trailer publishers; discovery links only, not a guarantee of title availability.
 */
export const CINEMA_TRAILER_PUBLISHERS = [
  { id: 'warner', name: 'Warner Bros.', shortName: 'WB', logoUrl: 'https://www.warnerbros.com/assets/images/home/wb/logo.png', url: 'https://www.youtube.com/@WarnerBros' },
  { id: 'universal', name: 'Universal Pictures', shortName: 'UNIVERSAL', logoUrl: 'https://image.tmdb.org/t/p/w500/8lvHyhjr8oUKOOy2dKXoALWKdp0.png', url: 'https://www.youtube.com/@UniversalPictures' },
  { id: 'sony', name: 'Sony Pictures Entertainment', shortName: 'SONY', logoUrl: 'https://toppng.com/uploads/preview/sony-pictures-entertainment-vector-logo-11574039107zxdxtsgrni.png', url: 'https://www.youtube.com/@SonyPictures' },
  { id: 'paramount', name: 'Paramount Pictures', shortName: 'PARAMOUNT', logoUrl: 'https://image.tmdb.org/t/p/w500/jay6WcMgagAklUt7i9Euwj1pzTF.png', url: 'https://www.youtube.com/@ParamountPictures' },
  { id: 'disney', name: 'Disney', shortName: 'DISNEY', logoUrl: 'https://image.tmdb.org/t/p/w500/wdrCwmRnLFJhEoH8GSfymY85KHT.png', url: 'https://www.youtube.com/@Disney' },
  { id: 'lionsgate', name: 'Lionsgate Movies', shortName: 'LIONSGATE', logoUrl: 'https://download.logo.wine/logo/Lionsgate_Films/Lionsgate_Films-Logo.wine.png', url: 'https://www.youtube.com/@LionsgateMovies' },
  { id: 'a24', name: 'A24', shortName: 'A24', logoUrl: 'https://image.tmdb.org/t/p/w500/1ZXsGaFPgrgS6ZZGS37AqD5uU12.png', url: 'https://www.youtube.com/@A24' },
  { id: 'netflix', name: 'Netflix', shortName: 'NETFLIX', logoUrl: 'https://image.tmdb.org/t/p/original/wwemzKWzjKYJFfCeiB57q3r4Bcm.svg', url: 'https://www.youtube.com/@Netflix' },
  { id: 'prime-video', name: 'Prime Video', shortName: 'prime video', logoUrl: 'https://www.citypng.com/public/uploads/preview/amazon-prime-video-logo-701751694791996ao7e8c1nk5.png?v=2026030116', url: 'https://www.youtube.com/@PrimeVideo' },
  { id: 'apple-tv', name: 'Apple TV', shortName: 'Apple TV+', logoUrl: 'https://image.tmdb.org/t/p/w500/9icYBfYFcwgCbky5VdGUIKJ4C5i.png', url: 'https://www.youtube.com/@AppleTV' },
  { id: 'studiocanal', name: 'STUDIOCANAL', shortName: 'STUDIOCANAL', logoUrl: 'https://s3.amazonaws.com/cdn.designcrowd.com/blog/40-Famous-Film-Company-Logos/StudioCanal.png', url: 'https://www.youtube.com/@studiocanalinternational' },
];
export const CINEMA_ITEMS = [
  { id: 'spacetoon-romeo-ep1', seriesId: 'romeo-and-black-brothers', episodeNumber: 1, seasonNumber: 1, title: 'كنوز سبيستون | عهد الأصدقاء | الحلقة الأولى كاملة', originalTitle: 'Romeo and the Black Brothers — Episode 1', section: 'animation-ar', year: 2024, kind: 'حلقة كاملة', language: 'العربية — دبلجة', sourceId: 'spacetoon', officialUrl: 'https://www.youtube.com/watch?v=3eS7JevK3Dk', videoId: '3eS7JevK3Dk', thumbnailUrl: 'https://i.ytimg.com/vi/3eS7JevK3Dk/hqdefault.jpg', description: 'الحلقة الأولى من عهد الأصدقاء ضمن فقرة كنوز سبيستون، منشورة على قناة Spacetoon الموثقة. تشغيل الناشر المضمن؛ الإتاحة في الجزائر تُختبر عند الفتح.' },
  { id: 'spacetoon-romeo-ep2', seriesId: 'romeo-and-black-brothers', episodeNumber: 2, seasonNumber: 1, title: 'كنوز سبيستون | عهد الأصدقاء | الحلقة الثانية كاملة', originalTitle: 'Romeo and the Black Brothers — Episode 2', section: 'animation-ar', year: 2024, kind: 'حلقة كاملة', language: 'العربية — دبلجة', sourceId: 'spacetoon', officialUrl: 'https://www.youtube.com/watch?v=Iont5G3Yv6o', videoId: 'Iont5G3Yv6o', thumbnailUrl: 'https://i.ytimg.com/vi/Iont5G3Yv6o/hqdefault.jpg', description: 'الحلقة الثانية من عهد الأصدقاء ضمن فقرة كنوز سبيستون، منشورة على قناة Spacetoon الموثقة. تشغيل الناشر المضمن؛ الإتاحة في الجزائر تُختبر عند الفتح.' },
  { id: 'spacetoon-red-haired-anne-ep1', title: 'كنوز سبيستون | ذات الشعر الأحمر | الحلقة الأولى كاملة', originalTitle: 'Anne of Green Gables — Episode 1', section: 'animation-ar', year: 2025, kind: 'حلقة كاملة', language: 'العربية — دبلجة', sourceId: 'spacetoon', officialUrl: 'https://www.youtube.com/watch?v=JMW6ks3HA40', videoId: 'JMW6ks3HA40', thumbnailUrl: 'https://i.ytimg.com/vi/JMW6ks3HA40/hqdefault.jpg', description: 'الحلقة الأولى من ذات الشعر الأحمر ضمن فقرة كنوز سبيستون، منشورة على قناة Spacetoon الموثقة. تشغيل الناشر المضمن؛ الإتاحة في الجزائر تُختبر عند الفتح.' },

  { id: 'dw-space-power', title: 'صراع النفوذ في الفضاء | هل يبدأ سباق فضائي جديد؟', originalTitle: 'Space power struggle: Is a new space race looming?', section: 'documentary', year: 2026, kind: 'فيلم وثائقي', language: 'الإنجليزية', sourceId: 'dw-doc', officialUrl: 'https://www.youtube.com/watch?v=GC7w_HFW64I', videoId: 'GC7w_HFW64I', thumbnailUrl: 'https://i.ytimg.com/vi/GC7w_HFW64I/hqdefault.jpg', description: 'وثائقي من DW عن التنافس الدولي والتجاري على البنية التحتية الفضائية والأقمار الصناعية والقواعد التي ستحكم مستقبل الفضاء.' },
  { id: 'dw-arabic-journalism-intelligence', title: 'الصحفيون وجهاز الاستخبارات الألماني', originalTitle: 'وثائقي | الصحفيون وجهاز الاستخبارات الألماني', section: 'documentary', year: 2026, kind: 'فيلم وثائقي', language: 'العربية', sourceId: 'dw-doc-ar', officialUrl: 'https://www.youtube.com/watch?v=sT82OsL0OlQ', videoId: 'sT82OsL0OlQ', thumbnailUrl: 'https://i.ytimg.com/vi/sT82OsL0OlQ/hqdefault.jpg', description: 'وثائقي عربي من DW يتناول العلاقة بين الصحافة وأجهزة الاستخبارات والتحقيقات الصحفية وفضيحة مراقبة الصحفيين في ألمانيا.' },
  { id: 'natgeo-mediterranean-lost-worlds', title: 'عوالم البحر المتوسط المفقودة | اكتشاف عالم المحيطات', originalTitle: 'Lost Worlds of the Mediterranean', section: 'documentary', year: 2026, kind: 'فيلم وثائقي', language: 'العربية', sourceId: 'natgeo-abu-dhabi', officialUrl: 'https://www.youtube.com/watch?v=IKfy_U2-b5Q', videoId: 'IKfy_U2-b5Q', thumbnailUrl: 'https://i.ytimg.com/vi/IKfy_U2-b5Q/hqdefault.jpg', description: 'وثائقي من ناشونال جيوغرافيك أبوظبي عن عوالم البحر المتوسط واكتشافاته البحرية.' },
  { id: 'arte-hackers-privacy', title: 'القراصنة: انتهاك الخصوصية', originalTitle: 'Hackers : L’intimité violée', section: 'documentary', year: 2026, kind: 'فيلم وثائقي', language: 'الفرنسية', sourceId: 'arte', officialUrl: 'https://www.youtube.com/watch?v=pmn3RGokZOM', videoId: 'pmn3RGokZOM', thumbnailUrl: 'https://i.ytimg.com/vi/pmn3RGokZOM/hqdefault.jpg', description: 'وثائقي فرنسي من ARTE عن الجرائم السيبرانية وآثار الاختراقات على الأفراد والمؤسسات وسبل الوقاية. صفحة الناشر تشير إلى أن إعادة المشاهدة متاحة حتى 21 يناير 2027.' },
  { id: 'cn-ben10-classic-ar', title: 'بن 10 الكلاسيكي | بدايات ونهايات الموسم الأول', originalTitle: 'Ben 10 Classic', section: 'animation-ar', year: 2025, kind: 'مجموعة حلقات مختارة مدبلجة', language: 'العربية — دبلجة', sourceId: 'cartoon-network-mena', officialUrl: 'https://www.youtube.com/watch?v=TMIzM9oIZjE', videoId: 'TMIzM9oIZjE', thumbnailUrl: 'https://i.ytimg.com/vi/TMIzM9oIZjE/hqdefault.jpg', description: 'تجميعة رسمية من كرتون نتورك بالعربية تعرض الحلقة الأولى والأخيرة من الموسم الأول لبن 10 الكلاسيكي. ليست بديلاً عن جميع حلقات المسلسل؛ التشغيل عبر مشغّل الناشر.' },
  { id: 'cn-ben10-ar', title: 'بن 10 | بداية ونهاية الموسم الأول', originalTitle: 'Ben 10', section: 'animation-ar', year: 2026, kind: 'مجموعة حلقات مختارة مدبلجة', language: 'العربية — دبلجة', sourceId: 'cartoon-network-mena', officialUrl: 'https://www.youtube.com/watch?v=CqnTLtJN0_8', videoId: 'CqnTLtJN0_8', thumbnailUrl: 'https://i.ytimg.com/vi/CqnTLtJN0_8/hqdefault.jpg', description: 'تجميعة رسمية من كرتون نتورك بالعربية تعرض بدايات ونهايات مواسم بن 10. الفيديو تجميعة مختارة وليس حلقات المسلسل كاملة.' },
  { id: 'majid-zakia-toy-shop-ar', title: 'زكية الذكية | محل الألعاب', originalTitle: 'Zakia the Smart', section: 'animation-ar', year: 2026, kind: 'حلقة رسوم متحركة كاملة', language: 'العربية', sourceId: 'majid-kids', officialUrl: 'https://www.youtube.com/watch?v=x2s2lgMs6II', videoId: 'x2s2lgMs6II', thumbnailUrl: 'https://i.ytimg.com/vi/x2s2lgMs6II/hqdefault.jpg', description: 'حلقة كاملة من «زكية الذكية» منشورة على قناة Majid Kids الرسمية. التشغيل عبر مشغّل الناشر، مع الالتزام بقيود الإتاحة وسياسة القناة.' },
  { id: 'majid-fateen-balls-ar', title: 'فطين | كرات فطين', originalTitle: 'Fateen', section: 'animation-ar', year: 2026, kind: 'حلقة رسوم متحركة كاملة', language: 'العربية', sourceId: 'majid-kids', officialUrl: 'https://www.youtube.com/watch?v=8NoBhui-Lx4', videoId: '8NoBhui-Lx4', thumbnailUrl: 'https://i.ytimg.com/vi/8NoBhui-Lx4/hqdefault.jpg', description: 'حلقة كاملة من سلسلة فطين التعليمية على قناة Majid Kids الرسمية. صورة البطاقة مأخوذة من معرّف الفيديو نفسه.' },
  { id: 'spacetoon-maruko-first-three-ar', title: 'ماروكو الصغيرة | الحلقات الثلاث الأولى', originalTitle: 'Chibi Maruko-chan | First Three Episodes', section: 'animation-ar', year: 2026, kind: 'تجميعة ثلاث حلقات', language: 'العربية — دبلجة', sourceId: 'spacetoon', officialUrl: 'https://www.youtube.com/watch?v=OMbPlfL2VMY', videoId: 'OMbPlfL2VMY', thumbnailUrl: 'https://i.ytimg.com/vi/OMbPlfL2VMY/hqdefault.jpg', description: 'أول ثلاث حلقات من ماروكو الصغيرة منشورة على قناة سبيستون الرسمية بتاريخ 28 يناير 2026. صورة البطاقة من الفيديو نفسه، والتشغيل داخل DZ VISION عبر مشغل الناشر.' },
  { id: 'spacetoon-cocotama-group-8', title: 'كوكوتاما | المجموعة الثامنة', originalTitle: 'Spacetoon | Cocotama | Group 8', section: 'animation-ar', year: 2022, kind: 'مجموعة حلقات', language: 'العربية — دبلجة', sourceId: 'spacetoon', officialUrl: 'https://www.youtube.com/watch?v=LnN6EQ8eO-k', videoId: 'LnN6EQ8eO-k', thumbnailUrl: 'https://i.ytimg.com/vi/LnN6EQ8eO-k/hqdefault.jpg', description: 'مجموعة حلقات من كوكوتاما منشورة على قناة سبيستون الرسمية. صورة البطاقة من الفيديو نفسه، والتشغيل عبر مشغل YouTube المضمن داخل DZ VISION.' },
  { id: 'spacetoon-calimero-ar', title: 'كاليميرو | مغامرات الصداقة', originalTitle: 'Calimero', section: 'animation-ar', year: 2025, kind: 'مجموعة حلقات رسوم متحركة مدبلجة', language: 'العربية — دبلجة', sourceId: 'spacetoon', officialUrl: 'https://www.youtube.com/watch?v=8EUAg8A8HdY', videoId: '8EUAg8A8HdY', thumbnailUrl: 'https://i.ytimg.com/vi/8EUAg8A8HdY/hqdefault.jpg', description: 'مجموعة حلقات من مسلسل كاليميرو منشورة على قناة سبيستون الرسمية، مع دبلجة عربية. التشغيل عبر مشغّل الناشر؛ لا يعني إدراج الفيديو ضمان توفره في كل بلد أو امتلاك حقوق إعادة نشره.' },
  { id: 'free-doc-banda-sea', title: 'بحر باندا | الحياة في أعمق بحار العالم', originalTitle: 'The Banda Sea: Life in the Deepest Sea on Earth', section: 'documentary', year: 2026, kind: 'فيلم وثائقي عن الطبيعة والبحار', language: 'الإنجليزية', sourceId: 'free-documentary-nature', officialUrl: 'https://www.youtube.com/watch?v=aHuLeiTBR_U', videoId: 'aHuLeiTBR_U', thumbnailUrl: 'https://i.ytimg.com/vi/aHuLeiTBR_U/hqdefault.jpg', description: 'وثائقي من القناة الرسمية Free Documentary — Nature عن الحياة البحرية في بحر باندا قرب إندونيسيا، وأسماك القرش والشعاب والكائنات التي تعيش في الأعماق.' },
  { id: 'aljazeera-al-jazari-candle-clock', title: 'ساعة الجزري | كيف تعمل ساعة الشمع؟', originalTitle: 'آلات صنعها المسلمون | الجزيرة الوثائقية', section: 'documentary', year: 2026, kind: 'فيلم وثائقي قصير', language: 'العربية', sourceId: 'aljazeera-doc', officialUrl: 'https://www.youtube.com/watch?v=hTH0oaSkOEQ', videoId: 'hTH0oaSkOEQ', thumbnailUrl: 'https://i.ytimg.com/vi/hTH0oaSkOEQ/hqdefault.jpg', description: 'حلقة تشرح آلية ساعة الشمع التي صممها بديع الزمان الجزري، ودور الثقل والحبل ومؤشر الدقائق في قياس الزمن.' },
  { id: 'aljazeera-banu-musa-excavator', title: 'الحفارة | كيف استُخدمت لحفر الآبار واستخراج اللؤلؤ؟', originalTitle: 'آلات صنعها المسلمون | الجزيرة الوثائقية', section: 'documentary', year: 2026, kind: 'فيلم وثائقي قصير', language: 'العربية', sourceId: 'aljazeera-doc', officialUrl: 'https://www.youtube.com/watch?v=lZ4mmzUKzmo', videoId: 'lZ4mmzUKzmo', thumbnailUrl: 'https://i.ytimg.com/vi/lZ4mmzUKzmo/hqdefault.jpg', description: 'وثائقي عن آلة حفر مبكرة صممها بنو موسى، ومبادئها الميكانيكية وصلتها بتطور الحفارات الحديثة.' },
  { id: 'aljazeera-bashir-ibrahimi', title: 'البشير الإبراهيمي | مقاومة الاستعمار وما بعد الاستقلال', originalTitle: 'الجزيرة الوثائقية', section: 'documentary', year: 2026, kind: 'فيلم وثائقي', language: 'العربية', sourceId: 'aljazeera-doc', officialUrl: 'https://www.youtube.com/watch?v=PHRqAg_SXX0', videoId: 'PHRqAg_SXX0', thumbnailUrl: 'https://i.ytimg.com/vi/PHRqAg_SXX0/hqdefault.jpg', description: 'وثائقي عن مسيرة الشيخ محمد البشير الإبراهيمي، وجهوده الإصلاحية ومواقفه خلال الاستعمار الفرنسي وبعد استقلال الجزائر.' },
  { id: 'aljazeera-tikal-lost-cities', title: 'أسرار المدن المفقودة | تيكال', originalTitle: 'كيف اختفت أعظم مدن حضارة المايا؟ | الجزيرة الوثائقية', section: 'documentary', year: 2026, kind: 'فيلم وثائقي', language: 'العربية', sourceId: 'aljazeera-doc', officialUrl: 'https://www.youtube.com/watch?v=jdpowAnxE6s', videoId: 'jdpowAnxE6s', thumbnailUrl: 'https://i.ytimg.com/vi/jdpowAnxE6s/hqdefault.jpg', description: 'رحلة إلى مدينة تيكال وحضارة المايا، تتناول العمارة والمعرفة الفلكية والهندسية وأسباب تراجع المدينة.' },
  { id: 'aljazeera-animal-navigation', title: 'حيوانات ترى المستقبل', originalTitle: 'حيوانات ترى المستقبل | الجزيرة الوثائقية', section: 'documentary', year: 2025, kind: 'فيلم وثائقي', language: 'العربية', sourceId: 'aljazeera-doc', officialUrl: 'https://www.youtube.com/watch?v=MU6_ZT5zo_s', videoId: 'MU6_ZT5zo_s', thumbnailUrl: 'https://i.ytimg.com/vi/MU6_ZT5zo_s/hqdefault.jpg', description: 'عمل منشور على قناة الجزيرة الوثائقية الرسمية؛ التشغيل عبر مشغّل الناشر بعد التحقق من الإتاحة والتضمين.' },
  { id: 'aljazeera-last-half-hour-syria', title: 'آخر نصف ساعة | ماذا حدث في دمشق ليلة سقوط الأسد؟', originalTitle: 'آخر نصف ساعة | ماذا حدث في دمشق ليلة سقوط الأسد؟.. تفاصيل تروى أول مرة', section: 'documentary', year: 2026, kind: 'فيلم وثائقي', language: 'العربية', sourceId: 'aljazeera-doc', officialUrl: 'https://www.youtube.com/watch?v=2J1aMpvqfrw', videoId: '2J1aMpvqfrw', thumbnailUrl: 'https://i.ytimg.com/vi/2J1aMpvqfrw/hqdefault.jpg', description: 'فيلم من قناة الجزيرة الوثائقية يستعيد الشهادات والمشاهد الميدانية المرتبطة بالساعات الأخيرة قبل سقوط نظام بشار الأسد، ويفحص محطات من تاريخ سوريا الحديث.' },
  { id: 'aljazeera-crime-forest-episode-4', seriesId: 'crime-in-the-forest', episodeNumber: 4, seasonNumber: 1, title: 'جريمة في الغابة | الحلقة الرابعة: خرج للاحتفال بعيد ميلاده ولم يعد', originalTitle: 'جريمة في الغابة - الحلقة 4.. خرج للاحتفال مع زوجته بعيد ميلاده ولم يعد', section: 'documentary', year: 2026, kind: 'حلقة وثائقية كاملة', language: 'العربية', sourceId: 'aljazeera-doc', officialUrl: 'https://www.youtube.com/watch?v=v4K23QYuC-E', videoId: 'v4K23QYuC-E', thumbnailUrl: 'https://i.ytimg.com/vi/v4K23QYuC-E/hqdefault.jpg', description: 'حلقة من سلسلة الجزيرة الوثائقية «جريمة في الغابة» تعيد بناء قضية جنائية عبر التحقيقات والشهادات والأدلة.' },
  { id: 'natgeo-night-of-living-dead', title: 'ليلة الموتى الأحياء | الموت قبل بزوغ الفجر', originalTitle: 'ليلة الموتى الأحياء | الموت قبل بزوغ الفجر | ناشونال جيوغرافيك أبوظبي', section: 'documentary', year: 2026, kind: 'حلقة وثائقية كاملة', language: 'العربية', sourceId: 'natgeo-abu-dhabi', officialUrl: 'https://www.youtube.com/watch?v=Ja4bpdR1Luo', videoId: 'Ja4bpdR1Luo', thumbnailUrl: 'https://i.ytimg.com/vi/Ja4bpdR1Luo/hqdefault.jpg', description: 'حلقة كاملة من ناشونال جيوغرافيك أبوظبي ضمن وثائقيات التحقيقات الليلية؛ مدة الحلقة 43:04.' },

  { id: 'natgeo-aircraft-flew-too-high', title: 'الطائرة التي حلّقت عالياً جداً | تحقيقات الكوارث الجوية', originalTitle: 'الطائرة التي حلّقت عالياً جداً | تحقيقات الكوارث الجويّة', section: 'documentary', year: 2025, kind: 'حلقة وثائقية كاملة', language: 'العربية', sourceId: 'natgeo-abu-dhabi', officialUrl: 'https://www.youtube.com/watch?v=k-Mf4_R4tmE', videoId: 'k-Mf4_R4tmE', thumbnailUrl: 'https://i.ytimg.com/vi/k-Mf4_R4tmE/hqdefault.jpg', description: 'حلقة من سلسلة تحقيقات الكوارث الجوية حول حادث طيران بدأ بظروف جوية قاسية ومشكلات في أداء الطائرة.' },
  { id: 'natgeo-ufo-witnesses', title: 'الذين مروا بالتجربة | الأجسام الطائرة المجهولة: التحقيق في المجهول', originalTitle: 'الذين مروا بالتجربة | الأجسام الطائرة المجهولة: التحقيق في المجهول', section: 'documentary', year: 2026, kind: 'حلقة وثائقية كاملة', language: 'العربية', sourceId: 'natgeo-abu-dhabi', officialUrl: 'https://www.youtube.com/watch?v=BsKEcV7cFOc', videoId: 'BsKEcV7cFOc', thumbnailUrl: 'https://i.ytimg.com/vi/BsKEcV7cFOc/hqdefault.jpg', description: 'حلقة من سلسلة الأجسام الطائرة المجهولة تعرض شهادات أشخاص يقولون إنهم مروا بتجارب مرتبطة بالظاهرة.' },
  { id: 'aljazeera-normandy-landing', title: 'أكبر إنزال بحري في التاريخ | لماذا عجز هتلر عن صده؟', originalTitle: 'أكبر إنزال بحري في التاريخ.. لماذا عجز هتلر عن صده؟', section: 'documentary', year: 2026, kind: 'فيلم وثائقي', language: 'العربية', sourceId: 'aljazeera-doc', officialUrl: 'https://www.youtube.com/watch?v=CNEB6Xmwyzc', videoId: 'CNEB6Xmwyzc', thumbnailUrl: 'https://i.ytimg.com/vi/CNEB6Xmwyzc/hqdefault.jpg', description: 'حلقة من سلسلة دبابات غيرت مجرى الحرب، تشرح إنزال نورماندي والتحديات العسكرية والتقنية التي واجهت قوات الحلفاء خلال الحرب العالمية الثانية.' },
  { id: 'spacetoon-slugterra-full-stream', title: 'سلغتيرا | حلقات كاملة', originalTitle: 'Slugterra — Full Episodes Stream', section: 'animation-ar', year: 2026, kind: 'بث مجمّع لحلقات كرتونية', language: 'العربية — دبلجة', sourceId: 'spacetoon', officialUrl: 'https://www.youtube.com/watch?v=CawP1UFWjlI', videoId: 'CawP1UFWjlI', thumbnailUrl: 'https://i.ytimg.com/vi/CawP1UFWjlI/hqdefault.jpg', description: 'بث حلقات مجمّعة من سلغتيرا على قناة سبيستون الرسمية. الفيديو منشور من الناشر؛ قد تختلف الإتاحة وإمكانية التضمين حسب البلد.' },
  { id: 'spacetoon-hani-tiger-garden', title: 'النمر هاني | الحديقة العجيبة', originalTitle: 'Hani the Tiger — The Wonderful Garden', section: 'animation-ar', year: 2022, kind: 'مقطع كرتوني رسمي', language: 'العربية — دبلجة', sourceId: 'spacetoon', officialUrl: 'https://www.youtube.com/watch?v=TdbUh7Lu4cU', videoId: 'TdbUh7Lu4cU', thumbnailUrl: 'https://i.ytimg.com/vi/TdbUh7Lu4cU/hqdefault.jpg', description: 'مقطع رسمي من النمر هاني منشور على قناة سبيستون، ويشير وصف الناشر إلى قائمة حلقات المسلسل.' },
  { id: 'spacetoon-saud-rescue-s2e1', seriesId: 'saud-rescue-center', episodeNumber: 1, seasonNumber: 2, title: 'سعود مركز الإنقاذ | الموسم الثاني — الحلقة 1', originalTitle: 'Saud Rescue Center — Part 2, Episode 1', section: 'animation-ar', year: 2026, kind: 'حلقة رسوم متحركة', language: 'العربية', sourceId: 'spacetoon', officialUrl: 'https://www.youtube.com/watch?v=C8QwGxIwaU4', videoId: 'C8QwGxIwaU4', thumbnailUrl: 'https://i.ytimg.com/vi/C8QwGxIwaU4/hqdefault.jpg', description: 'الحلقة الأولى من الجزء الثاني لسعود مركز الإنقاذ، منشورة على قناة سبيستون الرسمية.' },
  { id: 'spacetoon-adventure-palace-s6e7', seriesId: 'adventure-palace', episodeNumber: 7, seasonNumber: 6, title: 'قصر المغامرات | الجزء السادس — الحلقة 7', originalTitle: 'Adventures Palace S6E7', section: 'animation-ar', year: 2026, kind: 'حلقة رسوم متحركة', language: 'العربية', sourceId: 'spacetoon', officialUrl: 'https://www.youtube.com/watch?v=5VOmTAg4w5c', videoId: '5VOmTAg4w5c', thumbnailUrl: 'https://i.ytimg.com/vi/5VOmTAg4w5c/hqdefault.jpg', description: 'الحلقة السابعة من الموسم السادس، وفق منشورات قناة سبيستون الرسمية.' },
  { id: 'spacetoon-adventure-palace-s6e8', seriesId: 'adventure-palace', episodeNumber: 8, seasonNumber: 6, title: 'قصر المغامرات | الجزء السادس — الحلقة 8', originalTitle: 'Adventures Palace S6E8', section: 'animation-ar', year: 2026, kind: 'حلقة رسوم متحركة', language: 'العربية', sourceId: 'spacetoon', officialUrl: 'https://www.youtube.com/watch?v=s6hxR_h5mRY', videoId: 's6hxR_h5mRY', thumbnailUrl: 'https://i.ytimg.com/vi/s6hxR_h5mRY/hqdefault.jpg', description: 'الحلقة الثامنة من الموسم السادس، منشورة على قناة سبيستون الرسمية.' },
  { id: 'spacetoon-saud-rescue-episode8', seriesId: 'saud-rescue-center', episodeNumber: 8, seasonNumber: 1, title: 'سعود مركز الإنقاذ | الحلقة 8', originalTitle: 'Saud Rescue Center — Episode 8', section: 'animation-ar', year: 2026, kind: 'حلقة رسوم متحركة', language: 'العربية', sourceId: 'spacetoon', officialUrl: 'https://www.youtube.com/watch?v=EPkhIJktJYQ', videoId: 'EPkhIJktJYQ', thumbnailUrl: 'https://i.ytimg.com/vi/EPkhIJktJYQ/hqdefault.jpg', description: 'حلقة منشورة على قناة سبيستون الرسمية، وتؤكد منشورات القناة أنها الحلقة الثامنة من سعود مركز الإنقاذ.' },
  { id: 'wb-kids-tom-jerry-looney-full-episodes', seriesId: 'tom-and-jerry-classic', title: 'توم وجيري وغوكو لوني تونز | حلقات كاملة', originalTitle: 'Tom & Jerry Gokko + Looney Tunes Gokko — Full Episodes', section: 'animation', year: 2026, kind: 'تجميعة حلقات كاملة', language: 'الإنجليزية', sourceId: 'wb-kids', officialUrl: 'https://www.youtube.com/watch?v=Yijgc5ShFws', videoId: 'Yijgc5ShFws', thumbnailUrl: 'https://i.ytimg.com/vi/Yijgc5ShFws/hqdefault.jpg', description: 'تجميعة حلقات كاملة من Tom & Jerry Gokko وLooney Tunes Gokko منشورة على قناة WB Kids الرسمية.' },
  { id: 'dw-human-mystery', title: 'لغز الإنسان | ما الذي يميز الإنسان عن الحيوان؟', originalTitle: 'وثائقي | لغز الإنسان - ما الذي يميز الإنسان عن الحيوان؟', section: 'documentary', year: 2026, kind: 'فيلم وثائقي', language: 'العربية', sourceId: 'dw-doc-ar', officialUrl: 'https://www.youtube.com/watch?v=R3hXx-OveYI', videoId: 'R3hXx-OveYI', thumbnailUrl: 'https://i.ytimg.com/vi/R3hXx-OveYI/hqdefault.jpg', description: 'وثائقي من DW Documentary العربية عن تطور القدرات الإدراكية لدى الإنسان مقارنة بالحيوانات.' },

  { id: 'aljazeera-patagonia-desert-coast', title: 'باتاغونيا | الحياة عند حافة العالم — الساحل الصحراوي', originalTitle: 'باتاغونيا.. الحياة عند حافة العالم - الساحل الصحراوي', section: 'documentary', year: 2026, kind: 'فيلم وثائقي عن الطبيعة والحياة البرية', language: 'العربية', sourceId: 'aljazeera-doc', officialUrl: 'https://www.youtube.com/watch?v=HZDhfJavoJo', videoId: 'HZDhfJavoJo', thumbnailUrl: 'https://i.ytimg.com/vi/HZDhfJavoJo/hqdefault.jpg', description: 'وثائقي من الجزيرة الوثائقية عن الحياة البرية على ساحل باتاغونيا وحماية الأنواع البحرية.' },

  { id: 'aljazeera-tiktok-rise', title: 'تيك توك.. ولادة العملاق الصيني', originalTitle: 'تيك توك.. ولادة العملاق الصيني', section: 'documentary', year: 2026, kind: 'فيلم وثائقي', language: 'العربية', sourceId: 'aljazeera-doc', officialUrl: 'https://www.youtube.com/watch?v=3DuMaOvjKOc', videoId: '3DuMaOvjKOc', thumbnailUrl: 'https://i.ytimg.com/vi/3DuMaOvjKOc/hqdefault.jpg', description: 'وثائقي من الجزيرة الوثائقية يتتبع صعود تيك توك وخوارزمياته، وتقاطعات التكنولوجيا والإعلام والنفوذ الرقمي.' },
  { id: 'aljazeera-sakiet-sidi-youssef', title: 'ساقية سيدي يوسف.. يوم امتزج الدم التونسي بالجزائري', originalTitle: 'ساقية سيدي يوسف.. يوم امتزج الدم التونسي بالجزائري', section: 'documentary', year: 2026, kind: 'فيلم وثائقي', language: 'العربية', sourceId: 'aljazeera-doc', officialUrl: 'https://www.youtube.com/watch?v=E9yj7pCIdY0', videoId: 'E9yj7pCIdY0', thumbnailUrl: 'https://i.ytimg.com/vi/E9yj7pCIdY0/hqdefault.jpg', description: 'وثائقي تاريخي عن ساقية سيدي يوسف والتضامن التونسي الجزائري خلال الثورة التحريرية، وشهادات تاريخية حول آثار الهجوم وتدويل القضية الجزائرية.' },
  { id: 'aljazeera-photographer-algerian-revolution', title: 'مصور الثورة الجزائرية | كيف هزمت الصورة الاستعمار الفرنسي؟', originalTitle: 'مصور الثورة الجزائرية | كيف هزمت الصورة الاستعمار الفرنسي؟', section: 'documentary', year: 2026, kind: 'فيلم وثائقي', language: 'الإنجليزية', sourceId: 'aljazeera-doc', officialUrl: 'https://www.youtube.com/watch?v=rmXwduNTh_E', videoId: 'rmXwduNTh_E', thumbnailUrl: 'https://i.ytimg.com/vi/rmXwduNTh_E/hqdefault.jpg', description: 'وثائقي من الجزيرة الوثائقية عن المصور ستيفان لابودوفيتش ودور الصورة والأرشيف السينمائي في توثيق الثورة الجزائرية والتعريف بها دولياً.' },
  { id: 'dw-sudan-war-displacement', title: 'الحرب في السودان | الفرار من العنف والجوع', originalTitle: 'الحرب في السودان | الفرار من العنف والجوع', section: 'documentary', year: 2026, kind: 'فيلم وثائقي', language: 'العربية', sourceId: 'dw-doc-ar', officialUrl: 'https://www.youtube.com/watch?v=A5tSj1BJVvA', videoId: 'A5tSj1BJVvA', thumbnailUrl: 'https://i.ytimg.com/vi/A5tSj1BJVvA/hqdefault.jpg', description: 'وثائقي من DW العربية يرصد الأزمة الإنسانية في السودان، والنزوح ومعاناة المدنيين وشهادات الفارين من مناطق الصراع.' },

  { id: 'aljazeera-storms-young-wildlife', title: 'من رحم العواصف | كيف تتعلّم صغار الحيوانات الاعتماد على نفسها؟', originalTitle: 'من رحم العواصف | كيف تتعلّم صغار الحيوانات الاعتماد على نفسها؟', section: 'documentary', year: 2026, kind: 'فيلم وثائقي', language: 'العربية', sourceId: 'aljazeera-doc', officialUrl: 'https://www.youtube.com/watch?v=gZJEKGXrgPI', videoId: 'gZJEKGXrgPI', thumbnailUrl: 'https://i.ytimg.com/vi/gZJEKGXrgPI/hqdefault.jpg', description: 'حلقة من سلسلة من رحم العواصف ترصد تعلم صغار الثعالب القطبية والقضاعة والطيور والرنة مهارات البقاء في بيئات الشمال.' },

  { id: 'aljazeera-tanks-eastern-front', title: 'لماذا أخفق هتلر في غزو الاتحاد السوفيتي مع تفوق جيشه؟', originalTitle: 'لماذا أخفق هتلر في غزو الاتحاد السوفيتي مع تفوق جيشه؟', section: 'documentary', year: 2026, kind: 'فيلم وثائقي', language: 'العربية', sourceId: 'aljazeera-doc', officialUrl: 'https://www.youtube.com/watch?v=OQRN9oeF6pk', videoId: 'OQRN9oeF6pk', thumbnailUrl: 'https://i.ytimg.com/vi/OQRN9oeF6pk/hqdefault.jpg', description: 'الحلقة السابعة من سلسلة دبابات غيرت مجرى الحرب، وتتناول الغزو الألماني للاتحاد السوفيتي وتحول الحملة إلى حرب استنزاف.' },
  { id: 'aljazeera-bashir-ibrahimi-part-one', title: 'البشير الإبراهيمي | كيف أفشل مخططات فرنسا لطمس الهوية في الجزائر؟', originalTitle: 'البشير الإبراهيمي | كيف أفشل مخططات فرنسا لطمس الهوية في الجزائر؟', section: 'documentary', year: 2026, kind: 'فيلم وثائقي', language: 'العربية', sourceId: 'aljazeera-doc', officialUrl: 'https://www.youtube.com/watch?v=1kcsp88gvh4', videoId: '1kcsp88gvh4', thumbnailUrl: 'https://i.ytimg.com/vi/1kcsp88gvh4/hqdefault.jpg', description: 'جزء من وثائقي عن الشيخ محمد البشير الإبراهيمي، وقانون الأهالي، ومقاومة الاستعمار الفرنسي ومشروع الحفاظ على الهوية الجزائرية.' },

  { id: 'natgeo-river-jaguar', title: 'جاكوار النهر | الصيد الأسطوري', originalTitle: 'جاكوار النهر | الصيد الأسطوري', section: 'documentary', year: 2026, kind: 'حلقة وثائقية', language: 'العربية', sourceId: 'natgeo-abu-dhabi', officialUrl: 'https://www.youtube.com/watch?v=UtWvmuBaaP4', videoId: 'UtWvmuBaaP4', thumbnailUrl: 'https://i.ytimg.com/vi/UtWvmuBaaP4/hqdefault.jpg', description: 'حلقة من برنامج الصيد الأسطوري تتبع رحلة صيد جاكوار النهر.' },
  { id: 'natgeo-ghost-snake-hunt', title: 'صيد الثعبان الشبح | في البراري مع جاك راندال', originalTitle: 'صيد الثعبان الشبح | في البراري مع جاك راندال', section: 'documentary', year: 2026, kind: 'حلقة وثائقية', language: 'العربية', sourceId: 'natgeo-abu-dhabi', officialUrl: 'https://www.youtube.com/watch?v=O3DuNvUD2wA', videoId: 'O3DuNvUD2wA', thumbnailUrl: 'https://i.ytimg.com/vi/O3DuNvUD2wA/hqdefault.jpg', description: 'حلقة من برنامج في البراري مع جاك راندال عن البحث عن الثعبان الشبح.' },
  { id: 'natgeo-desert-lions', title: 'أسود الصحراء | أسرار الهند البرية', originalTitle: 'أسود الصحراء | أسرار الهند البرية', section: 'documentary', year: 2026, kind: 'حلقة وثائقية', language: 'العربية', sourceId: 'natgeo-abu-dhabi', officialUrl: 'https://www.youtube.com/watch?v=PMKSYo9dk6c', videoId: 'PMKSYo9dk6c', thumbnailUrl: 'https://i.ytimg.com/vi/PMKSYo9dk6c/hqdefault.jpg', description: 'حلقة من سلسلة أسرار الهند البرية تستكشف أسود الصحراء وبيئتها.' },
  { id: 'natgeo-submarine-raiders', title: 'غزاة الغواصات | الحرب العالمية الثانية: جحيم تحت البحار', originalTitle: 'غزاة الغواصات | الحرب العالمية الثانية: جحيم تحت البحار', section: 'documentary', year: 2026, kind: 'حلقة وثائقية', language: 'العربية', sourceId: 'natgeo-abu-dhabi', officialUrl: 'https://www.youtube.com/watch?v=aR8PCZpeoaA', videoId: 'aR8PCZpeoaA', thumbnailUrl: 'https://i.ytimg.com/vi/aR8PCZpeoaA/hqdefault.jpg', description: 'حلقة من سلسلة الحرب العالمية الثانية: جحيم تحت البحار عن غزاة الغواصات.' },

  { id: 'aljazeera-moriscos-roots', title: 'البحث عن جذوري | إسبان يكتشفون أصولهم المسلمة', originalTitle: 'البحث عن جذوري | إسبان يكتشفون أصولهم المسلمة', section: 'documentary', year: 2026, kind: 'فيلم وثائقي', language: 'العربية', sourceId: 'aljazeera-doc', officialUrl: 'https://www.youtube.com/watch?v=lWcSRzyByms', videoId: 'lWcSRzyByms', thumbnailUrl: 'https://i.ytimg.com/vi/lWcSRzyByms/hqdefault.jpg', description: 'رحلة وثائقية تتبع جذور الموريسكيين في إسبانيا، وتبحث في آثار المسلمين الذين بقوا بعد قرارات الطرد.' },
  { id: 'aljazeera-tanks-french-doctrine', title: 'الاستعداد للحرب العالمية الثانية | كيف أصبحت الدبابة سيدة المعارك البرية؟', originalTitle: 'الاستعداد للحرب العالمية الثانية | كيف أصبحت الدبابة سيدة المعارك البرية؟', section: 'documentary', year: 2026, kind: 'فيلم وثائقي', language: 'العربية', sourceId: 'aljazeera-doc', officialUrl: 'https://www.youtube.com/watch?v=0MAqmiMfFNA', videoId: '0MAqmiMfFNA', thumbnailUrl: 'https://i.ytimg.com/vi/0MAqmiMfFNA/hqdefault.jpg', description: 'حلقة من سلسلة دبابات غيرت مجرى الحرب عن تطور الدبابات الفرنسية والعقيدة العسكرية بين الحربين.' },
  { id: 'natgeo-ufo-scientists-edge', title: 'علماء على حافة الاكتشاف | الأجسام الطائرة المجهولة: التحقيق في المجهول', originalTitle: 'علماء على حافة الاكتشاف | الأجسام الطائرة المجهولة: التحقيق في المجهول', section: 'documentary', year: 2026, kind: 'فيلم وثائقي', language: 'العربية', sourceId: 'natgeo-abu-dhabi', officialUrl: 'https://www.youtube.com/watch?v=gf7xFPZSrVE', videoId: 'gf7xFPZSrVE', thumbnailUrl: 'https://i.ytimg.com/vi/gf7xFPZSrVE/hqdefault.jpg', description: 'حلقة من ناشونال جيوغرافيك أبوظبي تستعرض تحقيقات العلماء في ظاهرة الأجسام الطائرة المجهولة.' },


  { id: 'natgeo-kathmandu-crash-investigation', title: 'الانهيار فوق كاتماندو | تحقيقات الكوارث الجوية', originalTitle: 'الإنهيار فوق كاتماندو | تحقيقات الكوارث الجويّة', section: 'documentary', year: 2026, kind: 'حلقة وثائقية', language: 'العربية', sourceId: 'natgeo-abu-dhabi', officialUrl: 'https://www.youtube.com/watch?v=yQ-v7ItXdBM', videoId: 'yQ-v7ItXdBM', thumbnailUrl: 'https://i.ytimg.com/vi/yQ-v7ItXdBM/hqdefault.jpg', description: 'حلقة كاملة من سلسلة تحقيقات الكوارث الجوية حول حادث الانهيار فوق كاتماندو.' },
  { id: 'spacetoon-katuri-compilation', title: 'سبيستون | كاتوري — مغامرات الصغار في الغابة', originalTitle: 'Spacetoon | Katuri — Forest Adventures Compilation', section: 'animation-ar', year: 2026, kind: 'تجميعة حلقات', language: 'العربية — دبلجة', sourceId: 'spacetoon', officialUrl: 'https://www.youtube.com/watch?v=IY7cSDUluSY', videoId: 'IY7cSDUluSY', thumbnailUrl: 'https://i.ytimg.com/vi/IY7cSDUluSY/hqdefault.jpg', description: 'تجميعة من قناة سبيستون الرسمية تشير إلى مجموعات حلقات كاتوري الكاملة على يوتيوب؛ هذا الفيديو نفسه تجميعة ترويجية/مختارة وليس ادعاءً بأنه جميع الحلقات. التشغيل داخل DZ VISION.' },
  { id: 'regular-show-lost-tapes-cleaning-house-ar', title: 'العرض العادي | الأشرطة الضائعة — تنظيف البيت', originalTitle: 'Regular Show: The Lost Tapes | Cleaning House', section: 'animation-ar', year: 2026, kind: 'حلقة كاملة', language: 'العربية — قناة MENA الرسمية', sourceId: 'cartoon-network-mena', officialUrl: 'https://www.youtube.com/watch?v=DTmvQFVw68I', videoId: 'DTmvQFVw68I', thumbnailUrl: 'https://i.ytimg.com/vi/DTmvQFVw68I/hqdefault.jpg', description: 'حلقة كاملة منشورة على قناة Cartoon Network MENA الموثقة بتاريخ 25 سبتمبر 2026. الصوت/التقديم العربي من الناشر الرسمي؛ التشغيل داخل مشغل DZ VISION.' },
  { id: 'regular-show-lost-tapes-repair-party-ar', title: 'العرض العادي | الأشرطة الضائعة — إصلاح الشريط وحفلة سكيبس', originalTitle: 'Regular Show: The Lost Tapes | Fix the Tape & Skips Party', section: 'animation-ar', year: 2026, kind: 'حلقة كاملة', language: 'العربية — قناة MENA الرسمية', sourceId: 'cartoon-network-mena', officialUrl: 'https://www.youtube.com/watch?v=JcvOaWtbPiU', videoId: 'JcvOaWtbPiU', thumbnailUrl: 'https://i.ytimg.com/vi/JcvOaWtbPiU/hqdefault.jpg', description: 'حلقة كاملة من العرض العادي منشورة على قناة Cartoon Network MENA الموثقة بتاريخ 11 مايو 2026. التشغيل داخل DZ VISION.' },
  { id: 'tom-jerry-warner-classics-vol1', seriesId: 'tom-and-jerry-classic', title: 'توم وجيري | التجميعة الكلاسيكية الضخمة — الجزء 1', originalTitle: 'Tom and Jerry | Mega Compilation | Vol. 1', section: 'animation', year: 2025, kind: 'تجميعة حلقات كلاسيكية كاملة', language: 'الإنجليزية', sourceId: 'warner-classics', officialUrl: 'https://www.youtube.com/watch?v=j-88jrkyszQ', videoId: 'j-88jrkyszQ', thumbnailUrl: 'https://i.ytimg.com/vi/j-88jrkyszQ/hqdefault.jpg', description: 'تجميعة رسمية من Warner Bros. Classics تتجاوز 45 دقيقة، وتضم حلقات كلاسيكية مسماة مثل Jerry and the Goldfish وSalt Water Tabby وJerry’s Cousin وCruise Cat وHic-cup Pup وNeapolitan Mouse وPecos Pest وBarbecue Brawl وTom-ic Energy وغيرها.' },
  { id: 'tom-jerry-warner-classics-vol32', seriesId: 'tom-and-jerry-classic', title: 'توم وجيري | حلقات العصر الذهبي — الجزء 32', originalTitle: 'Tom and Jerry | Full Episodes Mega Compilation | Vol. 32', section: 'animation', year: 2026, kind: 'تجميعة حلقات كلاسيكية كاملة', language: 'الإنجليزية', sourceId: 'warner-classics', officialUrl: 'https://www.youtube.com/watch?v=8kk4Glh6bKY', videoId: '8kk4Glh6bKY', thumbnailUrl: 'https://i.ytimg.com/vi/8kk4Glh6bKY/hqdefault.jpg', description: 'تجميعة رسمية من Warner Bros. Classics تضم تسع حلقات كاملة مذكورة في الوصف: The Milky Waif (1946)، Zoot Cat (1944)، Mouse Trouble (1944)، Mice Follies (1954)، Cat Napping (1951)، Part Time Pal (1947)، Hatch Up Your Troubles (1949)، Jerry’s Diary (1949)، وPuss n’ Toots (1942).' },
  { id: 'tom-jerry-warner-halloween-mega', seriesId: 'tom-and-jerry-classic', title: 'توم وجيري | تجميعة الهالوين الكلاسيكية', originalTitle: 'Tom and Jerry | Halloween Mega Compilation', section: 'animation', year: 2026, kind: 'تجميعة حلقات كلاسيكية كاملة', language: 'الإنجليزية', sourceId: 'warner-classics', officialUrl: 'https://www.youtube.com/watch?v=A8jpLkXDXOk', videoId: 'A8jpLkXDXOk', thumbnailUrl: 'https://i.ytimg.com/vi/A8jpLkXDXOk/hqdefault.jpg', description: 'تجميعة رسمية من Warner Bros. Classics مدتها 41:12، تضم سبع حلقات: The Invisible Mouse (1947)، Dr. Jekyll and Mr. Mouse (1947)، Fraidy Cat (1942)، The Flying Sorceress (1956)، The Missing Mouse (1953)، Purr-Chance to Dream (1967)، وIs There A Doctor In The Mouse (1964).' },
  { id: 'tom-jerry-wb-fullscreen-classics', seriesId: 'tom-and-jerry-classic', title: 'توم وجيري | حلقات كلاسيكية بعرض الشاشة الكامل', originalTitle: 'Tom & Jerry in Full Screen | Tom & Jerry Classic Cartoon Compilation', section: 'animation', year: 2021, kind: 'تجميعة حلقات كلاسيكية', language: 'الإنجليزية', sourceId: 'wb-kids', officialUrl: 'https://www.youtube.com/watch?v=t0Q2otsqC4I', videoId: 't0Q2otsqC4I', thumbnailUrl: 'https://i.ytimg.com/vi/t0Q2otsqC4I/hqdefault.jpg', description: 'تجميعة رسمية من WB Kids مدتها 21:38، تستعرض مختارات من الحلقات الكلاسيكية المصورة بتقنية CinemaScope.' },
  { id: 'tom-jerry-gokko-seasons-1-3-part5', seriesId: 'tom-and-jerry-classic', title: 'توم وجيري غووكو | المواسم 1–3 — الجزء الخامس', originalTitle: 'Tom & Jerry Gokko Seasons 1 - 3! FULL EPISODE COMPILATION PART 5', section: 'animation', year: 2026, kind: 'تجميعة حلقات كاملة', language: 'الإنجليزية', sourceId: 'wb-kids', officialUrl: 'https://www.youtube.com/watch?v=kZCqU7m8Y0Y', videoId: 'kZCqU7m8Y0Y', thumbnailUrl: 'https://i.ytimg.com/vi/kZCqU7m8Y0Y/hqdefault.jpg', description: 'تجميعة رسمية من WB Kids مدتها 30:07 تضم حلقات من مواسم Tom and Jerry Gokko من الأول إلى الثالث.' },
  { id: 'tom-jerry-gokko-spooky-season', seriesId: 'tom-and-jerry-classic', title: 'توم وجيري غووكو | موسم الأشباح', originalTitle: 'Spooky Season! | Tom and Jerry Gokko FULL EPISODES', section: 'animation', year: 2026, kind: 'تجميعة حلقات كاملة', language: 'الإنجليزية', sourceId: 'wb-kids', officialUrl: 'https://www.youtube.com/watch?v=LwtrMPCg3J8', videoId: 'LwtrMPCg3J8', thumbnailUrl: 'https://i.ytimg.com/vi/LwtrMPCg3J8/hqdefault.jpg', description: 'تجميعة رسمية من WB Kids مدتها 30:47 من سلسلة Tom and Jerry Gokko بطابع الهالوين.' },
  { id: 'tom-jerry-gokko-mid-autumn', seriesId: 'tom-and-jerry-classic', title: 'توم وجيري غووكو | مهرجان منتصف الخريف', originalTitle: 'Mid-Aww-tumn Festival! | Tom and Jerry Gokko FULL EPISODES', section: 'animation', year: 2026, kind: 'تجميعة حلقات كاملة', language: 'الإنجليزية', sourceId: 'wb-kids', officialUrl: 'https://www.youtube.com/watch?v=1D2ttpeuXX4', videoId: '1D2ttpeuXX4', thumbnailUrl: 'https://i.ytimg.com/vi/1D2ttpeuXX4/hqdefault.jpg', description: 'تجميعة رسمية من WB Kids مدتها 20:57 تضم حلقات كاملة من Tom and Jerry Gokko.' },
  { id: 'tom-jerry-classic-halloween-tricks', seriesId: 'tom-and-jerry-classic', title: 'توم وجيري | حيل الهالوين الكلاسيكية', originalTitle: 'Classic Halloween Tricks! | Tom & Jerry', section: 'animation', year: 2026, kind: 'تجميعة كرتونية كلاسيكية', language: 'الإنجليزية', sourceId: 'wb-kids', officialUrl: 'https://www.youtube.com/watch?v=tXJTvvmcI9A', videoId: 'tXJTvvmcI9A', thumbnailUrl: 'https://i.ytimg.com/vi/tXJTvvmcI9A/hqdefault.jpg', description: 'تجميعة رسمية من WB Kids مدتها 22:26 تضم مشاهد وحلقات كلاسيكية لتوم وجيري بطابع الهالوين.' },
  { id: 'tom-jerry-fall-frenzy', seriesId: 'tom-and-jerry-classic', title: 'توم وجيري | هياج الخريف', originalTitle: 'Fall Frenzy! | Tom & Jerry', section: 'animation', year: 2026, kind: 'تجميعة كرتونية', language: 'الإنجليزية', sourceId: 'wb-kids', officialUrl: 'https://www.youtube.com/watch?v=4-QrivV_sw0', videoId: '4-QrivV_sw0', thumbnailUrl: 'https://i.ytimg.com/vi/4-QrivV_sw0/hqdefault.jpg', description: 'تجميعة رسمية من WB Kids مدتها 47:07 تضم مقاطع كرتونية لتوم وجيري بأجواء الخريف.' },
  { id: 'tom-jerry-spooky-fun', seriesId: 'tom-and-jerry-classic', title: 'توم وجيري | مرح الأشباح', originalTitle: 'Tom and Jerry’s Spooky Fun!', section: 'animation', year: 2026, kind: 'تجميعة كرتونية', language: 'الإنجليزية', sourceId: 'wb-kids', officialUrl: 'https://www.youtube.com/watch?v=883reT1MQ8w', videoId: '883reT1MQ8w', thumbnailUrl: 'https://i.ytimg.com/vi/883reT1MQ8w/hqdefault.jpg', description: 'تجميعة رسمية من WB Kids مدتها 22:58 تضم مقاطع توم وجيري الكلاسيكية بأجواء الهالوين.' },
  { id: 'tom-jerry-classic-nibbles-dec2026', seriesId: 'tom-and-jerry-classic', title: 'توم وجيري | تجميعة نيبِلز الكلاسيكية', originalTitle: 'Tom and Jerry | Classic Nibbles Mega Compilation', section: 'animation', year: 2026, kind: 'تجميعة حلقات كلاسيكية', language: 'الإنجليزية', sourceId: 'warner-classics', officialUrl: 'https://www.youtube.com/watch?v=7YgGngG2aBQ', videoId: '7YgGngG2aBQ', thumbnailUrl: 'https://i.ytimg.com/vi/7YgGngG2aBQ/hqdefault.jpg', description: 'تجميعة رسمية من Warner Bros. Classics مدتها 33:14، تضم ستة أعمال مسماة في وصف الناشر: The Milky Waif، The Little School Mouse، Safety Second، The Little Orphan، Neapolitan Mouse، وTouche, Pussy Cat!.' },
  { id: 'tom-jerry-holiday-classics-2026', seriesId: 'tom-and-jerry-classic', title: 'توم وجيري | ماراثون الرسوم الكلاسيكية للعطلة', originalTitle: 'Holiday Classic Cartoons! | Tom & Jerry MEGA COMP', section: 'animation', year: 2026, kind: 'ماراثون حلقات كلاسيكية', language: 'الإنجليزية', sourceId: 'wb-kids', officialUrl: 'https://www.youtube.com/watch?v=5u52v31YnKU', videoId: '5u52v31YnKU', thumbnailUrl: 'https://i.ytimg.com/vi/5u52v31YnKU/hqdefault.jpg', description: 'ماراثون رسمي من WB Kids مدته 59:55، منشور في 12 ديسمبر 2026؛ تجميعة طويلة من كرتون توم وجيري الكلاسيكي.' },
  { id: 'tom-jerry-warner-vol50', seriesId: 'tom-and-jerry-classic', title: 'توم وجيري | حلقات كاملة — المجلد 50', originalTitle: 'Tom and Jerry | Full Episode Mega Compilation | Vol. 50 | Warner Classics', section: 'animation', year: 2026, kind: 'تجميعة حلقات كاملة', language: 'الإنجليزية', sourceId: 'warner-classics', officialUrl: 'https://www.youtube.com/watch?v=iSOBPFII0no', videoId: 'iSOBPFII0no', thumbnailUrl: 'https://i.ytimg.com/vi/iSOBPFII0no/hqdefault.jpg', description: 'تجميعة رسمية من Warner Bros. Classics مدتها 44:05، منشورة في 6 ديسمبر 2026.' },
  { id: 'tom-jerry-warner-vol49', seriesId: 'tom-and-jerry-classic', title: 'توم وجيري | العصر الذهبي — المجلد 49', originalTitle: 'Tom and Jerry | Golden Era Mega Compilation | Vol. 49 | Warner Classics', section: 'animation', year: 2026, kind: 'تجميعة حلقات كاملة', language: 'الإنجليزية', sourceId: 'warner-classics', officialUrl: 'https://www.youtube.com/watch?v=hr8MJxHN4LE', videoId: 'hr8MJxHN4LE', thumbnailUrl: 'https://i.ytimg.com/vi/hr8MJxHN4LE/hqdefault.jpg', description: 'تجميعة رسمية من Warner Bros. Classics مدتها 45:14، منشورة في 29 نوفمبر 2026.' },
  { id: 'tom-jerry-warner-vol48', seriesId: 'tom-and-jerry-classic', title: 'توم وجيري | حلقات كاملة — المجلد 48', originalTitle: 'Tom and Jerry | Full Episode Mega Compilation | Vol. 48 | Warner Classics', section: 'animation', year: 2026, kind: 'تجميعة حلقات كاملة', language: 'الإنجليزية', sourceId: 'warner-classics', officialUrl: 'https://www.youtube.com/watch?v=qDm3SaNjJdE', videoId: 'qDm3SaNjJdE', thumbnailUrl: 'https://i.ytimg.com/vi/qDm3SaNjJdE/hqdefault.jpg', description: 'تجميعة رسمية من Warner Bros. Classics مدتها 48:08، منشورة في 22 نوفمبر 2026.' },
  { id: 'tom-jerry-warner-vol47', seriesId: 'tom-and-jerry-classic', title: 'توم وجيري | حلقات كاملة — المجلد 47', originalTitle: 'Tom and Jerry | Full Episode Mega Compilation | Vol. 47 | Warner Classics', section: 'animation', year: 2026, kind: 'تجميعة حلقات كاملة', language: 'الإنجليزية', sourceId: 'warner-classics', officialUrl: 'https://www.youtube.com/watch?v=riZ-WualjYA', videoId: 'riZ-WualjYA', thumbnailUrl: 'https://i.ytimg.com/vi/riZ-WualjYA/hqdefault.jpg', description: 'تجميعة رسمية من Warner Bros. Classics مدتها 40:22، منشورة في 15 نوفمبر 2026.' },
  { id: 'tom-jerry-warner-vol46', seriesId: 'tom-and-jerry-classic', title: 'توم وجيري | تجميعة كلاسيكية — المجلد 46', originalTitle: 'Tom and Jerry | Mega Compilation | Vol. 46 | Warner Classics', section: 'animation', year: 2026, kind: 'تجميعة حلقات كاملة', language: 'الإنجليزية', sourceId: 'warner-classics', officialUrl: 'https://www.youtube.com/watch?v=IeMA6HpU7HQ', videoId: 'IeMA6HpU7HQ', thumbnailUrl: 'https://i.ytimg.com/vi/IeMA6HpU7HQ/hqdefault.jpg', description: 'تجميعة رسمية من Warner Bros. Classics مدتها 41:05، منشورة في 8 نوفمبر 2026.' },
  { id: 'tom-jerry-tall-in-the-trap-full', seriesId: 'tom-and-jerry-classic', title: 'توم وجيري | طويل في المصيدة', originalTitle: 'Tom and Jerry | Tall in the Trap | 1962 Full Episode | Warner Classics', section: 'animation', year: 2025, kind: 'حلقة كلاسيكية كاملة', language: 'الإنجليزية', sourceId: 'warner-classics', officialUrl: 'https://www.youtube.com/watch?v=NAjaOUbfCDs', videoId: 'NAjaOUbfCDs', thumbnailUrl: 'https://i.ytimg.com/vi/NAjaOUbfCDs/hqdefault.jpg', description: 'حلقة كاملة رسمية من Warner Bros. Classics مدتها 7:47؛ جيري يسرق الجبن في الغرب القديم ويحصل توم على شارة نائب المأمور لملاحقته.' },
  { id: 'tom-jerry-quiet-please-full', seriesId: 'tom-and-jerry-classic', title: 'توم وجيري | الهدوء من فضلك', originalTitle: 'Tom and Jerry | Quiet Please! (1945 Full Episode) | Warner Classics', section: 'animation', year: 2024, kind: 'حلقة كلاسيكية كاملة', language: 'الإنجليزية', sourceId: 'warner-classics', officialUrl: 'https://www.youtube.com/watch?v=Gkysb_8N9os', videoId: 'Gkysb_8N9os', thumbnailUrl: 'https://i.ytimg.com/vi/Gkysb_8N9os/hqdefault.jpg', description: 'حلقة كاملة رسمية من Warner Bros. Classics مدتها 7:38؛ يحاول الكلب النوم بينما يواصل توم مطاردة جيري وإحداث الضجيج.' },
  { id: 'tom-jerry-doctor-jerry-classic', seriesId: 'tom-and-jerry-classic', title: 'توم وجيري | الدكتور جيري في المنزل', originalTitle: 'Tom & Jerry | Doctor Jerry in the House! | Classic Cartoon', section: 'animation', year: 2020, kind: 'حلقة كرتونية قصيرة كاملة', language: 'الإنجليزية', sourceId: 'wb-kids', officialUrl: 'https://www.youtube.com/watch?v=HJFxTsX0Ok0', videoId: 'HJFxTsX0Ok0', thumbnailUrl: 'https://i.ytimg.com/vi/HJFxTsX0Ok0/hqdefault.jpg', description: 'كرتون كلاسيكي قصير من توم وجيري منشور على قناة WB Kids الرسمية؛ المدة 4:40. في هذه المغامرة يتولى جيري رعاية توم.' },
  { id: 'tom-jerry-tales-terrifying-special', seriesId: 'tom-and-jerry-classic', title: 'حكايات توم وجيري | مغامرات مرعبة', originalTitle: 'TERRIFYING Tales | Tom and Jerry Tales', section: 'animation', year: 2026, kind: 'حلقة خاصة / تجميعة قصص', language: 'الإنجليزية', sourceId: 'wb-kids', officialUrl: 'https://www.youtube.com/watch?v=ugZMQUnfqss', videoId: 'ugZMQUnfqss', thumbnailUrl: 'https://i.ytimg.com/vi/ugZMQUnfqss/hqdefault.jpg', description: 'حلقة خاصة من Tom and Jerry Tales بطابع المغامرات المخيفة، منشورة على قناة WB Kids الرسمية بتاريخ 10 أكتوبر 2026؛ المدة 24:00.' },
  { id: 'tom-jerry-show-seasons-1-4-marathon', seriesId: 'tom-and-jerry-classic', title: 'توم وجيري شو | ماراثون المواسم 1–4', originalTitle: 'The Tom and Jerry Show MARATHON | Tom & Jerry MEGA COMP', section: 'animation', year: 2026, kind: 'ماراثون حلقات', language: 'الإنجليزية', sourceId: 'wb-kids', officialUrl: 'https://www.youtube.com/watch?v=m1juNRRnU2o', videoId: 'm1juNRRnU2o', thumbnailUrl: 'https://i.ytimg.com/vi/m1juNRRnU2o/hqdefault.jpg', posterUrl: 'https://artworks.thetvdb.com/banners/v4/series/280446/icons/60567bed2ddce.png', description: 'ماراثون رسمي من WB Kids يجمع محتوى من المواسم 1 إلى 4 من The Tom and Jerry Show. تشغيل الناشر المضمن داخل DZ VISION؛ ليس دبلجة عربية.' },
  { id: 'tom-jerry-gokko-pumpkin-spice', seriesId: 'tom-and-jerry-classic', title: 'توم وجيري غووكو | مغامرة Pumpkin Spice', originalTitle: 'Pumpkin Spice | Tom and Jerry Gokko FULL EPISODES', section: 'animation', year: 2026, kind: 'تجميعة حلقات كاملة', language: 'الإنجليزية', sourceId: 'wb-kids', officialUrl: 'https://www.youtube.com/watch?v=NFPo9SRS5hI', videoId: 'NFPo9SRS5hI', thumbnailUrl: 'https://i.ytimg.com/vi/NFPo9SRS5hI/hqdefault.jpg', description: 'تجميعة رسمية من WB Kids لسلسلة Tom and Jerry Gokko، منشورة 30 أكتوبر 2026 ومدتها 19:16. التشغيل داخل DZ VISION؛ ليست دبلجة عربية.' },
  { id: 'tom-jerry-85-years-compilation', seriesId: 'tom-and-jerry-classic', title: 'توم وجيري | 85 عاماً من المطاردات — تجميعة كلاسيكية', originalTitle: 'Tom & Jerry | 85 Years of Tom and Jerry! | Classic Cartoon Compilation', section: 'animation', year: 2025, kind: 'تجميعة كرتونية', language: 'الإنجليزية', sourceId: 'wb-kids', officialUrl: 'https://www.youtube.com/watch?v=695GrfOHN6o', videoId: '695GrfOHN6o', thumbnailUrl: 'https://i.ytimg.com/vi/695GrfOHN6o/hqdefault.jpg', description: 'تجميعة رسمية من WB Kids تستعرض مراحل توم وجيري عبر أجيال مختلفة. ليست دبلجة عربية؛ التشغيل داخل مشغل DZ VISION فقط.' },
  { id: 'pink-panther-in-season-compilation', title: 'الفهد الوردي | حكايات الموسم الوردي — تجميعة', originalTitle: 'Pink Panther | Pink is in Season | Episode Compilation', section: 'animation', year: 2026, kind: 'تجميعة حلقات قصيرة', language: 'الإنجليزية', sourceId: 'pink-panther', officialUrl: 'https://www.youtube.com/watch?v=C_IwmjYZnnk', videoId: 'C_IwmjYZnnk', thumbnailUrl: 'https://i.ytimg.com/vi/C_IwmjYZnnk/hqdefault.jpg', description: 'تجميعة رسمية من قناة Official Pink Panther تضم قصصاً قصيرة متعددة. ليست دبلجة عربية؛ التشغيل داخل مشغل DZ VISION فقط.' },
  { id: 'natgeo-flight-corridor-turbulence', title: 'اضطرابات في ممر الطائرات | تحقيقات الكوارث الجوية', originalTitle: 'اضطرابات في ممر الطائرات | تحقيقات الكوارث الجويّة', section: 'documentary', year: 2026, kind: 'حلقة وثائقية', language: 'العربية', sourceId: 'natgeo-abu-dhabi', officialUrl: 'https://www.youtube.com/watch?v=qjrP6A5qvLw', videoId: 'qjrP6A5qvLw', thumbnailUrl: 'https://i.ytimg.com/vi/qjrP6A5qvLw/hqdefault.jpg', description: 'حلقة كاملة من سلسلة تحقيقات الكوارث الجوية عن اضطرابات في ممر الطائرات.' },


  { id: 'dw-arabic-forensic-science-ai', title: 'علم الأدلة الجنائية الحديث في عصر الذكاء الاصطناعي', originalTitle: 'علم الأدلة الجنائية الحديث في عصر الذكاء الاصطناعي', section: 'documentary', year: 2026, kind: 'فيلم وثائقي', language: 'العربية', sourceId: 'dw-doc-ar', officialUrl: 'https://www.youtube.com/watch?v=b4xHD81Iolw', videoId: 'b4xHD81Iolw', duration: 'غير مثبتة في بيانات الفهرس', publishedAt: '2026-07-12', thumbnailUrl: 'https://i.ytimg.com/vi/b4xHD81Iolw/hqdefault.jpg', description: 'وثائقي من DW Documentary العربية عن تطور الأدلة الجنائية، ومسح مسارح الجريمة رقمياً، ودور الذكاء الاصطناعي في كشف التلاعب بالأدلة.' },
  { id: 'dw-arabic-living-with-grief', title: 'التعايش مع الحزن.. كيف نعيش بعد فقدان من نحب؟', originalTitle: 'التعايش مع الحزن.. كيف نعيش بعد فقدان من نحب؟', section: 'documentary', year: 2026, kind: 'فيلم وثائقي', language: 'العربية', sourceId: 'dw-doc-ar', officialUrl: 'https://www.youtube.com/watch?v=Fh9LqnSDPdo', videoId: 'Fh9LqnSDPdo', duration: 'غير مثبتة في بيانات الفهرس', publishedAt: '2026-11-15', thumbnailUrl: 'https://i.ytimg.com/vi/Fh9LqnSDPdo/hqdefault.jpg', description: 'فيلم وثائقي من DW Documentary العربية يتناول تجارب الفقد وطرق التعامل مع الحزن والطقوس الاجتماعية والعائلية لمواجهة الرحيل.' },
  { id: 'alwathaeqya-june-hours-deliverance', title: 'يونيو.. ساعات الخلاص | الوثائقية المصرية', originalTitle: 'يونيو.. ساعات الخلاص', section: 'documentary', year: 2026, kind: 'فيلم وثائقي', language: 'العربية', sourceId: 'alwathaeqya-egypt', officialUrl: 'https://www.youtube.com/watch?v=AU8tFYc8Ioc', videoId: 'AU8tFYc8Ioc', duration: 'غير مثبتة في بيانات الفهرس', publishedAt: '2026-06-24', thumbnailUrl: 'https://i.ytimg.com/vi/AU8tFYc8Ioc/hqdefault.jpg', description: 'فيلم وثائقي من القناة الوثائقية المصرية الرسمية يستعيد أحداث يونيو ومحطاتها السياسية والاجتماعية من خلال السرد والمواد الأرشيفية.' },
  { id: 'asharq-stalins-daughter', title: 'أنا ابنة ستالين | الشرق الوثائقية', originalTitle: 'أنا ابنة ستالين', section: 'documentary', year: 2026, kind: 'فيلم وثائقي', language: 'العربية', sourceId: 'asharq-documentary', officialUrl: 'https://www.youtube.com/watch?v=aXjHZw8SfEY', videoId: 'aXjHZw8SfEY', duration: '52:58', thumbnailUrl: 'https://i.ytimg.com/vi/aXjHZw8SfEY/hqdefault.jpg', description: 'وثائقي من قناة الشرق الوثائقية عن سفيتلانا، ابنة جوزيف ستالين، وحياتها تحت ظل والدها وفرارها من الاتحاد السوفييتي.' },
  { id: 'alwathaeqya-sadat-and-the-battle', title: 'السادات والمعركة | الوثائقي', originalTitle: 'السادات والمعركة', section: 'documentary', year: 2025, kind: 'فيلم وثائقي', language: 'العربية', sourceId: 'alwathaeqya-egypt', officialUrl: 'https://www.youtube.com/watch?v=4NbeDiJ6hyM', videoId: '4NbeDiJ6hyM', duration: '41:25', publishedAt: '2025-10-21', thumbnailUrl: 'https://i.ytimg.com/vi/4NbeDiJ6hyM/hqdefault.jpg', description: 'فيلم وثائقي من القناة الوثائقية المصرية يتناول السنوات الأولى من حكم أنور السادات وصولاً إلى حرب أكتوبر.' },
  { id: 'dw-arabic-ai-fears', title: 'المخاوف من الذكاء الاصطناعي | وثائقية دي دبليو', originalTitle: 'المخاوف من الذكاء الاصطناعي', section: 'documentary', year: 2026, kind: 'فيلم وثائقي', language: 'العربية', sourceId: 'dw-doc-ar', officialUrl: 'https://www.youtube.com/watch?v=lXobxamMTk8', videoId: 'lXobxamMTk8', duration: 'غير مثبتة في بيانات الفهرس', publishedAt: '2026-11-21', thumbnailUrl: 'https://i.ytimg.com/vi/lXobxamMTk8/hqdefault.jpg', description: 'وثائقي عربي من DW يناقش توسع استخدام الذكاء الاصطناعي والمخاوف المرتبطة بتأثيره على المجتمع.' },
  { id: 'alwathaeqya-last-days-group', title: 'آخر أيام الجماعة | الوثائقي', originalTitle: 'آخر أيام الجماعة', section: 'documentary', year: 2024, kind: 'فيلم وثائقي', language: 'العربية', sourceId: 'alwathaeqya-egypt', officialUrl: 'https://www.youtube.com/watch?v=V11-QEIHww8', videoId: 'V11-QEIHww8', duration: '31:04', publishedAt: '2024-07-09', thumbnailUrl: 'https://i.ytimg.com/vi/V11-QEIHww8/hqdefault.jpg', description: 'فيلم وثائقي منشور على قناة الوثائقية المصرية الرسمية.' },

  { id: 'tiger-mask-ar-episode-3-community', title: 'النمر المقنع — الحلقة 3', originalTitle: 'Tiger Mask II — Episode 3', section: 'animation-ar', year: 1981, kind: 'حلقة كاملة — مصدر مجتمعي', language: 'العربية — دبلجة', sourceId: 'youtube-community-playlists', seriesId: 'tiger-mask-ar', seasonNumber: 1, episodeNumber: 3, videoId: 'QIfFnK0UAhc', officialUrl: 'https://www.youtube.com/watch?v=QIfFnK0UAhc', thumbnailUrl: 'https://i.ytimg.com/vi/QIfFnK0UAhc/hqdefault.jpg', description: 'الحلقة الثالثة من النمر المقنع، منشورة على YouTube بواسطة قناة مدائح | موالد | أناشيد. مصدر مجتمعي وليس قناة رسمية؛ أُدرجت بناءً على عنوان الفيديو ومعرّفه.' },
  { id: 'tiger-mask-ar-episode-9-community', title: 'النمر المقنع — الحلقة 9', originalTitle: 'Tiger Mask II — Episode 9', section: 'animation-ar', year: 1981, kind: 'حلقة كاملة — مصدر مجتمعي', language: 'العربية — دبلجة', sourceId: 'youtube-community-playlists', seriesId: 'tiger-mask-ar', seasonNumber: 1, episodeNumber: 9, videoId: 'dyaRbMhoY6I', officialUrl: 'https://www.youtube.com/watch?v=dyaRbMhoY6I', thumbnailUrl: 'https://i.ytimg.com/vi/dyaRbMhoY6I/hqdefault.jpg', description: 'فيديو بعنوان النمر المقنع الحلقة 9 منشور على YouTube بواسطة قناة الزمن الذهبي للكرتون. مصدر مجتمعي؛ يجب أن يظل قابلاً للتشغيل وفق إعدادات الناشر.' },
  { id: 'tiger-mask-ar-episode-33-community', title: 'النمر المقنع — الحلقة 33 والأخيرة', originalTitle: 'Tiger Mask II — Episode 33', section: 'animation-ar', year: 1981, kind: 'حلقة كاملة — مصدر مجتمعي', language: 'العربية — دبلجة', sourceId: 'youtube-community-playlists', seriesId: 'tiger-mask-ar', seasonNumber: 1, episodeNumber: 33, videoId: 'BYFt6GwVvNs', officialUrl: 'https://www.youtube.com/watch?v=BYFt6GwVvNs', thumbnailUrl: 'https://i.ytimg.com/vi/BYFt6GwVvNs/hqdefault.jpg', description: 'الحلقة 33 والأخيرة من النمر المقنع، منشورة على YouTube بواسطة قناة مدائح | موالد | أناشيد. مصدر مجتمعي؛ تم التحقق من عنوان الفيديو ومعرّفه، ولا يعني إدراجه أنه مصدر رسمي.' },
  { id: 'nils-ar-episode-1-community', title: 'مغامرات نيلز — الحلقة 1 كاملة', originalTitle: 'Nils no Fushigi na Tabi — Episode 1', section: 'animation-ar', year: 1980, kind: 'حلقة كاملة — مصدر مجتمعي', language: 'العربية — دبلجة', sourceId: 'youtube-community-playlists', seriesId: 'nils-ar', seasonNumber: 1, episodeNumber: 1, videoId: 'ObuDHdqEnWw', officialUrl: 'https://www.youtube.com/watch?v=ObuDHdqEnWw', thumbnailUrl: 'https://i.ytimg.com/vi/ObuDHdqEnWw/hqdefault.jpg', description: 'الحلقة الأولى من مغامرات نيلز كما نُشرت على قناة Cartoon 3arbi. مصدر مجتمعي وليس قناة الناشر؛ التشغيل داخل مشغل YouTube المضمن ويتوقف على إعدادات الفيديو.' },
  { id: 'nils-ar-episode-3-community', title: 'مغامرات نيلز — الحلقة 3', originalTitle: 'Nils no Fushigi na Tabi — Episode 3', section: 'animation-ar', year: 1980, kind: 'حلقة كاملة — مصدر مجتمعي', language: 'العربية — دبلجة', sourceId: 'youtube-community-playlists', seriesId: 'nils-ar', seasonNumber: 1, episodeNumber: 3, videoId: 'AKMZBDsUHGw', officialUrl: 'https://www.youtube.com/watch?v=AKMZBDsUHGw', thumbnailUrl: 'https://i.ytimg.com/vi/AKMZBDsUHGw/hqdefault.jpg', description: 'الحلقة الثالثة من مغامرات نيلز كما نُشرت على قناة منكلشي شوية. مصدر مجتمعي وليس قناة الناشر؛ التشغيل داخل مشغل YouTube المضمن ويتوقف على إعدادات الفيديو.' },
  { id: 'tomtom-green-garden-ep1-community', title: 'طمطوم وأبطال الروضة الخضراء — الحلقة 1', originalTitle: 'Tomatoman — Episode 1', section: 'animation-ar', year: 1992, kind: 'حلقة كاملة — مصدر مجتمعي', language: 'العربية — دبلجة', sourceId: 'youtube-community-playlists', seriesId: 'tomtom-green-garden', seasonNumber: 1, episodeNumber: 1, videoId: 'v-d4Zk-zDSI', officialUrl: 'https://www.youtube.com/watch?v=v-d4Zk-zDSI', thumbnailUrl: 'https://i.ytimg.com/vi/v-d4Zk-zDSI/hqdefault.jpg', description: 'الحلقة الأولى من طمطوم وأبطال الروضة الخضراء، منشورة على قناة Arasale. مصدر مجتمعي؛ التشغيل داخل مشغل YouTube المضمن ويتوقف على إعدادات الفيديو.' },
  { id: 'tomtom-green-garden-ep3-arasale', title: 'طمطوم وأبطال الروضة الخضراء — الحلقة 3', originalTitle: 'Tomatoman — Episode 3', section: 'animation-ar', year: 1992, kind: 'حلقة — مصدر رفع مجتمعي', language: 'العربية — دبلجة', sourceId: 'arasale-channel', seriesId: 'tomtom-green-garden', seasonNumber: 1, episodeNumber: 3, videoId: 'G5yhxSQP7vw', officialUrl: 'https://www.youtube.com/watch?v=G5yhxSQP7vw', thumbnailUrl: 'https://i.ytimg.com/vi/G5yhxSQP7vw/hqdefault.jpg', publishedAt: '2020-08-20', description: 'فيديو بعنوان طمطوم وأبطال الروضة الخضراء الحلقة 3 على قناة Arasale. صُنّف كمصدر رفع مجتمعي لا كناشر رسمي؛ مدة الفيديو لم تظهر في بيانات البحث، ويظل التشغيل خاضعاً لإعدادات YouTube.' },
  { id: 'tomtom-green-garden-ep6-arasale', title: 'طمطوم وأبطال الروضة الخضراء — الحلقة 6', originalTitle: 'Tomatoman — Episode 6', section: 'animation-ar', year: 1992, kind: 'حلقة — مصدر رفع مجتمعي', language: 'العربية — دبلجة', sourceId: 'arasale-channel', seriesId: 'tomtom-green-garden', seasonNumber: 1, episodeNumber: 6, videoId: 'LCl3U4PaBbU', officialUrl: 'https://www.youtube.com/watch?v=LCl3U4PaBbU', thumbnailUrl: 'https://i.ytimg.com/vi/LCl3U4PaBbU/hqdefault.jpg', publishedAt: '2021-01-01', description: 'فيديو بعنوان طمطوم وأبطال الروضة الخضراء الحلقة 6 على قناة Arasale. صُنّف كمصدر رفع مجتمعي لا كناشر رسمي؛ مدة الفيديو لم تظهر في بيانات البحث، ويظل التشغيل خاضعاً لإعدادات YouTube.' },
  { id: 'tomtom-green-garden-ep10-arasale', title: 'طمطوم وأبطال الروضة الخضراء — الحلقة 10', originalTitle: 'Tomatoman — Episode 10', section: 'animation-ar', year: 1992, kind: 'حلقة — مصدر رفع مجتمعي', language: 'العربية — دبلجة', sourceId: 'arasale-channel', seriesId: 'tomtom-green-garden', seasonNumber: 1, episodeNumber: 10, videoId: 'WNAKPHHJ7qc', officialUrl: 'https://www.youtube.com/watch?v=WNAKPHHJ7qc', thumbnailUrl: 'https://i.ytimg.com/vi/WNAKPHHJ7qc/hqdefault.jpg', publishedAt: '2021-07-02', description: 'فيديو بعنوان طمطوم وأبطال الروضة الخضراء الحلقة 10 على قناة Arasale. صُنّف كمصدر رفع مجتمعي لا كناشر رسمي؛ مدة الفيديو لم تظهر في بيانات البحث، ويظل التشغيل خاضعاً لإعدادات YouTube.' },
  { id: 'tomtom-green-garden-ep33-arasale', title: 'طمطوم وأبطال الروضة الخضراء — الحلقة 33', originalTitle: 'Tomatoman — Episode 33', section: 'animation-ar', year: 1992, kind: 'حلقة — مصدر رفع مجتمعي', language: 'العربية — دبلجة', sourceId: 'arasale-channel', seriesId: 'tomtom-green-garden', seasonNumber: 1, episodeNumber: 33, videoId: 'EeVz791R4z8', officialUrl: 'https://www.youtube.com/watch?v=EeVz791R4z8', thumbnailUrl: 'https://i.ytimg.com/vi/EeVz791R4z8/hqdefault.jpg', publishedAt: '2026-06-12', description: 'فيديو بعنوان طمطوم وأبطال الروضة الخضراء الحلقة 33 على قناة Arasale. صُنّف كمصدر رفع مجتمعي لا كناشر رسمي؛ مدة الفيديو لم تظهر في بيانات البحث، ويظل التشغيل خاضعاً لإعدادات YouTube.' },
  { id: 'dania-uncle-waheed-ep1-community', title: 'دانيا والعم وحيد — الحلقة 1', originalTitle: 'Dania and Uncle Waheed — Episode 1', section: 'animation-ar', year: 2017, kind: 'حلقة كاملة — مصدر مجتمعي', language: 'العربية', sourceId: 'youtube-community-playlists', seriesId: 'dania-uncle-waheed', seasonNumber: 1, episodeNumber: 1, videoId: '-nFpzuAcDLM', officialUrl: 'https://www.youtube.com/watch?v=-nFpzuAcDLM', thumbnailUrl: 'https://i.ytimg.com/vi/-nFpzuAcDLM/hqdefault.jpg', description: 'الحلقة الأولى من دانيا والعم وحيد، منشورة على قناة YFC على YouTube. أُدرجت كمصدر فيديو مجتمعي إلى حين التحقق من قائمة الحلقات الكاملة.' },
  { id: 'ask-lebiba-ep1-community', title: 'اسألوا لبيبة — الحلقة الأولى', originalTitle: 'Ask Labiba — Episode 1', section: 'animation-ar', year: 2016, kind: 'حلقة كاملة — مصدر مجتمعي', language: 'العربية', sourceId: 'youtube-community-playlists', seriesId: 'ask-lebiba', seasonNumber: 1, episodeNumber: 1, videoId: 'VHpPJj4XS1Y', officialUrl: 'https://www.youtube.com/watch?v=VHpPJj4XS1Y', thumbnailUrl: 'https://i.ytimg.com/vi/VHpPJj4XS1Y/hqdefault.jpg', description: 'الحلقة الأولى من اسألوا لبيبة، منشورة على قناة Mini Tube للأطفال. مصدر مجتمعي؛ لم يتم العثور بعد على قائمة تشغيل كاملة موثوقة.' },
  {id: 'al-manahil-community-playlist', title: 'المناهل — قائمة حلقات مجمعة', originalTitle: 'المناهل', section: 'animation-ar', year: 1987, kind: 'برنامج تعليمي — قائمة تشغيل مجتمعية', language: 'العربية', sourceId: 'youtube-community-playlists', seriesId: 'al-manahil', seasonNumber: 1, episodeNumber: 1, playlistId: 'PL7IOjT4VB-I6dObd-KXvagIAdb5N9XYd5', videoId: 'MD6__vdZ6Ms', officialUrl: 'https://www.youtube.com/watch?v=MD6__vdZ6Ms', thumbnailUrl: 'https://i.ytimg.com/vi/MD6__vdZ6Ms/hqdefault.jpg', description: 'قائمة تشغيل مجمعة عُثر على رابطها في مرجع تعليمي. ليست قائمة موثقة من جهة إنتاج المناهل؛ يعرضها DZ VISION عبر مشغل YouTube الرسمي، وقد تختلف الإتاحة.' 
    posterUrl: 'https://i.ytimg.com/vi/MD6__vdZ6Ms/hqdefault.jpg',
  },
  {id: 'captain-majid-season1-playlist', title: 'الكابتن ماجد — الجزء الأول | قائمة الحلقات الكاملة', originalTitle: 'Captain Majid Full Episodes Season 1', section: 'animation-ar', year: 2026, kind: 'سلسلة كرتونية — قائمة تشغيل', language: 'العربية', sourceId: 'captain-majid-ar', seriesId: 'captain-majid-season1', seasonNumber: 1, episodeNumber: 1, playlistId: 'PLZ-CdRG36aUQ4iZuv-Ki8-GmD0-uBhV98', videoId: 'KsRSEMu6ljY', officialUrl: 'https://www.youtube.com/watch?v=KsRSEMu6ljY', thumbnailUrl: 'https://i.ytimg.com/vi/KsRSEMu6ljY/hqdefault.jpg', description: 'قائمة تشغيل من قناة الكابتن ماجد العربية الرسمية، تضم حلقات الجزء الأول. يبدأ المشغل داخل DZ VISION بقائمة YouTube المضمنة؛ قد تختلف الإتاحة حسب البلد وإعدادات الناشر.' 
    posterUrl: 'https://i.ytimg.com/vi/KsRSEMu6ljY/hqdefault.jpg',
  },

  {
    id: 'voltron-force-playlist',
    title: 'فولترون فورس | Voltron Force Series',
    originalTitle: 'Voltron Force',
    section: 'animation-ar',
    year: 2011,
    kind: 'سلسلة كرتونية — قائمة تشغيل',
    language: 'غير محددة حتى فحص الحلقات',
    sourceId: 'youtube-community-playlists',
    seriesId: 'voltron-force',
    playlistId: 'PLUawYlBAqf5M',
    officialUrl: 'https://www.youtube.com/playlist?list=PLUawYlBAqf5M',
    posterUrl: 'https://image.tmdb.org/t/p/original/pOQ5bfYIEm9Po0KYksPBhVt5tHe.jpg',
    description: 'قائمة تشغيل YouTube التي زوّد بها المستخدم. السلسلة الأصلية Voltron Force تضم موسماً واحداً من 26 حلقة؛ لم يتم بعد جرد عناصر هذه القائمة لتأكيد اكتمالها أو لغة كل فيديو.'
  },
  {
    id: 'grendizer-ar-complete-playlist',
    title: 'جرانديزر | قائمة كل الحلقات',
    originalTitle: 'UFO Robot Grendizer',
    section: 'animation-ar',
    year: 1975,
    kind: 'سلسلة كرتونية — قائمة تشغيل',
    language: 'العربية — تحتاج مراجعة حلقات القائمة',
    sourceId: 'youtube-community-playlists',
    seriesId: 'grendizer-1975',
    playlistId: 'PLThi5OGrBkHgH4PfeRIfXierKTf4V0ruR',
    officialUrl: 'https://www.youtube.com/playlist?list=PLThi5OGrBkHgH4PfeRIfXierKTf4V0ruR',
    posterUrl: 'https://image.tmdb.org/t/p/w440_and_h660_face/u4ymZQgSjhJppwm38D8OFjY2mGb.jpg',
    description: 'قائمة تشغيل زوّد بها المستخدم لجرانديزر. السلسلة الأصلية تضم 74 حلقة وفق بيانات دليل العرض؛ يلزم جرد القائمة للتحقق من عدد الحلقات المتاحة وترتيبها.'
  },
  {
    id: 'grendizer-ufo-robot-playlist',
    title: 'UFO Robot Grendizer | جريندايزر',
    originalTitle: 'UFO Robot Grendizer',
    section: 'animation-ar',
    year: 1975,
    kind: 'سلسلة كرتونية — قائمة تشغيل',
    language: 'غير محددة حتى فحص الحلقات',
    sourceId: 'youtube-community-playlists',
    seriesId: 'grendizer-1975',
    playlistId: 'PLK6bpu_4c1dXk8xLkFyD9OZopqqpbPVx1',
    officialUrl: 'https://www.youtube.com/playlist?list=PLK6bpu_4c1dXk8xLkFyD9OZopqqpbPVx1',
    posterUrl: 'https://image.tmdb.org/t/p/w440_and_h660_face/u4ymZQgSjhJppwm38D8OFjY2mGb.jpg',
    description: 'قائمة تشغيل ثانية لجريندايزر أرسلها المستخدم. تُجمع مع السلسلة نفسها، مع فحص التكرار والاختلاف بين القائمتين قبل تفصيل الحلقات.'
  },
  {
    id: 'jonker-arabic-playlist',
    title: 'جونكر | غزاة من الفضاء — مدبلج عربي',
    originalTitle: 'Astroganger / Jonker',
    section: 'animation-ar',
    year: 1972,
    kind: 'سلسلة كرتونية — قائمة تشغيل',
    language: 'العربية — دبلجة',
    sourceId: 'youtube-community-playlists',
    seriesId: 'astroganger-jonker',
    playlistId: 'PLg18i8BkU_hMWSlx9F4CNRCaWFb8fUuzV',
    officialUrl: 'https://www.youtube.com/playlist?list=PLg18i8BkU_hMWSlx9F4CNRCaWFb8fUuzV',
    posterUrl: 'https://image.tmdb.org/t/p/w500/mO20rDCK4BbyPCd2TNa7xphECxz.jpg',
    description: 'قائمة تشغيل عربية لجونكر غزاة من الفضاء. تُفهرس الحلقات بحسب رقمها، مع دمج النسخ المتفرقة من ناشرين مختلفين وتجنب تكرار الحلقة نفسها.'
  },
  {
    id: 'jonker-qatar-tv-playlist',
    title: 'جونكر | غزاة من الفضاء — تلفزيون قطر',
    originalTitle: 'Astroganger / Jonker',
    section: 'animation-ar',
    year: 1972,
    kind: 'سلسلة كرتونية — قائمة تشغيل',
    language: 'العربية — تحتاج مراجعة الحلقات',
    sourceId: 'youtube-community-playlists',
    seriesId: 'astroganger-jonker',
    playlistId: 'PLjl_YBGtKzip72xyRiNy5FeRyAElA-k0o',
    officialUrl: 'https://www.youtube.com/playlist?list=PLjl_YBGtKzip72xyRiNy5FeRyAElA-k0o',
    posterUrl: 'https://image.tmdb.org/t/p/w500/mO20rDCK4BbyPCd2TNa7xphECxz.jpg',
    description: 'قائمة ثانية لجونكر بعنوان تلفزيون قطر. تُجمع ضمن السلسلة نفسها، ولا تُنسب رسمياً إلى القناة قبل التحقق من مالك القائمة ومحتواها.'
  },
  {
    id: 'tiger-mask-ar-playlist',
    title: 'النمر المقنع | قائمة الحلقات',
    originalTitle: 'Tiger Mask',
    section: 'animation-ar',
    year: 1969,
    kind: 'سلسلة كرتونية — قائمة تشغيل',
    language: 'العربية — دبلجة',
    sourceId: 'youtube-community-playlists',
    seriesId: 'tiger-mask-ar',
    playlistId: 'PLlfEx5cnUy_ccFMb1WgP_r3ZkVcf35M9t',
    officialUrl: 'https://www.youtube.com/playlist?list=PLlfEx5cnUy_ccFMb1WgP_r3ZkVcf35M9t',
    posterUrl: 'https://m.media-amazon.com/images/M/MV5BNjYzYzJiOGQtYzlmZi00ZDkyLWFhODgtOGU1ZDAzNzUzMDNkXkEyXkFqcGc%40._V1_.jpg',
    description: 'قائمة تشغيل النمر المقنع التي أرسلها المستخدم. رُبطت بالسلسلة الموجودة في المكتبة حتى تُدمج الحلقات من مختلف الناشرين بترتيبها الصحيح.'
  },
  {
    id: 'adnan-and-lina-full-playlist',
    title: 'عدنان ولينا | القصة الكاملة',
    originalTitle: 'Future Boy Conan',
    section: 'animation-ar',
    year: 1978,
    kind: 'سلسلة كرتونية — قائمة تشغيل',
    language: 'العربية — دبلجة',
    sourceId: 'youtube-community-playlists',
    seriesId: 'adnan-and-lina-ar',
    playlistId: 'PLDwLWSTtcqGH0FNgqnNlFuKJOZZTltE0y',
    officialUrl: 'https://www.youtube.com/playlist?list=PLDwLWSTtcqGH0FNgqnNlFuKJOZZTltE0y',
    posterUrl: 'https://images.justwatch.com/poster/326970086/s718/season-1.jpg',
    description: 'قائمة تشغيل عدنان ولينا التي أرسلها المستخدم. تُفهرس الحلقات بالترتيب الأصلي للسلسلة، مع مطابقة كل رقم حلقة بمعرّف الفيديو الصحيح.'
  },
  {
    id: 'treasure-island-ar-playlist',
    title: 'جزيرة الكنز | القصة الكاملة',
    originalTitle: 'Treasure Island / Takarajima',
    section: 'animation-ar',
    year: 1978,
    kind: 'سلسلة كرتونية — قائمة تشغيل',
    language: 'العربية — دبلجة',
    sourceId: 'youtube-community-playlists',
    seriesId: 'treasure-island-ar',
    playlistId: 'PLDwLWSTtcqGGFyMme9qYZJxlaDvKlnrRY',
    officialUrl: 'https://www.youtube.com/playlist?list=PLDwLWSTtcqGGFyMme9qYZJxlaDvKlnrRY',
    posterUrl: 'https://pics.filmaffinity.com/takarajima_treasure_island_tv_series_tv_series-177665144-large.jpg',
    description: 'قائمة تشغيل جزيرة الكنز التي أرسلها المستخدم. تُرتب الحلقات بحسب أرقامها، مع فحص توافر كل فيديو وتجنب خلطها بمقاطع مختصرة أو ملخصات.'
  },

  {"id":"asharq-khaddam-hariri-memoirs","title":"مذكرات عبد الحليم خدام: أسرار اغتيال رفيق الحريري وكواليس «سأكسر عظمك»","section":"documentary","year":2026,"kind":"فيلم وثائقي","language":"العربية","sourceId":"asharq-documentary","officialUrl":"https://www.youtube.com/watch?v=Iakolpptiek","videoId":"Iakolpptiek","thumbnailUrl":"https://i.ytimg.com/vi/Iakolpptiek/hqdefault.jpg","duration":"47:01","publishedAt":"2026-09-10","description":"الحلقة الأولى من سلسلة ذاكرة النظام، وتتناول علاقة عبد الحليم خدام برفيق الحريري وكواليس الملف اللبناني في عهد حافظ الأسد وبشار الأسد."},
  {"id":"asharq-khaddam-baath-power","title":"مذكرات عبد الحليم خدام: كيف انفرد حزب البعث بحكم سوريا؟","section":"documentary","year":2026,"kind":"فيلم وثائقي","language":"العربية","sourceId":"asharq-documentary","officialUrl":"https://www.youtube.com/watch?v=lgfO_9NDif4","videoId":"lgfO_9NDif4","thumbnailUrl":"https://i.ytimg.com/vi/lgfO_9NDif4/hqdefault.jpg","duration":"47:01","publishedAt":"2026-10-01","description":"حلقة من سلسلة ذاكرة النظام تشرح تحوّل حزب البعث إلى أداة لحكم الفرد الواحد من منظور عبد الحليم خدام وشهادته من داخل قيادة الحزب."},
  {"id":"asharq-khaddam-72-hours-succession","title":"مذكرات عبد الحليم خدام: 72 ساعة صنعت التوريث","section":"documentary","year":2026,"kind":"فيلم وثائقي","language":"العربية","sourceId":"asharq-documentary","officialUrl":"https://www.youtube.com/watch?v=jSs9kCSIbwc","videoId":"jSs9kCSIbwc","thumbnailUrl":"https://i.ytimg.com/vi/jSs9kCSIbwc/hqdefault.jpg","duration":"33:47","publishedAt":"2026-09-24","description":"حلقة من مذكرات عبد الحليم خدام توثق الساعات التي سبقت انتقال الرئاسة في سوريا إلى بشار الأسد، وما رافقها من تحركات سياسية ودستورية."},
  {"id":"natgeo-dhafra-turtles-full-episode","title":"سلاحف الظفرة | الحلقة الكاملة","section":"documentary","year":2026,"kind":"حلقة وثائقية كاملة","language":"العربية","sourceId":"natgeo-abu-dhabi","officialUrl":"https://www.youtube.com/watch?v=PsdPpQptNCM","videoId":"PsdPpQptNCM","thumbnailUrl":"https://i.ytimg.com/vi/PsdPpQptNCM/hqdefault.jpg","duration":"41:23","publishedAt":"2026-11-29","description":"حلقة كاملة من ناشونال جيوغرافيك أبوظبي عن سلاحف الظفرة وبيئتها الطبيعية."},
  {"id":"asharq-khaddam-family-rule-syria","title":"مذكرات عبد الحليم خدام: كيف تحوّلت سوريا إلى دولة تحكمها عائلة واحدة؟","section":"documentary","year":2026,"kind":"فيلم وثائقي","language":"العربية","sourceId":"asharq-documentary","officialUrl":"https://www.youtube.com/watch?v=G1cK63SOKgY","videoId":"G1cK63SOKgY","thumbnailUrl":"https://i.ytimg.com/vi/G1cK63SOKgY/hqdefault.jpg","duration":"44:45","publishedAt":"2026-10-08","description":"وثائقي من مذكرات عبد الحليم خدام يتتبع انتقال السلطة في سوريا وتحوّل الحكم إلى نظام عائلي."},
  {"id":"daheeh-boredom-science","title":"الدحيح | الملل","section":"documentary","year":2021,"kind":"فيلم وثائقي","language":"العربية","sourceId":"daheeh-new-media-academy","officialUrl":"https://www.youtube.com/watch?v=tLUqvthSY6s","videoId":"tLUqvthSY6s","thumbnailUrl":"https://i.ytimg.com/vi/tLUqvthSY6s/hqdefault.jpg","duration":"15:05","publishedAt":"2021-06-12","description":"حلقة علمية مبسطة من الدحيح تشرح ظاهرة الملل وأسبابها من منظور علم النفس والعلوم السلوكية."},
  {"id":"asharq-daxing-airport-engineering","title":"مطار داشينغ الصيني.. عبقرية الهندسة والتكنولوجيا","section":"documentary","year":2024,"kind":"فيلم وثائقي","language":"العربية","sourceId":"asharq-documentary","officialUrl":"https://www.youtube.com/watch?v=ZqaxBQ_SPkw","videoId":"ZqaxBQ_SPkw","thumbnailUrl":"https://i.ytimg.com/vi/ZqaxBQ_SPkw/hqdefault.jpg","duration":"51:39","publishedAt":"2024-10-15","description":"فيلم من الشرق الوثائقية عن مطار بكين داشينغ وتصميمه الهندسي الضخم وتقنيات بنائه وقدرته الاستيعابية."},
  {"id":"daheeh-history-of-astronomy","title":"الدحيح | تاريخ الفلك","section":"documentary","year":2021,"kind":"فيلم وثائقي","language":"العربية","sourceId":"daheeh-new-media-academy","officialUrl":"https://www.youtube.com/watch?v=ul2BmQM1XA4","videoId":"ul2BmQM1XA4","thumbnailUrl":"https://i.ytimg.com/vi/ul2BmQM1XA4/hqdefault.jpg","duration":"23:39","publishedAt":"2021-11-16","description":"حلقة علمية من الدحيح تتتبع تاريخ علم الفلك وتطور الرصد والنظريات الفلكية عبر الحضارات."},
  {"id":"daheeh-quantum-computer","title":"الدحيح | الكوانتم كمبيوتر","section":"documentary","year":2021,"kind":"فيلم وثائقي","language":"العربية","sourceId":"daheeh-new-media-academy","officialUrl":"https://www.youtube.com/watch?v=XMrTrxP6ZnQ","videoId":"XMrTrxP6ZnQ","thumbnailUrl":"https://i.ytimg.com/vi/XMrTrxP6ZnQ/hqdefault.jpg","duration":"26:39","publishedAt":"2021-10-30","description":"حلقة من الدحيح تشرح فكرة الحوسبة الكمومية ورحلة تطور الحواسيب الكمومية ومبادئ عملها."},
  {"id":"daheeh-end-of-cold-war","title":"الدحيح | نهاية الحرب الباردة","section":"documentary","year":2021,"kind":"فيلم وثائقي","language":"العربية","sourceId":"daheeh-new-media-academy","officialUrl":"https://www.youtube.com/watch?v=YrDrtS4bnhI","videoId":"YrDrtS4bnhI","thumbnailUrl":"https://i.ytimg.com/vi/YrDrtS4bnhI/hqdefault.jpg","duration":"18:12","publishedAt":"2021-11-09","description":"حلقة تاريخية من الدحيح عن المرحلة الأخيرة من الحرب الباردة والتحولات التي سبقت نهايتها."},
  {"id":"daheeh-aids","title":"الدحيح | الإيدز","section":"documentary","year":2021,"kind":"فيلم وثائقي","language":"العربية","sourceId":"daheeh-new-media-academy","officialUrl":"https://www.youtube.com/watch?v=uuy4Qs873mE","videoId":"uuy4Qs873mE","thumbnailUrl":"https://i.ytimg.com/vi/uuy4Qs873mE/hqdefault.jpg","duration":"24:20","publishedAt":"2021-12-04","description":"حلقة معرفية تستعرض تاريخ وباء الإيدز واكتشافه وتطور فهمه الطبي والاجتماعي."},
  {"id":"daheeh-we-love-to-fight","title":"الدحيح | بنحب نحارب","section":"documentary","year":2021,"kind":"فيلم وثائقي","language":"العربية","sourceId":"daheeh-new-media-academy","officialUrl":"https://www.youtube.com/watch?v=o0D338ZgGzA","videoId":"o0D338ZgGzA","thumbnailUrl":"https://i.ytimg.com/vi/o0D338ZgGzA/hqdefault.jpg","duration":"16:51","publishedAt":"2021-11-30","description":"حلقة عن تحولات الحروب الحديثة والصراعات الرقمية والتقنيات التي غيّرت أساليب المواجهة."},
  {"id":"daheeh-human-beats-cheetah","title":"الدحيح | الإنسان يمكنه الفوز على الفهد","section":"documentary","year":2021,"kind":"فيلم وثائقي","language":"العربية","sourceId":"daheeh-new-media-academy","officialUrl":"https://www.youtube.com/watch?v=B6JdDNN0soU","videoId":"B6JdDNN0soU","thumbnailUrl":"https://i.ytimg.com/vi/B6JdDNN0soU/hqdefault.jpg","duration":"20:46","publishedAt":"2021-11-27","description":"حلقة علمية عن قدرة الإنسان على التحمل مقارنة بسرعة الفهد، وتأثير مفهوم الوقت والإنتاجية."},
  {"id":"daheeh-viruses","title":"الدحيح | الفيروسات","section":"documentary","year":2021,"kind":"فيلم وثائقي","language":"العربية","sourceId":"daheeh-new-media-academy","officialUrl":"https://www.youtube.com/watch?v=dbPotaUWC08","videoId":"dbPotaUWC08","thumbnailUrl":"https://i.ytimg.com/vi/dbPotaUWC08/hqdefault.jpg","duration":"23:04","publishedAt":"2021-11-23","description":"حلقة علمية تتناول طبيعة الفيروسات وتاريخ اكتشافها وطرق مكافحتها والتطعيمات."},
  {"id":"daheeh-womens-pain","title":"الدحيح | وجع البنات","section":"documentary","year":2021,"kind":"فيلم وثائقي","language":"العربية","sourceId":"daheeh-new-media-academy","officialUrl":"https://www.youtube.com/watch?v=V_SwWCz5-8E","videoId":"V_SwWCz5-8E","thumbnailUrl":"https://i.ytimg.com/vi/V_SwWCz5-8E/hqdefault.jpg","duration":"14:56","publishedAt":"2021-11-20","description":"حلقة معرفية من الدحيح تتناول موضوعات صحية واجتماعية مرتبطة بالنساء."},
  {"id":"daheeh-focus-on-the-game","title":"الدحيح | ركز في اللعب","section":"documentary","year":2021,"kind":"فيلم وثائقي","language":"العربية","sourceId":"daheeh-new-media-academy","officialUrl":"https://www.youtube.com/watch?v=R6Z1a8tkX-U","videoId":"R6Z1a8tkX-U","thumbnailUrl":"https://i.ytimg.com/vi/R6Z1a8tkX-U/hqdefault.jpg","duration":"18:52","publishedAt":"2021-11-13","description":"حلقة عن التركيز والألعاب وكيف تؤثر آليات اللعب والانتباه في سلوك الإنسان."},
  {"id":"daheeh-cold-war","title":"الدحيح | الحرب الباردة","section":"documentary","year":2021,"kind":"فيلم وثائقي","language":"العربية","sourceId":"daheeh-new-media-academy","officialUrl":"https://www.youtube.com/watch?v=xXvU3Dr554Y","videoId":"xXvU3Dr554Y","thumbnailUrl":"https://i.ytimg.com/vi/xXvU3Dr554Y/hqdefault.jpg","duration":"27:24","publishedAt":"2021-11-06","description":"حلقة تاريخية تستعرض الصراع بين القوتين العظميين ومراحله وأثره في العالم."},
  {"id":"daheeh-pride-of-arabs","title":"الدحيح | فخر العرب","section":"documentary","year":2021,"kind":"فيلم وثائقي","language":"العربية","sourceId":"daheeh-new-media-academy","officialUrl":"https://www.youtube.com/watch?v=0gxgHRda7Do","videoId":"0gxgHRda7Do","thumbnailUrl":"https://i.ytimg.com/vi/0gxgHRda7Do/hqdefault.jpg","duration":"21:36","publishedAt":"2021-11-02","description":"حلقة معرفية من الدحيح حول شخصية عربية ومسارها التاريخي."},
  {"id":"daheeh-greatest-physics-experiment","title":"الدحيح | أعظم تجربة في الفيزياء","section":"documentary","year":2021,"kind":"فيلم وثائقي","language":"العربية","sourceId":"daheeh-new-media-academy","officialUrl":"https://www.youtube.com/watch?v=gPJhjnnBNAs","videoId":"gPJhjnnBNAs","thumbnailUrl":"https://i.ytimg.com/vi/gPJhjnnBNAs/hqdefault.jpg","duration":"23:36","publishedAt":"2021-10-09","description":"حلقة علمية عن تطور فهم طبيعة الضوء والتجارب التي قادت إلى مفاهيم فيزياء الكم."},
  {"id":"daheeh-upper-egypt-serial-killer","title":"الدحيح | سفاح الصعيد","section":"documentary","year":2021,"kind":"فيلم وثائقي","language":"العربية","sourceId":"daheeh-new-media-academy","officialUrl":"https://www.youtube.com/watch?v=bVnoFtZH5iI","videoId":"bVnoFtZH5iI","thumbnailUrl":"https://i.ytimg.com/vi/bVnoFtZH5iI/hqdefault.jpg","duration":"19:41","publishedAt":"2021-09-28","description":"حلقة تاريخية تستعيد قصة خط الصعيد وسياقها الاجتماعي والتاريخي في مصر."},
  {"id":"daheeh-charlie-chaplin","title":"الدحيح | تشارلي شابلن","section":"documentary","year":2021,"kind":"فيلم وثائقي","language":"العربية","sourceId":"daheeh-new-media-academy","officialUrl":"https://www.youtube.com/watch?v=2GWf-doE-Gg","videoId":"2GWf-doE-Gg","thumbnailUrl":"https://i.ytimg.com/vi/2GWf-doE-Gg/hqdefault.jpg","duration":"28:36","publishedAt":"2021-12-07","description":"حلقة عن تشارلي شابلن وتحولاته الفنية وتأثيره في تاريخ الكوميديا والسينما."},
  {"id":"daheeh-drug-state","title":"الدحيح | دولة المخدرات","section":"documentary","year":2021,"kind":"فيلم وثائقي","language":"العربية","sourceId":"daheeh-new-media-academy","officialUrl":"https://www.youtube.com/watch?v=gJJDkVFQf8s","videoId":"gJJDkVFQf8s","thumbnailUrl":"https://i.ytimg.com/vi/gJJDkVFQf8s/hqdefault.jpg","duration":"23:59","publishedAt":"2021-10-26","description":"حلقة تاريخية عن تجارة الأفيون والتحولات السياسية والاجتماعية المرتبطة بالمخدرات عبر التاريخ."},
  {"id":"daheeh-mcdonalds","title":"الدحيح | ماكدونالدز","section":"documentary","year":2021,"kind":"فيلم وثائقي","language":"العربية","sourceId":"daheeh-new-media-academy","officialUrl":"https://www.youtube.com/watch?v=ch7nwiRd7UA","videoId":"ch7nwiRd7UA","thumbnailUrl":"https://i.ytimg.com/vi/ch7nwiRd7UA/hqdefault.jpg","duration":"27:33","publishedAt":"2021-10-23","description":"قصة نشأة ماكدونالدز وتحول مطعم محلي إلى علامة عالمية، مع التركيز على الإدارة ونموذج العمل."},
  {"id":"daheeh-car-engineering","title":"الدحيح | هندسة السيارات","section":"documentary","year":2021,"kind":"فيلم وثائقي","language":"العربية","sourceId":"daheeh-new-media-academy","officialUrl":"https://www.youtube.com/watch?v=Za9EEd2bWlY","videoId":"Za9EEd2bWlY","thumbnailUrl":"https://i.ytimg.com/vi/Za9EEd2bWlY/hqdefault.jpg","duration":"20:28","publishedAt":"2021-10-19","description":"حلقة عن تطور هندسة السيارات والسباقات والديناميكا الهوائية والمواد وتقنيات الفرامل."},
  {"id":"daheeh-marital-conflicts","title":"الدحيح | خناقات المتجوزين","section":"documentary","year":2021,"kind":"فيلم وثائقي","language":"العربية","sourceId":"daheeh-new-media-academy","officialUrl":"https://www.youtube.com/watch?v=lR8SHxBFmC0","videoId":"lR8SHxBFmC0","thumbnailUrl":"https://i.ytimg.com/vi/lR8SHxBFmC0/hqdefault.jpg","duration":"22:36","publishedAt":"2021-10-16","description":"حلقة معرفية عن تاريخ الزواج وتطور العلاقات والخلافات الزوجية عبر العصور."},
  {"id":"daheeh-facebook-court","title":"الدحيح | محكمة الفيسبوك","section":"documentary","year":2021,"kind":"فيلم وثائقي","language":"العربية","sourceId":"daheeh-new-media-academy","officialUrl":"https://www.youtube.com/watch?v=FXBdC9glLn8","videoId":"FXBdC9glLn8","thumbnailUrl":"https://i.ytimg.com/vi/FXBdC9glLn8/hqdefault.jpg","duration":"20:32","publishedAt":"2021-10-12","description":"حلقة عن تأثير منصات التواصل والمحاكمات الجماهيرية الرقمية على الأفراد والمجتمع."},
  {"id":"daheeh-translation","title":"الدحيح | الترجمة","section":"documentary","year":2021,"kind":"فيلم وثائقي","language":"العربية","sourceId":"daheeh-new-media-academy","officialUrl":"https://www.youtube.com/watch?v=MYANNltgLbk","videoId":"MYANNltgLbk","thumbnailUrl":"https://i.ytimg.com/vi/MYANNltgLbk/hqdefault.jpg","duration":"21:53","publishedAt":"2021-10-05","description":"حلقة تستعرض أثر الترجمة في انتقال المعارف بين الحضارات وتطور العلوم والثقافة."},
  {"id":"daheeh-medical-architecture","title":"الدحيح | هندسة العمارة الطبية","section":"documentary","year":2021,"kind":"فيلم وثائقي","language":"العربية","sourceId":"daheeh-new-media-academy","officialUrl":"https://www.youtube.com/watch?v=Y27q4vAvfy4","videoId":"Y27q4vAvfy4","thumbnailUrl":"https://i.ytimg.com/vi/Y27q4vAvfy4/hqdefault.jpg","duration":"16:12","publishedAt":"2021-10-02","description":"حلقة عن العلاقة بين تصميم المباني وانتشار الأمراض، ودور التهوية والإضاءة في العمارة الصحية."},
  {"id":"daheeh-socks","title":"الدحيح | الشرابات","section":"documentary","year":2021,"kind":"فيلم وثائقي","language":"العربية","sourceId":"daheeh-new-media-academy","officialUrl":"https://www.youtube.com/watch?v=QhmzdMoi96A","videoId":"QhmzdMoi96A","thumbnailUrl":"https://i.ytimg.com/vi/QhmzdMoi96A/hqdefault.jpg","duration":"18:30","publishedAt":"2021-09-25","description":"حلقة معرفية من الدحيح عن تاريخ الجوارب وتطورها ودلالاتها الاجتماعية."},
  {"id":"daheeh-migraine","title":"الدحيح | الصداع النصفي","section":"documentary","year":2021,"kind":"فيلم وثائقي","language":"العربية","sourceId":"daheeh-new-media-academy","officialUrl":"https://www.youtube.com/watch?v=gAgan7hxEOA","videoId":"gAgan7hxEOA","thumbnailUrl":"https://i.ytimg.com/vi/gAgan7hxEOA/hqdefault.jpg","duration":"18:43","publishedAt":"2021-09-21","description":"حلقة علمية مبسطة عن الصداع النصفي وأسبابه وتأثيره في حياة المصابين."},
  {"id":"daheeh-war-therapy","title":"الدحيح | العلاج بالحرب","section":"documentary","year":2021,"kind":"فيلم وثائقي","language":"العربية","sourceId":"daheeh-new-media-academy","officialUrl":"https://www.youtube.com/watch?v=kKWy6cO-Je0","videoId":"kKWy6cO-Je0","thumbnailUrl":"https://i.ytimg.com/vi/kKWy6cO-Je0/hqdefault.jpg","duration":"14:48","publishedAt":"2021-09-18","description":"حلقة تتناول العلاقة التاريخية بين الحروب وتطور بعض الممارسات والعلاجات الطبية."},

  {
    id: 'sally-princess-sara-playlist-1',
    title: 'سالي | القصة الكاملة — الجزء الأول',
    originalTitle: 'Princess Sara',
    section: 'animation-ar',
    year: 1985,
    kind: 'سلسلة كرتونية — قائمة تشغيل',
    language: 'العربية — قائمة تحتاج مراجعة الحلقات',
    sourceId: 'youtube-community-playlists',
    seriesId: 'princess-sara-sally',
    playlistId: 'PLLwjNsSz9xNl5KbvAwvLnZ9XxfRGUJDsj',
    officialUrl: 'https://www.youtube.com/playlist?list=PLLwjNsSz9xNl5KbvAwvLnZ9XxfRGUJDsj',
    posterUrl: 'https://artworks.thetvdb.com/banners/v4/series/83483/posters/660299019d7fe.jpg',
    description: 'قائمة تشغيل سالي التي أرسلها المستخدم. العمل الأصلي هو Princess Sara (الأميرة الصغيرة)، وتُجمع هذه القائمة مع الجزء الثاني تحت سلسلة واحدة. عدد حلقات النسخة الأصلية 46.'
  },
  {
    id: 'sally-princess-sara-playlist-2',
    title: 'سالي | الجزء الثاني',
    originalTitle: 'Princess Sara',
    section: 'animation-ar',
    year: 1985,
    kind: 'سلسلة كرتونية — قائمة تشغيل',
    language: 'العربية — قائمة تحتاج مراجعة الحلقات',
    sourceId: 'youtube-community-playlists',
    seriesId: 'princess-sara-sally',
    playlistId: 'PL04o82Q-zXA7iseZCnfKh2GV4seHMx-jk',
    officialUrl: 'https://www.youtube.com/playlist?list=PL04o82Q-zXA7iseZCnfKh2GV4seHMx-jk',
    posterUrl: 'https://artworks.thetvdb.com/banners/v4/series/83483/posters/660299019d7fe.jpg',
    description: 'القائمة الثانية لسالي. رُبطت بالسلسلة نفسها حتى لا تظهر كمسلسل منفصل؛ يلزم جرد الفيديوهات لمعرفة نقطة استكمال الترقيم وتجنب التكرار.'
  },
  {
    id: 'lady-oscar-ar-playlist',
    title: 'ليدي أوسكار | The Rose of Versailles',
    originalTitle: 'The Rose of Versailles',
    section: 'animation-ar',
    year: 1979,
    kind: 'سلسلة كرتونية — قائمة تشغيل',
    language: 'العربية — قائمة تحتاج مراجعة الحلقات',
    sourceId: 'youtube-community-playlists',
    seriesId: 'lady-oscar-rose-of-versailles',
    playlistId: 'PLVLyefT1jn1E65fUJELn6OWZdbsi6Hc-H',
    officialUrl: 'https://www.youtube.com/playlist?list=PLVLyefT1jn1E65fUJELn6OWZdbsi6Hc-H',
    posterUrl: 'https://s4.anilist.co/file/anilistcdn/media/anime/cover/large/bx338-dyRsnLdTLZGM.png',
    description: 'قائمة ليدي أوسكار التي أرسلها المستخدم. المسلسل التلفزيوني الأصلي من 1979 ويضم 40 حلقة أساسية؛ لا يُفترض اكتمال القائمة قبل فحص عناصرها.'
  },
  {
    id: 'sanshiro-judo-boy-hd-playlist',
    title: 'البطل سانشيرو | كامل HD',
    originalTitle: 'Judo Boy / Sanshiro',
    section: 'animation-ar',
    year: 1969,
    kind: 'سلسلة كرتونية — قائمة تشغيل',
    language: 'العربية — قائمة تحتاج مراجعة الحلقات',
    sourceId: 'youtube-community-playlists',
    seriesId: 'sanshiro-judo-boy',
    playlistId: 'PL8XovLToH9hZ0fcfio-RzZH2z1iIKiKOn',
    officialUrl: 'https://www.youtube.com/playlist?list=PL8XovLToH9hZ0fcfio-RzZH2z1iIKiKOn',
    posterUrl: 'https://image.tmdb.org/t/p/original/uSWsGTPABU6zEuXTebWu24JzdrE.jpg',
    description: 'قائمة البطل سانشيرو بجودة HD. تُجمع مع قائمة سانشيرو HD الثانية ضمن مسلسل واحد، وتُرتب الحلقات وفق أرقامها الأصلية.'
  },
  {
    id: 'sanshiro-judo-boy-hd-playlist-2',
    title: 'سانشيرو HD | قائمة ثانية',
    originalTitle: 'Judo Boy / Sanshiro',
    section: 'animation-ar',
    year: 1969,
    kind: 'سلسلة كرتونية — قائمة تشغيل',
    language: 'العربية — قائمة تحتاج مراجعة الحلقات',
    sourceId: 'youtube-community-playlists',
    seriesId: 'sanshiro-judo-boy',
    playlistId: 'PL68zhxR3HaEBNZ35-EAh9AZH8Jz4iWM35',
    officialUrl: 'https://www.youtube.com/playlist?list=PL68zhxR3HaEBNZ35-EAh9AZH8Jz4iWM35',
    posterUrl: 'https://image.tmdb.org/t/p/original/uSWsGTPABU6zEuXTebWu24JzdrE.jpg',
    description: 'قائمة ثانية لمسلسل سانشيرو. تُدمج مع القائمة الأولى حسب رقم الحلقة مع إزالة النسخ المكررة.'
  },
  {
    id: 'romeo-and-black-brothers-full-playlist-2',
    title: 'عهد الأصدقاء | القصة الكاملة',
    originalTitle: 'Romeo no Aoi Sora',
    section: 'animation-ar',
    year: 1995,
    kind: 'سلسلة كرتونية — قائمة تشغيل',
    language: 'العربية — قائمة تحتاج مراجعة الحلقات',
    sourceId: 'youtube-community-playlists',
    seriesId: 'romeo-and-black-brothers',
    playlistId: 'PLDwLWSTtcqGFwaPCOEiLKwIGpI8UK174y',
    officialUrl: 'https://www.youtube.com/playlist?list=PLDwLWSTtcqGFwaPCOEiLKwIGpI8UK174y',
    posterUrl: 'https://image.tmdb.org/t/p/original/7sNRgaXvRgIYvvuJRsAIfwidCUm.jpg',
    description: 'قائمة إضافية لعهد الأصدقاء. رُبطت بمعرّف السلسلة الموجود مسبقاً حتى تُجمع مع الحلقات الفردية والقائمة السابقة.'
  },
  {
    id: 'jungle-book-mowgli-ar-playlist-1',
    title: 'كتاب الغابة | الحلقات كاملة — ماوكلي',
    originalTitle: 'Jungle Book Shonen Mowgli',
    section: 'animation-ar',
    year: 1989,
    kind: 'سلسلة كرتونية — قائمة تشغيل',
    language: 'العربية — قائمة تحتاج مراجعة الحلقات',
    sourceId: 'youtube-community-playlists',
    seriesId: 'jungle-book-mowgli',
    playlistId: 'PLwTZ5G8p4DTs5dSZHX-NXcB4H0Lv0Rmr2',
    officialUrl: 'https://www.youtube.com/playlist?list=PLwTZ5G8p4DTs5dSZHX-NXcB4H0Lv0Rmr2',
    posterUrl: 'https://artworks.thetvdb.com/banners/v4/series/248254/posters/69c459583e6b1.jpg',
    description: 'قائمة كتاب الغابة العربية التي أرسلها المستخدم. العمل هو مغامرات ماوكلي من إنتاج 1989، ويضم 52 حلقة في نسخته الأصلية.'
  },
  {
    id: 'jungle-book-mowgli-ar-playlist-2',
    title: 'ماوكلي | فتى الأدغال',
    originalTitle: 'Jungle Book Shonen Mowgli',
    section: 'animation-ar',
    year: 1989,
    kind: 'سلسلة كرتونية — قائمة تشغيل',
    language: 'العربية — قائمة تحتاج مراجعة الحلقات',
    sourceId: 'youtube-community-playlists',
    seriesId: 'jungle-book-mowgli',
    playlistId: 'PLjr9fiCXxHz5mi2CXe_xRlJ14HvCB6Ok0',
    officialUrl: 'https://www.youtube.com/playlist?list=PLjr9fiCXxHz5mi2CXe_xRlJ14HvCB6Ok0',
    posterUrl: 'https://artworks.thetvdb.com/banners/v4/series/248254/posters/69c459583e6b1.jpg',
    description: 'قائمة ثانية لماوكلي. تُجمع مع كتاب الغابة تحت نفس السلسلة، مع فحص التكرارات وترتيب الحلقات قبل اعتماد الاكتمال.'
  },
  {
    id: 'sinan-don-chuck-ar-playlist',
    title: 'سنان | Don Chuck Story',
    originalTitle: 'Don Chuck Monogatari',
    section: 'animation-ar',
    year: 1975,
    kind: 'سلسلة كرتونية — قائمة تشغيل',
    language: 'العربية — قائمة تحتاج مراجعة الحلقات',
    sourceId: 'youtube-community-playlists',
    seriesId: 'sinan-don-chuck',
    playlistId: 'PLIcf7VckuRL5aqjxeHs5D3CrwLeJrMpBV',
    officialUrl: 'https://www.youtube.com/playlist?list=PLIcf7VckuRL5aqjxeHs5D3CrwLeJrMpBV',
    posterUrl: 'https://admango.cdn.mangomolo.com/analytics/uploads/199/MDVtaTQyZXd6YXRuX1BPUlRSQUlUX1NE.jpg',
    description: 'قائمة سنان العربية. المسلسل الياباني Don Chuck Monogatari له موسمان بإجمالي 99 حلقة في بيانات السلسلة؛ يلزم جرد القائمة للتحقق من الحلقات المتاحة.'
  },
  {
    id: 'belle-and-sebastian-ar-playlist',
    title: 'مغامرات بيل وسيبستيان | كامل HD',
    originalTitle: 'Belle and Sebastian',
    section: 'animation-ar',
    year: 1981,
    kind: 'سلسلة كرتونية — قائمة تشغيل',
    language: 'العربية — قائمة تحتاج مراجعة الحلقات',
    sourceId: 'youtube-community-playlists',
    seriesId: 'belle-and-sebastian',
    playlistId: 'PL8XovLToH9haVoUuKjEgndZCisJsx1w7V',
    officialUrl: 'https://www.youtube.com/playlist?list=PL8XovLToH9haVoUuKjEgndZCisJsx1w7V',
    posterUrl: 'https://images.static-bluray.com/products/20/16120_1_large.jpg',
    description: 'قائمة بيل وسيبستيان التي أرسلها المستخدم. تُفهرس الحلقات بحسب الترتيب الأصلي، ويُتحقق من عددها الفعلي قبل وصف القائمة بالمكتملة.'
  },
  {
    id: 'flone-swiss-family-robinson-ar-playlist',
    title: 'فلونة | جميع الحلقات',
    originalTitle: 'Flone on the Mysterious Island',
    section: 'animation-ar',
    year: 1981,
    kind: 'سلسلة كرتونية — قائمة تشغيل',
    language: 'العربية — قائمة تحتاج مراجعة الحلقات',
    sourceId: 'youtube-community-playlists',
    seriesId: 'flone-swiss-family-robinson',
    playlistId: 'PL7faxJRKoT3ktIKZMWpRdF-WxuxqlrfBi',
    officialUrl: 'https://www.youtube.com/playlist?list=PL7faxJRKoT3ktIKZMWpRdF-WxuxqlrfBi',
    posterUrl: 'https://stat.ameba.jp/user_images/20230327/22/itsuei/2b/9b/j/o1198120015261529655.jpg',
    description: 'قائمة فلونة العربية. مسلسل عائلة روبنسون السويسرية على الجزيرة الغامضة من عام 1981؛ بيانات الفهرسة المنشورة تعرض 50 حلقة.'
  },
  {
    id: 'aesops-fables-hikayat-la-tunsa-ar-playlist',
    title: 'حكايات لا تنسى | جميع الحلقات',
    originalTitle: 'Manga Aesop Monogatari / Aesop's Fables',
    section: 'animation-ar',
    year: 1983,
    kind: 'سلسلة كرتونية — قائمة تشغيل',
    language: 'العربية — قائمة تحتاج مراجعة الحلقات',
    sourceId: 'youtube-community-playlists',
    seriesId: 'aesops-fables-hikayat-la-tunsa',
    playlistId: 'PL21Max3krxq9P73noSZLG2IdFaAZ3jfl6',
    officialUrl: 'https://www.youtube.com/playlist?list=PL21Max3krxq9P73noSZLG2IdFaAZ3jfl6',
    posterUrl: 'https://pics.filmaffinity.com/manga_aesop_monogatari-266871558-large.jpg',
    description: 'قائمة حكايات لا تنسى، وهي سلسلة حكايات إيسوب من إنتاج Nippon Animation عام 1983، وتتكون من 52 حلقة قصيرة.'
  },
  {
    id: 'falcons-of-earth-ar-playlist',
    title: 'صقور الأرض | جميع الحلقات',
    originalTitle: 'Romance of the Three Kingdoms',
    section: 'animation-ar',
    year: 1991,
    kind: 'سلسلة كرتونية — قائمة تشغيل',
    language: 'العربية — قائمة تحتاج مراجعة الحلقات',
    sourceId: 'youtube-community-playlists',
    seriesId: 'falcons-of-earth',
    playlistId: 'PLKfXfwlBBRWWWzfFuNlMdMEvqbP2Hb6WF',
    officialUrl: 'https://www.youtube.com/playlist?list=PLKfXfwlBBRWWWzfFuNlMdMEvqbP2Hb6WF',
    posterUrl: 'https://spacepowerfan.com/wp-content/uploads/2025/09/%D9%85%D8%B4%D8%A7%D9%87%D8%AF%D8%A9-%D8%AC%D9%85%D9%8A%D8%B9-%D8%AD%D9%84%D9%82%D8%A7%D8%AA-%D8%A7%D9%86%D9%85%D9%8A-%D8%B5%D9%82%D9%88%D8%B1-%D8%A7%D9%84%D8%A3%D8%B1%D8%B6-%D9%85%D8%AF%D8%A8%D9%84%D8%AC-%D8%A8%D8%A7%D9%84%D8%B9%D8%B1%D8%A8%D9%8A%D8%A9.jpg',
    description: 'قائمة صقور الأرض المدبلجة. العمل هو Romance of the Three Kingdoms (1991)، وتُسجل مصادر السلسلة 47 حلقة؛ يلزم جرد القائمة للتحقق من الاكتمال.'
  },

  // Official trailers are catalogued separately from full films and play in the DZ VISION player.
  { id: 'trailer-how-to-train-dragon-2-2027', title: 'كيف تدرّب تنينك 2 | الإعلان الرسمي', originalTitle: 'How To Train Your Dragon 2 | Official Trailer', section: 'trailers', year: 2027, kind: 'إعلان فيلم رسمي', language: 'الإنجليزية', sourceId: 'universal', officialUrl: 'https://www.youtube.com/watch?v=M34P44nuRRc', videoId: 'M34P44nuRRc', trailerVideoId: 'M34P44nuRRc', trailerSource: 'Universal Pictures', publishedAt: '2026-12-10', thumbnailUrl: 'https://i.ytimg.com/vi/M34P44nuRRc/hqdefault.jpg', description: 'الإعلان الرسمي من قناة Universal Pictures الموثقة؛ موعد العرض المعلن مايو 2027. تشغيل الإعلان داخل مشغل DZ VISION، مع مراعاة قيود الناشر والبلد.' },
  { id: 'trailer-dune-part-three-2026', title: 'Dune: Part Three | الإعلان النهائي', originalTitle: 'Dune: Part Three | Final Trailer', section: 'trailers', year: 2026, kind: 'إعلان فيلم رسمي', language: 'الإنجليزية', sourceId: 'warner', officialUrl: 'https://www.youtube.com/watch?v=uJqaGLmZpGo', videoId: 'uJqaGLmZpGo', trailerVideoId: 'uJqaGLmZpGo', trailerSource: 'Warner Bros.', publishedAt: '2026-10-27', thumbnailUrl: 'https://i.ytimg.com/vi/uJqaGLmZpGo/hqdefault.jpg', description: 'الإعلان النهائي الرسمي من قناة Warner Bros. لفيلم Dune: Part Three؛ ليس الفيلم الكامل. تشغيل الإعلان داخل DZ VISION.' },
  { id: 'trailer-godzilla-x-kong-supernova-2027', title: 'Godzilla x Kong: Supernova | الإعلان التشويقي الرسمي', originalTitle: 'Godzilla x Kong: Supernova | Official Teaser Trailer', section: 'trailers', year: 2027, kind: 'إعلان فيلم رسمي', language: 'الإنجليزية', sourceId: 'warner', officialUrl: 'https://www.youtube.com/watch?v=7-H5jiGZeTM', videoId: '7-H5jiGZeTM', trailerVideoId: '7-H5jiGZeTM', trailerSource: 'Warner Bros.', publishedAt: '2026-12-08', thumbnailUrl: 'https://i.ytimg.com/vi/7-H5jiGZeTM/hqdefault.jpg', description: 'الإعلان التشويقي الرسمي من Warner Bros. لفيلم Godzilla x Kong: Supernova؛ موعد العرض المعلن مارس 2027. تشغيل الإعلان داخل DZ VISION.' },
  { id: 'trailer-spider-man-beyond-spider-verse-2027', title: 'Spider-Man: Beyond the Spider-Verse | الإعلان الرسمي', originalTitle: 'Spider-Man: Beyond the Spider-Verse | Official Trailer', section: 'trailers', year: 2027, kind: 'إعلان فيلم رسمي', language: 'الإنجليزية', sourceId: 'sony', officialUrl: 'https://www.youtube.com/watch?v=pDFKv81BxFU', videoId: 'pDFKv81BxFU', trailerVideoId: 'pDFKv81BxFU', trailerSource: 'Sony Pictures Entertainment', publishedAt: '2026-12-07', thumbnailUrl: 'https://i.ytimg.com/vi/pDFKv81BxFU/hqdefault.jpg', description: 'الإعلان الرسمي من قناة Sony Pictures Entertainment؛ موعد العرض المعلن يونيو 2027. تشغيل الإعلان داخل DZ VISION.' },
  {
    id: 'playlist-cities-in-the-sky',
    title: 'مدن من السماء',
    originalTitle: 'مدن من السماء',
    section: 'documentary',
    kind: 'وثائقيات — قائمة تشغيل',
    language: 'العربية — قائمة تحتاج مراجعة المحتوى',
    sourceId: 'aljazeera-doc',
    officialUrl: 'https://www.youtube.com/playlist?list=PLSJvCXHN5RFQ',
    playlistId: 'PLSJvCXHN5RFQ',
    posterUrl: 'https://unavatar.io/youtube/@aljazeeradocumentary',
    description: 'قائمة تشغيل YouTube أرسلها المستخدم. فهرس اكتشاف للمحتوى؛ لم تُراجع جميع عناصرها بعد، ولا يعني إدراجها تأكيد ملكية الحقوق أو اكتمال الحلقات أو إتاحة التضمين.'
  },
  {
    id: 'playlist-muslim-scholars',
    title: 'العلماء المسلمون',
    originalTitle: 'العلماء المسلمون',
    section: 'documentary',
    kind: 'وثائقيات — قائمة تشغيل',
    language: 'العربية — قائمة تحتاج مراجعة المحتوى',
    sourceId: 'aljazeera-doc',
    officialUrl: 'https://www.youtube.com/playlist?list=PLmrET10kAE94VLoOE3p5g1qx3gLKIEhwU',
    playlistId: 'PLmrET10kAE94VLoOE3p5g1qx3gLKIEhwU',
    posterUrl: 'https://unavatar.io/youtube/@aljazeeradocumentary',
    description: 'قائمة تشغيل YouTube أرسلها المستخدم. فهرس اكتشاف للمحتوى؛ لم تُراجع جميع عناصرها بعد، ولا يعني إدراجها تأكيد ملكية الحقوق أو اكتمال الحلقات أو إتاحة التضمين.'
  },
  {
    id: 'playlist-arab-cookbook-manuscripts',
    title: 'موائد الأجداد | أقدم مخطوطات الطبخ العربي',
    originalTitle: 'موائد الأجداد | أقدم مخطوطات الطبخ العربي',
    section: 'documentary',
    kind: 'وثائقيات — قائمة تشغيل',
    language: 'العربية — قائمة تحتاج مراجعة المحتوى',
    sourceId: 'aljazeera-doc',
    officialUrl: 'https://www.youtube.com/playlist?list=PLmrET10kAE97pBBH01nk700RP9qGP-pck',
    playlistId: 'PLmrET10kAE97pBBH01nk700RP9qGP-pck',
    posterUrl: 'https://unavatar.io/youtube/@aljazeeradocumentary',
    description: 'قائمة تشغيل YouTube أرسلها المستخدم. فهرس اكتشاف للمحتوى؛ لم تُراجع جميع عناصرها بعد، ولا يعني إدراجها تأكيد ملكية الحقوق أو اكتمال الحلقات أو إتاحة التضمين.'
  },
  {
    id: 'playlist-escape-natgeo-abu-dhabi',
    title: 'الهروب | ناشيونال جيوغرافيك أبوظبي',
    originalTitle: 'الهروب | ناشيونال جيوغرافيك أبوظبي',
    section: 'documentary',
    kind: 'وثائقيات — قائمة تشغيل',
    language: 'العربية — قائمة تحتاج مراجعة المحتوى',
    sourceId: 'natgeo-abu-dhabi',
    officialUrl: 'https://www.youtube.com/playlist?list=PLaZg-cX28hcQwIDdBzB5KLozuuoiaJCyw',
    playlistId: 'PLaZg-cX28hcQwIDdBzB5KLozuuoiaJCyw',
    posterUrl: 'https://unavatar.io/youtube/@natgeoabudhabime',
    description: 'قائمة تشغيل YouTube أرسلها المستخدم. فهرس اكتشاف للمحتوى؛ لم تُراجع جميع عناصرها بعد، ولا يعني إدراجها تأكيد ملكية الحقوق أو اكتمال الحلقات أو إتاحة التضمين.'
  },
  {
    id: 'playlist-giant-factories-asharq',
    title: 'أسرار المصانع العملاقة',
    originalTitle: 'أسرار المصانع العملاقة',
    section: 'documentary',
    kind: 'وثائقيات — قائمة تشغيل',
    language: 'العربية — قائمة تحتاج مراجعة المحتوى',
    sourceId: 'asharq-documentary',
    officialUrl: 'https://www.youtube.com/playlist?list=PLG1kVsrfeQCKsYTPFokEumU-uGtqOkbTx',
    playlistId: 'PLG1kVsrfeQCKsYTPFokEumU-uGtqOkbTx',
    posterUrl: 'https://unavatar.io/youtube/@AsharqDoc',
    description: 'قائمة تشغيل YouTube أرسلها المستخدم. فهرس اكتشاف للمحتوى؛ لم تُراجع جميع عناصرها بعد، ولا يعني إدراجها تأكيد ملكية الحقوق أو اكتمال الحلقات أو إتاحة التضمين.'
  },
  {
    id: 'playlist-volcanoes-and-humans',
    title: 'البراكين والبشر',
    originalTitle: 'البراكين والبشر',
    section: 'documentary',
    kind: 'وثائقيات — قائمة تشغيل',
    language: 'العربية — قائمة تحتاج مراجعة المحتوى',
    sourceId: 'asharq-documentary',
    officialUrl: 'https://www.youtube.com/playlist?list=PLG1kVsrfeQCJzOx_Y24ljcrHDLQ3bchIG',
    playlistId: 'PLG1kVsrfeQCJzOx_Y24ljcrHDLQ3bchIG',
    posterUrl: 'https://unavatar.io/youtube/@AsharqDoc',
    description: 'قائمة تشغيل YouTube أرسلها المستخدم. فهرس اكتشاف للمحتوى؛ لم تُراجع جميع عناصرها بعد، ولا يعني إدراجها تأكيد ملكية الحقوق أو اكتمال الحلقات أو إتاحة التضمين.'
  },
  {
    id: 'playlist-exploring-universe-motion',
    title: 'استكشاف حركة الكون | Discovery الشرق',
    originalTitle: 'استكشاف حركة الكون | Discovery الشرق',
    section: 'documentary',
    kind: 'وثائقيات — قائمة تشغيل',
    language: 'العربية — قائمة تحتاج مراجعة المحتوى',
    sourceId: 'asharq-documentary',
    officialUrl: 'https://www.youtube.com/playlist?list=PLRCSMymrD3-181qjxm429U6m2WfzMfB9G',
    playlistId: 'PLRCSMymrD3-181qjxm429U6m2WfzMfB9G',
    posterUrl: 'https://unavatar.io/youtube/@AsharqDoc',
    description: 'قائمة تشغيل YouTube أرسلها المستخدم. فهرس اكتشاف للمحتوى؛ لم تُراجع جميع عناصرها بعد، ولا يعني إدراجها تأكيد ملكية الحقوق أو اكتمال الحلقات أو إتاحة التضمين.'
  },
  {
    id: 'playlist-dw-wild-nature-events',
    title: 'اكتشف البرية | DW عربية',
    originalTitle: 'اكتشف البرية | DW عربية',
    section: 'documentary',
    kind: 'وثائقيات — قائمة تشغيل',
    language: 'العربية — قائمة تحتاج مراجعة المحتوى',
    sourceId: 'dw-doc-ar',
    officialUrl: 'https://www.youtube.com/playlist?list=PLRIVJWpFRimk2gkJGcApVv-995jpFOher',
    playlistId: 'PLRIVJWpFRimk2gkJGcApVv-995jpFOher',
    posterUrl: 'https://unavatar.io/youtube/@dwdocarabia',
    description: 'قائمة تشغيل YouTube أرسلها المستخدم. فهرس اكتشاف للمحتوى؛ لم تُراجع جميع عناصرها بعد، ولا يعني إدراجها تأكيد ملكية الحقوق أو اكتمال الحلقات أو إتاحة التضمين.'
  },
  {
    id: 'playlist-our-planet-hd-arabic',
    title: 'كوكبنا | OUR PLANET HD بالعربية',
    originalTitle: 'كوكبنا | OUR PLANET HD بالعربية',
    section: 'documentary',
    kind: 'وثائقيات — قائمة تشغيل',
    language: 'العربية — قائمة تحتاج مراجعة المحتوى',
    sourceId: 'our-planet-hd-arabic-playlist',
    officialUrl: 'https://www.youtube.com/playlist?list=PL-RGV0tjvaHuir3GYoRRISteypul4aKnN',
    playlistId: 'PL-RGV0tjvaHuir3GYoRRISteypul4aKnN',
    posterUrl: 'https://www.youtube.com/favicon.ico',
    description: 'قائمة تشغيل YouTube أرسلها المستخدم. فهرس اكتشاف للمحتوى؛ لم تُراجع جميع عناصرها بعد، ولا يعني إدراجها تأكيد ملكية الحقوق أو اكتمال الحلقات أو إتاحة التضمين.'
  },
  {
    id: 'playlist-arabic-epic-heroes',
    title: 'أبطالنا | السير الشعبية العربية',
    originalTitle: 'أبطالنا | السير الشعبية العربية',
    section: 'documentary',
    kind: 'وثائقيات — قائمة تشغيل',
    language: 'العربية — قائمة تحتاج مراجعة المحتوى',
    sourceId: 'aljazeera-doc',
    officialUrl: 'https://www.youtube.com/playlist?list=PLmrET10kAE969YJBUlKVReAuY3LkSlApf',
    playlistId: 'PLmrET10kAE969YJBUlKVReAuY3LkSlApf',
    posterUrl: 'https://unavatar.io/youtube/@aljazeeradocumentary',
    description: 'قائمة تشغيل YouTube أرسلها المستخدم. فهرس اكتشاف للمحتوى؛ لم تُراجع جميع عناصرها بعد، ولا يعني إدراجها تأكيد ملكية الحقوق أو اكتمال الحلقات أو إتاحة التضمين.'
  },
  {
    id: 'playlist-asharq-documentary-general',
    title: 'الشرق الوثائقية | قوائم القناة',
    originalTitle: 'الشرق الوثائقية | قوائم القناة',
    section: 'documentary',
    kind: 'وثائقيات — قائمة تشغيل',
    language: 'العربية — قائمة تحتاج مراجعة المحتوى',
    sourceId: 'asharq-documentary',
    officialUrl: 'https://www.youtube.com/playlist?list=PLPhpNoH5fAh_D-vh6yo6RNKlNHdbSshI6',
    playlistId: 'PLPhpNoH5fAh_D-vh6yo6RNKlNHdbSshI6',
    posterUrl: 'https://unavatar.io/youtube/@AsharqDoc',
    description: 'قائمة تشغيل YouTube أرسلها المستخدم. فهرس اكتشاف للمحتوى؛ لم تُراجع جميع عناصرها بعد، ولا يعني إدراجها تأكيد ملكية الحقوق أو اكتمال الحلقات أو إتاحة التضمين.'
  },
  {
    id: 'playlist-strange-history-discovery',
    title: 'غرائب تاريخية | Discovery الشرق',
    originalTitle: 'غرائب تاريخية | Discovery الشرق',
    section: 'documentary',
    kind: 'وثائقيات — قائمة تشغيل',
    language: 'العربية — قائمة تحتاج مراجعة المحتوى',
    sourceId: 'asharq-documentary',
    officialUrl: 'https://www.youtube.com/playlist?list=PLRCSMymrD3-0HIi9h8mUtCK8uaQ-eyA3g',
    playlistId: 'PLRCSMymrD3-0HIi9h8mUtCK8uaQ-eyA3g',
    posterUrl: 'https://unavatar.io/youtube/@AsharqDoc',
    description: 'قائمة تشغيل YouTube أرسلها المستخدم. فهرس اكتشاف للمحتوى؛ لم تُراجع جميع عناصرها بعد، ولا يعني إدراجها تأكيد ملكية الحقوق أو اكتمال الحلقات أو إتاحة التضمين.'
  },
  {
    id: 'playlist-aliens-truth-fiction',
    title: 'الكائنات الفضائية بين الحقيقة والخيال',
    originalTitle: 'الكائنات الفضائية بين الحقيقة والخيال',
    section: 'documentary',
    kind: 'وثائقيات — قائمة تشغيل',
    language: 'العربية — قائمة تحتاج مراجعة المحتوى',
    sourceId: 'asharq-documentary',
    officialUrl: 'https://www.youtube.com/playlist?list=PLRCSMymrD3-0RQnxIP2gUt7UAwNZzpS0K',
    playlistId: 'PLRCSMymrD3-0RQnxIP2gUt7UAwNZzpS0K',
    posterUrl: 'https://unavatar.io/youtube/@AsharqDoc',
    description: 'قائمة تشغيل YouTube أرسلها المستخدم. فهرس اكتشاف للمحتوى؛ لم تُراجع جميع عناصرها بعد، ولا يعني إدراجها تأكيد ملكية الحقوق أو اكتمال الحلقات أو إتاحة التضمين.'
  },
  {
    id: 'playlist-gold-rush-mine-rescue',
    title: 'حمى الذهب | إنقاذ أصحاب المناجم',
    originalTitle: 'حمى الذهب | إنقاذ أصحاب المناجم',
    section: 'documentary',
    kind: 'وثائقيات — قائمة تشغيل',
    language: 'العربية — قائمة تحتاج مراجعة المحتوى',
    sourceId: 'asharq-documentary',
    officialUrl: 'https://www.youtube.com/playlist?list=PLUU7YHbCebD55qdHzZmz42m7-S2U30LgB',
    playlistId: 'PLUU7YHbCebD55qdHzZmz42m7-S2U30LgB',
    posterUrl: 'https://unavatar.io/youtube/@AsharqDoc',
    description: 'قائمة تشغيل YouTube أرسلها المستخدم. فهرس اكتشاف للمحتوى؛ لم تُراجع جميع عناصرها بعد، ولا يعني إدراجها تأكيد ملكية الحقوق أو اكتمال الحلقات أو إتاحة التضمين.'
  },
  {
    id: 'playlist-bigfoot-myth-truth',
    title: 'بيغ فوت | بين الأسطورة والحقيقة',
    originalTitle: 'بيغ فوت | بين الأسطورة والحقيقة',
    section: 'documentary',
    kind: 'وثائقيات — قائمة تشغيل',
    language: 'العربية — قائمة تحتاج مراجعة المحتوى',
    sourceId: 'asharq-documentary',
    officialUrl: 'https://www.youtube.com/playlist?list=PLzvo82A6fuxrphNgTd9oW2oSYjO_pbAtI',
    playlistId: 'PLzvo82A6fuxrphNgTd9oW2oSYjO_pbAtI',
    posterUrl: 'https://unavatar.io/youtube/@AsharqDoc',
    description: 'قائمة تشغيل YouTube أرسلها المستخدم. فهرس اكتشاف للمحتوى؛ لم تُراجع جميع عناصرها بعد، ولا يعني إدراجها تأكيد ملكية الحقوق أو اكتمال الحلقات أو إتاحة التضمين.'
  },
  {
    id: 'playlist-kamal-khiat-documentaries',
    title: 'أفلام وثائقية | كمال خياط',
    originalTitle: 'أفلام وثائقية | كمال خياط',
    section: 'documentary',
    kind: 'وثائقيات — قائمة تشغيل',
    language: 'العربية — قائمة تحتاج مراجعة المحتوى',
    sourceId: 'youtube-community-playlists',
    officialUrl: 'https://www.youtube.com/playlist?list=PLmU_QJzX_ybrEa9gUNJ-t49Kw-NfLQcdO',
    playlistId: 'PLmU_QJzX_ybrEa9gUNJ-t49Kw-NfLQcdO',
    posterUrl: 'https://www.youtube.com/favicon.ico',
    description: 'قائمة تشغيل YouTube أرسلها المستخدم. فهرس اكتشاف للمحتوى؛ لم تُراجع جميع عناصرها بعد، ولا يعني إدراجها تأكيد ملكية الحقوق أو اكتمال الحلقات أو إتاحة التضمين.'
  },
  {
    id: 'playlist-mohamed-jaafari-documentaries',
    title: 'أفلام وثائقية | محمد الجعفري',
    originalTitle: 'أفلام وثائقية | محمد الجعفري',
    section: 'documentary',
    kind: 'وثائقيات — قائمة تشغيل',
    language: 'العربية — قائمة تحتاج مراجعة المحتوى',
    sourceId: 'youtube-community-playlists',
    officialUrl: 'https://www.youtube.com/playlist?list=PLTwbNMlULeTBxolq5Rdff1EGgBaVofA8d',
    playlistId: 'PLTwbNMlULeTBxolq5Rdff1EGgBaVofA8d',
    posterUrl: 'https://www.youtube.com/favicon.ico',
    description: 'قائمة تشغيل YouTube أرسلها المستخدم. فهرس اكتشاف للمحتوى؛ لم تُراجع جميع عناصرها بعد، ولا يعني إدراجها تأكيد ملكية الحقوق أو اكتمال الحلقات أو إتاحة التضمين.'
  },
  {
    id: 'playlist-sleep-history-documentaries',
    title: 'وثائقيات للنوم | راوي التاريخ',
    originalTitle: 'وثائقيات للنوم | راوي التاريخ',
    section: 'documentary',
    kind: 'وثائقيات — قائمة تشغيل',
    language: 'العربية — قائمة تحتاج مراجعة المحتوى',
    sourceId: 'youtube-community-playlists',
    officialUrl: 'https://www.youtube.com/playlist?list=PL2EOvLP_mQ4ptK_0NpdiiGMO5PnN6KLvi',
    playlistId: 'PL2EOvLP_mQ4ptK_0NpdiiGMO5PnN6KLvi',
    posterUrl: 'https://www.youtube.com/favicon.ico',
    description: 'قائمة تشغيل YouTube أرسلها المستخدم. فهرس اكتشاف للمحتوى؛ لم تُراجع جميع عناصرها بعد، ولا يعني إدراجها تأكيد ملكية الحقوق أو اكتمال الحلقات أو إتاحة التضمين.'
  },
  {
    id: 'playlist-political-assassinations-cultural-angle',
    title: 'اغتيالات سياسية | الزاوية الثقافية',
    originalTitle: 'اغتيالات سياسية | الزاوية الثقافية',
    section: 'documentary',
    kind: 'وثائقيات — قائمة تشغيل',
    language: 'العربية — قائمة تحتاج مراجعة المحتوى',
    sourceId: 'youtube-community-playlists',
    officialUrl: 'https://www.youtube.com/playlist?list=PLgl7kd2c9NkyVVeIIeH59aKATa973Y5qD',
    playlistId: 'PLgl7kd2c9NkyVVeIIeH59aKATa973Y5qD',
    posterUrl: 'https://www.youtube.com/favicon.ico',
    description: 'قائمة تشغيل YouTube أرسلها المستخدم. فهرس اكتشاف للمحتوى؛ لم تُراجع جميع عناصرها بعد، ولا يعني إدراجها تأكيد ملكية الحقوق أو اكتمال الحلقات أو إتاحة التضمين.'
  },
  {
    id: 'playlist-mysterious-assassinations-whisper',
    title: 'اغتيالات غامضة | الوشوشة',
    originalTitle: 'اغتيالات غامضة | الوشوشة',
    section: 'documentary',
    kind: 'وثائقيات — قائمة تشغيل',
    language: 'العربية — قائمة تحتاج مراجعة المحتوى',
    sourceId: 'youtube-community-playlists',
    officialUrl: 'https://www.youtube.com/playlist?list=PLC0JtR0t6Q8U',
    playlistId: 'PLC0JtR0t6Q8U',
    posterUrl: 'https://www.youtube.com/favicon.ico',
    description: 'قائمة تشغيل YouTube أرسلها المستخدم. فهرس اكتشاف للمحتوى؛ لم تُراجع جميع عناصرها بعد، ولا يعني إدراجها تأكيد ملكية الحقوق أو اكتمال الحلقات أو إتاحة التضمين.'
  },
  {
    id: 'playlist-natural-disasters-our-world',
    title: 'الكوارث الطبيعية | عالمنا',
    originalTitle: 'الكوارث الطبيعية | عالمنا',
    section: 'documentary',
    kind: 'وثائقيات — قائمة تشغيل',
    language: 'العربية — قائمة تحتاج مراجعة المحتوى',
    sourceId: 'youtube-community-playlists',
    officialUrl: 'https://www.youtube.com/playlist?list=PLvad0l8x4NMK5w_gRana-QO_PIzfpQl2I',
    playlistId: 'PLvad0l8x4NMK5w_gRana-QO_PIzfpQl2I',
    posterUrl: 'https://www.youtube.com/favicon.ico',
    description: 'قائمة تشغيل YouTube أرسلها المستخدم. فهرس اكتشاف للمحتوى؛ لم تُراجع جميع عناصرها بعد، ولا يعني إدراجها تأكيد ملكية الحقوق أو اكتمال الحلقات أو إتاحة التضمين.'
  },
  {
    id: 'playlist-dangerous-disasters-mysteries',
    title: 'أخطر الكوارث الطبيعية والألغاز الغامضة',
    originalTitle: 'أخطر الكوارث الطبيعية والألغاز الغامضة',
    section: 'documentary',
    kind: 'وثائقيات — قائمة تشغيل',
    language: 'العربية — قائمة تحتاج مراجعة المحتوى',
    sourceId: 'youtube-community-playlists',
    officialUrl: 'https://www.youtube.com/playlist?list=PLSro_gzmlcOU',
    playlistId: 'PLSro_gzmlcOU',
    posterUrl: 'https://www.youtube.com/favicon.ico',
    description: 'قائمة تشغيل YouTube أرسلها المستخدم. فهرس اكتشاف للمحتوى؛ لم تُراجع جميع عناصرها بعد، ولا يعني إدراجها تأكيد ملكية الحقوق أو اكتمال الحلقات أو إتاحة التضمين.'
  },
  {
    id: 'playlist-crocodile-plover-china-zone',
    title: 'بنكمل بعض | التمساح وطائر الزقزاق',
    originalTitle: 'بنكمل بعض | التمساح وطائر الزقزاق',
    section: 'documentary',
    kind: 'وثائقيات — قائمة تشغيل',
    language: 'العربية — قائمة تحتاج مراجعة المحتوى',
    sourceId: 'youtube-community-playlists',
    officialUrl: 'https://www.youtube.com/playlist?list=PLEK_cozhlpOuRkGGvOYaw9579UVUfEEu3',
    playlistId: 'PLEK_cozhlpOuRkGGvOYaw9579UVUfEEu3',
    posterUrl: 'https://www.youtube.com/favicon.ico',
    description: 'قائمة تشغيل YouTube أرسلها المستخدم. فهرس اكتشاف للمحتوى؛ لم تُراجع جميع عناصرها بعد، ولا يعني إدراجها تأكيد ملكية الحقوق أو اكتمال الحلقات أو إتاحة التضمين.'
  },
  {
    id: 'playlist-amazon-forest-world',
    title: 'عالم غابات الأمازون',
    originalTitle: 'عالم غابات الأمازون',
    section: 'documentary',
    kind: 'وثائقيات — قائمة تشغيل',
    language: 'العربية — قائمة تحتاج مراجعة المحتوى',
    sourceId: 'youtube-community-playlists',
    officialUrl: 'https://www.youtube.com/playlist?list=PLVDqsELt8Zr8',
    playlistId: 'PLVDqsELt8Zr8',
    posterUrl: 'https://www.youtube.com/favicon.ico',
    description: 'قائمة تشغيل YouTube أرسلها المستخدم. فهرس اكتشاف للمحتوى؛ لم تُراجع جميع عناصرها بعد، ولا يعني إدراجها تأكيد ملكية الحقوق أو اكتمال الحلقات أو إتاحة التضمين.'
  },
  {
    id: 'playlist-documentary-nature-civilization',
    title: 'وثائقي طبيعة وحضارة',
    originalTitle: 'وثائقي طبيعة وحضارة',
    section: 'documentary',
    kind: 'وثائقيات — قائمة تشغيل',
    language: 'العربية — قائمة تحتاج مراجعة المحتوى',
    sourceId: 'youtube-community-playlists',
    officialUrl: 'https://www.youtube.com/playlist?list=PLWbH0axPcigsnhrh1RyJje-C2miRUPTH_',
    playlistId: 'PLWbH0axPcigsnhrh1RyJje-C2miRUPTH_',
    posterUrl: 'https://www.youtube.com/favicon.ico',
    description: 'قائمة تشغيل YouTube أرسلها المستخدم. فهرس اكتشاف للمحتوى؛ لم تُراجع جميع عناصرها بعد، ولا يعني إدراجها تأكيد ملكية الحقوق أو اكتمال الحلقات أو إتاحة التضمين.'
  },
  {
    id: 'september-last-survivors',
    title: 'أحداث سبتمبر | آخر الناجين',
    originalTitle: 'أحداث سبتمبر | آخر الناجين',
    section: 'documentary',
    kind: 'فيلم وثائقي',
    language: 'العربية أو حسب النسخة',
    sourceId: 'aljazeera-doc',
    officialUrl: 'https://www.youtube.com/watch?v=l_etzarpS_8',
    videoId: 'l_etzarpS_8',
    thumbnailUrl: 'https://i.ytimg.com/vi/l_etzarpS_8/hqdefault.jpg',
    description: 'وثائقي أرسل المستخدم رابطه المباشر. لم تُثبت بعد مدة الفيديو أو حالة التضمين والإتاحة في الجزائر؛ يجب التحقق منها قبل اعتماد التشغيل.'
  },
  {
    id: '911-one-day-south-tower',
    title: '9/11: One Day in America — The South Tower',
    originalTitle: '9/11: One Day in America — The South Tower',
    section: 'documentary',
    kind: 'فيلم وثائقي',
    language: 'العربية أو حسب النسخة',
    sourceId: 'youtube-community-playlists',
    officialUrl: 'https://www.youtube.com/watch?v=wmweNhFtHQY',
    videoId: 'wmweNhFtHQY',
    thumbnailUrl: 'https://i.ytimg.com/vi/wmweNhFtHQY/hqdefault.jpg',
    description: 'وثائقي أرسل المستخدم رابطه المباشر. لم تُثبت بعد مدة الفيديو أو حالة التضمين والإتاحة في الجزائر؛ يجب التحقق منها قبل اعتماد التشغيل.'
  },
  {
    id: 'last-moments-four-flights',
    title: 'اللحظات الأخيرة للرحلات الأربع | تحقيقات الكوارث الجوية',
    originalTitle: 'اللحظات الأخيرة للرحلات الأربع | تحقيقات الكوارث الجوية',
    section: 'documentary',
    kind: 'فيلم وثائقي',
    language: 'العربية أو حسب النسخة',
    sourceId: 'natgeo-abu-dhabi',
    officialUrl: 'https://www.youtube.com/watch?v=aZf258DenWY',
    videoId: 'aZf258DenWY',
    thumbnailUrl: 'https://i.ytimg.com/vi/aZf258DenWY/hqdefault.jpg',
    description: 'وثائقي أرسل المستخدم رابطه المباشر. لم تُثبت بعد مدة الفيديو أو حالة التضمين والإتاحة في الجزائر؛ يجب التحقق منها قبل اعتماد التشغيل.'
  },
  {
    id: 'angry-earth-tsunami-2004-2011',
    title: 'أرضنا الغاضبة | تسونامي 2004 و2011',
    originalTitle: 'أرضنا الغاضبة | تسونامي 2004 و2011',
    section: 'documentary',
    kind: 'فيلم وثائقي',
    language: 'العربية أو حسب النسخة',
    sourceId: 'aljazeera-doc',
    officialUrl: 'https://www.youtube.com/watch?v=Is1fev3v2ME',
    videoId: 'Is1fev3v2ME',
    thumbnailUrl: 'https://i.ytimg.com/vi/Is1fev3v2ME/hqdefault.jpg',
    description: 'وثائقي أرسل المستخدم رابطه المباشر. لم تُثبت بعد مدة الفيديو أو حالة التضمين والإتاحة في الجزائر؛ يجب التحقق منها قبل اعتماد التشغيل.'
  },
  {
    id: 'tsunami-2004-minute-by-minute',
    title: 'الموجة التي قتلت 227 ألف إنسان | تسونامي 2004 دقيقة بدقيقة',
    originalTitle: 'الموجة التي قتلت 227 ألف إنسان | تسونامي 2004 دقيقة بدقيقة',
    section: 'documentary',
    kind: 'فيلم وثائقي',
    language: 'العربية أو حسب النسخة',
    sourceId: 'youtube-community-playlists',
    officialUrl: 'https://www.youtube.com/watch?v=MRPY9-a2DTc',
    videoId: 'MRPY9-a2DTc',
    thumbnailUrl: 'https://i.ytimg.com/vi/MRPY9-a2DTc/hqdefault.jpg',
    description: 'وثائقي أرسل المستخدم رابطه المباشر. لم تُثبت بعد مدة الفيديو أو حالة التضمين والإتاحة في الجزائر؛ يجب التحقق منها قبل اعتماد التشغيل.'
  },
  {
    id: 'japan-tsunami-2011-minute-by-minute',
    title: 'تسونامي اليابان 2011 دقيقة بدقيقة',
    originalTitle: 'تسونامي اليابان 2011 دقيقة بدقيقة',
    section: 'documentary',
    kind: 'فيلم وثائقي',
    language: 'العربية أو حسب النسخة',
    sourceId: 'youtube-community-playlists',
    officialUrl: 'https://www.youtube.com/watch?v=JYj42-ZlT8M',
    videoId: 'JYj42-ZlT8M',
    thumbnailUrl: 'https://i.ytimg.com/vi/JYj42-ZlT8M/hqdefault.jpg',
    description: 'وثائقي أرسل المستخدم رابطه المباشر. لم تُثبت بعد مدة الفيديو أو حالة التضمين والإتاحة في الجزائر؛ يجب التحقق منها قبل اعتماد التشغيل.'
  },
  {
    id: 'terror-in-thailand-tsunami-race',
    title: '2004: Terror in Thailand | Tsunami: Race Against Time',
    originalTitle: '2004: Terror in Thailand | Tsunami: Race Against Time',
    section: 'documentary',
    kind: 'فيلم وثائقي',
    language: 'العربية أو حسب النسخة',
    sourceId: 'natgeo-abu-dhabi',
    officialUrl: 'https://www.youtube.com/watch?v=fH2MtMByP10',
    videoId: 'fH2MtMByP10',
    thumbnailUrl: 'https://i.ytimg.com/vi/fH2MtMByP10/hqdefault.jpg',
    description: 'وثائقي أرسل المستخدم رابطه المباشر. لم تُثبت بعد مدة الفيديو أو حالة التضمين والإتاحة في الجزائر؛ يجب التحقق منها قبل اعتماد التشغيل.'
  },
  {
    id: 'before-disaster-tsunami-earthquake',
    title: 'ما قبل الكارثة | زلزال تسونامي',
    originalTitle: 'ما قبل الكارثة | زلزال تسونامي',
    section: 'documentary',
    kind: 'فيلم وثائقي',
    language: 'العربية أو حسب النسخة',
    sourceId: 'youtube-community-playlists',
    officialUrl: 'https://www.youtube.com/watch?v=vercZK1mg5E',
    videoId: 'vercZK1mg5E',
    thumbnailUrl: 'https://i.ytimg.com/vi/vercZK1mg5E/hqdefault.jpg',
    description: 'وثائقي أرسل المستخدم رابطه المباشر. لم تُثبت بعد مدة الفيديو أو حالة التضمين والإتاحة في الجزائر؛ يجب التحقق منها قبل اعتماد التشغيل.'
  },
  {
    id: 'wild-kingdom-rule-of-terror',
    title: 'المملكة المتوحشة | سطوة الرعب',
    originalTitle: 'المملكة المتوحشة | سطوة الرعب',
    section: 'documentary',
    kind: 'فيلم وثائقي',
    language: 'العربية أو حسب النسخة',
    sourceId: 'natgeo-abu-dhabi',
    officialUrl: 'https://www.youtube.com/watch?v=ibEit_cXzUY',
    videoId: 'ibEit_cXzUY',
    thumbnailUrl: 'https://i.ytimg.com/vi/ibEit_cXzUY/hqdefault.jpg',
    description: 'وثائقي أرسل المستخدم رابطه المباشر. لم تُثبت بعد مدة الفيديو أو حالة التضمين والإتاحة في الجزائر؛ يجب التحقق منها قبل اعتماد التشغيل.'
  },
  {
    id: 'darkness-dawn-wild-kingdom',
    title: 'فجر الظلمة | المملكة المتوحشة',
    originalTitle: 'فجر الظلمة | المملكة المتوحشة',
    section: 'documentary',
    kind: 'فيلم وثائقي',
    language: 'العربية أو حسب النسخة',
    sourceId: 'natgeo-abu-dhabi',
    officialUrl: 'https://www.youtube.com/watch?v=85EInnUTm2I',
    videoId: '85EInnUTm2I',
    thumbnailUrl: 'https://i.ytimg.com/vi/85EInnUTm2I/hqdefault.jpg',
    description: 'وثائقي أرسل المستخدم رابطه المباشر. لم تُثبت بعد مدة الفيديو أو حالة التضمين والإتاحة في الجزائر؛ يجب التحقق منها قبل اعتماد التشغيل.'
  },
  {
    id: 'two-hours-animal-kingdom',
    title: 'ساعتان من مملكة الحيوانات',
    originalTitle: 'ساعتان من مملكة الحيوانات',
    section: 'documentary',
    kind: 'فيلم وثائقي',
    language: 'العربية أو حسب النسخة',
    sourceId: 'natgeo-abu-dhabi',
    officialUrl: 'https://www.youtube.com/watch?v=xr-LmKinhPk',
    videoId: 'xr-LmKinhPk',
    thumbnailUrl: 'https://i.ytimg.com/vi/xr-LmKinhPk/hqdefault.jpg',
    description: 'وثائقي أرسل المستخدم رابطه المباشر. لم تُثبت بعد مدة الفيديو أو حالة التضمين والإتاحة في الجزائر؛ يجب التحقق منها قبل اعتماد التشغيل.'
  },
  {
    id: 'cheetah-fastest-killer',
    title: 'الفهد | أسرع قاتل في الطبيعة يضرب بدقة مميتة',
    originalTitle: 'الفهد | أسرع قاتل في الطبيعة يضرب بدقة مميتة',
    section: 'documentary',
    kind: 'فيلم وثائقي',
    language: 'العربية أو حسب النسخة',
    sourceId: 'youtube-community-playlists',
    officialUrl: 'https://www.youtube.com/watch?v=DnLTWjRV0UE',
    videoId: 'DnLTWjRV0UE',
    thumbnailUrl: 'https://i.ytimg.com/vi/DnLTWjRV0UE/hqdefault.jpg',
    description: 'وثائقي أرسل المستخدم رابطه المباشر. لم تُثبت بعد مدة الفيديو أو حالة التضمين والإتاحة في الجزائر؛ يجب التحقق منها قبل اعتماد التشغيل.'
  },
  {
    id: 'amazon-wonders-4k',
    title: 'عجائب الأمازون | أغرب الكائنات وأجمل عجائب الطبيعة',
    originalTitle: 'عجائب الأمازون | أغرب الكائنات وأجمل عجائب الطبيعة',
    section: 'documentary',
    kind: 'فيلم وثائقي',
    language: 'العربية أو حسب النسخة',
    sourceId: 'youtube-community-playlists',
    officialUrl: 'https://www.youtube.com/watch?v=iocyEqn26ro',
    videoId: 'iocyEqn26ro',
    thumbnailUrl: 'https://i.ytimg.com/vi/iocyEqn26ro/hqdefault.jpg',
    description: 'وثائقي أرسل المستخدم رابطه المباشر. لم تُثبت بعد مدة الفيديو أو حالة التضمين والإتاحة في الجزائر؛ يجب التحقق منها قبل اعتماد التشغيل.'
  },
  {
    id: 'hidden-world-wolves',
    title: 'عالم الذئاب الخفي | أشرس مفترسات كوكب الأرض',
    originalTitle: 'عالم الذئاب الخفي | أشرس مفترسات كوكب الأرض',
    section: 'documentary',
    kind: 'فيلم وثائقي',
    language: 'العربية أو حسب النسخة',
    sourceId: 'youtube-community-playlists',
    officialUrl: 'https://www.youtube.com/watch?v=ir2GwSu1lUo',
    videoId: 'ir2GwSu1lUo',
    thumbnailUrl: 'https://i.ytimg.com/vi/ir2GwSu1lUo/hqdefault.jpg',
    description: 'وثائقي أرسل المستخدم رابطه المباشر. لم تُثبت بعد مدة الفيديو أو حالة التضمين والإتاحة في الجزائر؛ يجب التحقق منها قبل اعتماد التشغيل.'
  },
  {
    id: 'wild-kingdom-inheritance',
    title: 'وراثة | المملكة المتوحشة',
    originalTitle: 'وراثة | المملكة المتوحشة',
    section: 'documentary',
    kind: 'فيلم وثائقي',
    language: 'العربية أو حسب النسخة',
    sourceId: 'natgeo-abu-dhabi',
    officialUrl: 'https://www.youtube.com/watch?v=5DGRxOobzac',
    videoId: '5DGRxOobzac',
    thumbnailUrl: 'https://i.ytimg.com/vi/5DGRxOobzac/hqdefault.jpg',
    description: 'وثائقي أرسل المستخدم رابطه المباشر. لم تُثبت بعد مدة الفيديو أو حالة التضمين والإتاحة في الجزائر؛ يجب التحقق منها قبل اعتماد التشغيل.'
  },
  {
    id: 'pride-and-prejudice-africa-hunters',
    title: 'كبرياء وتحامل | صيادو أفريقيا',
    originalTitle: 'كبرياء وتحامل | صيادو أفريقيا',
    section: 'documentary',
    kind: 'فيلم وثائقي',
    language: 'العربية أو حسب النسخة',
    sourceId: 'natgeo-abu-dhabi',
    officialUrl: 'https://www.youtube.com/watch?v=DvdEEfrzbPE',
    videoId: 'DvdEEfrzbPE',
    thumbnailUrl: 'https://i.ytimg.com/vi/DvdEEfrzbPE/hqdefault.jpg',
    description: 'وثائقي أرسل المستخدم رابطه المباشر. لم تُثبت بعد مدة الفيديو أو حالة التضمين والإتاحة في الجزائر؛ يجب التحقق منها قبل اعتماد التشغيل.'
  },
  {
    id: 'born-in-africa-school-survival',
    title: 'مولود في أفريقيا | الحلقة 1: مدرسة البقاء',
    originalTitle: 'مولود في أفريقيا | الحلقة 1: مدرسة البقاء',
    section: 'documentary',
    kind: 'فيلم وثائقي',
    language: 'العربية أو حسب النسخة',
    sourceId: 'natgeo-abu-dhabi',
    officialUrl: 'https://www.youtube.com/watch?v=AZE55x1rJBY',
    videoId: 'AZE55x1rJBY',
    thumbnailUrl: 'https://i.ytimg.com/vi/AZE55x1rJBY/hqdefault.jpg',
    description: 'وثائقي أرسل المستخدم رابطه المباشر. لم تُثبت بعد مدة الفيديو أو حالة التضمين والإتاحة في الجزائر؛ يجب التحقق منها قبل اعتماد التشغيل.'
  },
  {
    id: 'northern-wilderness-snow-ice',
    title: 'البراري الشمالية | أرض الثلج والجليد',
    originalTitle: 'البراري الشمالية | أرض الثلج والجليد',
    section: 'documentary',
    kind: 'فيلم وثائقي',
    language: 'العربية أو حسب النسخة',
    sourceId: 'natgeo-abu-dhabi',
    officialUrl: 'https://www.youtube.com/watch?v=JJbbLwfyV90',
    videoId: 'JJbbLwfyV90',
    thumbnailUrl: 'https://i.ytimg.com/vi/JJbbLwfyV90/hqdefault.jpg',
    description: 'وثائقي أرسل المستخدم رابطه المباشر. لم تُثبت بعد مدة الفيديو أو حالة التضمين والإتاحة في الجزائر؛ يجب التحقق منها قبل اعتماد التشغيل.'
  },
  {
    id: 'sri-lanka-tiger-lineage',
    title: 'سيريلانكا | سلالة النمر',
    originalTitle: 'سيريلانكا | سلالة النمر',
    section: 'documentary',
    kind: 'فيلم وثائقي',
    language: 'العربية أو حسب النسخة',
    sourceId: 'natgeo-abu-dhabi',
    officialUrl: 'https://www.youtube.com/watch?v=IlCXjvwvlTI',
    videoId: 'IlCXjvwvlTI',
    thumbnailUrl: 'https://i.ytimg.com/vi/IlCXjvwvlTI/hqdefault.jpg',
    description: 'وثائقي أرسل المستخدم رابطه المباشر. لم تُثبت بعد مدة الفيديو أو حالة التضمين والإتاحة في الجزائر؛ يجب التحقق منها قبل اعتماد التشغيل.'
  },
  {
    id: 'patagonia-edge-of-world',
    title: 'باتاغونيا | على حافة العالم',
    originalTitle: 'باتاغونيا | على حافة العالم',
    section: 'documentary',
    kind: 'فيلم وثائقي',
    language: 'العربية أو حسب النسخة',
    sourceId: 'aljazeera-doc',
    officialUrl: 'https://www.youtube.com/watch?v=iR_y9N-KiDA',
    videoId: 'iR_y9N-KiDA',
    thumbnailUrl: 'https://i.ytimg.com/vi/iR_y9N-KiDA/hqdefault.jpg',
    description: 'وثائقي أرسل المستخدم رابطه المباشر. لم تُثبت بعد مدة الفيديو أو حالة التضمين والإتاحة في الجزائر؛ يجب التحقق منها قبل اعتماد التشغيل.'
  },
  {
    id: 'born-of-storms-winter-survival',
    title: 'من رحم العواصف | كيف تنجو الحيوانات من قسوة الشتاء؟',
    originalTitle: 'من رحم العواصف | كيف تنجو الحيوانات من قسوة الشتاء؟',
    section: 'documentary',
    kind: 'فيلم وثائقي',
    language: 'العربية أو حسب النسخة',
    sourceId: 'aljazeera-doc',
    officialUrl: 'https://www.youtube.com/watch?v=P3c4rIFc8H0',
    videoId: 'P3c4rIFc8H0',
    thumbnailUrl: 'https://i.ytimg.com/vi/P3c4rIFc8H0/hqdefault.jpg',
    description: 'وثائقي أرسل المستخدم رابطه المباشر. لم تُثبت بعد مدة الفيديو أو حالة التضمين والإتاحة في الجزائر؛ يجب التحقق منها قبل اعتماد التشغيل.'
  },
  {
    id: 'wildlife-secrets-riverbanks',
    title: 'الحياة البرية | أسرار الضفاف المائية',
    originalTitle: 'الحياة البرية | أسرار الضفاف المائية',
    section: 'documentary',
    kind: 'فيلم وثائقي',
    language: 'العربية أو حسب النسخة',
    sourceId: 'aljazeera-doc',
    officialUrl: 'https://www.youtube.com/watch?v=JL1DtVKNKa8',
    videoId: 'JL1DtVKNKa8',
    thumbnailUrl: 'https://i.ytimg.com/vi/JL1DtVKNKa8/hqdefault.jpg',
    description: 'وثائقي أرسل المستخدم رابطه المباشر. لم تُثبت بعد مدة الفيديو أو حالة التضمين والإتاحة في الجزائر؛ يجب التحقق منها قبل اعتماد التشغيل.'
  },
  {
    id: 'african-wilderness-predators',
    title: 'براري أفريقيا | أرض أخطر وأشرس الحيوانات المفترسة',
    originalTitle: 'براري أفريقيا | أرض أخطر وأشرس الحيوانات المفترسة',
    section: 'documentary',
    kind: 'فيلم وثائقي',
    language: 'العربية أو حسب النسخة',
    sourceId: 'quest-arabiya',
    officialUrl: 'https://www.youtube.com/watch?v=pWfzV4fgyZM',
    videoId: 'pWfzV4fgyZM',
    thumbnailUrl: 'https://i.ytimg.com/vi/pWfzV4fgyZM/hqdefault.jpg',
    description: 'وثائقي أرسل المستخدم رابطه المباشر. لم تُثبت بعد مدة الفيديو أو حالة التضمين والإتاحة في الجزائر؛ يجب التحقق منها قبل اعتماد التشغيل.'
  },
  {
    id: 'epic-migrations-wilderness-odyssey',
    title: 'الهجرات الملحمية | أوديسة البرية لأروع الرحلات',
    originalTitle: 'الهجرات الملحمية | أوديسة البرية لأروع الرحلات',
    section: 'documentary',
    kind: 'فيلم وثائقي',
    language: 'العربية أو حسب النسخة',
    sourceId: 'youtube-community-playlists',
    officialUrl: 'https://www.youtube.com/watch?v=d8KiBtHkDA0',
    videoId: 'd8KiBtHkDA0',
    thumbnailUrl: 'https://i.ytimg.com/vi/d8KiBtHkDA0/hqdefault.jpg',
    description: 'وثائقي أرسل المستخدم رابطه المباشر. لم تُثبت بعد مدة الفيديو أو حالة التضمين والإتاحة في الجزائر؛ يجب التحقق منها قبل اعتماد التشغيل.'
  },
  {
    id: 'insect-intelligence-bees-wasps',
    title: 'ذكاء الحشرات | مهارات النحل والدبابير الذهنية',
    originalTitle: 'ذكاء الحشرات | مهارات النحل والدبابير الذهنية',
    section: 'documentary',
    kind: 'فيلم وثائقي',
    language: 'العربية أو حسب النسخة',
    sourceId: 'dw-doc-ar',
    officialUrl: 'https://www.youtube.com/watch?v=46mIoIdGCDw',
    videoId: '46mIoIdGCDw',
    thumbnailUrl: 'https://i.ytimg.com/vi/46mIoIdGCDw/hqdefault.jpg',
    description: 'وثائقي أرسل المستخدم رابطه المباشر. لم تُثبت بعد مدة الفيديو أو حالة التضمين والإتاحة في الجزائر؛ يجب التحقق منها قبل اعتماد التشغيل.'
  },
  {
    id: 'asharq-khaddam-hariri-memoirs',
    title: 'مذكرات عبد الحليم خدام: أسرار اغتيال رفيق الحريري وكواليس «سأكسر عظمك»',
    originalTitle: 'مذكرات عبد الحليم خدام: أسرار اغتيال رفيق الحريري وكواليس «سأكسر عظمك»',
    section: 'documentary',
    
    kind: 'فيلم وثائقي',
    language: 'العربية',
    sourceId: 'asharq-documentary',
    videoId: 'Iakolpptiek',
    
    officialUrl: 'https://www.youtube.com/watch?v=Iakolpptiek',
    thumbnailUrl: 'https://i.ytimg.com/vi/Iakolpptiek/hqdefault.jpg',
    duration: '47:01',
    publishedAt: '2026-09-10',
    description: 'الحلقة الأولى من سلسلة ذاكرة النظام، وتتناول علاقة عبد الحليم خدام برفيق الحريري وكواليس الملف اللبناني في عهد حافظ الأسد وبشار الأسد.'
  },
  {
    id: 'asharq-khaddam-baath-power',
    title: 'مذكرات عبد الحليم خدام: كيف انفرد حزب البعث بحكم سوريا؟',
    originalTitle: 'مذكرات عبد الحليم خدام: كيف انفرد حزب البعث بحكم سوريا؟',
    section: 'documentary',
    
    kind: 'فيلم وثائقي',
    language: 'العربية',
    sourceId: 'asharq-documentary',
    videoId: 'lgfO_9NDif4',
    
    officialUrl: 'https://www.youtube.com/watch?v=lgfO_9NDif4',
    thumbnailUrl: 'https://i.ytimg.com/vi/lgfO_9NDif4/hqdefault.jpg',
    duration: '47:01',
    publishedAt: '2026-10-01',
    description: 'حلقة من سلسلة ذاكرة النظام تشرح تحوّل حزب البعث إلى أداة لحكم الفرد الواحد من منظور عبد الحليم خدام وشهادته من داخل قيادة الحزب.'
  },
  {
    id: 'asharq-khaddam-72-hours-succession',
    title: 'مذكرات عبد الحليم خدام: 72 ساعة صنعت التوريث',
    originalTitle: 'مذكرات عبد الحليم خدام: 72 ساعة صنعت التوريث',
    section: 'documentary',
    
    kind: 'فيلم وثائقي',
    language: 'العربية',
    sourceId: 'asharq-documentary',
    videoId: 'jSs9kCSIbwc',
    
    officialUrl: 'https://www.youtube.com/watch?v=jSs9kCSIbwc',
    thumbnailUrl: 'https://i.ytimg.com/vi/jSs9kCSIbwc/hqdefault.jpg',
    duration: '33:47',
    publishedAt: '2026-09-24',
    description: 'حلقة من مذكرات عبد الحليم خدام توثق الساعات التي سبقت انتقال الرئاسة في سوريا إلى بشار الأسد، وما رافقها من تحركات سياسية ودستورية.'
  },
  {
    id: 'natgeo-dhafra-turtles-full-episode',
    title: 'سلاحف الظفرة | الحلقة الكاملة',
    originalTitle: 'سلاحف الظفرة | الحلقة الكاملة',
    section: 'documentary',
    
    kind: 'فيلم وثائقي',
    language: 'العربية',
    sourceId: 'natgeo-abu-dhabi',
    videoId: 'PsdPpQptNCM',
    
    officialUrl: 'https://www.youtube.com/watch?v=PsdPpQptNCM',
    thumbnailUrl: 'https://i.ytimg.com/vi/PsdPpQptNCM/hqdefault.jpg',
    duration: '41:23',
    publishedAt: '2026-11-29',
    description: 'حلقة كاملة من ناشونال جيوغرافيك أبوظبي عن سلاحف الظفرة وبيئتها الطبيعية.'
  },
  {
    id: 'asharq-khaddam-family-rule-syria',
    title: 'مذكرات عبد الحليم خدام: كيف تحوّلت سوريا إلى دولة تحكمها عائلة واحدة؟',
    originalTitle: 'مذكرات عبد الحليم خدام: كيف تحوّلت سوريا إلى دولة تحكمها عائلة واحدة؟',
    section: 'documentary',
    
    kind: 'فيلم وثائقي',
    language: 'العربية',
    sourceId: 'asharq-documentary',
    videoId: 'G1cK63SOKgY',
    
    officialUrl: 'https://www.youtube.com/watch?v=G1cK63SOKgY',
    thumbnailUrl: 'https://i.ytimg.com/vi/G1cK63SOKgY/hqdefault.jpg',
    duration: '44:45',
    publishedAt: '2026-10-08',
    description: 'وثائقي من مذكرات عبد الحليم خدام يتتبع انتقال السلطة في سوريا وتحوّل الحكم إلى نظام عائلي.'
  },
  {
    id: 'daheeh-boredom-science',
    title: 'الدحيح | الملل',
    originalTitle: 'الدحيح | الملل',
    section: 'documentary',
    
    kind: 'فيلم وثائقي',
    language: 'العربية',
    sourceId: 'daheeh-new-media-academy',
    videoId: 'tLUqvthSY6s',
    
    officialUrl: 'https://www.youtube.com/watch?v=tLUqvthSY6s',
    thumbnailUrl: 'https://i.ytimg.com/vi/tLUqvthSY6s/hqdefault.jpg',
    duration: '15:05',
    publishedAt: '2021-06-12',
    description: 'حلقة علمية مبسطة من الدحيح تشرح ظاهرة الملل وأسبابها من منظور علم النفس والعلوم السلوكية.'
  },
  {
    id: 'asharq-daxing-airport-engineering',
    title: 'مطار داشينغ الصيني.. عبقرية الهندسة والتكنولوجيا',
    originalTitle: 'مطار داشينغ الصيني.. عبقرية الهندسة والتكنولوجيا',
    section: 'documentary',
    
    kind: 'فيلم وثائقي',
    language: 'العربية',
    sourceId: 'asharq-documentary',
    videoId: 'ZqaxBQ_SPkw',
    
    officialUrl: 'https://www.youtube.com/watch?v=ZqaxBQ_SPkw',
    thumbnailUrl: 'https://i.ytimg.com/vi/ZqaxBQ_SPkw/hqdefault.jpg',
    duration: '51:39',
    publishedAt: '2024-10-15',
    description: 'فيلم من الشرق الوثائقية عن مطار بكين داشينغ وتصميمه الهندسي الضخم وتقنيات بنائه وقدرته الاستيعابية.'
  },
  {
    id: 'daheeh-history-of-astronomy',
    title: 'الدحيح | تاريخ الفلك',
    originalTitle: 'الدحيح | تاريخ الفلك',
    section: 'documentary',
    
    kind: 'فيلم وثائقي',
    language: 'العربية',
    sourceId: 'daheeh-new-media-academy',
    videoId: 'ul2BmQM1XA4',
    
    officialUrl: 'https://www.youtube.com/watch?v=ul2BmQM1XA4',
    thumbnailUrl: 'https://i.ytimg.com/vi/ul2BmQM1XA4/hqdefault.jpg',
    duration: '23:39',
    publishedAt: '2021-11-16',
    description: 'حلقة علمية من الدحيح تتتبع تاريخ علم الفلك وتطور الرصد والنظريات الفلكية عبر الحضارات.'
  },
  {
    id: 'daheeh-quantum-computer',
    title: 'الدحيح | الكوانتم كمبيوتر',
    originalTitle: 'الدحيح | الكوانتم كمبيوتر',
    section: 'documentary',
    
    kind: 'فيلم وثائقي',
    language: 'العربية',
    sourceId: 'daheeh-new-media-academy',
    videoId: 'XMrTrxP6ZnQ',
    
    officialUrl: 'https://www.youtube.com/watch?v=XMrTrxP6ZnQ',
    thumbnailUrl: 'https://i.ytimg.com/vi/XMrTrxP6ZnQ/hqdefault.jpg',
    duration: '26:39',
    publishedAt: '2021-10-30',
    description: 'حلقة من الدحيح تشرح فكرة الحوسبة الكمومية ورحلة تطور الحواسيب الكمومية ومبادئ عملها.'
  },
  {
    id: 'daheeh-end-of-cold-war',
    title: 'الدحيح | نهاية الحرب الباردة',
    originalTitle: 'الدحيح | نهاية الحرب الباردة',
    section: 'documentary',
    
    kind: 'فيلم وثائقي',
    language: 'العربية',
    sourceId: 'daheeh-new-media-academy',
    videoId: 'YrDrtS4bnhI',
    
    officialUrl: 'https://www.youtube.com/watch?v=YrDrtS4bnhI',
    thumbnailUrl: 'https://i.ytimg.com/vi/YrDrtS4bnhI/hqdefault.jpg',
    duration: '18:12',
    publishedAt: '2021-11-09',
    description: 'حلقة تاريخية من الدحيح عن المرحلة الأخيرة من الحرب الباردة والتحولات التي سبقت نهايتها.'
  },
  {
    id: 'daheeh-aids',
    title: 'الدحيح | الإيدز',
    originalTitle: 'الدحيح | الإيدز',
    section: 'documentary',
    
    kind: 'فيلم وثائقي',
    language: 'العربية',
    sourceId: 'daheeh-new-media-academy',
    videoId: 'uuy4Qs873mE',
    
    officialUrl: 'https://www.youtube.com/watch?v=uuy4Qs873mE',
    thumbnailUrl: 'https://i.ytimg.com/vi/uuy4Qs873mE/hqdefault.jpg',
    duration: '24:20',
    publishedAt: '2021-12-04',
    description: 'حلقة معرفية تستعرض تاريخ وباء الإيدز واكتشافه وتطور فهمه الطبي والاجتماعي.'
  },
  {
    id: 'daheeh-we-love-to-fight',
    title: 'الدحيح | بنحب نحارب',
    originalTitle: 'الدحيح | بنحب نحارب',
    section: 'documentary',
    
    kind: 'فيلم وثائقي',
    language: 'العربية',
    sourceId: 'daheeh-new-media-academy',
    videoId: 'o0D338ZgGzA',
    
    officialUrl: 'https://www.youtube.com/watch?v=o0D338ZgGzA',
    thumbnailUrl: 'https://i.ytimg.com/vi/o0D338ZgGzA/hqdefault.jpg',
    duration: '16:51',
    publishedAt: '2021-11-30',
    description: 'حلقة عن تحولات الحروب الحديثة والصراعات الرقمية والتقنيات التي غيّرت أساليب المواجهة.'
  },
  {
    id: 'daheeh-human-beats-cheetah',
    title: 'الدحيح | الإنسان يمكنه الفوز على الفهد',
    originalTitle: 'الدحيح | الإنسان يمكنه الفوز على الفهد',
    section: 'documentary',
    
    kind: 'فيلم وثائقي',
    language: 'العربية',
    sourceId: 'daheeh-new-media-academy',
    videoId: 'B6JdDNN0soU',
    
    officialUrl: 'https://www.youtube.com/watch?v=B6JdDNN0soU',
    thumbnailUrl: 'https://i.ytimg.com/vi/B6JdDNN0soU/hqdefault.jpg',
    duration: '20:46',
    publishedAt: '2021-11-27',
    description: 'حلقة علمية عن قدرة الإنسان على التحمل مقارنة بسرعة الفهد، وتأثير مفهوم الوقت والإنتاجية.'
  },
  {
    id: 'daheeh-viruses',
    title: 'الدحيح | الفيروسات',
    originalTitle: 'الدحيح | الفيروسات',
    section: 'documentary',
    
    kind: 'فيلم وثائقي',
    language: 'العربية',
    sourceId: 'daheeh-new-media-academy',
    videoId: 'dbPotaUWC08',
    
    officialUrl: 'https://www.youtube.com/watch?v=dbPotaUWC08',
    thumbnailUrl: 'https://i.ytimg.com/vi/dbPotaUWC08/hqdefault.jpg',
    duration: '23:04',
    publishedAt: '2021-11-23',
    description: 'حلقة علمية تتناول طبيعة الفيروسات وتاريخ اكتشافها وطرق مكافحتها والتطعيمات.'
  },
  {
    id: 'daheeh-womens-pain',
    title: 'الدحيح | وجع البنات',
    originalTitle: 'الدحيح | وجع البنات',
    section: 'documentary',
    
    kind: 'فيلم وثائقي',
    language: 'العربية',
    sourceId: 'daheeh-new-media-academy',
    videoId: 'V_SwWCz5-8E',
    
    officialUrl: 'https://www.youtube.com/watch?v=V_SwWCz5-8E',
    thumbnailUrl: 'https://i.ytimg.com/vi/V_SwWCz5-8E/hqdefault.jpg',
    duration: '14:56',
    publishedAt: '2021-11-20',
    description: 'حلقة معرفية من الدحيح تتناول موضوعات صحية واجتماعية مرتبطة بالنساء.'
  },
  {
    id: 'daheeh-focus-on-the-game',
    title: 'الدحيح | ركز في اللعب',
    originalTitle: 'الدحيح | ركز في اللعب',
    section: 'documentary',
    
    kind: 'فيلم وثائقي',
    language: 'العربية',
    sourceId: 'daheeh-new-media-academy',
    videoId: 'R6Z1a8tkX-U',
    
    officialUrl: 'https://www.youtube.com/watch?v=R6Z1a8tkX-U',
    thumbnailUrl: 'https://i.ytimg.com/vi/R6Z1a8tkX-U/hqdefault.jpg',
    duration: '18:52',
    publishedAt: '2021-11-13',
    description: 'حلقة عن التركيز والألعاب وكيف تؤثر آليات اللعب والانتباه في سلوك الإنسان.'
  },
  {
    id: 'daheeh-cold-war',
    title: 'الدحيح | الحرب الباردة',
    originalTitle: 'الدحيح | الحرب الباردة',
    section: 'documentary',
    
    kind: 'فيلم وثائقي',
    language: 'العربية',
    sourceId: 'daheeh-new-media-academy',
    videoId: 'xXvU3Dr554Y',
    
    officialUrl: 'https://www.youtube.com/watch?v=xXvU3Dr554Y',
    thumbnailUrl: 'https://i.ytimg.com/vi/xXvU3Dr554Y/hqdefault.jpg',
    duration: '27:24',
    publishedAt: '2021-11-06',
    description: 'حلقة تاريخية تستعرض الصراع بين القوتين العظميين ومراحله وأثره في العالم.'
  },
  {
    id: 'daheeh-pride-of-arabs',
    title: 'الدحيح | فخر العرب',
    originalTitle: 'الدحيح | فخر العرب',
    section: 'documentary',
    
    kind: 'فيلم وثائقي',
    language: 'العربية',
    sourceId: 'daheeh-new-media-academy',
    videoId: '0gxgHRda7Do',
    
    officialUrl: 'https://www.youtube.com/watch?v=0gxgHRda7Do',
    thumbnailUrl: 'https://i.ytimg.com/vi/0gxgHRda7Do/hqdefault.jpg',
    duration: '21:36',
    publishedAt: '2021-11-02',
    description: 'حلقة معرفية من الدحيح حول شخصية عربية ومسارها التاريخي.'
  },
  {
    id: 'daheeh-greatest-physics-experiment',
    title: 'الدحيح | أعظم تجربة في الفيزياء',
    originalTitle: 'الدحيح | أعظم تجربة في الفيزياء',
    section: 'documentary',
    
    kind: 'فيلم وثائقي',
    language: 'العربية',
    sourceId: 'daheeh-new-media-academy',
    videoId: 'gPJhjnnBNAs',
    
    officialUrl: 'https://www.youtube.com/watch?v=gPJhjnnBNAs',
    thumbnailUrl: 'https://i.ytimg.com/vi/gPJhjnnBNAs/hqdefault.jpg',
    duration: '23:36',
    publishedAt: '2021-10-09',
    description: 'حلقة علمية عن تطور فهم طبيعة الضوء والتجارب التي قادت إلى مفاهيم فيزياء الكم.'
  },
  {
    id: 'daheeh-upper-egypt-serial-killer',
    title: 'الدحيح | سفاح الصعيد',
    originalTitle: 'الدحيح | سفاح الصعيد',
    section: 'documentary',
    
    kind: 'فيلم وثائقي',
    language: 'العربية',
    sourceId: 'daheeh-new-media-academy',
    videoId: 'bVnoFtZH5iI',
    
    officialUrl: 'https://www.youtube.com/watch?v=bVnoFtZH5iI',
    thumbnailUrl: 'https://i.ytimg.com/vi/bVnoFtZH5iI/hqdefault.jpg',
    duration: '19:41',
    publishedAt: '2021-09-28',
    description: 'حلقة تاريخية تستعيد قصة خط الصعيد وسياقها الاجتماعي والتاريخي في مصر.'
  },
  {
    id: 'daheeh-charlie-chaplin',
    title: 'الدحيح | تشارلي شابلن',
    originalTitle: 'الدحيح | تشارلي شابلن',
    section: 'documentary',
    
    kind: 'فيلم وثائقي',
    language: 'العربية',
    sourceId: 'daheeh-new-media-academy',
    videoId: '2GWf-doE-Gg',
    
    officialUrl: 'https://www.youtube.com/watch?v=2GWf-doE-Gg',
    thumbnailUrl: 'https://i.ytimg.com/vi/2GWf-doE-Gg/hqdefault.jpg',
    duration: '28:36',
    publishedAt: '2021-12-07',
    description: 'حلقة عن تشارلي شابلن وتحولاته الفنية وتأثيره في تاريخ الكوميديا والسينما.'
  },
  {
    id: 'daheeh-drug-state',
    title: 'الدحيح | دولة المخدرات',
    originalTitle: 'الدحيح | دولة المخدرات',
    section: 'documentary',
    
    kind: 'فيلم وثائقي',
    language: 'العربية',
    sourceId: 'daheeh-new-media-academy',
    videoId: 'gJJDkVFQf8s',
    
    officialUrl: 'https://www.youtube.com/watch?v=gJJDkVFQf8s',
    thumbnailUrl: 'https://i.ytimg.com/vi/gJJDkVFQf8s/hqdefault.jpg',
    duration: '23:59',
    publishedAt: '2021-10-26',
    description: 'حلقة تاريخية عن تجارة الأفيون والتحولات السياسية والاجتماعية المرتبطة بالمخدرات عبر التاريخ.'
  },
  {
    id: 'daheeh-mcdonalds',
    title: 'الدحيح | ماكدونالدز',
    originalTitle: 'الدحيح | ماكدونالدز',
    section: 'documentary',
    
    kind: 'فيلم وثائقي',
    language: 'العربية',
    sourceId: 'daheeh-new-media-academy',
    videoId: 'ch7nwiRd7UA',
    
    officialUrl: 'https://www.youtube.com/watch?v=ch7nwiRd7UA',
    thumbnailUrl: 'https://i.ytimg.com/vi/ch7nwiRd7UA/hqdefault.jpg',
    duration: '27:33',
    publishedAt: '2021-10-23',
    description: 'قصة نشأة ماكدونالدز وتحول مطعم محلي إلى علامة عالمية، مع التركيز على الإدارة ونموذج العمل.'
  },
  {
    id: 'daheeh-car-engineering',
    title: 'الدحيح | هندسة السيارات',
    originalTitle: 'الدحيح | هندسة السيارات',
    section: 'documentary',
    
    kind: 'فيلم وثائقي',
    language: 'العربية',
    sourceId: 'daheeh-new-media-academy',
    videoId: 'Za9EEd2bWlY',
    
    officialUrl: 'https://www.youtube.com/watch?v=Za9EEd2bWlY',
    thumbnailUrl: 'https://i.ytimg.com/vi/Za9EEd2bWlY/hqdefault.jpg',
    duration: '20:28',
    publishedAt: '2021-10-19',
    description: 'حلقة عن تطور هندسة السيارات والسباقات والديناميكا الهوائية والمواد وتقنيات الفرامل.'
  },
  {
    id: 'daheeh-marital-conflicts',
    title: 'الدحيح | خناقات المتجوزين',
    originalTitle: 'الدحيح | خناقات المتجوزين',
    section: 'documentary',
    
    kind: 'فيلم وثائقي',
    language: 'العربية',
    sourceId: 'daheeh-new-media-academy',
    videoId: 'lR8SHxBFmC0',
    
    officialUrl: 'https://www.youtube.com/watch?v=lR8SHxBFmC0',
    thumbnailUrl: 'https://i.ytimg.com/vi/lR8SHxBFmC0/hqdefault.jpg',
    duration: '22:36',
    publishedAt: '2021-10-16',
    description: 'حلقة معرفية عن تاريخ الزواج وتطور العلاقات والخلافات الزوجية عبر العصور.'
  },
  {
    id: 'daheeh-facebook-court',
    title: 'الدحيح | محكمة الفيسبوك',
    originalTitle: 'الدحيح | محكمة الفيسبوك',
    section: 'documentary',
    
    kind: 'فيلم وثائقي',
    language: 'العربية',
    sourceId: 'daheeh-new-media-academy',
    videoId: 'FXBdC9glLn8',
    
    officialUrl: 'https://www.youtube.com/watch?v=FXBdC9glLn8',
    thumbnailUrl: 'https://i.ytimg.com/vi/FXBdC9glLn8/hqdefault.jpg',
    duration: '20:32',
    publishedAt: '2021-10-12',
    description: 'حلقة عن تأثير منصات التواصل والمحاكمات الجماهيرية الرقمية على الأفراد والمجتمع.'
  },
  {
    id: 'daheeh-translation',
    title: 'الدحيح | الترجمة',
    originalTitle: 'الدحيح | الترجمة',
    section: 'documentary',
    
    kind: 'فيلم وثائقي',
    language: 'العربية',
    sourceId: 'daheeh-new-media-academy',
    videoId: 'MYANNltgLbk',
    
    officialUrl: 'https://www.youtube.com/watch?v=MYANNltgLbk',
    thumbnailUrl: 'https://i.ytimg.com/vi/MYANNltgLbk/hqdefault.jpg',
    duration: '21:53',
    publishedAt: '2021-10-05',
    description: 'حلقة تستعرض أثر الترجمة في انتقال المعارف بين الحضارات وتطور العلوم والثقافة.'
  },
  {
    id: 'daheeh-medical-architecture',
    title: 'الدحيح | هندسة العمارة الطبية',
    originalTitle: 'الدحيح | هندسة العمارة الطبية',
    section: 'documentary',
    
    kind: 'فيلم وثائقي',
    language: 'العربية',
    sourceId: 'daheeh-new-media-academy',
    videoId: 'Y27q4vAvfy4',
    
    officialUrl: 'https://www.youtube.com/watch?v=Y27q4vAvfy4',
    thumbnailUrl: 'https://i.ytimg.com/vi/Y27q4vAvfy4/hqdefault.jpg',
    duration: '16:12',
    publishedAt: '2021-10-02',
    description: 'حلقة عن العلاقة بين تصميم المباني وانتشار الأمراض، ودور التهوية والإضاءة في العمارة الصحية.'
  },
  {
    id: 'daheeh-socks',
    title: 'الدحيح | الشرابات',
    originalTitle: 'الدحيح | الشرابات',
    section: 'documentary',
    
    kind: 'فيلم وثائقي',
    language: 'العربية',
    sourceId: 'daheeh-new-media-academy',
    videoId: 'QhmzdMoi96A',
    
    officialUrl: 'https://www.youtube.com/watch?v=QhmzdMoi96A',
    thumbnailUrl: 'https://i.ytimg.com/vi/QhmzdMoi96A/hqdefault.jpg',
    duration: '18:30',
    publishedAt: '2021-09-25',
    description: 'حلقة معرفية من الدحيح عن تاريخ الجوارب وتطورها ودلالاتها الاجتماعية.'
  },
  {
    id: 'daheeh-migraine',
    title: 'الدحيح | الصداع النصفي',
    originalTitle: 'الدحيح | الصداع النصفي',
    section: 'documentary',
    
    kind: 'فيلم وثائقي',
    language: 'العربية',
    sourceId: 'daheeh-new-media-academy',
    videoId: 'gAgan7hxEOA',
    
    officialUrl: 'https://www.youtube.com/watch?v=gAgan7hxEOA',
    thumbnailUrl: 'https://i.ytimg.com/vi/gAgan7hxEOA/hqdefault.jpg',
    duration: '18:43',
    publishedAt: '2021-09-21',
    description: 'حلقة علمية مبسطة عن الصداع النصفي وأسبابه وتأثيره في حياة المصابين.'
  },
  {
    id: 'daheeh-war-therapy',
    title: 'الدحيح | العلاج بالحرب',
    originalTitle: 'الدحيح | العلاج بالحرب',
    section: 'documentary',
    
    kind: 'فيلم وثائقي',
    language: 'العربية',
    sourceId: 'daheeh-new-media-academy',
    videoId: 'kKWy6cO-Je0',
    
    officialUrl: 'https://www.youtube.com/watch?v=kKWy6cO-Je0',
    thumbnailUrl: 'https://i.ytimg.com/vi/kKWy6cO-Je0/hqdefault.jpg',
    duration: '14:48',
    publishedAt: '2021-09-18',
    description: 'حلقة تتناول العلاقة التاريخية بين الحروب وتطور بعض الممارسات والعلاجات الطبية.'
  },
  {id: 'playlist-cities-in-the-sky',
    title: 'مدن من السماء',
    originalTitle: 'مدن من السماء',
    section: 'documentary',
    
    kind: 'وثائقيات — قائمة تشغيل',
    language: 'العربية — قائمة تحتاج مراجعة المحتوى',
    sourceId: 'aljazeera-doc',
    
    playlistId: 'PLSJvCXHN5RFQ',
    officialUrl: 'https://www.youtube.com/playlist?list=PLSJvCXHN5RFQ',
    thumbnailUrl: 'https://unavatar.io/youtube/@aljazeeradocumentary',
    
    
    description: 'قائمة تشغيل YouTube أرسلها المستخدم. فهرس اكتشاف للمحتوى؛ لم تُراجع جميع عناصرها بعد، ولا يعني إدراجها تأكيد ملكية الحقوق أو اكتمال الحلقات أو إتاحة التضمين.'
  
    posterUrl: 'https://unavatar.io/youtube/@aljazeeradocumentary',
  },
  {id: 'playlist-muslim-scholars',
    title: 'العلماء المسلمون',
    originalTitle: 'العلماء المسلمون',
    section: 'documentary',
    
    kind: 'وثائقيات — قائمة تشغيل',
    language: 'العربية — قائمة تحتاج مراجعة المحتوى',
    sourceId: 'aljazeera-doc',
    
    playlistId: 'PLmrET10kAE94VLoOE3p5g1qx3gLKIEhwU',
    officialUrl: 'https://www.youtube.com/playlist?list=PLmrET10kAE94VLoOE3p5g1qx3gLKIEhwU',
    thumbnailUrl: 'https://unavatar.io/youtube/@aljazeeradocumentary',
    
    
    description: 'قائمة تشغيل YouTube أرسلها المستخدم. فهرس اكتشاف للمحتوى؛ لم تُراجع جميع عناصرها بعد، ولا يعني إدراجها تأكيد ملكية الحقوق أو اكتمال الحلقات أو إتاحة التضمين.'
  
    posterUrl: 'https://unavatar.io/youtube/@aljazeeradocumentary',
  },
  {id: 'playlist-arab-cookbook-manuscripts',
    title: 'موائد الأجداد | أقدم مخطوطات الطبخ العربي',
    originalTitle: 'موائد الأجداد | أقدم مخطوطات الطبخ العربي',
    section: 'documentary',
    
    kind: 'وثائقيات — قائمة تشغيل',
    language: 'العربية — قائمة تحتاج مراجعة المحتوى',
    sourceId: 'aljazeera-doc',
    
    playlistId: 'PLmrET10kAE97pBBH01nk700RP9qGP-pck',
    officialUrl: 'https://www.youtube.com/playlist?list=PLmrET10kAE97pBBH01nk700RP9qGP-pck',
    thumbnailUrl: 'https://unavatar.io/youtube/@aljazeeradocumentary',
    
    
    description: 'قائمة تشغيل YouTube أرسلها المستخدم. فهرس اكتشاف للمحتوى؛ لم تُراجع جميع عناصرها بعد، ولا يعني إدراجها تأكيد ملكية الحقوق أو اكتمال الحلقات أو إتاحة التضمين.'
  
    posterUrl: 'https://unavatar.io/youtube/@aljazeeradocumentary',
  },
  {id: 'playlist-escape-natgeo-abu-dhabi',
    title: 'الهروب | ناشيونال جيوغرافيك أبوظبي',
    originalTitle: 'الهروب | ناشيونال جيوغرافيك أبوظبي',
    section: 'documentary',
    
    kind: 'وثائقيات — قائمة تشغيل',
    language: 'العربية — قائمة تحتاج مراجعة المحتوى',
    sourceId: 'natgeo-abu-dhabi',
    
    playlistId: 'PLaZg-cX28hcQwIDdBzB5KLozuuoiaJCyw',
    officialUrl: 'https://www.youtube.com/playlist?list=PLaZg-cX28hcQwIDdBzB5KLozuuoiaJCyw',
    thumbnailUrl: 'https://unavatar.io/youtube/@natgeoabudhabime',
    
    
    description: 'قائمة تشغيل YouTube أرسلها المستخدم. فهرس اكتشاف للمحتوى؛ لم تُراجع جميع عناصرها بعد، ولا يعني إدراجها تأكيد ملكية الحقوق أو اكتمال الحلقات أو إتاحة التضمين.'
  
    posterUrl: 'https://unavatar.io/youtube/@natgeoabudhabime',
  },
  {id: 'playlist-giant-factories-asharq',
    title: 'أسرار المصانع العملاقة',
    originalTitle: 'أسرار المصانع العملاقة',
    section: 'documentary',
    
    kind: 'وثائقيات — قائمة تشغيل',
    language: 'العربية — قائمة تحتاج مراجعة المحتوى',
    sourceId: 'asharq-documentary',
    
    playlistId: 'PLG1kVsrfeQCKsYTPFokEumU-uGtqOkbTx',
    officialUrl: 'https://www.youtube.com/playlist?list=PLG1kVsrfeQCKsYTPFokEumU-uGtqOkbTx',
    thumbnailUrl: 'https://unavatar.io/youtube/@AsharqDoc',
    
    
    description: 'قائمة تشغيل YouTube أرسلها المستخدم. فهرس اكتشاف للمحتوى؛ لم تُراجع جميع عناصرها بعد، ولا يعني إدراجها تأكيد ملكية الحقوق أو اكتمال الحلقات أو إتاحة التضمين.'
  
    posterUrl: 'https://unavatar.io/youtube/@AsharqDoc',
  },
  {id: 'playlist-volcanoes-and-humans',
    title: 'البراكين والبشر',
    originalTitle: 'البراكين والبشر',
    section: 'documentary',
    
    kind: 'وثائقيات — قائمة تشغيل',
    language: 'العربية — قائمة تحتاج مراجعة المحتوى',
    sourceId: 'asharq-documentary',
    
    playlistId: 'PLG1kVsrfeQCJzOx_Y24ljcrHDLQ3bchIG',
    officialUrl: 'https://www.youtube.com/playlist?list=PLG1kVsrfeQCJzOx_Y24ljcrHDLQ3bchIG',
    thumbnailUrl: 'https://unavatar.io/youtube/@AsharqDoc',
    
    
    description: 'قائمة تشغيل YouTube أرسلها المستخدم. فهرس اكتشاف للمحتوى؛ لم تُراجع جميع عناصرها بعد، ولا يعني إدراجها تأكيد ملكية الحقوق أو اكتمال الحلقات أو إتاحة التضمين.'
  
    posterUrl: 'https://unavatar.io/youtube/@AsharqDoc',
  },
  {id: 'playlist-exploring-universe-motion',
    title: 'استكشاف حركة الكون | Discovery الشرق',
    originalTitle: 'استكشاف حركة الكون | Discovery الشرق',
    section: 'documentary',
    
    kind: 'وثائقيات — قائمة تشغيل',
    language: 'العربية — قائمة تحتاج مراجعة المحتوى',
    sourceId: 'asharq-documentary',
    
    playlistId: 'PLRCSMymrD3-181qjxm429U6m2WfzMfB9G',
    officialUrl: 'https://www.youtube.com/playlist?list=PLRCSMymrD3-181qjxm429U6m2WfzMfB9G',
    thumbnailUrl: 'https://unavatar.io/youtube/@AsharqDoc',
    
    
    description: 'قائمة تشغيل YouTube أرسلها المستخدم. فهرس اكتشاف للمحتوى؛ لم تُراجع جميع عناصرها بعد، ولا يعني إدراجها تأكيد ملكية الحقوق أو اكتمال الحلقات أو إتاحة التضمين.'
  
    posterUrl: 'https://unavatar.io/youtube/@AsharqDoc',
  },
  {id: 'playlist-dw-wild-nature-events',
    title: 'اكتشف البرية | DW عربية',
    originalTitle: 'اكتشف البرية | DW عربية',
    section: 'documentary',
    
    kind: 'وثائقيات — قائمة تشغيل',
    language: 'العربية — قائمة تحتاج مراجعة المحتوى',
    sourceId: 'dw-doc-ar',
    
    playlistId: 'PLRIVJWpFRimk2gkJGcApVv-995jpFOher',
    officialUrl: 'https://www.youtube.com/playlist?list=PLRIVJWpFRimk2gkJGcApVv-995jpFOher',
    thumbnailUrl: 'https://unavatar.io/youtube/@dwdocarabia',
    
    
    description: 'قائمة تشغيل YouTube أرسلها المستخدم. فهرس اكتشاف للمحتوى؛ لم تُراجع جميع عناصرها بعد، ولا يعني إدراجها تأكيد ملكية الحقوق أو اكتمال الحلقات أو إتاحة التضمين.'
  
    posterUrl: 'https://unavatar.io/youtube/@dwdocarabia',
  },
  {id: 'playlist-our-planet-hd-arabic',
    title: 'كوكبنا | OUR PLANET HD بالعربية',
    originalTitle: 'كوكبنا | OUR PLANET HD بالعربية',
    section: 'documentary',
    
    kind: 'وثائقيات — قائمة تشغيل',
    language: 'العربية — قائمة تحتاج مراجعة المحتوى',
    sourceId: 'our-planet-hd-arabic-playlist',
    
    playlistId: 'PL-RGV0tjvaHuir3GYoRRISteypul4aKnN',
    officialUrl: 'https://www.youtube.com/playlist?list=PL-RGV0tjvaHuir3GYoRRISteypul4aKnN',
    thumbnailUrl: 'https://www.youtube.com/favicon.ico',
    
    
    description: 'قائمة تشغيل YouTube أرسلها المستخدم. فهرس اكتشاف للمحتوى؛ لم تُراجع جميع عناصرها بعد، ولا يعني إدراجها تأكيد ملكية الحقوق أو اكتمال الحلقات أو إتاحة التضمين.'
  
    posterUrl: 'https://www.youtube.com/favicon.ico',
  },
  {id: 'playlist-arabic-epic-heroes',
    title: 'أبطالنا | السير الشعبية العربية',
    originalTitle: 'أبطالنا | السير الشعبية العربية',
    section: 'documentary',
    
    kind: 'وثائقيات — قائمة تشغيل',
    language: 'العربية — قائمة تحتاج مراجعة المحتوى',
    sourceId: 'aljazeera-doc',
    
    playlistId: 'PLmrET10kAE969YJBUlKVReAuY3LkSlApf',
    officialUrl: 'https://www.youtube.com/playlist?list=PLmrET10kAE969YJBUlKVReAuY3LkSlApf',
    thumbnailUrl: 'https://unavatar.io/youtube/@aljazeeradocumentary',
    
    
    description: 'قائمة تشغيل YouTube أرسلها المستخدم. فهرس اكتشاف للمحتوى؛ لم تُراجع جميع عناصرها بعد، ولا يعني إدراجها تأكيد ملكية الحقوق أو اكتمال الحلقات أو إتاحة التضمين.'
  
    posterUrl: 'https://unavatar.io/youtube/@aljazeeradocumentary',
  },
  {id: 'playlist-asharq-documentary-general',
    title: 'الشرق الوثائقية | قوائم القناة',
    originalTitle: 'الشرق الوثائقية | قوائم القناة',
    section: 'documentary',
    
    kind: 'وثائقيات — قائمة تشغيل',
    language: 'العربية — قائمة تحتاج مراجعة المحتوى',
    sourceId: 'asharq-documentary',
    
    playlistId: 'PLPhpNoH5fAh_D-vh6yo6RNKlNHdbSshI6',
    officialUrl: 'https://www.youtube.com/playlist?list=PLPhpNoH5fAh_D-vh6yo6RNKlNHdbSshI6',
    thumbnailUrl: 'https://unavatar.io/youtube/@AsharqDoc',
    
    
    description: 'قائمة تشغيل YouTube أرسلها المستخدم. فهرس اكتشاف للمحتوى؛ لم تُراجع جميع عناصرها بعد، ولا يعني إدراجها تأكيد ملكية الحقوق أو اكتمال الحلقات أو إتاحة التضمين.'
  
    posterUrl: 'https://unavatar.io/youtube/@AsharqDoc',
  },
  {id: 'playlist-strange-history-discovery',
    title: 'غرائب تاريخية | Discovery الشرق',
    originalTitle: 'غرائب تاريخية | Discovery الشرق',
    section: 'documentary',
    
    kind: 'وثائقيات — قائمة تشغيل',
    language: 'العربية — قائمة تحتاج مراجعة المحتوى',
    sourceId: 'asharq-documentary',
    
    playlistId: 'PLRCSMymrD3-0HIi9h8mUtCK8uaQ-eyA3g',
    officialUrl: 'https://www.youtube.com/playlist?list=PLRCSMymrD3-0HIi9h8mUtCK8uaQ-eyA3g',
    thumbnailUrl: 'https://unavatar.io/youtube/@AsharqDoc',
    
    
    description: 'قائمة تشغيل YouTube أرسلها المستخدم. فهرس اكتشاف للمحتوى؛ لم تُراجع جميع عناصرها بعد، ولا يعني إدراجها تأكيد ملكية الحقوق أو اكتمال الحلقات أو إتاحة التضمين.'
  
    posterUrl: 'https://unavatar.io/youtube/@AsharqDoc',
  },
  {id: 'playlist-aliens-truth-fiction',
    title: 'الكائنات الفضائية بين الحقيقة والخيال',
    originalTitle: 'الكائنات الفضائية بين الحقيقة والخيال',
    section: 'documentary',
    
    kind: 'وثائقيات — قائمة تشغيل',
    language: 'العربية — قائمة تحتاج مراجعة المحتوى',
    sourceId: 'asharq-documentary',
    
    playlistId: 'PLRCSMymrD3-0RQnxIP2gUt7UAwNZzpS0K',
    officialUrl: 'https://www.youtube.com/playlist?list=PLRCSMymrD3-0RQnxIP2gUt7UAwNZzpS0K',
    thumbnailUrl: 'https://unavatar.io/youtube/@AsharqDoc',
    
    
    description: 'قائمة تشغيل YouTube أرسلها المستخدم. فهرس اكتشاف للمحتوى؛ لم تُراجع جميع عناصرها بعد، ولا يعني إدراجها تأكيد ملكية الحقوق أو اكتمال الحلقات أو إتاحة التضمين.'
  
    posterUrl: 'https://unavatar.io/youtube/@AsharqDoc',
  },
  {id: 'playlist-gold-rush-mine-rescue',
    title: 'حمى الذهب | إنقاذ أصحاب المناجم',
    originalTitle: 'حمى الذهب | إنقاذ أصحاب المناجم',
    section: 'documentary',
    
    kind: 'وثائقيات — قائمة تشغيل',
    language: 'العربية — قائمة تحتاج مراجعة المحتوى',
    sourceId: 'asharq-documentary',
    
    playlistId: 'PLUU7YHbCebD55qdHzZmz42m7-S2U30LgB',
    officialUrl: 'https://www.youtube.com/playlist?list=PLUU7YHbCebD55qdHzZmz42m7-S2U30LgB',
    thumbnailUrl: 'https://unavatar.io/youtube/@AsharqDoc',
    
    
    description: 'قائمة تشغيل YouTube أرسلها المستخدم. فهرس اكتشاف للمحتوى؛ لم تُراجع جميع عناصرها بعد، ولا يعني إدراجها تأكيد ملكية الحقوق أو اكتمال الحلقات أو إتاحة التضمين.'
  
    posterUrl: 'https://unavatar.io/youtube/@AsharqDoc',
  },
  {id: 'playlist-bigfoot-myth-truth',
    title: 'بيغ فوت | بين الأسطورة والحقيقة',
    originalTitle: 'بيغ فوت | بين الأسطورة والحقيقة',
    section: 'documentary',
    
    kind: 'وثائقيات — قائمة تشغيل',
    language: 'العربية — قائمة تحتاج مراجعة المحتوى',
    sourceId: 'asharq-documentary',
    
    playlistId: 'PLzvo82A6fuxrphNgTd9oW2oSYjO_pbAtI',
    officialUrl: 'https://www.youtube.com/playlist?list=PLzvo82A6fuxrphNgTd9oW2oSYjO_pbAtI',
    thumbnailUrl: 'https://unavatar.io/youtube/@AsharqDoc',
    
    
    description: 'قائمة تشغيل YouTube أرسلها المستخدم. فهرس اكتشاف للمحتوى؛ لم تُراجع جميع عناصرها بعد، ولا يعني إدراجها تأكيد ملكية الحقوق أو اكتمال الحلقات أو إتاحة التضمين.'
  
    posterUrl: 'https://unavatar.io/youtube/@AsharqDoc',
  },
  {id: 'playlist-kamal-khiat-documentaries',
    title: 'أفلام وثائقية | كمال خياط',
    originalTitle: 'أفلام وثائقية | كمال خياط',
    section: 'documentary',
    
    kind: 'وثائقيات — قائمة تشغيل',
    language: 'العربية — قائمة تحتاج مراجعة المحتوى',
    sourceId: 'youtube-community-playlists',
    
    playlistId: 'PLmU_QJzX_ybrEa9gUNJ-t49Kw-NfLQcdO',
    officialUrl: 'https://www.youtube.com/playlist?list=PLmU_QJzX_ybrEa9gUNJ-t49Kw-NfLQcdO',
    thumbnailUrl: 'https://www.youtube.com/favicon.ico',
    
    
    description: 'قائمة تشغيل YouTube أرسلها المستخدم. فهرس اكتشاف للمحتوى؛ لم تُراجع جميع عناصرها بعد، ولا يعني إدراجها تأكيد ملكية الحقوق أو اكتمال الحلقات أو إتاحة التضمين.'
  
    posterUrl: 'https://www.youtube.com/favicon.ico',
  },
  {id: 'playlist-mohamed-jaafari-documentaries',
    title: 'أفلام وثائقية | محمد الجعفري',
    originalTitle: 'أفلام وثائقية | محمد الجعفري',
    section: 'documentary',
    
    kind: 'وثائقيات — قائمة تشغيل',
    language: 'العربية — قائمة تحتاج مراجعة المحتوى',
    sourceId: 'youtube-community-playlists',
    
    playlistId: 'PLTwbNMlULeTBxolq5Rdff1EGgBaVofA8d',
    officialUrl: 'https://www.youtube.com/playlist?list=PLTwbNMlULeTBxolq5Rdff1EGgBaVofA8d',
    thumbnailUrl: 'https://www.youtube.com/favicon.ico',
    
    
    description: 'قائمة تشغيل YouTube أرسلها المستخدم. فهرس اكتشاف للمحتوى؛ لم تُراجع جميع عناصرها بعد، ولا يعني إدراجها تأكيد ملكية الحقوق أو اكتمال الحلقات أو إتاحة التضمين.'
  
    posterUrl: 'https://www.youtube.com/favicon.ico',
  },
  {id: 'playlist-sleep-history-documentaries',
    title: 'وثائقيات للنوم | راوي التاريخ',
    originalTitle: 'وثائقيات للنوم | راوي التاريخ',
    section: 'documentary',
    
    kind: 'وثائقيات — قائمة تشغيل',
    language: 'العربية — قائمة تحتاج مراجعة المحتوى',
    sourceId: 'youtube-community-playlists',
    
    playlistId: 'PL2EOvLP_mQ4ptK_0NpdiiGMO5PnN6KLvi',
    officialUrl: 'https://www.youtube.com/playlist?list=PL2EOvLP_mQ4ptK_0NpdiiGMO5PnN6KLvi',
    thumbnailUrl: 'https://www.youtube.com/favicon.ico',
    
    
    description: 'قائمة تشغيل YouTube أرسلها المستخدم. فهرس اكتشاف للمحتوى؛ لم تُراجع جميع عناصرها بعد، ولا يعني إدراجها تأكيد ملكية الحقوق أو اكتمال الحلقات أو إتاحة التضمين.'
  
    posterUrl: 'https://www.youtube.com/favicon.ico',
  },
  {id: 'playlist-political-assassinations-cultural-angle',
    title: 'اغتيالات سياسية | الزاوية الثقافية',
    originalTitle: 'اغتيالات سياسية | الزاوية الثقافية',
    section: 'documentary',
    
    kind: 'وثائقيات — قائمة تشغيل',
    language: 'العربية — قائمة تحتاج مراجعة المحتوى',
    sourceId: 'youtube-community-playlists',
    
    playlistId: 'PLgl7kd2c9NkyVVeIIeH59aKATa973Y5qD',
    officialUrl: 'https://www.youtube.com/playlist?list=PLgl7kd2c9NkyVVeIIeH59aKATa973Y5qD',
    thumbnailUrl: 'https://www.youtube.com/favicon.ico',
    
    
    description: 'قائمة تشغيل YouTube أرسلها المستخدم. فهرس اكتشاف للمحتوى؛ لم تُراجع جميع عناصرها بعد، ولا يعني إدراجها تأكيد ملكية الحقوق أو اكتمال الحلقات أو إتاحة التضمين.'
  
    posterUrl: 'https://www.youtube.com/favicon.ico',
  },
  {id: 'playlist-mysterious-assassinations-whisper',
    title: 'اغتيالات غامضة | الوشوشة',
    originalTitle: 'اغتيالات غامضة | الوشوشة',
    section: 'documentary',
    
    kind: 'وثائقيات — قائمة تشغيل',
    language: 'العربية — قائمة تحتاج مراجعة المحتوى',
    sourceId: 'youtube-community-playlists',
    
    playlistId: 'PLC0JtR0t6Q8U',
    officialUrl: 'https://www.youtube.com/playlist?list=PLC0JtR0t6Q8U',
    thumbnailUrl: 'https://www.youtube.com/favicon.ico',
    
    
    description: 'قائمة تشغيل YouTube أرسلها المستخدم. فهرس اكتشاف للمحتوى؛ لم تُراجع جميع عناصرها بعد، ولا يعني إدراجها تأكيد ملكية الحقوق أو اكتمال الحلقات أو إتاحة التضمين.'
  
    posterUrl: 'https://www.youtube.com/favicon.ico',
  },
  {id: 'playlist-natural-disasters-our-world',
    title: 'الكوارث الطبيعية | عالمنا',
    originalTitle: 'الكوارث الطبيعية | عالمنا',
    section: 'documentary',
    
    kind: 'وثائقيات — قائمة تشغيل',
    language: 'العربية — قائمة تحتاج مراجعة المحتوى',
    sourceId: 'youtube-community-playlists',
    
    playlistId: 'PLvad0l8x4NMK5w_gRana-QO_PIzfpQl2I',
    officialUrl: 'https://www.youtube.com/playlist?list=PLvad0l8x4NMK5w_gRana-QO_PIzfpQl2I',
    thumbnailUrl: 'https://www.youtube.com/favicon.ico',
    
    
    description: 'قائمة تشغيل YouTube أرسلها المستخدم. فهرس اكتشاف للمحتوى؛ لم تُراجع جميع عناصرها بعد، ولا يعني إدراجها تأكيد ملكية الحقوق أو اكتمال الحلقات أو إتاحة التضمين.'
  
    posterUrl: 'https://www.youtube.com/favicon.ico',
  },
  {id: 'playlist-dangerous-disasters-mysteries',
    title: 'أخطر الكوارث الطبيعية والألغاز الغامضة',
    originalTitle: 'أخطر الكوارث الطبيعية والألغاز الغامضة',
    section: 'documentary',
    
    kind: 'وثائقيات — قائمة تشغيل',
    language: 'العربية — قائمة تحتاج مراجعة المحتوى',
    sourceId: 'youtube-community-playlists',
    
    playlistId: 'PLSro_gzmlcOU',
    officialUrl: 'https://www.youtube.com/playlist?list=PLSro_gzmlcOU',
    thumbnailUrl: 'https://www.youtube.com/favicon.ico',
    
    
    description: 'قائمة تشغيل YouTube أرسلها المستخدم. فهرس اكتشاف للمحتوى؛ لم تُراجع جميع عناصرها بعد، ولا يعني إدراجها تأكيد ملكية الحقوق أو اكتمال الحلقات أو إتاحة التضمين.'
  
    posterUrl: 'https://www.youtube.com/favicon.ico',
  },
  {id: 'playlist-crocodile-plover-china-zone',
    title: 'بنكمل بعض | التمساح وطائر الزقزاق',
    originalTitle: 'بنكمل بعض | التمساح وطائر الزقزاق',
    section: 'documentary',
    
    kind: 'وثائقيات — قائمة تشغيل',
    language: 'العربية — قائمة تحتاج مراجعة المحتوى',
    sourceId: 'youtube-community-playlists',
    
    playlistId: 'PLEK_cozhlpOuRkGGvOYaw9579UVUfEEu3',
    officialUrl: 'https://www.youtube.com/playlist?list=PLEK_cozhlpOuRkGGvOYaw9579UVUfEEu3',
    thumbnailUrl: 'https://www.youtube.com/favicon.ico',
    
    
    description: 'قائمة تشغيل YouTube أرسلها المستخدم. فهرس اكتشاف للمحتوى؛ لم تُراجع جميع عناصرها بعد، ولا يعني إدراجها تأكيد ملكية الحقوق أو اكتمال الحلقات أو إتاحة التضمين.'
  
    posterUrl: 'https://www.youtube.com/favicon.ico',
  },
  {id: 'playlist-amazon-forest-world',
    title: 'عالم غابات الأمازون',
    originalTitle: 'عالم غابات الأمازون',
    section: 'documentary',
    
    kind: 'وثائقيات — قائمة تشغيل',
    language: 'العربية — قائمة تحتاج مراجعة المحتوى',
    sourceId: 'youtube-community-playlists',
    
    playlistId: 'PLVDqsELt8Zr8',
    officialUrl: 'https://www.youtube.com/playlist?list=PLVDqsELt8Zr8',
    thumbnailUrl: 'https://www.youtube.com/favicon.ico',
    
    
    description: 'قائمة تشغيل YouTube أرسلها المستخدم. فهرس اكتشاف للمحتوى؛ لم تُراجع جميع عناصرها بعد، ولا يعني إدراجها تأكيد ملكية الحقوق أو اكتمال الحلقات أو إتاحة التضمين.'
  
    posterUrl: 'https://www.youtube.com/favicon.ico',
  },
  {id: 'playlist-documentary-nature-civilization',
    title: 'وثائقي طبيعة وحضارة',
    originalTitle: 'وثائقي طبيعة وحضارة',
    section: 'documentary',
    
    kind: 'وثائقيات — قائمة تشغيل',
    language: 'العربية — قائمة تحتاج مراجعة المحتوى',
    sourceId: 'youtube-community-playlists',
    
    playlistId: 'PLWbH0axPcigsnhrh1RyJje-C2miRUPTH_',
    officialUrl: 'https://www.youtube.com/playlist?list=PLWbH0axPcigsnhrh1RyJje-C2miRUPTH_',
    thumbnailUrl: 'https://www.youtube.com/favicon.ico',
    
    
    description: 'قائمة تشغيل YouTube أرسلها المستخدم. فهرس اكتشاف للمحتوى؛ لم تُراجع جميع عناصرها بعد، ولا يعني إدراجها تأكيد ملكية الحقوق أو اكتمال الحلقات أو إتاحة التضمين.'
  
    posterUrl: 'https://www.youtube.com/favicon.ico',
  },
  {
    id: 'september-last-survivors',
    title: 'أحداث سبتمبر | آخر الناجين',
    originalTitle: 'أحداث سبتمبر | آخر الناجين',
    section: 'documentary',
    
    kind: 'فيلم وثائقي',
    language: 'العربية أو حسب النسخة',
    sourceId: 'aljazeera-doc',
    videoId: 'l_etzarpS_8',
    
    officialUrl: 'https://www.youtube.com/watch?v=l_etzarpS_8',
    thumbnailUrl: 'https://i.ytimg.com/vi/l_etzarpS_8/hqdefault.jpg',
    
    
    description: 'وثائقي أرسل المستخدم رابطه المباشر. لم تُثبت بعد مدة الفيديو أو حالة التضمين والإتاحة في الجزائر؛ يجب التحقق منها قبل اعتماد التشغيل.'
  },
  {
    id: '911-one-day-south-tower',
    title: '9/11: One Day in America — The South Tower',
    originalTitle: '9/11: One Day in America — The South Tower',
    section: 'documentary',
    
    kind: 'فيلم وثائقي',
    language: 'العربية أو حسب النسخة',
    sourceId: 'youtube-community-playlists',
    videoId: 'wmweNhFtHQY',
    
    officialUrl: 'https://www.youtube.com/watch?v=wmweNhFtHQY',
    thumbnailUrl: 'https://i.ytimg.com/vi/wmweNhFtHQY/hqdefault.jpg',
    
    
    description: 'وثائقي أرسل المستخدم رابطه المباشر. لم تُثبت بعد مدة الفيديو أو حالة التضمين والإتاحة في الجزائر؛ يجب التحقق منها قبل اعتماد التشغيل.'
  },
  {
    id: 'last-moments-four-flights',
    title: 'اللحظات الأخيرة للرحلات الأربع | تحقيقات الكوارث الجوية',
    originalTitle: 'اللحظات الأخيرة للرحلات الأربع | تحقيقات الكوارث الجوية',
    section: 'documentary',
    
    kind: 'فيلم وثائقي',
    language: 'العربية أو حسب النسخة',
    sourceId: 'natgeo-abu-dhabi',
    videoId: 'aZf258DenWY',
    
    officialUrl: 'https://www.youtube.com/watch?v=aZf258DenWY',
    thumbnailUrl: 'https://i.ytimg.com/vi/aZf258DenWY/hqdefault.jpg',
    
    
    description: 'وثائقي أرسل المستخدم رابطه المباشر. لم تُثبت بعد مدة الفيديو أو حالة التضمين والإتاحة في الجزائر؛ يجب التحقق منها قبل اعتماد التشغيل.'
  },
  {
    id: 'angry-earth-tsunami-2004-2011',
    title: 'أرضنا الغاضبة | تسونامي 2004 و2011',
    originalTitle: 'أرضنا الغاضبة | تسونامي 2004 و2011',
    section: 'documentary',
    
    kind: 'فيلم وثائقي',
    language: 'العربية أو حسب النسخة',
    sourceId: 'aljazeera-doc',
    videoId: 'Is1fev3v2ME',
    
    officialUrl: 'https://www.youtube.com/watch?v=Is1fev3v2ME',
    thumbnailUrl: 'https://i.ytimg.com/vi/Is1fev3v2ME/hqdefault.jpg',
    
    
    description: 'وثائقي أرسل المستخدم رابطه المباشر. لم تُثبت بعد مدة الفيديو أو حالة التضمين والإتاحة في الجزائر؛ يجب التحقق منها قبل اعتماد التشغيل.'
  },
  {
    id: 'tsunami-2004-minute-by-minute',
    title: 'الموجة التي قتلت 227 ألف إنسان | تسونامي 2004 دقيقة بدقيقة',
    originalTitle: 'الموجة التي قتلت 227 ألف إنسان | تسونامي 2004 دقيقة بدقيقة',
    section: 'documentary',
    
    kind: 'فيلم وثائقي',
    language: 'العربية أو حسب النسخة',
    sourceId: 'youtube-community-playlists',
    videoId: 'MRPY9-a2DTc',
    
    officialUrl: 'https://www.youtube.com/watch?v=MRPY9-a2DTc',
    thumbnailUrl: 'https://i.ytimg.com/vi/MRPY9-a2DTc/hqdefault.jpg',
    
    
    description: 'وثائقي أرسل المستخدم رابطه المباشر. لم تُثبت بعد مدة الفيديو أو حالة التضمين والإتاحة في الجزائر؛ يجب التحقق منها قبل اعتماد التشغيل.'
  },
  {
    id: 'japan-tsunami-2011-minute-by-minute',
    title: 'تسونامي اليابان 2011 دقيقة بدقيقة',
    originalTitle: 'تسونامي اليابان 2011 دقيقة بدقيقة',
    section: 'documentary',
    
    kind: 'فيلم وثائقي',
    language: 'العربية أو حسب النسخة',
    sourceId: 'youtube-community-playlists',
    videoId: 'JYj42-ZlT8M',
    
    officialUrl: 'https://www.youtube.com/watch?v=JYj42-ZlT8M',
    thumbnailUrl: 'https://i.ytimg.com/vi/JYj42-ZlT8M/hqdefault.jpg',
    
    
    description: 'وثائقي أرسل المستخدم رابطه المباشر. لم تُثبت بعد مدة الفيديو أو حالة التضمين والإتاحة في الجزائر؛ يجب التحقق منها قبل اعتماد التشغيل.'
  },
  {
    id: 'terror-in-thailand-tsunami-race',
    title: '2004: Terror in Thailand | Tsunami: Race Against Time',
    originalTitle: '2004: Terror in Thailand | Tsunami: Race Against Time',
    section: 'documentary',
    
    kind: 'فيلم وثائقي',
    language: 'العربية أو حسب النسخة',
    sourceId: 'natgeo-abu-dhabi',
    videoId: 'fH2MtMByP10',
    
    officialUrl: 'https://www.youtube.com/watch?v=fH2MtMByP10',
    thumbnailUrl: 'https://i.ytimg.com/vi/fH2MtMByP10/hqdefault.jpg',
    
    
    description: 'وثائقي أرسل المستخدم رابطه المباشر. لم تُثبت بعد مدة الفيديو أو حالة التضمين والإتاحة في الجزائر؛ يجب التحقق منها قبل اعتماد التشغيل.'
  },
  {
    id: 'before-disaster-tsunami-earthquake',
    title: 'ما قبل الكارثة | زلزال تسونامي',
    originalTitle: 'ما قبل الكارثة | زلزال تسونامي',
    section: 'documentary',
    
    kind: 'فيلم وثائقي',
    language: 'العربية أو حسب النسخة',
    sourceId: 'youtube-community-playlists',
    videoId: 'vercZK1mg5E',
    
    officialUrl: 'https://www.youtube.com/watch?v=vercZK1mg5E',
    thumbnailUrl: 'https://i.ytimg.com/vi/vercZK1mg5E/hqdefault.jpg',
    
    
    description: 'وثائقي أرسل المستخدم رابطه المباشر. لم تُثبت بعد مدة الفيديو أو حالة التضمين والإتاحة في الجزائر؛ يجب التحقق منها قبل اعتماد التشغيل.'
  },
  {
    id: 'wild-kingdom-rule-of-terror',
    title: 'المملكة المتوحشة | سطوة الرعب',
    originalTitle: 'المملكة المتوحشة | سطوة الرعب',
    section: 'documentary',
    
    kind: 'فيلم وثائقي',
    language: 'العربية أو حسب النسخة',
    sourceId: 'natgeo-abu-dhabi',
    videoId: 'ibEit_cXzUY',
    
    officialUrl: 'https://www.youtube.com/watch?v=ibEit_cXzUY',
    thumbnailUrl: 'https://i.ytimg.com/vi/ibEit_cXzUY/hqdefault.jpg',
    
    
    description: 'وثائقي أرسل المستخدم رابطه المباشر. لم تُثبت بعد مدة الفيديو أو حالة التضمين والإتاحة في الجزائر؛ يجب التحقق منها قبل اعتماد التشغيل.'
  },
  {
    id: 'darkness-dawn-wild-kingdom',
    title: 'فجر الظلمة | المملكة المتوحشة',
    originalTitle: 'فجر الظلمة | المملكة المتوحشة',
    section: 'documentary',
    
    kind: 'فيلم وثائقي',
    language: 'العربية أو حسب النسخة',
    sourceId: 'natgeo-abu-dhabi',
    videoId: '85EInnUTm2I',
    
    officialUrl: 'https://www.youtube.com/watch?v=85EInnUTm2I',
    thumbnailUrl: 'https://i.ytimg.com/vi/85EInnUTm2I/hqdefault.jpg',
    
    
    description: 'وثائقي أرسل المستخدم رابطه المباشر. لم تُثبت بعد مدة الفيديو أو حالة التضمين والإتاحة في الجزائر؛ يجب التحقق منها قبل اعتماد التشغيل.'
  },
  {
    id: 'two-hours-animal-kingdom',
    title: 'ساعتان من مملكة الحيوانات',
    originalTitle: 'ساعتان من مملكة الحيوانات',
    section: 'documentary',
    
    kind: 'فيلم وثائقي',
    language: 'العربية أو حسب النسخة',
    sourceId: 'natgeo-abu-dhabi',
    videoId: 'xr-LmKinhPk',
    
    officialUrl: 'https://www.youtube.com/watch?v=xr-LmKinhPk',
    thumbnailUrl: 'https://i.ytimg.com/vi/xr-LmKinhPk/hqdefault.jpg',
    
    
    description: 'وثائقي أرسل المستخدم رابطه المباشر. لم تُثبت بعد مدة الفيديو أو حالة التضمين والإتاحة في الجزائر؛ يجب التحقق منها قبل اعتماد التشغيل.'
  },
  {
    id: 'cheetah-fastest-killer',
    title: 'الفهد | أسرع قاتل في الطبيعة يضرب بدقة مميتة',
    originalTitle: 'الفهد | أسرع قاتل في الطبيعة يضرب بدقة مميتة',
    section: 'documentary',
    
    kind: 'فيلم وثائقي',
    language: 'العربية أو حسب النسخة',
    sourceId: 'youtube-community-playlists',
    videoId: 'DnLTWjRV0UE',
    
    officialUrl: 'https://www.youtube.com/watch?v=DnLTWjRV0UE',
    thumbnailUrl: 'https://i.ytimg.com/vi/DnLTWjRV0UE/hqdefault.jpg',
    
    
    description: 'وثائقي أرسل المستخدم رابطه المباشر. لم تُثبت بعد مدة الفيديو أو حالة التضمين والإتاحة في الجزائر؛ يجب التحقق منها قبل اعتماد التشغيل.'
  },
  {
    id: 'amazon-wonders-4k',
    title: 'عجائب الأمازون | أغرب الكائنات وأجمل عجائب الطبيعة',
    originalTitle: 'عجائب الأمازون | أغرب الكائنات وأجمل عجائب الطبيعة',
    section: 'documentary',
    
    kind: 'فيلم وثائقي',
    language: 'العربية أو حسب النسخة',
    sourceId: 'youtube-community-playlists',
    videoId: 'iocyEqn26ro',
    
    officialUrl: 'https://www.youtube.com/watch?v=iocyEqn26ro',
    thumbnailUrl: 'https://i.ytimg.com/vi/iocyEqn26ro/hqdefault.jpg',
    
    
    description: 'وثائقي أرسل المستخدم رابطه المباشر. لم تُثبت بعد مدة الفيديو أو حالة التضمين والإتاحة في الجزائر؛ يجب التحقق منها قبل اعتماد التشغيل.'
  },
  {
    id: 'hidden-world-wolves',
    title: 'عالم الذئاب الخفي | أشرس مفترسات كوكب الأرض',
    originalTitle: 'عالم الذئاب الخفي | أشرس مفترسات كوكب الأرض',
    section: 'documentary',
    
    kind: 'فيلم وثائقي',
    language: 'العربية أو حسب النسخة',
    sourceId: 'youtube-community-playlists',
    videoId: 'ir2GwSu1lUo',
    
    officialUrl: 'https://www.youtube.com/watch?v=ir2GwSu1lUo',
    thumbnailUrl: 'https://i.ytimg.com/vi/ir2GwSu1lUo/hqdefault.jpg',
    
    
    description: 'وثائقي أرسل المستخدم رابطه المباشر. لم تُثبت بعد مدة الفيديو أو حالة التضمين والإتاحة في الجزائر؛ يجب التحقق منها قبل اعتماد التشغيل.'
  },
  {
    id: 'wild-kingdom-inheritance',
    title: 'وراثة | المملكة المتوحشة',
    originalTitle: 'وراثة | المملكة المتوحشة',
    section: 'documentary',
    
    kind: 'فيلم وثائقي',
    language: 'العربية أو حسب النسخة',
    sourceId: 'natgeo-abu-dhabi',
    videoId: '5DGRxOobzac',
    
    officialUrl: 'https://www.youtube.com/watch?v=5DGRxOobzac',
    thumbnailUrl: 'https://i.ytimg.com/vi/5DGRxOobzac/hqdefault.jpg',
    
    
    description: 'وثائقي أرسل المستخدم رابطه المباشر. لم تُثبت بعد مدة الفيديو أو حالة التضمين والإتاحة في الجزائر؛ يجب التحقق منها قبل اعتماد التشغيل.'
  },
  {
    id: 'pride-and-prejudice-africa-hunters',
    title: 'كبرياء وتحامل | صيادو أفريقيا',
    originalTitle: 'كبرياء وتحامل | صيادو أفريقيا',
    section: 'documentary',
    
    kind: 'فيلم وثائقي',
    language: 'العربية أو حسب النسخة',
    sourceId: 'natgeo-abu-dhabi',
    videoId: 'DvdEEfrzbPE',
    
    officialUrl: 'https://www.youtube.com/watch?v=DvdEEfrzbPE',
    thumbnailUrl: 'https://i.ytimg.com/vi/DvdEEfrzbPE/hqdefault.jpg',
    
    
    description: 'وثائقي أرسل المستخدم رابطه المباشر. لم تُثبت بعد مدة الفيديو أو حالة التضمين والإتاحة في الجزائر؛ يجب التحقق منها قبل اعتماد التشغيل.'
  },
  {
    id: 'born-in-africa-school-survival',
    title: 'مولود في أفريقيا | الحلقة 1: مدرسة البقاء',
    originalTitle: 'مولود في أفريقيا | الحلقة 1: مدرسة البقاء',
    section: 'documentary',
    
    kind: 'فيلم وثائقي',
    language: 'العربية أو حسب النسخة',
    sourceId: 'natgeo-abu-dhabi',
    videoId: 'AZE55x1rJBY',
    
    officialUrl: 'https://www.youtube.com/watch?v=AZE55x1rJBY',
    thumbnailUrl: 'https://i.ytimg.com/vi/AZE55x1rJBY/hqdefault.jpg',
    
    
    description: 'وثائقي أرسل المستخدم رابطه المباشر. لم تُثبت بعد مدة الفيديو أو حالة التضمين والإتاحة في الجزائر؛ يجب التحقق منها قبل اعتماد التشغيل.'
  },
  {
    id: 'northern-wilderness-snow-ice',
    title: 'البراري الشمالية | أرض الثلج والجليد',
    originalTitle: 'البراري الشمالية | أرض الثلج والجليد',
    section: 'documentary',
    
    kind: 'فيلم وثائقي',
    language: 'العربية أو حسب النسخة',
    sourceId: 'natgeo-abu-dhabi',
    videoId: 'JJbbLwfyV90',
    
    officialUrl: 'https://www.youtube.com/watch?v=JJbbLwfyV90',
    thumbnailUrl: 'https://i.ytimg.com/vi/JJbbLwfyV90/hqdefault.jpg',
    
    
    description: 'وثائقي أرسل المستخدم رابطه المباشر. لم تُثبت بعد مدة الفيديو أو حالة التضمين والإتاحة في الجزائر؛ يجب التحقق منها قبل اعتماد التشغيل.'
  },
  {
    id: 'sri-lanka-tiger-lineage',
    title: 'سيريلانكا | سلالة النمر',
    originalTitle: 'سيريلانكا | سلالة النمر',
    section: 'documentary',
    
    kind: 'فيلم وثائقي',
    language: 'العربية أو حسب النسخة',
    sourceId: 'natgeo-abu-dhabi',
    videoId: 'IlCXjvwvlTI',
    
    officialUrl: 'https://www.youtube.com/watch?v=IlCXjvwvlTI',
    thumbnailUrl: 'https://i.ytimg.com/vi/IlCXjvwvlTI/hqdefault.jpg',
    
    
    description: 'وثائقي أرسل المستخدم رابطه المباشر. لم تُثبت بعد مدة الفيديو أو حالة التضمين والإتاحة في الجزائر؛ يجب التحقق منها قبل اعتماد التشغيل.'
  },
  {
    id: 'patagonia-edge-of-world',
    title: 'باتاغونيا | على حافة العالم',
    originalTitle: 'باتاغونيا | على حافة العالم',
    section: 'documentary',
    
    kind: 'فيلم وثائقي',
    language: 'العربية أو حسب النسخة',
    sourceId: 'aljazeera-doc',
    videoId: 'iR_y9N-KiDA',
    
    officialUrl: 'https://www.youtube.com/watch?v=iR_y9N-KiDA',
    thumbnailUrl: 'https://i.ytimg.com/vi/iR_y9N-KiDA/hqdefault.jpg',
    
    
    description: 'وثائقي أرسل المستخدم رابطه المباشر. لم تُثبت بعد مدة الفيديو أو حالة التضمين والإتاحة في الجزائر؛ يجب التحقق منها قبل اعتماد التشغيل.'
  },
  {
    id: 'born-of-storms-winter-survival',
    title: 'من رحم العواصف | كيف تنجو الحيوانات من قسوة الشتاء؟',
    originalTitle: 'من رحم العواصف | كيف تنجو الحيوانات من قسوة الشتاء؟',
    section: 'documentary',
    
    kind: 'فيلم وثائقي',
    language: 'العربية أو حسب النسخة',
    sourceId: 'aljazeera-doc',
    videoId: 'P3c4rIFc8H0',
    
    officialUrl: 'https://www.youtube.com/watch?v=P3c4rIFc8H0',
    thumbnailUrl: 'https://i.ytimg.com/vi/P3c4rIFc8H0/hqdefault.jpg',
    
    
    description: 'وثائقي أرسل المستخدم رابطه المباشر. لم تُثبت بعد مدة الفيديو أو حالة التضمين والإتاحة في الجزائر؛ يجب التحقق منها قبل اعتماد التشغيل.'
  },
  {
    id: 'wildlife-secrets-riverbanks',
    title: 'الحياة البرية | أسرار الضفاف المائية',
    originalTitle: 'الحياة البرية | أسرار الضفاف المائية',
    section: 'documentary',
    
    kind: 'فيلم وثائقي',
    language: 'العربية أو حسب النسخة',
    sourceId: 'aljazeera-doc',
    videoId: 'JL1DtVKNKa8',
    
    officialUrl: 'https://www.youtube.com/watch?v=JL1DtVKNKa8',
    thumbnailUrl: 'https://i.ytimg.com/vi/JL1DtVKNKa8/hqdefault.jpg',
    
    
    description: 'وثائقي أرسل المستخدم رابطه المباشر. لم تُثبت بعد مدة الفيديو أو حالة التضمين والإتاحة في الجزائر؛ يجب التحقق منها قبل اعتماد التشغيل.'
  },
  {
    id: 'african-wilderness-predators',
    title: 'براري أفريقيا | أرض أخطر وأشرس الحيوانات المفترسة',
    originalTitle: 'براري أفريقيا | أرض أخطر وأشرس الحيوانات المفترسة',
    section: 'documentary',
    
    kind: 'فيلم وثائقي',
    language: 'العربية أو حسب النسخة',
    sourceId: 'quest-arabiya',
    videoId: 'pWfzV4fgyZM',
    
    officialUrl: 'https://www.youtube.com/watch?v=pWfzV4fgyZM',
    thumbnailUrl: 'https://i.ytimg.com/vi/pWfzV4fgyZM/hqdefault.jpg',
    
    
    description: 'وثائقي أرسل المستخدم رابطه المباشر. لم تُثبت بعد مدة الفيديو أو حالة التضمين والإتاحة في الجزائر؛ يجب التحقق منها قبل اعتماد التشغيل.'
  },
  {
    id: 'epic-migrations-wilderness-odyssey',
    title: 'الهجرات الملحمية | أوديسة البرية لأروع الرحلات',
    originalTitle: 'الهجرات الملحمية | أوديسة البرية لأروع الرحلات',
    section: 'documentary',
    
    kind: 'فيلم وثائقي',
    language: 'العربية أو حسب النسخة',
    sourceId: 'youtube-community-playlists',
    videoId: 'd8KiBtHkDA0',
    
    officialUrl: 'https://www.youtube.com/watch?v=d8KiBtHkDA0',
    thumbnailUrl: 'https://i.ytimg.com/vi/d8KiBtHkDA0/hqdefault.jpg',
    
    
    description: 'وثائقي أرسل المستخدم رابطه المباشر. لم تُثبت بعد مدة الفيديو أو حالة التضمين والإتاحة في الجزائر؛ يجب التحقق منها قبل اعتماد التشغيل.'
  },
  {
    id: 'insect-intelligence-bees-wasps',
    title: 'ذكاء الحشرات | مهارات النحل والدبابير الذهنية',
    originalTitle: 'ذكاء الحشرات | مهارات النحل والدبابير الذهنية',
    section: 'documentary',
    
    kind: 'فيلم وثائقي',
    language: 'العربية أو حسب النسخة',
    sourceId: 'dw-doc-ar',
    videoId: '46mIoIdGCDw',
    
    officialUrl: 'https://www.youtube.com/watch?v=46mIoIdGCDw',
    thumbnailUrl: 'https://i.ytimg.com/vi/46mIoIdGCDw/hqdefault.jpg',
    
    
    description: 'وثائقي أرسل المستخدم رابطه المباشر. لم تُثبت بعد مدة الفيديو أو حالة التضمين والإتاحة في الجزائر؛ يجب التحقق منها قبل اعتماد التشغيل.'
  },
];

export function getCinemaSource(sourceId) {
  const source = CINEMA_SOURCES.find((item) => item.id === sourceId);
  if (source) return source;
  const trailerPublisher = CINEMA_TRAILER_PUBLISHERS.find((item) => item.id === sourceId);
  if (trailerPublisher) return {
    id: trailerPublisher.id,
    name: trailerPublisher.name,
    type: 'قناة ناشر رسمية للإعلانات',
    region: 'حسب الفيديو',
    language: 'متعدد',
    url: trailerPublisher.url,
    sections: ['trailers'],
    note: 'قناة ناشر رسمية؛ تُعرض الإعلانات داخل DZ VISION بعد التحقق من الفيديو وإتاحته.',
  };
  const documentarySource = DOCUMENTARY_SOURCES.find((item) => item.id === sourceId);
  if (!documentarySource) return null;
  return {
    id: documentarySource.id,
    name: documentarySource.name,
    type: 'قناة وثائقية رسمية أو مصدر وثائقي',
    region: 'حسب الفيديو',
    language: documentarySource.language,
    url: documentarySource.url,
    sections: ['documentary'],
    note: documentarySource.status || 'مصدر وثائقي؛ يلزم التحقق من كل فيديو وحقوق تضمينه وإتاحته.',
  };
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
