// One global Durable Object that only counts things. No names, no IPs, no
// room codes: just how many rooms, players, cuts, finished rooms and solo
// games there were, per day (Mexico City time) and in total.
import { DurableObject } from 'cloudflare:workers'

export const EVENTS = ['rooms', 'players', 'cuts', 'finished', 'solo']

const dayFormat = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'America/Mexico_City',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
})
const today = () => dayFormat.format(new Date())

export class RoscaStats extends DurableObject {
  async record(event) {
    if (!EVENTS.includes(event)) return
    const day = today()
    const counts = (await this.ctx.storage.get(day)) || {}
    counts[event] = (counts[event] || 0) + 1
    await this.ctx.storage.put(day, counts)
  }

  async summary() {
    const all = await this.ctx.storage.list()
    const totals = Object.fromEntries(EVENTS.map((e) => [e, 0]))
    const days = []
    for (const [day, counts] of all) {
      days.push({ day, ...Object.fromEntries(EVENTS.map((e) => [e, counts[e] || 0])) })
      for (const e of EVENTS) totals[e] += counts[e] || 0
    }
    days.sort((a, b) => (a.day < b.day ? 1 : -1))
    return { totals, days, today: today() }
  }
}
