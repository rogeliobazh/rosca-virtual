// One Durable Object per room. Holds the secret baby positions, who cut what,
// the turn order and the connected players. Uses the WebSocket hibernation API
// so idle rooms cost nothing. Rooms delete themselves 24 hours after creation.
//
// Lifecycle: lobby (players join, host picks order and mode) -> playing
// (turns go round and round until every slice is cut, or the host ends it)
// -> finished (unfound babies are revealed).
import { DurableObject } from 'cloudflare:workers'

const ROOM_TTL_MS = 24 * 60 * 60 * 1000
const SIZES = [10, 20, 30, 50]
const BABY_TYPES = ['bebe', 'grogu']
const PRIZE_TYPES = ['castigo', 'premio']
const MODES = ['turns', 'free']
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
      // Rooms created before lobbies and turns existed: keep them playable.
      if (this.room && !this.room.order) {
        Object.assign(this.room, { order: Object.keys(this.room.players), turn: 0, status: 'playing', mode: 'free' })
      }
    })
  }

  // Usage counters live in a global Durable Object; never block on them.
  count(event) {
    try {
      const stub = this.env.STATS.get(this.env.STATS.idFromName('global'))
      this.ctx.waitUntil(stub.record(event).catch(() => {}))
    } catch {
      /* stats are best effort */
    }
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
      order: [],
      turn: 0,
      status: 'lobby',
      mode: 'turns',
      hostToken: randomToken(),
      createdAt: Date.now(),
    }
    await this.save()
    await this.ctx.storage.setAlarm(Date.now() + ROOM_TTL_MS)
    this.count('rooms')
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
    if (msg.type === 'join') return this.join(ws, msg)

    const player = this.playerOf(ws)
    if (!player) return this.send(ws, { type: 'error', message: 'Primero únete a la sala' })

    switch (msg.type) {
      case 'cut':
        return this.cut(ws, player, msg)
      case 'start':
      case 'shuffle':
      case 'mode':
      case 'skip':
      case 'end':
        if (!player.isHost) return this.send(ws, { type: 'error', message: 'Solo el anfitrión puede hacer eso' })
        return this.hostAction(ws, msg)
      default:
        return this.send(ws, { type: 'error', message: 'Acción desconocida' })
    }
  }

  async webSocketClose() {
    this.broadcastState()
  }

  async webSocketError() {
    this.broadcastState()
  }

  // ---- Players ----

  playerOf(ws) {
    const { playerId } = ws.deserializeAttachment() || {}
    const player = playerId && this.room.players[playerId]
    return player ? { id: playerId, ...player } : null
  }

  async join(ws, msg) {
    const isHost = typeof msg.hostToken === 'string' && msg.hostToken === this.room.hostToken
    const name = cleanName(msg.name)
    if (!name) return this.send(ws, { type: 'error', message: 'Escribe tu nombre' })

    let playerId = typeof msg.playerId === 'string' && /^[a-z0-9-]{8,40}$/i.test(msg.playerId) ? msg.playerId : null
    const known = playerId && this.room.players[playerId]
    if (!known) {
      if (Object.keys(this.room.players).length >= MAX_PLAYERS) {
        return this.send(ws, { type: 'error', message: 'La sala está llena' })
      }
      playerId = playerId || randomToken()
      this.count('players')
    }
    this.room.players[playerId] = { name, isHost: isHost || known?.isHost || false }
    // Late arrivals queue at the end; nobody is in the order twice.
    if (!this.room.order.includes(playerId)) this.room.order.push(playerId)
    await this.save()

    ws.serializeAttachment({ playerId })
    this.send(ws, { type: 'joined', you: { id: playerId, name, isHost: this.room.players[playerId].isHost } })
    this.broadcastState()
  }

  // ---- Game actions ----

  async cut(ws, player, msg) {
    const room = this.room
    if (room.status !== 'playing') {
      return this.send(ws, { type: 'error', message: room.status === 'lobby' ? 'La rosca aún no empieza' : 'La rosca ya terminó' })
    }
    if (room.mode === 'turns' && this.currentPlayerId() !== player.id) {
      return this.send(ws, { type: 'error', message: 'No es tu turno' })
    }
    const piece = Number(msg.piece)
    if (!Number.isInteger(piece) || piece < 0 || piece >= room.size) {
      return this.send(ws, { type: 'error', message: 'Pieza inválida' })
    }
    if (room.used.some((u) => u.piece === piece)) {
      return this.send(ws, { type: 'error', message: 'Esa pieza ya se partió' })
    }

    const baby = room.hidden.find((h) => h.piece === piece)
    const entry = {
      piece,
      by: player.id,
      name: player.name,
      crumb: 1 + Math.floor(Math.random() * 3),
      result: baby ? { text: baby.text, type: baby.type } : null,
    }
    room.used.push(entry)
    if (room.used.length >= room.size) room.status = 'finished'
    else if (room.mode === 'turns') this.advanceTurn()
    await this.save()
    this.count('cuts')
    if (room.status === 'finished') this.count('finished')

    this.broadcast({ type: 'cut', cut: entry })
    this.broadcastState()
  }

  async hostAction(ws, msg) {
    const room = this.room
    switch (msg.type) {
      case 'start':
        if (room.status !== 'lobby') return this.send(ws, { type: 'error', message: 'La rosca ya empezó' })
        if (room.order.length === 0) return this.send(ws, { type: 'error', message: 'No hay nadie en la sala' })
        room.status = 'playing'
        room.turn = 0
        break
      case 'shuffle':
        if (room.status !== 'lobby') return this.send(ws, { type: 'error', message: 'Solo se puede revolver antes de empezar' })
        shuffle(room.order)
        break
      case 'mode':
        if (room.status !== 'lobby') return this.send(ws, { type: 'error', message: 'Solo se puede cambiar antes de empezar' })
        if (!MODES.includes(msg.mode)) return this.send(ws, { type: 'error', message: 'Modo inválido' })
        room.mode = msg.mode
        break
      case 'skip':
        if (room.status !== 'playing' || room.mode !== 'turns') return this.send(ws, { type: 'error', message: 'No hay turno que saltar' })
        this.advanceTurn()
        break
      case 'end':
        if (room.status === 'finished') return
        room.status = 'finished'
        this.count('finished')
        break
    }
    await this.save()
    this.broadcastState()
  }

  currentPlayerId() {
    const { order, turn } = this.room
    return order.length ? order[turn % order.length] : null
  }

  advanceTurn() {
    const { order } = this.room
    if (order.length) this.room.turn = (this.room.turn + 1) % order.length
  }

  // ---- Helpers ----

  async save() {
    await this.ctx.storage.put('room', this.room)
  }

  onlineIds() {
    const online = new Set()
    for (const ws of this.ctx.getWebSockets()) {
      const { playerId } = ws.deserializeAttachment() || {}
      if (playerId) online.add(playerId)
    }
    return online
  }

  publicState() {
    const r = this.room
    const online = this.onlineIds()
    const players = r.order
      .filter((id) => r.players[id])
      .map((id) => ({ id, name: r.players[id].name, isHost: r.players[id].isHost, online: online.has(id) }))
    const cutPieces = new Set(r.used.map((u) => u.piece))
    return {
      code: r.code,
      size: r.size,
      babyType: r.babyType,
      babies: r.hidden.length,
      status: r.status,
      mode: r.mode,
      used: r.used,
      players,
      currentPlayerId: r.status === 'playing' && r.mode === 'turns' ? this.currentPlayerId() : null,
      // Only once the rosca is over: where the babies nobody found were hiding.
      reveal: r.status === 'finished' ? r.hidden.filter((h) => !cutPieces.has(h.piece)) : [],
    }
  }

  send(ws, data) {
    try {
      ws.send(JSON.stringify(data))
    } catch {
      /* socket already gone */
    }
  }

  broadcast(data) {
    const payload = JSON.stringify(data)
    for (const ws of this.ctx.getWebSockets()) {
      try {
        ws.send(payload)
      } catch {
        /* socket already gone */
      }
    }
  }

  broadcastState() {
    this.broadcast({ type: 'state', room: this.publicState() })
  }
}
