import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const webBuilder = readFileSync(new URL('../src/pages/DZWebBuilder.tsx', import.meta.url), 'utf8')
const myProjects = readFileSync(new URL('../src/pages/DZMyProjects.tsx', import.meta.url), 'utf8')
const projectExport = readFileSync(new URL('../src/lib/web-project-export.js', import.meta.url), 'utf8')

assert.match(webBuilder, /buildUIUXSystemPrompt/, 'Web Builder must use the shared UI/UX and Arabic RTL skill')
assert.match(webBuilder, /source: 'web-builder'/, 'Web Builder requests must retain their dedicated source marker')
assert.match(webBuilder, /taskType: 'web'/, 'Web Builder must request web-specific design guidance')
assert.match(webBuilder, /allowGitHubDiscovery: false/g, 'Web Builder must explicitly disable GitHub repository discovery')
assert.doesNotMatch(webBuilder, /githubOAuthToken|\/api\/auth\/github|\/api\/dz-agent\/github\//, 'Web Builder must not depend on GitHub OAuth or GitHub APIs')
assert.match(webBuilder, /activeTab === 'code'/, 'Web Builder must retain source-code inspection')
assert.match(webBuilder, /Object\.keys\(projectCodeFiles\)\.map/, 'Web Builder code view must list every generated project file')
assert.match(webBuilder, /setSelectedCodeFile\(path\)/, 'Users must be able to inspect each generated project file')
assert.match(webBuilder, /navigator\.clipboard\.writeText\(selectedCode\)/, 'Copy action must copy the selected file rather than only HTML')
assert.match(webBuilder, /تحميل ZIP/, 'Web Builder must offer project ZIP export')
assert.match(myProjects, /localStorage\.getItem\(STORAGE_KEY\)/, 'My Projects must retain browser-local saved projects')
assert.match(myProjects, /import\('jszip'\)/, 'Saved projects must be exportable as ZIP')
assert.match(projectExport, /'index\.html': shell/, 'ZIP export helper must include the generated website entry file')
assert.match(projectExport, /output\['assets\/styles\.css'\]/, 'ZIP export helper must include extracted or supplied CSS')
assert.match(projectExport, /outputScripts\[fileName\]/, 'ZIP export helper must extract inline JavaScript into project files')
assert.match(projectExport, /safeProjectPath\(rawPath\)/, 'ZIP export helper must validate additional project paths')
assert.match(myProjects, /handleDownloadZip\(project\)/, 'Project cards must expose ZIP download')

console.log('Web Builder isolation, UI/UX skill and My Projects ZIP export tests passed')