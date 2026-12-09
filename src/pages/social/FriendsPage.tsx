import { useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowLeft, MessageCircle, Search, UserPlus, X } from 'lucide-react'
import { Badge, Button, Card, Empty, Input, PageHeader, SectionTitle, Tabs } from '@/components/ui'
import { UserAvatar, relTime } from '@/components/social/People'
import { LoginGate } from '@/components/social/LoginGate'
import { useI18n, toast } from '@/hooks'
import { useStore, useMe } from '@/store/useStore'
import { useFriendAction } from '@/components/social/useFriendAction'
import {
  commonSports, displayName, friendIdsOf, friendSuggestions, incomingRequests, isBlockedEitherWay, outgoingRequests, pendingBetween, areFriends,
} from '@/lib/social'
import type { DemoUser } from '@/types'
import type { TKey } from '@/i18n'
import { useNavigate } from 'react-router-dom'

type Tab = 'all' | 'incoming' | 'outgoing' | 'suggested'
const matches = (u: DemoUser, q: string) => !q || `${u.name} ${u.username}`.toLowerCase().includes(q.toLowerCase().replace(/^@/, ''))

function PersonRow({ u, children, me, sub }: { u: DemoUser; children?: React.ReactNode; me: DemoUser | undefined; sub?: React.ReactNode }) {
  const { t, lang } = useI18n()
  const common = me ? commonSports(me, u) : []
  return (
    <div className="flex items-center gap-3 p-3" data-testid={`person-${u.username}`}>
      <Link to={`/u/${u.id}`} className="flex min-w-0 flex-1 items-center gap-3">
        <UserAvatar user={u} size={48} />
        <span className="min-w-0">
          <span className="block truncate text-sm font-bold">{displayName(u, me?.id)}</span>
          <span className="block truncate text-xs text-muted">@{u.username}{u.showActivity && u.lastActiveAt ? ` · ${t('friends.active', { when: relTime(u.lastActiveAt, lang) })}` : ''}</span>
          {u.sports.length > 0 && <span className="block truncate text-xs">{u.sports.slice(0, 3).map((sp) => <span key={sp} className={common.includes(sp) ? 'font-semibold' : 'text-muted'}>{t(`sport.${sp}` as TKey)}</span>).reduce<React.ReactNode[]>((a, el, i) => (i ? [...a, ', ', el] : [el]), [])}</span>}
          {sub}
        </span>
      </Link>
      <div className="flex shrink-0 items-center gap-1">{children}</div>
    </div>
  )
}

