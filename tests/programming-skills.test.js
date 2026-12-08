import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { classifyProgrammingTask, isProgrammingTask, buildProgrammingSystemPrompt, PROGRAMMING_REFERENCE_REPOS } from '../lib/programming/skill-engine.js'
import { GITHUB_TOOLS } from '../lib/tools/github-tools.js'

assert.equal(classifyProgrammingTask('ابني تطبيق أندرويد بـ Kotlin'), 'android')
assert.equal(classifyProgrammingTask('Create a responsive website'), 'web')
assert.equal(classifyProgrammingTask('أصلح الكود الذي لا يعمل'), 'debug')
assert.equal(classifyProgrammingTask('حلل المشروع والمستودع'), 'analyze')
assert.equal(classifyProgrammingTask('أنشئ تطبيق جديد'), 'app')
assert.equal(classifyProgrammingTask('شغل الاختبارات'), 'execute')\nassert.equal(classifyProgrammingTask('أنشئ مستودع GitHub جديد'), 'repository')\nassert.equal(classifyProgrammingTask('اعرض مستودعاتي'), 'repository')
assert.equal(isProgrammingTask('ما هو موقع الجزائر؟'), false, 'A general question about a location must not enter coding mode')
assert.equal(isProgrammingTask('أخبار نشر اليوم'), false, 'A news publishing phrase must not enter coding mode')
assert.equal(isProgrammingTask('[المستودع النشط: user/repo]\\nأضف الوضع الداكن'), true, 'An active repository workspace must receive programming skills')

const androidPrompt = buildProgrammingSystemPrompt({ query: 'Build an Android app with Kotlin', githubLogin: 'test-user' })
assert.match(androidPrompt, /Authenticated GitHub account: @test-user/)
assert.match(androidPrompt, /Kotlin \+ Jetpack Compose/)
assert.match(androidPrompt, /GitHub Actions/)\nconst repositoryPrompt = buildProgrammingSystemPrompt({ query: 'Create a new GitHub repository' })\nassert.match(repositoryPrompt, /never silently reuse an existing repository/)
assert.match(androidPrompt, /Never claim an APK exists until the workflow completed/)
assert.ok(PROGRAMMING_REFERENCE_REPOS.some(repo => repo.id === 'opencode'))
assert.ok(PROGRAMMING_REFERENCE_REPOS.some(repo => repo.id === 'openhands-sdk'))
assert.ok(PROGRAMMING_REFERENCE_REPOS.some(repo => repo.id === 'aider'))
assert.equal(typeof GITHUB_TOOLS.get_workflow_artifacts, 'function', 'The agent must be able to verify APK/AAB artifacts')
assert.equal(typeof GITHUB_TOOLS.run_workflow, 'function', 'The agent must be able to dispatch user-authorized GitHub Actions workflows')

const react = readFileSync(new URL('../lib/agent-loop/react.js', import.meta.url), 'utf8')
const v5 = readFileSync(new URL('../lib/dz-v5/mount.js', import.meta.url), 'utf8')
const claude = readFileSync(new URL('../lib/agent-loop/claude-react.js', import.meta.url), 'utf8')
assert.match(react, /buildProgrammingSystemPrompt/)
assert.match(react, /shouldUseReActLoop\(query, hasGithubToken = false\)/)
assert.match(react, /hasGithubToken && isProgrammingTask\(query\)/)
assert.match(v5, /req\.githubOAuthToken/)
assert.match(v5, /shouldUseReActLoop\(query, !!resolvedToken\)/)
assert.match(v5, /const resolvedToken = req\.githubOAuthToken \|\| \(typeof github_token === 'string' \? github_token\.trim\(\) : ''\) \|\| ''/, 'User coding mode must use only the connected session or an explicitly supplied user token')
assert.doesNotMatch(react, /githubToken \|\| process\.env\.GITHUB_TOKEN/)
assert.match(claude, /buildProgrammingSystemPrompt/)
assert.match(claude, /name: 'get_tree'/)
assert.match(claude, /name: 'get_actions'/)
assert.match(claude, /name: 'get_workflow_artifacts'/)
assert.match(claude, /name: 'run_workflow'/)
assert.match(react, /run_workflow:/)

console.log('Programming skill activation and GitHub OAuth routing tests passed')
