import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Ban, QrCode, ThumbsUp, Flag, Lock, MessageCircle, Swords, UserCheck, UserMinus, UserPlus, X } from 'lucide-react'
import { Badge, Button, Card, Empty, SectionTitle, Sheet } from '@/components/ui'
import { AvatarStack, relTime } from '@/components/social/People'
import { KudosSheet, ProfileHeader, ShareProfileSheet } from '@/components/social/ProfileHeader'
import { InviteToPlaySheet } from '@/components/social/InviteToPlaySheet'
import { useFriendAction } from '@/components/social/useFriendAction'
import { useI18n, toast } from '@/hooks'
import { useStore, useMe } from '@/store/useStore'
import { getFacility } from '@/data'
import { areFriends, canViewProfile, displayName, isBlockedEitherWay, mutualFriendIds, pendingBetween } from '@/lib/social'
import { canSeeGame, gameEnd } from '@/lib/games'
import { playedGames } from '@/lib/stats'
import { fmtDate } from '@/lib/utils'
import type { TKey } from '@/i18n'


export default function UserProfilePage() {
  const { id = '' } = useParams()
  const { t, lang } = useI18n()
  const nav = useNavigate()
  const meId = useMe()
  const s = useStore()
  const add = useFriendAction()
  const [inviteOpen, setInviteOpen] = useState(false)
  const [menu, setMenu] = useState(false)
  const [share, setShare] = useState(false)
  const [kudosOpen, setKudosOpen] = useState(false)
  const u = s.users.find((x) => x.id === id)
  const own = id === meId
  const visible = !!u && canViewProfile(u, meId, s.friendRequests, s.blocks)
  const back = () => (window.history.length > 1 ? nav(-1) : nav('/friends'))

  if (!u || (!own && isBlockedEitherWay(s.blocks, meId, u.id))) {
    return <div><Button variant="ghost" size="sm" onClick={back} className="mb-3"><ArrowLeft className="h-4 w-4" />{t('common.back')}</Button><Empty>{t('profile.unavailable')}</Empty></div>
  }
  const friends = areFriends(s.friendRequests, meId, u.id)
  const pending = pendingBetween(s.friendRequests, meId, u.id)
  const mutual = mutualFriendIds(s.friendRequests, meId, u.id)
  const now = new Date()

  const together = s.games.filter((g) => g.status !== 'cancelled' && g.status !== 'removed' && (g.attendedIds ?? g.participants).includes(meId) && (g.attendedIds ?? g.participants).includes(u.id))
    .sort((a, b) => b.start.localeCompare(a.start))
  const recent = playedGames(u.id, s.games).filter((g) => canSeeGame(g, meId, s.gameInvites)).reverse().slice(0, 5)
  const message = () => { const th = s.openDirectThread(u.id); if (th) nav(`/messages/${encodeURIComponent(th)}`) }

  return (
    <div className="pb-24">
      <Button variant="ghost" size="sm" onClick={back} className="mb-3"><ArrowLeft className="h-4 w-4" />{t('common.back')}</Button>
      <ProfileHeader user={u} own={own} visible={visible} actions={own ? (
        <div className="flex flex-wrap gap-2">
          <Link to="/settings" className="inline-flex h-10 items-center rounded-2xl border border-line px-4 text-sm font-semibold">{t('profile.edit')}</Link>
          <Button variant="outline" onClick={() => setShare(true)}><QrCode className="h-4 w-4" />{t('profile.share')}</Button>
          <p className="w-full text-xs text-muted">{t('profile.ownPreview')}</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2">
          {friends ? (
            <Button variant="outline" onClick={() => { if (confirm(t('friends.removeConfirm'))) s.removeFriend(u.id) }}><UserMinus className="h-4 w-4" />{t('friends.remove')}</Button>
          ) : pending ? (
            pending.fromId === meId
              ? <Button variant="outline" onClick={() => s.cancelFriendRequest(pending.id)}><X className="h-4 w-4" />{t('friends.cancelRequest')}</Button>
              : <Button onClick={() => { s.respondFriendRequest(pending.id, true); toast(t('friends.result.accepted')) }}><UserCheck className="h-4 w-4" />{t('common.accept')}</Button>
          ) : <Button onClick={() => add(u.id)}><UserPlus className="h-4 w-4" />{t('social.addFriend')}</Button>}
          <Button variant="outline" onClick={message}><MessageCircle className="h-4 w-4" />{t('friends.message')}</Button>
          {friends && <Button variant="outline" onClick={() => setInviteOpen(true)}><Swords className="h-4 w-4" />{t('friends.invitePlay')}</Button>}
          {together.some((g) => gameEnd(g) <= now) && <Button variant="outline" onClick={() => setKudosOpen(true)} data-testid="give-kudos"><ThumbsUp className="h-4 w-4" />{t('kudos.give')}</Button>}
        </div>
      )} />
      <div className="mt-2 flex justify-end gap-1">
        {friends && <Badge tone="green"><UserCheck className="h-3 w-3" />{t('friends.areFriends')}</Badge>}
        {!u.isPublic && <Badge><Lock className="h-3 w-3" />{t('profile.privateProfile')}</Badge>}
        {u.showActivity && u.lastActiveAt && visible && <Badge>{t('friends.active', { when: relTime(u.lastActiveAt, lang) })}</Badge>}
        {!own && <Button variant="ghost" size="sm" onClick={() => setMenu(true)} aria-label={t('profile.more')}>⋯</Button>}
      </div>

      {!visible ? (
        <Card className="mt-4 p-5 text-center text-sm text-muted"><Lock className="mx-auto mb-2 h-6 w-6" />{t('profile.privateNote')}</Card>
      ) : (
        <>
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

      {!own && <KudosSheet user={u} open={kudosOpen} onClose={() => setKudosOpen(false)} />}
      <ShareProfileSheet user={u} open={share} onClose={() => setShare(false)} />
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
