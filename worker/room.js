// One Durable Object per room. Holds the secret baby positions, who cut what,
// and the connected players. Uses the WebSocket hibernation API so idle rooms
// cost nothing. Rooms delete themselves 24 hours after creation.
import { DurableObject } from 'cloudflare:workers'

const ROOM_TTL_MS = 24 * 60 * 60 * 1000
const SIZES = [10, 20, 30, 50]
const BABY_TYPES = ['bebe', 'grogu']
const PRIZE_TYPES = ['castigo', 'premio']
const MAX_BABIES = 35
const MAX_NAME = 20
const MAX_PRIZE_TEXT = 120
const MAX_PLAYERS = 60

function shuffle(list) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[list[i], list[j]] = [list[j], list[i]]
  }
  return list
}

const randomToken = () => {
  const bytes = new Uint8Array(16)
  crypto.getRandomValues(bytes)
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')
}

const cleanName = (name) => String(name ?? '').replace(/\s+/g, ' ').trim().slice(0, MAX_NAME)

function validateSettings(settings) {
  if (!settings || typeof settings !== 'object') return 'Configuración inválida'
  if (!SIZES.includes(settings.size)) return 'Tamaño de rosca inválido'
  if (!BABY_TYPES.includes(settings.babyType)) return 'Tipo de bebé inválido'
  if (!Array.isArray(settings.prizes) || settings.prizes.length < 1) return 'Agrega al menos un bebé'
  if (settings.prizes.length > Math.min(settings.size, MAX_BABIES)) return 'Demasiados bebés para esa rosca'
  for (const prize of settings.prizes) {
    if (!prize || !PRIZE_TYPES.includes(prize.type)) return 'Tipo de premio inválido'
    if (typeof prize.text !== 'string' || !prize.text.trim()) return 'Cada bebé necesita un texto'
  }
  return null
}

export class RoscaRoom extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env)
    this.room = null
    ctx.blockConcurrencyWhile(async () => {
      this.room = (await ctx.storage.get('room')) || null
    })
  }

  // ---- RPC called from the Worker ----

  async create(code, settings) {
    if (this.room) return { error: 'exists' }
    const error = validateSettings(settings)
    if (error) return { error }

    const prizes = settings.prizes.map((p) => ({ text: p.text.trim().slice(0, MAX_PRIZE_TEXT), type: p.type }))
    const slots = shuffle(Array.from({ length: settings.size }, (_, i) => i)).slice(0, prizes.length)
    this.room = {
      code,
      size: settings.size,
      babyType: settings.babyType,
      hidden: slots.map((piece, i) => ({ piece, ...prizes[i] })),
      used: [],
      players: {},
      hostToken: randomToken(),
      createdAt: Date.now(),
    }
    await this.save()
    await this.ctx.storage.setAlarm(Date.now() + ROOM_TTL_MS)
    return { code, hostToken: this.room.hostToken }
  }

  async info() {
    return this.room ? this.publicState() : null
  }

  async alarm() {
    await this.ctx.storage.deleteAll()
    this.room = null
    for (const ws of this.ctx.getWebSockets()) ws.close(1000, 'La sala expiró')
  }

  // ---- WebSocket lifecycle ----

  async fetch(request) {
    if (!this.room) return new Response('Sala no encontrada', { status: 404 })
    const pair = new WebSocketPair()
    const [client, server] = Object.values(pair)
    this.ctx.acceptWebSocket(server)
    server.serializeAttachment({ playerId: null })
    return new Response(null, { status: 101, webSocket: client })
  }

  async webSocketMessage(ws, raw) {
    if (!this.room) return ws.close(1000, 'La sala expiró')
    let msg
    try {
      msg = JSON.parse(raw)
    } catch {
      return this.send(ws, { type: 'error', message: 'Mensaje inválido' })
    }
    switch (msg.type) {
      case 'join':
        return this.join(ws, msg)
      case 'cut':
        return this.cut(ws, msg)
      default:
        return this.send(ws, { type: 'error', message: 'Acción desconocida' })
    }
  }

  async webSocketClose(ws) {
    this.broadcast({ type: 'players', players: this.playerList() })
  }

  async webSocketError(ws) {
    this.broadcast({ type: 'players', players: this.playerList() })
  }

  // ---- Game actions ----

  async join(ws, msg) {
    const isHost = typeof msg.hostToken === 'string' && msg.hostToken === this.room.hostToken
    const name = cleanName(msg.name)
    if (!name) return this.send(ws, { type: 'error', message: 'Escribe tu nombre' })

    let playerId = typeof msg.playerId === 'string' && /^[a-z0-9-]{8,40}$/i.test(msg.playerId) ? msg.playerId : null
    if (!playerId || !this.room.players[playerId]) {
      if (Object.keys(this.room.players).length >= MAX_PLAYERS) {
        return this.send(ws, { type: 'error', message: 'La sala está llena' })
      }
      playerId = playerId || randomToken()
    }
    this.room.players[playerId] = { name, isHost: isHost || this.room.players[playerId]?.isHost || false }
    await this.save()

    ws.serializeAttachment({ playerId })
    this.send(ws, {
      type: 'state',
      room: this.publicState(),
      you: { id: playerId, name, isHost: this.room.players[playerId].isHost },
    })
    this.broadcast({ type: 'players', players: this.playerList() }, ws)
  }

  async cut(ws, msg) {
    const { playerId } = ws.deserializeAttachment() || {}
    const player = playerId && this.room.players[playerId]
    if (!player) return this.send(ws, { type: 'error', message: 'Primero únete a la sala' })

    const piece = Number(msg.piece)
    if (!Number.isInteger(piece) || piece < 0 || piece >= this.room.size) {
      return this.send(ws, { type: 'error', message: 'Pieza inválida' })
    }
    if (this.room.used.some((u) => u.piece === piece)) {
      return this.send(ws, { type: 'error', message: 'Esa pieza ya se partió' })
    }

    const baby = this.room.hidden.find((h) => h.piece === piece)
    const entry = {
      piece,
      by: playerId,
      name: player.name,
      crumb: 1 + Math.floor(Math.random() * 3),
      result: baby ? { text: baby.text, type: baby.type } : null,
    }
    this.room.used.push(entry)
    await this.save()

    this.broadcast({ type: 'cut', cut: entry, finished: this.room.used.length >= this.room.size })
  }

  // ---- Helpers ----

  async save() {
    await this.ctx.storage.put('room', this.room)
  }

  playerList() {
    const online = new Set()
    for (const ws of this.ctx.getWebSockets()) {
      const { playerId } = ws.deserializeAttachment() || {}
      if (playerId) online.add(playerId)
    }
    return Object.entries(this.room.players).map(([id, p]) => ({ id, name: p.name, isHost: p.isHost, online: online.has(id) }))
  }

  publicState() {
    const r = this.room
    return {
      code: r.code,
      size: r.size,
      babyType: r.babyType,
      babies: r.hidden.length,
      used: r.used,
      players: this.playerList(),
      finished: r.used.length >= r.size,
    }
  }

  send(ws, data) {
    try {
      ws.send(JSON.stringify(data))
    } catch {
      /* socket already gone */
    }
  }

  broadcast(data, except = null) {
    const payload = JSON.stringify(data)
    for (const ws of this.ctx.getWebSockets()) {
      if (ws === except) continue
      try {
        ws.send(payload)
      } catch {
        /* socket already gone */
      }
    }
  }
}
