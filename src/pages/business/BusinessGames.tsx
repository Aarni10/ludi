import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Ban, Eye, EyeOff, Lock, Plus } from 'lucide-react'
import { Badge, Button, Card, Empty, Field, Sheet, Tabs, Textarea } from '@/components/ui'
import { GameStatusBadge } from '@/components/games/GameCard'
import { useI18n, toast } from '@/hooks'
import { useStore, useMe } from '@/store/useStore'
import { getFacility } from '@/data'
import { gameEnd } from '@/lib/games'
import { attendees, tookPlace } from '@/lib/stats'
import { displayName } from '@/lib/social'
import { fmtDate, fmtTime } from '@/lib/utils'
import type { Game } from '@/types'
import type { TKey } from '@/i18n'

/**
 * Games at the business' own venues. Public games can be hidden from the venue page or removed with a
 * reason (the host and players are notified). Private games show only what the venue needs for court
 * management – never their title, description, participants or chat.
 */
export function BusinessGames({ facilityIds }: { facilityIds: string[] }) {
  const { t, lang } = useI18n()
  const me = useMe()
  const s = useStore()
  const [tab, setTab] = useState<'upcoming' | 'past'>('upcoming')
  const [removing, setRemoving] = useState<Game | null>(null)
  const [reason, setReason] = useState('')
  const now = new Date()
  const atMyVenues = s.games.filter((g) => facilityIds.includes(g.facilityId) && !g.isSuggestion)
  const upcoming = atMyVenues.filter((g) => gameEnd(g) > now && g.status !== 'removed').sort((a, b) => a.start.localeCompare(b.start))
  const past = atMyVenues.filter((g) => gameEnd(g) <= now || g.status === 'removed').sort((a, b) => b.start.localeCompare(a.start))
  const list = tab === 'upcoming' ? upcoming : past
  const own = atMyVenues.filter((g) => g.organizer?.kind === 'business')
  const players = upcoming.filter((g) => g.status === 'open').reduce((n, g) => n + g.participants.length, 0)
  const played = past.filter((g) => tookPlace(g, now)).length

  const confirmRemove = () => {
    if (!removing) return
    if (s.removeGameByVenue(removing.id, reason)) { toast(t('business.gameRemoved')); setRemoving(null); setReason('') }
    else toast(t('business.removeFailed'))
  }

  return (
    <div className="space-y-4" data-testid="business-games">
      <div className="grid grid-cols-3 gap-2">
        {([[upcoming.filter((g) => g.status === 'open').length, 'business.upcomingGames'], [players, 'business.upcomingPlayers'], [played, 'business.playedGames']] as [number, TKey][]).map(([v, k]) => (
          <Card key={k} className="p-3"><p className="font-display text-2xl font-bold">{v}</p><p className="text-xs text-muted">{t(k)}</p></Card>
        ))}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Tabs value={tab} onChange={setTab} items={[{ value: 'upcoming', label: `${t('booking.upcoming')} (${upcoming.length})` }, { value: 'past', label: `${t('booking.past')} (${past.length})` }]} />
        {facilityIds[0] && <Link to={`/venues/${facilityIds[0]}/new-game?org=business`} className="inline-flex h-9 items-center gap-1.5 rounded-2xl bg-primary px-3.5 text-sm font-semibold text-primary-fg"><Plus className="h-4 w-4" />{t('business.createGame')}</Link>}
      </div>
      {list.length ? (
        <Card className="divide-y divide-line">
          {list.map((g) => {
            const f = getFacility(g.facilityId)
            if (g.visibility === 'private') {
              return (
                <div key={g.id} className="flex flex-wrap items-center gap-3 p-3 text-sm" data-testid={`biz-private-${g.id}`}>
                  <Lock className="h-4 w-4 text-muted" />
                  <span className="flex-1"><span className="font-semibold">{t('business.privateGame')}</span><span className="block text-xs text-muted">{fmtDate(g.start, lang)} {fmtTime(g.start, lang)} · {g.durationMin} min · {g.courtName ?? f?.name} · {g.participants.length}/{g.maxPlayers}</span></span>
                  <Badge>{t('business.privateHidden')}</Badge>
                </div>
              )
            }
            return (
              <div key={g.id} className="flex flex-wrap items-center gap-3 p-3 text-sm" data-testid={`biz-game-${g.id}`}>
                <Link to={`/games/${g.id}`} className="min-w-0 flex-1">
                  <span className="block truncate font-semibold">{g.title}</span>
                  <span className="block text-xs text-muted">{t(`sport.${g.sport}` as TKey)} · {fmtDate(g.start, lang)} {fmtTime(g.start, lang)} · {g.courtName ?? f?.name} · {t('games.hostedBy', { name: displayName(s.users.find((u) => u.id === g.hostId), me) })}</span>
                  <span className="block text-xs">{tab === 'past' && tookPlace(g, now) ? t('business.attended', { n: attendees(g).length }) : `${g.participants.length}/${g.maxPlayers}`}{g.organizer?.kind === 'business' ? ` · ${t('games.byVenue')}` : ''}{g.hiddenByVenue ? ` · ${t('business.hiddenNow')}` : ''}</span>
                </Link>
                <GameStatusBadge g={g} />
                {tab === 'upcoming' && g.status === 'open' && (
                  <>
                    <Button size="sm" variant="ghost" onClick={() => { s.setGameHiddenByVenue(g.id, !g.hiddenByVenue); toast(g.hiddenByVenue ? t('business.shown') : t('business.hidden')) }} aria-label={g.hiddenByVenue ? t('business.show') : t('business.hide')}>
                      {g.hiddenByVenue ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}{g.hiddenByVenue ? t('business.show') : t('business.hide')}
                    </Button>
                    <Button size="sm" variant="ghost" className="text-red-600" onClick={() => setRemoving(g)}><Ban className="h-4 w-4" />{t('common.remove')}</Button>
                  </>
                )}
                {g.status === 'removed' && <span className="w-full text-xs text-red-600">{t('games.removedByVenue')}: {g.removedReason}</span>}
              </div>
            )
          })}
        </Card>
      ) : <Empty>{t('business.noGames')}</Empty>}
      <div>
        <p className="mb-2 text-sm font-semibold">{t('business.ownGames')} ({own.length})</p>
        {own.length ? <div className="flex flex-wrap gap-2">{own.map((g) => <Link key={g.id} to={`/games/${g.id}`} className="rounded-xl border border-line px-3 py-1.5 text-xs font-semibold hover:border-primary">{g.title} · {fmtDate(g.start, lang)}</Link>)}</div> : <p className="text-xs text-muted">{t('business.noOwnGames')}</p>}
      </div>
      <p className="text-xs text-muted">{t('business.gamesNote')}</p>
      <Sheet open={!!removing} onClose={() => setRemoving(null)} title={t('business.removeTitle')}>
        <div className="space-y-3 text-sm">
          <p>{removing?.title}</p>
          <Field label={t('business.removeReason')} htmlFor="rm-reason" hint={t('business.removeHint')}><Textarea id="rm-reason" value={reason} onChange={(e) => setReason(e.target.value)} maxLength={300} /></Field>
          <Button variant="danger" className="w-full" disabled={reason.trim().length < 3} onClick={confirmRemove}>{t('business.removeConfirm')}</Button>
        </div>
      </Sheet>
    </div>
  )
}
