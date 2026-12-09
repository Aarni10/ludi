import { useMemo, useState } from 'react'
import { Link, Navigate, NavLink, useParams, useSearchParams } from 'react-router-dom'
import { Bell, Building2, ChevronRight, Wallet, CalendarCheck, QrCode, RotateCcw, CreditCard, Heart, Settings, Swords, User, Users, UsersRound, Dumbbell, ClipboardList, Shield } from 'lucide-react'
import { Badge, Button, Card, Empty, PageHeader, SectionTitle, Tabs, Input, Sheet, Field, Textarea, Switch } from '@/components/ui'
import { FacilityCard } from '@/components/facility/FacilityCard'
import { GameCard } from '@/components/games/GameCard'
import { UserAvatar, AvatarStack } from '@/components/social/People'
import { ReviewSheet } from '@/components/ReviewSheet'
import { DataLabel } from '@/components/facility/DataLabel'
import { useI18n, toast } from '@/hooks'
import { useStore, useMe } from '@/store/useStore'
import { allFacilities, getFacility, demoClubs } from '@/data'
import { refundFor } from '@/lib/pricing'
import { displayName, friendIdsOf } from '@/lib/social'
import { cn, eur, fmtDate, fmtDateTime, fmtTime } from '@/lib/utils'
import type { TKey } from '@/i18n'
import type { Booking } from '@/types'
import { ProfileHeader, ShareProfileSheet } from '@/components/social/ProfileHeader'
import { SportIcon } from '@/lib/sportIcons'
import { attendees, playedGames, tookPlace } from '@/lib/stats'
import { ProviderCTA } from '@/components/map/MapPanel'
import type { Game } from '@/types'

const SECTIONS: { id: string; key: TKey; Icon: typeof User }[] = [
  { id: '', key: 'profile.title', Icon: User },
  { id: 'games', key: 'profile.myGames', Icon: Swords },
  { id: 'bookings', key: 'profile.myGames', Icon: CalendarCheck },
  { id: 'notifications', key: 'profile.notifications', Icon: Bell },
  { id: 'coaching', key: 'profile.coaching', Icon: Dumbbell },
  { id: 'payments', key: 'profile.payments', Icon: CreditCard },
  { id: 'squads', key: 'profile.squads', Icon: UsersRound },
  { id: 'applications', key: 'profile.applications', Icon: ClipboardList },
  { id: 'businesses', key: 'profile.businesses', Icon: Building2 },
  { id: 'clubs', key: 'profile.clubs', Icon: Users },
  { id: 'favourites', key: 'profile.favVenues', Icon: Heart },
]

