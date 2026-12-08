const STYLE_BLOCK_RE = /<style\b[^>]*>([\s\S]*?)<\/style>/gi
const SCRIPT_BLOCK_RE = /<script\b(?![^>]*\bsrc\s*=)[^>]*>([\s\S]*?)<\/script>/gi

function safeProjectPath(value) {
  const path = String(value || '').replace(/\\/g, '/').replace(/^\.\//, '')
  if (!path || path.startsWith('/') || path.split('/').some(part => !part || part === '.' || part === '..')) return null
  if (!/^[a-zA-Z0-9._/-]+$/.test(path)) return null
  return path
}

function extractBlocks(html, regex, minLength = 0) {
  const blocks = []
  let match
  regex.lastIndex = 0
  while ((match = regex.exec(html || '')) !== null) {
    const content = (match[1] || '').trim()
    if (content.length >= minLength) blocks.push(content)
  }
  return blocks
}

export function buildWebProjectFiles({ htmlCode = '', cssCode = '', jsCode = '', files = {} } = {}) {
  const html = String(htmlCode || '')
  if (!html.trim()) throw new Error('HTML project entry is empty')

  const inlineCss = extractBlocks(html, STYLE_BLOCK_RE)
  const css = String(cssCode || '').trim() || inlineCss.join('\n\n')
  let shell = html

  if (css) {
    let replaced = false
    shell = shell.replace(STYLE_BLOCK_RE, () => {
      if (replaced) return ''
      replaced = true
      return '<link rel="stylesheet" href="./assets/styles.css">'
    })
    if (!replaced && !/href=["']\.\/assets\/styles\.css["']/.test(shell)) {
      shell = /<\/head>/i.test(shell)
        ? shell.replace(/<\/head>/i, '  <link rel="stylesheet" href="./assets/styles.css">\n</head>')
        : '<link rel="stylesheet" href="./assets/styles.css">\n' + shell
    }
  }

  const outputScripts = {}
  const scriptMatches = [...html.matchAll(new RegExp(SCRIPT_BLOCK_RE.source, 'gi'))]
  if (scriptMatches.length) {
    let scriptIndex = 0
    shell = shell.replace(SCRIPT_BLOCK_RE, (tag) => {
      const content = (tag.match(/<script\b[^>]*>([\s\S]*?)<\/script>/i)?.[1] || '').trim()
      if (content.length < 11) return tag
      scriptIndex += 1
      const openingTag = tag.match(/^<script\b[^>]*>/i)?.[0] || '<script>'
      const isModule = /\btype\s*=\s*["']module["']/i.test(openingTag)
      const fileName = `assets/${isModule ? 'module' : 'script'}-${String(scriptIndex).padStart(2, '0')}.js`
      outputScripts[fileName] = content
      return isModule
        ? `<script type="module" src="./${fileName}"></script>`
        : `<script src="./${fileName}" defer></script>`
    })
  } else if (String(jsCode || '').trim()) {
    outputScripts['assets/script.js'] = String(jsCode).trim()
    if (!/src=["']\.\/assets\/script\.js["']/.test(shell)) {
      shell = /<\/body>/i.test(shell)
        ? shell.replace(/<\/body>/i, '  <script src="./assets/script.js" defer></script>\n</body>')
        : shell + '\n<script src="./assets/script.js" defer></script>'
    }
  }

  const output = { 'index.html': shell, 'README.md': [
    '# Web project', '',
    'Created with DZ AGENT Web Builder.', '',
    '- Entry point: `index.html`',
    '- Styles: `assets/styles.css` when present',
    '- JavaScript: `assets/script.js` when present',
    '- Open `index.html` locally or deploy this folder to static hosting.',
    '- Review third-party assets, fonts and CDN dependencies before redistribution.',
    '', 'Generated with DZ AGENT',
  ].join('\n') }

  if (css) output['assets/styles.css'] = css
  Object.assign(output, outputScripts)
  if (files && typeof files === 'object' && !Array.isArray(files)) {
    for (const [rawPath, content] of Object.entries(files)) {
      const path = safeProjectPath(rawPath)
      if (!path || path === 'index.html' || path === 'README.md' || typeof content !== 'string') continue
      output[path] = content
    }
  }
  return output
}


// Build an iframe-ready preview by inlining generated local CSS and JS assets.
// This keeps the editor preview working even though srcDoc has no project folder base URL.
export function buildWebPreviewHtml(options = {}) {
  const projectFiles = buildWebProjectFiles(options)
  let html = projectFiles['index.html'] || ''
  const css = projectFiles['assets/styles.css']
  if (css) {
    const safeCss = css.replace(/<\\/style/gi, '<\\\\/style')
    const linkPattern = /<link\\b(?=[^>]*href=["']\\.\\/assets\\/styles\\.css["'])[^>]*>/i
    html = linkPattern.test(html)
      ? html.replace(linkPattern, `<style>\\n${safeCss}\\n</style>`)
      : html.replace(/<\\/head>/i, `<style>\\n${safeCss}\\n</style>\\n</head>`)
  }
  for (const [path, source] of Object.entries(projectFiles)) {
    if (!/^assets\\/(?:script|module)(?:-\\d+)?\\.js$/.test(path)) continue
    const escapedPath = path.replace(/[.*+?^${}()|[\\]\\\\]/g, '\\\\$&')
    const scriptPattern = new RegExp(`<script\\b([^>]*)src=["']\\.\\/${escapedPath}["']([^>]*)><\\/script>`, 'i')
    const match = html.match(scriptPattern)
    if (!match) continue
    const attrs = `${match[1] || ''} ${match[2] || ''}`
    const moduleAttr = /\\btype=["']module["']/i.test(attrs) ? ' type="module"' : ''
    const safeSource = String(source).replace(/<\\/script/gi, '<\\\\/script')
    html = html.replace(scriptPattern, `<script${moduleAttr}>\\n${safeSource}\\n</script>`)
  }
  return html
}
