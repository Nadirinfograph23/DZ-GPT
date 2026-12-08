import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const server = readFileSync(new URL('../server.js', import.meta.url), 'utf8')
const ui = readFileSync(new URL('../src/pages/DZAgentGitHub.tsx', import.meta.url), 'utf8')
const styles = readFileSync(new URL('../src/styles/dz-agent-github.css', import.meta.url), 'utf8')
const githubRoutes = readFileSync(new URL('../routes/github.js', import.meta.url), 'utf8')
const programmingSkills = readFileSync(new URL('../lib/programming/skill-engine.js', import.meta.url), 'utf8')
const githubTools = readFileSync(new URL('../lib/tools/github-tools.js', import.meta.url), 'utf8')
const agentModeBar = readFileSync(new URL('../src/components/AgentModeBar.tsx', import.meta.url), 'utf8')
const chatBox = readFileSync(new URL('../src/components/DZChatBox.tsx', import.meta.url), 'utf8')

const buildStart = server.indexOf("app.post('/api/dz-agent/github/agent-build'")
const androidStart = server.indexOf("app.post('/api/dz-agent/android/build'")
assert.ok(buildStart >= 0 && androidStart > buildStart, 'Expected GitHub builder and Android build routes')
const buildRoute = server.slice(buildStart, androidStart)
const androidRoute = server.slice(androidStart, server.indexOf('// ===== AGENT EDIT', androidStart))

assert.match(buildRoute, /req\.githubOAuthToken/, 'Website builder must use the connected OAuth identity')
assert.match(server, /shouldUseReActLoop\(lastUserMessage, !!githubToken\)/, 'Main DZ Agent chat must activate coding mode when GitHub is connected')
assert.match(server, /\(!!githubToken && _isAgentMode\)/, 'Selected repository workspace must activate the coding agent')
assert.ok(server.includes("const reactQuery = [currentRepo ? `[المستودع النشط: ${currentRepo}]` : ''"), 'Selected repository must be passed into the coding agent context')
assert.match(server, /const githubToken = req\.githubOAuthToken \|\| sanitizeString\(req\.body\.githubToken \|\| '', 300\)/, "Main chat must prefer the user's OAuth session")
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
assert.equal(server.split("const githubToken = req.githubOAuthToken || (rawToken ? sanitizeString(String(rawToken), 300) : '')").length - 1, 2, "Both ReAct streaming endpoints must use the user's OAuth session")