function Overview() {
  const { t, lang } = useI18n()
  const s = useStore()
  const me = useMe()
  const [share, setShare] = useState(false)
  const u = s.users.find((x) => x.id === me)
  const now = new Date()
  const next = s.games.filter((g) => g.status === 'open' && new Date(g.start) > now && (g.participants.includes(me) || g.hostId === me)).sort((a, b) => a.start.localeCompare(b.start))[0]
  const again = useMemo(() => {
    const seen = new Set<string>()
    return playedGames(me, s.games).reverse().filter((g) => { const k = `${g.facilityId}|${g.sport}`; if (seen.has(k)) return false; seen.add(k); return true }).slice(0, 3)
  }, [me, s.games])
  const favs = allFacilities.filter((f) => s.favourites.includes(f.id))
  const hosting = hostingOf(me, s.games)
  if (!u) return null
  const pill = 'inline-flex h-10 items-center justify-center gap-2 rounded-2xl bg-ink/[0.07] text-sm font-semibold hover:bg-ink/10'
  return (
    <div className="space-y-4">
      <ProfileHeader user={u} own actions={
        <div className="grid grid-cols-2 gap-2">
          <Link to="/settings" className={pill}><Settings className="h-4 w-4" />{t('profile.edit')}</Link>
          <button type="button" onClick={() => setShare(true)} className={pill}><QrCode className="h-4 w-4" />{t('profile.share')}</button>
        </div>
      } />
      {hosting.hosted.length > 0 && (
        <Link to="/profile/games?tab=hosted" data-testid="link-hosted">
          <Card className="flex items-center gap-3 p-4 hover:border-primary">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-fg"><Wallet className="h-5 w-5" /></span>
            <span className="min-w-0 flex-1"><span className="block font-bold">{t('hosting.title')}</span><span className="block text-xs text-muted">{t('hosting.summary', { n: hosting.hosted.length, eur: eur(hosting.earned, lang) })}</span></span>
            <ChevronRight className="h-4 w-4 text-muted" />
          </Card>
        </Link>
      )}
      <SectionTitle>{t('profile.nextGame')}</SectionTitle>
      {next ? <GameCard g={next} /> : <Empty>{t('profile.noNext')} <Link to="/" className="text-link">{t('nav.games')}</Link></Empty>}
      {again.length > 0 && (
        <>
          <SectionTitle>{t('profile.playAgain')}</SectionTitle>
          <Card className="divide-y divide-line" data-testid="play-again">
            {again.map((g) => {
              const others = attendees(g).filter((x) => x !== me)
              return (
                <div key={g.id} className="flex items-center gap-3 p-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-fg"><SportIcon sport={g.sport} className="h-5 w-5" /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold">{t(`sport.${g.sport}` as TKey)} · {getFacility(g.facilityId)?.name}</span>
                    <span className="flex items-center gap-2 text-xs text-muted">{fmtDate(g.start, lang)}<AvatarStack ids={others} max={4} size={18} /></span>
                  </span>
                  <Link to={`/games/new?venue=${encodeURIComponent(g.facilityId)}&sport=${g.sport}&invite=${others.join(',')}`} className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl bg-btn px-3 text-xs font-semibold text-btn-fg"><RotateCcw className="h-3.5 w-3.5" />{t('profile.playAgain')}</Link>
                </div>
              )
            })}
          </Card>
          <p className="-mt-2 text-xs text-muted">{t('profile.playAgainSub')}</p>
        </>
      )}
      {favs.length > 0 && (
        <>
          <SectionTitle action={favs.length > 3 ? <Link to="/profile/favourites" className="text-sm font-semibold text-link">{t('common.viewAll')}</Link> : undefined}>{t('profile.favVenues')}</SectionTitle>
          <div className="rounded-2xl border border-line bg-surface px-4">{favs.slice(0, 3).map((f) => <FacilityCard key={f.id} f={f} />)}</div>
        </>
      )}
      <ProviderCTA />
      <ShareProfileSheet user={u} open={share} onClose={() => setShare(false)} />
    </div>
  )
}

export function hostingOf(me: string, games: Game[], now = new Date()) {
  const hosted = games.filter((g) => g.hostId === me && g.status !== 'removed' && !g.isSuggestion).sort((a, b) => b.start.localeCompare(a.start))
  const players = (g: Game) => (tookPlace(g, now) ? attendees(g) : g.participants).filter((x) => x !== me).length
  const revenue = (g: Game) => (g.paymentMethod === 'free' || g.status === 'cancelled' ? 0 : g.price * players(g))
  const past = hosted.filter((g) => tookPlace(g, now))
  const upcoming = hosted.filter((g) => !tookPlace(g, now) && g.status !== 'cancelled')
  return {
    hosted, players, revenue,
    earned: past.reduce((n, g) => n + revenue(g), 0),
    expected: upcoming.reduce((n, g) => n + revenue(g), 0),
    playerCount: past.reduce((n, g) => n + players(g), 0),
  }
}

