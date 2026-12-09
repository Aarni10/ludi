import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, MessageCirclePlus, Swords, Users } from 'lucide-react'
import { Badge, Button, Card, Empty, Input, PageHeader, Sheet } from '@/components/ui'
import { ChatView } from '@/components/ChatView'
import { UserAvatar, relTime } from '@/components/social/People'
import { LoginGate } from '@/components/social/LoginGate'
import { useI18n } from '@/hooks'
import { useStore, useMe } from '@/store/useStore'
import { displayName, friendIdsOf, isBlockedEitherWay } from '@/lib/social'
import { cn } from '@/lib/utils'
import { useThreads } from '@/components/social/useThreads'

function ThreadList({ active }: { active?: string }) {
  const { t, lang } = useI18n()
  const list = useThreads()
  if (!list.length) return <Empty>{t('chat.emptyList')}</Empty>
  return (
    <Card className="divide-y divide-line overflow-hidden" data-testid="thread-list">
      {list.map(({ thread, last, unread, other, title }) => (
        <Link key={thread.id} to={`/messages/${encodeURIComponent(thread.id)}`} className={cn('flex items-center gap-3 p-3 transition hover:bg-ink/5', active === thread.id && 'bg-primary/10')}>
          {other ? <UserAvatar user={other} size={44} />
            : <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-ink/10">{thread.kind === 'game' ? <Swords className="h-5 w-5" /> : <Users className="h-5 w-5" />}</span>}
          <span className="min-w-0 flex-1">
            <span className="flex items-baseline justify-between gap-2">
              <span className={cn('truncate text-sm', unread ? 'font-bold' : 'font-semibold')}>{title}</span>
              {last && <span className="shrink-0 text-[11px] text-muted">{relTime(last.at, lang)}</span>}
            </span>
            <span className="flex items-center justify-between gap-2">
              <span className={cn('truncate text-xs', unread ? 'font-semibold text-ink' : 'text-muted')}>
                {last ? (last.kind === 'game_invite' ? `🏅 ${t('chat.gameInvite')}: ${last.text}` : last.text) : t('chat.empty')}
              </span>
              {unread > 0 && <span className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-primary px-1.5 text-[11px] font-bold text-primary-fg" aria-label={t('chat.unread', { n: unread })}>{unread}</span>}
            </span>
          </span>
        </Link>
      ))}
    </Card>
  )
}

function NewMessageSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t } = useI18n()
  const nav = useNavigate()
  const me = useMe()
  const s = useStore()
  const [q, setQ] = useState('')
  const friends = friendIdsOf(s.friendRequests, me).map((id) => s.users.find((u) => u.id === id)!).filter((u) => u && !isBlockedEitherWay(s.blocks, me, u.id))
    .filter((u) => `${u.name} ${u.username}`.toLowerCase().includes(q.toLowerCase()))
  return (
    <Sheet open={open} onClose={onClose} title={t('chat.new')}>
      <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('friends.search')} aria-label={t('friends.search')} className="mb-3" />
      <div className="max-h-80 space-y-1 overflow-y-auto">
        {friends.map((u) => (
          <button key={u.id} onClick={() => { const id = s.openDirectThread(u.id); onClose(); if (id) nav(`/messages/${encodeURIComponent(id)}`) }}
            className="flex w-full items-center gap-3 rounded-2xl p-2 text-left text-sm hover:bg-ink/5">
            <UserAvatar user={u} size={34} /><span><span className="block font-semibold">{displayName(u, me)}</span><span className="text-xs text-muted">@{u.username}</span></span>
          </button>
        ))}
        {!friends.length && <Empty>{t('friends.emptyAll')}</Empty>}
      </div>
    </Sheet>
  )
}

export default function MessagesPage() {
  const { threadId } = useParams()
  const { t } = useI18n()
  const nav = useNavigate()
  const me = useMe()
  const [newOpen, setNewOpen] = useState(false)
  const active = threadId ? decodeURIComponent(threadId) : undefined
  const thread = useStore((s) => s.threads.find((x) => x.id === active))
  const users = useStore((s) => s.users)
  const games = useStore((s) => s.games)
  const other = thread?.kind === 'direct' ? users.find((u) => u.id === thread.memberIds.find((m) => m !== me)) : undefined
  const game = thread?.kind === 'game' ? games.find((g) => `th-${g.id}` === thread.id) : undefined

  return (
    <LoginGate>
      <div className={cn(active && 'hidden md:block')}>
        <PageHeader title={t('nav.messages')} subtitle={t('chat.subtitle')} action={<Button size="sm" variant="outline" onClick={() => setNewOpen(true)}><MessageCirclePlus className="h-4 w-4" />{t('chat.new')}</Button>} />
      </div>
      <div className="grid gap-4 md:grid-cols-[300px_1fr]">
        <div className={cn(active && 'hidden md:block')}><ThreadList active={active} /></div>
        {active ? (
          <div className="min-w-0">
            <div className="mb-3 flex items-center gap-3">
              <Button variant="ghost" size="icon" className="md:hidden" onClick={() => nav('/messages')} aria-label={t('common.back')}><ArrowLeft className="h-5 w-5" /></Button>
              {other ? (
                <Link to={`/u/${other.id}`} className="flex min-w-0 items-center gap-3 rounded-2xl p-1 pr-3 hover:bg-ink/5">
                  <UserAvatar user={other} size={40} />
                  <span className="min-w-0"><span className="block truncate font-bold">{displayName(other, me)}</span><span className="text-xs text-muted">@{other.username}</span></span>
                </Link>
              ) : game ? (
                <Link to={`/games/${game.id}`} className="min-w-0 font-bold hover:underline">{game.title} <Badge>{t('games.chat')}</Badge></Link>
              ) : <p className="font-bold">{thread?.title}</p>}
            </div>
            <ChatView threadId={active} />
          </div>
        ) : <div className="hidden md:block"><Empty>{t('chat.pick')}</Empty></div>}
      </div>
      <NewMessageSheet open={newOpen} onClose={() => setNewOpen(false)} />
    </LoginGate>
  )
}
