import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { LIVE_TV_CATEGORIES, LIVE_TV_CHANNELS, getLiveTvIntent } from '../src/lib/live-tv-catalog.js'

const positive = [
  ['أريد مشاهدة قناة النهار', { mode: 'channel', channelId: 'ennahar' }],
  ['شغل قناة النهار مباشرة', { mode: 'channel', channelId: 'ennahar' }],
  ['شاهد الشروق نيوز', { mode: 'channel', channelId: 'echorouk-news' }],
  ['نحب نتفرج في الوطنية التونسية', { mode: 'channel', channelId: 'watania-1' }],
  ['شغل BBC Arabic', { mode: 'channel', channelId: 'bbc-arabic' }],
  ['أريد مشاهدة قناة SSC الرياضية', { mode: 'channel', channelId: 'ssc' }],
  ['شغل قناة الجزيرة', { mode: 'channel', channelId: 'aljazeera' }],
  ['أريد مشاهدة قناة الجزيرة مباشر', { mode: 'channel', channelId: 'aljazeera-mubasher' }],
  ['Watch Al Jazeera Mubasher', { mode: 'channel', channelId: 'aljazeera-mubasher' }],
  ['أريد مشاهدة قنوات تلفزيونية', { mode: 'catalog' }],
  ['اعرض القنوات الجزائرية', { mode: 'catalog', category: 'algeria' }],
  ['القنوات التونسية', { mode: 'catalog', category: 'tunisia' }],
  ['نحب نشوف قنوات تونسية', { mode: 'catalog', category: 'tunisia' }],
  ['اعرض قنوات MBC', { mode: 'catalog', category: 'mbc' }],
  ['شغل MBC Action', { mode: 'channel', channelId: 'mbc-action' }],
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

assert.deepEqual(LIVE_TV_CATEGORIES.map((item) => item.id), ['featured', 'algeria', 'tunisia', 'mbc', 'news', 'sports'])
assert.ok(LIVE_TV_CHANNELS.length >= 40, 'Expected the curated catalog plus MBC Group channels')
assert.equal(new Set(LIVE_TV_CHANNELS.map((item) => item.id)).size, LIVE_TV_CHANNELS.length, 'Channel IDs must be unique')
const featuredChannels = LIVE_TV_CHANNELS.filter((item) => item.category === 'featured')
assert.deepEqual(featuredChannels.map((item) => item.id), ['aljazeera', 'aljazeera-mubasher'])
assert.deepEqual(featuredChannels.map((item) => item.player), ['hls', 'iframe'])
assert.equal(featuredChannels[0].url, 'https://live-hls-web-aja2-gcp.thehlive.com/AJA2/index.m3u8')
assert.equal(featuredChannels[1].url, 'https://www.elahmad.ru/tv/mobiletv/glarb.php?id=aljazeer_ar2')
assert.ok(LIVE_TV_CHANNELS.filter((item) => item.category === 'mbc').length >= 12)
for (const channel of LIVE_TV_CHANNELS) {
  if (channel.id === 'aljazeera') assert.ok(channel.url.endsWith('.m3u8'))
  else assert.ok(channel.url.startsWith('https://www.elahmad.ru/tv/'), channel.id)
  assert.ok(LIVE_TV_CATEGORIES.some((category) => category.id === channel.category), channel.id)
}

const chatBox = readFileSync(new URL('../src/components/DZChatBox.tsx', import.meta.url), 'utf8')
const css = readFileSync(new URL('../src/styles/dz-chatbox.css', import.meta.url), 'utf8')
assert.match(chatBox, /getLiveTvIntent\(text\)/, 'TV intent must be checked in the chat send flow')
assert.match(chatBox, /msg\.richType === 'live-tv'/, 'Live TV card must render in chat')
assert.match(chatBox, /liveTvIntent/, 'TV requests must be handled before general tool routing')

const liveTvStart = chatBox.indexOf('function DZLiveTvInlinePlayer(')
const liveTvEnd = chatBox.indexOf('// ── WeatherTableCard', liveTvStart)
assert.ok(liveTvStart >= 0 && liveTvEnd > liveTvStart, 'Live TV player component boundaries must exist')
const liveTvComponent = chatBox.slice(liveTvStart, liveTvEnd)
assert.match(chatBox, /import Hls from 'hls\.js'/, 'HLS.js must be used for the Al Jazeera HLS stream')
assert.match(liveTvComponent, /channel\.player === 'iframe'/, 'Al Jazeera Mubasher must use the supplied provider iframe page')
assert.ok(liveTvComponent.includes("if (channel.player !== 'hls') return"), 'The HLS player setup must be isolated to the HLS Al Jazeera channel')
assert.match(liveTvComponent, /<video ref={videoRef} controls playsInline/, 'HLS player must expose native controls')
assert.match(liveTvComponent, /<iframe[\s\S]*src={channel\.url}/, 'Iframe must use the exact supplied Mubasher URL')
assert.match(liveTvComponent, /selectedChannel/, 'The selected featured channel must render inside the conversation')
assert.doesNotMatch(liveTvComponent, /createPortal\(/, 'Live TV must not render a modal or portal')
assert.match(liveTvComponent, /href={channel\.url}/, 'Other channels must link directly to their external provider page')
assert.match(liveTvComponent, /target="_blank"/, 'External player pages must open in a new browser tab')
assert.match(liveTvComponent, /rel="noopener noreferrer"/, 'External links must use safe target isolation')
assert.match(css, /\.dz-live-tv-card__inline-player/, 'In-chat player styling must exist')
assert.match(css, /\.dz-live-tv-card__channel-link/, 'External channel links must retain the channel-card styling')

console.log(`Live TV intent and player tests passed (${positive.length} positive, ${negative.length} negative, ${LIVE_TV_CHANNELS.length} channels).`)
