import { reactive } from 'vue'

const PLAYER_KEY = 'rosca:player'
const hostKey = (code) => `rosca:host:${code}`

export const roomUrl = (code) => `${window.location.origin}/r/${code}`

export function getPlayer() {
  try {
    return JSON.parse(localStorage.getItem(PLAYER_KEY)) || {}
  } catch {
    return {}
  }
}

export function savePlayer(player) {
  localStorage.setItem(PLAYER_KEY, JSON.stringify(player))
}

export const getHostToken = (code) => localStorage.getItem(hostKey(code))

export async function createRoom(settings) {
  const res = await fetch('/api/rooms', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(settings),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error || 'No se pudo crear la sala')
  localStorage.setItem(hostKey(data.code), data.hostToken)
  return data.code
}

export async function fetchRoom(code) {
  const res = await fetch(`/api/rooms/${encodeURIComponent(code)}`)
  if (res.status === 404) return null
  if (!res.ok) throw new Error('No se pudo consultar la sala')
  return res.json()
}

// Live connection to a room. `state` is reactive; `on(event, fn)` listens to
// server events ('cut', 'error'). Reconnects automatically if the socket drops.
export function connectRoom(code, { name, playerId, hostToken }) {
  const state = reactive({ status: 'connecting', room: null, you: null, error: null })
  const listeners = {}
  let ws = null
  let closed = false
  let retryDelay = 1000

  const emit = (event, data) => (listeners[event] || []).forEach((fn) => fn(data))

  function open() {
    const protocol = window.location.protocol === 'https:' ? 'wss' : 'ws'
    ws = new WebSocket(`${protocol}://${window.location.host}/ws/${code}`)
    ws.onopen = () => {
      retryDelay = 1000
      ws.send(JSON.stringify({ type: 'join', name, playerId, hostToken }))
    }
    ws.onmessage = (event) => {
      let msg
      try {
        msg = JSON.parse(event.data)
      } catch {
        return
      }
      switch (msg.type) {
        case 'joined':
          state.you = msg.you
          state.status = 'open'
          state.error = null
          break
        case 'state':
          state.room = msg.room
          break
        case 'cut':
          emit('cut', msg.cut)
          break
        case 'error':
          state.error = msg.message
          emit('error', msg.message)
          break
      }
    }
    ws.onclose = (event) => {
      if (closed) return
      state.status = 'reconnecting'
      if (event.reason) state.error = event.reason
      setTimeout(open, retryDelay)
      retryDelay = Math.min(retryDelay * 2, 10000)
    }
  }

  const send = (data) => {
    if (ws?.readyState === WebSocket.OPEN) ws.send(JSON.stringify(data))
  }

  open()

  return {
    state,
    on(event, fn) {
      ;(listeners[event] ||= []).push(fn)
    },
    cut: (piece) => send({ type: 'cut', piece }),
    start: () => send({ type: 'start' }),
    shuffle: () => send({ type: 'shuffle' }),
    setMode: (mode) => send({ type: 'mode', mode }),
    skip: () => send({ type: 'skip' }),
    end: () => send({ type: 'end' }),
    close() {
      closed = true
      ws?.close()
    },
  }
}
