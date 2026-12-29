import assert from 'node:assert/strict'
import { generateKeyPairSync, sign } from 'node:crypto'
import { verifyFirebaseIdToken } from '../workers/dz-push-registry.js'

const base64url = value => Buffer.from(value).toString('base64url')
const now = Math.floor(Date.now() / 1000)
const { privateKey, publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048 })
const publicJwk = publicKey.export({ format: 'jwk' })
publicJwk.kid = 'rotated-test-key'
publicJwk.kty = 'RSA'
publicJwk.alg = 'RS256'
publicJwk.use = 'sig'

const header = base64url(JSON.stringify({ alg: 'RS256', typ: 'JWT', kid: publicJwk.kid }))
const claims = {
  iss: 'https://securetoken.google.com/dz-agent',
  aud: 'dz-agent',
  sub: 'anonymous-test-user',
  iat: now,
  exp: now + 3600,
  auth_time: now,
  firebase: { sign_in_provider: 'anonymous' },
}
const payload = base64url(JSON.stringify(claims))
const signingInput = header + '.' + payload
const signature = sign('RSA-SHA256', Buffer.from(signingInput), privateKey).toString('base64url')
const token = signingInput + '.' + signature

const originalFetch = globalThis.fetch
let fetchCount = 0
globalThis.fetch = async () => {
  fetchCount += 1
  // Simulate a cached JWKS that does not yet contain the newly rotated key.
  return Response.json({ keys: fetchCount === 1 ? [{ kid: 'previous-key', kty: 'RSA' }] : [publicJwk] })
}

try {
  const verified = await verifyFirebaseIdToken(new Request('https://dzagent.app/api/dz-agent/push/register', {
    method: 'POST',
    headers: { authorization: 'Bearer ' + token },
  }))
  assert.equal(verified.sub, claims.sub, 'rotated-key verification must return the verified Firebase claims')
  assert.equal(fetchCount, 2, 'unknown key id must trigger a fresh JWKS fetch')
  console.log('Firebase push token verification: signing-key rotation regression passed')
} finally {
  globalThis.fetch = originalFetch
}
