/** Pure friendship, privacy and suggestion rules shared by the store, the UI and the tests. */
import type { Block, DemoUser, FriendRequest, Game, SportId } from '@/types'
import { gameEnd } from './games'

export const isBlockedEitherWay = (blocks: Block[], a: string, b: string) =>
  blocks.some((x) => (x.blockerId === a && x.blockedId === b) || (x.blockerId === b && x.blockedId === a))

export const friendIdsOf = (reqs: FriendRequest[], userId: string) =>
  reqs.filter((r) => r.status === 'accepted' && (r.fromId === userId || r.toId === userId)).map((r) => (r.fromId === userId ? r.toId : r.fromId))

export const areFriends = (reqs: FriendRequest[], a: string, b: string) =>
  reqs.some((r) => r.status === 'accepted' && ((r.fromId === a && r.toId === b) || (r.fromId === b && r.toId === a)))

export const pendingBetween = (reqs: FriendRequest[], a: string, b: string) =>
  reqs.find((r) => r.status === 'pending' && ((r.fromId === a && r.toId === b) || (r.fromId === b && r.toId === a)))

export const incomingRequests = (reqs: FriendRequest[], userId: string) => reqs.filter((r) => r.status === 'pending' && r.toId === userId)
export const outgoingRequests = (reqs: FriendRequest[], userId: string) => reqs.filter((r) => r.status === 'pending' && r.fromId === userId)

export const mutualFriendIds = (reqs: FriendRequest[], a: string, b: string) => {
  const fb = new Set(friendIdsOf(reqs, b))
  return friendIdsOf(reqs, a).filter((x) => fb.has(x))
}

/** Profile details visible to the viewer: own profile, public profiles and friends. */
export const canViewProfile = (user: DemoUser, viewerId: string | null, reqs: FriendRequest[], blocks: Block[]) =>
  !!user && (user.id === viewerId || (!(viewerId && isBlockedEitherWay(blocks, viewerId, user.id)) && (user.isPublic || (!!viewerId && areFriends(reqs, viewerId, user.id)))))

export const canViewStats = (user: DemoUser, viewerId: string | null, reqs: FriendRequest[], blocks: Block[]) =>
  user.id === viewerId || (user.showStats && canViewProfile(user, viewerId, reqs, blocks))

/** Name shown to others: the real name only when the user allows it. */
export const displayName = (u: DemoUser | undefined, viewerId?: string | null) =>
  !u ? '—' : u.id === viewerId || u.showRealName ? u.name : `@${u.username}`

export const commonSports = (a: DemoUser, b: DemoUser): SportId[] => a.sports.filter((s) => b.sports.includes(s))

/** People the user has actually played with (finished, not cancelled games). */
export function playedWithCounts(userId: string, games: Game[], now = new Date()) {
  const m = new Map<string, number>()
  for (const g of games) {
    if (g.status === 'cancelled' || g.status === 'removed' || gameEnd(g) > now) continue
    const att = g.attendedIds ?? g.participants
    if (!att.includes(userId)) continue
    for (const p of att) if (p !== userId) m.set(p, (m.get(p) ?? 0) + 1)
  }
  return m
}

export interface Suggestion { user: DemoUser; score: number; reasons: { kind: 'sport' | 'played' | 'mutual'; n: number }[] }

/** Friend suggestions from shared sports, shared games and mutual friends. Never includes blocked people. */
export function friendSuggestions(userId: string, users: DemoUser[], reqs: FriendRequest[], blocks: Block[], games: Game[], now = new Date()): Suggestion[] {
  const me = users.find((u) => u.id === userId)
  if (!me) return []
  const played = playedWithCounts(userId, games, now)
  const out: Suggestion[] = []
  for (const u of users) {
    if (u.id === userId || isBlockedEitherWay(blocks, userId, u.id) || areFriends(reqs, userId, u.id) || pendingBetween(reqs, userId, u.id)) continue
    const sport = commonSports(me, u).length
    const together = played.get(u.id) ?? 0
    const mutual = mutualFriendIds(reqs, userId, u.id).length
    // Private profiles are only suggested to people who have already played with them.
    if (!u.isPublic && !together) continue
    const score = together * 3 + mutual * 2 + sport
    if (!score) continue
    const reasons: Suggestion['reasons'] = []
    if (together) reasons.push({ kind: 'played', n: together })
    if (mutual) reasons.push({ kind: 'mutual', n: mutual })
    if (sport) reasons.push({ kind: 'sport', n: sport })
    out.push({ user: u, score, reasons })
  }
  return out.sort((a, b) => b.score - a.score || a.user.username.localeCompare(b.user.username))
}

/** Stable id for the one-to-one conversation between two users. */
export const directThreadId = (a: string, b: string) => `dm:${[a, b].sort().join(':')}`
