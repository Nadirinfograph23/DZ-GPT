import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8')
const room = read('../workers/dz-chat-room.js')
const worker = read('../workers/entry.js')
const page = read('../src/pages/DZChat.tsx')
const config = read('../wrangler.toml')

assert.match(room, /export class DZChatRoom extends DurableObject/)
assert.match(room, /CREATE TABLE IF NOT EXISTS dz_chat_sessions/)
assert.match(room, /CREATE TABLE IF NOT EXISTS dz_chat_messages/)
assert.match(room, /CREATE TABLE IF NOT EXISTS dz_chat_reactions/)
assert.match(room, /acceptWebSocket/)
assert.match(room, /serializeAttachment/)
assert.match(room, /async send\(request\)/)
assert.match(worker, /export \{ DZChatRoom \}/)
assert.match(worker, /env\.DZ_CHAT_ROOM/)
assert.match(worker, /url\.pathname === '\/ws\/chat'/)
assert.match(config, /name = "DZ_CHAT_ROOM"/)
assert.match(config, /new_sqlite_classes = \["DZChatRoom"\]/)
assert.match(page, /fetch\('\/api\/chat-room\/send'/)
assert.match(page, /if \(!r\.ok \|\| !d\.ok\)/)
assert.match(page, /setSendError/)
assert.match(page, /className="dzc-send-error"/)

const sendHandler = page.slice(page.indexOf('const sendMessage = useCallback'), page.indexOf('const clearChat'))
assert.ok(sendHandler.indexOf('if (!r.ok || !d.ok)') < sendHandler.indexOf("setInputText(current => current === text ? '' : current)"),
  'The draft must only clear after the server acknowledges the message.')


assert.match(page, /dzchat-profile-/)
assert.match(page, /localStorage\.setItem\(profileKey, JSON\.stringify\(profileSnapshot\)\)/)
assert.match(page, /savedProfile\?\.city/)
assert.match(page, /savedProfile\?\.facebook/)
assert.match(page, /savedProfile\?\.instagram/)
assert.match(page, /savedProfile\?\.tiktok/)
assert.match(page, /Save profile locally first, then sync to the room/)

console.log('DZ Chat Durable Object contract tests passed.')
