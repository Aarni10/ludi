import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Award, CalendarDays, Clock, Flag, Lock, MapPin, Medal, Repeat2, Swords, Trophy, UserPlus, Users } from 'lucide-react'
import { Badge, Button, Card, Chip, Empty, PageHeader, SectionTitle } from '@/components/ui'
import { DemoBadge } from '@/components/facility/DataLabel'
import { UserAvatar } from '@/components/social/People'
import { LoginGate } from '@/components/social/LoginGate'
import { InviteToPlaySheet } from '@/components/social/InviteToPlaySheet'
import { BarList, ColumnChart, SegmentedBar } from '@/components/stats/Charts'
import { useFriendAction } from '@/components/social/useFriendAction'
import { useI18n } from '@/hooks'
import { useStore, useMe } from '@/store/useStore'
import { getFacility } from '@/data'
import { sportMeta } from '@/data/sports'
import { areFriends, canViewProfile, canViewStats, displayName, pendingBetween } from '@/lib/social'
import { computeStats, STATS_RANGES, type StatsRange } from '@/lib/stats'
import { cn, fmtDate, fmtMonthShort, fmtNum } from '@/lib/utils'
import type { TKey } from '@/i18n'

const hours = (min: number) => Math.round(min / 6) / 10
const ACH_ICON = { first_game: Flag, games_10: Medal, games_50: Trophy, first_hosted: Swords, new_sport: Repeat2, venues_10: MapPin }

