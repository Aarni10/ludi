import { Link } from 'react-router-dom'
import { Calendar, Lock, MapPin, Repeat, Users } from 'lucide-react'
import { Badge, Card } from '@/components/ui'
import { DemoBadge } from '@/components/facility/DataLabel'
import { AvatarStack } from '@/components/social/People'
import { useI18n } from '@/hooks'
import { getFacility } from '@/data'
import { sportMeta } from '@/data/sports'
import { eur, fmtDate, fmtTime } from '@/lib/utils'
import { freeSpots, gameDisplayStatus } from '@/lib/games'
import { displayName } from '@/lib/social'
import type { Game, GameDisplayStatus } from '@/types'
import { useMe, useStore } from '@/store/useStore'
import type { TKey } from '@/i18n'

const TONE: Record<GameDisplayStatus, 'green' | 'amber' | 'blue' | 'neutral' | 'red'> = { open: 'green', full: 'amber', in_progress: 'blue', ended: 'neutral', cancelled: 'red', removed: 'red' }

export function GameStatusBadge({ g, className }: { g: Game; className?: string }) {
  const { t } = useI18n()
  const st = gameDisplayStatus(g)
  return <Badge tone={TONE[st]} className={className}>{st === 'open' ? t('games.spots', { n: freeSpots(g) }) : t(`gstatus.${st}` as TKey)}</Badge>
}

export function GameCard({ g, hideVenue }: { g: Game; hideVenue?: boolean }) {
  const { t, lang } = useI18n()
  const me = useMe()
  const host = useStore((s) => s.users.find((u) => u.id === g.hostId))
  const f = getFacility(g.facilityId)
  const joined = g.participants.includes(me)
  return (
    <Card className="relative overflow-hidden p-4 transition hover:shadow-md" data-testid={`game-card-${g.id}`}>
      <span className="absolute inset-y-0 left-0 w-1.5" style={{ background: sportMeta(g.sport).color }} aria-hidden />
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: sportMeta(g.sport).color }}>{t(`sport.${g.sport}` as TKey)}</p>
          <Link to={`/games/${g.id}`} className="line-clamp-1 font-semibold after:absolute after:inset-0">{g.title}</Link>
        </div>
        <GameStatusBadge g={g} className="shrink-0 whitespace-nowrap" />
      </div>
      <div className="mt-2 space-y-1 text-xs text-muted">
        <p className="flex items-center gap-1.5"><Calendar className="h-3.5 w-3.5" />{fmtDate(g.start, lang)} {fmtTime(g.start, lang)} · {g.durationMin} min</p>
        {!hideVenue && <p className="flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5" />{f?.name}{g.courtName ? ` · ${g.courtName}` : ''}</p>}
        {hideVenue && g.courtName && <p className="flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5" />{g.courtName}</p>}
        <p className="flex items-center gap-1.5"><Users className="h-3.5 w-3.5" />{t('games.hostedBy', { name: displayName(host, me) })}</p>
      </div>
      <div className="mt-3 flex items-center justify-between gap-2">
        <span className="flex items-center gap-2"><AvatarStack ids={g.participants} max={5} size={24} /><span className="text-xs font-semibold">{g.participants.length}/{g.maxPlayers}</span></span>
        <span className="text-xs font-semibold">{g.price > 0 ? `${eur(g.price, lang)} / ${t('games.perPlayer')}` : t('common.free')}</span>
      </div>
      <div className="mt-2 flex flex-wrap gap-1">
        <Badge>{t('games.skill')} {g.skill}/5</Badge>
        <Badge>{t(`games.${g.competitiveness}` as TKey)}</Badge>
        {g.visibility === 'private' && <Badge tone="neutral"><Lock className="h-3 w-3" />{t('common.private')}</Badge>}
        {g.recurringWeekly && <Badge><Repeat className="h-3 w-3" />{t('games.recurring')}</Badge>}
        {joined && <Badge tone="primary">✓ {t('games.youreIn')}</Badge>}
        {g.isDemo && <DemoBadge />}
      </div>
    </Card>
  )
}
