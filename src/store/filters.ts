import { create } from 'zustand'
import { EMPTY_FILTERS, type FacilityFilters, type SortKey } from '@/lib/filters'

export const useFilters = create<{ filters: FacilityFilters; sort: SortKey; set: (p: Partial<FacilityFilters>) => void; setSort: (s: SortKey) => void; reset: () => void }>((set) => ({
  filters: EMPTY_FILTERS,
  sort: 'distance',
  set: (p) => set((s) => ({ filters: { ...s.filters, ...p } })),
  setSort: (sort) => set({ sort }),
  reset: () => set({ filters: EMPTY_FILTERS }),
}))
