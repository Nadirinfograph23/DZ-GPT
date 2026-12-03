import assert from 'node:assert/strict'
import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const skillsDir = path.join(root, 'skills')
const registry = JSON.parse(readFileSync(path.join(root, 'skills.sh.json'), 'utf8'))
const expected = [
  'dz-agent-guardrails',
  'cloudflare-worker-review',
  'evidence-first-research',
  'frontend-quality',
  'regression-testing',
]

for (const name of expected) {
  const file = path.join(skillsDir, name, 'SKILL.md')
  assert.ok(existsSync(file), name + ': SKILL.md must exist')
  const source = readFileSync(file, 'utf8')
  const frontmatter = source.match(/^---\r?\n([\s\S]*?)\r?\n---/)

  assert.ok(frontmatter, name + ': SKILL.md must begin with YAML frontmatter')
  assert.match(frontmatter[1], new RegExp('^name: ' + name + '$', 'm'))
  assert.match(frontmatter[1], /^description: .+/m)
  assert.match(source, /development-time|development guidance|not a runtime prompt|does not replace/i,
    name + ': must clarify its non-runtime/development-only role')
}

const curatedDirectories = readdirSync(skillsDir, { withFileTypes: true })
  .filter(entry => entry.isDirectory() && expected.includes(entry.name))
  .map(entry => entry.name)
  .sort()
assert.deepEqual(curatedDirectories, [...expected].sort(), 'all curated skill directories must exist exactly once')

const listed = registry.groupings.flatMap(group => group.skills || []).sort()
assert.deepEqual(listed, [...expected].sort(), 'skills.sh registry must list every curated skill exactly once')
assert.equal(new Set(listed).size, listed.length, 'skills.sh registry must not contain duplicates')

const packageJson = JSON.parse(readFileSync(path.join(root, 'package.json'), 'utf8'))
assert.equal(packageJson.engines?.node, '20.x', 'skills pack must not change the project Node runtime')
assert.ok(!packageJson.dependencies?.skills && !packageJson.devDependencies?.skills,
  'skills pack must not add a runtime skills dependency')

console.log('✓ curated Agent Skills metadata, registry, allowlist, and runtime-safety checks passed')