function Hosted() {
  const { t, lang } = useI18n()
  const me = useMe()
  const games = useStore((s) => s.games)
  const h = hostingOf(me, games)
  const now = new Date()
  const cards: [string, string][] = [
    [t('hosting.games'), String(h.hosted.length)],
    [t('hosting.players'), String(h.playerCount)],
    [t('hosting.earned'), eur(h.earned, lang)],
    [t('hosting.expected'), eur(h.expected, lang)],
  ]
  return (
    <div className="space-y-3" data-testid="hosted">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {cards.map(([l, v]) => <Card key={l} className="p-3"><p className="text-xs text-muted">{l}</p><p className="font-display text-xl font-bold">{v}</p></Card>)}
      </div>
      <p className="text-xs text-muted">{t('hosting.note')}</p>
      {h.hosted.length ? (
        <Card className="divide-y divide-line">
          {h.hosted.map((g) => {
            const done = tookPlace(g, now)
            return (
              <Link key={g.id} to={`/games/${g.id}`} className="flex items-center gap-3 p-3 hover:bg-ink/5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-ink/[0.06]"><SportIcon sport={g.sport} className="h-5 w-5" /></span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold">{g.title}</span>
                  <span className="block truncate text-xs text-muted">{fmtDate(g.start, lang)} · {getFacility(g.facilityId)?.name} · {t('hosting.playersN', { n: h.players(g) })}</span>
                </span>
                <span className="shrink-0 text-right">
                  <span className={cn('block text-sm font-bold', !done && 'text-muted')}>{g.paymentMethod === 'free' ? t('common.free') : eur(h.revenue(g), lang)}</span>
                  <span className="block text-[11px] text-muted">{g.status === 'cancelled' ? t('games.cancelled') : done ? t('hosting.done') : t('hosting.upcoming')}</span>
                </span>
              </Link>
            )
          })}
        </Card>
      ) : <Empty>{t('hosting.empty')} <Link to="/games/new" className="text-link">{t('games.create')}</Link></Empty>}
    </div>
  )
}

function Bookings({ coaching }: { coaching?: boolean }) {
  const { t, lang } = useI18n()
  const s = useStore()
  const me = useMe()
  const [tab, setTab] = useState<'upcoming' | 'past'>('upcoming')
  const [review, setReview] = useState<Booking | null>(null)
  const now = new Date()
  const mine = s.bookings.filter((b) => b.userId === me && (coaching === undefined || (coaching ? !!b.coachId : !b.coachId)))
  const list = mine.filter((b) => (tab === 'upcoming' ? (new Date(b.start) >= now || b.external) && b.status !== 'cancelled' : (new Date(b.start) < now && !b.external) || b.status === 'cancelled'))
  return (
    <div>
      <Tabs value={tab} onChange={setTab} items={[{ value: 'upcoming', label: t('booking.upcoming') }, { value: 'past', label: t('booking.past') }]} className="mb-3 w-fit" />
      {list.length ? (
        <div className="space-y-2">
          {list.map((b) => {
            const f = getFacility(b.facilityId)
            const past = new Date(b.start) < now
            return (
              <Card key={b.id} className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-semibold">{b.serviceName}</p>
                    {!b.external && <p className="text-sm text-muted">{fmtDate(b.start, lang)} {fmtTime(b.start, lang)} · {b.durationMin} min · {b.participants} {t('common.participants').toLowerCase()}</p>}
                    {f && <Link to={`/venues/${f.id}`} className="text-xs text-link">{f.name}</Link>}
                  </div>
                  <div className="shrink-0 text-right">
                    {b.external ? <DataLabel label="external" /> : <p className="font-semibold">{eur(b.price.total, lang)}</p>}
                    <div className="mt-1">
                      {b.status === 'cancelled' ? <Badge tone="red">{t('booking.cancelled')}</Badge> : b.external ? <Badge tone="amber">{t('booking.external')}</Badge> : past ? <Badge tone="green">{t('booking.completed')}</Badge> : <Badge tone="primary">{t('booking.statusConfirmed')}</Badge>}
                    </div>
                  </div>
                </div>
                <div className="mt-2 flex flex-wrap gap-2">
                  {b.recurringGroupId && <Badge>{t('booking.recurring')}</Badge>}
                  {b.status === 'confirmed' && !past && !b.external && (
                    <Button size="sm" variant="outline" onClick={() => {
                      const r = refundFor(b.price.total, b.start, new Date(), s.platform)
                      if (confirm(t('booking.cancelConfirm', { amount: eur(r, lang) }))) { s.cancelBooking(b.id); toast(t('booking.cancelled')) }
                    }}>{t('booking.cancel')}</Button>
                  )}
                  {b.external && b.status !== 'cancelled' && <Button size="sm" variant="ghost" onClick={() => s.cancelBooking(b.id)}>{t('common.remove')}</Button>}
                  {b.status === 'confirmed' && past && !b.external && <Button size="sm" variant="outline" onClick={() => setReview(b)}>{t('booking.review')}</Button>}
                </div>
              </Card>
            )
          })}
        </div>
      ) : coaching ? <Empty>{t('coaching.empty')} <Link to="/venues" className="text-link">{t('coaching.find')}</Link></Empty> : <Empty>{t('common.none')} <Link to="/venues" className="text-link">{t('nav.venues')}</Link></Empty>}
      {review && <ReviewSheet open onClose={() => setReview(null)} target={review.coachId ? { kind: 'coach', id: review.coachId } : { kind: 'facility', id: review.facilityId }} bookingId={review.id} />}
    </div>
  )
}

