import { buildWebProjectFiles } from './web-project-export.js'

/**
 * Build an iframe-ready preview by inlining the generated local CSS and JS.
 * The exported archive keeps separate files; only the preview is inlined.
 */
export function buildWebPreviewHtml(options: {
  htmlCode: string
  cssCode?: string
  jsCode?: string
  files?: Record<string, string>
}): string {
  const projectFiles = buildWebProjectFiles(options)
  let html = projectFiles['index.html'] || ''
  const css = projectFiles['assets/styles.css']
  if (css) {
    const safeCss = css.replace(/<\/style/gi, '<\\/style')
    const linkPattern = /<link\b(?=[^>]*href=["']\.\/assets\/styles\.css["'])[^>]*>/i
    html = linkPattern.test(html)
      ? html.replace(linkPattern, '<style>\n' + safeCss + '\n</style>')
      : html.replace(/<\/head>/i, '<style>\n' + safeCss + '\n</style>\n</head>')
  }

  for (const [path, source] of Object.entries(projectFiles)) {
    if (!/^assets\/(?:script|module)(?:-\d+)?\.js$/.test(path)) continue
    const escapedPath = path.replace(/[.*+?^${}()|[\\]\\\\]/g, '\\\\$&')
    const scriptPattern = new RegExp(
      `<script\\\\b([^>]*)src=["']\\\\.\\\\/${escapedPath}["']([^>]*)><\\\\/script>`,
      'i',
    )
    const match = html.match(scriptPattern)
    if (!match) continue
    const attrs = (match[1] || '') + ' ' + (match[2] || '')
    const moduleAttr = /\btype=["']module["']/i.test(attrs) ? ' type="module"' : ''
    const safeSource = String(source).replace(/<\/script/gi, '<\\/script')
    html = html.replace(scriptPattern, '<script' + moduleAttr + '>\n' + safeSource + '\n</script>')
  }
  return html
}
