import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, BarChart3, Ban, Flag, Lock, MessageCircle, Swords, UserCheck, UserMinus, UserPlus, X } from 'lucide-react'
import { Badge, Button, Card, Empty, SectionTitle, Sheet } from '@/components/ui'
import { UserAvatar, AvatarStack, relTime } from '@/components/social/People'
import { InviteToPlaySheet } from '@/components/social/InviteToPlaySheet'
import { useFriendAction } from '@/components/social/useFriendAction'
import { useI18n, toast } from '@/hooks'
import { useStore, useMe } from '@/store/useStore'
import { getFacility } from '@/data'
import { areFriends, canViewProfile, canViewStats, displayName, isBlockedEitherWay, mutualFriendIds, pendingBetween } from '@/lib/social'
import { canSeeGame, gameEnd } from '@/lib/games'
import { computeStats, playedGames } from '@/lib/stats'
import { fmtDate, fmtNum } from '@/lib/utils'
import type { TKey } from '@/i18n'

function SkillDots({ n }: { n: number }) {
  return <span className="inline-flex gap-0.5" aria-label={`${n}/5`}>{[1, 2, 3, 4, 5].map((i) => <span key={i} className={`h-1.5 w-3 rounded-full ${i <= n ? 'bg-primary' : 'bg-ink/15'}`} />)}</span>
}

