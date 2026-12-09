import type { Facility } from '@/types'

export const isWinter = (d: Date) => d.getMonth() >= 10 || d.getMonth() <= 2
const isSummer = (d: Date) => d.getMonth() >= 4 && d.getMonth() <= 8

export function applySeason(f: Facility, d = new Date()): Facility {
  const w = isWinter(d)
  switch (f.seasonFlag) {
    case 'W': return w ? f : { ...f, closedNow: true }
    case 'WH': return w ? f : { ...f, hiddenNow: true }
    case 'S': return isSummer(d) ? f : { ...f, closedNow: true }
    case 'H': return w ? { ...f, hiddenNow: true } : f
    case 'F': return w ? { ...f, type: 'outdoor_rink', sports: ['ice_hockey', 'ice_skating'] } : f
    case 'R': return w ? f : { ...f, type: 'ball_field', sports: ['football', 'pesapallo'] }
    default: return f
  }
}

export const seasonMonths = (f: Facility): 'winter' | 'summer' | null =>
  f.seasonFlag === 'W' || f.seasonFlag === 'WH' ? 'winter' : f.seasonFlag === 'S' || f.seasonFlag === 'H' ? 'summer' : null
