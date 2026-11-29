import { DurableObject } from 'cloudflare:workers'
import { scryptSync, timingSafeEqual } from 'node:crypto'

const MAX_MESSAGES = 500
const ONLINE_TTL_MS = 90_000
const ALLOWED_REACTIONS = ['👍', '❤️', '😂', '😮', '😢', '🔥']
const ROOMS = ['عام', 'تقنية', 'ترفيه', 'دعم']

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
      'access-control-allow-origin': '*',
    },
  })
}

function clean(value, max = 1000) {
  return String(value ?? '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, max)
}

function parse(value, fallback = null) {
  try { return JSON.parse(value) } catch { return fallback }
}

function makeId() {
  return crypto.randomUUID()
}

export class DZChatRoom extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env)
    this.sql = ctx.storage.sql
    this.sql.exec(`
      CREATE TABLE IF NOT EXISTS dz_chat_sessions (
        id TEXT PRIMARY KEY,
        data TEXT NOT NULL,
        last_seen INTEGER NOT NULL
      );
      CREATE TABLE IF NOT EXISTS dz_chat_messages (
        id TEXT PRIMARY KEY,
        timestamp INTEGER NOT NULL,
        data TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS dz_chat_messages_timestamp ON dz_chat_messages(timestamp);
      CREATE TABLE IF NOT EXISTS dz_chat_meta (
        key TEXT PRIMARY KEY,
        data TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS dz_chat_reactions (
        msg_id TEXT NOT NULL,
        emoji TEXT NOT NULL,
        user_id TEXT NOT NULL,
        PRIMARY KEY (msg_id, emoji, user_id)
      );
      CREATE TABLE IF NOT EXISTS dz_chat_bans (
        ip TEXT PRIMARY KEY
      );
    `)
  }

  getSession(id) {
    if (!id) return null
    const row = this.sql.exec('SELECT data FROM dz_chat_sessions WHERE id = ?', id).toArray()[0]
    return row ? parse(row.data) : null
  }

  saveSession(session) {
    this.sql.exec(
      'INSERT INTO dz_chat_sessions (id, data, last_seen) VALUES (?, ?, ?) ON CONFLICT(id) DO UPDATE SET data = excluded.data, last_seen = excluded.last_seen',
      session.id, JSON.stringify(session), session.lastSeen || Date.now(),
    )
  }

  deleteSession(id) {
    this.sql.exec('DELETE FROM dz_chat_sessions WHERE id = ?', id)
  }

  getUsers() {
    const cutoff = Date.now() - ONLINE_TTL_MS
    return this.sql.exec(
      'SELECT data FROM dz_chat_sessions WHERE last_seen >= ? ORDER BY last_seen DESC',
      cutoff,
    ).toArray().map(row => {
      const s = parse(row.data, {})
      return {
        id: s.id, name: s.name, gender: s.gender, isAdmin: !!s.isAdmin,
        profileId: s.profileId || s.id, avatar: s.avatar || null,
        status: s.status || 'online',
      }
    })
  }

  getMessages(since = 0, limit = 80) {
    return this.sql.exec(
      'SELECT data FROM dz_chat_messages WHERE timestamp > ? ORDER BY timestamp ASC LIMIT ?',
      Number(since) || 0, Math.min(200, Math.max(1, Number(limit) || 80)),
    ).toArray().map(row => parse(row.data)).filter(Boolean)
  }

  getRecentMessages(limit = 50) {
    return this.sql.exec(
      'SELECT data FROM dz_chat_messages ORDER BY timestamp DESC LIMIT ?',
      Math.min(100, Math.max(1, limit)),
    ).toArray().map(row => parse(row.data)).filter(Boolean).reverse()
  }

  saveMessage(msg) {
    this.sql.exec(
      'INSERT OR REPLACE INTO dz_chat_messages (id, timestamp, data) VALUES (?, ?, ?)',
      msg.id, msg.timestamp, JSON.stringify(msg),
    )
    this.sql.exec(
      'DELETE FROM dz_chat_messages WHERE id NOT IN (SELECT id FROM dz_chat_messages ORDER BY timestamp DESC LIMIT ?)',
      MAX_MESSAGES,
    )
    return msg
  }

  getPinned() {
    const row = this.sql.exec('SELECT data FROM dz_chat_meta WHERE key = ?', 'pinned').toArray()[0]
    return row ? parse(row.data) : null
  }

  setPinned(value) {
    if (value) {
      this.sql.exec(
        'INSERT INTO dz_chat_meta (key, data) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET data = excluded.data',
        'pinned', JSON.stringify(value),
      )
    } else {
      this.sql.exec('DELETE FROM dz_chat_meta WHERE key = ?', 'pinned')
    }
  }

  getReactions(msgId) {
    const rows = this.sql.exec('SELECT emoji, user_id FROM dz_chat_reactions WHERE msg_id = ?', msgId).toArray()
    const result = {}
    for (const row of rows) {
      if (!result[row.emoji]) result[row.emoji] = []
      result[row.emoji].push(row.user_id)
    }
    return result
  }

  getSocketSession(ws) {
    try { return ws.deserializeAttachment()?.sessionId || null } catch { return null }
  }

  sendSocket(ws, data) {
    try { if (ws.readyState === 1) ws.send(JSON.stringify(data)) } catch {}
  }

  sendToSession(sessionId, data) {
    for (const ws of this.ctx.getWebSockets()) {
      if (this.getSocketSession(ws) === sessionId) this.sendSocket(ws, data)
    }
  }

  broadcast(data, except = null) {
    for (const ws of this.ctx.getWebSockets()) {
      if (ws !== except) this.sendSocket(ws, data)
    }
  }

  addSystemMessage(text, isAdmin = false) {
    const msg = this.saveMessage({
      id: makeId(), from: 'System', fromId: 'system', gender: 'bot',
      text: clean(text, 500), timestamp: Date.now(), isSystem: true,
      isAdminAnnounce: !!isAdmin, room: 'عام',
    })
    this.broadcast({ type: 'message', msg })
    return msg
  }

  checkAdminSecret(incoming) {
    const password = String(this.env.DZ_CHAT_ADMIN_PASSWORD || this.env.CHAT_ADMIN_SECRET || '').trim()
    if (!password || typeof incoming !== 'string' || !incoming) return false
    try {
      const salt = String(this.env.DZ_CHAT_ADMIN_SALT || 'dz-gpt-chat-admin-v1')
      const expected = scryptSync(password, salt, 32)
      const candidate = scryptSync(incoming, salt, 32)
      return candidate.length === expected.length && timingSafeEqual(candidate, expected)
    } catch {
      return false
    }
  }

  async fetch(request) {
    const url = new URL(request.url)
    if (url.pathname === '/ws/chat') return this.openWebSocket(request)
    if (request.method === 'OPTIONS') return new Response(null, { status: 204 })
    try {
      if (url.pathname === '/_internal/bot-message' && request.method === 'POST') {
        const payload = await request.json()
        if (!payload?.msg?.id || !payload?.msg?.text) return json({ ok: false, error: 'invalid_bot_message' }, 400)
        const msg = this.saveMessage({ ...payload.msg, isBot: true, gender: 'bot' })
        this.broadcast({ type: 'message', msg })
        return json({ ok: true, msg })
      }
      if (url.pathname === '/api/chat-room/join' && request.method === 'POST') return this.join(request)
      if (url.pathname === '/api/chat-room/leave' && request.method === 'POST') return this.leave(request)
      if (url.pathname === '/api/chat-room/send' && request.method === 'POST') return this.send(request)
      if (url.pathname === '/api/chat-room/messages' && request.method === 'GET') return this.messages(url)
      if (url.pathname === '/api/chat-room/admin' && request.method === 'POST') return this.admin(request)
      if (url.pathname === '/api/chat-room/react' && request.method === 'POST') return this.react(request)
      if (url.pathname === '/api/chat-room/profile/update' && request.method === 'PUT') return this.updateProfile(request)
      return json({ ok: false, error: 'not_found' }, 404)
    } catch (error) {
      console.error('[DZChatRoom] request failed:', error?.message || error)
      return json({ ok: false, error: 'chat_service_error' }, 500)
    }
  }

  async join(request) {
    const body = await request.json()
    const name = clean(body.name, 30)
    const gender = body.gender
    if (!name || !['male', 'female'].includes(gender)) return json({ error: 'Name and gender required' }, 400)
    const ip = request.headers.get('cf-connecting-ip') || ''
    if (ip && this.sql.exec('SELECT ip FROM dz_chat_bans WHERE ip = ?', ip).toArray().length) {
      return json({ error: 'محظور من الدردشة.' }, 403)
    }
    const isAdmin = this.checkAdminSecret(body.adminSecret)
    if (body.adminSecret && !isAdmin) return json({ error: 'كلمة مرور المشرف غير صحيحة.' }, 401)
    const avatar = typeof body.avatar === 'string' && body.avatar.startsWith('data:image') && body.avatar.length < 200000
      ? body.avatar
      : (typeof body.profile?.avatar === 'string' && body.profile.avatar.startsWith('data:image') && body.profile.avatar.length < 200000 ? body.profile.avatar : null)
    const session = {
      id: makeId(), name, gender, isAdmin, lastSeen: Date.now(), ip,
      profile: {}, avatar, status: 'online', room: 'عام', muteUntil: 0,
    }
    this.saveSession(session)
    this.addSystemMessage(`${name} انضم إلى الدردشة`, isAdmin)
    return json({
      sessionId: session.id, isAdmin, profileId: session.id, avatar,
      messages: this.getRecentMessages(50), users: this.getUsers(),
      pinnedMessage: this.getPinned(),
    })
  }

  async leave(request) {
    const { sessionId } = await request.json()
    const session = this.getSession(sessionId)
    if (session) {
      this.deleteSession(sessionId)
      this.addSystemMessage(`${session.name} غادر الدردشة`)
      this.broadcast({ type: 'users', users: this.getUsers(), count: this.getUsers().length })
    }
    return json({ ok: true })
  }

  async send(request) {
    const body = await request.json()
    const session = this.getSession(body.sessionId)
    if (!session) return json({ ok: false, error: 'انتهت جلسة الدردشة. أعد الدخول ثم حاول مجدداً.' }, 401)
    if (session.muteUntil && Date.now() < session.muteUntil) {
      return json({ ok: false, error: 'muted', remainSec: Math.ceil((session.muteUntil - Date.now()) / 1000) }, 403)
    }
    const text = clean(body.text, 1000)
    if (!text) return json({ ok: false, error: 'Empty message' }, 400)
    session.lastSeen = Date.now()
    if (ROOMS.includes(body.room)) session.room = body.room
    this.saveSession(session)
    const msg = this.saveMessage({
      id: makeId(), from: session.name, fromId: session.id, gender: session.gender,
      text, timestamp: Date.now(), isDM: !!body.dmTo,
      dmTo: body.dmTo || null, dmToName: body.dmToName || null,
      isAdmin: !!session.isAdmin, fromAvatar: session.avatar || null,
      replyTo: body.replyTo ? {
        id: body.replyTo.id, from: body.replyTo.from || '?',
        text: clean(body.replyTo.text, 500),
      } : null,
      room: session.room || 'عام', readBy: [],
    })
    if (msg.isDM) {
      this.sendToSession(session.id, { type: 'message', msg })
      this.sendToSession(msg.dmTo, { type: 'message', msg })
    } else {
      this.broadcast({ type: 'message', msg })
    }
    return json({ ok: true, msgId: msg.id })
  }

  async messages(url) {
    const sessionId = url.searchParams.get('sessionId')
    const session = this.getSession(sessionId)
    if (session) {
      session.lastSeen = Date.now()
      this.saveSession(session)
    }
    const messages = this.getMessages(url.searchParams.get('since'), 80)
    const users = this.getUsers()
    return json({ messages, users, count: users.length })
  }

  async react(request) {
    const body = await request.json()
    const session = this.getSession(body.sessionId)
    if (!session) return json({ ok: false, error: 'Invalid session' }, 401)
    if (!body.msgId || !ALLOWED_REACTIONS.includes(body.emoji)) return json({ ok: false, error: 'Invalid reaction' }, 400)
    const existing = this.sql.exec(
      'SELECT user_id FROM dz_chat_reactions WHERE msg_id = ? AND emoji = ? AND user_id = ?',
      body.msgId, body.emoji, session.id,
    ).toArray().length > 0
    if (existing) {
      this.sql.exec(
        'DELETE FROM dz_chat_reactions WHERE msg_id = ? AND emoji = ? AND user_id = ?',
        body.msgId, body.emoji, session.id,
      )
    } else {
      this.sql.exec(
        'INSERT INTO dz_chat_reactions (msg_id, emoji, user_id) VALUES (?, ?, ?)',
        body.msgId, body.emoji, session.id,
      )
    }
    const reactions = this.getReactions(body.msgId)
    const row = this.sql.exec('SELECT data FROM dz_chat_messages WHERE id = ?', body.msgId).toArray()[0]
    if (row) {
      const msg = parse(row.data, {})
      msg.reactions = reactions
      this.sql.exec('UPDATE dz_chat_messages SET data = ? WHERE id = ?', JSON.stringify(msg), body.msgId)
    }
    this.broadcast({ type: 'reaction', msgId: body.msgId, reactions })
    return json({ ok: true, reactions })
  }

  async updateProfile(request) {
    const body = await request.json()
    const session = this.getSession(body.sessionId)
    if (!session) return json({ ok: false, error: 'Invalid session' }, 401)
    session.profile = {
      city: clean(body.city ?? session.profile?.city, 100),
      facebook: clean(body.facebook ?? session.profile?.facebook, 200),
      instagram: clean(body.instagram ?? session.profile?.instagram, 100),
      tiktok: clean(body.tiktok ?? session.profile?.tiktok, 100),
    }
    if (typeof body.avatar === 'string' && body.avatar.startsWith('data:image') && body.avatar.length < 200000) {
      session.avatar = body.avatar
    } else if (body.avatar === null || body.avatar === '') {
      session.avatar = null
    }
    session.lastSeen = Date.now()
    this.saveSession(session)
    this.broadcast({ type: 'profileUpdate', userId: session.id, avatar: session.avatar || null })
    return json({ ok: true, profile: session.profile, avatar: session.avatar || null })
  }

  async admin(request) {
    const body = await request.json()
    const session = this.getSession(body.sessionId)
    if (!session?.isAdmin) return json({ ok: false, error: 'Unauthorized' }, 403)
    const action = body.action
    const targetId = body.targetId
    if (action === 'delete' && body.msgId) {
      const row = this.sql.exec('SELECT data FROM dz_chat_messages WHERE id = ?', body.msgId).toArray()[0]
      if (row) {
        const msg = parse(row.data, {})
        msg.isDeleted = true
        this.sql.exec('UPDATE dz_chat_messages SET data = ? WHERE id = ?', JSON.stringify(msg), body.msgId)
      }
      this.broadcast({ type: 'delete', msgId: body.msgId })
    } else if ((action === 'block' || action === 'ipban') && targetId) {
      const target = this.getSession(targetId)
      if (target?.ip && action === 'ipban') this.sql.exec('INSERT OR IGNORE INTO dz_chat_bans (ip) VALUES (?)', target.ip)
      this.deleteSession(targetId)
      this.sendToSession(targetId, { type: 'blocked', userId: targetId })
      this.broadcast({ type: 'users', users: this.getUsers(), count: this.getUsers().length })
    } else if (action === 'mute' && targetId) {
      const target = this.getSession(targetId)
      if (target) {
        target.muteUntil = Date.now() + Math.max(1000, Math.min(Number(body.durationMs) || 300000, 86400000))
        this.saveSession(target)
        this.sendToSession(targetId, { type: 'muted', until: target.muteUntil, durationMs: body.durationMs })
        this.broadcast({ type: 'muteUpdate', userId: targetId, until: target.muteUntil })
      }
    } else if (action === 'unmute' && targetId) {
      const target = this.getSession(targetId)
      if (target) {
        target.muteUntil = 0
        this.saveSession(target)
        this.sendToSession(targetId, { type: 'muteUpdate', userId: targetId, until: 0 })
      }
    } else if (action === 'broadcast') {
      const msg = this.saveMessage({
        id: makeId(), from: session.name, fromId: session.id, gender: session.gender,
        text: clean(body.text, 1000), timestamp: Date.now(), isAdmin: true,
        isBroadcast: true, broadcastScope: body.scope || 'chat',
        link: clean(body.link, 1000), linkText: clean(body.linkText, 100),
        room: 'عام',
      })
      this.broadcast({ type: 'message', msg })
      return json({ ok: true, msgId: msg.id })
    } else if (action === 'pin' && body.msgId) {
      const row = this.sql.exec('SELECT data FROM dz_chat_messages WHERE id = ?', body.msgId).toArray()[0]
      if (row) {
        const msg = parse(row.data, {})
        const pinned = { id: msg.id, text: msg.text, from: msg.from, timestamp: msg.timestamp }
        this.setPinned(pinned)
        this.broadcast({ type: 'pinUpdate', pinnedMessage: pinned })
      }
    } else if (action === 'unpin') {
      this.setPinned(null)
      this.broadcast({ type: 'pinUpdate', pinnedMessage: null })
    }
    return json({ ok: true })
  }

  async openWebSocket(request) {
    if (request.headers.get('Upgrade')?.toLowerCase() !== 'websocket') {
      return new Response('Expected Upgrade: websocket', { status: 426 })
    }
    const pair = new WebSocketPair()
    const [client, server] = Object.values(pair)
    this.ctx.acceptWebSocket(server)
    server.serializeAttachment({ sessionId: null })
    return new Response(null, { status: 101, webSocket: client })
  }

  async webSocketMessage(ws, raw) {
    const data = parse(typeof raw === 'string' ? raw : new TextDecoder().decode(raw), {})
    const sessionId = this.getSocketSession(ws)
    if (data.type === 'join') {
      const session = this.getSession(data.sessionId || sessionId)
      if (!session) {
        ws.close(1008, 'Session expired')
        return
      }
      ws.serializeAttachment({ sessionId: session.id })
      session.lastSeen = Date.now()
      session.status = data.status || session.status || 'online'
      session.room = data.room || session.room || 'عام'
      this.saveSession(session)
      this.sendSocket(ws, {
        type: 'welcome', sessionId: session.id, isAdmin: !!session.isAdmin,
        profileId: session.id, messages: this.getRecentMessages(50),
        users: this.getUsers(), pinnedMessage: this.getPinned(),
      })
      this.broadcast({ type: 'users', users: this.getUsers(), count: this.getUsers().length })
      return
    }
    const session = this.getSession(sessionId)
    if (!session) return
    session.lastSeen = Date.now()
    this.saveSession(session)
    if (data.type === 'ping') {
      this.sendSocket(ws, { type: 'pong', users: this.getUsers(), count: this.getUsers().length })
    } else if (data.type === 'message') {
      const text = clean(data.text, 1000)
      if (!text) return
      if (session.muteUntil && Date.now() < session.muteUntil) {
        this.sendSocket(ws, { type: 'muted', until: session.muteUntil, remainSec: Math.ceil((session.muteUntil - Date.now()) / 1000) })
        return
      }
      const msg = this.saveMessage({
        id: makeId(), from: session.name, fromId: session.id, gender: session.gender,
        text, timestamp: Date.now(), isDM: !!data.dmTo,
        dmTo: data.dmTo || null, dmToName: data.dmToName || null,
        isAdmin: !!session.isAdmin, fromAvatar: session.avatar || null,
        replyTo: data.replyTo || null, room: session.room || 'عام', readBy: [],
      })
      if (msg.isDM) {
        this.sendToSession(session.id, { type: 'message', msg })
        this.sendToSession(msg.dmTo, { type: 'message', msg })
      } else {
        this.broadcast({ type: 'message', msg })
      }
    } else if (data.type === 'typing') {
      this.broadcast({ type: 'typing', userId: session.id, name: session.name, gender: session.gender, isTyping: !!data.isTyping }, ws)
    } else if (data.type === 'react') {
      await this.react(new Request('https://dz-chat.internal/api/chat-room/react', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ sessionId: session.id, msgId: data.msgId, emoji: data.emoji }),
      }))
    } else if (data.type === 'admin') {
      await this.admin(new Request('https://dz-chat.internal/api/chat-room/admin', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ ...data, sessionId: session.id }),
      }))
    } else if (data.type === 'msgRead') {
      const row = this.sql.exec('SELECT data FROM dz_chat_messages WHERE id = ?', data.msgId).toArray()[0]
      if (row) {
        const msg = parse(row.data, {})
        const readBy = new Set(msg.readBy || [])
        readBy.add(session.id)
        msg.readBy = [...readBy]
        this.sql.exec('UPDATE dz_chat_messages SET data = ? WHERE id = ?', JSON.stringify(msg), data.msgId)
        this.broadcast({ type: 'readReceipt', msgId: data.msgId, readBy: msg.readBy })
      }
    } else if (data.type === 'setStatus') {
      session.status = ['online', 'busy', 'away'].includes(data.status) ? data.status : 'online'
      this.saveSession(session)
      this.broadcast({ type: 'users', users: this.getUsers(), count: this.getUsers().length })
    } else if (data.type === 'setRoom') {
      session.room = ROOMS.includes(data.room) ? data.room : 'عام'
      this.saveSession(session)
    }
  }

  async webSocketClose(ws) {
    const sessionId = this.getSocketSession(ws)
    const session = this.getSession(sessionId)
    if (session) {
      session.lastSeen = Date.now()
      this.saveSession(session)
    }
    this.broadcast({ type: 'users', users: this.getUsers(), count: this.getUsers().length })
  }

  async webSocketError(ws) {
    try { ws.close(1011, 'Connection error') } catch {}
  }
}
