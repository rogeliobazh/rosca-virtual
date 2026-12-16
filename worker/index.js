// Cloudflare Worker: serves the static site and routes the multiplayer API
// (/api/rooms, /ws/:code) to one Durable Object per room.
import { RoscaRoom } from './room.js'

export { RoscaRoom }

// No ambiguous characters (0/O, 1/I/L) so codes are easy to read out loud.
const CODE_CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'
const CODE_RE = /^[A-Z0-9]{4,6}$/

function randomCode(length = 4) {
  const bytes = new Uint8Array(length)
  crypto.getRandomValues(bytes)
  return Array.from(bytes, (b) => CODE_CHARS[b % CODE_CHARS.length]).join('')
}

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json; charset=utf-8' } })

const roomStub = (env, code) => env.ROOMS.get(env.ROOMS.idFromName(code))

export default {
  async fetch(request, env) {
    const url = new URL(request.url)
    const path = url.pathname

    if (path === '/api/rooms' && request.method === 'POST') {
      let settings
      try {
        settings = await request.json()
      } catch {
        return json({ error: 'JSON inválido' }, 400)
      }
      // Codes are short, so retry on the rare collision.
      for (let attempt = 0; attempt < 5; attempt++) {
        const code = randomCode()
        const result = await roomStub(env, code).create(code, settings)
        if (result.error === 'exists') continue
        return json(result, result.error ? 400 : 201)
      }
      return json({ error: 'No se pudo generar un código de sala' }, 503)
    }

    const info = path.match(/^\/api\/rooms\/([A-Za-z0-9]{4,6})$/)
    if (info && request.method === 'GET') {
      const code = info[1].toUpperCase()
      const room = await roomStub(env, code).info()
      return room ? json(room) : json({ error: 'Sala no encontrada' }, 404)
    }

    const ws = path.match(/^\/ws\/([A-Za-z0-9]{4,6})$/)
    if (ws) {
      const code = ws[1].toUpperCase()
      if (!CODE_RE.test(code)) return json({ error: 'Código inválido' }, 400)
      if (request.headers.get('Upgrade') !== 'websocket') return json({ error: 'Se esperaba WebSocket' }, 426)
      return roomStub(env, code).fetch(request)
    }

    if (path.startsWith('/api/') || path.startsWith('/ws/')) return json({ error: 'No encontrado' }, 404)

    return env.ASSETS.fetch(request)
  },
}
