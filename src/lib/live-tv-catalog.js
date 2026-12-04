// Curated channel pages from Elahmad's public mobile-live-stream directory.
// Embed only the provider's own channel pages; never extract or proxy stream URLs.
export const LIVE_TV_CATEGORIES = [
  { id: 'algeria', label: '🇩🇿 قنوات جزائرية' },
  { id: 'tunisia', label: '🇹🇳 قنوات تونسية' },
  { id: 'mbc', label: '📺 MBC Group' },
  { id: 'news', label: '📰 قنوات إخبارية' },
  { id: 'sports', label: '⚽ قنوات رياضية' },
  { id: 'bahrain', label: '🇧🇭 قنوات البحرين' },
  { id: 'egypt', label: '🇪🇬 قنوات مصرية' },
  { id: 'iraq', label: '🇮🇶 قنوات عراقية' },
  { id: 'jordan', label: '🇯🇴 قنوات الأردن' },
  { id: 'kuwait', label: '🇰🇼 قنوات الكويت' },
  { id: 'lebanon', label: '🇱🇧 قنوات لبنان' },
  { id: 'libya', label: '🇱🇾 قنوات ليبيا' },
  { id: 'mauritania', label: '🇲🇷 قنوات موريتانيا' },
  { id: 'morocco', label: '🇲🇦 قنوات المغرب' },
  { id: 'oman', label: '🇴🇲 قنوات سلطنة عُمان' },
  { id: 'palestine', label: '🇵🇸 قنوات فلسطين' },
  { id: 'qatar', label: '🇶🇦 قنوات قطر' },
  { id: 'saudi', label: '🇸🇦 قنوات السعودية' },
  { id: 'sudan', label: '🇸🇩 قنوات السودان' },
  { id: 'syria', label: '🇸🇾 قنوات سورية' },
  { id: 'uae', label: '🇦🇪 قنوات الإمارات' },
  { id: 'yemen', label: '🇾🇪 قنوات اليمن' },
  { id: 'arabic-world', label: '🌍 قنوات عربية عالمية' },
  { id: 'somalia', label: '🇸🇴 قنوات صومالية' },
  { id: 'turkish', label: '🇹🇷 قنوات تركية' },
  { id: 'iran', label: '🇮🇷 قنوات إيرانية' },
  { id: 'kurdish', label: '🟨 قنوات كردية' },
  { id: 'almajd', label: '🕌 شبكة المجد' },
  { id: 'kids', label: '🧸 قنوات الأطفال' },
  { id: 'roya', label: '📡 قنوات رؤيا' },
  { id: 'rotana', label: '🎬 قنوات روتانا' },
  { id: 'art', label: '🎞️ قنوات ART' },
  { id: 'more-tv', label: '📺 قنوات إضافية' },
]

const page = (path) => `https://www.elahmad.ru/tv/${path}`

