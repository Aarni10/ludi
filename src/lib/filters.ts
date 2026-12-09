import type { Facility, FacilityType, Review, SportId } from '@/types'
import { distanceKm, type LatLng } from './geo'
import { openState } from './hours'
import { demoServices } from '@/data/demo'

export interface FacilityFilters {
  query: string
  sports: SportId[]
  ownership: 'all' | 'public' | 'private'
  setting: 'all' | 'indoor' | 'outdoor'
  cost: 'all' | 'free' | 'paid'
  openNow: boolean
  hasSlots: boolean
  epassi: boolean
  accessible: boolean
  types: FacilityType[]
  maxDistanceKm: number | null
  maxPrice: number | null
  city: string
}

export const EMPTY_FILTERS: FacilityFilters = {
  query: '', sports: [], ownership: 'all', setting: 'all', cost: 'all', openNow: false, hasSlots: false,
  epassi: false, accessible: false, types: [], maxDistanceKm: null, maxPrice: null, city: '',
}

export const activeFilterCount = (f: FacilityFilters) =>
  [f.sports.length > 0, f.ownership !== 'all', f.setting !== 'all', f.cost !== 'all', f.openNow, f.hasSlots, f.epassi, f.accessible, f.types.length > 0, f.maxDistanceKm != null, f.maxPrice != null, !!f.city].filter(Boolean).length

/** Lowest known (demo) hourly price for a facility, or null when no verified/demo price exists. */
export function minPrice(f: Facility): number | null {
  const prices = demoServices.filter((s) => s.facilityId === f.id).map((s) => s.pricePerHour)
  return prices.length ? Math.min(...prices) : null
}

export const hasBookableSlots = (f: Facility) => f.booking === 'ludi' && demoServices.some((s) => s.facilityId === f.id)

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')

export function filterFacilities(list: Facility[], f: FacilityFilters, origin: LatLng, now = new Date(), sportLabel?: (s: SportId) => string): Facility[] {
  const q = norm(f.query.trim())
  return list.filter((x) => {
    if (q) {
      const hay = norm([x.name, x.city, x.address ?? '', ...x.sports, ...(sportLabel ? x.sports.map(sportLabel) : [])].join(' '))
      if (!hay.includes(q)) return false
    }
    if (f.sports.length && !x.sports.some((s) => f.sports.includes(s))) return false
    if (f.ownership !== 'all' && x.ownership !== f.ownership) return false
    if (f.setting === 'indoor' && !x.indoor) return false
    if (f.setting === 'outdoor' && x.indoor) return false
    if (f.types.length && !f.types.includes(x.type)) return false
    if (f.city && x.city.toLowerCase() !== f.city.toLowerCase()) return false
    if (f.openNow && openState(x, now) !== 'open') return false
    if (f.hasSlots && !hasBookableSlots(x)) return false
    // Only VERIFIED Epassi acceptance counts – unknown (null) never passes.
    if (f.epassi && x.epassi !== true) return false
    if (f.accessible && !x.accessibility) return false
    const price = minPrice(x)
    if (f.cost === 'free' && price !== 0) return false
    if (f.cost === 'paid' && !(price != null && price > 0)) return false
    if (f.maxPrice != null && (price == null || price > f.maxPrice)) return false
    if (f.maxDistanceKm != null && distanceKm(origin, x) > f.maxDistanceKm) return false
    return true
  })
}

export type SortKey = 'distance' | 'name' | 'price' | 'rating' | 'slots'

export function avgRating(reviews: Review[], kind: Review['target']['kind'], id: string): number | null {
  const rs = reviews.filter((r) => r.target.kind === kind && r.target.id === id)
  return rs.length ? rs.reduce((s, r) => s + r.rating, 0) / rs.length : null
}

export function sortFacilities(list: Facility[], key: SortKey, origin: LatLng, reviews: Review[]): Facility[] {
  const arr = [...list]
  const d = (x: Facility) => distanceKm(origin, x)
  switch (key) {
    case 'name': return arr.sort((a, b) => a.name.localeCompare(b.name, 'fi'))
    case 'price': return arr.sort((a, b) => (minPrice(a) ?? Infinity) - (minPrice(b) ?? Infinity) || d(a) - d(b))
    case 'rating': return arr.sort((a, b) => (avgRating(reviews, 'facility', b.id) ?? -1) - (avgRating(reviews, 'facility', a.id) ?? -1) || d(a) - d(b))
    case 'slots': return arr.sort((a, b) => Number(hasBookableSlots(b)) - Number(hasBookableSlots(a)) || d(a) - d(b))
    default: return arr.sort((a, b) => d(a) - d(b))
  }
}
