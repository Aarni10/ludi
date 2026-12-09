import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, ChevronDown, ChevronUp, Star, Store } from 'lucide-react'
import { FacilityCard } from '@/components/facility/FacilityCard'
import { useI18n } from '@/hooks'
import { useStore } from '@/store/useStore'
import { demoCoaches, getFacility } from '@/data'
import { avgRating } from '@/lib/filters'
import { distanceKm, type LatLng } from '@/lib/geo'
import { portraitUrl } from '@/lib/portrait'
import { cn, eur } from '@/lib/utils'
import type { Coach, Facility, SportId } from '@/types'

export type PanelTab = 'near' | 'today' | 'coaches'

export const fmtKm = (km: number) => (km < 1 ? `${Math.round(km * 1000)} m` : `${km.toFixed(1)} km`)

export function ProviderCTA({ compact }: { compact?: boolean }) {
  const { t } = useI18n()
  return (
    <Link to="/apply" data-testid="provider-cta" className={cn('group flex items-center gap-3 rounded-2xl bg-[#141414] text-white', compact ? 'p-3' : 'p-4')}>
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-fg"><Store className="h-5 w-5" /></span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-bold">{t('nav.apply')}</span>
        <span className="block text-xs text-white/70">{t('provider.pitch')}</span>
      </span>
      <ArrowRight className="h-4 w-4 shrink-0 transition group-hover:translate-x-0.5" />
    </Link>
  )
}

export function coachVenues(coachId: string, affiliations: { coachId: string; facilityId: string; status: string }[]) {
  return affiliations.filter((a) => a.coachId === coachId && a.status === 'approved').map((a) => getFacility(a.facilityId)).filter((f): f is Facility => !!f)
}

function CoachRow({ c, origin }: { c: Coach; origin: LatLng }) {
  const { t, lang } = useI18n()
  const affiliations = useStore((s) => s.affiliations)
  const rating = useStore((s) => avgRating(s.reviews, 'coach', c.id))
  const venues = coachVenues(c.id, affiliations)
  const near = venues.length ? Math.min(...venues.map((v) => distanceKm(origin, v))) : null
  return (
    <Link to={`/coaches/${c.id}`} className="flex items-center gap-3 rounded-xl p-2 hover:bg-ink/5" data-testid={`coach-${c.id}`}>
      <img src={portraitUrl(c.userId, c.avatarColor)} alt="" width={44} height={44} className="shrink-0 rounded-full" />
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-1.5 text-sm font-semibold">{c.name}{rating != null && <span className="inline-flex items-center gap-0.5 text-xs text-muted"><Star className="h-3 w-3 fill-amber-400 text-amber-400" />{rating.toFixed(1)}</span>}</span>
        <span className="block truncate text-xs text-muted">{c.headline}</span>
        <span className="block truncate text-xs text-muted">{venues.length ? venues.map((v) => v.name).join(', ') : c.area}</span>
      </span>
      <span className="shrink-0 text-right">
        <span className="block text-sm font-bold">{eur(c.pricePerSession, lang)}</span>
        <span className="block text-[11px] text-muted">{near != null ? fmtKm(near) : t('coaches.independent')}</span>
      </span>
    </Link>
  )
}

export function CoachList({ origin, sports }: { origin: LatLng; sports: SportId[] }) {
  const { t } = useI18n()
  const affiliations = useStore((s) => s.affiliations)
  const dist = (c: Coach) => { const v = coachVenues(c.id, affiliations); return v.length ? Math.min(...v.map((f) => distanceKm(origin, f))) : 999 }
  const list = demoCoaches.filter((c) => c.approved && (!sports.length || c.sports.some((s) => sports.includes(s)))).sort((a, b) => dist(a) - dist(b))
  return (
    <div className="space-y-1" data-testid="coach-list">
      {list.map((c) => <CoachRow key={c.id} c={c} origin={origin} />)}
      {!list.length && <p className="p-2 text-sm text-muted">{t('coaches.noneForSport')}</p>}
      <div className="pt-2"><ProviderCTA compact /></div>
    </div>
  )
}

export function NearList({ items, origin }: { items: Facility[]; origin: LatLng }) {
  const { t } = useI18n()
  const [limit, setLimit] = useState(20)
  const sorted = [...items].sort((a, b) => distanceKm(origin, a) - distanceKm(origin, b))
  return (
    <div data-testid="near-list">
      <div className="px-2">{sorted.slice(0, limit).map((f) => <FacilityCard key={f.id} f={f} distance={distanceKm(origin, f)} />)}</div>
      {sorted.length > limit && <button type="button" onClick={() => setLimit((n) => n + 20)} className="mt-1 w-full rounded-xl py-2.5 text-sm font-semibold text-link hover:bg-ink/5">{t('common.showMore')}</button>}
      {!sorted.length && <p className="p-2 text-sm text-muted">{t('common.none')}</p>}
      <div className="px-2 pt-3"><ProviderCTA compact /></div>
    </div>
  )
}

export function MapPanel({ tab, setTab, open, setOpen, children }: { tab: PanelTab; setTab: (t: PanelTab) => void; open: boolean; setOpen: (v: boolean) => void; children: ReactNode }) {
  const { t } = useI18n()
  const tabs: [PanelTab, string][] = [['near', t('map.nearYou')], ['today', t('map.today')], ['coaches', t('coaches.title')]]
  return (
    <motion.div layout transition={{ type: 'spring', stiffness: 380, damping: 36 }}
      className="glass-strong absolute inset-x-3 bottom-[calc(env(safe-area-inset-bottom)+84px)] z-[820] overflow-hidden rounded-[24px] border border-line/70 shadow-[0_16px_40px_-14px_rgba(0,0,0,0.4)] md:bottom-4 md:left-auto md:right-4 md:top-auto md:w-[380px]">
      <div className="flex items-center gap-1 p-2">
        <div className="flex flex-1 gap-1" role="tablist">
          {tabs.map(([id, label]) => (
            <button key={id} role="tab" aria-selected={open && tab === id} onClick={() => { if (open && tab === id) setOpen(false); else { setTab(id); setOpen(true) } }}
              className={cn('relative h-9 flex-1 rounded-xl text-[13px] font-semibold transition-colors', open && tab === id ? 'text-ink' : 'text-muted hover:text-ink')}>
              {open && tab === id && <motion.span layoutId="panel-tab" className="absolute inset-0 rounded-xl bg-ink/[0.08]" transition={{ type: 'spring', stiffness: 500, damping: 40 }} />}
              <span className="relative">{label}</span>
            </button>
          ))}
        </div>
        <button onClick={() => setOpen(!open)} className="flex h-9 w-9 items-center justify-center rounded-xl hover:bg-ink/5" aria-label={open ? t('common.close') : t('common.open')} aria-expanded={open}>
          {open ? <ChevronDown className="h-5 w-5" /> : <ChevronUp className="h-5 w-5" />}
        </button>
      </div>
      {open && (
        <motion.div key={tab} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.18 }} className="max-h-[42vh] overflow-y-auto px-1 pb-3 md:max-h-[calc(100vh-380px)]">
          {children}
        </motion.div>
      )}
    </motion.div>
  )
}
