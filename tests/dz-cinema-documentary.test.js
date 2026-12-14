import assert from 'node:assert/strict';
import { DOCUMENTARY_CATEGORIES, DOCUMENTARY_ITEMS, DOCUMENTARY_SOURCES, searchDocumentaries } from '../src/lib/dz-cinema-documentary.js';

assert.ok(DOCUMENTARY_ITEMS.length >= 7, 'documentary catalogue should include multiple title-specific entries');
assert.equal(DOCUMENTARY_CATEGORIES.length, 6, 'documentary library must expose all six agreed categories');
assert.ok(DOCUMENTARY_SOURCES.length >= 10, 'documentary directory must include an expanded set of publisher sources');
assert.ok(DOCUMENTARY_SOURCES.some((source) => source.id === 'pbs-terra' && source.url === 'https://www.youtube.com/@pbsterra'), 'official PBS Terra source must be available for science and nature discovery');
assert.ok(DOCUMENTARY_SOURCES.some((source) => source.id === 'free-documentary-history' && source.url === 'https://www.youtube.com/@FreeDocumentaryHistory'), 'official Free Documentary History source must be available for history discovery');
assert.ok(DOCUMENTARY_SOURCES.some((source) => source.id === 'free-documentary-nature' && source.url === 'https://www.youtube.com/@FreeDocumentaryNature'), 'official Free Documentary Nature source must be available for wildlife discovery');
assert.ok(DOCUMENTARY_SOURCES.some((source) => source.id === 'free-documentary-ocean' && source.url === 'https://www.youtube.com/@FreeDocumentaryOcean'), 'official Free Documentary Ocean source must be available for marine discovery');
assert.ok(DOCUMENTARY_CATEGORIES.every((category) => category.id && category.label && Array.isArray(category.keywords)), 'each category must have an id, Arabic label and search keywords');
assert.ok(DOCUMENTARY_SOURCES.every((source) => source.url.startsWith('https://') && source.categories.length), 'every source must have an HTTPS publisher link and category mapping');
assert.ok(DOCUMENTARY_ITEMS.every((item) => DOCUMENTARY_SOURCES.some((source) => source.id === item.sourceId)), 'every specific documentary entry must resolve to a known publisher');
assert.ok(DOCUMENTARY_ITEMS.every((item) => item.categoryIds.every((id) => DOCUMENTARY_CATEGORIES.some((category) => category.id === id))), 'every documentary entry must map to known categories');
assert.ok(DOCUMENTARY_ITEMS.every((item) => item.officialUrl && new URL(item.officialUrl).hostname === 'www.youtube.com'), 'specific documentary entries must use exact publisher video URLs');
assert.ok(DOCUMENTARY_ITEMS.every((item) => item.videoId && item.thumbnailUrl?.includes(`/vi/${item.videoId}/`)), 'each documentary thumbnail must match its exact publisher video ID');
assert.equal(searchDocumentaries('حيوانات').some((item) => item.id === 'aljazeera-animal-navigation'), true);
assert.equal(searchDocumentaries('غير موجود').length, 0);
console.log('DZ CINÉMA documentary taxonomy tests passed');