function Payments() {
  const { t, lang } = useI18n()
  const me = useMe()
  const allPayments = useStore((s) => s.payments)
  const payments = allPayments.filter((p) => p.userId === me)
  const [receipt, setReceipt] = useState<string | null>(null)
  const r = payments.find((p) => p.id === receipt)
  return (
    <div>
      {payments.length ? (
        <Card className="divide-y divide-line">
          {payments.map((p) => (
            <button key={p.id} onClick={() => setReceipt(p.id)} className="flex w-full items-center gap-3 p-3 text-left text-sm hover:bg-ink/5">
              <span className="flex-1"><span className="block font-medium">{p.description}</span><span className="text-xs text-muted">{fmtDateTime(p.createdAt, lang)} · {t(`payKind.${p.kind}` as TKey)}</span></span>
              <span className={cn('font-semibold', p.amount < 0 && 'text-emerald-600')}>{eur(p.amount, lang)}</span>
            </button>
          ))}
        </Card>
      ) : <Empty>{t('common.none')}</Empty>}
      <Sheet open={!!r} onClose={() => setReceipt(null)} title={t('profile.receipt')}>
        {r && (
          <div className="space-y-2 font-mono text-sm">
            <p>LUDI · {t('profile.receipt')} #{r.id.slice(-8)}</p>
            <p>{fmtDateTime(r.createdAt, lang)}</p>
            <p>{r.description}</p>
            <p className="text-lg font-bold">{eur(r.amount, lang)}</p>
            <p className="text-xs text-muted">{t(`payKind.${r.kind}` as TKey)}</p>
          </div>
        )}
      </Sheet>
    </div>
  )
}

