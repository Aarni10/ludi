import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type {
  Affiliation, AppNotification, Application, ApplicationKind, ApplicationStatus, AuditEntry, Block, Booking, BrandSettings,
  ChatMessage, ChatThread, ConsentRecord, DemoUser, FriendRequest, Game, GameInvite, Lang, Payment, PlatformSettings, Report,
  Kudos, KudosKind, Review, Role, Slot, SportEvent, Squad, Team, ThemeMode, UploadedDoc, NotificationKind,
} from '@/types'
import {
  ME, demoAffiliations, makeDemoKudos, demoReviews, demoSquads, demoServices, makeDemoApplications, makeDemoEvents, makeDemoFriendRequests,
  makeDemoGameBookings, makeDemoGameInvites, makeDemoGames, makeDemoMessages, makeDemoNotifications, makeDemoThreads, makeDemoUsers,
} from '@/data/demo'
import { demoFacilities } from '@/data/demo'
import { applyPriceOverrides, getFacility } from '@/data'
import { DEFAULT_PLATFORM, priceBreakdown, priceForDuration, refundFor } from '@/lib/pricing'
import { uid } from '@/lib/utils'
import { detectLang } from '@/i18n'
import { DEFAULT_BRAND } from '@/lib/brand'
import { createBracket, recordResult } from '@/lib/bracket'
import { canSeeGame, courtConflict, gameEnd, joinBlocker, type JoinBlocker } from '@/lib/games'
import { areFriends, directThreadId, isBlockedEitherWay, pendingBetween } from '@/lib/social'

export interface NotificationPrefs { [k: string]: boolean }

interface Profile { name: string; email: string; birthYear: number | null; isPublic: boolean; showStats: boolean }

interface DataState {
  users: DemoUser[]
  games: Game[]
  events: SportEvent[]
  bookings: Booking[]
  payments: Payment[]
  favourites: string[]
  myClubs: string[]
  priceOverrides: Record<string, number>
  friendRequests: FriendRequest[]
  blocks: Block[]
  gameInvites: GameInvite[]
  squads: Squad[]
  threads: ChatThread[]
  messages: ChatMessage[]
  notifications: AppNotification[]
  applications: Application[]
  affiliations: Affiliation[]
  reviews: Review[]
  kudos: Kudos[]
  reports: Report[]
  consents: ConsentRecord[]
  audit: AuditEntry[]
}

export type NewGame = Pick<Game,
  'sport' | 'title' | 'description' | 'facilityId' | 'start' | 'durationMin' | 'minPlayers' | 'maxPlayers' | 'ageMin' | 'ageMax' | 'skill'
  | 'competitiveness' | 'intensity' | 'visibility' | 'price' | 'paymentMethod' | 'recurringWeekly'> & Partial<Pick<Game, 'courtName' | 'serviceId' | 'inviteLinkEnabled' | 'organizer'>>

export type CreateGameResult = { ok: true; game: Game; invited: string[] } | { ok: false; error: 'conflict' | 'past' | 'login' | 'serviceMismatch' }
export type JoinResult = 'joined' | 'waitlist' | 'requested' | JoinBlocker | 'notFound' | 'login'
export type InviteSkip = 'blocked' | 'notFriend' | 'already' | 'duplicate' | 'full' | 'self'
export type FriendResult = 'sent' | 'accepted' | 'self' | 'blocked' | 'already' | 'pending' | 'login'

interface State extends DataState {
  lang: Lang
  langChosen: boolean
  theme: ThemeMode

  mapLook: 'bright' | 'theme'
  splashSeen: boolean

  sessionUserId: string | null
  profile: Profile
  roles: Role[]
  devMode: boolean
  myBusinessIds: string[]
  brand: BrandSettings
  platform: PlatformSettings
  notifPrefs: NotificationPrefs

  setLang: (l: Lang) => void
  setTheme: (t: ThemeMode) => void
  setMapLook: (m: 'bright' | 'theme') => void
  setSplashSeen: (v: boolean) => void
  login: (profile?: Partial<Profile>) => void

  switchUser: (userId: string) => void
  logout: () => void
  updateProfile: (p: Partial<Profile>) => void
  updateMyUser: (p: Partial<Pick<DemoUser, 'username' | 'bio' | 'photo' | 'isPublic' | 'showRealName' | 'showActivity' | 'showStats' | 'sports'>>) => 'ok' | 'usernameTaken' | 'usernameInvalid'
  toggleFavourite: (facilityId: string) => void
  toggleClub: (clubId: string) => void
  setServicePrice: (serviceId: string, price: number) => void

  book: (args: { slot: Slot; serviceName: string; participants: number; recurringWeeks: number; discount?: number }) => Booking[]
  saveExternalBooking: (facilityId: string, name: string, sport: Booking['sport']) => void
  cancelBooking: (id: string) => number

  createGame: (g: NewGame, opts?: { inviteIds?: string[] }) => CreateGameResult
  joinGame: (id: string, opts?: { token?: string | null }) => JoinResult
  requestToJoin: (id: string) => 'requested' | 'already' | 'blocked' | 'notFound' | 'login'
  decideJoinRequest: (id: string, userId: string, approve: boolean) => JoinResult | 'declined'
  leaveGame: (id: string) => { refund: number }
  sendGameInvites: (gameId: string, toIds: string[]) => { sent: string[]; skipped: { id: string; reason: InviteSkip }[] }
  respondGameInvite: (inviteId: string, accept: boolean) => JoinResult | 'declined' | 'notFound'
  setInviteLink: (gameId: string, enabled: boolean) => void
  removeFromGame: (id: string, userId: string) => void
  promoteFromWaitlist: (id: string, userId: string) => void
  setTeams: (id: string, teams: Team[]) => void
  cancelGame: (id: string) => void
  completeGame: (id: string, attendedIds: string[]) => boolean
  setGameHiddenByVenue: (id: string, hidden: boolean) => boolean
  removeGameByVenue: (id: string, reason: string) => boolean

  openDirectThread: (otherId: string) => string | null
  sendMessage: (threadId: string, text: string, extra?: Pick<ChatMessage, 'kind' | 'gameId'>) => boolean
  markThreadRead: (threadId: string) => void
  ensureThread: (t: ChatThread) => void

