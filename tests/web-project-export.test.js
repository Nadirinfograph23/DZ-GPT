import assert from 'node:assert/strict'
import { buildWebProjectFiles, buildWebPreviewHtml } from '../src/lib/web-project-export.js'

const html = `<!doctype html><html><head><style>body{color:red}</style><style>.card{padding:1rem}</style></head><body><main>مرحبا</main><script>window.first = true;</script><script type="module">window.second = true;</script></body></html>`
const files = buildWebProjectFiles({ htmlCode: html })
assert.match(files['index.html'], /\.\/assets\/styles\.css/, 'HTML shell must link the extracted stylesheet')
assert.match(files['index.html'], /type="module" src="\.\/assets\/module-02\.js"/, 'Module scripts must keep module semantics and their order')
assert.equal((files['index.html'].match(/assets\/styles\.css/g) || []).length, 1, 'Multiple style blocks must become one stylesheet link')
assert.match(files['assets/styles.css'], /body\{color:red\}/)
assert.match(files['assets/styles.css'], /\.card\{padding:1rem\}/)
assert.match(files['assets/script-01.js'], /window\.first = true/)
assert.match(files['assets/module-02.js'], /window\.second = true/)
assert.match(files['README.md'], /Generated with DZ AGENT/)

const provided = buildWebProjectFiles({
  htmlCode: '<!doctype html><html><head></head><body><h1>Site</h1></body></html>',
  cssCode: 'h1{color:blue}',
  jsCode: 'console.log("ready")',
  files: { 'assets/data.json': '{"ok":true}', '../outside.txt': 'blocked', '/absolute.txt': 'blocked', 'assets/../escape.js': 'blocked' },
})
assert.match(provided['index.html'], /assets\/styles\.css/)
assert.match(provided['index.html'], /assets\/script\.js/)
assert.equal(provided['assets/data.json'], '{"ok":true}')
assert.equal(provided['../outside.txt'], undefined, 'Archive paths must not escape the project root')
assert.equal(provided['/absolute.txt'], undefined, 'Absolute archive paths must be rejected')
assert.equal(provided['assets/../escape.js'], undefined, 'Parent traversal archive paths must be rejected')

console.log('Multi-file Web Builder export tests passed')


const preview = buildWebPreviewHtml({
  htmlCode: '<!doctype html><html><head><style>h1{color:red}</style></head><body><h1>Preview</h1><script>window.ready = true;</script></body></html>',
})
assert.match(preview, /<style>[\\s\\S]*h1\\{color:red\\}/, 'Preview must inline project CSS for srcDoc')
assert.match(preview, /<script>[\\s\\S]*window\\.ready = true;/, 'Preview must inline project JavaScript for srcDoc')
assert.doesNotMatch(preview, /href="\\.\\/assets\\/styles\\.css"/, 'Preview must not depend on unresolved local CSS URLs')

console.log('Web Builder preview generation tests passed')
