/**
 * End-to-end rules of the local demo store: two (or more) users acting on the same data, exactly as the
 * app does when you switch demo users. Time is frozen so the seed data and the checks are deterministic.
 */
import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { useStore, type NewGame } from '@/store/useStore'
import { canSeeGame, isListedPublicly } from '@/lib/games'
import { areFriends, canViewProfile, directThreadId, incomingRequests } from '@/lib/social'
import { computeStats } from '@/lib/stats'

const NOW = new Date('2026-12-09T10:00:00Z')
const iso = (days: number, hourUtc: number) => new Date(Date.UTC(2026, 11, 9 + days, hourUtc)).toISOString()
const st = () => useStore.getState()
const as = (userId: string) => st().switchUser(userId)

const padel = (p: Partial<NewGame> = {}): NewGame => ({
  sport: 'padel', title: 'Test padel', description: 'Unit test game', facilityId: 'demo-b1', serviceId: 's-volt-court',
  start: iso(6, 7), durationMin: 60, minPlayers: 2, maxPlayers: 4, ageMin: 18, ageMax: 99, skill: 3,
  competitiveness: 'casual', intensity: 'moderate', visibility: 'public', price: 8, paymentMethod: 'on_site', recurringWeekly: false, ...p,
})

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'], now: NOW })
  localStorage.clear()
  sessionStorage.clear()
  st().resetDemo()
  st().login()
})
afterAll(() => vi.useRealTimers())

describe('public game', () => {
  it('creates a game with a linked, confirmed court booking and blocks double booking', () => {
    const r = st().createGame(padel())
    expect(r.ok).toBe(true)
    if (!r.ok) return
    expect(r.game.bookingStatus).toBe('confirmed')
    const b = st().bookings.find((x) => x.id === r.game.bookingId)
    expect(b?.status).toBe('confirmed')
    expect(isListedPublicly(st().games.find((g) => g.id === r.game.id)!)).toBe(true)
    // Same court, overlapping time → refused. Same time at a venue that LUDI doesn't book → external.
    expect(st().createGame(padel({ start: iso(6, 7) }))).toEqual({ ok: false, error: 'conflict' })
    const ext = st().createGame(padel({ facilityId: 'demo-b4', serviceId: undefined, sport: 'floorball' }))
    expect(ext.ok && ext.game.bookingStatus).toBe('external')
    expect(st().createGame(padel({ start: iso(-1, 7) }))).toEqual({ ok: false, error: 'past' })
  })

  it('another user joins and can leave before the start', () => {
    const r = st().createGame(padel())
    if (!r.ok) throw new Error('create failed')
    as('u-leo')
    expect(st().joinGame(r.game.id)).toBe('joined')
    expect(st().joinGame(r.game.id)).toBe('already')
    expect(st().games.find((g) => g.id === r.game.id)!.participants).toEqual(['u-me', 'u-leo'])
    // The joiner is now in the game chat.
    expect(st().threads.find((t) => t.id === `th-${r.game.id}`)!.memberIds).toContain('u-leo')
    st().leaveGame(r.game.id)
    expect(st().games.find((g) => g.id === r.game.id)!.participants).toEqual(['u-me'])
  })
})

describe('private game with invites', () => {
  it('invites friends only, hides the game from outsiders and lets the invitee join', () => {
    const r = st().createGame(padel({ visibility: 'private', title: 'Private test' }), { inviteIds: ['u-aino', 'u-leo'] })
    if (!r.ok) throw new Error('create failed')
    expect(r.invited).toEqual(['u-aino'])                 // u-leo is not a friend (yet)
    const g = () => st().games.find((x) => x.id === r.game.id)!
    expect(isListedPublicly(g())).toBe(false)

    as('u-sara')                                          // outsider
    expect(canSeeGame(g(), 'u-sara', st().gameInvites)).toBe(false)
    expect(st().joinGame(r.game.id)).toBe('private')
    expect(st().joinGame(r.game.id, { token: 'guess' })).toBe('private')

    as('u-aino')
    expect(canSeeGame(g(), 'u-aino', st().gameInvites)).toBe(true)
    const dm = st().messages.filter((m) => m.threadId === directThreadId('u-aino', 'u-me'))
    expect(dm.at(-1)).toMatchObject({ kind: 'game_invite', gameId: r.game.id })
    const inv = st().gameInvites.find((i) => i.gameId === r.game.id && i.toId === 'u-aino')!
    expect(st().respondGameInvite(inv.id, true)).toBe('joined')
    expect(g().participants).toContain('u-aino')
  })
})

describe('friends and messages', () => {
  it('accepts a friend request', () => {
    const req = incomingRequests(st().friendRequests, 'u-me').find((x) => x.fromId === 'u-leo')!
    expect(areFriends(st().friendRequests, 'u-me', 'u-leo')).toBe(false)
    st().respondFriendRequest(req.id, true)
    expect(areFriends(st().friendRequests, 'u-me', 'u-leo')).toBe(true)
    expect(incomingRequests(st().friendRequests, 'u-me').some((x) => x.fromId === 'u-leo')).toBe(false)
  })

  it('opens a friend profile and sends a private message', () => {
    const aino = st().users.find((u) => u.id === 'u-aino')!
    expect(canViewProfile(aino, 'u-me', st().friendRequests, st().blocks)).toBe(true)
    const th = st().openDirectThread('u-aino')!
    expect(th).toBe(directThreadId('u-me', 'u-aino'))
    expect(st().sendMessage(th, 'Pelataanko huomenna?')).toBe(true)
    // The recipient sees it as unread; an outsider can't post to (or read through the UI) the conversation.
    as('u-aino')
    const thread = st().threads.find((t) => t.id === th)!
    const last = st().messages.filter((m) => m.threadId === th).at(-1)!
    expect(last.text).toBe('Pelataanko huomenna?')
    expect(last.at > (thread.lastRead?.['u-aino'] ?? '')).toBe(true)
    st().markThreadRead(th)
    expect(st().threads.find((t) => t.id === th)!.lastRead?.['u-aino']).toBeDefined()
    as('u-sara')
    expect(st().sendMessage(th, 'hei')).toBe(false)
    expect(thread.memberIds).not.toContain('u-sara')
  })

  it('blocking stops messages, invites and the friendship', () => {
    const th = st().openDirectThread('u-ville')!
    st().block('u-ville')
    expect(areFriends(st().friendRequests, 'u-me', 'u-ville')).toBe(false)
    expect(st().sendMessage(th, 'x')).toBe(false)
    expect(st().openDirectThread('u-ville')).toBeNull()
    as('u-ville')
    expect(st().sendMessage(th, 'x')).toBe(false)
    expect(st().sendFriendRequest('u-me')).toBe('blocked')
  })
})

