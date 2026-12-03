import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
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
  const source = readFileSync(file, 'utf8')
  const frontmatter = source.match(/^---\\r?\\n([\\s\\S]*?)\\r?\\n---/)

  assert.ok(frontmatter, name + ': SKILL.md must begin with YAML frontmatter')
  assert.match(frontmatter[1], new RegExp('^name: ' + name + '$', 'm'))
  assert.match(frontmatter[1], /^description: .+/m)
  assert.match(source, /development-time|development guidance|not a runtime prompt|does not replace/i,
    name + ': must clarify its non-runtime/development-only role')
}

const actualDirectories = readdirSync(skillsDir, { withFileTypes: true })
  .filter(entry => entry.isDirectory() && readmeSkillExists(skillsDir, entry.name))
  .map(entry => entry.name)
  .sort()
assert.deepEqual(actualDirectories, [...expected].sort(), 'curated skill directories must match the reviewed allowlist')

const listed = registry.groupings.flatMap(group => group.skills || []).sort()
assert.deepEqual(listed, [...expected].sort(), 'skills.sh registry must list every curated skill exactly once')
assert.equal(new Set(listed).size, listed.length, 'skills.sh registry must not contain duplicates')

const packageJson = JSON.parse(readFileSync(path.join(root, 'package.json'), 'utf8'))
assert.equal(packageJson.engines?.node, '20.x', 'skills pack must not change the project Node runtime')
assert.ok(!packageJson.dependencies?.skills && !packageJson.devDependencies?.skills,
  'skills pack must not add a runtime skills dependency')

function readmeSkillExists(base, name) {
  return path.isfile
    ? path.isfile(path.join(base, name, 'SKILL.md'))
    : (() => { try { readFileSync(path.join(base, name, 'SKILL.md')); return true } catch { return false } })()
}

console.log('✓ curated Agent Skills metadata, registry, allowlist, and runtime-safety checks passed')
