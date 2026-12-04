import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { LIVE_TV_CATEGORIES, LIVE_TV_CHANNELS, getLiveTvIntent } from '../src/lib/live-tv-catalog.js'

const positive = [
  ['أريد مشاهدة الجزيرة', { mode: 'channel', channelId: 'aljazeera' }],
  ['شغل الجزيرة مباشر', { mode: 'channel', channelId: 'aljazeera-mubasher' }],
  ['أريد مشاهدة MBC', { mode: 'catalog', category: 'mbc' }],
  ['اعرض قنوات MBC', { mode: 'catalog', category: 'mbc' }],
  ['شغل MBC 1', { mode: 'channel', channelId: 'mbc1' }],
  ['شاهد قناة MBC 2', { mode: 'channel', channelId: 'mbc2' }],
  ['شغل MBC 3', { mode: 'channel', channelId: 'mbc3' }],
  ['شاهد MBC Drama', { mode: 'channel', channelId: 'mbcdrama' }],
  ['شغل MBC Action', { mode: 'channel', channelId: 'mbcaction' }],
  ['أريد مشاهدة قناة النهار', { mode: 'channel', channelId: 'ennahar' }],
  ['شغل قناة النهار مباشرة', { mode: 'channel', channelId: 'ennahar' }],
  ['شاهد الشروق نيوز', { mode: 'channel', channelId: 'echorouk-news' }],
  ['نحب نتفرج في الوطنية التونسية', { mode: 'channel', channelId: 'watania-1' }],
  ['شغل BBC Arabic', { mode: 'channel', channelId: 'bbc-arabic' }],
  ['أريد مشاهدة قناة SSC الرياضية', { mode: 'channel', channelId: 'ssc' }],
  ['أريد مشاهدة قنوات تلفزيونية', { mode: 'catalog' }],
  ['اعرض القنوات الجزائرية', { mode: 'catalog', category: 'algeria' }],
  ['القنوات التونسية', { mode: 'catalog', category: 'tunisia' }],
  ['اعرض القنوات المصرية', { mode: 'catalog', category: 'egypt' }],
  ['أريد مشاهدة القنوات التركية', { mode: 'catalog', category: 'turkish' }],
  ['اعرض قنوات الأطفال', { mode: 'catalog', category: 'kids' }],
  ['شغل قنوات روتانا', { mode: 'catalog', category: 'rotana' }],
  ['نحب نشوف قنوات تونسية', { mode: 'catalog', category: 'tunisia' }],
  ['أريد مشاهدة قنوات إخبارية', { mode: 'catalog', category: 'news' }],
  ['شغل القنوات الرياضية', { mode: 'catalog', category: 'sports' }],
  ['I want to watch TV channels', { mode: 'catalog' }],
  ['Watch France 24 Arabic', { mode: 'channel', channelId: 'france24-arabic' }],
]
for (const [input, expected] of positive) assert.deepEqual(getLiveTvIntent(input), expected, input)

const negative = [
  'ما هي قناة النهار؟',
  'من يملك قناة الشروق؟',
  'ما تردد قناة الوطنية؟',
  'اشرح تاريخ التلفزيون',
  'ما هي أفضل القنوات الإخبارية؟',
  'أريد معلومات عن قناة النهار',
  'find information about BBC Arabic',
]
for (const input of negative) assert.equal(getLiveTvIntent(input), null, input)

assert.deepEqual(LIVE_TV_CATEGORIES.slice(0, 5).map((item) => item.id), ['algeria', 'tunisia', 'mbc', 'news', 'sports'])
assert.ok(LIVE_TV_CATEGORIES.length >= 30, 'All remaining Elahmad country and specialty categories should follow sports')
assert.ok(LIVE_TV_CHANNELS.length >= 45, 'Expected a useful curated channel catalog')
assert.equal(new Set(LIVE_TV_CHANNELS.map((item) => item.id)).size, LIVE_TV_CHANNELS.length, 'Channel IDs must be unique')
for (const channel of LIVE_TV_CHANNELS) {
  assert.ok(channel.url.startsWith('https://'), channel.id)
  if (channel.kind === 'directory') assert.ok(channel.url.includes('elahmad.ru/tv/'), `${channel.id} must open its source directory`)
  if (channel.embedType) assert.ok(channel.embedUrl?.startsWith('https://'), `${channel.id} embed URL must be HTTPS`)
  assert.ok(LIVE_TV_CATEGORIES.some((category) => category.id === channel.category), channel.id)
}