describe('inviting a friend to a game', () => {
  it('sends one invite per friend and respects capacity', () => {
    const r = st().createGame(padel({ maxPlayers: 3 }))
    if (!r.ok) throw new Error('create failed')
    const first = st().sendGameInvites(r.game.id, ['u-aino', 'u-eetu', 'u-me', 'u-sara'])
    expect(first.sent).toEqual(['u-aino', 'u-eetu'])
    expect(first.skipped).toEqual(expect.arrayContaining([{ id: 'u-me', reason: 'self' }, { id: 'u-sara', reason: 'notFriend' }]))
    // 1 joined + 2 pending invites = full.
    expect(st().sendGameInvites(r.game.id, ['u-aino']).skipped).toEqual([{ id: 'u-aino', reason: 'duplicate' }])
    expect(st().sendGameInvites(r.game.id, ['u-ville']).skipped).toEqual([{ id: 'u-ville', reason: 'full' }])
    as('u-eetu')
    const inv = st().gameInvites.find((i) => i.gameId === r.game.id && i.toId === 'u-eetu')!
    expect(st().respondGameInvite(inv.id, false)).toBe('declined')
  })
})

describe('statistics after a game', () => {
  it('updates played games, partner, sport and venue only after the game took place', () => {
    const before = computeStats('u-me', st().games)
    const r = st().createGame(padel({ start: iso(1, 6), durationMin: 90 }))
    if (!r.ok) throw new Error('create failed')
    const cancelled = st().createGame(padel({ start: iso(1, 9), title: 'Cancelled' }))
    if (!cancelled.ok) throw new Error('create failed')
    as('u-leo')
    st().joinGame(r.game.id)
    st().joinGame(cancelled.game.id)
    as('u-me')
    st().cancelGame(cancelled.game.id)
    expect(computeStats('u-me', st().games).played).toBe(before.played)   // not played yet

    vi.setSystemTime(new Date(iso(1, 8)))                                 // after the game ended
    expect(st().completeGame(r.game.id, ['u-me', 'u-leo'])).toBe(true)
    const after = computeStats('u-me', st().games)
    expect(after.played).toBe(before.played + 1)
    expect(after.minutes).toBe(before.minutes + 90)
    expect(after.partners.find((p) => p.userId === 'u-leo')?.games).toBe((before.partners.find((p) => p.userId === 'u-leo')?.games ?? 0) + 1)
    expect(after.bySport.find((x) => x.sport === 'padel')!.games).toBe((before.bySport.find((x) => x.sport === 'padel')?.games ?? 0) + 1)
    expect(after.byVenue.find((x) => x.facilityId === 'demo-b1')!.visits).toBe((before.byVenue.find((x) => x.facilityId === 'demo-b1')?.visits ?? 0) + 1)
    // Leo's stats count the same game; a no-show would not.
    expect(computeStats('u-leo', st().games).played).toBe(computeStats('u-leo', st().games.filter((g) => g.id !== r.game.id)).played + 1)
  })

  it('only the host can mark a game played, and only after it started', () => {
    const r = st().createGame(padel())
    if (!r.ok) throw new Error('create failed')
    expect(st().completeGame(r.game.id, ['u-me'])).toBe(false)           // not started
    as('u-leo')
    vi.setSystemTime(new Date(iso(7, 7)))
    expect(st().completeGame(r.game.id, ['u-leo'])).toBe(false)          // not the host
  })
})

describe('privacy', () => {
  it('keeps seeded private games and conversations away from outsiders', () => {
    as('u-sara')
    const g7 = st().games.find((g) => g.id === 'g-7')!
    expect(canSeeGame(g7, 'u-sara', st().gameInvites)).toBe(false)
    expect(canSeeGame(g7, null, st().gameInvites)).toBe(false)
    const dmAino = directThreadId('u-aino', 'u-me')
    expect(st().threads.find((t) => t.id === dmAino)!.memberIds).not.toContain('u-sara')
    expect(st().sendMessage(dmAino, 'hei')).toBe(false)
  })

  it('a venue business moderates public games at its venue but never private ones', () => {
    useStore.setState({ roles: ['participant', 'host', 'business'], myBusinessIds: ['b-volt'] })   // admin of demo-b1
    expect(st().setGameHiddenByVenue('g-2', true)).toBe(true)                // public game at demo-b1
    expect(isListedPublicly(st().games.find((g) => g.id === 'g-2')!)).toBe(false)
    expect(st().setGameHiddenByVenue('g-7', true)).toBe(false)               // private game at the same venue
    expect(st().removeGameByVenue('g-7', 'x')).toBe(false)
    expect(st().games.find((g) => g.id === 'g-7')!.status).toBe('open')
    expect(st().setGameHiddenByVenue('g-1', true)).toBe(false)               // someone else's venue
  })
})
