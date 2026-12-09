import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { Check, Search, UserPlus, X } from 'lucide-react'
import { Card, PageHeader, SectionTitle } from '@/components/ui'
import { UserAvatar } from '@/components/social/People'
import { useFriendAction } from '@/components/social/useFriendAction'
import { useI18n, toast } from '@/hooks'
import { useStore, useMe } from '@/store/useStore'
import { displayName, friendIdsOf, friendSuggestions, incomingRequests, isBlockedEitherWay } from '@/lib/social'
import type { TKey } from '@/i18n'
import { Squads } from './ProfilePage'

const ACTIVE_MS = 3 * 3_600_000

function Friends() {
  const { t } = useI18n()
  const me = useMe()
  const s = useStore()
  const add = useFriendAction()
  const friends = friendIdsOf(s.friendRequests, me).map((id) => s.users.find((u) => u.id === id)!).filter(Boolean)
    .sort((a, b) => (b.lastActiveAt ?? '').localeCompare(a.lastActiveAt ?? ''))
  const requests = incomingRequests(s.friendRequests, me).filter((r) => !isBlockedEitherWay(s.blocks, me, r.fromId))
  const suggestions = useMemo(() => friendSuggestions(me, s.users, s.friendRequests, s.blocks, s.games).slice(0, 3), [me, s.users, s.friendRequests, s.blocks, s.games])
  const now = Date.now()
  return (
    <section data-testid="squads-friends">
      <SectionTitle action={<Link to="/friends" className="text-sm font-semibold text-link">{t('common.viewAll')}</Link>}>{t('friends.title')} <span className="font-normal text-muted">{friends.length}</span></SectionTitle>
      <div className="-mx-4 flex gap-3 overflow-x-auto px-4 pb-2 scrollbar-none">
        <Link to="/friends" className="flex w-16 shrink-0 flex-col items-center gap-1.5 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-dashed border-line text-muted"><Search className="h-5 w-5" /></span>
          <span className="text-[11px] font-medium text-muted">{t('squads.findFriends')}</span>
        </Link>
        {friends.map((u) => {
          const active = u.showActivity && u.lastActiveAt && now - new Date(u.lastActiveAt).getTime() < ACTIVE_MS
          return (
            <Link key={u.id} to={`/u/${u.id}`} className="flex w-16 shrink-0 flex-col items-center gap-1.5 text-center" data-testid={`friend-${u.username}`}>
              <span className="relative">
                <UserAvatar user={u} size={56} />
                {active && <span className="absolute bottom-0.5 right-0.5 h-3.5 w-3.5 rounded-full bg-emerald-500 ring-2 ring-bg" aria-label={t('squads.activeNow')} />}
              </span>
              <span className="w-full truncate text-[11px] font-medium">{displayName(u, me).split(' ')[0]}</span>
            </Link>
          )
        })}
      </div>

      {requests.length > 0 && (
        <Card className="mt-2 divide-y divide-line">
          {requests.map((r) => {
            const u = s.users.find((x) => x.id === r.fromId)
            return (
              <div key={r.id} className="flex items-center gap-3 p-3">
                <Link to={`/u/${r.fromId}`}><UserAvatar user={u} size={40} /></Link>
                <span className="min-w-0 flex-1 text-sm"><span className="block truncate font-semibold">{displayName(u, me)}</span><span className="text-xs text-muted">{t('squads.wantsToBeFriends')}</span></span>
                <button onClick={() => { s.respondFriendRequest(r.id, true); toast(t('friends.result.accepted')) }} className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-primary-fg" aria-label={t('common.accept')}><Check className="h-4 w-4" /></button>
                <button onClick={() => s.respondFriendRequest(r.id, false)} className="flex h-9 w-9 items-center justify-center rounded-full bg-ink/[0.07]" aria-label={t('common.decline')}><X className="h-4 w-4" /></button>
              </div>
            )
          })}
        </Card>
      )}

      {suggestions.length > 0 && (
        <>
          <p className="mb-2 mt-4 text-xs font-semibold text-muted">{t('squads.maybeYouKnow')}</p>
          <Card className="divide-y divide-line">
            {suggestions.map(({ user: u, reasons }) => (
              <div key={u.id} className="flex items-center gap-3 p-3">
                <Link to={`/u/${u.id}`} className="flex min-w-0 flex-1 items-center gap-3">
                  <UserAvatar user={u} size={40} />
                  <span className="min-w-0 text-sm"><span className="block truncate font-semibold">{displayName(u, me)}</span><span className="block truncate text-xs text-muted">{reasons.map((r) => t(`friends.reason.${r.kind}` as TKey, { n: r.n })).join(' · ')}</span></span>
                </Link>
                <button onClick={() => add(u.id)} className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-ink/[0.07] px-3 text-xs font-semibold hover:bg-ink/10"><UserPlus className="h-4 w-4" />{t('social.addFriend')}</button>
              </div>
            ))}
          </Card>
        </>
      )}
    </section>
  )
}

export default function SquadsPage() {
  const { t } = useI18n()
  return (
    <div>
      <PageHeader title={t('profile.squads')} subtitle={t('squads.tagline')} />
      <Friends />
      <SectionTitle>{t('squads.yourSquads')}</SectionTitle>
      <Squads />
    </div>
  )
}
