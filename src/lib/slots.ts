import type { Service, Slot } from '@/types'
import { priceForDuration } from './pricing'

/** Tiny deterministic PRNG so simulated availability is stable between renders. */
function hash(str: string): number {
  let h = 2166136261
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) }
  return h >>> 0
}

/**
 * SIMULATED availability for fictional demo businesses and demo coaches only.
 * Every slot carries label 'simulated'. Never used for real facilities.
 */
export function simulatedSlots(services: Service[], from: Date, days: number, taken: Set<string> = new Set()): Slot[] {
  const out: Slot[] = []
  const now = Date.now()
  for (let d = 0; d < days; d++) {
    const date = new Date(from)
    date.setDate(from.getDate() + d)
    date.setMinutes(0, 0, 0)
    const dayKey = date.toISOString().slice(0, 10)
    for (const s of services) {
      for (let h = 8; h <= 21; h++) {
        const key = `${s.id}|${dayKey}|${h}`
        if (hash(key) % 100 > 38) continue // ~38 % of hours are free
        const start = new Date(date)
        start.setHours(h, 0, 0, 0)
        if (start.getTime() < now) continue
        const id = `slot|${key}`
        if (taken.has(id)) continue
        const dur = s.durations[0]
        out.push({ id, serviceId: s.id, facilityId: s.facilityId, sport: s.sport, start: start.toISOString(), durationMin: dur, price: priceForDuration(s.pricePerHour, dur), capacity: s.capacity, label: 'simulated' })
      }
    }
  }
  return out.sort((a, b) => a.start.localeCompare(b.start))
}

export function simulatedCoachSlots(coachId: string, pricePerSession: number, sessionMin: number, from: Date, days: number, taken: Set<string> = new Set()): Slot[] {
  const out: Slot[] = []
  for (let d = 0; d < days; d++) {
    const date = new Date(from)
    date.setDate(from.getDate() + d)
    const dayKey = date.toISOString().slice(0, 10)
    for (const h of [7, 9, 12, 16, 18, 19]) {
      const key = `${coachId}|${dayKey}|${h}`
      if (hash(key) % 100 > 45) continue
      const start = new Date(date)
      start.setHours(h, 0, 0, 0)
      if (start.getTime() < Date.now()) continue
      const id = `cslot|${key}`
      if (taken.has(id)) continue
      out.push({ id, serviceId: `coach:${coachId}`, facilityId: '', coachId, sport: 'gym', start: start.toISOString(), durationMin: sessionMin, price: pricePerSession, capacity: 1, label: 'simulated' })
    }
  }
  return out
}
