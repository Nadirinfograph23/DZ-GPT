import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createServerVersionKey, hasClientCommitMismatch, normalizeCommitSha, shouldShowUpdate } from '../src/lib/version-check-state.js'

const older = '1111111111111111111111111111111111111111'
const current = '2222222222222222222222222222222222222222'
const deploy = '2026-10-11T09:00:00.000Z'

assert.equal(normalizeCommitSha(current.toUpperCase()), current)
assert.equal(normalizeCommitSha('22222222'), '')
assert.equal(hasClientCommitMismatch(older, current), true)
assert.equal(hasClientCommitMismatch(current.toUpperCase(), current), false)
assert.equal(hasClientCommitMismatch('unknown', current), false)

// First visit with matching bundle is quiet.
assert.equal(shouldShowUpdate({ deployTs: deploy, clientCommit: current, serverCommit: current }), false)
// Lost/empty storage cannot hide an old open bundle.
assert.equal(shouldShowUpdate({ deployTs: deploy, clientCommit: older, serverCommit: current }), true)
// SHA comparison catches stale bundles even when the stored deploy timestamp matches.
assert.equal(shouldShowUpdate({ storedDeployTs: deploy, deployTs: deploy, clientCommit: older, serverCommit: current }), true)
// Explicitly dismissing this exact server version suppresses repeat prompts.
assert.equal(shouldShowUpdate({ deployTs: deploy, clientCommit: older, serverCommit: current, dismissedVersionKey: createServerVersionKey(deploy, current) }), false)
// A new deploy is still announced when client and server share the same commit.
assert.equal(shouldShowUpdate({ storedDeployTs: '2026-10-10T09:00:00.000Z', deployTs: deploy, clientCommit: current, serverCommit: current }), true)
// A new deployment fingerprint is not hidden by dismissing a previous one.
assert.equal(shouldShowUpdate({ storedDeployTs: '2026-10-10T09:00:00.000Z', deployTs: deploy, clientCommit: older, serverCommit: current, dismissedVersionKey: createServerVersionKey('2026-10-10T09:00:00.000Z', current) }), true)
// Without server SHA, preserve timestamp behavior without inventing a mismatch.
assert.equal(shouldShowUpdate({ deployTs: deploy, clientCommit: older, serverCommit: '', dismissedVersionKey: null }), false)

const wranglerConfig = readFileSync(new URL('../wrangler.toml', import.meta.url), 'utf8');
assert.match(wranglerConfig, /run_worker_first = \["\/api\/\*", "\/ws\/\*", "\/version\.json"\]/,
  'the exact /version.json route must invoke the Worker before static asset matching');
const workerEntry = readFileSync(new URL('../workers/entry.js', import.meta.url), 'utf8');
const versionRoutePosition = workerEntry.indexOf("if ((url.pathname === '/api/version' || url.pathname === '/version.json')");
const staticFallbackPosition = workerEntry.indexOf('if (!isApiOrWebSocketPath)');
assert.ok(versionRoutePosition >= 0 && versionRoutePosition < staticFallbackPosition,
  'version endpoints must be handled before the static-asset fallback can return the SPA shell');
const deployWorkflow = readFileSync(new URL('../.github/workflows/deploy-cloudflare-worker.yml', import.meta.url), 'utf8');
assert.match(deployWorkflow, /dist\/\.assetsignore/,
  'deployment must exclude the stale static version marker so the Worker can serve generated build info');

console.log('Version checker state tests passed (12 assertions)')
