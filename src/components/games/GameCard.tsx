import { Link } from 'react-router-dom'
import { Lock, Repeat } from 'lucide-react'
import { Badge, Card } from '@/components/ui'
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
    <Card className="relative p-4 transition hover:border-ink/30" data-testid={`game-card-${g.id}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold" style={{ color: sportMeta(g.sport).color }}>{t(`sport.${g.sport}` as TKey)} · {fmtDate(g.start, lang)} {fmtTime(g.start, lang)}</p>
          <Link to={`/games/${g.id}`} className="mt-0.5 line-clamp-1 text-base font-semibold after:absolute after:inset-0">
            {g.visibility === 'private' && <Lock className="mr-1 inline h-3.5 w-3.5 align-[-2px]" aria-label={t('common.private')} />}{g.title}
          </Link>
          <p className="mt-0.5 truncate text-sm text-muted">{hideVenue ? g.courtName ?? displayName(host, me) : f?.name}</p>
        </div>
        <GameStatusBadge g={g} className="shrink-0 whitespace-nowrap" />
      </div>
      <div className="mt-3 flex items-center justify-between gap-2 text-xs">
        <span className="flex items-center gap-2"><AvatarStack ids={g.participants} max={5} size={24} /><span className="font-semibold">{g.participants.length}/{g.maxPlayers}</span></span>
        <span className="flex items-center gap-2 text-muted">
          {g.recurringWeekly && <Repeat className="h-3.5 w-3.5" aria-label={t('games.recurring')} />}
          <span>{t('games.skill')} {g.skill}/5</span>
          <span className="font-semibold text-ink">{g.price > 0 ? `${eur(g.price, lang)}` : t('common.free')}</span>
        </span>
      </div>
      {joined && <p className="mt-2 text-xs font-semibold text-emerald-700">{t('games.youreIn')}</p>}
    </Card>
  )
}