export const LIVE_TV_CHANNELS = [
  { id: 'entv', name: 'التلفزيون الجزائري ENTV', category: 'algeria', aliases: ['entv', 'التلفزيون الجزائري', 'الجزائرية الأرضية', 'الجزائرية الاولى'], url: page('algeria_live.php?id=entv_algerie') },
  { id: 'canal-algerie', name: 'Canal Algérie', category: 'algeria', aliases: ['canal algerie', 'canal algérie', 'كنال الجيري'], url: page('algeria_live.php?id=algerie') },
  { id: 'tamazight', name: 'Tamazight TV', category: 'algeria', aliases: ['tamazight', 'الامازيغية', 'الأمازيغية'], url: page('algeria4.php') },
  { id: 'coran-tv', name: 'قناة القرآن الكريم', category: 'algeria', aliases: ['coran tv', 'قناة القرآن', 'القرآن الكريم'], url: page('algeria5.php') },
  { id: 'samira-tv', name: 'Samira TV', category: 'algeria', aliases: ['samira', 'سميرة tv', 'سميرة تي في'], url: page('arabic-tv-online.php?id=samiratv') },
  { id: 'ennahar', name: 'قناة النهار', category: 'algeria', aliases: ['النهار', 'ennahar', 'en nahar', 'النهار tv'], url: page('algeria_live.php?id=ennahartv') },
  { id: 'echorouk', name: 'الشروق TV', category: 'algeria', aliases: ['الشروق', 'echorouk', 'echourouk', 'الشروق tv'], url: page('echoroukonline.php') },
  { id: 'echorouk-news', name: 'الشروق نيوز', category: 'algeria', aliases: ['الشروق نيوز', 'echorouk news', 'echourouk news'], url: page('mobiletv/glarb.php?id=echorouk_news') },
  { id: 'al24', name: 'AL24 News', category: 'algeria', aliases: ['al24', 'al24 news', 'ال24 نيوز'], url: page('algeria_live.php?id=al24news') },
  { id: 'el-bilad', name: 'قناة البلاد', category: 'algeria', aliases: ['البلاد', 'el bilad', 'elbilad'], url: page('live/sl.php?id=elbilad') },

  { id: 'watania-1', name: 'الوطنية التونسية 1', category: 'tunisia', aliases: ['الوطنية', 'الوطنية 1', 'الوطنية الأولى', 'watania', 'watania 1'], url: page('mobiletv/glarb.php?id=watania1') },
  { id: 'watania-2', name: 'الوطنية التونسية 2', category: 'tunisia', aliases: ['الوطنية 2', 'الوطنية الثانية', 'watania 2'], url: page('mobiletv/glarb.php?id=watania2') },
  { id: 'al-hiwar', name: 'الحوار التونسي', category: 'tunisia', aliases: ['الحوار التونسي', 'الحوار', 'hiwar', 'el hiwar', 'ettounsiatv'], url: page('ettounsiatv.php') },
  { id: 'nessma', name: 'نسمة TV', category: 'tunisia', aliases: ['نسمة', 'nessma', 'nessma tv'], url: page('watchtv.php?id=nessma') },
  { id: 'hannibal', name: 'حنبعل TV', category: 'tunisia', aliases: ['حنبعل', 'hannibal'], url: page('mobiletv/glarb.php?id=hannibal') },
  { id: 'zitouna', name: 'الزيتونة TV', category: 'tunisia', aliases: ['الزيتونة', 'zitouna'], url: page('mobiletv/glarb.php?id=zitounatv') },
  { id: 'attessia', name: 'التاسعة التونسية', category: 'tunisia', aliases: ['التاسعة', 'attessia', 'attessia tv'], url: page('mobiletv/glarb.php?id=attessia_tv') },
  { id: 'tunisna', name: 'تونسنا TV', category: 'tunisia', aliases: ['تونسنا', 'tunisna'], url: page('mobiletv/glarb.php?id=tunisna') },

  { id: 'aljazeera', name: 'قناة الجزيرة', category: 'news', aliases: ['الجزيرة', 'al jazeera', 'aljazeera', 'الجزيره'], url: 'https://live-hls-web-aja2-gcp.thehlive.com/AJA2/index.m3u8', embedUrl: 'https://live-hls-web-aja2-gcp.thehlive.com/AJA2/index.m3u8', embedType: 'hls' },
  { id: 'aljazeera-mubasher', name: 'الجزيرة مباشر', category: 'news', aliases: ['الجزيرة مباشر', 'aljazeera mubasher', 'al jazeera mubasher', 'aljazeera live'], url: page('mobiletv/glarb.php?id=aljazeer_ar2'), embedUrl: page('mobiletv/glarb.php?id=aljazeer_ar2'), embedType: 'iframe' },
  { id: 'bbc-arabic', name: 'BBC News عربي', category: 'news', aliases: ['bbc arabic', 'بي بي سي عربي', 'bbc news عربي'], url: page('arabic-tv-online.php?id=bbcarabic') },
  { id: 'france24-arabic', name: 'France 24 عربي', category: 'news', aliases: ['فرانس 24', 'فرانس 24 عربي', 'france24', 'france 24', 'france 24 arabic'], url: page('arabic-tv-online.php?id=france24arabic') },
  { id: 'sky-news', name: 'سكاي نيوز عربية', category: 'news', aliases: ['سكاي نيوز', 'sky news', 'skynews arabia'], url: page('youtube.php?id=skynews') },
  { id: 'dw-arabic', name: 'DW عربية', category: 'news', aliases: ['dw arabic', 'dw عربية', 'دويتشه فيله'], url: page('arabic-tv-online.php?id=dwtvarabia') },
  { id: 'trt-arabic', name: 'TRT عربي', category: 'news', aliases: ['trt arabic', 'trt عربي'], url: page('trtarabic.php') },
  { id: 'euronews', name: 'يورونيوز', category: 'news', aliases: ['euronews', 'يورونيوز'], url: page('euronews.php') },
  { id: 'al-magharibia', name: 'المغاربية', category: 'news', aliases: ['المغاربية', 'al magharibia'], url: page('youtube.php?id=almagharibia') },

  { id: 'mbc1', name: 'MBC 1', category: 'mbc', aliases: ["mbc 1","mbc1","ام بي سي 1","إم بي سي 1"], url: page('live/shahid_shaka.php?id=mbc1') },
  { id: 'mbc2', name: 'MBC 2', category: 'mbc', aliases: ["mbc 2","mbc2","ام بي سي 2","إم بي سي 2"], url: page('live/shahid_shaka.php?id=mbc2') },
  { id: 'mbc3', name: 'MBC 3', category: 'mbc', aliases: ["mbc 3","mbc3","ام بي سي 3","إم بي سي 3"], url: page('live/shahid_shaka.php?id=mbc3') },
  { id: 'mbc4', name: 'MBC 4', category: 'mbc', aliases: ["mbc 4","mbc4","ام بي سي 4","إم بي سي 4"], url: page('live/shahid_shaka.php?id=mbc4') },
  { id: 'mbc5', name: 'MBC 5', category: 'mbc', aliases: ["mbc 5","mbc5","ام بي سي 5","إم بي سي 5"], url: page('live/shahid_shaka.php?id=mbc5') },
  { id: 'mbcdrama', name: 'MBC Drama', category: 'mbc', aliases: ["mbc drama","mbcdrama","ام بي سي دراما","إم بي سي دراما"], url: page('live/shahid_shaka.php?id=mbcdrama') },
  { id: 'dramaplus2', name: 'Drama +2', category: 'mbc', aliases: ["drama +2","drama plus 2","dramaplus2","دراما +2","دراما بلس 2"], url: page('live/shahid_shaka.php?id=dramaplus2') },
  { id: 'mbcmasr', name: 'MBC Masr', category: 'mbc', aliases: ["mbc masr","mbc maser","mbcmasr","ام بي سي مصر","إم بي سي مصر"], url: page('live/shahid_shaka.php?id=mbcmasr') },
  { id: 'mbcmasr2', name: 'MBC Masr +2', category: 'mbc', aliases: ["mbc masr +2","mbc masr2","mbcmasr2","ام بي سي مصر 2","إم بي سي مصر 2"], url: page('live/shahid_shaka.php?id=mbcmasr2') },
  { id: 'mbcmax', name: 'MBC Max', category: 'mbc', aliases: ["mbc max","mbcmax","ام بي سي ماكس","إم بي سي ماكس"], url: page('live/shahid_shaka.php?id=mbcmax') },
  { id: 'mbcaction', name: 'MBC Action', category: 'mbc', aliases: ["mbc action","mbcaction","ام بي سي اكشن","إم بي سي أكشن"], url: page('live/shahid_shaka.php?id=mbcaction') },
  { id: 'mbcvariety', name: 'MBC Variety', category: 'mbc', aliases: ["mbc variety","mbcvariety","ام بي سي فاريتي","إم بي سي فاريتي"], url: page('live/shahid_shaka.php?id=mbcvariety') },

  { id: 'ssc', name: 'SSC الرياضية', category: 'sports', aliases: ['ssc', 'ssc sport', 'اس اس سي', 'ssc الرياضية'], url: page('ssc-sport-live.php') },
  { id: 'saudi-sport', name: 'السعودية الرياضية', category: 'sports', aliases: ['السعودية الرياضية', 'ksa sports', 'saudi sports'], url: page('watchtv.php?id=saudi_sport') },
  { id: 'dubai-sport', name: 'دبي الرياضية 1', category: 'sports', aliases: ['دبي الرياضية', 'dubai sports', 'dubai sport 1'], url: page('live/shahid_shaka.php?id=dubaisports1') },
  { id: 'abu-dhabi-sport', name: 'أبوظبي الرياضية', category: 'sports', aliases: ['ابوظبي الرياضية', 'أبوظبي الرياضية', 'abu dhabi sports'], url: page('abu-dhabi-sports.php') },
  { id: 'alkass', name: 'قناة الكأس الرياضية', category: 'sports', aliases: ['الكأس', 'قناة الكأس', 'alkass', 'al kass'], url: page('alkass_hd.php?id=one_1') },
  { id: 'sharjah-sport', name: 'الشارقة الرياضية', category: 'sports', aliases: ['الشارقة الرياضية', 'sharjah sports'], url: page('mobiletv/glarb.php?id=al_sharjah_sport1') },
  { id: 'on-sport', name: 'ON Sport', category: 'sports', aliases: ['اون سبورت', 'on sport', 'ontime sports'], url: page('live/sl.php?id=on_sport') },

  // Directory links open Elahmad's own mobile category pages; individual streams stay on the provider.
  { id: 'dir-bahrain', name: 'قنوات البحرين', category: 'bahrain', aliases: ['قنوات البحرين', 'bahrain'], url: page('mobile-live-stream/?id=bahrain'), kind: 'directory', badge: '🇧🇭' },
  { id: 'dir-egypt', name: 'قنوات مصر', category: 'egypt', aliases: ['قنوات مصر', 'egypt'], url: page('mobile-live-stream/?id=egypt'), kind: 'directory', badge: '🇪🇬' },
  { id: 'dir-iraq', name: 'قنوات العراق', category: 'iraq', aliases: ['قنوات العراق', 'iraq'], url: page('mobile-live-stream/?id=iraq'), kind: 'directory', badge: '🇮🇶' },
  { id: 'dir-jordan', name: 'قنوات الأردن', category: 'jordan', aliases: ['قنوات الأردن', 'jordan'], url: page('mobile-live-stream/?id=jordan'), kind: 'directory', badge: '🇯🇴' },
  { id: 'dir-kuwait', name: 'قنوات الكويت', category: 'kuwait', aliases: ['قنوات الكويت', 'kuwait'], url: page('mobile-live-stream/?id=kuwait'), kind: 'directory', badge: '🇰🇼' },
  { id: 'dir-lebanon', name: 'قنوات لبنان', category: 'lebanon', aliases: ['قنوات لبنان', 'lebanon'], url: page('mobile-live-stream/?id=lebanon'), kind: 'directory', badge: '🇱🇧' },
  { id: 'dir-libya', name: 'قنوات ليبيا', category: 'libya', aliases: ['قنوات ليبيا', 'libya'], url: page('mobile-live-stream/?id=libya'), kind: 'directory', badge: '🇱🇾' },
  { id: 'dir-mauritania', name: 'قنوات موريتانيا', category: 'mauritania', aliases: ['قنوات موريتانيا', 'mauritania'], url: page('mobile-live-stream/?id=mauritanie'), kind: 'directory', badge: '🇲🇷' },
  { id: 'dir-morocco', name: 'قنوات المغرب', category: 'morocco', aliases: ['قنوات المغرب', 'morocco'], url: page('mobile-live-stream/?id=morocco'), kind: 'directory', badge: '🇲🇦' },
  { id: 'dir-oman', name: 'قنوات عُمان', category: 'oman', aliases: ['قنوات عُمان', 'oman'], url: page('mobile-live-stream/?id=oman'), kind: 'directory', badge: '🇴🇲' },
  { id: 'dir-palestine', name: 'قنوات فلسطين', category: 'palestine', aliases: ['قنوات فلسطين', 'palestine'], url: page('mobile-live-stream/?id=palestine'), kind: 'directory', badge: '🇵🇸' },
  { id: 'dir-qatar', name: 'قنوات قطر', category: 'qatar', aliases: ['قنوات قطر', 'qatar'], url: page('mobile-live-stream/?id=qatar'), kind: 'directory', badge: '🇶🇦' },
  { id: 'dir-saudi', name: 'قنوات السعودية', category: 'saudi', aliases: ['قنوات السعودية', 'saudi'], url: page('mobile-live-stream/?id=saudi'), kind: 'directory', badge: '🇸🇦' },
  { id: 'dir-sudan', name: 'قنوات السودان', category: 'sudan', aliases: ['قنوات السودان', 'sudan'], url: page('mobile-live-stream/?id=sudan'), kind: 'directory', badge: '🇸🇩' },
  { id: 'dir-syria', name: 'قنوات سورية', category: 'syria', aliases: ['قنوات سورية', 'syria'], url: page('mobile-live-stream/?id=syria'), kind: 'directory', badge: '🇸🇾' },
  { id: 'dir-uae', name: 'قنوات الإمارات', category: 'uae', aliases: ['قنوات الإمارات', 'uae'], url: page('mobile-live-stream/?id=uae'), kind: 'directory', badge: '🇦🇪' },
  { id: 'dir-yemen', name: 'قنوات اليمن', category: 'yemen', aliases: ['قنوات اليمن', 'yemen'], url: page('mobile-live-stream/?id=yemen'), kind: 'directory', badge: '🇾🇪' },
  { id: 'dir-arabic-world', name: 'قنوات عربية عالمية', category: 'arabic-world', aliases: ['قنوات عربية عالمية', 'arabic-world'], url: page('mobile-live-stream/?id=arabic'), kind: 'directory', badge: '🌍' },
  { id: 'dir-somalia', name: 'قنوات الصومال', category: 'somalia', aliases: ['قنوات الصومال', 'somalia'], url: page('mobile-live-stream/?id=somalia_tv'), kind: 'directory', badge: '🇸🇴' },
  { id: 'dir-turkish', name: 'قنوات تركيا', category: 'turkish', aliases: ['قنوات تركيا', 'turkish'], url: page('mobile-live-stream/?id=turkish_tv'), kind: 'directory', badge: '🇹🇷' },
  { id: 'dir-iran', name: 'قنوات إيران', category: 'iran', aliases: ['قنوات إيران', 'iran'], url: page('mobile-live-stream/?id=iran-tv'), kind: 'directory', badge: '🇮🇷' },
  { id: 'dir-kurdish', name: 'قنوات كردية', category: 'kurdish', aliases: ['قنوات كردية', 'kurdish'], url: page('mobile-live-stream/?id=kurdish-tv'), kind: 'directory', badge: '🟨' },
  { id: 'dir-almajd', name: 'شبكة المجد الفضائية', category: 'almajd', aliases: ['شبكة المجد الفضائية', 'almajd'], url: page('mobile-live-stream/?id=almajdtv'), kind: 'directory', badge: '🕌' },
  { id: 'dir-kids', name: 'قنوات الأطفال', category: 'kids', aliases: ['قنوات الأطفال', 'kids'], url: page('mobile-live-stream/?id=kids_tv'), kind: 'directory', badge: '🧸' },
  { id: 'dir-roya', name: 'قنوات رؤيا', category: 'roya', aliases: ['قنوات رؤيا', 'roya'], url: page('roya-channels-live.php'), kind: 'directory', badge: '📡' },
  { id: 'dir-rotana', name: 'مجموعة روتانا', category: 'rotana', aliases: ['مجموعة روتانا', 'rotana'], url: page('mobile-live-stream/?id=rotana_group'), kind: 'directory', badge: '🎬' },
  { id: 'dir-art', name: 'مجموعة ART', category: 'art', aliases: ['مجموعة ART', 'art'], url: page('mobile-live-stream/?id=artonline'), kind: 'directory', badge: '🎞️' },
  { id: 'dir-more-tv', name: 'قنوات إضافية', category: 'more-tv', aliases: ['قنوات إضافية', 'more-tv'], url: page('teledunet.php'), kind: 'directory', badge: '📺' },
]