export function Squads() {
  const { t } = useI18n()
  const s = useStore()
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [desc, setDesc] = useState('')
  const [members, setMembers] = useState<string[]>([])
  const me = useMe()
  const friends = friendIdsOf(s.friendRequests, me)
  const uname = (id: string) => displayName(s.users.find((u) => u.id === id), me)
  const invites = s.squads.filter((q) => q.invitedIds.includes(me))
  const mine = s.squads.filter((q) => q.memberIds.includes(me))
  const upcoming = (ids: string[]) => s.games.filter((g) => g.status === 'open' && new Date(g.start) > new Date() && ids.filter((i) => g.participants.includes(i)).length >= 2)
  return (
    <div className="space-y-4">
      <Button onClick={() => setOpen(true)}>{t('social.createSquad')}</Button>
      {invites.length > 0 && <SectionTitle>{t('social.squadInvites')}</SectionTitle>}
      {invites.map((q) => (
        <Card key={q.id} className="flex items-center gap-3 p-3 text-sm">
          <span className="h-8 w-8 rounded-lg" style={{ background: q.color }} />
          <span className="flex-1 font-semibold">{q.name}</span>
          <Button size="sm" onClick={() => s.respondSquadInvite(q.id, true)}>{t('social.join')}</Button>
          <Button size="sm" variant="ghost" onClick={() => s.respondSquadInvite(q.id, false)}>{t('common.decline')}</Button>
        </Card>
      ))}
      <div className="grid gap-3 md:grid-cols-2">
        {mine.map((q) => (
          <Card key={q.id} className="p-4">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl font-bold text-white" style={{ background: q.color }}>{q.name[0]}</span>
              <div className="flex-1"><p className="font-semibold">{q.name}</p><p className="text-xs text-muted">{q.description}</p></div>
            </div>
            <p className="mt-3 text-xs font-semibold text-muted">{t('social.members')}</p>
            <p className="text-sm">{q.memberIds.map((m) => `${uname(m)}${q.adminIds.includes(m) ? ' ★' : ''}`).join(', ')}</p>
            {q.invitedIds.length > 0 && <p className="text-xs text-muted">{t('common.invite')}: {q.invitedIds.map(uname).join(', ')}</p>}
            {upcoming(q.memberIds).map((g) => <Link key={g.id} to={`/games/${g.id}`} className="mt-2 block text-xs font-semibold text-link">{g.title}</Link>)}
            <div className="mt-3 flex gap-2">
              <Link to={`/messages/th-${q.id}`} className="text-xs font-semibold text-link">{t('profile.messages')}</Link>
              <button className="text-xs text-muted" onClick={() => s.leaveSquad(q.id)}>{t('games.leave')}</button>
            </div>
          </Card>
        ))}
      </div>
      <Sheet open={open} onClose={() => setOpen(false)} title={t('social.createSquad')}>
        <div className="space-y-3">
          <Field label={t('social.squadName')} htmlFor="sq-name"><Input id="sq-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={40} /></Field>
          <Field label={t('common.description')} htmlFor="sq-desc"><Textarea id="sq-desc" value={desc} onChange={(e) => setDesc(e.target.value)} maxLength={300} /></Field>
          <p className="text-xs font-semibold text-muted">{t('common.invite')}</p>
          {friends.map((f) => <label key={f} className="flex items-center gap-2 text-sm"><input type="checkbox" checked={members.includes(f)} onChange={() => setMembers(members.includes(f) ? members.filter((x) => x !== f) : [...members, f])} />{uname(f)}</label>)}
          <Button className="w-full" disabled={name.trim().length < 2} onClick={() => { s.createSquad(name.trim(), desc.trim(), members); setOpen(false); setName(''); setDesc(''); setMembers([]) }}>{t('common.save')}</Button>
        </div>
      </Sheet>
    </div>
  )
}

