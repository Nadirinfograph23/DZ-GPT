/**
 * Orion Android App Finder skill for DZ Agent.
 * Searches Orion-Data's public catalog and resolves verified APK release assets.
 * Downloads are proxied by our API; apps are never installed automatically.
 */
const CATALOG_URL = 'https://raw.githubusercontent.com/RookieEnough/Orion-Data/main/apps.json'
const CATALOG_TTL_MS = 5 * 60 * 1000
const DOWNLOAD_TTL_MS = 3 * 60 * 1000
const SUPPORTED_FILE = /\.(?:apk|apks|xapk|apkm|zip)(?:$|[?#])/i
const ALLOWED_HOSTS = [
  'github.com', 'objects.githubusercontent.com', 'release-assets.githubusercontent.com',
  'github-releases.githubusercontent.com', 'gitlab.com', 'codeberg.org',
  'f-droid.org', 'dl.f-droid.org', 'repo.f-droid.org', 'storage.googleapis.com',
]
let catalogCache = null
let catalogCachedAt = 0
const downloadCache = new Map()

export const ORION_ANDROID_APP_SKILL_PROMPT = [
  'You are DZ Agent Android App Finder.',
  'When the user asks to find an Android app by name or describes what an app should do, search the live Orion-Data catalog.',
  'Understand Arabic, Algerian Darija, French and English descriptions; do not require exact app names.',
  'Return only catalog-backed matches with the original icon, version, package name, publisher and source.',
  'Never invent an app, APK URL, version, file size or download availability.',
  'Only show a Download action when a real supported APK/APKS/XAPK/APKM/ZIP asset has been resolved.',
  'If no suitable match exists, say so and ask for one useful clarification.',
  'Do not install apps on the device. Download only after the user taps Download.',
  'Keep the original source visible and remind users to review permissions before installing sideloaded packages.',
].join('\n')

export function normalizeAppSearchText(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, '')
    .replace(/\p{M}/gu, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .toLowerCase()
    .replace(/[^a-z0-9\u0600-\u06FF]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

export function isAndroidAppSearchIntent(value) {
  const text = String(value || '').trim()
  if (!text) return false
  const hasApp = /(?:تطبيق(?:ات)?|برنامج|برامج|apk|اندرويد|أندرويد|android|applications?|application|appli|apps?)/i.test(text)
  if (!hasApp) return false
  const explicitSearch = /(?:ابحث|أبحث|اريد|أريد|نحب|حاب|حابه|بغيت|أحتاج|احتاج|نحتاج|أعطني|اعطني|عطيني|جيب|جلب|تحميل|تنزيل|حمّل|نزّل|هل يوجد|وش كاين|افضل|أفضل|اقترح|find|search|download|get me|looking for|need|recommend|suggest|best app|app for|application for|je cherche|je veux|cherche|recherche|besoin|télécharger|telecharger|donne moi|trouve|application pour|appli pour)/i.test(text)
  const explicitBuild = /(?:أنشئ|انشئ|اصنع|برمج|طوّر|طور|صمم|بناء|تطوير|إنشاء|اكتب.{0,12}(?:كود|تطبيق)|build|create|develop|design|make an app|code an app)/i.test(text)
  const explicitFind = /(?:ابحث|أبحث|find|search|je cherche|cherche|recherche|trouve)/i.test(text)
  if (explicitBuild && !explicitFind) return false
  return explicitSearch || /(?:يقوم|تقوم|يسمح|يساعد|يقدر|اللي|ليدير|باش|لـ|مخصص|خاص|مشاهده|مشاهدة|شاهد|اتفرج|نتفرج|بث|watch|stream|regarder|visionner).{0,90}/i.test(text)
}

const STREAMING_INTENT_RE = /(?:مشاهده|مشاهدة|شاهد|اشاهد|اتفرج|نتفرج|افلام|الافلام|فيلم|مسلسلات|المسلسلات|مسلسل|سينما|netflix|netmirror|streaming|movies?|films?|séries?|series|tv shows?|video on demand|vod|regarder|films? et séries?)/i
const STREAMING_APP_SIGNAL_RE = /(?:netflix|netmirror|movie|film|series|tv show|stream|watch|video on demand|\bvod\b|cinema)/i

const STOP_WORDS = new Set([
  'اريد','أريد','ابحث','أبحث','عن','تطبيق','تطبيقات','برنامج','برامج','اندرويد','أندرويد','android',
  'من','في','على','الى','إلى','مع','لي','الذي','التي','يكون','يعمل','يقوم','يساعد','يسمح','خاص',
  'the','a','an','for','to','with','app','application','android','please','find','need','looking',
])

const QUERY_ALIASES = [
  // Cross-language intent expansion: Arabic/Darija/French requests often target English catalog metadata.
  { re: /(?:مشاهده|مشاهدة|شاهد|اشاهد|اتفرج|نتفرج|افلام|أفلام|فيلم|مسلسلات|مسلسل|سينما|افلام ومسلسلات|افلام و مسلسلات|movie streaming|stream movies|watch movies|movies and series|films? and series|films? et séries?|tv shows?|streaming app|netmirror)/i, terms: ['streaming', 'movie', 'movies', 'film', 'films', 'cinema', 'series', 'tv', 'television', 'shows', 'entertainment', 'video on demand', 'vod', 'netmirror', 'media player'] },
  { re: /(?:انمي|أنمي|كرتون|رسوم متحركه|رسوم متحركة|anime|cartoons?)/i, terms: ['anime', 'animation', 'cartoon', 'manga', 'streaming', 'series', 'video'] },
  { re: /(?:قنوات|بث مباشر|تلفزيون|تلفاز|iptv|live tv|tv channels?)/i, terms: ['iptv', 'live tv', 'television', 'tv', 'channels', 'streaming', 'player'] },
  { re: /(?:تحميل|تنزيل|حفظ).{0,18}(?:فيديو|الفيديو|مقاطع|ريلز)|(?:فيديو|الفيديو|مقاطع).{0,18}(?:تحميل|تنزيل)|video downloader|download videos/i, terms: ['video downloader','video download','downloader','video','tiktok','instagram','youtube'] },
  { re: /(?:مدير|اداره|إدارة).{0,18}(?:ملفات|الملفات)|file manager|manage files/i, terms: ['file manager','files','file','storage','manager'] },
  { re: /(?:مشغل|تشغيل).{0,18}(?:موسيقى|اغاني|أغاني)|music player|play music/i, terms: ['music player','music','audio','player'] },
  { re: /(?:تعديل|تحرير).{0,18}(?:صور|الصورة|الصور)|photo editor|image editor/i, terms: ['photo editor','image editor','photos','camera'] },
  { re: /(?:متصفح|تصفح|تصفح الانترنت)|web browser|browser/i, terms: ['browser','web browser','privacy','internet'] },
  { re: /(?:شبكه افتراضيه|شبكة افتراضية|vpn|حجب الاعلانات|حجب الإعلانات)|ad blocker|vpn/i, terms: ['vpn','privacy','ad blocker','firewall'] },
  { re: /(?:تنظيف|تنظيف الهاتف|مسح الملفات المؤقته|مسح الملفات المؤقتة)|phone cleaner|clean storage/i, terms: ['cleaner','storage','cache','utility'] },
  { re: /(?:مراسله|مراسلة|دردشه|دردشة|محادثات)|messaging app|chat app/i, terms: ['messaging','chat','social','signal','telegram'] },
  { re: /(?:قارئ|قراءة).{0,12}(?:pdf|ملفات)|pdf reader|read pdf/i, terms: ['pdf','reader','document','office'] },
  { re: /(?:نسخ احتياطي|استرجاع الملفات|مزامنه|مزامنة)|backup app|cloud backup/i, terms: ['backup','sync','cloud','storage'] },
  { re: /(?:كلمات المرور|مدير كلمات السر)|password manager/i, terms: ['password manager','password','security','privacy'] },
  { re: /(?:تسجيل الشاشه|تسجيل الشاشة)|screen recorder/i, terms: ['screen recorder','recording','video'] },
  { re: /(?:تدوين|ملاحظات|مذكرات)|notes app|note taking/i, terms: ['notes','note','notebook','todo','tasks'] },
  { re: /(?:لوحه مفاتيح|لوحة مفاتيح|كيبورد)|keyboard app/i, terms: ['keyboard','input','ime'] },
  { re: /(?:لانشر|واجهة الهاتف|تخصيص الشاشة)|launcher|home screen/i, terms: ['launcher','home screen','customization'] },
  { re: /(?:رمز الاستجابه|رمز الاستجابة|مسح qr|قارئ qr)|qr scanner|barcode scanner/i, terms: ['qr code','scanner','barcode'] },
  { re: /(?:ترجمه|ترجمة|مترجم)|translator|translate app/i, terms: ['translator','translation','language'] },
  { re: /(?:طقس|الطقس|احوال جويه|أحوال جوية)|weather app|weather forecast/i, terms: ['weather','forecast','climate'] },
  { re: /(?:مكافح فيروسات|حمايه الهاتف|حماية الهاتف)|antivirus|malware scanner/i, terms: ['antivirus','security','malware','privacy'] },
  { re: /(?:خرائط|ملاحه|ملاحة|تحديد المواقع)|navigation app|gps maps/i, terms: ['maps','navigation','gps','location'] },
]

export function expandAppSearchTerms(query) {
  const normalized = normalizeAppSearchText(query)
  const expanded = new Set(normalized.split(' ').filter(word => word.length > 1 && !STOP_WORDS.has(word)))
  for (const alias of QUERY_ALIASES) {
    if (alias.re.test(String(query || ''))) alias.terms.forEach(term => {
      normalizeAppSearchText(term).split(' ').forEach(word => expanded.add(word))
    })
  }
  return [...expanded]
}

export function rankOrionApps(query, catalog, limit = 8) {
  const normalizedQuery = normalizeAppSearchText(query)
  const terms = expandAppSearchTerms(query)
  if (!terms.length) return []
  return (Array.isArray(catalog) ? catalog : [])
    .filter(app => !app.platform || /android/i.test(String(app.platform)))
    .map(app => {
      const name = normalizeAppSearchText(app.name)
      const description = normalizeAppSearchText(app.description)
      const category = normalizeAppSearchText(app.category)
      const packageName = normalizeAppSearchText(app.packageName)
      const haystack = [name, description, category, packageName].join(' ')
      let score = 0
      if (normalizedQuery && name.includes(normalizedQuery)) score += 16
      if (normalizedQuery && description.includes(normalizedQuery)) score += 7
      for (const term of terms) {
        if (name.includes(term)) score += term.length > 4 ? 6 : 3
        if (description.includes(term)) score += term.length > 4 ? 2.5 : 1
        if (category.includes(term)) score += 5.5
        if (packageName.includes(term)) score += 1
      }
      const matched = terms.filter(term => haystack.includes(term)).length
      if (matched > 1) score += Math.min(5, matched * 0.6)
      // Orion's live catalog groups movie/series apps under the broad "Media"
      // category. Use the real app metadata to recognize this intent instead
      // of requiring the catalog to expose a dedicated Movies category.
      const streamingIntent = STREAMING_INTENT_RE.test(String(query || ''))
      const streamingEvidence = STREAMING_APP_SIGNAL_RE.test([name, description, packageName].join(' '))
      if (streamingIntent && category === 'media' && streamingEvidence) score += 18
      return { app, score, matched }
    })
    .filter(item => item.score >= 5.5 && item.matched > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(item => item.app)
}

async function loadOrionCatalog() {
  if (catalogCache && Date.now() - catalogCachedAt < CATALOG_TTL_MS) return catalogCache
  const response = await fetch(CATALOG_URL, {
    headers: { Accept: 'application/json', 'User-Agent': 'DZ-Agent-Orion-App-Finder/1.0' },
    signal: AbortSignal.timeout(18000),
  })
  if (!response.ok) throw new Error('تعذر الوصول إلى كتالوج Orion Store حالياً.')
  const data = await response.json()
  if (!Array.isArray(data)) throw new Error('صيغة كتالوج Orion غير صالحة.')
  catalogCache = data
  catalogCachedAt = Date.now()
  return data
}

export function isAllowedDownloadHost(value) {
  try {
    const url = new URL(value)
    if (url.protocol !== 'https:' || url.username || url.password) return false
    const host = url.hostname.toLowerCase()
    return ALLOWED_HOSTS.some(item => host === item || host.endsWith('.' + item))
  } catch {
    return false
  }
}

function isAllowedDownloadUrl(value) {
  try {
    const url = new URL(value)
    return isAllowedDownloadHost(value) && SUPPORTED_FILE.test(url.pathname)
  } catch {
    return false
  }
}

function chooseAsset(assets, keyword) {
  const candidates = (assets || []).map(asset => ({
    name: String(asset.name || asset.filename || ''),
    url: asset.browser_download_url || asset.direct_asset_url || asset.download_url || asset.url || '',
    size: Number(asset.size || 0) || null,
  })).filter(asset => isAllowedDownloadUrl(asset.url))
  if (!candidates.length) return null
  const key = normalizeAppSearchText(keyword)
  if (key) {
    const matched = candidates.find(asset => normalizeAppSearchText(asset.name).includes(key))
    if (matched) return matched
    const keywordTokens = key.split(' ').filter(Boolean)
    const tokenMatch = candidates.find(asset => keywordTokens.some(token => normalizeAppSearchText(asset.name).includes(token)))
    if (tokenMatch) return tokenMatch
  }
  const universal = candidates.find(asset => /universal|arm64|release/i.test(asset.name))
  return universal || (candidates.length === 1 ? candidates[0] : candidates.find(asset => /\.apk(?:$|[?#])/i.test(asset.url)) || null)
}

async function resolveReleaseAsset(app) {
  const key = String(app.releaseKeyword || '')
  if (app.downloadUrl && app.downloadUrl !== '#' && isAllowedDownloadUrl(app.downloadUrl)) {
    return { url: app.downloadUrl, name: app.downloadUrl.split('/').pop() || app.id + '.apk', size: null, source: 'Orion Data direct link' }
  }

  if (app.githubRepo && /^[\w.-]+\/[\w.-]+$/.test(app.githubRepo)) {
    try {
      const response = await fetch('https://api.github.com/repos/' + app.githubRepo + '/releases?per_page=8', {
        headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'DZ-Agent-Orion-App-Finder/1.0' },
        signal: AbortSignal.timeout(12000),
      })
      if (response.ok) {
        const releases = await response.json()
        for (const release of Array.isArray(releases) ? releases : []) {
          const asset = chooseAsset(release.assets, key)
          if (asset) return { ...asset, source: 'GitHub Releases', version: release.tag_name || app.version }
        }
      }
    } catch {}
  }

  const gitlabRepo = app.gitlabRepo || (typeof app.repoUrl === 'string' && app.repoUrl.includes('gitlab.com/') ? app.repoUrl.split('gitlab.com/')[1] : '')
  if (gitlabRepo && /^[\w.-]+\/[\w.-]+$/.test(gitlabRepo)) {
    try {
      const project = encodeURIComponent(gitlabRepo)
      const response = await fetch('https://gitlab.com/api/v4/projects/' + project + '/releases?per_page=8', {
        headers: { Accept: 'application/json', 'User-Agent': 'DZ-Agent-Orion-App-Finder/1.0' },
        signal: AbortSignal.timeout(12000),
      })
      if (response.ok) {
        const releases = await response.json()
        for (const release of Array.isArray(releases) ? releases : []) {
          const asset = chooseAsset(release.assets && release.assets.links, key)
          if (asset) return { ...asset, source: 'GitLab Releases', version: release.tag_name || app.version }
        }
      }
    } catch {}
  }

  const codebergRepo = typeof app.repoUrl === 'string' && app.repoUrl.includes('codeberg.org/')
    ? app.repoUrl.split('codeberg.org/')[1].split(/[?#]/)[0].replace(/\/$/, '') : ''
  if (codebergRepo && /^[\w.-]+\/[\w.-]+$/.test(codebergRepo)) {
    try {
      const response = await fetch('https://codeberg.org/api/v1/repos/' + codebergRepo + '/releases?limit=8', {
        headers: { Accept: 'application/json', 'User-Agent': 'DZ-Agent-Orion-App-Finder/1.0' },
        signal: AbortSignal.timeout(12000),
      })
      if (response.ok) {
        const releases = await response.json()
        for (const release of Array.isArray(releases) ? releases : []) {
          const asset = chooseAsset(release.assets, key)
          if (asset) return { ...asset, source: 'Codeberg Releases', version: release.tag_name || app.version }
        }
      }
    } catch {}
  }
  return null
}

export async function resolveOrionAppDownload(app) {
  const id = String(app && app.id || '')
  if (!id) return null
  const cached = downloadCache.get(id)
  if (cached && Date.now() - cached.at < DOWNLOAD_TTL_MS) return cached.value
  const value = await resolveReleaseAsset(app)
  downloadCache.set(id, { at: Date.now(), value })
  return value
}

export async function searchOrionApps(query, limit = 8) {
  const catalog = await loadOrionCatalog()
  const matches = rankOrionApps(query, catalog, Math.max(1, Math.min(8, limit)))
  const apps = await Promise.all(matches.map(async app => {
    const asset = await resolveOrionAppDownload(app)
    return {
      id: String(app.id || ''),
      name: String(app.name || 'Android app'),
      description: String(app.description || '').slice(0, 700),
      icon: typeof app.icon === 'string' && app.icon.startsWith('https://') ? app.icon : '',
      version: String(asset && asset.version || app.latestVersion || app.version || 'غير محدد'),
      category: String(app.category || 'Android'),
      size: String(asset && asset.size ? (asset.size / 1048576).toFixed(1) + ' MB' : app.size || 'غير محدد'),
      author: String(app.author || ''),
      packageName: String(app.packageName || ''),
      sourceUrl: typeof app.repoUrl === 'string' && app.repoUrl.startsWith('https://') ? app.repoUrl : 'https://orionstore.pages.dev/',
      downloadAvailable: !!(asset && asset.url),
      downloadPath: asset && asset.url ? '/api/android-apps/download/' + encodeURIComponent(String(app.id)) : '',
      sourceType: asset && asset.source || 'Orion Store catalog',
    }
  }))
  return { query: String(query || ''), count: apps.length, apps }
}

export async function getOrionAppForDownload(appId) {
  if (!/^[a-z0-9][a-z0-9._-]{0,119}$/i.test(String(appId || ''))) return null
  const catalog = await loadOrionCatalog()
  const app = catalog.find(item => String(item.id) === String(appId))
  if (!app) return null
  const asset = await resolveOrionAppDownload(app)
  return asset ? { app, asset } : null
}

export { isAllowedDownloadUrl }
