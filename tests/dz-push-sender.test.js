import assert from 'node:assert/strict'
import { generateKeyPairSync } from 'node:crypto'
import { handleDzPushSend } from '../workers/dz-push-sender.js'

const { privateKey } = generateKeyPairSync('rsa', {
  modulusLength: 2048,
  privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
  publicKeyEncoding: { type: 'spki', format: 'pem' },
})
const serviceAccount = JSON.stringify({
  type: 'service_account',
  project_id: 'dz-agent',
  client_email: 'dz-agent-test@dz-agent.iam.gserviceaccount.com',
  private_key: privateKey,
  token_uri: 'https://oauth2.googleapis.com/token',
})
const secret = 'test-admin-secret-that-is-at-least-32-characters-long'
const makeRequest = (body, authorization = 'Bearer ' + secret, method = 'POST') => new Request('https://dzagent.app/api/dz-agent/push/send', {
  method,
  headers: { authorization, 'content-type': 'application/json' },
  body: method === 'POST' ? JSON.stringify(body) : undefined,
})

let storedToken = 'f'.repeat(40)
let deleted = false
const registryStub = {
  async fetch(input, init = {}) {
    const url = String(input)
    if (url.endsWith('/token')) return Response.json({ token: storedToken })
    if (init.method === 'DELETE') { deleted = true; storedToken = null; return Response.json({ ok: true }) }
    return new Response('not found', { status: 404 })
  },
}
const env = {
  DZ_PUSH_ADMIN_SECRET: secret,
  FIREBASE_SERVICE_ACCOUNT_JSON: serviceAccount,
  DZ_PUSH_REGISTRY: {
    idFromName(uid) { assert.equal(uid, 'anonymous-test-user'); return 'device-id' },
    get(id) { assert.equal(id, 'device-id'); return registryStub },
  },
}

let oauthCalls = 0
let fcmCalls = 0
let lastFcmBody = null
const successfulFetch = async (url, init) => {
  if (String(url).includes('oauth2.googleapis.com')) {
    oauthCalls++
    assert.equal(init.method, 'POST')
    assert.match(String(init.body), /grant_type=urn%3Aietf%3Aparams%3Aoauth%3Agrant-type%3Ajwt-bearer/)
    return Response.json({ access_token: 'mock-google-access-token', expires_in: 3600 })
  }
  if (String(url).includes('fcm.googleapis.com')) {
    fcmCalls++
    assert.equal(init.headers.authorization, 'Bearer mock-google-access-token')
    lastFcmBody = JSON.parse(init.body)
    return Response.json({ name: 'projects/dz-agent/messages/test-message-id' })
  }
  throw new Error('Unexpected fetch URL')
}

const unauthorized = await handleDzPushSend(makeRequest({
  uid: 'anonymous-test-user', title: 'Hello', body: 'Test',
}, 'Bearer wrong-secret'), env, successfulFetch)
assert.equal(unauthorized.status, 401)
assert.equal(oauthCalls, 0, 'unauthorized requests must not exchange OAuth tokens')

const wrongMethod = await handleDzPushSend(makeRequest({}, 'Bearer ' + secret, 'GET'), env, successfulFetch)
assert.equal(wrongMethod.status, 405)

const invalidPayload = await handleDzPushSend(makeRequest({
  uid: 'anonymous-test-user', title: '', body: 'Test',
}), env, successfulFetch)
assert.equal(invalidPayload.status, 400)

const sent = await handleDzPushSend(makeRequest({
  uid: 'anonymous-test-user',
  title: 'DZ AGENT',
  body: 'اختبار الإشعارات',
  data: { screen: 'home', unread: 2 },
}), env, successfulFetch)
assert.equal(sent.status, 200)
assert.equal((await sent.json()).ok, true)
assert.equal(oauthCalls, 1)
assert.equal(fcmCalls, 1)
assert.equal(lastFcmBody.message.token, 'f'.repeat(40))
assert.equal(lastFcmBody.message.notification.title, 'DZ AGENT')
assert.equal(lastFcmBody.message.data.unread, '2')

storedToken = 'g'.repeat(40)
deleted = false
const expiredFetch = async (url, init) => {
  if (String(url).includes('oauth2.googleapis.com')) return Response.json({ access_token: 'mock-google-access-token' })
  if (String(url).includes('fcm.googleapis.com')) return Response.json({
    error: { details: [{ errorCode: 'UNREGISTERED' }] },
  }, { status: 404 })
  throw new Error('Unexpected fetch URL')
}
const expired = await handleDzPushSend(makeRequest({
  uid: 'anonymous-test-user', title: 'DZ AGENT', body: 'Test',
}), env, expiredFetch)
assert.equal(expired.status, 410)
assert.equal(deleted, true, 'expired FCM token must be removed from registry')

const unconfigured = await handleDzPushSend(makeRequest({
  uid: 'anonymous-test-user', title: 'DZ AGENT', body: 'Test',
}), { DZ_PUSH_ADMIN_SECRET: secret }, successfulFetch)
assert.equal(unconfigured.status, 503)

const unsafeServiceAccount = JSON.stringify({
  type: 'service_account',
  project_id: 'dz-agent',
  client_email: 'dz-agent-test@dz-agent.iam.gserviceaccount.com',
  private_key: privateKey,
  token_uri: 'https://attacker.example/collect',
})
let unsafeOAuthCalls = 0
const unsafeConfig = await handleDzPushSend(makeRequest({
  uid: 'anonymous-test-user', title: 'DZ AGENT', body: 'Test',
}), {
  ...env,
  FIREBASE_SERVICE_ACCOUNT_JSON: unsafeServiceAccount,
}, async url => {
  unsafeOAuthCalls++
  throw new Error('OAuth must not be sent to an untrusted endpoint: ' + url)
})
assert.equal(unsafeConfig.status, 502)
assert.equal(unsafeOAuthCalls, 0, 'service-account token_uri must not redirect signed assertions to an untrusted host')

console.log('DZ FCM sender: auth, payload validation, OAuth, delivery, expired-token cleanup and configuration tests passed')
