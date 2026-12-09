import { realFacilities } from './facilities'
import { demoCoaches, demoFacilities, demoServices, demoClubs } from './demo'
import { simulatedCoachSlots, simulatedSlots } from '@/lib/slots'
import { courtConflict } from '@/lib/games'
import type { Booking, Facility, Slot } from '@/types'

export const allFacilities: Facility[] = [...realFacilities, ...demoFacilities]
export const facilityById = new Map(allFacilities.map((f) => [f.id, f]))
export const getFacility = (id: string) => facilityById.get(id)
export const servicesFor = (facilityId: string) => demoServices.filter((s) => s.facilityId === facilityId)
export const getService = (id: string) => demoServices.find((s) => s.id === id)
export const getCoach = (id: string) => demoCoaches.find((c) => c.id === id)
export const getClub = (id: string) => demoClubs.find((c) => c.id === id)

export const takenSlotIds = (bookings: Booking[]) =>
  new Set(bookings.filter((b) => b.status === 'confirmed' && b.slotId).map((b) => b.slotId!))

/** Courts and halls are exclusive: one confirmed booking at a time. Gym sessions and classes are not. */
export const isExclusiveService = (serviceId: string) => {
  const k = getService(serviceId)?.kind
  return k === 'court' || k === 'hall'
}

/** Removes slots whose court is already booked (by a booking or a game's court booking) at an overlapping time. */
const withoutConflicts = (slots: Slot[], bookings: Booking[]) =>
  slots.filter((s) => !isExclusiveService(s.serviceId) || !courtConflict(bookings, s.serviceId, s.start, s.durationMin))

/** All simulated slots from demo partners for the next `days` days. */
export function allSlots(bookings: Booking[], days = 7, from = new Date()): Slot[] {
  return withoutConflicts(simulatedSlots(demoServices, from, days, takenSlotIds(bookings)), bookings)
}

export function slotsForFacility(facilityId: string, bookings: Booking[], days = 7): Slot[] {
  return withoutConflicts(simulatedSlots(servicesFor(facilityId), new Date(), days, takenSlotIds(bookings)), bookings)
}

export function coachSlots(coachId: string, bookings: Booking[], days = 7): Slot[] {
  const c = getCoach(coachId)
  if (!c) return []
  return simulatedCoachSlots(c.id, c.pricePerSession, c.sessionMin, new Date(), days, takenSlotIds(bookings)).map((s) => ({ ...s, sport: c.sports[0] }))
}

export { demoCoaches, demoClubs, demoServices, demoFacilities, realFacilities }
