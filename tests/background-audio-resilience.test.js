import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const backgroundPlayer = readFileSync(new URL('../src/utils/backgroundPlayer.ts', import.meta.url), 'utf8')
const miniPlayerContext = readFileSync(new URL('../src/context/MiniPlayerContext.tsx', import.meta.url), 'utf8')
const miniPlayerUi = readFileSync(new URL('../src/components/MiniPlayer.tsx', import.meta.url), 'utf8')
const dzTubePage = readFileSync(new URL('../src/pages/DZTube.tsx', import.meta.url), 'utf8')

assert.match(backgroundPlayer, /private sourceGeneration = 0/)
assert.match(backgroundPlayer, /generation !== this\.sourceGeneration \|\| this\.currentUrl !== url/)
assert.match(backgroundPlayer, /_attachHls\(url, generation\)/)
assert.match(backgroundPlayer, /this\.sourceGeneration\+\+/)
assert.match(miniPlayerContext, /setPlaying\(!backgroundPlayer\.isPaused\(\)\)/)
assert.doesNotMatch(miniPlayerContext, /wakeLock|wakeLockActive|navigator\.wakeLock/)
assert.doesNotMatch(miniPlayerUi, /wakeLockActive|mini-player-wakelock|mpf-wakelock/)
assert.doesNotMatch(dzTubePage, /showBgTip|setShowBgTip|جاري تحميل:/)

console.log('DZ Tube background audio resilience tests passed (8 assertions)')
