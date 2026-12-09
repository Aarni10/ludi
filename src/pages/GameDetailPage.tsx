import { useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import {
  AlertTriangle, ArrowLeft, Ban, Calendar, CalendarPlus, CheckCircle2, Clock, Copy, Euro, Link2, Lock, MapPin, MessageCircle, Repeat, Share2, ShieldCheck, Trophy, UserPlus, Users, X,
} from 'lucide-react'
import { Badge, Button, Card, Empty, SectionTitle, Sheet, Switch, Tabs } from '@/components/ui'
import { DemoBadge, DataLabel } from '@/components/facility/DataLabel'
import { TeamBuilder } from '@/components/games/TeamBuilder'
import { GameStatusBadge } from '@/components/games/GameCard'
import { ChatView } from '@/components/ChatView'
import { ReviewSheet } from '@/components/ReviewSheet'
import { PriceTable } from '@/components/booking/BookingSheet'
import { InviteToPlaySheet } from '@/components/social/InviteToPlaySheet'
import { UserAvatar } from '@/components/social/People'
import { useI18n, toast, useBrowser } from '@/hooks'
import { useStore, useMe, useViewer, type JoinResult } from '@/store/useStore'
import { getFacility } from '@/data'
import { canSeeGame, gameDisplayStatus, gameEnd, gameToIcs, joinBlocker } from '@/lib/games'
import { displayName, isBlockedEitherWay } from '@/lib/social'
import { priceBreakdown, refundFor } from '@/lib/pricing'
import { eur, fmtDate, fmtTime, safeExternalUrl } from '@/lib/utils'
import { appUrl } from '@/lib/env'
import type { TKey } from '@/i18n'

function download(name: string, text: string, type: string) {
  const url = URL.createObjectURL(new Blob([text], { type }))
  const a = document.createElement('a')
  a.href = url
  a.download = name
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export default function GameDetailPage() {
  const { id = '' } = useParams()
  const [params] = useSearchParams()
  const token = params.get('invite')
  const { t, lang } = useI18n()
  const nav = useNavigate()
  const me = useMe()
  const viewer = useViewer()
  const s = useStore()
  const openBrowser = useBrowser((x) => x.open)
  const g = s.games.find((x) => x.id === id)
  const [tab, setTab] = useState<'players' | 'teams' | 'chat'>('players')
  const [inviteOpen, setInviteOpen] = useState(false)
  const [joinOpen, setJoinOpen] = useState(false)
  const [leaveOpen, setLeaveOpen] = useState(false)
  const [completeOpen, setCompleteOpen] = useState(false)
  const [attended, setAttended] = useState<string[]>([])
  const [reviewOpen, setReviewOpen] = useState(false)
  const back = <Button variant="ghost" size="sm" onClick={() => (window.history.length > 1 ? nav(-1) : nav('/games'))} className="mb-3"><ArrowLeft className="h-4 w-4" />{t('common.back')}</Button>
  if (!g) return <div>{back}<Empty>{t('games.notFound')}</Empty></div>

  const visible = canSeeGame(g, viewer, s.gameInvites, token) || (!!viewer && g.status === 'removed' && g.participants.includes(viewer))
  if (!visible) {
    // Private game: outsiders see nothing about it, only a way to ask the host for access.
    const requested = g.joinRequests.includes(me)
    return (
      <div>
        {back}
        <Card className="p-6 text-center" data-testid="private-game-locked">
          <Lock className="mx-auto h-10 w-10 text-muted" />
          <h1 className="mt-3 text-xl font-bold">{t('games.privateTitle')}</h1>
          <p className="mx-auto mt-1 max-w-sm text-sm text-muted">{t('games.privateLocked')}</p>
          {s.sessionUserId && g.status === 'open' && (
            <Button className="mt-4" variant="outline" disabled={requested} onClick={() => { const r = s.requestToJoin(g.id); toast(t(`games.request.${r}` as TKey)) }}>
              {requested ? t('games.request.requested') : t('games.requestAccess')}
            </Button>
          )}
        </Card>
      </div>
    )
  }

  const f = getFacility(g.facilityId)
  const status = gameDisplayStatus(g)
  const isHost = g.hostId === me
  const joined = g.participants.includes(me)
  const waiting = g.waitlist.includes(me)
  const started = new Date(g.start) <= new Date()
  const ended = gameEnd(g) <= new Date()
  const host = s.users.find((u) => u.id === g.hostId)
  const user = (uid: string) => s.users.find((u) => u.id === uid)
  const myInvite = s.gameInvites.find((i) => i.gameId === g.id && i.toId === me && i.status === 'pending')
  const pendingInvites = s.gameInvites.filter((i) => i.gameId === g.id && i.status === 'pending')
  const blocker = joinBlocker(g, user(me), { invites: s.gameInvites, token, blockedEitherWay: isBlockedEitherWay(s.blocks, me, g.hostId) })
  const paidFee = s.payments.find((p) => p.userId === me && p.kind === 'game_fee' && p.relatedId === g.id)
  const refundPreview = paidFee ? refundFor(paidFee.amount, g.start, new Date(), s.platform) : 0
  const website = safeExternalUrl(f?.website)
  const shareUrl = g.visibility === 'public' ? appUrl(`/games/${g.id}`) : g.inviteLinkEnabled && g.inviteToken && (isHost || joined) ? appUrl(`/games/${g.id}?invite=${g.inviteToken}`) : null

  const share = async () => {
    if (!shareUrl) { toast(t('games.shareDisabled')); return }
    if (navigator.share) { try { await navigator.share({ title: g.title, url: shareUrl }) } catch { /* cancelled */ } }
    else { await navigator.clipboard?.writeText(shareUrl); toast(t('common.copied')) }
  }
  const resultToast = (r: JoinResult | 'declined' | 'notFound') => toast(t(`invite.result.${r}` as TKey))
  const join = () => {
    if (!s.sessionUserId) { nav('/login', { state: { from: `/games/${g.id}${token ? `?invite=${encodeURIComponent(token)}` : ''}` } }); return }
    const r = s.joinGame(g.id, { token })
    setJoinOpen(false)
    resultToast(r)
  }
  const messageHost = () => { const th = s.openDirectThread(g.hostId); if (th) nav(`/messages/${encodeURIComponent(th)}`) }

  return (
    <div className="pb-24">
      {back}
      <Card className="p-5">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="primary">{t(`sport.${g.sport}` as TKey)}</Badge>
          <GameStatusBadge g={g} />
          {g.visibility === 'private' && <Badge><Lock className="h-3 w-3" />{t('common.private')}</Badge>}
          {g.recurringWeekly && <Badge><Repeat className="h-3 w-3" />{t('games.recurring')}</Badge>}
          {g.organizer?.kind === 'business' && <Badge tone="blue">{t('games.byVenue')}</Badge>}
          {g.isDemo && <DemoBadge />}
        </div>
        <h1 className="mt-2 text-2xl font-bold" data-testid="game-title">{g.title}</h1>
        {g.description && <p className="mt-1 whitespace-pre-wrap text-sm text-muted">{g.description}</p>}
        <div className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
          <p className="flex items-center gap-2"><Calendar className="h-4 w-4 text-muted" />{fmtDate(g.start, lang)} {fmtTime(g.start, lang)}–{fmtTime(gameEnd(g).toISOString(), lang)} · {g.durationMin} min</p>
          <Link to={`/venues/${g.facilityId}`} className="flex items-center gap-2 hover:underline"><MapPin className="h-4 w-4 text-muted" />{f?.name}{g.courtName ? ` · ${g.courtName}` : ''}</Link>
          <p className="flex items-center gap-2"><Users className="h-4 w-4 text-muted" /><span data-testid="game-count">{g.participants.length}/{g.maxPlayers}</span> · {t('games.minShort', { n: g.minPlayers })} · {t('games.age')} {g.ageMin}–{g.ageMax}</p>
          <p className="flex items-center gap-2"><Euro className="h-4 w-4 text-muted" />{g.price > 0 ? `${eur(g.price, lang)} / ${t('games.perPlayer')} · ${t(g.paymentMethod === 'in_app' ? 'games.payInApp' : 'games.payOnSite')}` : t('games.payFree')}</p>
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          <Badge>{t('games.skill')} {g.skill}/5</Badge>
          <Badge>{t('games.competitiveness')}: {t(`games.${g.competitiveness}` as TKey)}</Badge>
          <Badge>{t('games.intensity')}: {t(`games.${g.intensity}` as TKey)}</Badge>
        </div>

        {/* Court booking state – never shown as confirmed unless booked through LUDI. */}
        {g.bookingStatus === 'confirmed' ? (
          <div className="mt-4 flex items-start gap-2 rounded-2xl bg-emerald-500/10 p-3 text-xs text-emerald-800 dark:text-emerald-300" data-testid="booking-confirmed">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" /><span><b>{t('games.bookingConfirmed')}</b> {t('games.bookingConfirmedSub')} <DataLabel label="simulated" /></span>
          </div>
        ) : g.bookingStatus === 'external' && status !== 'ended' ? (
          <div className="mt-4 flex items-start gap-2 rounded-2xl bg-amber-400/15 p-3 text-xs text-amber-900 dark:text-amber-200" data-testid="booking-external">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <span><b>{t('games.bookingExternal')}</b> {t('games.bookingExternalSub')}
              {website && isHost && <button className="ml-1 font-semibold underline" onClick={() => openBrowser(website, f?.name ?? '')}>{t('venue.bookExternal')}</button>}</span>
          </div>
        ) : null}

        {g.status === 'removed' && <div className="mt-4 rounded-2xl bg-red-500/10 p-3 text-sm text-red-700 dark:text-red-300"><Ban className="mr-1 inline h-4 w-4" />{t('games.removedByVenue')}: {g.removedReason}</div>}
        {g.status === 'completed' && <div className="mt-4 rounded-2xl bg-ink/5 p-3 text-sm"><Trophy className="mr-1 inline h-4 w-4" />{t('games.completedNote', { n: (g.attendedIds ?? g.participants).length })}</div>}

        <div className="mt-4 flex flex-wrap items-center gap-3 text-sm">
          <Link to={`/u/${g.hostId}`} className="flex items-center gap-2 rounded-2xl pr-2 hover:bg-ink/5">
            <UserAvatar user={host} size={32} /><span>{t('games.host')}: <b>{displayName(host, me)}</b></span>
          </Link>
          {!isHost && s.sessionUserId && <Button size="sm" variant="outline" onClick={messageHost}><MessageCircle className="h-4 w-4" />{t('games.messageHost')}</Button>}
        </div>

        {myInvite && g.status === 'open' && !started && (
          <div className="mt-4 flex flex-wrap items-center gap-2 rounded-2xl border border-primary bg-primary/10 p-3 text-sm" data-testid="invite-banner">
            <span className="flex-1">{t('games.invitedBy', { name: displayName(user(myInvite.fromId), me) })}</span>
            <Button size="sm" onClick={() => resultToast(s.respondGameInvite(myInvite.id, true))}>{t('common.accept')}</Button>
            <Button size="sm" variant="ghost" onClick={() => resultToast(s.respondGameInvite(myInvite.id, false))}>{t('common.decline')}</Button>
          </div>
        )}

        {g.status === 'open' && !started && (
          <div className="mt-4 flex flex-wrap gap-2">
            {!joined && !waiting && !myInvite && !isHost && (blocker === null || blocker === 'full') && (
              <Button size="lg" onClick={() => (g.price > 0 && g.paymentMethod === 'in_app' && blocker === null ? setJoinOpen(true) : join())}>{blocker === 'full' ? t('games.joinWaitlist') : t('games.join')}</Button>
            )}
            {!joined && !waiting && !isHost && blocker && blocker !== 'full' && blocker !== 'private' && <p className="w-full text-sm text-muted">{t(`games.blocker.${blocker}` as TKey)}</p>}
            {waiting && <Button size="lg" variant="outline" onClick={() => s.leaveGame(g.id)}>{t('games.onWaitlist')} · {t('games.leave')}</Button>}
            {joined && !isHost && <Button size="lg" variant="outline" onClick={() => setLeaveOpen(true)}>{t('games.leave')}</Button>}
            {(joined || isHost) && <Button size="lg" variant="outline" onClick={() => setInviteOpen(true)}><UserPlus className="h-4 w-4" />{t('games.invite')}</Button>}
            <Button size="lg" variant="ghost" onClick={share}><Share2 className="h-4 w-4" />{t('common.share')}</Button>
            <Button size="lg" variant="ghost" onClick={() => download(`ludi-${g.id}.ics`, gameToIcs(g, f?.name ?? '', appUrl(`/games/${g.id}`)), 'text/calendar')}><CalendarPlus className="h-4 w-4" />{t('games.addToCalendar')}</Button>
          </div>
        )}
        {joined && ended && !isHost && g.status !== 'cancelled' && <Button className="mt-4" variant="outline" onClick={() => setReviewOpen(true)}>{t('booking.review')}</Button>}
      </Card>

      {isHost && g.status === 'open' && (
        <Card className="mt-4 space-y-3 p-4" data-testid="host-tools">
          <p className="text-sm font-bold">{t('games.hostTools')}</p>
          {g.joinRequests.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-semibold text-muted">{t('games.joinRequests')}</p>
              {g.joinRequests.map((uid) => (
                <div key={uid} className="flex items-center gap-2 text-sm">
                  <UserAvatar user={user(uid)} size={28} /><Link to={`/u/${uid}`} className="flex-1 font-semibold">{displayName(user(uid), me)}</Link>
                  <Button size="sm" onClick={() => resultToast(s.decideJoinRequest(g.id, uid, true) as JoinResult)}>{t('common.accept')}</Button>
                  <Button size="sm" variant="ghost" onClick={() => s.decideJoinRequest(g.id, uid, false)}>{t('common.decline')}</Button>
                </div>
              ))}
            </div>
          )}
          {g.visibility === 'private' && (
            <div>
              <Switch id="g-link" checked={!!g.inviteLinkEnabled} onChange={(v) => s.setInviteLink(g.id, v)} label={t('games.inviteLink')} />
              <p className="text-xs text-muted">{t('games.inviteLinkNote')}</p>
              {g.inviteLinkEnabled && g.inviteToken && (
                <Button size="sm" variant="outline" className="mt-2" onClick={async () => { await navigator.clipboard?.writeText(appUrl(`/games/${g.id}?invite=${g.inviteToken}`)); toast(t('common.copied')) }}><Link2 className="h-4 w-4" />{t('games.copyInviteLink')}<Copy className="h-3.5 w-3.5" /></Button>
              )}
            </div>
          )}
          <div className="flex flex-wrap gap-2">
            {started && <Button onClick={() => { setAttended(g.participants); setCompleteOpen(true) }}><CheckCircle2 className="h-4 w-4" />{t('games.markPlayed')}</Button>}
            {!started && <Button variant="danger" onClick={() => { if (confirm(t('games.cancelConfirm'))) { s.cancelGame(g.id); toast(t('games.cancelled')) } }}>{t('games.cancelGame')}</Button>}
          </div>
          {!started && <p className="text-xs text-muted"><Clock className="mr-1 inline h-3.5 w-3.5" />{t('games.markPlayedLater')}</p>}
        </Card>
      )}

      <Tabs className="mt-5 w-fit" value={tab} onChange={setTab} items={[{ value: 'players', label: t('common.participants') }, { value: 'teams', label: t('games.teams') }, { value: 'chat', label: t('games.chat') }]} />
      {tab === 'players' && (
        <div className="mt-3 space-y-4">
          <Card className="divide-y divide-line" data-testid="participants">
            {g.participants.map((p) => (
              <div key={p} className="flex items-center gap-3 p-3 text-sm">
                <Link to={`/u/${p}`} className="flex flex-1 items-center gap-3">
                  <UserAvatar user={user(p)} size={34} />
                  <span><span className="font-semibold">{displayName(user(p), me)}</span>{p === g.hostId && <Badge className="ml-2">{t('games.host')}</Badge>}{g.attendedIds && !g.attendedIds.includes(p) && <Badge tone="red" className="ml-2">{t('games.noShow')}</Badge>}</span>
                </Link>
                {isHost && p !== me && g.status === 'open' && !started && <Button size="sm" variant="ghost" onClick={() => s.removeFromGame(g.id, p)}><X className="h-3.5 w-3.5" />{t('games.removePlayer')}</Button>}
              </div>
            ))}
          </Card>
          {g.waitlist.length > 0 && (
            <>
              <SectionTitle>{t('games.waitlist')}</SectionTitle>
              <Card className="divide-y divide-line">
                {g.waitlist.map((p, i) => (
                  <div key={p} className="flex items-center gap-3 p-3 text-sm">
                    <span className="w-5 text-muted">{i + 1}.</span><UserAvatar user={user(p)} size={28} /><span className="flex-1">{displayName(user(p), me)}</span>
                    {isHost && g.participants.length < g.maxPlayers && <Button size="sm" variant="outline" onClick={() => s.promoteFromWaitlist(g.id, p)}>{t('games.promote')}</Button>}
                  </div>
                ))}
              </Card>
            </>
          )}
          {(isHost || joined) && pendingInvites.length > 0 && (
            <>
              <SectionTitle>{t('games.pendingInvites')} ({pendingInvites.length})</SectionTitle>
              <Card className="divide-y divide-line">
                {pendingInvites.map((i) => <div key={i.id} className="flex items-center gap-3 p-3 text-sm text-muted"><UserAvatar user={user(i.toId)} size={28} /><span className="flex-1">{displayName(user(i.toId), me)}</span><Badge>{t('invite.pending')}</Badge></div>)}
              </Card>
            </>
          )}
        </div>
      )}
      {tab === 'teams' && <div className="mt-3">{g.teams.length || isHost ? <TeamBuilder game={g} editable={isHost && g.status === 'open'} /> : <Empty>{t('common.none')}</Empty>}</div>}
      {tab === 'chat' && <div className="mt-3">{joined || isHost ? <ChatView threadId={`th-${g.id}`} /> : <Empty>{t('games.chatJoinFirst')}</Empty>}</div>}

      <Sheet open={joinOpen} onClose={() => setJoinOpen(false)} title={t('games.join')}>
        <div className="space-y-3 text-sm">
          <PriceTable base={g.price} />
          <p className="text-xs text-muted">{t('games.terms', { h: s.platform.freeCancellationHours })}</p>
          <Button className="w-full" size="lg" onClick={join}>{t('games.joinPay', { amount: eur(priceBreakdown(g.price, s.platform).total, lang) })}</Button>
          <p className="text-center text-xs text-muted">{t('booking.paySub')}</p>
        </div>
      </Sheet>
      <Sheet open={leaveOpen} onClose={() => setLeaveOpen(false)} title={t('games.leave')}>
        <div className="space-y-3 text-sm">
          <p>{t('games.terms', { h: s.platform.freeCancellationHours })}</p>
          {paidFee && <p className="font-semibold">{t('games.refundPreview', { amount: eur(refundPreview, lang) })}</p>}
          <Button className="w-full" variant="danger" onClick={() => { const r = s.leaveGame(g.id); setLeaveOpen(false); toast(r.refund > 0 ? t('games.leftRefund', { amount: eur(r.refund, lang) }) : t('games.left')) }}>{t('games.leaveConfirm')}</Button>
        </div>
      </Sheet>
      <Sheet open={completeOpen} onClose={() => setCompleteOpen(false)} title={t('games.markPlayed')}>
        <div className="space-y-2 text-sm">
          <p className="text-xs text-muted">{t('games.attendanceNote')}</p>
          {g.participants.map((p) => (
            <label key={p} className="flex items-center gap-3 rounded-xl p-2 hover:bg-ink/5">
              <input type="checkbox" className="h-4 w-4 accent-[var(--c-primary)]" checked={attended.includes(p)} onChange={() => setAttended(attended.includes(p) ? attended.filter((x) => x !== p) : [...attended, p])} />
              <UserAvatar user={user(p)} size={26} />{displayName(user(p), me)}
            </label>
          ))}
          <Button className="w-full" onClick={() => { if (s.completeGame(g.id, attended)) { toast(t('games.markedPlayed')); setCompleteOpen(false) } }}>{t('common.save')}</Button>
        </div>
      </Sheet>
      {inviteOpen && <InviteToPlaySheet open onClose={() => setInviteOpen(false)} gameId={g.id} />}
      <ReviewSheet open={reviewOpen} onClose={() => setReviewOpen(false)} target={{ kind: 'host', id: g.hostId }} />
    </div>
  )
}
