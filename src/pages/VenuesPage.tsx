import { useMemo, useState } from 'react'
import { Heart, Search, SlidersHorizontal } from 'lucide-react'
import { FacilityCard } from '@/components/facility/FacilityCard'
import { FilterPanel } from '@/components/facility/FilterPanel'
import { Button, Chip, Input, PageHeader, Empty } from '@/components/ui'
import { useI18n, useLocation } from '@/hooks'
import { useFilters } from '@/store/filters'
import { useStore } from '@/store/useStore'
import { allFacilities, browseFacilities } from '@/data'
import { activeFilterCount, filterFacilities, sortFacilities } from '@/lib/filters'
import { TAMPERE, distanceKm } from '@/lib/geo'
import type { FacilityType } from '@/types'

const CATS: { key: string; types: FacilityType[] }[] = [
  { key: 'type.ball_field', types: ['ball_field', 'court', 'athletics_field'] },
  { key: 'type.outdoor_rink', types: ['outdoor_rink'] },
  { key: 'type.padel_hall', types: ['padel_hall'] },
  { key: 'type.racket_centre', types: ['racket_centre', 'tennis'] },
  { key: 'type.swimming_hall', types: ['swimming_hall', 'outdoor_pool'] },
  { key: 'type.ice_rink', types: ['ice_rink', 'multi_arena'] },
  { key: 'type.sports_hall', types: ['sports_hall', 'football_hall', 'beach_hall'] },
  { key: 'type.gym', types: ['gym', 'outdoor_gym'] },
]

export default function VenuesPage() {
  const { t } = useI18n()
  const { filters, set } = useFilters()
  const reviews = useStore((s) => s.reviews)
  const favourites = useStore((s) => s.favourites)
  const loc = useLocation()
  const origin = loc.pos ?? TAMPERE
  const [onlyFav, setOnlyFav] = useState(false)
  const [open, setOpen] = useState(false)
  const [limit, setLimit] = useState(60)
  const results = useMemo(() => {
    const base = onlyFav ? allFacilities.filter((f) => favourites.includes(f.id)) : browseFacilities
    return sortFacilities(filterFacilities(base, filters, origin, new Date(), (s) => t(`sport.${s}` as never)), 'distance', origin, reviews)
  }, [filters, origin, reviews, onlyFav, favourites, t])
  const catActive = (types: FacilityType[]) => types.every((x) => filters.types.includes(x)) && filters.types.length === types.length
  const n = activeFilterCount(filters)

  return (
    <div>
      <PageHeader title={t('nav.venues')} />
      <div className="flex gap-2">
        <label className="relative flex-1">
          <span className="sr-only">{t('common.search')}</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <Input value={filters.query} onChange={(e) => set({ query: e.target.value })} placeholder={t('common.search')} className="pl-9" />
        </label>
        <Button variant="outline" size="icon" onClick={() => setOpen(true)} aria-label={t('common.filters')} className="relative">
          <SlidersHorizontal className="h-4 w-4" />
          {n > 0 && <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-fg">{n}</span>}
        </Button>
      </div>
      <div className="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-1 scrollbar-none">
        <Chip active={onlyFav} onClick={() => setOnlyFav((v) => !v)}><Heart className="mr-1 inline h-3 w-3" />{t('venue.saved')}</Chip>
        {CATS.map((c) => <Chip key={c.key} active={catActive(c.types)} onClick={() => set({ types: catActive(c.types) ? [] : c.types })}>{t(c.key as never)}</Chip>)}
      </div>
      <div className="mt-4">
        {results.length ? (
          <div className="grid grid-cols-1 gap-x-6 rounded-2xl border border-line bg-surface px-4 md:grid-cols-2">{results.slice(0, limit).map((f) => <FacilityCard key={f.id} f={f} distance={distanceKm(origin, f)} />)}</div>
        ) : <Empty>{t('slots.empty')}</Empty>}
        {results.length > limit && <Button variant="outline" className="mt-3 w-full" onClick={() => setLimit((n) => n + 60)}>{t('common.showMore')} ({results.length - limit})</Button>}
      </div>
      <FilterPanel open={open} onClose={() => setOpen(false)} count={results.length} />
    </div>
  )
}
