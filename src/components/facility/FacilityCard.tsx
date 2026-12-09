import { Link } from 'react-router-dom'
import { Heart, MapPin, Star } from 'lucide-react'
import type { Facility } from '@/types'
import { Badge } from '@/components/ui'
import { useI18n } from '@/hooks'
import { useStore } from '@/store/useStore'
import { cn, eur } from '@/lib/utils'
import { sportMeta } from '@/data/sports'
import { DemoBadge, DataLabel } from './DataLabel'
import { hasBookableSlots, minPrice, avgRating } from '@/lib/filters'
import { openState } from '@/lib/hours'

export function FacilityCard({ f, distance, compact }: { f: Facility; distance?: number; compact?: boolean }) {
  const { t, lang } = useI18n()
  const fav = useStore((s) => s.favourites.includes(f.id))
  const toggle = useStore((s) => s.toggleFavourite)
  const rating = useStore((s) => avgRating(s.reviews, 'facility', f.id))
  const price = minPrice(f)
  const state = openState(f)
  const color = sportMeta(f.sports[0]).color
  return (
    <div className="group relative flex gap-3 rounded-2xl border border-line bg-surface p-3 transition hover:shadow-md">
      <div className="relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl font-display text-2xl font-bold text-white sm:h-24 sm:w-24"
        style={{ background: `linear-gradient(135deg, ${color}, ${f.ownership === 'public' ? '#2563eb' : '#7c3aed'})` }} aria-hidden>
        {f.name.slice(0, 2).toUpperCase()}
        <span className={cn('absolute bottom-1.5 right-1.5 h-2.5 w-2.5 rounded-full ring-2 ring-white', state === 'open' ? 'bg-emerald-500' : state === 'closed' ? 'bg-red-500' : 'bg-zinc-400')} />
      </div>
      <div className="min-w-0 flex-1">
        <Link to={`/venues/${f.id}`} className="line-clamp-1 font-semibold after:absolute after:inset-0 hover:underline">{f.name}</Link>
        <p className="mt-0.5 flex items-center gap-1 text-xs text-muted">
          <MapPin className="h-3 w-3" />
          <span className="truncate">{f.address ? `${f.address}, ${f.city}` : f.city}</span>
          {distance != null && <span className="shrink-0">· {distance.toFixed(1)} {t('common.km')}</span>}
        </p>
        <div className="mt-1.5 flex flex-wrap gap-1">
          <Badge tone={f.ownership === 'public' ? 'blue' : 'purple'}>{t(`common.${f.ownership}`)}</Badge>
          <Badge>{t(`type.${f.type}` as never)}</Badge>
          {!compact && f.sports.slice(0, 3).map((s) => <Badge key={s}>{t(`sport.${s}` as never)}</Badge>)}
        </div>
        <div className="mt-1.5 flex flex-wrap items-center gap-1">
          {f.isDemo ? <DemoBadge /> : <DataLabel label="verified" />}
          {hasBookableSlots(f) ? <DataLabel label="simulated" /> : f.booking === 'external' ? <DataLabel label="external" /> : null}
          {f.epassi === true && <Badge tone="amber">E</Badge>}
          {price != null && <span className="text-xs font-semibold">{t('common.price')} {eur(price, lang)}/h</span>}
          {rating != null && <span className="inline-flex items-center gap-0.5 text-xs font-semibold"><Star className="h-3 w-3 fill-amber-400 text-amber-400" />{rating.toFixed(1)}</span>}
        </div>
      </div>
      <button onClick={() => toggle(f.id)} aria-pressed={fav} aria-label={fav ? t('venue.saved') : t('venue.save')}
        className="relative z-10 self-start rounded-full p-2 hover:bg-ink/5">
        <Heart className={cn('h-5 w-5', fav ? 'fill-red-500 text-red-500' : 'text-muted')} />
      </button>
    </div>
  )
}
