/** Pure game rules shared by the store, the UI and the tests. */
import type { Booking, DemoUser, Game, GameDisplayStatus, GameInvite } from '@/types'

export const gameEnd = (g: Pick<Game, 'start' | 'durationMin'>) => new Date(new Date(g.start).getTime() + g.durationMin * 60_000)

export function gameDisplayStatus(g: Game, now = new Date()): GameDisplayStatus {
  if (g.status === 'removed') return 'removed'
  if (g.status === 'cancelled') return 'cancelled'
  if (g.status === 'completed' || gameEnd(g) <= now) return 'ended'
  if (new Date(g.start) <= now) return 'in_progress'
  if (g.participants.length >= g.maxPlayers) return 'full'
  return 'open'
}

export const freeSpots = (g: Game) => Math.max(0, g.maxPlayers - g.participants.length)

export const hasPendingInvite = (invites: GameInvite[], gameId: string, userId: string) =>
  invites.some((i) => i.gameId === gameId && i.toId === userId && i.status === 'pending')

/** Who may see a game's details. Private games: host, participants, waitlist, invited people and link holders only. */
export function canSeeGame(g: Game, userId: string | null, invites: GameInvite[], token?: string | null): boolean {
  if (g.visibility === 'public') return g.status !== 'removed' || g.hostId === userId
  if (!userId) return !!token && !!g.inviteLinkEnabled && token === g.inviteToken
  if (g.hostId === userId || g.participants.includes(userId) || g.waitlist.includes(userId)) return true
  if (invites.some((i) => i.gameId === g.id && i.toId === userId && i.status !== 'cancelled')) return true
  return !!token && !!g.inviteLinkEnabled && token === g.inviteToken
}

/** Shown in public lists (venue page, game discovery, map). */
export const isListedPublicly = (g: Game, now = new Date()) =>
  g.visibility === 'public' && g.status === 'open' && !g.hiddenByVenue && gameEnd(g) > now

export type JoinBlocker = 'cancelled' | 'removed' | 'started' | 'full' | 'age' | 'private' | 'blocked' | 'already'

/** Why a user cannot join right now (null = can join). `full` still allows the waiting list for public games. */
export function joinBlocker(
  g: Game, user: DemoUser | undefined, opts: { invites: GameInvite[]; token?: string | null; blockedEitherWay: boolean; now?: Date; viaInvite?: boolean },
): JoinBlocker | null {
  const now = opts.now ?? new Date()
  if (!user) return 'private'
  if (g.participants.includes(user.id)) return 'already'
  if (g.status === 'removed') return 'removed'
  if (g.status !== 'open') return 'cancelled'
  if (new Date(g.start) <= now) return 'started'
  if (opts.blockedEitherWay) return 'blocked'
  if (user.birthYear) {
    const age = now.getFullYear() - user.birthYear
    if (age < g.ageMin || age > g.ageMax) return 'age'
  }
  if (g.visibility === 'private') {
    const invited = opts.viaInvite || hasPendingInvite(opts.invites, g.id, user.id)
    const linked = !!opts.token && !!g.inviteLinkEnabled && opts.token === g.inviteToken
    if (!invited && !linked && g.hostId !== user.id) return 'private'
  }
  if (g.participants.length >= g.maxPlayers) return 'full'
  return null
}

/** Two bookings of the same court overlap in time. Exclusive spaces only (courts, halls). */
export function courtConflict(bookings: Booking[], serviceId: string, start: string, durationMin: number, ignoreId?: string): Booking | undefined {
  const s = new Date(start).getTime()
  const e = s + durationMin * 60_000
  return bookings.find((b) => {
    if (b.id === ignoreId || b.status !== 'confirmed' || b.external || !b.slotId) return false
    const bServiceId = b.slotId.split('|')[1]
    if (bServiceId !== serviceId) return false
    const bs = new Date(b.start).getTime()
    const be = bs + b.durationMin * 60_000
    return bs < e && s < be
  })
}

/** RFC 5545 calendar file for "Add to calendar". */
export function gameToIcs(g: Game, venueName: string, url: string, now = new Date()): string {
  const fmt = (d: Date) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
  const esc = (t: string) => t.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/[,;]/g, (m) => `\\${m}`)
  return [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//LUDI//Games//FI', 'CALSCALE:GREGORIAN', 'BEGIN:VEVENT',
    `UID:${g.id}@ludi.app`, `DTSTAMP:${fmt(now)}`, `DTSTART:${fmt(new Date(g.start))}`, `DTEND:${fmt(gameEnd(g))}`,
    `SUMMARY:${esc(g.title)}`, `LOCATION:${esc(venueName + (g.courtName ? `, ${g.courtName}` : ''))}`,
    `DESCRIPTION:${esc(`${g.description}\n${url}`)}`, `URL:${url}`, 'END:VEVENT', 'END:VCALENDAR', '',
  ].join('\r\n')
}
