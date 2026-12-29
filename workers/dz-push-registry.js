const FIREBASE_PROJECT_ID = 'dz-agent'
const FIREBASE_ISSUER = 'https://securetoken.google.com/' + FIREBASE_PROJECT_ID
const FIREBASE_JWKS_URL = 'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com'
let firebaseJwksCache = null
let firebaseJwksExpiry = 0

function decodeJwtPart(value) {
  const normalized = value.replace(/-/g, '+').replace(/_/g, '/')
  return JSON.parse(atob(normalized.padEnd(Math.ceil(normalized.length / 4) * 4, '=')))
}

async function getFirebaseJwks() {
  if (firebaseJwksCache && Date.now() < firebaseJwksExpiry) return firebaseJwksCache
  const response = await fetch(FIREBASE_JWKS_URL, { cf: { cacheTtl: 300, cacheEverything: true } })
  if (!response.ok) throw new Error('Firebase signing keys unavailable')
  const data = await response.json()
  if (!Array.isArray(data.keys)) throw new Error('Invalid Firebase signing keys')
  firebaseJwksCache = data.keys
  firebaseJwksExpiry = Date.now() + 5 * 60 * 1000
  return firebaseJwksCache
}

export async function verifyFirebaseIdToken(request) {
  const authorization = request.headers.get('authorization') || ''
  const match = authorization.match(/^Bearer\s+(.+)$/i)
  if (!match) throw new Error('Missing Firebase ID token')
  const token = match[1]
  if (token.length > 10000) throw new Error('Invalid Firebase ID token')
  const parts = token.split('.')
  if (parts.length !== 3) throw new Error('Invalid Firebase ID token')
  const header = decodeJwtPart(parts[0])
  const claims = decodeJwtPart(parts[1])
  if (header.alg !== 'RS256' || !header.kid) throw new Error('Unsupported Firebase token')
  const now = Math.floor(Date.now() / 1000)
  if (claims.iss !== FIREBASE_ISSUER || claims.aud !== FIREBASE_PROJECT_ID ||
      typeof claims.sub !== 'string' || !claims.sub || claims.sub.length > 128 ||
      !Number.isFinite(claims.exp) || claims.exp <= now ||
      !Number.isFinite(claims.iat) || claims.iat > now + 300 ||
      !Number.isFinite(claims.auth_time) || claims.auth_time > now + 300 ||
      claims.firebase?.sign_in_provider !== 'anonymous') {
    throw new Error('Invalid or expired Firebase identity')
  }
  const jwk = (await getFirebaseJwks()).find(key => key.kid === header.kid && key.kty === 'RSA')
  if (!jwk) {
    firebaseJwksExpiry = 0
    const refreshed = await getFirebaseJwks()
    const freshKey = refreshed.find(key => key.kid === header.kid && key.kty === 'RSA')
    if (!freshKey) throw new Error('Unknown Firebase signing key')
    await verifyFirebaseSignature(parts, freshKey, claims)
    return claims
  }
  await verifyFirebaseSignature(parts, jwk, claims)
  return claims
}

async function verifyFirebaseSignature(parts, jwk, claims) {
  const key = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify'])
  const data = new TextEncoder().encode(parts[0] + '.' + parts[1])
  const signatureText = parts[2].replace(/-/g, '+').replace(/_/g, '/')
  const signature = Uint8Array.from(atob(signatureText.padEnd(Math.ceil(signatureText.length / 4) * 4, '=')), c => c.charCodeAt(0))
  if (!await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, signature, data)) throw new Error('Firebase token signature invalid')
}

export class DZPushRegistry {
  constructor(state) {
    this.state = state
  }

  async fetch(request) {
    const url = new URL(request.url)
    if (request.method === 'POST' && url.pathname === '/register') {
      const body = await request.json().catch(() => null)
      const token = typeof body?.token === 'string' ? body.token.trim() : ''
      if (token.length < 20 || token.length > 4096) {
        return Response.json({ ok: false, error: 'invalid_fcm_token' }, { status: 400 })
      }
      await this.state.storage.put('fcm_token', token)
      await this.state.storage.put('platform', 'android')
      await this.state.storage.put('updated_at', new Date().toISOString())
      return Response.json({ ok: true })
    }
    if (request.method === 'DELETE' && url.pathname === '/register') {
      await this.state.storage.deleteAll()
      return Response.json({ ok: true })
    }
    if (request.method === 'GET' && url.pathname === '/token') {\n      const token = await this.state.storage.get('fcm_token')\n      return Response.json({ token: token || null }, { headers: { 'cache-control': 'no-store' } })\n    }\n    if (request.method === 'GET' && url.pathname === '/status') {
      const token = await this.state.storage.get('fcm_token')
      return Response.json({ registered: Boolean(token), updated_at: await this.state.storage.get('updated_at') || null })
    }
    return new Response('Not found', { status: 404 })
  }
}

export async function handleDzPushRegistration(request, env) {
  if (!env.DZ_PUSH_REGISTRY) return Response.json({ ok: false, error: 'push_storage_unavailable' }, { status: 503 })
  try {
    const claims = await verifyFirebaseIdToken(request)
    const id = env.DZ_PUSH_REGISTRY.idFromName(claims.sub)
    const stub = env.DZ_PUSH_REGISTRY.get(id)
    const path = '/register'
    if (request.method === 'POST') {
      const body = await request.json().catch(() => null)
      const token = typeof body?.token === 'string' ? body.token : ''
      return stub.fetch('https://dz-push-registry' + path, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ token }),
      })
    }
    if (request.method === 'DELETE') return stub.fetch('https://dz-push-registry/register', { method: 'DELETE' })
    return new Response('Method not allowed', { status: 405, headers: { allow: 'POST, DELETE' } })
  } catch (error) {
    return Response.json({ ok: false, error: 'unauthorized', message: error?.message || 'Invalid identity' }, {
      status: 401, headers: { 'cache-control': 'no-store' },
    })
  }
}
