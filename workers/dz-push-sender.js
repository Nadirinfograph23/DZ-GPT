const FIREBASE_SCOPE = 'https://www.googleapis.com/auth/firebase.messaging'
const DEFAULT_TOKEN_URI = 'https://oauth2.googleapis.com/token'

function base64Url(bytes) {
  const binary = typeof bytes === 'string'
    ? bytes
    : String.fromCharCode(...new Uint8Array(bytes))
  return btoa(binary).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_')
}

function pemToArrayBuffer(pem) {
  const normalized = String(pem || '').replace(/-----BEGIN PRIVATE KEY-----|-----END PRIVATE KEY-----|\s/g, '')
  if (!normalized) throw new Error('Invalid service account private key')
  const binary = atob(normalized)
  const bytes = Uint8Array.from(binary, char => char.charCodeAt(0))
  return bytes.buffer
}

async function createGoogleAccessToken(serviceAccount, fetchImpl = fetch) {
  if (!serviceAccount?.client_email || !serviceAccount?.private_key) {
    throw new Error('Firebase service account is incomplete')
  }
  const tokenUri = serviceAccount.token_uri || DEFAULT_TOKEN_URI
  if (tokenUri !== DEFAULT_TOKEN_URI) throw new Error('Unsupported Google OAuth token endpoint')
  const now = Math.floor(Date.now() / 1000)
  const header = base64Url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }))
  const claims = base64Url(JSON.stringify({
    iss: serviceAccount.client_email,
    scope: FIREBASE_SCOPE,
    aud: tokenUri,
    iat: now,
    exp: now + 3600,
  }))
  const unsigned = header + '.' + claims
  const key = await crypto.subtle.importKey(
    'pkcs8',
    pemToArrayBuffer(serviceAccount.private_key),
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
    false,
    ['sign'],
  )
  const signature = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, new TextEncoder().encode(unsigned))
  const assertion = unsigned + '.' + base64Url(signature)
  const response = await fetchImpl(tokenUri, {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion,
    }),
  })
  if (!response.ok) throw new Error('Google OAuth token exchange failed')
  const payload = await response.json()
  if (!payload.access_token) throw new Error('Google OAuth response did not include an access token')
  return payload.access_token
}

async function constantTimeSecretMatch(expected, provided) {
  if (typeof expected !== 'string' || expected.length < 32 || typeof provided !== 'string') return false
  const encoder = new TextEncoder()
  const [left, right] = await Promise.all([
    crypto.subtle.digest('SHA-256', encoder.encode(expected)),
    crypto.subtle.digest('SHA-256', encoder.encode(provided)),
  ])
  const a = new Uint8Array(left)
  const b = new Uint8Array(right)
  let difference = 0
  for (let i = 0; i < a.length; i++) difference |= a[i] ^ b[i]
  return difference === 0
}

export async function handleDzPushSend(request, env, fetchImpl = fetch) {
  if (request.method !== 'POST') {
    return new Response('Method not allowed', { status: 405, headers: { allow: 'POST' } })
  }
  const expectedSecret = env.DZ_PUSH_ADMIN_SECRET
  const authorization = request.headers.get('authorization') || ''
  const match = authorization.match(/^Bearer\s+(.+)$/i)
  if (!match || !await constantTimeSecretMatch(expectedSecret, match[1])) {
    return Response.json({ ok: false, error: 'unauthorized' }, { status: 401, headers: { 'cache-control': 'no-store' } })
  }
  if (!env.FIREBASE_SERVICE_ACCOUNT_JSON || !env.DZ_PUSH_REGISTRY) {
    return Response.json({ ok: false, error: 'push_sender_not_configured' }, { status: 503, headers: { 'cache-control': 'no-store' } })
  }

  const body = await request.json().catch(() => null)
  const uid = typeof body?.uid === 'string' ? body.uid.trim() : ''
  const title = typeof body?.title === 'string' ? body.title.trim() : ''
  const message = typeof body?.body === 'string' ? body.body.trim() : ''
  if (!uid || uid.length > 128 || !title || title.length > 120 || !message || message.length > 1000) {
    return Response.json({ ok: false, error: 'invalid_push_payload' }, { status: 400, headers: { 'cache-control': 'no-store' } })
  }

  try {
    const namespaceId = env.DZ_PUSH_REGISTRY.idFromName(uid)
    const registry = env.DZ_PUSH_REGISTRY.get(namespaceId)
    const tokenResponse = await registry.fetch('https://dz-push-registry/token')
    if (!tokenResponse.ok) return Response.json({ ok: false, error: 'device_lookup_failed' }, { status: 502 })
    const tokenPayload = await tokenResponse.json()
    if (!tokenPayload.token) return Response.json({ ok: false, error: 'device_not_registered' }, { status: 404 })

    let serviceAccount
    try {
      serviceAccount = JSON.parse(env.FIREBASE_SERVICE_ACCOUNT_JSON)
    } catch {
      return Response.json({ ok: false, error: 'invalid_service_account_secret' }, { status: 503 })
    }
    if (serviceAccount.project_id !== 'dz-agent') {
      return Response.json({ ok: false, error: 'service_account_project_mismatch' }, { status: 503 })
    }

    const accessToken = await createGoogleAccessToken(serviceAccount, fetchImpl)
    const data = {}
    if (body.data && typeof body.data === 'object' && !Array.isArray(body.data)) {
      for (const [key, value] of Object.entries(body.data).slice(0, 20)) {
        if (/^[a-zA-Z][a-zA-Z0-9_]{0,39}$/.test(key) && ['string', 'number', 'boolean'].includes(typeof value)) {
          data[key] = String(value).slice(0, 500)
        }
      }
    }
    const fcmResponse = await fetchImpl('https://fcm.googleapis.com/v1/projects/dz-agent/messages:send', {
      method: 'POST',
      headers: { authorization: 'Bearer ' + accessToken, 'content-type': 'application/json' },
      body: JSON.stringify({
        message: {
          token: tokenPayload.token,
          notification: { title, body: message },
          ...(Object.keys(data).length ? { data } : {}),
          android: { priority: 'high' },
        },
      }),
    })
    if (!fcmResponse.ok) {
      const status = fcmResponse.status
      if (status === 404 || status === 410) {
        await registry.fetch('https://dz-push-registry/register', { method: 'DELETE' })
        return Response.json({ ok: false, error: 'device_token_expired' }, { status: 410, headers: { 'cache-control': 'no-store' } })
      }
      return Response.json({ ok: false, error: 'fcm_delivery_failed', upstream_status: status }, { status: 502, headers: { 'cache-control': 'no-store' } })
    }
    const result = await fcmResponse.json().catch(() => ({}))
    return Response.json({ ok: true, message_id: result.name || null }, { headers: { 'cache-control': 'no-store' } })
  } catch (error) {
    console.warn('[DZPushSender] delivery failed:', error?.message || error)
    return Response.json({ ok: false, error: 'push_delivery_unavailable' }, { status: 502, headers: { 'cache-control': 'no-store' } })
  }
}
