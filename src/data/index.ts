import { realFacilities } from './facilities'
import { buildAreas } from './areas'
import { applySeason } from '@/lib/season'
import { demoCoaches, demoFacilities, demoServices, demoClubs } from './demo'
import { simulatedCoachSlots, simulatedSlots } from '@/lib/slots'
import { courtConflict } from '@/lib/games'
import type { Booking, Facility, Slot } from '@/types'

const seasonal = realFacilities.map((f) => applySeason(f))
const live = seasonal.filter((f) => !f.hiddenNow)
const built = buildAreas(live)
export const areaOf = built.areaOf
export const allFacilities: Facility[] = [...seasonal, ...demoFacilities, ...built.areas]
export const browseFacilities: Facility[] = [...built.areas, ...live.filter((f) => !areaOf.has(f.id)), ...demoFacilities]
export const venueFacilities: Facility[] = [...live.filter((f) => !f.closedNow), ...demoFacilities]
export const facilityById = new Map(allFacilities.map((f) => [f.id, f]))
export const getFacility = (id: string) => facilityById.get(id)
export const servicesFor = (facilityId: string) => demoServices.filter((s) => s.facilityId === facilityId)
export const getService = (id: string) => demoServices.find((s) => s.id === id)
const basePrices = new Map(demoServices.map((s) => [s.id, s.pricePerHour]))
export const applyPriceOverrides = (o: Record<string, number>) => demoServices.forEach((s) => { s.pricePerHour = o[s.id] ?? basePrices.get(s.id)! })
export const getCoach = (id: string) => demoCoaches.find((c) => c.id === id)
export const getClub = (id: string) => demoClubs.find((c) => c.id === id)

export const takenSlotIds = (bookings: Booking[]) =>
  new Set(bookings.filter((b) => b.status === 'confirmed' && b.slotId).map((b) => b.slotId!))

export const isExclusiveService = (serviceId: string) => {
  const k = getService(serviceId)?.kind
  return k === 'court' || k === 'hall'
}

const withoutConflicts = (slots: Slot[], bookings: Booking[]) =>
  slots.filter((s) => !isExclusiveService(s.serviceId) || !courtConflict(bookings, s.serviceId, s.start, s.durationMin))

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
