import { describe, expect, it } from 'vitest'
import { EMPTY_FILTERS, filterFacilities } from '../filters'
import { allFacilities } from '@/data'
import { TAMPERE } from '../geo'
import { openState } from '../hours'
import { en } from '@/i18n/en'
import { fi } from '@/i18n/fi'
import { sv } from '@/i18n/sv'
import { translate } from '@/i18n'
import { validateGame } from '../validation'
import { safeExternalUrl } from '../utils'

describe('filters', () => {
  it('Epassi filter never matches unverified facilities', () => {
    const r = filterFacilities(allFacilities, { ...EMPTY_FILTERS, epassi: true }, TAMPERE)
    expect(r.every((f) => f.epassi === true)).toBe(true)
  })
  it('open-now filter only matches facilities with verified hours', () => {
    const r = filterFacilities(allFacilities, { ...EMPTY_FILTERS, openNow: true }, TAMPERE)
    expect(r.every((f) => f.openingHours !== null)).toBe(true)
  })
  it('filters by sport and ownership', () => {
    const r = filterFacilities(allFacilities, { ...EMPTY_FILTERS, sports: ['padel'], ownership: 'private' }, TAMPERE)
    expect(r.length).toBeGreaterThan(5)
    expect(r.every((f) => f.sports.includes('padel') && f.ownership === 'private')).toBe(true)
  })
  it('search is accent-insensitive', () => {
    const r = filterFacilities(allFacilities, { ...EMPTY_FILTERS, query: 'hakametsan' }, TAMPERE)
    expect(r.map((f) => f.name)).toContain('Hakametsän jäähalli')
  })
  it('unknown hours give unknown open state', () => {
    expect(openState({ openingHours: null })).toBe('unknown')
  })
})

describe('i18n', () => {
  it('fi and sv cover every key', () => {
    for (const k of Object.keys(en)) { expect(fi).toHaveProperty(k); expect(sv).toHaveProperty(k) }
  })
  it('slogans per language', () => {
    expect(translate('fi', 'app.slogan')).toBe('Kaikki urheilu samassa apissa.')
    expect(translate('en', 'app.slogan')).toBe('All sports in one app.')
    expect(translate('sv', 'app.slogan')).toBe('All sport i en och samma app.')
  })
})

describe('validation & safety', () => {
  const base = { sport: 'football', title: 'Pickup', description: '', facilityId: 'x', date: '2099-01-01', time: '18:00', durationMin: 60, minPlayers: 4, maxPlayers: 10, ageMin: 18, ageMax: 99, skill: 3, competitiveness: 'casual', intensity: 'moderate', visibility: 'public', price: 0, paymentMethod: 'free' }
  it('accepts a valid game', () => expect(validateGame(base)).toEqual({}))
  it('rejects past dates and inverted player counts', () => {
    const e = validateGame({ ...base, date: '2000-01-01', maxPlayers: 2 })
    expect(e.date).toBe('past'); expect(e.maxPlayers).toBe('lessThanMin')
  })
  it('only allows http(s) external URLs', () => {
    expect(safeExternalUrl('javascript:alert(1)')).toBeNull()
    expect(safeExternalUrl('www.padelfactory.fi')).toBe('https://www.padelfactory.fi/')
  })
})
