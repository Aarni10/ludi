import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { CalendarClock, Crosshair, GraduationCap, List, Map as MapIcon, Search, SlidersHorizontal, Swords, Trophy, X, Layers, MapPin } from 'lucide-react'
import { FacilityMap, PUBLIC_FILL, PRIVATE_FILL, CLOSED_FILL } from '@/components/map/FacilityMap'
import { FacilityCard } from '@/components/facility/FacilityCard'
import { FilterPanel } from '@/components/facility/FilterPanel'
import { CoachList, MapPanel, NearList, fmtKm, type PanelTab } from '@/components/map/MapPanel'
import { SportIcon } from '@/lib/sportIcons'
import { Button, Chip, Badge } from '@/components/ui'
import { useI18n, useLocation } from '@/hooks'
import { useStore } from '@/store/useStore'
import { useFilters } from '@/store/filters'
import { browseFacilities, allSlots, getFacility, getService } from '@/data'
import { activeFilterCount, filterFacilities, sortFacilities } from '@/lib/filters'
import { TAMPERE, distanceKm, type LatLng } from '@/lib/geo'
import { cn, fmtTime, isSameDay, eur } from '@/lib/utils'
import type { Facility, SportId } from '@/types'

const QUICK: SportId[] = ['gym', 'football', 'padel', 'floorball', 'tennis', 'basketball', 'swimming', 'ice_hockey', 'badminton', 'climbing']

export function Legend() {
  const { t } = useI18n()
  const row = (el: React.ReactNode, label: string) => <li className="flex items-center gap-2.5">{el}<span>{label}</span></li>
  const mark = (bg: string, round: boolean) => <span className={cn('inline-block h-4 w-4 shrink-0 border border-ink/20', round ? 'rounded-full' : 'rounded-[5px]')} style={{ background: bg }} />
  return (
    <ul className="space-y-2 text-xs">
      {row(mark(PUBLIC_FILL, true), t('map.legendPublic'))}
      {row(mark(PRIVATE_FILL, true), t('map.legendPrivate'))}
      {row(mark(CLOSED_FILL, true), t('map.legendClosedSeason'))}
      {row(mark('#8a8a8a', false), t('map.legendIndoor'))}
      {row(mark('#8a8a8a', true), t('map.legendOutdoor'))}
      {row(<span className="relative">{mark(PUBLIC_FILL, true)}<span className="absolute -right-2 -top-1.5 rounded-full bg-surface px-1 text-[9px] font-bold shadow">3</span></span>, t('map.legendArea'))}
      {row(<span className="inline-flex h-4 w-4 items-center justify-center rounded-full text-[8px] font-bold text-[#141414]" style={{ background: '#fff', boxShadow: `0 0 0 2px ${PRIVATE_FILL}` }}>12</span>, t('map.legendCluster'))}
      {row(<span className="inline-flex h-4 w-4 items-center justify-center rounded bg-[#c99a06] text-[10px] font-bold text-[#141414]">+</span>, t('map.legendGame'))}
    </ul>
  )
}