assert.equal(LIVE_TV_CHANNELS.filter((channel) => channel.category === 'mbc').length, 12, 'Only the 12 channels listed under MBC Server 1 are allowed')
assert.deepEqual(LIVE_TV_CHANNELS.filter((channel) => channel.embedType).map((channel) => channel.id).sort(), ['aljazeera', 'aljazeera-mubasher'].sort(), 'Only the two requested Al Jazeera channels may embed in chat')
assert.equal(LIVE_TV_CHANNELS.find((channel) => channel.id === 'aljazeera')?.embedUrl, 'https://live-hls-web-aja2-gcp.thehlive.com/AJA2/index.m3u8')
assert.equal(LIVE_TV_CHANNELS.find((channel) => channel.id === 'aljazeera-mubasher')?.embedUrl, 'https://www.elahmad.ru/tv/mobiletv/glarb.php?id=aljazeer_ar2')
for (const id of ['mbc1', 'mbc2', 'mbc3', 'mbc4', 'mbc5', 'mbcdrama', 'dramaplus2', 'mbcmasr', 'mbcmasr2', 'mbcmax', 'mbcaction', 'mbcvariety']) {
  const channel = LIVE_TV_CHANNELS.find((item) => item.id === id)
  assert.equal(channel?.url, `https://www.elahmad.ru/tv/live/shahid_shaka.php?id=${id}`, `${id} must keep its individual Server 1 external URL`)
  assert.equal(channel?.embedUrl, undefined, `${id} must not have an in-chat player URL`)
  assert.equal(channel?.embedType, undefined, `${id} must open outside the conversation`)
}

const chatBox = readFileSync(new URL('../src/components/DZChatBox.tsx', import.meta.url), 'utf8')
const css = readFileSync(new URL('../src/styles/dz-chatbox.css', import.meta.url), 'utf8')
assert.match(chatBox, /getLiveTvIntent\(text\)/, 'TV intent must be checked in the chat send flow')
assert.match(chatBox, /msg\.richType === 'live-tv'/, 'Live TV card must render in chat')
assert.match(chatBox, /liveTvIntent/, 'TV requests must be handled before general tool routing')

console.log(`Live TV intent tests passed (${positive.length} positive, ${negative.length} negative, ${LIVE_TV_CHANNELS.length} channels).`)

const liveTvStart = chatBox.indexOf('function DZLiveTvCard(')
const liveTvEnd = chatBox.indexOf('// ── WeatherTableCard', liveTvStart)
assert.ok(liveTvStart >= 0 && liveTvEnd > liveTvStart, 'Live TV component boundaries must exist')
const liveTvComponent = chatBox.slice(liveTvStart, liveTvEnd)
assert.doesNotMatch(liveTvComponent, /createPortal\(/, 'Live TV must not render an in-app player modal')
assert.doesNotMatch(liveTvComponent, /dz-live-tv-modal/, 'Live TV modal UI must be removed')
assert.match(chatBox, /href={channel\.url}/, 'External channels including MBC must link directly to their provider page')
assert.match(chatBox, /channel\.embedType && channel\.category !== 'mbc'/, 'MBC channels must always use external links even if embedding is added accidentally')
assert.match(chatBox, /<iframe/, 'The Al Jazeera Mubasher page may render inside the conversation')
assert.match(chatBox, /<video/, 'The Al Jazeera HLS channel must render an in-chat video player')
assert.match(chatBox, /Hls\.isSupported\(\)/, 'HLS must use hls.js where native HLS is unavailable')
assert.match(chatBox, /target="_blank"/, 'External player pages must open in a new browser tab')
assert.match(chatBox, /rel="noopener noreferrer"/, 'External links must use safe target isolation')
assert.match(chatBox, /href={initialChannel\.url}/, 'A direct channel request must expose its external player link')
assert.match(css, /\.dz-live-tv-card__channel-link/, 'External channel links must retain the channel-card styling')
