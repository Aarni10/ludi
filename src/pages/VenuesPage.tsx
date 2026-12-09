import { useMemo, useState } from 'react'
import { Heart, List, Map as MapIcon, Search, SlidersHorizontal } from 'lucide-react'
import { FacilityCard } from '@/components/facility/FacilityCard'
import { FilterPanel } from '@/components/facility/FilterPanel'
import { FacilityMap } from '@/components/map/FacilityMap'
import { Button, Chip, Input, PageHeader, Select, Empty } from '@/components/ui'
import { useI18n, useLocation } from '@/hooks'
import { useFilters } from '@/store/filters'
import { useStore } from '@/store/useStore'
import { allFacilities } from '@/data'
import { activeFilterCount, filterFacilities, sortFacilities, type SortKey } from '@/lib/filters'
import { TAMPERE, distanceKm } from '@/lib/geo'
import type { FacilityType } from '@/types'

const CATS: { key: string; types: FacilityType[] }[] = [
  { key: 'type.padel_hall', types: ['padel_hall'] },
  { key: 'type.racket_centre', types: ['racket_centre', 'tennis'] },
  { key: 'type.swimming_hall', types: ['swimming_hall', 'outdoor_pool'] },
  { key: 'type.ice_rink', types: ['ice_rink', 'multi_arena'] },
  { key: 'type.sports_hall', types: ['sports_hall', 'football_hall', 'beach_hall'] },
  { key: 'type.climbing', types: ['climbing'] },
  { key: 'type.stadium', types: ['stadium', 'athletics_field'] },
  { key: 'type.gym', types: ['gym'] },
]

export default function VenuesPage() {
  const { t } = useI18n()
  const { filters, set, sort, setSort } = useFilters()
  const reviews = useStore((s) => s.reviews)
  const favourites = useStore((s) => s.favourites)
  const loc = useLocation()
  const origin = loc.pos ?? TAMPERE
  const [view, setView] = useState<'list' | 'map'>('list')
  const [onlyFav, setOnlyFav] = useState(false)
  const [open, setOpen] = useState(false)
  const results = useMemo(() => {
    const base = onlyFav ? allFacilities.filter((f) => favourites.includes(f.id)) : allFacilities
    return sortFacilities(filterFacilities(base, filters, origin, new Date(), (s) => t(`sport.${s}` as never)), sort, origin, reviews)
  }, [filters, origin, sort, reviews, onlyFav, favourites, t])
  const catActive = (types: FacilityType[]) => types.every((x) => filters.types.includes(x)) && filters.types.length === types.length

  return (
    <div>
      <PageHeader title={t('nav.venues')} subtitle={t('map.results', { n: results.length })}
        action={<Button variant="outline" size="icon" onClick={() => setView(view === 'list' ? 'map' : 'list')} aria-label={view === 'list' ? t('common.map') : t('common.list')}>{view === 'list' ? <MapIcon className="h-5 w-5" /> : <List className="h-5 w-5" />}</Button>} />
      <div className="flex gap-2">
        <label className="relative flex-1">
          <span className="sr-only">{t('common.search')}</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <Input value={filters.query} onChange={(e) => set({ query: e.target.value })} placeholder={t('common.search')} className="pl-9" />
        </label>
        <Button variant="outline" onClick={() => setOpen(true)}><SlidersHorizontal className="h-4 w-4" />{t('common.filters')}{activeFilterCount(filters) > 0 && ` (${activeFilterCount(filters)})`}</Button>
        <label className="hidden sm:block">
          <span className="sr-only">{t('common.sortBy')}</span>
          <Select value={sort} onChange={(e) => setSort(e.target.value as SortKey)}>
            {(['distance', 'name', 'price', 'rating', 'slots'] as const).map((k) => <option key={k} value={k}>{t('common.sortBy')}: {t(`sort.${k}`)}</option>)}
          </Select>
        </label>
      </div>
      <div className="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-1 scrollbar-none">
        <Chip active={onlyFav} onClick={() => setOnlyFav((v) => !v)}><Heart className="mr-1 inline h-3 w-3" />{t('venue.saved')}</Chip>
        {CATS.map((c) => <Chip key={c.key} active={catActive(c.types)} onClick={() => set({ types: catActive(c.types) ? [] : c.types })}>{t(c.key as never)}</Chip>)}
      </div>
      <label className="mt-2 block sm:hidden">
        <span className="sr-only">{t('common.sortBy')}</span>
        <Select value={sort} onChange={(e) => setSort(e.target.value as SortKey)}>
          {(['distance', 'name', 'price', 'rating', 'slots'] as const).map((k) => <option key={k} value={k}>{t('common.sortBy')}: {t(`sort.${k}`)}</option>)}
        </Select>
      </label>
      <div className="mt-4">
        {view === 'map' ? (
          <div className="h-[65vh] overflow-hidden rounded-2xl border border-line">
            <FacilityMap facilities={results} userPos={loc.pos} focus={null} />
          </div>
        ) : results.length ? (
          <div className="grid grid-cols-1 gap-x-6 rounded-2xl border border-line bg-surface px-4 md:grid-cols-2">{results.map((f) => <FacilityCard key={f.id} f={f} distance={distanceKm(origin, f)} />)}</div>
        ) : <Empty>{t('slots.empty')}</Empty>}
      </div>
      <FilterPanel open={open} onClose={() => setOpen(false)} count={results.length} />
    </div>
  )
}
