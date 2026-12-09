import { describe, expect, it } from 'vitest'
import type { Block, Booking, DemoUser, FriendRequest, Game, GameInvite } from '@/types'
import { canSeeGame, courtConflict, freeSpots, gameDisplayStatus, gameToIcs, isListedPublicly, joinBlocker } from '@/lib/games'
import { areFriends, canViewProfile, canViewStats, directThreadId, displayName, friendIdsOf, friendSuggestions, incomingRequests, outgoingRequests } from '@/lib/social'
import { achievements, computeStats, playedGames } from '@/lib/stats'

const NOW = new Date('2026-12-09T12:00:00Z')
const at = (hoursFromNow: number) => new Date(NOW.getTime() + hoursFromNow * 3_600_000).toISOString()

const game = (p: Partial<Game> = {}): Game => ({
  id: 'g', hostId: 'a', sport: 'padel', title: 'Padel', description: '', facilityId: 'f1', start: at(24), durationMin: 60,
  minPlayers: 2, maxPlayers: 4, ageMin: 18, ageMax: 99, skill: 3, competitiveness: 'casual', intensity: 'moderate',
  visibility: 'public', price: 0, paymentMethod: 'free', participants: ['a'], waitlist: [], joinRequests: [], teams: [],
  recurringWeekly: false, status: 'open', bookingStatus: 'none', isDemo: false, ...p,
})
const user = (id: string, p: Partial<DemoUser> = {}): DemoUser => ({
  id, name: `Real ${id}`, username: `user_${id}`, avatarColor: '#000', city: 'Tampere', sports: ['padel'], skill: {},
  isPublic: true, showRealName: true, showActivity: true, showStats: true, ...p,
})
const friends = (a: string, b: string, status: FriendRequest['status'] = 'accepted'): FriendRequest => ({ id: `${a}-${b}`, fromId: a, toId: b, status, createdAt: NOW.toISOString() })
const invite = (gameId: string, toId: string, status: GameInvite['status'] = 'pending'): GameInvite => ({ id: `i-${gameId}-${toId}`, gameId, fromId: 'a', toId, status, sentAt: NOW.toISOString() })
const booking = (serviceId: string, start: string, durationMin: number, p: Partial<Booking> = {}): Booking => ({
  id: `b-${start}`, userId: 'a', slotId: `slot|${serviceId}|${start}`, facilityId: 'f1', serviceName: 'Court', sport: 'padel', start, durationMin,
  participants: 4, price: { base: 0, serviceFee: 0, discount: 0, total: 0 }, status: 'confirmed', external: false, createdAt: NOW.toISOString(), ...p,
})

describe('games: court bookings', () => {
  const bookings = [booking('court-1', at(24), 90)]
  it('detects overlapping bookings on the same court', () => {
    expect(courtConflict(bookings, 'court-1', at(25), 60)).toBeDefined()
    expect(courtConflict(bookings, 'court-1', at(23.5), 60)).toBeDefined()
  })
  it('allows back-to-back slots, other courts and cancelled/external bookings', () => {
    expect(courtConflict(bookings, 'court-1', at(25.5), 60)).toBeUndefined()
    expect(courtConflict(bookings, 'court-2', at(24), 60)).toBeUndefined()
    expect(courtConflict([booking('court-1', at(24), 90, { status: 'cancelled' })], 'court-1', at(24), 60)).toBeUndefined()
    expect(courtConflict([booking('court-1', at(24), 90, { external: true })], 'court-1', at(24), 60)).toBeUndefined()
  })
})