function Today({ origin }: { origin: LatLng }) {
  const { t, lang } = useI18n()
  const games = useStore((s) => s.games)
  const events = useStore((s) => s.events)
  const bookings = useStore((s) => s.bookings)
  const today = new Date()
  const items = useMemo(() => {
    const g = games.filter((x) => x.status === 'open' && x.visibility === 'public' && isSameDay(new Date(x.start), today) && new Date(x.start) > today)
      .map((x) => ({ kind: 'game' as const, id: x.id, title: x.title, start: x.start, facilityId: x.facilityId, link: `/games/${x.id}`, extra: `${x.participants.length}/${x.maxPlayers}` }))
    const e = events.filter((x) => isSameDay(new Date(x.start), today))
      .map((x) => ({ kind: 'event' as const, id: x.id, title: x.title, start: x.start, facilityId: x.facilityId, link: `/events/${x.id}`, extra: '' }))
    const s = allSlots(bookings, 1).slice(0, 4)
      .map((x) => ({ kind: 'slot' as const, id: x.id, title: getService(x.serviceId)?.name ?? '', start: x.start, facilityId: x.facilityId, link: `/venues/${x.facilityId}`, extra: eur(x.price, lang) }))
    return [...g, ...e, ...s].sort((a, b) => a.start.localeCompare(b.start))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [games, events, bookings, lang])
  if (!items.length) return <p className="text-sm text-muted">{t('map.nothingToday')}</p>
  return (
    <ul className="space-y-2">
      {items.map((it) => {
        const f = getFacility(it.facilityId)
        const Icon = it.kind === 'game' ? Swords : it.kind === 'event' ? Trophy : CalendarClock
        return (
          <li key={it.id}>
            <Link to={it.link} className="flex items-center gap-3 rounded-xl p-2 hover:bg-ink/5">
              <span className={cn('flex h-9 w-9 shrink-0 items-center justify-center rounded-xl', it.kind === 'slot' ? 'bg-purple-500/12 text-purple-600' : 'bg-accent text-accent-fg')}><Icon className="h-4 w-4" /></span>
              <span className="min-w-0 flex-1">
                <span className="line-clamp-1 text-sm font-semibold">{it.title}</span>
                <span className="line-clamp-1 text-xs text-muted">{fmtTime(it.start, lang)} · {f?.name}{f ? ` · ${distanceKm(origin, f).toFixed(1)} km` : ''}</span>
              </span>
              {it.kind !== 'slot' && it.extra && <Badge>{it.extra}</Badge>}
            </Link>
          </li>
        )
      })}
    </ul>
  )
}

export default function MapPage() {
  const { t } = useI18n()
  const { filters, set, sort } = useFilters()
  const reviews = useStore((s) => s.reviews)
  const games = useStore((s) => s.games)
  const events = useStore((s) => s.events)
  const loc = useLocation()
  const origin = loc.pos ?? TAMPERE
  const [view, setView] = useState<'map' | 'list'>('map')
  const [filterOpen, setFilterOpen] = useState(false)
  const [selected, setSelected] = useState<Facility | null>(null)
  const [focus, setFocus] = useState<LatLng | null>(null)
  const [showEvents, setShowEvents] = useState(true)
  const [params] = useSearchParams()
  const initialPanel = params.get('panel') as PanelTab | null
  const [panel, setPanel] = useState<PanelTab>(initialPanel ?? 'near')
  const [panelOpen, setPanelOpen] = useState(() => !!initialPanel || typeof window === 'undefined' || window.innerWidth >= 768)
  const [coachMode, setCoachMode] = useState(initialPanel === 'coaches')
  const affiliations = useStore((s) => s.affiliations)
  const [legendOpen, setLegendOpen] = useState(false)

  const [listLimit, setListLimit] = useState(60)
  const searching = filters.query.trim().length > 0
  const results = useMemo(
    () => {
      const coachIds = new Set(affiliations.filter((a) => a.status === 'approved').map((a) => a.facilityId))
      const base = coachMode ? browseFacilities.filter((f) => coachIds.has(f.id)) : browseFacilities
      return sortFacilities(filterFacilities(base, filters, origin, new Date(), (s) => t(`sport.${s}` as never)), searching ? 'distance' : sort, origin, reviews)
    },
    [filters, origin, sort, reviews, t, searching, coachMode, affiliations],
  )
  const [searchOpen, setSearchOpen] = useState(false)
  const pick = (f: Facility) => { setSelected(f); setFocus({ lat: f.lat, lng: f.lng }); setSearchOpen(false); setView('map') }
  const onType = (q: string) => {
    set({ query: q })
    setSearchOpen(true)
    if (q && loc.status === 'idle') loc.request()
  }
  const visibleGames = showEvents ? games.filter((g) => g.status === 'open' && g.visibility === 'public' && new Date(g.start) > new Date()) : []
  const visibleEvents = showEvents ? events.filter((e) => new Date(e.start) > new Date()) : []
  const nFilters = activeFilterCount(filters)
  const toggleSport = (sp: SportId) => set({ sports: filters.sports.includes(sp) ? filters.sports.filter((x) => x !== sp) : [...filters.sports, sp] })
  const toggleCoaches = () => { const on = !coachMode; setCoachMode(on); if (on) { setPanel('coaches'); setPanelOpen(true) } else if (panel === 'coaches') setPanel('near') }
  const chipCls = (on: boolean) => cn('inline-flex items-center gap-1.5', on ? '!bg-primary !text-primary-fg' : 'map-ctl')

  const locate = () => {
    loc.request()
    if (loc.pos) setFocus({ ...loc.pos })
  }

  useEffect(() => { if (loc.pos) setFocus(loc.pos) }, [loc.pos])

  return (
    <div className="relative h-[calc(100dvh-3.5rem-env(safe-area-inset-top))] md:h-screen">

      <div className={cn("absolute inset-x-0 top-0 space-y-2 p-3 md:left-0 md:right-auto md:w-[440px] md:pt-4", searching && searchOpen ? "z-[860]" : "z-[800]")}>
        <div className="flex gap-2">
          <label className="map-ctl flex h-12 flex-1 items-center gap-2 rounded-2xl px-3.5">
            <Search className="h-5 w-5 text-muted" aria-hidden />
            <span className="sr-only">{t('common.search')}</span>
            <input value={filters.query} onChange={(e) => onType(e.target.value)} onFocus={() => setSearchOpen(true)} onKeyDown={(e) => { if (e.key === 'Enter' && results[0]) { pick(results[0]); (e.target as HTMLInputElement).blur() } }} enterKeyHint="search" placeholder={t('map.title')} className="h-full min-w-0 flex-1 bg-transparent text-[15px] text-ink outline-none placeholder:text-muted" />
            {filters.query && <button onClick={() => { set({ query: '' }); setSearchOpen(false) }} aria-label={t('common.clear')}><X className="h-4 w-4 text-muted" /></button>}
          </label>
          <Button variant="ghost" className="map-ctl relative h-12 w-12 rounded-2xl p-0" onClick={() => setFilterOpen(true)} aria-label={t('common.filters')}>
            <SlidersHorizontal className="h-5 w-5" />
            {nFilters > 0 && <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-fg">{nFilters}</span>}
          </Button>
        </div>
        <div className="-mx-3 flex gap-2 overflow-x-auto px-3 pb-1 scrollbar-none">
          <Chip active={!filters.sports.length && !coachMode} onClick={() => { set({ sports: [] }); setCoachMode(false); if (panel === 'coaches') setPanel('near') }} className={chipCls(!filters.sports.length && !coachMode)}>{t('common.all')}</Chip>
          <Chip active={coachMode} onClick={toggleCoaches} className={chipCls(coachMode)} data-testid="chip-coaches"><GraduationCap className="h-4 w-4" />{t('coaches.title')}</Chip>
          {QUICK.map((sp) => (
            <Chip key={sp} active={filters.sports.includes(sp)} onClick={() => toggleSport(sp)} className={chipCls(filters.sports.includes(sp))}><SportIcon sport={sp} className="h-4 w-4" />{t(`sport.${sp}` as never)}</Chip>
          ))}
          <span className="mx-1 w-px shrink-0 bg-ink/15" aria-hidden />
          <Chip active={filters.ownership === 'public'} onClick={() => set({ ownership: filters.ownership === 'public' ? 'all' : 'public' })} className={chipCls(filters.ownership === 'public')}>{t('common.public')}</Chip>
          <Chip active={filters.ownership === 'private'} onClick={() => set({ ownership: filters.ownership === 'private' ? 'all' : 'private' })} className={chipCls(filters.ownership === 'private')}>{t('common.private')}</Chip>
        </div>
        {searching && searchOpen && (
          <div className="overflow-hidden rounded-2xl border border-line bg-surface shadow-xl" data-testid="search-results">
            <p className="px-4 pb-1 pt-3 text-xs font-semibold text-muted">{loc.pos ? t('map.nearestYou') : t('map.nearestCentre')}</p>
            {results.slice(0, 8).map((f) => (
              <button key={f.id} onClick={() => pick(f)} className="flex w-full items-center gap-3 px-4 py-2.5 text-left hover:bg-ink/5">
                <MapPin className="h-4 w-4 shrink-0 text-muted" />
                <span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold">{f.name}</span><span className="block truncate text-xs text-muted">{f.units ? t('area.places', { n: f.units.length }) : t(`type.${f.type}` as never)} · {f.city}</span></span>
                <span className="shrink-0 text-xs font-semibold text-muted">{fmtKm(distanceKm(origin, f))}</span>
              </button>
            ))}
            {!results.length && <p className="px-4 pb-3 text-sm text-muted">{t('common.none')}</p>}
          </div>
        )}
      </div>

      {view === 'map' ? (
        <div className="absolute inset-0 z-0">
          <FacilityMap facilities={results} games={visibleGames} events={visibleEvents} userPos={loc.pos} focus={focus} onSelect={setSelected} selectedId={selected?.id} />
        </div>
      ) : (
        <div className="absolute inset-0 z-0 overflow-y-auto bg-bg px-3 pb-44 pt-32 md:pb-6 md:pl-4 md:pr-[380px] md:pt-28">
          <p className="mb-2 text-xs font-semibold text-muted">{t('map.results', { n: results.length })}</p>
          <div className="grid gap-x-6 rounded-2xl border border-line bg-surface px-4 lg:grid-cols-2">
            {results.slice(0, listLimit).map((f) => <FacilityCard key={f.id} f={f} distance={distanceKm(origin, f)} />)}
          </div>
          {results.length > listLimit && <Button variant="outline" className="mt-3 w-full" onClick={() => setListLimit((n) => n + 60)}>{t('common.showMore')} ({results.length - listLimit})</Button>}
        </div>
      )}

      <div className="absolute right-3 top-[124px] z-[800] flex flex-col gap-2 md:top-20">
        <Button variant="ghost" size="icon" className="map-ctl rounded-xl" onClick={() => setView(view === 'map' ? 'list' : 'map')} aria-label={view === 'map' ? t('common.list') : t('common.map')}>
          {view === 'map' ? <List className="h-5 w-5" /> : <MapIcon className="h-5 w-5" />}
        </Button>
        <Button variant="ghost" size="icon" className="map-ctl rounded-xl" onClick={locate} aria-label={t('map.myLocation')}>
          <Crosshair className={cn('h-5 w-5', loc.status === 'granted' && 'text-sky-400')} />
        </Button>
        <Button variant="ghost" size="icon" className={cn('map-ctl rounded-xl', showEvents && '!bg-primary !text-primary-fg')} onClick={() => setShowEvents((v) => !v)} aria-pressed={showEvents} aria-label={t('map.showGames')}>
          <Swords className="h-5 w-5" />
        </Button>
        <Button variant="ghost" size="icon" className="map-ctl rounded-xl" onClick={() => setLegendOpen((v) => !v)} aria-expanded={legendOpen} aria-label={t('map.legend')}>
          <Layers className="h-5 w-5" />
        </Button>
      </div>
      <AnimatePresence>
        {legendOpen && (
          <motion.div initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} className="absolute right-16 top-[124px] z-[800] w-60 rounded-2xl border border-line bg-surface p-3 shadow-xl md:top-20">
            <p className="mb-2 text-xs font-bold">{t('map.legend')}</p>
            <Legend />
          </motion.div>
        )}
      </AnimatePresence>
      {loc.status === 'denied' && <div className="absolute left-3 top-[124px] z-[800] max-w-[60%] rounded-xl bg-surface px-3 py-2 text-xs shadow md:left-4 md:top-32">{t('map.locationDenied')}</div>}

      <AnimatePresence>
        {selected && view === 'map' && (
          <motion.div initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 30, opacity: 0 }}
            className="absolute inset-x-3 bottom-[calc(env(safe-area-inset-bottom)+84px)] z-[850] md:bottom-4 md:left-4 md:right-auto md:w-[440px]">
            <div className="relative rounded-2xl border border-line bg-surface px-4 shadow-2xl">
              <FacilityCard f={selected} distance={distanceKm(origin, selected)} />
              <button onClick={() => setSelected(null)} className="absolute -top-3 right-2 z-20 rounded-full border border-line bg-surface p-1 shadow" aria-label={t('common.close')}><X className="h-4 w-4" /></button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {!selected && view === 'map' && (
        <MapPanel tab={panel} setTab={setPanel} open={panelOpen} setOpen={setPanelOpen}>
          {panel === 'near' && <NearList items={results} origin={origin} />}
          {panel === 'today' && <div className="px-1"><Today origin={origin} /></div>}
          {panel === 'coaches' && <CoachList origin={origin} sports={filters.sports} />}
        </MapPanel>
      )}

      <FilterPanel open={filterOpen} onClose={() => setFilterOpen(false)} count={results.length} />
    </div>
  )
}
