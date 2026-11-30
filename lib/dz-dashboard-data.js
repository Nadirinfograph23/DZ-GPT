// Shared parsers and Arabic display normalization for DZ Agent dashboard data.
function numeric(value) {
  const normalized = String(value ?? '').replace(/[٠-٩]/g, d => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).replace(/[۰-۹]/g, d => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
  const match = normalized.match(/-?\d+/)
  return match ? Number(match[0]) : 0
}

const TEAM_NAMES_AR = {
  'js kabylie': 'شبيبة القبائل',
  'jeunesse sportive de kabylie': 'شبيبة القبائل',
  'cr belouizdad': 'شباب بلوزداد',
  'chabab riadi belouizdad': 'شباب بلوزداد',
  'mc alger': 'مولودية الجزائر',
  'mouloudia club d alger': 'مولودية الجزائر',
  'usm alger': 'اتحاد الجزائر',
  'union sportive de la medina d alger': 'اتحاد الجزائر',
  'es setif': 'وفاق سطيف',
  'entente sportive de setif': 'وفاق سطيف',
  'mc oran': 'مولودية وهران',
  'cs constantine': 'شباب قسنطينة',
  'usm khenchela': 'اتحاد خنشلة',
  'aso chlef': 'جمعية الشلف',
  'paradou ac': 'نادي بارادو',
  'js saoura': 'شبيبة الساورة',
  'olympique akbou': 'أولمبيك أقبو',
  'es mostaganem': 'ترجي مستغانم',
  'nc magra': 'نجم مقرة',
  'us biskra': 'اتحاد بسكرة',
  'mb rouissat': 'مولودية الرويسات',
  'arba': 'أمل الأربعاء',
  'al ahli': 'الأهلي',
  'al hilal': 'الهلال',
  'al nassr': 'النصر',
  'al ittihad': 'الاتحاد',
  'al shabab': 'الشباب',
  'al ittifaq': 'الاتفاق',
  'al fateh': 'الفتح',
  'al taawoun': 'التعاون',
  'al wehda': 'الوحدة',
  'al raed': 'الرائد',
  'al fayha': 'الفيحاء',
  'al kholood': 'الخلود',
  'nottingham forest': 'نوتنغهام فورست',
  'brighton': 'برايتون',
  'crystal palace': 'كريستال بالاس',
  'everton': 'إيفرتون',
  'brentford': 'برينتفورد',
  'fulham': 'فولهام',
  'wolves': 'وولفرهامبتون',
  'wolverhampton wanderers': 'وولفرهامبتون',
  'west ham united': 'وست هام يونايتد',
  'leicester city': 'ليستر سيتي',
  'ipswich town': 'إيبسويتش',
  'bournemouth': 'بورنموث',
  'athletic club': 'أتلتيك بلباو',
  'real sociedad': 'ريال سوسيداد',
  'villarreal': 'فياريال',
  'real betis': 'ريال بيتيس',
  'valencia': 'فالنسيا',
  'getafe': 'خيتافي',
  'celta vigo': 'سيلتا فيغو',
  'osasuna': 'أوساسونا',
  'mallorca': 'مايوركا',
  'rb leipzig': 'لايبزيغ',
  'eintracht frankfurt': 'آينتراخت فرانكفورت',
  'stuttgart': 'شتوتغارت',
  'wolfsburg': 'فولفسبورغ',
  'freiburg': 'فرايبورغ',
  'hoffenheim': 'هوفنهايم',
  'atalanta': 'أتالانتا',
  'as roma': 'روما',
  'fiorentina': 'فيورنتينا',
  'bologna': 'بولونيا',
  'torino': 'تورينو',
  'olympique lyonnais': 'أولمبيك ليون',
  'lille': 'ليل',
  'nice': 'نيس',
  'lens': 'لانس',
  'rennes': 'رين',
  'strasbourg': 'ستراسبورغ',
  'galatasaray': 'غلطة سراي',
  'fenerbahce': 'فنربخشة',
  'besiktas': 'بشكتاش',
  'arsenal': 'أرسنال',
  'chelsea': 'تشيلسي',
  'liverpool': 'ليفربول',
  'manchester city': 'مانشستر سيتي',
  'man city': 'مانشستر سيتي',
  'manchester united': 'مانشستر يونايتد',
  'man utd': 'مانشستر يونايتد',
  'tottenham': 'توتنهام',
  'tottenham hotspur': 'توتنهام',
  'newcastle': 'نيوكاسل',
  'newcastle united': 'نيوكاسل',
  'aston villa': 'أستون فيلا',
  'west ham': 'وست هام',
  'barcelona': 'برشلونة',
  'fc barcelona': 'برشلونة',
  'real madrid': 'ريال مدريد',
  'atletico madrid': 'أتلتيكو مدريد',
  'atlético madrid': 'أتلتيكو مدريد',
  'girona': 'جيرونا',
  'sevilla': 'إشبيلية',
  'bayern munich': 'بايرن ميونخ',
  'bayern münchen': 'بايرن ميونخ',
  'borussia dortmund': 'بوروسيا دورتموند',
  'dortmund': 'بوروسيا دورتموند',
  'bayer leverkusen': 'باير ليفركوزن',
  'inter': 'إنتر ميلان',
  'inter milan': 'إنتر ميلان',
  'ac milan': 'ميلان',
  'milan': 'ميلان',
  'juventus': 'يوفنتوس',
  'napoli': 'نابولي',
  'roma': 'روما',
  'lazio': 'لاتسيو',
  'paris saint-germain': 'باريس سان جيرمان',
  'paris saint germain': 'باريس سان جيرمان',
  'psg': 'باريس سان جيرمان',
  'olympique marseille': 'أولمبيك مارسيليا',
  'marseille': 'أولمبيك مارسيليا',
  'lyon': 'ليون',
  'monaco': 'موناكو',
  'ajax': 'أياكس',
  'psv eindhoven': 'آيندهوفن',
  'feyenoord': 'فينورد',
  'benfica': 'بنفيكا',
  'porto': 'بورتو',
  'sporting cp': 'سبورتينغ لشبونة',
  'celtic': 'سيلتيك',
  'rangers': 'رينجرز',
}

const LEAGUE_NAMES_AR = {
  'champions league': 'دوري أبطال أوروبا',
  'uefa champions league': 'دوري أبطال أوروبا',
  'premier league': 'الدوري الإنجليزي الممتاز',
  'english premier league': 'الدوري الإنجليزي الممتاز',
  'la liga': 'الدوري الإسباني',
  'laliga': 'الدوري الإسباني',
  'serie a': 'الدوري الإيطالي',
  'bundesliga': 'الدوري الألماني',
  'ligue 1': 'الدوري الفرنسي',
  'ligue 1 uber eats': 'الدوري الفرنسي',
  'europa league': 'الدوري الأوروبي',
  'conference league': 'دوري المؤتمر الأوروبي',
  'eredivisie': 'الدوري الهولندي',
  'primeira liga': 'الدوري البرتغالي',
  'saudi pro league': 'الدوري السعودي للمحترفين',
  'algerian ligue 1': 'الرابطة المحترفة الأولى الجزائرية',
  'الدوري الجزائري': 'الرابطة المحترفة الأولى الجزائرية',
}

export function hasArabicText(value) {
  return /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/.test(String(value || ''))
}

function normalizeName(value) {
  return String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim().toLowerCase()
}

function transliterateLatin(value) {
  const words = String(value || '').replace(/\b(fc|cf|sc|ac|afc|club)\b/gi, ' ').split(/[\s-]+/).filter(Boolean)
  const digraphs = [
    [/sch/gi, 'ش'], [/sh/gi, 'ش'], [/ch/gi, 'تش'], [/kh/gi, 'خ'], [/gh/gi, 'غ'],
    [/th/gi, 'ث'], [/ph/gi, 'ف'], [/ou/gi, 'و'], [/oo/gi, 'و'], [/ee/gi, 'ي'],
    [/ea/gi, 'ي'], [/ai/gi, 'اي'], [/ay/gi, 'اي'], [/ow/gi, 'او'], [/qu/gi, 'ك'],
    [/ck/gi, 'ك'], [/ng/gi, 'نغ'],
  ]
  const letters = { a:'ا', b:'ب', c:'ك', d:'د', e:'ي', f:'ف', g:'غ', h:'ه', i:'ي', j:'ج', k:'ك', l:'ل', m:'م', n:'ن', o:'و', p:'ب', q:'ق', r:'ر', s:'س', t:'ت', u:'و', v:'ف', w:'و', x:'كس', y:'ي', z:'ز' }
  return words.map(word => {
    if (/^[A-Z]{2,4}$/.test(word)) return word
    let out = word.toLowerCase()
    for (const [pattern, replacement] of digraphs) out = out.replace(pattern, replacement)
    return [...out].map(char => letters[char] || char).join('')
  }).join(' ')
}

export function arabizeFootballName(value) {
  const raw = String(value || '').replace(/&amp;/g, '&').trim()
  if (!raw || hasArabicText(raw)) return raw
  const key = normalizeName(raw).replace(/[.,]/g, '')
  return TEAM_NAMES_AR[key] || transliterateLatin(raw)
}

export function arabizeLeagueName(value) {
  const raw = String(value || '').trim()
  if (!raw || hasArabicText(raw)) return raw
  const key = normalizeName(raw)
  return LEAGUE_NAMES_AR[key] || transliterateLatin(raw)
}

export function arabizeSourceName(value) {
  const raw = String(value || '').trim()
  if (!raw) return 'مصدر بيانات'
  if (hasArabicText(raw)) return raw
  const key = normalizeName(raw)
  const aliases = {
    'kooora.com': 'كووورة',
    'kooora': 'كووورة',
    'jdwel.com': 'جدول',
    'lfp.dz': 'الرابطة المحترفة الجزائرية',
    'lfp.dz/ar/calendar': 'الرابطة المحترفة الجزائرية',
    'sofascore': 'سوفاسكور',
    '365scores': '365 سبورتس',
    'api-football': 'مصدر إيه بي آي فوتبول الرياضي',
    'espn': 'إي إس بي إن',
    'fawazahmed0/currency-api': 'مزود أسعار العملات',
    'fawazahmed0/currency-api (cdn)': 'مزود أسعار العملات',
    'floatrates.com': 'فلووت ريتس',
    'exchangerate.host': 'إكسشينج ريتس',
    'open.er-api.com': 'مزود أسعار الصرف',
    'coingecko usdt/dzd (مرجع سوق العملات الرقمية)': 'مرجع تيثر مقابل الدينار',
    'arabic technology rss': 'مصادر تقنية عربية',
    'unavailable': 'غير متاح',
    'google news': 'أخبار غوغل',
    'bbc arabic': 'بي بي سي عربي',
    'sky news arabia': 'سكاي نيوز عربية',
    'alikhbariya': 'الإخبارية',
    'aitnews': 'البوابة العربية للأخبار التقنية',
    'tech arabi': 'تك عربي',
  }
  return aliases[key] || (hasArabicText(raw) ? raw : transliterateLatin(raw))
}

export function parseEspnScoreboard(payload, leagueName, dateStr) {
  const events = Array.isArray(payload?.events) ? payload.events : []
  return events.flatMap(event => {
    const competition = Array.isArray(event?.competitions) ? event.competitions[0] : null
    const competitors = Array.isArray(competition?.competitors) ? competition.competitors : []
    const home = competitors.find(team => team?.homeAway === 'home') || competitors[0]
    const away = competitors.find(team => team?.homeAway === 'away') || competitors[1]
    const homeName = home?.team?.displayName || home?.team?.shortDisplayName || home?.team?.name || ''
    const awayName = away?.team?.displayName || away?.team?.shortDisplayName || away?.team?.name || ''
    if (!homeName || !awayName) return []
    const status = event?.status?.type || {}
    const state = String(status.state || '').toLowerCase()
    const finished = status.completed === true || state === 'post'
    const live = state === 'in'
    const timestamp = event?.date ? new Date(event.date) : null
    const validDate = timestamp && Number.isFinite(timestamp.getTime())
    const startTime = validDate
      ? timestamp.toLocaleTimeString('ar-DZ', { hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Algiers' })
      : ''
    const links = Array.isArray(event?.links) ? event.links : []
    const link = links.find(item => Array.isArray(item.rel) && item.rel.some(rel => /summary|desktop/i.test(rel)))?.href
      || `https://www.espn.com/soccer/scoreboard/_/date/${String(dateStr || '').replace(/-/g, '')}`
    return [{
      id: String(event.id || ''),
      homeTeam: arabizeFootballName(homeName),
      awayTeam: arabizeFootballName(awayName),
      homeScore: finished || live ? numeric(home.score) : null,
      awayScore: finished || live ? numeric(away.score) : null,
      statusType: live ? 'inprogress' : finished ? 'finished' : 'notstarted',
      startTime,
      matchDate: dateStr || (validDate ? timestamp.toISOString().slice(0, 10) : ''),
      link,
      leagueName: arabizeLeagueName(leagueName),
    }]
  })
}

export function parse365ScoresStandings(markdown) {
  if (typeof markdown !== 'string' || !markdown.trim()) return []
  const rows = []
  const seen = new Set()
  for (const line of markdown.split(/\r?\n/)) {
    if (!line.includes('|')) continue
    const cells = line.split('|').map(cell => cell.trim()).filter(Boolean)
    if (cells.length < 9 || !/^\d{1,2}$/.test(cells[0])) continue
    const team = cells[1].replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').trim()
    if (!team || team.length < 2 || /^(team|club|الفريق)$/i.test(team)) continue
    const key = normalizeName(team)
    if (seen.has(key)) continue
    seen.add(key)
    rows.push({
      rank: numeric(cells[0]),
      team: arabizeFootballName(team),
      played: numeric(cells[2]),
      wins: numeric(cells[6]),
      draws: numeric(cells[7]),
      losses: numeric(cells[8]),
      points: numeric(cells[5]),
    })
  }
  return rows.sort((a, b) => a.rank - b.rank).map((row, index) => ({ ...row, rank: index + 1 }))
}