describe('games: visibility and joining', () => {
  const priv = game({ id: 'p', visibility: 'private', participants: ['a', 'b'], waitlist: ['w'], inviteToken: 'tok', inviteLinkEnabled: false })
  it('hides private games from outsiders', () => {
    expect(canSeeGame(priv, 'x', [])).toBe(false)
    expect(canSeeGame(priv, null, [])).toBe(false)
    expect(isListedPublicly(priv, NOW)).toBe(false)
  })
  it('shows private games to host, participants, waiting list and invited users', () => {
    for (const id of ['a', 'b', 'w']) expect(canSeeGame(priv, id, [])).toBe(true)
    expect(canSeeGame(priv, 'x', [invite('p', 'x')])).toBe(true)
    expect(canSeeGame(priv, 'x', [invite('p', 'x', 'cancelled')])).toBe(false)
  })
  it('accepts an invite link only when the host enabled it', () => {
    expect(canSeeGame(priv, 'x', [], 'tok')).toBe(false)
    expect(canSeeGame({ ...priv, inviteLinkEnabled: true }, 'x', [], 'tok')).toBe(true)
    expect(canSeeGame({ ...priv, inviteLinkEnabled: true }, 'x', [], 'nope')).toBe(false)
  })
  it('removed and hidden public games are not listed', () => {
    expect(isListedPublicly(game(), NOW)).toBe(true)
    expect(isListedPublicly(game({ hiddenByVenue: true }), NOW)).toBe(false)
    expect(canSeeGame(game({ status: 'removed' }), 'x', [])).toBe(false)
    expect(canSeeGame(game({ status: 'removed' }), 'a', [])).toBe(true)
  })
  it('explains why joining is blocked, in a fixed order', () => {
    const u = user('x', { birthYear: 1995 })
    const opts = { invites: [], blockedEitherWay: false, now: NOW }
    expect(joinBlocker(game(), u, opts)).toBeNull()
    expect(joinBlocker(game({ participants: ['a', 'x'] }), u, opts)).toBe('already')
    expect(joinBlocker(game({ status: 'cancelled' }), u, opts)).toBe('cancelled')
    expect(joinBlocker(game({ status: 'removed' }), u, opts)).toBe('removed')
    expect(joinBlocker(game({ start: at(-1) }), u, opts)).toBe('started')
    expect(joinBlocker(game(), u, { ...opts, blockedEitherWay: true })).toBe('blocked')
    expect(joinBlocker(game({ ageMax: 25 }), u, opts)).toBe('age')
    expect(joinBlocker(priv, u, opts)).toBe('private')
    expect(joinBlocker(priv, u, { ...opts, invites: [invite('p', 'x')] })).toBeNull()
    expect(joinBlocker(game({ participants: ['a', 'b', 'c', 'd'] }), u, opts)).toBe('full')
  })
  it('derives the display status and free spots', () => {
    expect(gameDisplayStatus(game(), NOW)).toBe('open')
    expect(gameDisplayStatus(game({ participants: ['a', 'b', 'c', 'd'] }), NOW)).toBe('full')
    expect(gameDisplayStatus(game({ start: at(-0.5) }), NOW)).toBe('in_progress')
    expect(gameDisplayStatus(game({ start: at(-2) }), NOW)).toBe('ended')
    expect(freeSpots(game({ participants: ['a', 'b'] }))).toBe(2)
  })
  it('exports a valid calendar entry', () => {
    const ics = gameToIcs(game({ title: 'Padel, doubles', courtName: 'Court 2' }), 'Hall', 'https://example.test/#/games/g', NOW)
    expect(ics).toContain('BEGIN:VEVENT')
    expect(ics).toContain('SUMMARY:Padel\\, doubles')
    expect(ics).toContain('LOCATION:Hall\\, Court 2')
    expect(ics).toMatch(/DTSTART:20261210T120000Z/)
    expect(ics.split('\r\n').length).toBeGreaterThan(10)
  })
})

describe('social: friends, privacy and suggestions', () => {
  const reqs = [friends('me', 'f1'), friends('f2', 'me'), friends('in', 'me', 'pending'), friends('me', 'out', 'pending'), friends('f1', 'mutual')]
  const blocks: Block[] = [{ blockerId: 'me', blockedId: 'blk', at: NOW.toISOString() }]
  it('lists friends and requests by direction', () => {
    expect(friendIdsOf(reqs, 'me').sort()).toEqual(['f1', 'f2'])
    expect(areFriends(reqs, 'f2', 'me')).toBe(true)
    expect(incomingRequests(reqs, 'me').map((r) => r.fromId)).toEqual(['in'])
    expect(outgoingRequests(reqs, 'me').map((r) => r.toId)).toEqual(['out'])
  })
  it('private profiles are visible to friends only, blocked never', () => {
    const priv = user('f1', { isPublic: false })
    expect(canViewProfile(priv, 'me', reqs, blocks)).toBe(true)
    expect(canViewProfile(priv, 'stranger', reqs, blocks)).toBe(false)
    expect(canViewProfile(user('blk'), 'me', reqs, blocks)).toBe(false)
    expect(canViewStats(user('f1', { showStats: false }), 'me', reqs, blocks)).toBe(false)
    expect(canViewStats(user('me', { showStats: false }), 'me', reqs, blocks)).toBe(true)
  })
  it('shows the real name only when allowed', () => {
    expect(displayName(user('x', { showRealName: false }), 'me')).toBe('@user_x')
    expect(displayName(user('x', { showRealName: false }), 'x')).toBe('Real x')
    expect(displayName(user('x'), 'me')).toBe('Real x')
  })
  it('never suggests blocked users, friends or pending requests', () => {
    const users = ['me', 'f1', 'in', 'out', 'blk', 'mutual', 'stranger'].map((id) => user(id))
    const ids = friendSuggestions('me', users, reqs, blocks, [], NOW).map((s) => s.user.id)
    expect(ids).not.toContain('blk')
    expect(ids).not.toContain('f1')
    expect(ids).not.toContain('in')
    expect(ids).not.toContain('out')
    expect(ids[0]).toBe('mutual')          // mutual friend + shared sport ranks first
  })
  it('suggests private profiles only to people who played with them', () => {
    const users = [user('me'), user('p', { isPublic: false })]
    expect(friendSuggestions('me', users, [], [], [], NOW)).toHaveLength(0)
    const played = game({ start: at(-5), participants: ['me', 'p'], status: 'completed' })
    expect(friendSuggestions('me', users, [], [], [played], NOW)[0].user.id).toBe('p')
  })
  it('uses one stable thread id per pair', () => {
    expect(directThreadId('b', 'a')).toBe(directThreadId('a', 'b'))
  })
})

