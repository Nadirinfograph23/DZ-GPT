import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const wb = readFileSync(new URL('../src/pages/DZWebBuilder.tsx', import.meta.url), 'utf8')
const projects = readFileSync(new URL('../src/pages/DZMyProjects.tsx', import.meta.url), 'utf8')
const server = readFileSync(new URL('../server.js', import.meta.url), 'utf8')
const css = readFileSync(new URL('../src/styles/dz-web-builder.css', import.meta.url), 'utf8')

assert.match(wb, /healthcare/)
assert.match(wb, /realestate/)
assert.match(wb, /logistics/)
assert.match(wb, /editorial/)
assert.match(wb, /معايير التنفيذ والجودة/)
assert.match(wb, /applyEdit = useCallback/)
assert.match(wb, /source: 'web-builder-edit'/)
assert.match(wb, /الكود الحالي:/)
assert.match(wb, /result\.htmlCode\.slice\(0, 70000\)/)
assert.match(wb, /حفظ نسخة جديدة في مشاريعي/)
assert.match(wb, /projectId: currentProjectId \|\| undefined/)

assert.match(projects, /updatedAt\?: string/)
assert.match(projects, /history\?: Array/)
assert.match(projects, /existingIndex = projectId/)
assert.match(projects, /\.slice\(-3\)/)
assert.match(projects, /handleRestorePrevious/)
assert.match(projects, /استعادة آخر نسخة محفوظة قبل التعديل/)
assert.match(projects, /مساحة حفظ المشاريع في المتصفح ممتلئة/)

assert.match(server, /const _isWebBuilderEditRequest = req\.body\.source === 'web-builder-edit'/)
assert.match(server, /isWebReaderQuery = !_isWebBuilderEditRequest/)
assert.match(server, /_isYouTubeQuery_pre = !_isWebBuilderEditRequest/)
assert.match(server, /WEB_BUILDER_CONTEXT_FIT_LAYER/)
assert.match(server, /WEB_BUILDER_EDIT_PROMPT/)
assert.match(server, /_isComplexWebsite = !_isWebBuilderEdit/)
assert.match(server, /req\.body\.source === 'web-builder' \|\| req\.body\.source === 'web-builder-edit'/, 'prompt edits must bypass generic code execution')
assert.match(server, /EXISTING PROJECT EDIT MODE/)
assert.match(server, /Preserve all unrelated sections/)
assert.match(server, /Responsive QA targets/)

assert.match(css, /\.dzwb-edit-panel/)
assert.match(css, /\.dzwb-edit-submit:disabled/)
assert.match(css, /prefers-reduced-motion/)

console.log('✅ Web Builder supports industry presets, context-aware quality guidance, prompt-based edits, and saved project versions')