function Notifications() {
  const { t, lang } = useI18n()
  const s = useStore()
  const me = useMe()
  const mine = s.notifications.filter((n) => n.userId === me)
  const answerInvite = (id: string, accept: boolean) => { const r = s.respondGameInvite(id, accept); toast(t(`invite.result.${r}` as TKey)) }
  return (
    <div className="space-y-4">
      <div className="flex justify-end"><Button size="sm" variant="outline" onClick={s.markAllRead}>{t('notif.markAll')}</Button></div>
      <Card className="divide-y divide-line" data-testid="notifications">
        {mine.map((n) => {
          const actor = n.actorId ? s.users.find((u) => u.id === n.actorId) : undefined
          const fr = n.ref?.kind === 'friend_request' ? s.friendRequests.find((r) => r.id === n.ref!.id && r.status === 'pending' && r.toId === me) : undefined
          const gi = n.ref?.kind === 'game_invite' ? s.gameInvites.find((i) => i.id === n.ref!.id && i.status === 'pending' && i.toId === me) : undefined
          return (
            <div key={n.id} className={cn('flex gap-3 p-3 text-sm', !n.read && 'bg-primary/5')}>
              {actor ? <UserAvatar user={actor} size={36} /> : <span className={cn('mt-1.5 h-2 w-2 shrink-0 rounded-full', n.read ? 'bg-transparent' : 'bg-primary')} />}
              <div className="min-w-0 flex-1">
                <Link to={n.link ?? '#'} onClick={() => s.markRead(n.id)} className="block hover:underline">
                  <span className="font-semibold">{n.title.startsWith('notif.') ? t(n.title as TKey) : n.title}</span>
                  <span className="block text-muted">{[actor ? displayName(actor, me) : '', n.body].filter(Boolean).join(' · ')}</span>
                </Link>
                {fr && <div className="mt-2 flex gap-2"><Button size="sm" onClick={() => { s.respondFriendRequest(fr.id, true); s.markRead(n.id); toast(t('friends.result.accepted')) }}>{t('common.accept')}</Button><Button size="sm" variant="ghost" onClick={() => { s.respondFriendRequest(fr.id, false); s.markRead(n.id) }}>{t('common.decline')}</Button></div>}
                {gi && <div className="mt-2 flex gap-2"><Button size="sm" onClick={() => { answerInvite(gi.id, true); s.markRead(n.id) }}>{t('common.accept')}</Button><Button size="sm" variant="ghost" onClick={() => { answerInvite(gi.id, false); s.markRead(n.id) }}>{t('common.decline')}</Button></div>}
              </div>
              <span className="shrink-0 text-xs text-muted">{fmtDate(n.at, lang)}</span>
            </div>
          )
        })}
        {!mine.length && <p className="p-3 text-sm text-muted">{t('notif.empty')}</p>}
      </Card>
      <SectionTitle>{t('notif.prefs')}</SectionTitle>
      <Card className="px-4">
        {Object.entries(s.notifPrefs).map(([k, v]) => <Switch key={k} id={`np-${k}`} checked={v} onChange={(x) => s.setNotifPref(k, x)} label={t(`notifPref.${k}` as TKey)} />)}
      </Card>
    </div>
  )
}

function Applications() {
  const { t, lang } = useI18n()
  const me = useMe()
  const allApps = useStore((s) => s.applications)
  const apps = allApps.filter((a) => a.applicantId === me)
  return apps.length ? (
    <div className="space-y-2">
      {apps.map((a) => (
        <Card key={a.id} className="p-4 text-sm">
          <div className="flex items-center justify-between"><p className="font-semibold">{t(`apply.${a.kind}`)}</p><Badge tone={a.status === 'approved' ? 'green' : a.status === 'rejected' || a.status === 'suspended' ? 'red' : 'amber'}>{t(`status.${a.status}`)}</Badge></div>
          <ul className="mt-2 space-y-0.5 text-xs text-muted">{a.history.map((h, i) => <li key={i}>{fmtDateTime(h.at, lang)} · {t(`status.${h.status}`)} · {h.note}</li>)}</ul>
          {(a.status === 'draft' || a.status === 'info_requested') && <Link to={`/apply/${a.kind}?id=${a.id}`} className="mt-2 inline-block text-xs font-semibold text-link">{t('common.edit')}</Link>}
        </Card>
      ))}
    </div>
  ) : <Empty>{t('common.none')} · <Link to="/apply" className="text-link">{t('nav.apply')}</Link></Empty>
}

