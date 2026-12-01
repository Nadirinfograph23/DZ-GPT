import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..')
const api=fs.readFileSync(path.join(root,'api/index.js'),'utf8')
const worker=fs.readFileSync(path.join(root,'workers/entry.js'),'utf8')
const model=fs.readFileSync(path.join(root,'services/algerian-tts/app.py'),'utf8')
const docker=fs.readFileSync(path.join(root,'services/algerian-tts/Dockerfile'),'utf8')
assert.match(api,/ALGERIAN_TTS_URL/)
assert.match(api,/EL-HARRACHI-Lite\/rawi/)
assert.match(api,/using Edge fallback/)
assert.match(worker,/url\.pathname === '\/api\/tts\/edge'/)
assert.match(worker,/ALGERIAN_TTS_URL/)
assert.match(worker,/speaker: 'rawi'/)
assert.match(model,/KPipeline\(lang_code="a",model=MODEL\)/)
assert.match(model,/speed=0\.88/)
assert.match(model,/rawi\.pt/)
assert.match(docker,/download\.pytorch\.org\/whl\/cpu/)
console.log('Algerian TTS optional service wiring tests passed.')
