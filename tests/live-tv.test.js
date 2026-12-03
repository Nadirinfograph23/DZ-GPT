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
  ['أريد مشاهدة قنوات تلفزيونية', { mode: 'catalog' }],
  ['اعرض القنوات الجزائرية', { mode: 'catalog', category: 'algeria' }],
  ['القنوات التونسية', { mode: 'catalog', category: 'tunisia' }],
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

assert.deepEqual(LIVE_TV_CATEGORIES.map((item) => item.id), ['algeria', 'tunisia', 'news', 'sports'])
assert.ok(LIVE_TV_CHANNELS.length >= 25, 'Expected a useful curated channel catalog')
assert.equal(new Set(LIVE_TV_CHANNELS.map((item) => item.id)).size, LIVE_TV_CHANNELS.length, 'Channel IDs must be unique')
for (const channel of LIVE_TV_CHANNELS) {
  assert.ok(channel.url.startsWith('https://www.elahmad.ru/tv/'), channel.id)
  assert.ok(LIVE_TV_CATEGORIES.some((category) => category.id === channel.category), channel.id)
}

const chatBox = readFileSync(new URL('../src/components/DZChatBox.tsx', import.meta.url), 'utf8')
const css = readFileSync(new URL('../src/styles/dz-chatbox.css', import.meta.url), 'utf8')
assert.match(chatBox, /getLiveTvIntent\(text\)/, 'TV intent must be checked in the chat send flow')
assert.match(chatBox, /allowFullScreen/, 'Embedded channel player must permit fullscreen')
assert.match(chatBox, /requestFullscreen/, 'Player must expose a fullscreen action')
assert.match(chatBox, /msg\.richType === 'live-tv'/, 'Live TV card must render in chat')
assert.match(chatBox, /liveTvIntent/, 'TV requests must be handled before general tool routing')

console.log(`Live TV intent tests passed (${positive.length} positive, ${negative.length} negative, ${LIVE_TV_CHANNELS.length} channels).`)

assert.match(chatBox, /createPortal\(/, 'The player must render in a top-level floating modal')
assert.match(chatBox, /dz-live-tv-modal__close/, 'The floating player must have a close button')
assert.match(chatBox, /setPlayerOpen\(true\)/, 'Selecting a channel must open the floating player')
assert.match(chatBox, /useState\(Boolean\(initialChannel\)\)/, 'A directly requested channel must open the floating player immediately')
assert.match(chatBox, /event\.key === 'Escape'/, 'The floating player must close with Escape')
assert.match(chatBox, /target="_blank"/, 'The source fallback must open the original provider page')
assert.match(css, /\.dz-live-tv-modal\s*\{[\s\S]*position: fixed/, 'The player must use a fixed overlay')
assert.match(css, /aspect-ratio: 16 \/ 9/, 'The player must preserve a suitable video aspect ratio')
assert.match(css, /max-width: 960px/, 'The player must have a desktop width limit')