export default function ProfilePage() {
  const { section = '' } = useParams()
  const [params, setParams] = useSearchParams()
  const gamesTab = (params.get('tab') as 'joined' | 'hosted' | 'bookings' | null) ?? (section === 'bookings' || section === 'coaching' ? 'bookings' : 'joined')
  const { t } = useI18n()
  const s = useStore()
  if (!s.sessionUserId) {
    return (
      <div className="mx-auto max-w-sm py-16 text-center">
        <Shield className="mx-auto h-10 w-10 text-muted" />
        <p className="mt-3 text-sm text-muted">{t('booking.loginRequired')}</p>
        <div className="mt-4 flex justify-center gap-2"><Button onClick={() => s.login()}>{t('auth.demo')}</Button><Link to="/login" className="inline-flex h-10 items-center rounded-xl border border-line px-4 text-sm font-semibold">{t('nav.login')}</Link></div>
      </div>
    )
  }
  const me = s.sessionUserId
  const games = s.games.filter((g) => g.participants.includes(me) || g.hostId === me || g.waitlist.includes(me)).sort((a, b) => b.start.localeCompare(a.start))
  return (
    <div>
      <PageHeader title={t(SECTIONS.find((x) => x.id === section)?.key ?? 'profile.title')} />
      <div className="grid gap-4 md:grid-cols-[200px_1fr]">
        <nav className="-mx-4 flex gap-1 overflow-x-auto px-4 pb-2 scrollbar-none md:mx-0 md:flex-col md:px-0" aria-label={t('profile.title')}>
          {SECTIONS.filter((x) => ['', 'games', 'notifications'].includes(x.id)).map(({ id, key, Icon }) => (
            <NavLink key={id} to={`/profile${id ? `/${id}` : ''}`} end className={({ isActive }) => cn('flex shrink-0 items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium', isActive || (id === 'games' && ['bookings', 'coaching'].includes(section)) ? 'bg-btn text-btn-fg' : 'text-muted hover:bg-ink/5')}>
              <Icon className="h-4 w-4" />{t(key)}
            </NavLink>
          ))}
        </nav>
        <div className="min-w-0">
          {section === '' && <Overview />}
          {['games', 'bookings', 'coaching'].includes(section) && (
            <div className="space-y-4">
              <Tabs value={gamesTab} onChange={(v) => setParams({ tab: v }, { replace: true })} items={[{ value: 'joined', label: t('nav.games') }, { value: 'hosted', label: t('hosting.title') }, { value: 'bookings', label: t('profile.bookings') }]} className="w-fit" />
              {gamesTab === 'joined' && (games.length ? <div className="grid gap-3 md:grid-cols-2">{games.map((g) => <GameCard key={g.id} g={g} />)}</div> : <Empty>{t('common.none')}</Empty>)}
              {gamesTab === 'hosted' && <Hosted />}
              {gamesTab === 'bookings' && <Bookings />}
            </div>
          )}
          {section === 'payments' && <Payments />}
          {section === 'friends' && <Navigate to="/friends" replace />}
          {section === 'squads' && <Navigate to="/squads" replace />}
          {section === 'messages' && <Navigate to="/messages" replace />}
          {section === 'stats' && <Navigate to="/stats" replace />}
          {section === 'notifications' && <Notifications />}
          {section === 'applications' && <Applications />}
          {section === 'businesses' && (s.roles.includes('business') ? <Link to="/business"><Card className="p-4 font-semibold hover:border-primary">{t('business.title')}</Card></Link> : <Empty>{t('business.noAccess')} <Link to="/apply/business" className="text-link">{t('nav.apply')}</Link></Empty>)}
          {section === 'clubs' && (s.myClubs.length ? <Card className="divide-y divide-line">{demoClubs.filter((c) => s.myClubs.includes(c.id)).map((c) => <Link key={c.id} to={`/clubs/${c.id}`} className="flex items-center gap-3 p-3 hover:bg-ink/5"><span className="flex h-9 w-9 items-center justify-center rounded-xl font-bold text-white" style={{ background: c.color }}>{c.name[0]}</span><span><span className="block text-sm font-semibold">{c.name}</span><span className="text-xs text-muted">{c.city}</span></span></Link>)}</Card> : <Empty>{t('clubs.noneJoined')} <Link to="/clubs" className="text-link">{t('clubs.title')}</Link></Empty>)}
          {section === 'favourites' && <div className="rounded-2xl border border-line bg-surface px-4">{allFacilities.filter((f) => s.favourites.includes(f.id)).map((f) => <FacilityCard key={f.id} f={f} />)}</div>}
        </div>
      </div>
    </div>
  )
}
