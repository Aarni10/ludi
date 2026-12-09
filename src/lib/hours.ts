import type { Facility } from '@/types'

export type OpenState = 'open' | 'closed' | 'unknown'

export function openState(f: Pick<Facility, 'openingHours'>, now = new Date()): OpenState {
  if (!f.openingHours) return 'unknown'
  const dayIdx = (now.getDay() + 6) % 7
  const today = f.openingHours[dayIdx]
  if (!today) return 'closed'
  const mins = now.getHours() * 60 + now.getMinutes()
  const [oh, om] = today.open.split(':').map(Number)
  const [ch, cm] = today.close.split(':').map(Number)
  return mins >= oh * 60 + om && mins < ch * 60 + cm ? 'open' : 'closed'
}
