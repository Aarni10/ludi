import { Link } from 'react-router-dom'
import { Heart, Star } from 'lucide-react'
import type { Facility } from '@/types'
import { useI18n } from '@/hooks'
import { useStore } from '@/store/useStore'
import { cn, eur } from '@/lib/utils'
import { sportMeta } from '@/data/sports'
import { SportIcon, primarySport } from '@/lib/sportIcons'
import { minPrice, avgRating } from '@/lib/filters'
import { openState } from '@/lib/hours'
import { seasonMonths } from '@/lib/season'

export function FacilityCard({ f, distance }: { f: Facility; distance?: number }) {
  const { t, lang } = useI18n()
  const fav = useStore((s) => s.favourites.includes(f.id))
  const toggle = useStore((s) => s.toggleFavourite)
  const rating = useStore((s) => avgRating(s.reviews, 'facility', f.id))
  const price = minPrice(f)
  const state = openState(f)
  const sport = primarySport(f)
  const sports = [...new Set(f.sports)].slice(0, 3).map((s) => t(`sport.${s}` as never)).join(', ')
  return (
    <div className="relative flex items-center gap-3 border-b border-line py-3 last:border-0">
      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl" style={{ background: `${sportMeta(sport).color}1a`, color: sportMeta(sport).color }} aria-hidden><SportIcon sport={sport} className="h-6 w-6" /></span>
      <div className="min-w-0 flex-1">
        <Link to={`/venues/${f.id}`} className="line-clamp-1 font-semibold after:absolute after:inset-0">{f.name}</Link>
        <p className="truncate text-sm text-muted">{sports}</p>
        <p className="mt-0.5 flex items-center gap-2 text-xs text-muted">
          {distance != null && <span>{distance.toFixed(1)} {t('common.km')}</span>}
          {f.closedNow && <span className="font-semibold text-red-600">{t(seasonMonths(f) === 'winter' ? 'season.closedWinterOnly' : 'season.closedSummerOnly')}</span>}
          {state !== 'unknown' && <span className={cn('font-medium', state === 'open' ? 'text-emerald-600' : 'text-red-600')}>{t(state === 'open' ? 'common.open' : 'common.closed')}</span>}
          {price != null && <span className="font-semibold text-ink">{eur(price, lang)}/h</span>}
          {rating != null && <span className="inline-flex items-center gap-0.5 font-semibold text-ink"><Star className="h-3 w-3 fill-amber-400 text-amber-400" />{rating.toFixed(1)}</span>}
        </p>
      </div>
      <button onClick={() => toggle(f.id)} aria-pressed={fav} aria-label={fav ? t('venue.saved') : t('venue.save')}
        className="relative z-10 rounded-full p-2 hover:bg-ink/5">
        <Heart className={cn('h-5 w-5', fav ? 'fill-red-500 text-red-500' : 'text-muted')} />
      </button>
    </div>
  )
}
