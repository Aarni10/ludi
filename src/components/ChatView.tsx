import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { CalendarDays, CheckCheck, MapPin, Send, Swords } from 'lucide-react'
import { Badge, Button, Input } from '@/components/ui'
import { UserAvatar } from '@/components/social/People'
import { useI18n, toast } from '@/hooks'
import { useStore, useMe } from '@/store/useStore'
import { getFacility } from '@/data'
import { canSeeGame, gameDisplayStatus } from '@/lib/games'
import { displayName, isBlockedEitherWay } from '@/lib/social'
import { cn, fmtDate, fmtTime } from '@/lib/utils'
import type { TKey } from '@/i18n'

/** A game shared in a conversation: opens the game directly, and lets the invitee answer in place. */
export function GameInviteCard({ gameId, mine }: { gameId: string; mine: boolean }) {
  const { t, lang } = useI18n()
  const me = useMe()
  const s = useStore()
  const g = s.games.find((x) => x.id === gameId)
  const invite = s.gameInvites.find((i) => i.gameId === gameId && i.toId === me && i.status === 'pending')
  if (!g || !canSeeGame(g, me, s.gameInvites)) return <p className="text-xs italic opacity-80">{t('chat.inviteUnavailable')}</p>
  const status = gameDisplayStatus(g)
  const answer = (accept: boolean) => {
    const r = s.respondGameInvite(invite!.id, accept)
    toast(t(`invite.result.${r}` as TKey))
  }
  return (
    <div className={cn('w-64 max-w-full overflow-hidden rounded-2xl border text-left', mine ? 'border-black/15 bg-white/30' : 'border-line bg-surface')}>
      <div className="flex items-center gap-2 bg-black/5 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wide"><Swords className="h-3.5 w-3.5" />{t('chat.gameInvite')}</div>
      <div className="space-y-1 p-3 text-sm">
        <p className="font-semibold leading-snug">{g.title}</p>
        <p className="flex items-center gap-1.5 text-xs opacity-80"><CalendarDays className="h-3.5 w-3.5" />{t(`sport.${g.sport}` as TKey)} · {fmtDate(g.start, lang)} {fmtTime(g.start, lang)}</p>
        <p className="flex items-center gap-1.5 text-xs opacity-80"><MapPin className="h-3.5 w-3.5" />{getFacility(g.facilityId)?.name}</p>
        <p className="text-xs">{g.participants.length}/{g.maxPlayers} · <Badge className="align-middle">{t(`gstatus.${status}` as TKey)}</Badge></p>
        <div className="flex flex-wrap gap-1.5 pt-1">
          <Link to={`/games/${g.id}`} className="inline-flex h-8 items-center rounded-xl bg-btn px-3 text-xs font-semibold text-btn-fg">{t('chat.openGame')}</Link>
          {invite && <><Button size="sm" onClick={() => answer(true)}>{t('common.accept')}</Button><Button size="sm" variant="ghost" onClick={() => answer(false)}>{t('common.decline')}</Button></>}
        </div>
      </div>
    </div>
  )
}

export function ChatView({ threadId, className }: { threadId: string; className?: string }) {
  const { t, lang } = useI18n()
  const me = useMe()
  const thread = useStore((s) => s.threads.find((x) => x.id === threadId))
  const all = useStore((s) => s.messages)
  const users = useStore((s) => s.users)
  const blocks = useStore((s) => s.blocks)
  const send = useStore((s) => s.sendMessage)
  const markRead = useStore((s) => s.markThreadRead)
  const [text, setText] = useState('')
  const end = useRef<HTMLDivElement>(null)
  const member = !!thread?.memberIds.includes(me)
  // Only members of a conversation can read it. Messages from people the user blocked are hidden.
  const messages = useMemo(() => (member ? all.filter((m) => m.threadId === threadId && (m.userId === me || !isBlockedEitherWay(blocks, me, m.userId))) : []), [all, threadId, member, me, blocks])
  const other = thread?.kind === 'direct' ? thread.memberIds.find((m) => m !== me) : undefined
  const blocked = !!other && isBlockedEitherWay(blocks, me, other)
  useEffect(() => { end.current?.scrollIntoView({ block: 'end' }) }, [messages.length])
  useEffect(() => { if (member) markRead(threadId) }, [member, threadId, messages.length, markRead])

  if (!thread || !member) return <div className={cn('rounded-2xl border border-line bg-surface p-6 text-center text-sm text-muted', className)}>{t('chat.noAccess')}</div>
  const lastMine = [...messages].reverse().find((m) => m.userId === me)
  const seen = !!lastMine && !!other && (thread.lastRead?.[other] ?? '') >= lastMine.at

  return (
    <div className={cn('flex flex-col rounded-2xl border border-line bg-surface', className)}>
      <div className="max-h-[60vh] min-h-48 flex-1 space-y-2 overflow-y-auto p-3" aria-live="polite" data-testid="chat-messages">
        {messages.map((m, i) => {
          const u = users.find((x) => x.id === m.userId)
          const mine = m.userId === me
          const newDay = i === 0 || new Date(messages[i - 1].at).toDateString() !== new Date(m.at).toDateString()
          return (
            <div key={m.id}>
              {newDay && <p className="py-2 text-center text-[11px] font-semibold text-muted">{fmtDate(m.at, lang)}</p>}
              <div className={cn('flex items-end gap-2', mine && 'flex-row-reverse')}>
                {!mine && <Link to={`/u/${m.userId}`} aria-label={u?.username}><UserAvatar user={u} size={26} /></Link>}
                <div className={cn('max-w-[78%] rounded-2xl px-3 py-2 text-sm', mine ? 'bg-primary text-primary-fg' : 'bg-ink/5')}>
                  {!mine && thread.kind !== 'direct' && <p className="text-[11px] font-semibold opacity-70">{displayName(u, me)}</p>}
                  {m.kind === 'game_invite' && m.gameId ? <GameInviteCard gameId={m.gameId} mine={mine} /> : <p className="whitespace-pre-wrap break-words">{m.text}</p>}
                  <p className="mt-0.5 text-right text-[10px] opacity-60"><time dateTime={m.at}>{fmtTime(m.at, lang)}</time></p>
                </div>
              </div>
              {m === lastMine && seen && <p className="mt-0.5 flex items-center justify-end gap-1 text-[10px] text-muted"><CheckCheck className="h-3 w-3" />{t('chat.seen')}</p>}
            </div>
          )
        })}
        {!messages.length && <p className="py-6 text-center text-sm text-muted">{t('chat.empty')}</p>}
        <div ref={end} />
      </div>
      {blocked ? <p className="border-t border-line p-3 text-center text-xs text-muted">{t('chat.blocked')}</p> : (
        <form className="flex gap-2 border-t border-line p-2" onSubmit={(e) => { e.preventDefault(); if (send(threadId, text)) setText('') }}>
          <Input value={text} onChange={(e) => setText(e.target.value)} placeholder={t('social.typeMessage')} maxLength={2000} aria-label={t('social.typeMessage')} />
          <Button type="submit" size="icon" disabled={!text.trim()} aria-label={t('common.send')}><Send className="h-4 w-4" /></Button>
        </form>
      )}
    </div>
  )
}
