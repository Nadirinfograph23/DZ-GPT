import assert from 'node:assert/strict';
import fs from 'node:fs';
import { DZ_3D_GAMES, DZ_3D_CATEGORIES } from '../src/lib/dz-3d-games.js';

assert.ok(DZ_3D_GAMES.length >= 20, 'the browser game library should start with a meaningful curated catalogue');
assert.equal(new Set(DZ_3D_GAMES.map((game) => game.id)).size, DZ_3D_GAMES.length, 'game IDs must be unique');
assert.ok(DZ_3D_GAMES.every((game) => /^https:\/\//.test(game.url)), 'every game must have a secure direct browser URL');
assert.ok(DZ_3D_GAMES.every((game) => game.title && game.description && game.gradient), 'every game needs complete display metadata');
assert.ok(DZ_3D_GAMES.some((game) => game.id === 'ghostrun-arcade' && game.url.startsWith('https://kdcyberdude.github.io/ghostrun-arcade/')), 'GhostRun Arcade must be included');
assert.ok(DZ_3D_GAMES.some((game) => game.aiBuilt && game.aiLabel), 'the catalogue should identify AI-created games');
assert.ok(DZ_3D_CATEGORIES.some((category) => category.id === 'racing') && DZ_3D_CATEGORIES.some((category) => category.id === 'horror'), 'expected game categories should exist');

const page = fs.readFileSync(new URL('../src/pages/DZ3DG.tsx', import.meta.url), 'utf8');
const routes = fs.readFileSync(new URL('../src/main.tsx', import.meta.url), 'utf8');
const home = fs.readFileSync(new URL('../src/pages/DZHome.tsx', import.meta.url), 'utf8');
assert.match(page, /target="_blank"/, 'games should open at their original browser destinations');
assert.match(page, /DZ_3D_CATEGORIES/, 'page should render data-driven categories');
assert.match(routes, /path="\/dz-3d-g"/, 'the new page route should be registered');
assert.match(home, /DZ 3D G/, 'the home page should expose the new section');
console.log('DZ 3D G browser game library tests passed');
