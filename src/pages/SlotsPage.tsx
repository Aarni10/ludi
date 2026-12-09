import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Info, SlidersHorizontal } from 'lucide-react'
import { PageHeader, Chip, Select, Field, Empty, Card, Button } from '@/components/ui'
import { DataLabel } from '@/components/facility/DataLabel'
import { BookingSheet } from '@/components/booking/BookingSheet'
import { useI18n, useLocation } from '@/hooks'
import { useStore } from '@/store/useStore'
import { allSlots, demoCoaches, coachSlots, getFacility, getService, demoServices } from '@/data'
import { TAMPERE, distanceKm } from '@/lib/geo'
import { cn, eur, fmtDate, fmtTime, isSameDay } from '@/lib/utils'
import type { Slot, SportId } from '@/types'

type Kind = 'all' | 'court' | 'hall' | 'gym_session' | 'group_training' | 'coaching'

export default function SlotsPage() {
  const { t, lang } = useI18n()
  const bookings = useStore((s) => s.bookings)
  const loc = useLocation()
  const origin = loc.pos ?? TAMPERE
  const days = useMemo(() => Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() + i); return d }), [])
  const [day, setDay] = useState<Date | null>(null)
  const [sport, setSport] = useState<SportId | ''>('')
  const [kind, setKind] = useState<Kind>('all')
  const [tod, setTod] = useState<'all' | 'morning' | 'afternoon' | 'evening'>('all')
  const [maxPrice, setMaxPrice] = useState<number | null>(null)
  const [minCap, setMinCap] = useState(1)
  const [facilityId, setFacilityId] = useState('')
  const [maxDist, setMaxDist] = useState<number | null>(null)
  const [duration, setDuration] = useState<number | null>(null)
  const [selected, setSelected] = useState<Slot | null>(null)
  const [moreFilters, setMoreFilters] = useState(false)

  const slots = useMemo(() => {
    const fac = allSlots(bookings, 7)
    const coach = demoCoaches.flatMap((c) => coachSlots(c.id, bookings, 7))
    return [...fac, ...coach].sort((a, b) => a.start.localeCompare(b.start))
  }, [bookings])

  const filtered = slots.filter((sl) => {
    const svc = getService(sl.serviceId)
    const k: Kind = sl.coachId ? 'coaching' : (svc?.kind as Kind) ?? 'court'
    if (kind !== 'all' && k !== kind) return false
    if (sport && sl.sport !== sport) return false
    const d = new Date(sl.start)
    if (day && !isSameDay(d, day)) return false
    const h = d.getHours()
    if (tod === 'morning' && h >= 12) return false
    if (tod === 'afternoon' && (h < 12 || h >= 17)) return false
    if (tod === 'evening' && h < 17) return false
    if (maxPrice != null && sl.price > maxPrice) return false
    if (sl.capacity < minCap) return false
    if (facilityId && sl.facilityId !== facilityId) return false
    if (duration && !(sl.coachId ? [sl.durationMin] : svc?.durations ?? []).includes(duration)) return false
    if (maxDist != null && sl.facilityId) { const f = getFacility(sl.facilityId); if (f && distanceKm(origin, f) > maxDist) return false }
    return true
  })

  const sports = [...new Set([...demoServices.map((s) => s.sport), ...demoCoaches.flatMap((c) => c.sports)])]
  const facilities = [...new Set(demoServices.map((s) => s.facilityId))].map((id) => getFacility(id)!)

  return (
    <div>
      <PageHeader title={t('slots.title')} subtitle={t('slots.subtitle')} />
      <div className="mb-4 flex gap-2 rounded-xl bg-blue-500/10 p-3 text-xs text-blue-900 dark:text-blue-200">
        <Info className="h-4 w-4 shrink-0" /><p>{t('slots.realNote')} <Link to="/venues" className="font-semibold underline">{t('nav.venues')} →</Link></p>
      </div>
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-2 scrollbar-none">
        <Chip active={!day} onClick={() => setDay(null)}>{t('common.all')}</Chip>
        {days.map((d, i) => <Chip key={i} active={!!day && isSameDay(d, day)} onClick={() => setDay(d)}>{i === 0 ? t('common.today') : i === 1 ? t('common.tomorrow') : fmtDate(d.toISOString(), lang)}</Chip>)}
      </div>
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-2 scrollbar-none">
        {(['all', 'court', 'hall', 'gym_session', 'group_training', 'coaching'] as Kind[]).map((k) => (
          <Chip key={k} active={kind === k} onClick={() => setKind(k)}>
            {k === 'all' ? t('common.all') : k === 'court' ? `${t('sport.padel')} / ${t('sport.tennis')} / ${t('sport.badminton')}` : k === 'hall' ? t('type.sports_hall') : k === 'gym_session' ? t('sport.gym') : k === 'group_training' ? t('sport.group_training') : t('nav.coaches')}
          </Chip>
        ))}
      </div>
      <Button variant="outline" size="sm" className="mt-1 sm:hidden" onClick={() => setMoreFilters((v) => !v)} aria-expanded={moreFilters}><SlidersHorizontal className="h-4 w-4" />{t('common.filters')}</Button>
      <div className={cn('mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7', !moreFilters && 'hidden sm:grid')}>
        <Field label={t('common.sport')} htmlFor="sl-sport"><Select id="sl-sport" value={sport} onChange={(e) => setSport(e.target.value as SportId)}><option value="">{t('common.all')}</option>{sports.map((s) => <option key={s} value={s}>{t(`sport.${s}` as never)}</option>)}</Select></Field>
        <Field label={t('slots.timeOfDay')} htmlFor="sl-tod"><Select id="sl-tod" value={tod} onChange={(e) => setTod(e.target.value as typeof tod)}>{(['all', 'morning', 'afternoon', 'evening'] as const).map((v) => <option key={v} value={v}>{v === 'all' ? t('common.all') : t(`slots.${v}`)}</option>)}</Select></Field>
        <Field label={t('common.duration')} htmlFor="sl-dur"><Select id="sl-dur" value={duration ?? ''} onChange={(e) => setDuration(e.target.value ? Number(e.target.value) : null)}><option value="">{t('common.all')}</option>{[45, 60, 90, 120].map((d) => <option key={d} value={d}>{d} min</option>)}</Select></Field>
        <Field label={t('filter.maxPrice')} htmlFor="sl-price"><Select id="sl-price" value={maxPrice ?? ''} onChange={(e) => setMaxPrice(e.target.value ? Number(e.target.value) : null)}><option value="">{t('common.all')}</option>{[10, 20, 40, 60, 100].map((p) => <option key={p} value={p}>≤ {p} €</option>)}</Select></Field>
        <Field label={t('slots.minCapacity')} htmlFor="sl-cap"><Select id="sl-cap" value={minCap} onChange={(e) => setMinCap(Number(e.target.value))}>{[1, 2, 4, 10, 16].map((p) => <option key={p} value={p}>{p}+</option>)}</Select></Field>
        <Field label={t('filter.maxDistance')} htmlFor="sl-dist"><Select id="sl-dist" value={maxDist ?? ''} onChange={(e) => setMaxDist(e.target.value ? Number(e.target.value) : null)}><option value="">{t('common.all')}</option>{[2, 5, 10, 25].map((p) => <option key={p} value={p}>≤ {p} km</option>)}</Select></Field>
        <Field label={t('games.venue')} htmlFor="sl-fac"><Select id="sl-fac" value={facilityId} onChange={(e) => setFacilityId(e.target.value)}><option value="">{t('common.all')}</option>{facilities.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}</Select></Field>
      </div>

      <div className="mt-4 flex items-center justify-between">
        <p className="text-xs font-semibold text-muted">{filtered.length}</p>
        <DataLabel label="simulated" />
      </div>
      <div className="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.slice(0, 60).map((sl) => {
          const f = sl.facilityId ? getFacility(sl.facilityId) : undefined
          const coach = sl.coachId ? demoCoaches.find((c) => c.id === sl.coachId) : undefined
          const svc = getService(sl.serviceId)
          return (
            <Card key={sl.id} className="flex items-center gap-3 p-3">
              <div className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-xl bg-primary/10 text-link">
                <span className="text-[10px] font-bold uppercase">{fmtDate(sl.start, lang).split(' ')[0]}</span>
                <span className="text-sm font-bold">{fmtTime(sl.start, lang)}</span>
              </div>
              <div className="min-w-0 flex-1 text-sm">
                <p className="line-clamp-1 font-semibold">{coach ? coach.name : svc?.name}</p>
                <p className="line-clamp-1 text-xs text-muted">{coach ? coach.headline : f?.name} · {sl.durationMin} min{f ? ` · ${distanceKm(origin, f).toFixed(1)} km` : ''}</p>
                <p className="text-xs font-semibold">{eur(sl.price, lang)}</p>
              </div>
              <button onClick={() => setSelected(sl)} className="h-9 rounded-xl bg-primary px-3 text-xs font-semibold text-primary-fg">{t('slots.book')}</button>
            </Card>
          )
        })}
      </div>
      {!filtered.length && <Empty>{t('slots.empty')}</Empty>}
      {selected && <BookingSheet key={selected.id} open onClose={() => setSelected(null)} facilityId={selected.facilityId || undefined} coachId={selected.coachId} initialSlot={selected} />}
    </div>
  )
}
