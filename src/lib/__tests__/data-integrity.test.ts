import { describe, expect, it } from 'vitest'
import { realFacilities } from '@/data/facilities'
import { demoFacilities, demoUsers, demoCoaches, demoClubs, makeDemoGames } from '@/data/demo'
import { simulatedSlots } from '../slots'
import { demoServices } from '@/data/demo'

describe('real facility data rules', () => {
  it('has at least 30 real Pirkanmaa facilities', () => {
    expect(realFacilities.length).toBeGreaterThanOrEqual(30)
  })
  it('every real facility has a LIPAS source, coordinates in Pirkanmaa and an address', () => {
    for (const f of realFacilities) {
      expect(f.isDemo).toBe(false)
      expect(f.source.name).toBe('LIPAS')
      expect(f.source.recordId).toMatch(/^\d+$/)
      expect(f.lat).toBeGreaterThan(61.0); expect(f.lat).toBeLessThan(62.4)
      expect(f.lng).toBeGreaterThan(22.5); expect(f.lng).toBeLessThan(25.0)
      expect(f.address).toBeTruthy()
    }
  })
  it('never invents opening hours, prices, Epassi or accessibility for real facilities', () => {
    for (const f of realFacilities) {
      expect(f.openingHours).toBeNull()
      expect(f.priceNote).toBeNull()
      expect(f.epassi).toBeNull()
      expect(f.accessibility).toBeNull()
      expect(f.booking).not.toBe('ludi')
    }
  })
  it('real facility ids are unique', () => {
    expect(new Set(realFacilities.map((f) => f.id)).size).toBe(realFacilities.length)
  })
  it('simulated slots are only generated for demo businesses and always labelled', () => {
    const slots = simulatedSlots(demoServices, new Date(), 7)
    const demoIds = new Set(demoFacilities.map((f) => f.id))
    expect(slots.length).toBeGreaterThan(0)
    for (const s of slots) { expect(demoIds.has(s.facilityId)).toBe(true); expect(s.label).toBe('simulated') }
  })
  it('demo content meets the demo requirements and is labelled', () => {
    expect(demoUsers.length).toBeGreaterThanOrEqual(15)
    expect(demoCoaches.length).toBeGreaterThanOrEqual(5)
    expect(demoFacilities.length).toBeGreaterThanOrEqual(5)
    expect(demoClubs.length).toBeGreaterThanOrEqual(3)
    for (const f of demoFacilities) { expect(f.isDemo).toBe(true); expect(f.name).toMatch(/\(demo\)/); expect(f.address).toBeNull() }
    for (const g of makeDemoGames()) expect(g.isDemo).toBe(true)
  })
})
