import { useState } from 'react'
import { Link, Navigate, NavLink, useParams } from 'react-router-dom'
import { BarChart3, Bell, Camera, Building2, CalendarCheck, ChevronRight, CreditCard, Heart, Settings, Swords, User, Users, UsersRound, Dumbbell, ClipboardList, Shield } from 'lucide-react'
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
import { computeStats } from '@/lib/stats'
import { displayName, friendIdsOf, incomingRequests } from '@/lib/social'
import { cn, eur, fmtDate, fmtDateTime, fmtNum, fmtTime } from '@/lib/utils'
import type { TKey } from '@/i18n'
import type { Booking } from '@/types'
import { shrinkImage } from '@/lib/image'

const SECTIONS: { id: string; key: TKey; Icon: typeof User }[] = [
  { id: '', key: 'profile.title', Icon: User },
  { id: 'games', key: 'profile.games', Icon: Swords },
  { id: 'bookings', key: 'profile.bookings', Icon: CalendarCheck },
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
  const u = s.users.find((x) => x.id === me)
  const st = computeStats(me, s.games)
  const friends = friendIdsOf(s.friendRequests, me)
  const incoming = incomingRequests(s.friendRequests, me).length
  const links: { to: string; key: TKey; sub: string; Icon: typeof User; badge?: number; testId: string }[] = [
    { to: '/friends', key: 'friends.title', sub: t('profile.friendsSub', { n: friends.length }), Icon: Users, badge: incoming, testId: 'link-friends' },
    { to: '/stats', key: 'stats.title', sub: t('profile.statsSub', { n: st.played }), Icon: BarChart3, testId: 'link-stats' },
  ]
  return (
    <div className="space-y-4">
      <Card className="flex items-center gap-4 p-5">
        <label className="relative shrink-0 cursor-pointer" data-testid="profile-photo">
          <UserAvatar user={u} size={72} />
          <span className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full bg-primary text-primary-fg ring-2 ring-surface"><Camera className="h-3.5 w-3.5" /></span>
          <span className="sr-only">{t('settings.photo')}</span>
          <input type="file" accept="image/*" className="sr-only" onChange={async (e) => { const file = e.target.files?.[0]; if (file) { s.updateMyUser({ photo: await shrinkImage(file) }); toast(t('profile.photoSaved')) } }} />
        </label>
        <div className="min-w-0">
          <h2 className="truncate text-xl font-bold">{displayName(u, me)}</h2>
          <p className="text-sm text-muted">@{u?.username} · {u?.isPublic ? t('settings.publicProfile') : t('common.private')}</p>
          {u?.bio && <p className="mt-1 text-sm">{u.bio}</p>}
        </div>
        <Link to="/settings" className="ml-auto"><Button variant="outline" size="icon" aria-label={t('nav.settings')}><Settings className="h-5 w-5" /></Button></Link>
      </Card>
      <div className="grid gap-2 sm:grid-cols-2">
        {links.map(({ to, key, sub, Icon, badge, testId }) => (
          <Link key={to} to={to} data-testid={testId}>
            <Card className="flex items-center gap-3 p-4 transition hover:border-primary">
              <span className="relative flex h-11 w-11 items-center justify-center rounded-2xl bg-primary text-primary-fg"><Icon className="h-5 w-5" />{!!badge && <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">{badge}</span>}</span>
              <span className="min-w-0 flex-1"><span className="block font-bold">{t(key)}</span><span className="block truncate text-xs text-muted">{sub}</span></span>
              <ChevronRight className="h-4 w-4 text-muted" />
            </Card>
          </Link>
        ))}
      </div>
      <div className="grid grid-cols-3 gap-2">
        {([[t('stats.played'), st.played], [t('stats.hosted'), st.hosted], [t('stats.hours'), fmtNum(Math.round(st.minutes / 6) / 10, lang)]] as [string, number | string][]).map(([l, v]) => (
          <Card key={l} className="p-4 text-center"><p className="font-display text-2xl font-bold">{v}</p><p className="text-xs text-muted">{l}</p></Card>
        ))}
      </div>
      {st.partners.length > 0 && (
        <Link to="/stats"><Card className="flex items-center gap-3 p-4 hover:border-primary"><span className="text-sm font-semibold">{t('stats.partners')}</span><AvatarStack ids={st.partners.slice(0, 6).map((p) => p.userId)} max={6} /><ChevronRight className="ml-auto h-4 w-4 text-muted" /></Card></Link>
      )}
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
  const mine = s.bookings.filter((b) => b.userId === me && (coaching ? !!b.coachId : !b.coachId))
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
          {SECTIONS.slice(0, 4).map(({ id, key, Icon }) => (
            <NavLink key={id} to={`/profile${id ? `/${id}` : ''}`} end className={({ isActive }) => cn('flex shrink-0 items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium', isActive ? 'bg-btn text-btn-fg' : 'text-muted hover:bg-ink/5')}>
              <Icon className="h-4 w-4" />{t(key)}
            </NavLink>
          ))}
        </nav>
        <div className="min-w-0">
          {section === '' && <Overview />}
          {section === 'bookings' && <Bookings />}
          {section === 'coaching' && <Bookings coaching />}
          {section === 'games' && (games.length ? <div className="grid gap-3 md:grid-cols-2">{games.map((g) => <GameCard key={g.id} g={g} />)}</div> : <Empty>{t('common.none')}</Empty>)}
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
