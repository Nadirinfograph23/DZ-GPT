import assert from 'node:assert/strict'
import { parse365ScoresStandings } from '../lib/dz-dashboard-data.js'

const markdown = `
|  |  |  | P | F:A | +/- | PTS | W | D | L | Form |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | JS Kabylie | 10 | 14:4 | 10 | 21 | 6 | 3 | 1 | DWDWW |
| 2 | CR Belouizdad | 9 | 13:8 | 5 | 20 | 6 | 2 | 1 | LWWDW |
| 3 | MC Oran | 9 | 8:3 | 5 | 18 | 5 | 3 | 1 | WLDDW |
`
const standings = parse365ScoresStandings(markdown)
assert.equal(standings.length, 3)
assert.deepEqual(standings[0], { rank: 1, team: 'JS Kabylie', played: 10, wins: 6, draws: 3, losses: 1, points: 21 })
assert.equal(standings[1].points, 20)
assert.equal(standings[2].team, 'MC Oran')
assert.deepEqual(parse365ScoresStandings('No table available'), [])
console.log('Dashboard data parser tests passed (5 assertions)')
