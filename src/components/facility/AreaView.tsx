import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, ChevronRight, ExternalLink, Navigation } from 'lucide-react'
import { Button, Card } from '@/components/ui'
import { SportIcon } from '@/lib/sportIcons'
import { FREE_TYPES } from '@/data/facilities'
import { seasonMonths } from '@/lib/season'
import { directionsUrl } from '@/lib/geo'
import { useBrowser, useI18n } from '@/hooks'
import { cn, safeExternalUrl } from '@/lib/utils'
import type { Facility, SportId } from '@/types'

export function AreaView({ f }: { f: Facility }) {
  const { t } = useI18n()
  const nav = useNavigate()
  const units = f.units ?? []
  const openBrowser = useBrowser((x) => x.open)
  const site = safeExternalUrl(f.website)
  const [sport, setSport] = useState<SportId>(f.sports[0])
  const list = units.filter((u) => u.sports.includes(sport))
  return (
    <div className="pb-24">
      <Button variant="ghost" size="sm" className="mb-3" onClick={() => (window.history.length > 1 ? nav(-1) : nav('/map'))}><ArrowLeft className="h-4 w-4" />{t('common.back')}</Button>
      <h1 className="text-3xl font-bold leading-tight">{f.name}</h1>
      <p className="mt-1 text-sm text-muted">{f.address ? `${f.address}, ${f.city}` : f.city}</p>
      <p className="mt-1 text-sm text-muted">{t('type.sports_area')} · {t('area.places', { n: units.length })}</p>
      <a href={directionsUrl(f)} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-line bg-surface text-sm font-semibold"><Navigation className="h-4 w-4" />{t('venue.directions')}</a>
      {site && <button onClick={() => openBrowser(site, f.name)} className="mt-2 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-line bg-surface text-sm font-semibold text-link" data-testid="area-website"><ExternalLink className="h-4 w-4" />{f.name}</button>}

      <h2 className="mt-6 text-lg font-bold">{t('area.pickSport')}</h2>
      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3" data-testid="area-sports">
        {f.sports.map((s) => {
          const n = units.filter((u) => u.sports.includes(s)).length
          return (
            <button key={s} onClick={() => setSport(s)} aria-pressed={sport === s}
              className={cn('flex items-center gap-3 rounded-2xl border p-3 text-left transition', sport === s ? 'border-primary bg-primary text-primary-fg' : 'border-line bg-surface hover:border-ink/30')}>
              <SportIcon sport={s} className="h-6 w-6 shrink-0" />
              <span className="min-w-0"><span className="block truncate text-sm font-semibold">{t(`sport.${s}` as never)}</span><span className={cn('block text-xs', sport === s ? 'opacity-80' : 'text-muted')}>{n === 1 ? t('area.place') : t('area.places', { n })}</span></span>
            </button>
          )
        })}
      </div>

      <h2 className="mt-6 text-lg font-bold">{t(`sport.${sport}` as never)}</h2>
      <Card className="mt-3 divide-y divide-line" data-testid="area-units">
        {list.map((u) => (
          <Link key={u.id} to={`/venues/${u.id}`} className="flex items-center gap-3 p-4 hover:bg-ink/5">
            <span className="min-w-0 flex-1">
              <span className="block font-semibold">{u.name}</span>
              <span className="block text-xs text-muted">{[t(`type.${u.type}` as never), u.indoor ? t('common.indoor') : t('common.outdoor'), FREE_TYPES.has(u.type) ? t('area.free') : t('area.bookable')].join(' · ')}</span>
              {u.closedNow && <span className="block text-xs font-semibold text-red-600">{t(seasonMonths(u) === 'winter' ? 'season.closedWinterOnly' : 'season.closedSummerOnly')}</span>}
            </span>
            <ChevronRight className="h-4 w-4 text-muted" />
          </Link>
        ))}
      </Card>
    </div>
  )
}
