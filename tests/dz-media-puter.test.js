import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const page = readFileSync(new URL('../src/pages/DZMediaStudio.tsx', import.meta.url), 'utf8')
const styles = readFileSync(new URL('../src/styles/dz-media-studio.css', import.meta.url), 'utf8')

assert.match(page, /puter\.ai!\.txt2img|puter\.ai\.txt2img/)
assert.match(page, /https:\/\/js\.puter\.com\/v2\//)
assert.match(page, /window\.confirm\(/, 'users must confirm possible Puter usage charges')
for (const model of ['google/gemini-3-pro-image', 'openai/gpt-image-2.6-flare', 'x-ai/grok-imagine-image-2.0', 'black-forest-labs/flux-2-pro', 'ideogram-ai/ideogram-4-5', 'seedream-4-5-251128', 'black-forest-labs/flux-2-klein-9b-base']) assert.ok(page.includes(model), `missing model ${model}`)
for (const legacy of ["id: 'auto'", "id: 'turbo'", "id: 'flux-realism'", "id: 'perchance'", "id: 'raphael'", "id: 'freeforai'", "id: 'horde'"]) assert.ok(!page.includes(legacy), `legacy generator model remains visible: ${legacy}`)
assert.match(page, /min=\"256\" max=\"3840\"/)
assert.match(page, /value=\{width\}/)
assert.match(page, /value=\{height\}/)
assert.match(page, /quality/)
assert.doesNotMatch(page, /fetch\\(['\"]\\/api\\/chatimg\\/generate/)
assert.doesNotMatch(page, /\\/api\\/dz-media\\/providers\\/generate/)
assert.match(styles, /Higgsfield-inspired DZ Media generator workspace/)
assert.match(styles, /#e9ff64/)

console.log('DZ Media Puter image generation tests passed.')