export default function FriendsPage() {
  const { t } = useI18n()
  const nav = useNavigate()
  const meId = useMe()
  const s = useStore()
  const add = useFriendAction()

  const [params, setParams] = useSearchParams()
  const q = params.get('q') ?? ''
  const tab = (params.get('tab') as Tab) || 'all'
  const update = (k: string, v: string) => { const p = new URLSearchParams(params); if (v) p.set(k, v); else p.delete(k); setParams(p, { replace: true }) }
  const me = s.users.find((u) => u.id === meId)
  const byId = (id: string) => s.users.find((u) => u.id === id)!

  const friends = useMemo(() => friendIdsOf(s.friendRequests, meId).map(byId).filter(Boolean).sort((a, b) => (b.lastActiveAt ?? '').localeCompare(a.lastActiveAt ?? '')),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [s.friendRequests, s.users, meId])
  const incoming = incomingRequests(s.friendRequests, meId).filter((r) => !isBlockedEitherWay(s.blocks, meId, r.fromId))
  const outgoing = outgoingRequests(s.friendRequests, meId)
  const suggestions = useMemo(() => friendSuggestions(meId, s.users, s.friendRequests, s.blocks, s.games), [meId, s.users, s.friendRequests, s.blocks, s.games])

  const others = q ? s.users.filter((u) => u.id !== meId && !isBlockedEitherWay(s.blocks, meId, u.id) && !areFriends(s.friendRequests, meId, u.id) && matches(u, q) && (u.isPublic || u.username.toLowerCase().startsWith(q.toLowerCase().replace(/^@/, '')))) : []

  const message = (id: string) => { const th = s.openDirectThread(id); if (th) nav(`/messages/${encodeURIComponent(th)}`) }

  return (
    <LoginGate>
      <PageHeader title={t('friends.title')} />
      <Link to="/squads" className="-mt-2 mb-4 inline-flex items-center gap-1 text-sm font-semibold text-link"><ArrowLeft className="h-4 w-4" />{t('profile.squads')}</Link>
      <div className="relative mb-3">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
        <Input value={q} onChange={(e) => update('q', e.target.value)} placeholder={t('friends.search')} aria-label={t('friends.search')} className="pl-10" />
      </div>
      <Tabs value={tab} onChange={(v) => update('tab', v === 'all' ? '' : v)} className="mb-4" items={[
        { value: 'all', label: `${t('friends.all')} (${friends.length})` },
        { value: 'incoming', label: <>{t('friends.incoming')}{incoming.length > 0 && <span className="ml-1 rounded-full bg-red-600 px-1.5 text-[10px] text-white">{incoming.length}</span>}</> },
        { value: 'outgoing', label: `${t('friends.outgoing')} (${outgoing.length})` },
        { value: 'suggested', label: t('friends.suggested') },
      ]} />

      {tab === 'all' && (() => {
        const list = friends.filter((u) => matches(u, q))
        return list.length ? (
          <Card className="divide-y divide-line">
            {list.map((u) => (
              <PersonRow key={u.id} u={u} me={me}>
                <Button size="icon" variant="ghost" onClick={() => message(u.id)} aria-label={`${t('friends.message')}: ${u.username}`}><MessageCircle className="h-5 w-5" /></Button>
              </PersonRow>
            ))}
          </Card>
        ) : <Empty>{q ? t('friends.noMatch') : t('friends.emptyAll')}{!q && <> <button className="font-semibold text-link" onClick={() => update('tab', 'suggested')}>{t('friends.seeSuggestions')}</button></>}</Empty>
      })()}

      {tab === 'incoming' && (incoming.length ? (
        <Card className="divide-y divide-line">
          {incoming.filter((r) => matches(byId(r.fromId), q)).map((r) => (
            <PersonRow key={r.id} u={byId(r.fromId)} me={me}>
              <Button size="sm" onClick={() => { s.respondFriendRequest(r.id, true); toast(t('friends.result.accepted')) }}>{t('common.accept')}</Button>
              <Button size="sm" variant="ghost" onClick={() => s.respondFriendRequest(r.id, false)}>{t('common.decline')}</Button>
            </PersonRow>
          ))}
        </Card>
      ) : <Empty>{t('friends.emptyIncoming')}</Empty>)}

      {tab === 'outgoing' && (outgoing.length ? (
        <Card className="divide-y divide-line">
          {outgoing.filter((r) => matches(byId(r.toId), q)).map((r) => (
            <PersonRow key={r.id} u={byId(r.toId)} me={me}>
              <Button size="sm" variant="outline" onClick={() => s.cancelFriendRequest(r.id)}><X className="h-3.5 w-3.5" />{t('friends.cancelRequest')}</Button>
            </PersonRow>
          ))}
        </Card>
      ) : <Empty>{t('friends.emptyOutgoing')}</Empty>)}

      {tab === 'suggested' && (suggestions.length ? (
        <Card className="divide-y divide-line">
          {suggestions.filter((x) => matches(x.user, q)).map(({ user: u, reasons }) => (
            <PersonRow key={u.id} u={u} me={me} sub={<span className="mt-1 block text-[11px] text-muted">{reasons.map((r) => t(`friends.reason.${r.kind}` as TKey, { n: r.n })).join(' · ')}</span>}>
              <Button size="sm" variant="outline" aria-label={t('social.addFriend')} onClick={() => add(u.id)}><UserPlus className="h-4 w-4" /><span className="hidden sm:inline">{t('social.addFriend')}</span></Button>
            </PersonRow>
          ))}
        </Card>
      ) : <Empty>{t('friends.emptySuggested')}</Empty>)}

      {q && others.length > 0 && (
        <>
          <SectionTitle>{t('friends.searchResults')}</SectionTitle>
          <Card className="divide-y divide-line">
            {others.map((u) => {
              const pending = pendingBetween(s.friendRequests, meId, u.id)
              return (
                <PersonRow key={u.id} u={u} me={me}>
                  {pending ? <Badge>{pending.fromId === meId ? t('social.pending') : t('friends.incoming')}</Badge>
                    : <Button size="sm" variant="outline" aria-label={t('social.addFriend')} onClick={() => add(u.id)}><UserPlus className="h-4 w-4" /><span className="hidden sm:inline">{t('social.addFriend')}</span></Button>}
                </PersonRow>
              )
            })}
          </Card>
        </>
      )}

      {tab === 'all' && s.blocks.some((b) => b.blockerId === meId) && (
        <>
          <SectionTitle>{t('social.blocked')}</SectionTitle>
          <Card className="divide-y divide-line">
            {s.blocks.filter((b) => b.blockerId === meId).map((b) => (
              <div key={b.blockedId} className="flex items-center gap-3 p-3 text-sm">
                <UserAvatar user={byId(b.blockedId)} size={32} />
                <span className="flex-1">@{byId(b.blockedId)?.username}</span>
                <Button size="sm" variant="ghost" onClick={() => s.unblock(b.blockedId)}>{t('common.unblock')}</Button>
              </div>
            ))}
          </Card>
        </>
      )}
    </LoginGate>
  )
}