  sendFriendRequest: (toId: string) => FriendResult
  respondFriendRequest: (requestId: string, accept: boolean) => void
  cancelFriendRequest: (requestId: string) => void
  removeFriend: (userId: string) => void
  createSquad: (name: string, description: string, memberIds: string[]) => void
  respondSquadInvite: (squadId: string, accept: boolean) => void
  leaveSquad: (squadId: string) => void
  block: (userId: string) => void
  unblock: (userId: string) => void
  report: (targetKind: string, targetId: string, reason: string) => void
  resolveReport: (id: string) => void

  notify: (kind: NotificationKind, title: string, body: string, link?: string, opts?: { userId?: string; actorId?: string; ref?: AppNotification['ref'] }) => void
  markRead: (id: string) => void
  markAllRead: () => void
  setNotifPref: (k: string, v: boolean) => void

  saveApplication: (kind: ApplicationKind, data: Record<string, string>, docs: UploadedDoc[], submit: boolean, existingId?: string) => Application
  decideApplication: (id: string, status: ApplicationStatus, note: string) => void
  addPrivateNote: (id: string, note: string) => void

  requestAffiliation: (coachId: string, facilityId: string) => void
  decideAffiliation: (id: string, approve: boolean) => void

  registerEvent: (id: string) => void
  generateBracket: (id: string) => void
  recordEventResult: (eventId: string, matchId: string, a: number, b: number) => void

  addReview: (r: Omit<Review, 'id' | 'at' | 'authorId'>) => void
  toggleKudos: (toId: string, kind: KudosKind) => void

  setBrand: (b: Partial<BrandSettings>) => void
  resetBrand: () => void
  setPlatform: (p: Partial<PlatformSettings>) => void
  enterDevMode: () => void
  exitDevMode: () => void
  previewRole: (r: Role) => void
  recordConsent: (doc: string, accepted: boolean) => void
  log: (action: string, target: string) => void
  resetDemo: () => void
  deleteAccount: () => void
}

const seed = (): DataState => {
  const games = makeDemoGames()
  const bookings = makeDemoGameBookings(games)
  return {
    users: makeDemoUsers(),
    games,
    events: makeDemoEvents(),
    bookings,
    payments: bookings.map((b): Payment => ({ id: `pay-${b.id}`, userId: b.userId, kind: 'booking', amount: b.price.total, description: b.serviceName, createdAt: b.createdAt, simulated: true, relatedId: b.id })),
    favourites: ['demo-b1', 'lipas-505972'],
    myClubs: ['cl-2'],
    priceOverrides: {},
    friendRequests: makeDemoFriendRequests(),
    blocks: [],
    gameInvites: makeDemoGameInvites(),
    squads: demoSquads,
    threads: makeDemoThreads(),
    messages: makeDemoMessages(),
    notifications: makeDemoNotifications(),
    applications: makeDemoApplications(),
    affiliations: demoAffiliations,
    reviews: demoReviews,
    kudos: makeDemoKudos(),
    reports: [{ id: 'rep-1', reporterId: 'u-aino', targetKind: 'review', targetId: 'r-2', reason: 'Epäilty roskaposti', at: new Date().toISOString(), resolved: false }],
    consents: [],
    audit: [],
  }
}

const TAB_KEY = 'ludi-tab-user'
const LAST_KEY = 'ludi-last-user'
function readSession(): string | null | undefined {
  try {
    const tab = sessionStorage.getItem(TAB_KEY)
    if (tab !== null) return tab || null
    const last = localStorage.getItem(LAST_KEY)
    if (last !== null) return last || null
  } catch {  }
  return undefined
}
function writeSession(id: string | null) {
  try { sessionStorage.setItem(TAB_KEY, id ?? ''); localStorage.setItem(LAST_KEY, id ?? '') } catch {  }
}

const now = () => new Date().toISOString()
const DEFAULT_PROFILE: Profile = { name: 'Aleksi H.', email: '', birthYear: null, isPublic: false, showStats: true }
const EXCLUSIVE = new Set(['court', 'hall'])
const token = () => Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => b.toString(16).padStart(2, '0')).join('')
const nameOf = (u: DemoUser | undefined) => (u ? (u.showRealName ? u.name : `@${u.username}`) : '')

