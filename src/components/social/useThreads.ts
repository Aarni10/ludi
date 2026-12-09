import { useMemo } from 'react'
import { useStore, useMe } from '@/store/useStore'
import { displayName, isBlockedEitherWay } from '@/lib/social'
import type { ChatMessage, ChatThread, DemoUser } from '@/types'

export interface ThreadSummary { thread: ChatThread; last?: ChatMessage; unread: number; other?: DemoUser; title: string }

/** Conversations of a user with unread counts – only threads the user is a member of. */
export function useThreads(): ThreadSummary[] {
  const me = useMe()
  const signedIn = useStore((s) => !!s.sessionUserId)
  const threads = useStore((s) => s.threads)
  const messages = useStore((s) => s.messages)
  const users = useStore((s) => s.users)
  const blocks = useStore((s) => s.blocks)
  const games = useStore((s) => s.games)
  const squads = useStore((s) => s.squads)
  return useMemo(() => !signedIn ? [] : threads.filter((th) => th.memberIds.includes(me)).map((thread) => {
    const msgs = messages.filter((m) => m.threadId === thread.id && (m.userId === me || !isBlockedEitherWay(blocks, me, m.userId)))
    const last = msgs[msgs.length - 1]
    const seen = thread.lastRead?.[me] ?? ''
    const unread = msgs.filter((m) => m.userId !== me && m.at > seen).length
    const otherId = thread.kind === 'direct' ? thread.memberIds.find((m) => m !== me) : undefined
    const other = users.find((u) => u.id === otherId)
    const title = other ? displayName(other, me)
      : thread.kind === 'game' ? games.find((g) => `th-${g.id}` === thread.id)?.title ?? thread.title
      : thread.kind === 'squad' ? squads.find((q) => `th-${q.id}` === thread.id)?.name ?? thread.title : thread.title
    return { thread, last, unread, other, title }
  }).filter((x) => x.last || x.thread.kind === 'direct')
    .sort((a, b) => (b.last?.at ?? '').localeCompare(a.last?.at ?? '')), [signedIn, threads, messages, users, blocks, games, squads, me])
}

export const useUnreadMessages = () => useThreads().reduce((n, x) => n + x.unread, 0)