assert.match(githubRoutes, /router\.get\('\/dz-agent\/github\/oauth-status'/, 'A user-scoped OAuth status endpoint must exist')
assert.match(githubRoutes, /scope:'repo read:user workflow'/, 'OAuth must request workflow permission for creating Android build workflows')
assert.match(githubRoutes, /scope:'repo read:user workflow offline_access'/, 'OAuth must request refresh-token support for expiring GitHub sessions')
assert.match(githubRoutes, /function decryptOAuthSession/, 'Encrypted OAuth sessions must be decoded')
assert.match(githubRoutes, /return \{accessToken:plain,legacy:true\}/, 'Previously encrypted raw-token cookies must remain compatible')
assert.match(githubRoutes, /grant_type:'refresh_token'/, 'Expired OAuth access tokens must use GitHub refresh-token grant')
assert.match(githubRoutes, /session\.expiresAt-Date\.now\(\)>5\*60\*1000/, 'OAuth refresh must happen before access-token expiry')
assert.match(githubRoutes, /refresh_token_expires_in/, 'Rotating refresh-token expiry must be persisted')
assert.match(githubRoutes, /encryptOAuthToken\(session\)/, 'Refreshed token pairs must be encrypted before cookie renewal')
assert.match(githubRoutes, /if\(session\.expiresAt&&session\.expiresAt<=Date\.now\(\)\)return next\(\)/, 'Expired access tokens must not be passed to GitHub API handlers')
assert.match(githubRoutes, /if\(refreshed\.invalid\)return next\(\)/, 'A concurrent refresh race must not clear a cookie rotated by another request')
assert.match(programmingSkills, /autonomously create project files, edit existing files, create feature branches/, 'Programming mode must permit requested repository creation and edits')
assert.match(programmingSkills, /trigger the selected repository's GitHub Actions workflows/, 'Programming mode must execute builds and tests through GitHub Actions')
assert.match(programmingSkills, /never switch silently to the developer's token/, 'Programming mode must never use developer credentials as a fallback')
assert.match(githubTools, /if \(!token\) return \{ error: 'Connect your own GitHub account/, 'GitHub tool execution must require the connected user's token')
assert.doesNotMatch(githubTools, /getIntegrationSecret|token \|\| getToken\(\)/, 'GitHub coding tools must not silently fall back to the developer token')
assert.match(githubTools, /async function requireFeatureBranch/, 'Repository writes must validate the target branch')
assert.match(githubTools, /Direct edits to the default branch are disabled/, 'Agent tools must prevent direct edits to the default branch')
assert.doesNotMatch(githubTools.slice(githubTools.indexOf('export const GITHUB_TOOLS'), githubTools.indexOf('export async function executeGithubTool')), /delete_branch/, 'Destructive branch deletion must not be exposed to the autonomous coding agent')
assert.match(programmingSkills, /execute:\s*\//, 'Run/build requests must activate programming mode')
assert.match(programmingSkills, /app:\s*\//, 'Generic application creation requests must activate programming mode')
assert.match(githubRoutes, /workflowScope: grantedScopes\.includes\('workflow'\)/, 'OAuth status must report whether workflow permission was actually granted')
assert.match(githubRoutes, /tokenRefreshEnabled: !!req\.githubOAuthSession\?\.refreshToken/, 'OAuth status must report refresh support without exposing tokens')
assert.match(ui, /tokenRefreshEnabled/, 'Builder must track OAuth refresh readiness')
assert.match(ui, /!githubStatus\.workflowScope/, 'Builder must explain when GitHub Actions workflow permission is missing')
assert.match(ui, /منح الصلاحية المطلوبة/, 'Builder must offer a safe re-authorization link for the missing workflow permission')
assert.match(githubRoutes, /router\.get\('\/dz-agent\/github\/status', async \(req, res\) => \{\s+const token = req\.githubOAuthToken/, 'Main chat GitHub status must show the OAuth user, not the developer account')
assert.doesNotMatch(githubRoutes.slice(githubRoutes.indexOf("router.get('/dz-agent/github/status'"), githubRoutes.indexOf("router.get('/dz-agent/github/agent-status'")), /process\.env\.GITHUB_TOKEN/)
assert.match(chatBox, /fetch\('\/api\/dz-agent\/github\/status'\)/, 'Main chat must refresh the authenticated GitHub user on mount')
assert.match(chatBox, /if \(ANDROID_RE\.test\(text\) && !\(agentMode\.active && agentMode\.selectedRepo\)\)/, 'Android requests in an existing repo must use the repository-aware coding agent')
assert.match(githubRoutes, /router\.get\('\/dz-agent\/github\/oauth-repos'/, 'A user-scoped repository listing endpoint must exist')
const createRepoStart = server.indexOf("app.post('/api/dz-agent/github/create-repo-full'")
const deployExistingStart = server.indexOf("app.post('/api/dz-agent/github/pages/deploy-existing-stream'")
const createRepoEnd = server.indexOf("app.post(", createRepoStart + 30)
const createRepoRoute = server.slice(createRepoStart, createRepoEnd)
const deployExistingEnd = server.indexOf("app.post(", deployExistingStart + 30)
const deployExistingRoute = server.slice(deployExistingStart, deployExistingEnd)
assert.match(createRepoRoute, /req\.githubOAuthToken/, "New repositories must be created under the user's OAuth account")
assert.doesNotMatch(createRepoRoute, /process\.env\.GITHUB_TOKEN/, 'New repository creation must not use the developer token')
assert.match(createRepoRoute, /res\.status\(409\)/, 'Creating a duplicate repo must fail rather than reuse and overwrite it')
assert.doesNotMatch(createRepoRoute, /repoReused/, 'Existing repositories must never be silently reused')
assert.match(deployExistingRoute, /req\.githubOAuthToken/, "Pages deployment must use the user's OAuth session")
assert.doesNotMatch(deployExistingRoute, /process\.env\.GITHUB_TOKEN/, 'Pages deployment must not use the developer token')
assert.match(agentModeBar, /\/api\/dz-agent\/github\/oauth-repos/, "Main Agent Mode must load the connected user's repository list")
assert.match(agentModeBar, /return_to=%2Fdz-agent/, 'Main Agent Mode OAuth must return to the main chat')
assert.match(githubRoutes, /OAUTH_RETURN_COOKIE/)
assert.match(githubRoutes, /requestedReturn === '\/dz-agent\/github'/, 'OAuth return targets must be restricted to internal DZ Agent pages')
assert.match(ui, /\/api\/dz-agent\/github\/oauth-status/, "Builder must verify the user's OAuth session")
assert.match(ui, /\/api\/dz-agent\/github\/oauth-repos/, "Builder must fetch only the connected user's repositories")
assert.match(ui, /repoFullName: selectedRepo/, 'Builder must pass the selected repository to the server')
assert.match(ui, /dzgh-repository-select/, 'Builder must expose a repository selector')
assert.match(ui, /href="\/api\/auth\/github\?return_to=%2Fdz-agent%2Fgithub"/, 'Builder must offer a GitHub OAuth connection action')
assert.match(ui, /result\.prUrl/, 'Builder must show PR review links')
assert.match(styles, /\.dzgh-repo-select/, 'Repository selector must be styled')


const { encryptOAuthToken, decryptOAuthSession, refreshOAuthSession } = await import('../routes/github.js')
const { executeGithubTool } = await import('../lib/tools/github-tools.js')
assert.match((await executeGithubTool('get_auth_user')).error, /Connect your own GitHub account/, 'Agent must refuse GitHub actions without the connected user's token')
const previousSecret = process.env.GITHUB_OAUTH_COOKIE_SECRET
const previousClientId = process.env.GITHUB_CLIENT_ID
const previousClientSecret = process.env.GITHUB_CLIENT_SECRET
const previousFetch = globalThis.fetch
process.env.GITHUB_OAUTH_COOKIE_SECRET = 'programming-agent-oauth-test-secret'
process.env.GITHUB_CLIENT_ID = 'test-client-id'
process.env.GITHUB_CLIENT_SECRET = 'test-client-secret'
const legacyCookie = encryptOAuthToken('legacy-access-token')
assert.equal(decryptOAuthSession(legacyCookie)?.accessToken, 'legacy-access-token', 'Legacy encrypted access-token cookies must remain readable')
const sessionCookie = encryptOAuthToken({ version: 2, accessToken: 'new-access', refreshToken: 'new-refresh' })
assert.deepEqual(decryptOAuthSession(sessionCookie), { version: 2, accessToken: 'new-access', refreshToken: 'new-refresh' }, 'Encrypted OAuth session objects must round-trip')
globalThis.fetch = async (url) => {
  assert.equal(url, 'https://api.github.com/repos/test-owner/test-repo')
  return new Response(JSON.stringify({ default_branch: 'main' }), { status: 200, headers: { 'Content-Type': 'application/json' } })
}
const protectedWrite = await executeGithubTool('push_file', { repo: 'test-owner/test-repo', path: 'README.md', content: 'test', token: 'user-token' })
assert.match(protectedWrite.error, /Direct edits to the default branch are disabled/, 'File writes must be blocked on the default branch')
let refreshRequestSeen = false
globalThis.fetch = async (url, init) => {
  assert.equal(url, 'https://github.com/login/oauth/access_token')
  const params = new URLSearchParams(init.body)
  assert.equal(params.get('grant_type'), 'refresh_token')
  assert.equal(params.get('refresh_token'), 'old-refresh')
  refreshRequestSeen = true
  return new Response(JSON.stringify({ access_token: 'rotated-access', refresh_token: 'rotated-refresh', expires_in: 28800, refresh_token_expires_in: 15897600, scope: 'repo,read:user,workflow' }), { status: 200, headers: { 'Content-Type': 'application/json' } })
}
const refreshedSession = await refreshOAuthSession({ version: 2, accessToken: 'old-access', refreshToken: 'old-refresh', expiresAt: Date.now() + 1000 })
assert.equal(refreshRequestSeen, true, 'Refresh helper must call GitHub with the refresh token')
assert.equal(refreshedSession.refreshed, true)
assert.equal(refreshedSession.session.accessToken, 'rotated-access')
assert.equal(refreshedSession.session.refreshToken, 'rotated-refresh', 'Rotated refresh token must replace the old token')
if (previousSecret === undefined) delete process.env.GITHUB_OAUTH_COOKIE_SECRET; else process.env.GITHUB_OAUTH_COOKIE_SECRET = previousSecret
if (previousClientId === undefined) delete process.env.GITHUB_CLIENT_ID; else process.env.GITHUB_CLIENT_ID = previousClientId
if (previousClientSecret === undefined) delete process.env.GITHUB_CLIENT_SECRET; else process.env.GITHUB_CLIENT_SECRET = previousClientSecret
globalThis.fetch = previousFetch

console.log('GitHub repository selection, OAuth refresh and safe-execution tests passed')
