import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

const [dashboard, styles] = await Promise.all([
  readFile(new URL('../src/components/DZDashboard.tsx', import.meta.url), 'utf8'),
  readFile(new URL('../src/styles/dz-dashboard.css', import.meta.url), 'utf8'),
])

assert.match(dashboard, /const GLOBAL_LEAGUE_FILTERS = \[/)
assert.match(dashboard, /key: 'premier'.*aliases: \['الدوري الإنجليزي الممتاز'/)
assert.match(dashboard, /key: 'la-liga'.*aliases: \['الدوري الإسباني'/)
assert.match(dashboard, /key: 'champions'.*aliases: \['دوري أبطال أوروبا'/)
assert.match(dashboard, /key: 'ligue-1'.*aliases: \['الدوري الفرنسي'/)
assert.match(dashboard, /const \[selectedGlobalLeague, setSelectedGlobalLeague\] = useState\('all'\)/)
assert.match(dashboard, /onClick=\{\(\) => setSelectedGlobalLeague\(filter\.key\)\}/)
assert.match(dashboard, /aria-pressed=\{selectedGlobalLeague === filter\.key\}/)
assert.match(dashboard, /const filteredGlobalLeagues = \(globalLeagues\?\.leagues \|\| \[\]\)\.filter/)
assert.match(dashboard, /\{filteredGlobalLeagues\.map\(\(league, li\) => \(/)
assert.match(dashboard, /عرض جميع الدوريات/)
assert.match(styles, /\.dzd-league-filter-btn--active/)

console.log('Dashboard league filter tests passed (11 assertions)')