const normalize = (value) => String(value || '')
  .normalize('NFKC')
  .toLocaleLowerCase()
  .replace(/[\u064B-\u065F\u0670]/g, '')
  .replace(/[أإآ]/g, 'ا')
  .replace(/ة/g, 'ه')
  .replace(/[^\p{L}\p{N}]+/gu, ' ')
  .trim()

const WATCH_ACTION = /(?:مشاهد(?:ة|ه)|شاهد|شوف|شغل|شغّل|اعرض|عرض|قائمة|بث\s*مباشر|مباشر|افتح|أريد|اريد|نحب|حاب|بغيت|تحب|نشوف|نتفرج|فرجني|\b(?:watch|stream|play|live|show|list)\b|\b(?:regarder|voir|lancer|direct|liste)\b)/iu
const TV_CONTEXT = /(?:قنوات?|قناة|تلفزيون|تلفزة|البث|مباشر|\bmbc\b|ام\s*بي\s*سي|tv\b|television|channel|chaine|chaîne|\blive\b|\bstream\b)/iu
const CATALOG_REQUEST = /(?:قنوات?|قناة|تلفزيون|تلفزة|القنوات|\bmbc\b|ام\s*بي\s*سي|tv\b|television|channel|chaine|chaîne|\blive tv\b)/iu
const INFORMATION_REQUEST = /(?:ما\s+(?:هي|هو)|ماهي|ماهو|من\s+(?:هي|هو|يملك|يمتلك|اسس|أسس|يدير)|معلومات|اشرح|شرح|تعريف|ما\s+تردد|\b(?:what is|who is|who owns|who founded|who runs|information about|tell me about)\b)/iu