export default function UserProfilePage() {
  const { id = '' } = useParams()
  const { t, lang } = useI18n()
  const nav = useNavigate()
  const meId = useMe()
  const s = useStore()
  const add = useFriendAction()
  const [inviteOpen, setInviteOpen] = useState(false)
  const [menu, setMenu] = useState(false)
  const u = s.users.find((x) => x.id === id)
  const own = id === meId
  const visible = !!u && canViewProfile(u, meId, s.friendRequests, s.blocks)
  const statsVisible = !!u && canViewStats(u, meId, s.friendRequests, s.blocks)
  const stats = useMemo(() => (u && statsVisible ? computeStats(u.id, s.games) : null), [u, statsVisible, s.games])
  const back = () => (window.history.length > 1 ? nav(-1) : nav('/friends'))

  if (!u || (!own && isBlockedEitherWay(s.blocks, meId, u.id))) {
    return <div><Button variant="ghost" size="sm" onClick={back} className="mb-3"><ArrowLeft className="h-4 w-4" />{t('common.back')}</Button><Empty>{t('profile.unavailable')}</Empty></div>
  }
  const friends = areFriends(s.friendRequests, meId, u.id)
  const pending = pendingBetween(s.friendRequests, meId, u.id)
  const mutual = mutualFriendIds(s.friendRequests, meId, u.id)
  const now = new Date()
  // Games both took part in. Only games the viewer is allowed to see.
  const together = s.games.filter((g) => g.status !== 'cancelled' && g.status !== 'removed' && (g.attendedIds ?? g.participants).includes(meId) && (g.attendedIds ?? g.participants).includes(u.id))
    .sort((a, b) => b.start.localeCompare(a.start))
  const recent = playedGames(u.id, s.games).filter((g) => canSeeGame(g, meId, s.gameInvites)).reverse().slice(0, 5)
  const message = () => { const th = s.openDirectThread(u.id); if (th) nav(`/messages/${encodeURIComponent(th)}`) }

  return (
    <div className="pb-24">
      <Button variant="ghost" size="sm" onClick={back} className="mb-3"><ArrowLeft className="h-4 w-4" />{t('common.back')}</Button>
      <Card className="relative overflow-hidden p-5">
        <div className="absolute inset-x-0 top-0 h-20" style={{ background: `linear-gradient(135deg, ${u.avatarColor}55, transparent 70%)` }} aria-hidden />
        <div className="relative flex items-start gap-4">
          <UserAvatar user={u} size={84} className="ring-4 ring-surface" />
          <div className="min-w-0 flex-1 pt-2">
            <h1 className="truncate text-2xl font-bold">{displayName(u, meId)}</h1>
            <p className="text-sm text-muted">@{u.username}{u.showActivity && u.lastActiveAt && visible ? ` · ${t('friends.active', { when: relTime(u.lastActiveAt, lang) })}` : ''}</p>
            {friends && <Badge tone="green" className="mt-1"><UserCheck className="h-3 w-3" />{t('friends.areFriends')}</Badge>}
            {!u.isPublic && <Badge className="ml-1 mt-1"><Lock className="h-3 w-3" />{t('profile.privateProfile')}</Badge>}
          </div>
          {!own && (
            <div className="relative">
              <Button variant="ghost" size="icon" onClick={() => setMenu(true)} aria-label={t('profile.more')}>⋯</Button>
            </div>
          )}
        </div>
        {visible && u.bio && <p className="relative mt-3 text-sm">{u.bio}</p>}
        {own ? (
          <div className="relative mt-4 flex flex-wrap gap-2">
            <Link to="/settings" className="inline-flex h-10 items-center rounded-2xl border border-line px-4 text-sm font-semibold">{t('profile.edit')}</Link>
            <Link to="/stats" className="inline-flex h-10 items-center gap-2 rounded-2xl border border-line px-4 text-sm font-semibold"><BarChart3 className="h-4 w-4" />{t('stats.title')}</Link>
            <p className="w-full text-xs text-muted">{t('profile.ownPreview')}</p>
          </div>
        ) : (
          <div className="relative mt-4 grid grid-cols-2 gap-2">
            {friends ? (
              <Button variant="outline" onClick={() => { if (confirm(t('friends.removeConfirm'))) s.removeFriend(u.id) }}><UserMinus className="h-4 w-4" />{t('friends.remove')}</Button>
            ) : pending ? (
              pending.fromId === meId
                ? <Button variant="outline" onClick={() => s.cancelFriendRequest(pending.id)}><X className="h-4 w-4" />{t('friends.cancelRequest')}</Button>
                : <Button onClick={() => { s.respondFriendRequest(pending.id, true); toast(t('friends.result.accepted')) }}><UserCheck className="h-4 w-4" />{t('common.accept')}</Button>
            ) : <Button onClick={() => add(u.id)}><UserPlus className="h-4 w-4" />{t('social.addFriend')}</Button>}
            <Button variant="outline" onClick={message}><MessageCircle className="h-4 w-4" />{t('friends.message')}</Button>
            {friends ? <Button variant="outline" onClick={() => setInviteOpen(true)}><Swords className="h-4 w-4" />{t('friends.invitePlay')}</Button>
              : <Button variant="outline" disabled={!statsVisible} onClick={() => nav(`/u/${u.id}/stats`)}><BarChart3 className="h-4 w-4" />{t('stats.title')}</Button>}
            {friends && <Button variant="ghost" className="col-span-2" disabled={!statsVisible} onClick={() => nav(`/u/${u.id}/stats`)}><BarChart3 className="h-4 w-4" />{statsVisible ? t('stats.viewFull') : t('stats.hidden')}</Button>}
          </div>
        )}
      </Card>

      {!visible ? (
        <Card className="mt-4 p-5 text-center text-sm text-muted"><Lock className="mx-auto mb-2 h-6 w-6" />{t('profile.privateNote')}</Card>
      ) : (
        <>
          {stats && (
            <div className="mt-4 grid grid-cols-4 gap-2">
              {([[stats.played, 'stats.played'], [stats.hosted, 'stats.hosted'], [fmtNum(Math.round(stats.minutes / 6) / 10, lang), 'stats.hours'], [stats.sports, 'stats.sports']] as [number | string, TKey][]).map(([v, k]) => (
                <Card key={k} className="p-3 text-center"><p className="font-display text-xl font-bold">{v}</p><p className="text-[11px] leading-tight text-muted">{t(k)}</p></Card>
              ))}
            </div>
          )}
          <SectionTitle>{t('profile.favSports')}</SectionTitle>
          <Card className="divide-y divide-line">
            {u.sports.map((sp) => (
              <div key={sp} className="flex items-center justify-between p-3 text-sm">
                <span className="font-semibold">{t(`sport.${sp}` as TKey)}</span>
                {u.skill[sp] ? <span className="flex items-center gap-2 text-xs text-muted">{t('games.skill')} <SkillDots n={u.skill[sp]!} /></span> : null}
              </div>
            ))}
          </Card>

          {!own && (
            <>
              <SectionTitle>{t('profile.commonGames')} ({together.length})</SectionTitle>
              {together.length ? (
                <Card className="divide-y divide-line">
                  {together.slice(0, 6).map((g) => (
                    <Link key={g.id} to={`/games/${g.id}`} className="flex items-center justify-between gap-2 p-3 text-sm hover:bg-ink/5">
                      <span className="min-w-0"><span className="block truncate font-semibold">{g.title}</span><span className="text-xs text-muted">{t(`sport.${g.sport}` as TKey)} · {getFacility(g.facilityId)?.name}</span></span>
                      <span className="shrink-0 text-xs text-muted">{fmtDate(g.start, lang)}{gameEnd(g) > now ? ` · ${t('profile.upcoming')}` : ''}</span>
                    </Link>
                  ))}
                </Card>
              ) : <Empty>{t('profile.noCommonGames')}</Empty>}
              <SectionTitle>{t('profile.mutualFriends')} ({mutual.length})</SectionTitle>
              {mutual.length ? <Card className="flex items-center gap-3 p-3"><AvatarStack ids={mutual} max={6} size={30} link /><span className="text-xs text-muted">{mutual.slice(0, 3).map((m) => displayName(s.users.find((x) => x.id === m), meId)).join(', ')}{mutual.length > 3 ? ' …' : ''}</span></Card> : <Empty>{t('profile.noMutual')}</Empty>}
            </>
          )}
          <SectionTitle>{t('profile.pastGames')}</SectionTitle>
          {recent.length ? (
            <Card className="divide-y divide-line">
              {recent.map((g) => (
                <Link key={g.id} to={`/games/${g.id}`} className="flex items-center justify-between gap-2 p-3 text-sm hover:bg-ink/5">
                  <span className="min-w-0"><span className="block truncate font-semibold">{t(`sport.${g.sport}` as TKey)} · {getFacility(g.facilityId)?.name}</span><span className="text-xs text-muted">{g.attendedIds?.length ?? g.participants.length} {t('common.participants').toLowerCase()}</span></span>
                  <span className="shrink-0 text-xs text-muted">{fmtDate(g.start, lang)}</span>
                </Link>
              ))}
            </Card>
          ) : <Empty>{t('stats.emptyPlayed')}</Empty>}
        </>
      )}

      <Sheet open={menu} onClose={() => setMenu(false)} title={`@${u.username}`}>
        <div className="space-y-2">
          <Button variant="outline" className="w-full justify-start" onClick={() => { s.report('user', u.id, 'User report'); toast(t('social.reportSent')); setMenu(false) }}><Flag className="h-4 w-4" />{t('common.report')}</Button>
          <Button variant="danger" className="w-full justify-start" onClick={() => { if (confirm(t('friends.blockConfirm'))) { s.block(u.id); setMenu(false); toast(t('friends.blocked')); nav('/friends') } }}><Ban className="h-4 w-4" />{t('common.block')}</Button>
          <p className="text-xs text-muted">{t('friends.blockNote')}</p>
        </div>
      </Sheet>
      {inviteOpen && <InviteToPlaySheet open onClose={() => setInviteOpen(false)} recipients={[u.id]} />}
    </div>
  )
}