export const useStore = create<State>()(
  persist(
    (set, get) => {

      const me = () => get().sessionUserId ?? ME
      const user = (id: string) => get().users.find((u) => u.id === id)
      const touch = (id = me()) => set((s) => ({ users: s.users.map((u) => (u.id === id ? { ...u, lastActiveAt: now() } : u)) }))
      const updateGame = (id: string, fn: (g: Game) => Game) => set((s) => ({ games: s.games.map((g) => (g.id === id ? fn(g) : g)) }))
      const isVenueAdmin = (g: Game) => {
        const s = get()
        const f = demoFacilities.find((x) => x.id === g.facilityId)
        return s.roles.includes('business') && !!f?.businessId && s.myBusinessIds.includes(f.businessId)
      }
      const addToGame = (g: Game, userId: string): 'joined' | 'waitlist' => {
        const full = g.participants.length >= g.maxPlayers
        updateGame(g.id, (x) => full
          ? { ...x, waitlist: x.waitlist.includes(userId) ? x.waitlist : [...x.waitlist, userId], joinRequests: x.joinRequests.filter((u) => u !== userId) }
          : { ...x, participants: x.participants.includes(userId) ? x.participants : [...x.participants, userId], waitlist: x.waitlist.filter((u) => u !== userId), joinRequests: x.joinRequests.filter((u) => u !== userId) })
        set((s) => ({ gameInvites: s.gameInvites.map((i) => (i.gameId === g.id && i.toId === userId && i.status === 'pending' ? { ...i, status: 'accepted', respondedAt: now() } : i)) }))
        if (!full) {
          if (g.price > 0 && g.paymentMethod === 'in_app') {
            const p = priceBreakdown(g.price, get().platform)
            set((s) => ({ payments: [{ id: uid('pay'), userId, kind: 'game_fee', amount: p.total, description: g.title, createdAt: now(), simulated: true, relatedId: g.id }, ...s.payments] }))
          }
          get().ensureThread({ id: `th-${g.id}`, kind: 'game', title: g.title, memberIds: [g.hostId, userId] })
          if (g.hostId !== userId) get().notify('game_update', 'notif.playerJoined', g.title, `/games/${g.id}`, { userId: g.hostId, actorId: userId })
        }
        return full ? 'waitlist' : 'joined'
      }
      const notifyPlayers = (g: Game, title: string, body: string, except?: string) => {
        for (const p of new Set([...g.participants, ...g.waitlist])) if (p !== except) get().notify('game_update', title, body, `/games/${g.id}`, { userId: p })
      }

      return {
        ...seed(),
        lang: detectLang(),
        langChosen: false,
        theme: 'system',
        mapLook: 'bright',
        splashSeen: false,
        sessionUserId: readSession() ?? null,
        profile: DEFAULT_PROFILE,
        roles: ['participant', 'host'],
        devMode: false,
        myBusinessIds: [],
        brand: DEFAULT_BRAND,
        platform: DEFAULT_PLATFORM,
        notifPrefs: { friend_request: true, game_invite: true, game_update: true, nearby_game: true, new_slot: true, booking: true, payment: true, message: true, squad_invite: true, application: true, favourite_venue: true },

        setLang: (lang) => set({ lang, langChosen: true }),
        setTheme: (theme) => set({ theme }),
        setMapLook: (mapLook) => set({ mapLook }),
        setSplashSeen: (splashSeen) => set({ splashSeen }),
        login: (p) => {
          set((s) => ({ sessionUserId: ME, profile: { ...s.profile, ...p } }))
          if (p) get().updateProfile(p)
          if (p?.name) {
            const base = (p.email ?? '').split('@')[0].toLowerCase().replace(/[^a-z0-9._]/g, '').slice(0, 20).padEnd(3, '0')
            set((s) => ({ users: s.users.map((u) => (u.id === ME ? { ...u, name: p.name!, username: s.users.some((x) => x.id !== ME && x.username === base) ? `${base.slice(0, 17)}${Math.floor(Math.random() * 900 + 100)}` : base } : u)) }))
          }
          writeSession(ME)
          touch(ME)
          get().log('login', ME)
        },
        switchUser: (userId) => {
          if (!user(userId)) return
          set({ sessionUserId: userId })
          writeSession(userId)
          touch(userId)
          get().log('demo.switchUser', userId)
        },
        logout: () => { set({ sessionUserId: null, devMode: false, roles: ['participant', 'host'], myBusinessIds: [] }); writeSession(null) },
        updateProfile: (p) => set((s) => {
          const profile = { ...s.profile, ...p }
          return { profile, users: s.users.map((u) => (u.id === ME ? { ...u, name: profile.name || u.name, isPublic: profile.isPublic, showStats: profile.showStats, birthYear: profile.birthYear ?? u.birthYear } : u)) }
        }),
        updateMyUser: (p) => {
          const id = me()
          if (p.username !== undefined) {
            const name = p.username.trim().toLowerCase()
            if (!/^[a-z0-9._]{3,24}$/.test(name)) return 'usernameInvalid'
            if (get().users.some((u) => u.id !== id && u.username.toLowerCase() === name)) return 'usernameTaken'
            p = { ...p, username: name }
          }
          if (p.bio !== undefined) p = { ...p, bio: p.bio.slice(0, 160) }
          set((s) => ({ users: s.users.map((u) => (u.id === id ? { ...u, ...p } : u)) }))
          if (id === ME && (p.isPublic !== undefined || p.showStats !== undefined)) {
            set((s) => ({ profile: { ...s.profile, ...(p.isPublic !== undefined ? { isPublic: p.isPublic } : {}), ...(p.showStats !== undefined ? { showStats: p.showStats } : {}) } }))
          }
          return 'ok'
        },
        setServicePrice: (id, price) => { const priceOverrides = { ...get().priceOverrides, [id]: price }; applyPriceOverrides(priceOverrides); set({ priceOverrides }) },
        toggleClub: (id) => set((s) => ({ myClubs: s.myClubs.includes(id) ? s.myClubs.filter((c) => c !== id) : [...s.myClubs, id] })),
        toggleFavourite: (id) => set((s) => ({ favourites: s.favourites.includes(id) ? s.favourites.filter((f) => f !== id) : [...s.favourites, id] })),

        book: ({ slot, serviceName, participants, recurringWeeks, discount = 0 }) => {
          const s = get()
          const userId = me()
          const exclusive = EXCLUSIVE.has(demoServices.find((x) => x.id === slot.serviceId)?.kind ?? '')
          const groupId = recurringWeeks > 1 ? uid('rec') : undefined
          const created: Booking[] = []
          const payments: Payment[] = []
          for (let w = 0; w < Math.max(1, recurringWeeks); w++) {
            const start = new Date(slot.start)
            start.setDate(start.getDate() + 7 * w)

            if (exclusive && courtConflict([...s.bookings, ...created], slot.serviceId, start.toISOString(), slot.durationMin)) {
              if (w === 0) return []
              continue
            }
            const price = priceBreakdown(slot.price, s.platform, w === 0 ? discount : 0)
            const paymentId = uid('pay')
            const b: Booking = {
              id: uid('bk'), userId, slotId: w === 0 ? slot.id : `${slot.id}|w${w}`, facilityId: slot.facilityId, serviceName,
              coachId: slot.coachId, sport: slot.sport, start: start.toISOString(), durationMin: slot.durationMin, participants,
              price, status: 'confirmed', external: false, createdAt: now(), recurringGroupId: groupId, paymentId,
            }
            created.push(b)
            payments.push({ id: paymentId, userId, kind: slot.coachId ? 'coaching' : 'booking', amount: price.total, description: serviceName, createdAt: now(), simulated: true, relatedId: b.id })
          }
          set((st) => ({ bookings: [...created, ...st.bookings], payments: [...payments, ...st.payments] }))
          get().notify('booking', 'notif.booking', `${serviceName} · ${new Date(slot.start).toLocaleString()}`, '/profile/bookings')
          get().log('booking.create', created.map((c) => c.id).join(','))
          return created
        },
        saveExternalBooking: (facilityId, name, sport) => set((s) => ({
          bookings: [{ id: uid('bk'), userId: me(), facilityId, serviceName: name, sport, start: now(), durationMin: 0, participants: 1, price: { base: 0, serviceFee: 0, discount: 0, total: 0 }, status: 'external_pending', external: true, createdAt: now() }, ...s.bookings],
        })),
        cancelBooking: (id) => {
          const s = get()
          const b = s.bookings.find((x) => x.id === id)
          if (!b || b.status !== 'confirmed') {
            if (b?.external) set({ bookings: s.bookings.map((x) => (x.id === id ? { ...x, status: 'cancelled' } : x)) })
            return 0
          }
          const refund = refundFor(b.price.total, b.start, new Date(), s.platform)
          set((st) => ({
            bookings: st.bookings.map((x) => (x.id === id ? { ...x, status: 'cancelled' } : x)),
            payments: refund > 0 ? [{ id: uid('pay'), userId: b.userId, kind: 'refund', amount: -refund, description: b.serviceName, createdAt: now(), simulated: true, relatedId: b.id }, ...st.payments] : st.payments,
          }))

          set((st) => ({ games: st.games.map((g) => (g.bookingId === id ? { ...g, bookingStatus: 'external' as const, bookingId: undefined } : g)) }))
          get().notify('payment', 'notif.payment', `Refund ${refund.toFixed(2)} € (simulated)`, '/profile/payments', { userId: b.userId })
          get().log('booking.cancel', id)
          return refund
        },

        createGame: (input, opts = {}) => {
          const s = get()
          if (!s.sessionUserId) return { ok: false, error: 'login' }
          const hostId = me()
          if (new Date(input.start) <= new Date()) return { ok: false, error: 'past' }
          const facility = getFacility(input.facilityId)
          const service = input.serviceId ? demoServices.find((x) => x.id === input.serviceId) : undefined
          if (service && service.facilityId !== input.facilityId) return { ok: false, error: 'serviceMismatch' }
          const id = uid('g')
          let bookingStatus: Game['bookingStatus'] = 'external'
          let bookingId: string | undefined

          if (facility?.booking === 'ludi' && service) {
            if (EXCLUSIVE.has(service.kind) && courtConflict(s.bookings, service.id, input.start, input.durationMin)) return { ok: false, error: 'conflict' }
            const price = priceBreakdown(priceForDuration(service.pricePerHour, input.durationMin), s.platform)
            const b: Booking = {
              id: uid('bk'), userId: hostId, slotId: `slot|${service.id}|${input.start}`, facilityId: input.facilityId, serviceName: `${service.name} · ${input.title}`,
              sport: input.sport, start: input.start, durationMin: input.durationMin, participants: input.maxPlayers, price, status: 'confirmed', external: false, createdAt: now(), paymentId: uid('pay'),
            }
            bookingStatus = 'confirmed'
            bookingId = b.id
            set((st) => ({
              bookings: [b, ...st.bookings],
              payments: [{ id: b.paymentId!, userId: hostId, kind: 'booking', amount: price.total, description: b.serviceName, createdAt: now(), simulated: true, relatedId: b.id }, ...st.payments],
            }))
          }

          const organizer = input.organizer && facility?.businessId === input.organizer.id && isVenueAdmin({ facilityId: input.facilityId } as Game) ? input.organizer : undefined
          const game: Game = {
            ...input, organizer, id, hostId, participants: [hostId], waitlist: [], joinRequests: [], teams: [], status: 'open', isDemo: true,
            courtName: input.courtName ?? service?.name, bookingStatus, bookingId,
            inviteToken: input.visibility === 'private' ? token() : undefined, inviteLinkEnabled: input.visibility === 'private' ? !!input.inviteLinkEnabled : undefined,
          }
          set((st) => ({ games: [game, ...st.games], threads: [...st.threads, { id: `th-${id}`, kind: 'game', title: game.title, memberIds: [hostId], lastRead: { [hostId]: now() } }] }))
          const invited = opts.inviteIds?.length ? get().sendGameInvites(id, opts.inviteIds).sent : []
          touch(hostId)
          get().log('game.create', id)
          return { ok: true, game, invited }
        },
        joinGame: (id, opts = {}) => {
          const s = get()
          if (!s.sessionUserId) return 'login'
          const g = s.games.find((x) => x.id === id)
          if (!g) return 'notFound'
          const u = user(me())
          const blocker = joinBlocker(g, u, { invites: s.gameInvites, token: opts.token, blockedEitherWay: isBlockedEitherWay(s.blocks, me(), g.hostId) })
          if (blocker === 'full') return addToGame(g, me())
          if (blocker) return blocker
          touch()
          return addToGame(g, me())
        },
        requestToJoin: (id) => {
          const s = get()
          if (!s.sessionUserId) return 'login'
          const g = s.games.find((x) => x.id === id)
          if (!g) return 'notFound'
          const uidMe = me()
          if (isBlockedEitherWay(s.blocks, uidMe, g.hostId)) return 'blocked'
          if (g.participants.includes(uidMe) || g.joinRequests.includes(uidMe)) return 'already'
          updateGame(id, (x) => ({ ...x, joinRequests: [...x.joinRequests, uidMe] }))
          get().notify('game_update', 'notif.joinRequest', g.title, `/games/${id}`, { userId: g.hostId, actorId: uidMe, ref: { kind: 'join_request', id } })
          return 'requested'
        },
        decideJoinRequest: (id, userId, approve) => {
          const g = get().games.find((x) => x.id === id)
          if (!g || g.hostId !== me() || !g.joinRequests.includes(userId)) return 'notFound'
          if (!approve) {
            updateGame(id, (x) => ({ ...x, joinRequests: x.joinRequests.filter((u) => u !== userId) }))
            get().notify('game_update', 'notif.joinDeclined', g.title, '/games', { userId })
            return 'declined'
          }
          const r = addToGame(g, userId)
          get().notify('game_update', 'notif.joinApproved', g.title, `/games/${id}`, { userId, actorId: g.hostId })
          return r
        },
        leaveGame: (id) => {
          const s = get()
          const g = s.games.find((x) => x.id === id)
          const uidMe = me()
          if (!g || g.hostId === uidMe || new Date(g.start) <= new Date()) return { refund: 0 }
          const wasPlayer = g.participants.includes(uidMe)
          let promoted: string | undefined
          updateGame(id, (x) => {
            const participants = x.participants.filter((u) => u !== uidMe)
            const waitlist = x.waitlist.filter((u) => u !== uidMe)

            if (wasPlayer && waitlist.length) { promoted = waitlist.shift()!; participants.push(promoted) }
            return { ...x, participants, waitlist, teams: x.teams.map((t) => ({ ...t, playerIds: t.playerIds.filter((p) => p !== uidMe) })) }
          })
          let refund = 0
          const paid = s.payments.find((p) => p.userId === uidMe && p.kind === 'game_fee' && p.relatedId === id)
          if (wasPlayer && paid && !s.payments.some((p) => p.kind === 'refund' && p.userId === uidMe && p.relatedId === id)) {
            refund = refundFor(paid.amount, g.start, new Date(), s.platform)
            if (refund > 0) set((st) => ({ payments: [{ id: uid('pay'), userId: uidMe, kind: 'refund', amount: -refund, description: g.title, createdAt: now(), simulated: true, relatedId: id }, ...st.payments] }))
          }
          if (promoted) get().notify('game_update', 'notif.promoted', g.title, `/games/${id}`, { userId: promoted })
          get().notify('game_update', 'notif.playerLeft', g.title, `/games/${id}`, { userId: g.hostId, actorId: uidMe })
          return { refund }
        },
        sendGameInvites: (gameId, toIds) => {
          const s = get()
          const fromId = me()
          const g = s.games.find((x) => x.id === gameId)
          const sent: string[] = []
          const skipped: { id: string; reason: InviteSkip }[] = []
          if (!g || g.status !== 'open' || new Date(g.start) <= new Date() || !(g.hostId === fromId || g.participants.includes(fromId))) {
            return { sent, skipped: toIds.map((id) => ({ id, reason: 'full' as const })) }
          }
          let pending = s.gameInvites.filter((i) => i.gameId === gameId && i.status === 'pending').length
          const invites: GameInvite[] = []
          for (const toId of [...new Set(toIds)]) {
            if (toId === fromId) { skipped.push({ id: toId, reason: 'self' }); continue }
            if (isBlockedEitherWay(s.blocks, fromId, toId) || isBlockedEitherWay(s.blocks, g.hostId, toId)) { skipped.push({ id: toId, reason: 'blocked' }); continue }
            if (!areFriends(s.friendRequests, fromId, toId)) { skipped.push({ id: toId, reason: 'notFriend' }); continue }
            if (g.participants.includes(toId) || g.waitlist.includes(toId)) { skipped.push({ id: toId, reason: 'already' }); continue }
            if (s.gameInvites.some((i) => i.gameId === gameId && i.toId === toId && i.status === 'pending')) { skipped.push({ id: toId, reason: 'duplicate' }); continue }

            if (g.participants.length + pending >= g.maxPlayers) { skipped.push({ id: toId, reason: 'full' }); continue }
            pending++
            invites.push({ id: uid('gi'), gameId, fromId, toId, status: 'pending', sentAt: now() })
            sent.push(toId)
          }
          if (!invites.length) return { sent, skipped }
          set((st) => ({ gameInvites: [...invites, ...st.gameInvites] }))
          for (const inv of invites) {
            const th = get().openDirectThread(inv.toId)
            if (th) get().sendMessage(th, g.title, { kind: 'game_invite', gameId })
            get().notify('game_invite', 'notif.gameInvite', g.title, `/games/${gameId}`, { userId: inv.toId, actorId: fromId, ref: { kind: 'game_invite', id: inv.id } })
          }
          get().log('game.invite', `${gameId}:${sent.join(',')}`)
          return { sent, skipped }
        },
        respondGameInvite: (inviteId, accept) => {
          const s = get()
          const inv = s.gameInvites.find((i) => i.id === inviteId)
          if (!inv || inv.toId !== me() || inv.status !== 'pending') return 'notFound'
          const g = s.games.find((x) => x.id === inv.gameId)
          if (!g) return 'notFound'
          if (!accept) {
            set((st) => ({ gameInvites: st.gameInvites.map((i) => (i.id === inviteId ? { ...i, status: 'declined', respondedAt: now() } : i)) }))
            get().notify('game_invite', 'notif.inviteDeclined', g.title, `/games/${g.id}`, { userId: inv.fromId, actorId: inv.toId })
            return 'declined'
          }
          const blocker = joinBlocker(g, user(me()), { invites: s.gameInvites, blockedEitherWay: isBlockedEitherWay(s.blocks, me(), g.hostId), viaInvite: true })
          if (blocker === 'already') {
            set((st) => ({ gameInvites: st.gameInvites.map((i) => (i.id === inviteId ? { ...i, status: 'accepted', respondedAt: now() } : i)) }))
            return 'already'
          }

          if (blocker) return blocker
          const r = addToGame(g, me())
          get().notify('game_invite', 'notif.inviteAccepted', g.title, `/games/${g.id}`, { userId: inv.fromId, actorId: inv.toId })
          return r
        },
        setInviteLink: (gameId, enabled) => updateGame(gameId, (g) => (g.hostId !== me() ? g : { ...g, inviteLinkEnabled: enabled, inviteToken: g.inviteToken ?? token() })),
        removeFromGame: (id, userId) => updateGame(id, (g) => g.hostId !== me() || userId === g.hostId ? g : {
          ...g, participants: g.participants.filter((u) => u !== userId), waitlist: g.waitlist.filter((u) => u !== userId), teams: g.teams.map((t) => ({ ...t, playerIds: t.playerIds.filter((p) => p !== userId) })),
        }),
        promoteFromWaitlist: (id, userId) => updateGame(id, (g) => g.hostId !== me() || !g.waitlist.includes(userId) ? g : { ...g, waitlist: g.waitlist.filter((u) => u !== userId), participants: [...g.participants, userId] }),
        setTeams: (id, teams) => updateGame(id, (g) => (g.hostId === me() ? { ...g, teams } : g)),
        cancelGame: (id) => {
          const g = get().games.find((x) => x.id === id)
          if (!g || g.hostId !== me() || g.status !== 'open') return
          updateGame(id, (x) => ({ ...x, status: 'cancelled' }))
          set((st) => ({ gameInvites: st.gameInvites.map((i) => (i.gameId === id && i.status === 'pending' ? { ...i, status: 'cancelled' } : i)) }))

          const st = get()
          const refunds = st.payments.filter((p) => p.kind === 'game_fee' && p.relatedId === id && !st.payments.some((r) => r.kind === 'refund' && r.relatedId === id && r.userId === p.userId))
          if (refunds.length) set((x) => ({ payments: [...refunds.map((p): Payment => ({ id: uid('pay'), userId: p.userId, kind: 'refund', amount: -p.amount, description: g.title, createdAt: now(), simulated: true, relatedId: id })), ...x.payments] }))
          if (g.bookingId) get().cancelBooking(g.bookingId)
          notifyPlayers(g, 'notif.gameCancelled', g.title, g.hostId)
          get().log('game.cancel', id)
        },
        completeGame: (id, attendedIds) => {
          const g = get().games.find((x) => x.id === id)
          if (!g || g.hostId !== me() || g.status !== 'open' || new Date(g.start) > new Date()) return false
          const attended = attendedIds.filter((u) => g.participants.includes(u))
          updateGame(id, (x) => ({ ...x, status: 'completed', completedAt: now(), attendedIds: attended }))
          notifyPlayers({ ...g, participants: attended, waitlist: [] }, 'notif.gameCompleted', g.title, g.hostId)
          get().log('game.complete', id)
          return true
        },
        setGameHiddenByVenue: (id, hidden) => {
          const g = get().games.find((x) => x.id === id)
          if (!g || !isVenueAdmin(g) || g.visibility !== 'public') return false
          updateGame(id, (x) => ({ ...x, hiddenByVenue: hidden }))
          get().log(hidden ? 'venue.hideGame' : 'venue.showGame', id)
          return true
        },
        removeGameByVenue: (id, reason) => {
          const g = get().games.find((x) => x.id === id)
          if (!g || !isVenueAdmin(g) || g.status !== 'open' || reason.trim().length < 3) return false
          updateGame(id, (x) => ({ ...x, status: 'removed', removedReason: reason.trim() }))
          set((st) => ({ gameInvites: st.gameInvites.map((i) => (i.gameId === id && i.status === 'pending' ? { ...i, status: 'cancelled' } : i)) }))
          get().notify('game_update', 'notif.gameRemoved', `${g.title} · ${reason.trim()}`, `/games/${id}`, { userId: g.hostId })
          notifyPlayers(g, 'notif.gameRemoved', g.title, g.hostId)
          get().log('venue.removeGame', `${id}: ${reason.trim()}`)
          return true
        },

        openDirectThread: (otherId) => {
          const s = get()
          const a = me()
          if (a === otherId || !user(otherId) || isBlockedEitherWay(s.blocks, a, otherId)) return null
          const id = directThreadId(a, otherId)
          if (!s.threads.some((t) => t.id === id)) set((st) => ({ threads: [...st.threads, { id, kind: 'direct', title: '', memberIds: [a, otherId], lastRead: { [a]: now() } }] }))
          return id
        },
        sendMessage: (threadId, text, extra) => {
          const s = get()
          const from = me()
          const body = text.trim().slice(0, 2000)
          const th = s.threads.find((t) => t.id === threadId)

          if (!body || !th || !th.memberIds.includes(from)) return false
          if (th.kind === 'direct' && th.memberIds.some((m) => m !== from && isBlockedEitherWay(s.blocks, from, m))) return false
          const at = now()
          set((st) => ({
            messages: [...st.messages, { id: uid('m'), threadId, userId: from, text: body, at, ...(extra ?? {}) }],
            threads: st.threads.map((t) => (t.id === threadId ? { ...t, lastRead: { ...t.lastRead, [from]: at } } : t)),
          }))
          if (extra?.kind !== 'game_invite') {
            for (const m of th.memberIds) {
              if (m === from || isBlockedEitherWay(s.blocks, from, m)) continue

              if (get().notifications.some((n) => n.userId === m && !n.read && n.kind === 'message' && n.link === `/messages/${threadId}`)) continue
              get().notify('message', 'notif.message', body.slice(0, 80), `/messages/${threadId}`, { userId: m, actorId: from })
            }
          }
          touch(from)
          return true
        },
        markThreadRead: (threadId) => {
          const id = me()
          const at = now()
          set((s) => ({
            threads: s.threads.map((t) => (t.id === threadId && t.memberIds.includes(id) ? { ...t, lastRead: { ...t.lastRead, [id]: at } } : t)),
            notifications: s.notifications.map((n) => (n.userId === id && n.kind === 'message' && n.link === `/messages/${threadId}` ? { ...n, read: true } : n)),
          }))
        },
        ensureThread: (t) => set((s) => (s.threads.some((x) => x.id === t.id)
          ? { threads: s.threads.map((x) => (x.id === t.id ? { ...x, memberIds: [...new Set([...x.memberIds, ...t.memberIds])] } : x)) }
          : { threads: [...s.threads, t] })),

        sendFriendRequest: (toId) => {
          const s = get()
          if (!s.sessionUserId) return 'login'
          const fromId = me()
          if (fromId === toId || !user(toId)) return 'self'
          if (isBlockedEitherWay(s.blocks, fromId, toId)) return 'blocked'
          if (areFriends(s.friendRequests, fromId, toId)) return 'already'
          const pending = pendingBetween(s.friendRequests, fromId, toId)
          if (pending && pending.fromId === fromId) return 'pending'
          if (pending) { get().respondFriendRequest(pending.id, true); return 'accepted' }
          const req: FriendRequest = { id: uid('fr'), fromId, toId, status: 'pending', createdAt: now() }
          set((st) => ({ friendRequests: [...st.friendRequests.filter((r) => !(r.status === 'declined' && ((r.fromId === fromId && r.toId === toId) || (r.fromId === toId && r.toId === fromId)))), req] }))
          get().notify('friend_request', 'notif.friendRequest', '', '/friends?tab=incoming', { userId: toId, actorId: fromId, ref: { kind: 'friend_request', id: req.id } })
          return 'sent'
        },
        respondFriendRequest: (requestId, accept) => {
          const r = get().friendRequests.find((x) => x.id === requestId)
          if (!r || r.status !== 'pending' || r.toId !== me()) return
          set((s) => ({
            friendRequests: s.friendRequests.map((x) => (x.id === requestId ? { ...x, status: accept ? 'accepted' : 'declined', respondedAt: now() } : x)),
            notifications: s.notifications.map((n) => (n.ref?.kind === 'friend_request' && n.ref.id === requestId ? { ...n, read: true } : n)),
          }))
          if (accept) get().notify('friend_request', 'notif.friendAccepted', '', `/u/${r.toId}`, { userId: r.fromId, actorId: r.toId })
        },
        cancelFriendRequest: (requestId) => set((s) => ({
          friendRequests: s.friendRequests.filter((x) => !(x.id === requestId && x.fromId === me() && x.status === 'pending')),
          notifications: s.notifications.filter((n) => !(n.ref?.kind === 'friend_request' && n.ref.id === requestId)),
        })),
        removeFriend: (userId) => {
          const a = me()
          set((s) => ({ friendRequests: s.friendRequests.filter((r) => !(r.status === 'accepted' && ((r.fromId === a && r.toId === userId) || (r.fromId === userId && r.toId === a)))) }))
        },
        createSquad: (name, description, memberIds) => {
          const id = uid('sq')
          const a = me()
          set((s) => ({
            squads: [...s.squads, { id, name, description, color: '#eab308', memberIds: [a], adminIds: [a], invitedIds: memberIds.filter((m) => !isBlockedEitherWay(s.blocks, a, m)) }],
            threads: [...s.threads, { id: `th-${id}`, kind: 'squad', title: name, memberIds: [a] }],
          }))
        },
        respondSquadInvite: (squadId, accept) => {
          const a = me()
          set((s) => ({ squads: s.squads.map((q) => q.id !== squadId ? q : { ...q, invitedIds: q.invitedIds.filter((u) => u !== a), memberIds: accept ? [...q.memberIds, a] : q.memberIds }) }))
          if (accept) get().ensureThread({ id: `th-${squadId}`, kind: 'squad', title: get().squads.find((q) => q.id === squadId)?.name ?? '', memberIds: [a] })
        },
        leaveSquad: (squadId) => { const a = me(); set((s) => ({ squads: s.squads.map((q) => (q.id === squadId ? { ...q, memberIds: q.memberIds.filter((u) => u !== a), adminIds: q.adminIds.filter((u) => u !== a) } : q)) })) },
        block: (userId) => {
          const a = me()
          if (a === userId) return
          const between = (x: { fromId: string; toId: string }) => (x.fromId === a && x.toId === userId) || (x.fromId === userId && x.toId === a)
          set((s) => ({
            blocks: s.blocks.some((b) => b.blockerId === a && b.blockedId === userId) ? s.blocks : [...s.blocks, { blockerId: a, blockedId: userId, at: now() }],

            friendRequests: s.friendRequests.filter((r) => !between(r)),
            gameInvites: s.gameInvites.map((i) => (between(i) && i.status === 'pending' ? { ...i, status: 'cancelled' } : i)),
            notifications: s.notifications.filter((n) => !(n.userId === a && n.actorId === userId && !n.read)),
          }))
          get().log('user.block', userId)
        },
        unblock: (userId) => { const a = me(); set((s) => ({ blocks: s.blocks.filter((b) => !(b.blockerId === a && b.blockedId === userId)) })) },
        report: (targetKind, targetId, reason) => set((s) => ({ reports: [...s.reports, { id: uid('rep'), reporterId: me(), targetKind, targetId, reason, at: now(), resolved: false }] })),
        resolveReport: (id) => { set((s) => ({ reports: s.reports.map((r) => (r.id === id ? { ...r, resolved: true } : r)) })); get().log('report.resolve', id) },

        notify: (kind, title, body, link, opts = {}) => {
          if (get().notifPrefs[kind] === false) return
          const userId = opts.userId ?? me()
          if (opts.actorId && isBlockedEitherWay(get().blocks, userId, opts.actorId)) return
          set((s) => ({ notifications: [{ id: uid('n'), userId, kind, title, body, link, at: now(), read: false, actorId: opts.actorId, ref: opts.ref }, ...s.notifications].slice(0, 500) }))
        },
        markRead: (id) => set((s) => ({ notifications: s.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)) })),
        markAllRead: () => { const a = me(); set((s) => ({ notifications: s.notifications.map((n) => (n.userId === a ? { ...n, read: true } : n)) })) },
        setNotifPref: (k, v) => set((s) => ({ notifPrefs: { ...s.notifPrefs, [k]: v } })),

        saveApplication: (kind, data, docs, submit, existingId) => {
          const s = get()
          const existing = existingId ? s.applications.find((a) => a.id === existingId) : undefined
          const status: ApplicationStatus = submit ? 'submitted' : 'draft'
          const app: Application = existing
            ? { ...existing, data, docs, status, history: submit ? [...existing.history, { at: now(), reviewer: 'applicant', status, note: 'Hakemus lähetetty' }] : existing.history }
            : { id: uid('ap'), kind, applicantId: me(), status, data, docs, privateNotes: [], createdAt: now(), isDemo: false, history: [{ at: now(), reviewer: 'applicant', status, note: submit ? 'Hakemus lähetetty' : 'Luonnos tallennettu' }] }
          set((st) => ({ applications: existing ? st.applications.map((a) => (a.id === app.id ? app : a)) : [app, ...st.applications] }))
          return app
        },
        decideApplication: (id, status, note) => {
          const s = get()
          const app = s.applications.find((a) => a.id === id)
          if (!app) return
          const reviewer = s.profile.name ? `${s.profile.name} (demo developer)` : 'Demo developer'
          set((st) => ({ applications: st.applications.map((a) => (a.id === id ? { ...a, status, history: [...a.history, { at: now(), reviewer, status, note }] } : a)) }))
          get().notify('application', 'notif.application', `${app.kind}: ${status}`, '/profile/applications', { userId: app.applicantId })
          if (app.applicantId === ME) {
            if (status === 'approved') {
              const role: Role = app.kind
              set((st) => ({ roles: [...new Set([...st.roles, role])], myBusinessIds: role === 'business' ? [...new Set([...st.myBusinessIds, 'b-volt'])] : st.myBusinessIds }))
            }
            if (status === 'suspended' || status === 'rejected') set((st) => ({ roles: st.roles.filter((r) => r !== app.kind) }))
          }
          get().log(`application.${status}`, id)
        },
        addPrivateNote: (id, note) => set((s) => ({ applications: s.applications.map((a) => (a.id === id ? { ...a, privateNotes: [...a.privateNotes, note] } : a)) })),

        requestAffiliation: (coachId, facilityId) => set((s) => ({ affiliations: [...s.affiliations, { id: uid('af'), coachId, facilityId, status: 'pending', at: now() }] })),
        decideAffiliation: (id, approve) => { set((s) => ({ affiliations: s.affiliations.map((a) => (a.id === id ? { ...a, status: approve ? 'approved' : 'rejected' } : a)) })); get().log(`affiliation.${approve ? 'approve' : 'reject'}`, id) },

        registerEvent: (id) => {
          const e = get().events.find((x) => x.id === id)
          const a = me()
          if (!e || e.registered.includes(a) || e.registered.length >= e.capacity) return
          set((s) => ({ events: s.events.map((x) => (x.id === id ? { ...x, registered: [...x.registered, a] } : x)) }))
          if (e.fee > 0) {
            const p = priceBreakdown(e.fee, get().platform)
            set((s) => ({ payments: [{ id: uid('pay'), userId: a, kind: 'event_fee', amount: p.total, description: e.title, createdAt: now(), simulated: true, relatedId: id }, ...s.payments] }))
          }
        },
        generateBracket: (id) => set((s) => ({ events: s.events.map((e) => (e.id === id ? { ...e, matches: createBracket(e.teams.map((t) => t.id)) } : e)) })),
        recordEventResult: (eventId, matchId, a, b) => set((s) => ({ events: s.events.map((e) => (e.id === eventId ? { ...e, matches: recordResult(e.matches, matchId, a, b) } : e)) })),

        toggleKudos: (toId, kind) => set((s) => { const mine = s.kudos.find((k) => k.fromId === me() && k.toId === toId && k.kind === kind); return { kudos: mine ? s.kudos.filter((k) => k !== mine) : [{ id: uid('k'), fromId: me(), toId, kind, at: now() }, ...s.kudos] } }),
        addReview: (r) => set((s) => ({ reviews: [{ ...r, id: uid('r'), at: now(), authorId: me() }, ...s.reviews] })),

        setBrand: (b) => { set((s) => ({ brand: { ...s.brand, ...b } })); get().log('brand.update', Object.keys(b).join(',')) },
        resetBrand: () => set({ brand: DEFAULT_BRAND }),
        setPlatform: (p) => { set((s) => ({ platform: { ...s.platform, ...p } })); get().log('platform.update', JSON.stringify(p)) },
        enterDevMode: () => { set((s) => ({ devMode: true, roles: [...new Set<Role>([...s.roles, 'developer'])] })); get().log('dev.enter', me()) },
        exitDevMode: () => set((s) => ({ devMode: false, roles: s.roles.filter((r) => r !== 'developer') })),
        previewRole: (r) => set((s) => ({ roles: s.roles.includes(r) ? s.roles.filter((x) => x !== r || r === 'developer') : [...s.roles, r], myBusinessIds: r === 'business' && !s.roles.includes(r) ? ['b-volt'] : s.myBusinessIds })),
        recordConsent: (doc, accepted) => set((s) => ({ consents: [{ id: uid('cons'), doc, version: 'draft-0.1', at: now(), accepted }, ...s.consents] })),
        log: (action, target) => set((s) => ({ audit: [{ id: uid('au'), at: now(), actor: nameOf(s.users.find((u) => u.id === (s.sessionUserId ?? ME))) || s.profile.name || ME, action, target }, ...s.audit].slice(0, 200) })),
        resetDemo: () => { applyPriceOverrides({}); set({ ...seed() }); get().log('demo.reset', 'all') },
        deleteAccount: () => {
          localStorage.removeItem('ludi-demo-v1')
          writeSession(null)
          applyPriceOverrides({})
          set({ ...seed(), sessionUserId: null, profile: DEFAULT_PROFILE, roles: ['participant', 'host'], devMode: false, myBusinessIds: [], consents: [] })
        },
      }
    },
    {
      name: 'ludi-demo-v1',
      version: 10,

      partialize: (s) => { const { sessionUserId: _omit, ...rest } = s; return rest as State },
      merge: (persisted, current) => {
        const { sessionUserId: legacy, ...rest } = (persisted ?? {}) as Partial<State>
        const session = readSession()
        applyPriceOverrides(rest.priceOverrides ?? {})
        return { ...current, ...rest, sessionUserId: session === undefined ? legacy ?? current.sessionUserId : session }
      },
      migrate: (persisted, version) => {
        let p = persisted as Record<string, unknown>

        if (version < 2) p = { ...p, brand: DEFAULT_BRAND }

        if (version < 3) {
          const { friends: _f, blocked: _b, ...rest } = p
          const fresh = seed()
          p = { ...rest, users: fresh.users, games: fresh.games, friendRequests: fresh.friendRequests, blocks: [], gameInvites: fresh.gameInvites, threads: fresh.threads, messages: fresh.messages, notifications: fresh.notifications, squads: fresh.squads, reports: fresh.reports, bookings: [...fresh.bookings, ...((rest.bookings as Booking[] | undefined) ?? [])] }
        }
        if (version < 4) {
          const events = (p.events as SportEvent[] | undefined) ?? []
          p = { ...p, events: [...events, ...makeDemoEvents().filter((e) => !events.some((x) => x.id === e.id))] }
        }
        if (version < 5) p = { ...p, brand: DEFAULT_BRAND }
        if (version < 10) p = { ...p, brand: DEFAULT_BRAND }
        if (version < 8) p = { ...p, kudos: seed().kudos }
        if (version < 9 && Array.isArray(p.games)) { const fresh = new Map(seed().games.map((g) => [g.id, g])); p = { ...p, games: (p.games as Game[]).map((g) => { const f = fresh.get(g.id); return f && g.id.startsWith('p-') ? { ...g, price: f.price, paymentMethod: f.paymentMethod } : g }) } }
        if (version < 6) { const fresh = seed(); p = { ...p, events: fresh.events, applications: fresh.applications, reports: fresh.reports } }
        return p as unknown as State
      },
    },
  ),
)

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => { if (e.key === 'ludi-demo-v1') void useStore.persist.rehydrate() })
}

export const currentUserId = () => useStore.getState().sessionUserId ?? ME
export const useMe = () => useStore((s) => s.sessionUserId ?? ME)

export const useViewer = () => useStore((s) => s.sessionUserId)

export const useT = () => {
  const lang = useStore((s) => s.lang)
  return lang
}
export { ME, gameEnd, canSeeGame }