describe('stats: only games that took place and were attended', () => {
  const games: Game[] = [
    game({ id: 'g1', start: at(-48), participants: ['me', 'x'], status: 'completed', hostId: 'me' }),
    game({ id: 'g2', start: at(-24), participants: ['me', 'x', 'y'], sport: 'tennis', facilityId: 'f2' }),              // ended, not marked
    game({ id: 'cancelled', start: at(-30), participants: ['me', 'x'], status: 'cancelled' }),
    game({ id: 'removed', start: at(-30), participants: ['me', 'x'], status: 'removed' }),
    game({ id: 'future', start: at(24), participants: ['me', 'x'] }),
    game({ id: 'invited-only', start: at(-40), participants: ['x', 'y'], status: 'completed', visibility: 'private' }),
    game({ id: 'no-show', start: at(-36), participants: ['me', 'x'], attendedIds: ['x'], status: 'completed' }),
    game({ id: 'suggestion', start: at(-20), participants: ['me'], isSuggestion: true }),
  ]
  it('counts played games, hosting, minutes, sports and venues', () => {
    const s = computeStats('me', games, 'all', NOW)
    expect(playedGames('me', games, NOW).map((g) => g.id).sort()).toEqual(['g1', 'g2'])
    expect(s.played).toBe(2)
    expect(s.hosted).toBe(1)
    expect(s.minutes).toBe(120)
    expect(s.sports).toBe(2)
    expect(s.venues).toBe(2)
    expect(s.avgParticipants).toBe(2.5)
  })
  it('lists partners, sports and venues from real games', () => {
    const s = computeStats('me', games, 'all', NOW)
    expect(s.partners.map((p) => [p.userId, p.games])).toEqual([['x', 2], ['y', 1]])
    expect(s.bySport.map((x) => x.sport)).toEqual(expect.arrayContaining(['padel', 'tennis']))
    expect(s.byVenue.map((x) => x.facilityId).sort()).toEqual(['f1', 'f2'])
    expect(s.monthly).toHaveLength(12)
    expect(s.monthly.at(-1)).toEqual({ month: '2026-12', games: 2, minutes: 120 })
  })
  it('filters by time range', () => {
    expect(computeStats('me', [game({ start: '2025-06-01T10:00:00Z', participants: ['me'], status: 'completed' })], 'year', NOW).played).toBe(0)
    expect(computeStats('me', games, '30d', NOW).played).toBe(2)
  })
  it('unlocks achievements from played games', () => {
    const a = Object.fromEntries(achievements('me', playedGames('me', games, NOW)).map((x) => [x.id, x]))
    expect(a.first_game.unlockedAt).not.toBeNull()
    expect(a.first_hosted.unlockedAt).not.toBeNull()
    expect(a.new_sport.unlockedAt).toBe(at(-24))
    expect(a.games_10.unlockedAt).toBeNull()
    expect(a.games_10.progress).toBe(2)
    const many = Array.from({ length: 10 }, (_, i) => game({ id: `m${i}`, start: at(-100 - i), participants: ['me'], facilityId: `v${i}`, status: 'completed' }))
    const b = Object.fromEntries(achievements('me', many).map((x) => [x.id, x]))
    expect(b.games_10.unlockedAt).not.toBeNull()
    expect(b.venues_10.unlockedAt).not.toBeNull()
  })
  it('returns empty stats for a new user', () => {
    const s = computeStats('nobody', games, 'all', NOW)
    expect(s.played).toBe(0)
    expect(s.partners).toEqual([])
    expect(s.achievements.every((x) => x.unlockedAt === null)).toBe(true)
  })
})