export default function StatsPage() {
  const { id } = useParams()
  const meId = useMe()
  const userId = id ?? meId
  const own = userId === meId
  const { t, lang } = useI18n()
  const nav = useNavigate()
  const s = useStore()
  const add = useFriendAction()
  const [range, setRange] = useState<StatsRange>('all')
  const [sport, setSport] = useState<string | undefined>()
  const [invite, setInvite] = useState<string | null>(null)
  const user = s.users.find((u) => u.id === userId)
  const allowed = !!user && canViewStats(user, meId, s.friendRequests, s.blocks)
  const st = useMemo(() => computeStats(userId, s.games, range), [userId, s.games, range])
  const monthFmt = (key: string) => fmtMonthShort(key, lang)
  const num = (n: number) => fmtNum(n, lang)
  const monthLong = (key: string) => new Date(`${key}-01T12:00:00`).toLocaleDateString(lang === 'en' ? 'en-GB' : lang === 'sv' ? 'sv-FI' : 'fi-FI', { month: 'long', year: 'numeric' })

  if (!user || !allowed) {
    return <LoginGate><Button variant="ghost" size="sm" onClick={() => nav(-1)} className="mb-3"><ArrowLeft className="h-4 w-4" />{t('common.back')}</Button><Empty><Lock className="mx-auto mb-2 h-6 w-6" />{t('stats.hidden')}</Empty></LoginGate>
  }
  const selected = st.bySport.find((x) => x.sport === sport) ?? st.bySport[0]
  const tiles: [TKey, string | number, typeof Clock][] = [
    ['stats.played', st.played, Swords], ['stats.hosted', st.hosted, Flag], ['stats.hours', num(hours(st.minutes)), Clock], ['stats.sports', st.sports, Medal],
    ['stats.venues', st.venues, MapPin], ['stats.avgParticipants', num(st.avgParticipants), Users], ['stats.activeDays', st.activeDays, CalendarDays],
  ]
  const topMonths = [...st.monthly].filter((m) => m.games).sort((a, b) => b.games - a.games || b.minutes - a.minutes).slice(0, 3)

  return (
    <LoginGate>
      {!own && <Button variant="ghost" size="sm" onClick={() => nav(-1)} className="mb-3"><ArrowLeft className="h-4 w-4" />{t('common.back')}</Button>}
      <PageHeader title={own ? t('stats.title') : `${t('stats.title')} · ${displayName(user, meId)}`} subtitle={t('stats.subtitle')} action={st.includesDemo ? <DemoBadge /> : undefined} />
      <div className="-mx-4 mb-4 flex gap-2 overflow-x-auto px-4 pb-1 scrollbar-none" role="group" aria-label={t('stats.range')}>
        {STATS_RANGES.map((r) => <Chip key={r} active={range === r} onClick={() => setRange(r)}>{t(`stats.range.${r}` as TKey)}</Chip>)}
      </div>

      {st.played === 0 ? (
        <Empty>
          <Trophy className="mx-auto mb-2 h-8 w-8 text-muted" />
          {range === 'all' ? t('stats.emptyPlayed') : t('stats.emptyRange')}
          {own && <div className="mt-3"><Link to="/games" className="inline-flex h-10 items-center rounded-2xl bg-primary px-4 text-sm font-semibold text-primary-fg">{t('stats.findGame')}</Link></div>}
        </Empty>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4" data-testid="stats-overview">
            {tiles.map(([k, v, Icon], i) => (
              <Card key={k} className={cn('p-4', i === 0 && 'col-span-2 sm:col-span-1 bg-btn text-btn-fg')}>
                <Icon className={cn('h-4 w-4', i === 0 ? 'opacity-80' : 'text-muted')} />
                <p className={cn('mt-2 font-display font-bold leading-none', i === 0 ? 'text-5xl' : 'text-2xl')} data-testid={`stat-${k.split('.')[1]}`}>{v}</p>
                <p className={cn('mt-1 text-xs', i === 0 ? 'opacity-80' : 'text-muted')}>{t(k)}</p>
              </Card>
            ))}
          </div>
          <p className="mt-2 text-[11px] text-muted">{t('stats.howCounted')}</p>

          <SectionTitle>{t('stats.partners')}</SectionTitle>
          {st.partners.length ? (
            <Card className="divide-y divide-line" data-testid="stats-partners">
              {st.partners.slice(0, 8).map((p) => {
                const u = s.users.find((x) => x.id === p.userId)
                const visible = !!u && canViewProfile(u, meId, s.friendRequests, s.blocks)
                if (!u || !visible) {
                  return <div key={p.userId} className="flex items-center gap-3 p-3 text-sm text-muted"><span className="flex h-10 w-10 items-center justify-center rounded-full bg-ink/10"><Lock className="h-4 w-4" /></span><span className="flex-1">{t('stats.privatePlayer')}</span><span className="text-xs">{t('stats.gamesTogether', { n: p.games })}</span></div>
                }
                const friend = areFriends(s.friendRequests, meId, u.id)
                const pending = pendingBetween(s.friendRequests, meId, u.id)
                return (
                  <div key={p.userId} className="flex items-center gap-3 p-3">
                    <Link to={`/u/${u.id}`} className="flex min-w-0 flex-1 items-center gap-3">
                      <UserAvatar user={u} size={42} />
                      <span className="min-w-0 text-sm">
                        <span className="block truncate font-bold">{displayName(u, meId)}</span>
                        <span className="block truncate text-xs text-muted">{t('stats.gamesTogether', { n: p.games })} · {p.sports.map((x) => t(`sport.${x}` as TKey)).join(', ')}</span>
                        <span className="block text-[11px] text-muted">{t('stats.lastTogether', { date: fmtDate(p.lastAt, lang) })}</span>
                      </span>
                    </Link>
                    {own && u.id !== meId && (friend
                      ? <Button size="sm" variant="outline" onClick={() => setInvite(u.id)}><Repeat2 className="h-4 w-4" />{t('stats.inviteAgain')}</Button>
                      : pending ? <Badge>{t('social.pending')}</Badge>
                      : <Button size="sm" variant="outline" onClick={() => add(u.id)} aria-label={`${t('social.addFriend')}: ${u.username}`}><UserPlus className="h-4 w-4" /></Button>)}
                  </div>
                )
              })}
            </Card>
          ) : <Empty>{t('stats.emptyPartners')}</Empty>}

          <SectionTitle>{t('stats.sportsTitle')}</SectionTitle>
          <Card className="p-4">
            <BarList selected={selected?.sport} onSelect={setSport} rows={st.bySport.map((x) => ({
              key: x.sport, label: t(`sport.${x.sport}` as TKey), value: x.games, display: `${x.games}`,
              tooltip: `${t(`sport.${x.sport}` as TKey)}: ${x.games} · ${num(hours(x.minutes))} h · ${Math.round(x.share * 100)} %`,
            }))} />
            {selected && (
              <div className="mt-4 grid grid-cols-2 gap-2 rounded-2xl bg-ink/[0.04] p-3 text-sm sm:grid-cols-4" data-testid="sport-detail">
                <p className="col-span-2 font-bold sm:col-span-4" style={{ color: undefined }}><span className="mr-2 inline-block h-2.5 w-2.5 rounded-full" style={{ background: sportMeta(selected.sport).color }} />{t(`sport.${selected.sport}` as TKey)}</p>
                <p><span className="block text-lg font-bold">{selected.games}</span><span className="text-xs text-muted">{t('stats.played')}</span></p>
                <p><span className="block text-lg font-bold">{num(hours(selected.minutes))} h</span><span className="text-xs text-muted">{t('stats.timeSpent')}</span></p>
                <p><span className="block text-lg font-bold">{Math.round(selected.share * 100)} %</span><span className="text-xs text-muted">{t('stats.share')}</span></p>
                <p><span className="block text-lg font-bold">{fmtDate(selected.lastAt, lang)}</span><span className="text-xs text-muted">{t('stats.lastPlayed')}</span></p>
              </div>
            )}
          </Card>

          <SectionTitle>{t('stats.venuesTitle')}</SectionTitle>
          <div className="grid gap-2 sm:grid-cols-2" data-testid="stats-venues">
            {st.byVenue.slice(0, 6).map((v) => {
              const f = getFacility(v.facilityId)
              const color = sportMeta(v.sports[0]).color
              return (
                <Link key={v.facilityId} to={`/venues/${v.facilityId}`}>
                  <Card className="flex items-center gap-3 p-3 transition hover:border-primary">
                    {f?.photos?.[0] ? <img src={f.photos[0]} alt="" className="h-14 w-14 rounded-2xl object-cover" />
                      : <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-white" style={{ background: `linear-gradient(135deg, ${color}, #0a0a0a)` }}><MapPin className="h-6 w-6" /></span>}
                    <span className="min-w-0 text-sm">
                      <span className="block truncate font-bold">{f?.name ?? v.facilityId}</span>
                      <span className="block truncate text-xs text-muted">{f?.city} · {v.sports.map((x) => t(`sport.${x}` as TKey)).join(', ')}</span>
                      <span className="block text-xs">{t('stats.visits', { n: v.visits })} · {t('stats.lastVisit', { date: fmtDate(v.lastAt, lang) })}</span>
                    </span>
                  </Card>
                </Link>
              )
            })}
          </div>
        </>
      )}

      <SectionTitle>{t('stats.activity')}</SectionTitle>
      <Card className="space-y-5 p-4">
        <div>
          <p className="mb-1 text-sm font-semibold">{t('stats.gamesPerMonth')}</p>
          <ColumnChart title={t('stats.gamesPerMonth')} valueLabel={t('stats.played').toLowerCase()} tableLabel={t('stats.showTable')}
            data={st.monthly.map((m) => ({ key: m.month, label: monthFmt(m.month), value: m.games, tooltip: `${monthLong(m.month)}: ${m.games}` }))} />
        </div>
        <div>
          <p className="mb-1 text-sm font-semibold">{t('stats.hoursPerMonth')}</p>
          <ColumnChart title={t('stats.hoursPerMonth')} valueLabel="h" tableLabel={t('stats.showTable')}
            data={st.monthly.map((m) => ({ key: m.month, label: monthFmt(m.month), value: hours(m.minutes), display: num(hours(m.minutes)), tooltip: `${monthLong(m.month)}: ${num(hours(m.minutes))} h` }))} />
        </div>
        <p className="text-[11px] text-muted">{t('stats.last12')}</p>
        {topMonths.length > 0 && (
          <div>
            <p className="mb-1 text-sm font-semibold">{t('stats.topMonths')}</p>
            <ol className="space-y-1 text-sm">{topMonths.map((m, i) => <li key={m.month} className="flex justify-between"><span>{i + 1}. {monthLong(m.month)}</span><span className="text-muted">{m.games} · {num(hours(m.minutes))} h</span></li>)}</ol>
          </div>
        )}
        {st.bySport.length > 0 && (
          <div>
            <p className="mb-2 text-sm font-semibold">{t('stats.sportSplit')}</p>
            <SegmentedBar otherLabel={t('stats.other')} parts={st.bySport.map((x) => ({ key: x.sport, label: t(`sport.${x.sport}` as TKey), value: x.games }))} />
          </div>
        )}
      </Card>

      <SectionTitle>{t('stats.achievements')}</SectionTitle>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3" data-testid="achievements">
        {st.achievements.map((a) => {
          const Icon = ACH_ICON[a.id] ?? Award
          const done = !!a.unlockedAt
          return (
            <Card key={a.id} className={cn('p-3', !done && 'opacity-70')} data-unlocked={done}>
              <span className={cn('flex h-10 w-10 items-center justify-center rounded-2xl', done ? 'bg-primary text-primary-fg' : 'bg-ink/10 text-muted')}><Icon className="h-5 w-5" /></span>
              <p className="mt-2 text-sm font-bold leading-tight">{t(`ach.${a.id}` as TKey)}</p>
              <p className="text-[11px] text-muted">{done ? t('stats.unlocked', { date: fmtDate(a.unlockedAt!, lang) }) : `${a.progress}/${a.target}`}</p>
              {!done && <div className="mt-1.5 h-1.5 rounded-full bg-ink/10"><div className="h-full rounded-full bg-primary" style={{ width: `${(a.progress / a.target) * 100}%` }} /></div>}
            </Card>
          )
        })}
      </div>
      {invite && <InviteToPlaySheet open onClose={() => setInvite(null)} recipients={[invite]} />}
    </LoginGate>
  )
}