export function getLiveTvIntent(input) {
  const text = String(input || '').trim()
  if (!text || INFORMATION_REQUEST.test(text)) return null
  if (!WATCH_ACTION.test(text) && !TV_CONTEXT.test(text)) return null

  const normalized = normalize(text)
  const channel = LIVE_TV_CHANNELS
    .filter((item) => item.kind !== 'directory')
    .map((item) => ({ item, aliases: [item.name, ...item.aliases].map(normalize).filter(Boolean) }))
    .sort((a, b) => Math.max(...b.aliases.map((alias) => alias.length)) - Math.max(...a.aliases.map((alias) => alias.length)))
    .find(({ aliases }) => aliases.some((alias) => normalized.includes(alias)))

  if (channel && (WATCH_ACTION.test(text) || /(?:قناة|channel|chaine|chaîne)/iu.test(text))) {
    return { mode: 'channel', channelId: channel.item.id }
  }

  if (CATALOG_REQUEST.test(text) && TV_CONTEXT.test(text)) {
    const category = /(?:جزائر|الجزائر|algeria|algerian)/iu.test(text) ? 'algeria'
      : /(?:تونس|تونسي|tunisia|tunisian)/iu.test(text) ? 'tunisia'
      : /(?:رياض|sport|sports|كرة|football)/iu.test(text) ? 'sports'
      : /(?:mbc|ام\s*بي\s*سي)/iu.test(text) ? 'mbc'
      : /(?:اخبار|أخبار|news|إخبارية)/iu.test(text) ? 'news'
      : /(?:بحرين|bahrain)/iu.test(text) ? 'bahrain'
      : /(?:مصر|مصري|egypt|egyptian)/iu.test(text) ? 'egypt'
      : /(?:عراق|عراقي|iraq)/iu.test(text) ? 'iraq'
      : /(?:اردن|أردن|jordan)/iu.test(text) ? 'jordan'
      : /(?:كويت|kuwait)/iu.test(text) ? 'kuwait'
      : /(?:لبنان|لبناني|lebanon)/iu.test(text) ? 'lebanon'
      : /(?:ليبيا|ليبي|libya)/iu.test(text) ? 'libya'
      : /(?:موريتانيا|mauritania)/iu.test(text) ? 'mauritania'
      : /(?:مغرب|مغربي|morocco)/iu.test(text) ? 'morocco'
      : /(?:عمان|عُمان|oman)/iu.test(text) ? 'oman'
      : /(?:فلسطين|فلسطيني|palestine)/iu.test(text) ? 'palestine'
      : /(?:قطر|قطري|qatar)/iu.test(text) ? 'qatar'
      : /(?:سعودية|السعودية|saudi)/iu.test(text) ? 'saudi'
      : /(?:سودان|سوداني|sudan)/iu.test(text) ? 'sudan'
      : /(?:سوريا|سورية|syria)/iu.test(text) ? 'syria'
      : /(?:امارات|الإمارات|uae|emirati)/iu.test(text) ? 'uae'
      : /(?:يمن|يمني|yemen)/iu.test(text) ? 'yemen'
      : /(?:عربية عالمية|arabic world|arabic international)/iu.test(text) ? 'arabic-world'
      : /(?:صومال|صومالي|somalia)/iu.test(text) ? 'somalia'
      : /(?:تركيا|تركية|turkish|turkey)/iu.test(text) ? 'turkish'
      : /(?:ايران|إيران|ايرانية|iran)/iu.test(text) ? 'iran'
      : /(?:كردية|كردستان|kurdish)/iu.test(text) ? 'kurdish'
      : /(?:المجد|almajd)/iu.test(text) ? 'almajd'
      : /(?:اطفال|أطفال|kids|children)/iu.test(text) ? 'kids'
      : /(?:رؤيا|roya)/iu.test(text) ? 'roya'
      : /(?:روتانا|rotana)/iu.test(text) ? 'rotana'
      : /(?:art|ايه ار تي)/iu.test(text) ? 'art'
      : /(?:قنوات اضافية|قنوات أخرى|more tv)/iu.test(text) ? 'more-tv'
      : undefined
    return { mode: 'catalog', ...(category ? { category } : {}) }
  }

  if (channel && WATCH_ACTION.test(text)) return { mode: 'channel', channelId: channel.item.id }
  if (WATCH_ACTION.test(text) && TV_CONTEXT.test(text)) return { mode: 'catalog' }
  return null
}
