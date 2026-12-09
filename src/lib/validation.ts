export interface GameFormValues {
  sport: string; title: string; description: string; facilityId: string; date: string; time: string; durationMin: number
  minPlayers: number; maxPlayers: number; ageMin: number; ageMax: number; skill: number
  competitiveness: string; intensity: string; visibility: string; price: number; paymentMethod: string
}

/** Returns a map of field -> error key. Empty object = valid. */
export function validateGame(v: GameFormValues, now = new Date()): Record<string, string> {
  const e: Record<string, string> = {}
  if (!v.sport) e.sport = 'required'
  if (v.title.trim().length < 3) e.title = 'min3'
  if (v.title.length > 80) e.title = 'max80'
  if (!v.facilityId) e.facilityId = 'required'
  if (!v.date || !v.time) e.date = 'required'
  else if (new Date(`${v.date}T${v.time}`) <= now) e.date = 'past'
  if (!(v.durationMin >= 15 && v.durationMin <= 480)) e.durationMin = 'range'
  if (v.minPlayers < 2) e.minPlayers = 'min2'
  if (v.maxPlayers < v.minPlayers) e.maxPlayers = 'lessThanMin'
  if (v.maxPlayers > 100) e.maxPlayers = 'max100'
  if (v.ageMin < 13 || v.ageMax > 99 || v.ageMin > v.ageMax) e.age = 'range'
  if (v.price < 0 || v.price > 500) e.price = 'range'
  if (v.price > 0 && v.paymentMethod === 'free') e.paymentMethod = 'paidNeedsMethod'
  return e
}

export const isEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s)
