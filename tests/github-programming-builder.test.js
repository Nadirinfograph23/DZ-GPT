import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const server = readFileSync(new URL('../server.js', import.meta.url), 'utf8')
const ui = readFileSync(new URL('../src/pages/DZAgentGitHub.tsx', import.meta.url), 'utf8')
const styles = readFileSync(new URL('../src/styles/dz-agent-github.css', import.meta.url), 'utf8')
const githubRoutes = readFileSync(new URL('../routes/github.js', import.meta.url), 'utf8')

const buildStart = server.indexOf("app.post('/api/dz-agent/github/agent-build'")
const androidStart = server.indexOf("app.post('/api/dz-agent/android/build'")
assert.ok(buildStart >= 0 && androidStart > buildStart, 'Expected GitHub builder and Android build routes')
const buildRoute = server.slice(buildStart, androidStart)
const androidRoute = server.slice(androidStart, server.indexOf('// ===== AGENT EDIT', androidStart))

assert.match(buildRoute, /req\.githubOAuthToken/, 'Website builder must use the connected OAuth identity')
assert.doesNotMatch(buildRoute, /resolveGitHubToken/, 'Website builder must never fall back to the developer token')
assert.match(buildRoute, /permissions\?\.push/, 'Existing repositories must require write permission')
assert.match(buildRoute, /refs\/heads\/\$\{targetBranch\}/, 'Existing repository changes must use a new branch')
assert.match(buildRoute, /\/pulls/, 'Existing repository changes must be submitted as a PR')
assert.match(buildRoute, /existingRepository \? 'propose project update'/, 'Existing repo writes must be identified separately')
assert.match(buildRoute, /buildManifest/, 'The static builder must reject non-static project manifests')
assert.match(buildRoute, /!existingRepository \? \[\{/, 'Existing README files must not be overwritten')
assert.doesNotMatch(buildRoute, /api\.vercel\.com\/v13\/deployments/, 'Building a user site must not trigger DZ Agent Vercel production')
assert.match(androidRoute, /req\.githubOAuthToken/, 'Android builder must use the connected OAuth identity')
assert.doesNotMatch(androidRoute, /resolveGitHubToken/, 'Android builder must never fall back to the developer token')
assert.match(androidRoute, /const repoOwner = \(await authRes\.json\(\)\)\.login/, 'Android repositories must belong to the connected user')
assert.match(androidRoute, /لن أكتب فوق مشروع موجود/, 'Android builder must not overwrite an existing repository')

assert.match(githubRoutes, /router\.get\('\/dz-agent\/github\/oauth-status'/, 'A user-scoped OAuth status endpoint must exist')
assert.match(githubRoutes, /router\.get\('\/dz-agent\/github\/oauth-repos'/, 'A user-scoped repository listing endpoint must exist')
assert.match(ui, /\/api\/dz-agent\/github\/oauth-status/, 'Builder must verify the user's OAuth session')
assert.match(ui, /\/api\/dz-agent\/github\/oauth-repos/, 'Builder must fetch only the connected user's repositories')
assert.match(ui, /repoFullName: selectedRepo/, 'Builder must pass the selected repository to the server')
assert.match(ui, /dzgh-repository-select/, 'Builder must expose a repository selector')
assert.match(ui, /href="\/api\/auth\/github"/, 'Builder must offer a GitHub OAuth connection action')
assert.match(ui, /result\.prUrl/, 'Builder must show PR review links')
assert.match(styles, /\.dzgh-repo-select/, 'Repository selector must be styled')

console.log('GitHub repository selection and safe-build tests passed')
