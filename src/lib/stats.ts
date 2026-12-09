/**
 * Player statistics. Everything is computed from real LUDI game records – no stored or invented numbers.
 * A game counts as PLAYED for a user when it has ended, was not cancelled or removed, and the user
 * attended (the host's attendance list, or the participant list when no attendance was recorded).
 * Invitations, waiting lists and cancelled games never count.
 */
import type { Game, SportId } from '@/types'
import { gameEnd } from './games'

export type StatsRange = 'all' | 'year' | 'month' | '30d'
export const STATS_RANGES: StatsRange[] = ['all', 'year', 'month', '30d']

export const attendees = (g: Game) => g.attendedIds ?? g.participants

export const tookPlace = (g: Game, now = new Date()) =>
  g.status !== 'cancelled' && g.status !== 'removed' && !g.isSuggestion && (g.status === 'completed' || gameEnd(g) <= now)

/** Games the user actually played, oldest first. */
export const playedGames = (userId: string, games: Game[], now = new Date()) =>
  games.filter((g) => tookPlace(g, now) && attendees(g).includes(userId)).sort((a, b) => a.start.localeCompare(b.start))

export function rangeStart(range: StatsRange, now = new Date()): Date | null {
  if (range === 'all') return null
  if (range === 'year') return new Date(now.getFullYear(), 0, 1)
  if (range === 'month') return new Date(now.getFullYear(), now.getMonth(), 1)
  return new Date(now.getTime() - 30 * 86_400_000)
}

const dayKey = (iso: string) => { const d = new Date(iso); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}` }
const monthKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`

export interface PartnerStat { userId: string; games: number; sports: SportId[]; lastAt: string }
export interface SportStat { sport: SportId; games: number; minutes: number; share: number; lastAt: string }
export interface VenueStat { facilityId: string; visits: number; lastAt: string; sports: SportId[] }
export interface MonthStat { month: string; games: number; minutes: number }
export type AchievementId = 'first_game' | 'games_10' | 'games_50' | 'first_hosted' | 'new_sport' | 'venues_10'
export interface Achievement { id: AchievementId; unlockedAt: string | null; progress: number; target: number }

export interface PlayerStats {
  played: number
  hosted: number
  minutes: number
  sports: number
  venues: number
  avgParticipants: number
  activeDays: number
  partners: PartnerStat[]
  bySport: SportStat[]
  byVenue: VenueStat[]
  monthly: MonthStat[]
  achievements: Achievement[]
  /** True when any counted game is fictional demo content – the UI labels the numbers. */
  includesDemo: boolean
}

export function computeStats(userId: string, games: Game[], range: StatsRange = 'all', now = new Date()): PlayerStats {
  const all = playedGames(userId, games, now)
  const from = rangeStart(range, now)
  const list = from ? all.filter((g) => new Date(g.start) >= from) : all
  const hosted = list.filter((g) => g.hostId === userId)
  const minutes = list.reduce((s, g) => s + g.durationMin, 0)

  const partners = new Map<string, PartnerStat>()
  const sports = new Map<SportId, SportStat>()
  const venues = new Map<string, VenueStat>()
  for (const g of list) {
    for (const p of attendees(g)) {
      if (p === userId) continue
      const x = partners.get(p) ?? { userId: p, games: 0, sports: [], lastAt: g.start }
      x.games++
      if (!x.sports.includes(g.sport)) x.sports.push(g.sport)
      if (g.start > x.lastAt) x.lastAt = g.start
      partners.set(p, x)
    }
    const sp = sports.get(g.sport) ?? { sport: g.sport, games: 0, minutes: 0, share: 0, lastAt: g.start }
    sp.games++
    sp.minutes += g.durationMin
    if (g.start > sp.lastAt) sp.lastAt = g.start
    sports.set(g.sport, sp)
    const v = venues.get(g.facilityId) ?? { facilityId: g.facilityId, visits: 0, lastAt: g.start, sports: [] }
    v.visits++
    if (!v.sports.includes(g.sport)) v.sports.push(g.sport)
    if (g.start > v.lastAt) v.lastAt = g.start
    venues.set(g.facilityId, v)
  }
  const bySport = [...sports.values()].map((x) => ({ ...x, share: list.length ? x.games / list.length : 0 }))
    .sort((a, b) => b.games - a.games || b.minutes - a.minutes)

  // Last 12 calendar months, oldest first (always 12 bars so months without games are visible).
  const monthly: MonthStat[] = []
  for (let i = 11; i >= 0; i--) monthly.push({ month: monthKey(new Date(now.getFullYear(), now.getMonth() - i, 1)), games: 0, minutes: 0 })
  for (const g of all) {
    const m = monthly.find((x) => x.month === monthKey(new Date(g.start)))
    if (m) { m.games++; m.minutes += g.durationMin }
  }

  return {
    played: list.length,
    hosted: hosted.length,
    minutes,
    sports: sports.size,
    venues: venues.size,
    avgParticipants: list.length ? Math.round((list.reduce((s, g) => s + attendees(g).length, 0) / list.length) * 10) / 10 : 0,
    activeDays: new Set(list.map((g) => dayKey(g.start))).size,
    partners: [...partners.values()].sort((a, b) => b.games - a.games || b.lastAt.localeCompare(a.lastAt)),
    bySport,
    byVenue: [...venues.values()].sort((a, b) => b.visits - a.visits || b.lastAt.localeCompare(a.lastAt)),
    monthly,
    achievements: achievements(userId, all),
    includesDemo: list.some((g) => g.isDemo),
  }
}

/** Achievements unlock automatically from played games; the unlock date is the game that reached the goal. */
export function achievements(userId: string, played: Game[]): Achievement[] {
  const sorted = [...played].sort((a, b) => a.start.localeCompare(b.start))
  const nth = (n: number) => sorted[n - 1]?.start ?? null
  const hosted = sorted.filter((g) => g.hostId === userId)
  const seenSports = new Set<SportId>()
  let newSportAt: string | null = null
  const seenVenues = new Set<string>()
  let venues10At: string | null = null
  for (const g of sorted) {
    if (seenSports.size >= 1 && !seenSports.has(g.sport) && !newSportAt) newSportAt = g.start
    seenSports.add(g.sport)
    seenVenues.add(g.facilityId)
    if (seenVenues.size >= 10 && !venues10At) venues10At = g.start
  }
  return [
    { id: 'first_game', unlockedAt: nth(1), progress: Math.min(1, sorted.length), target: 1 },
    { id: 'games_10', unlockedAt: nth(10), progress: Math.min(10, sorted.length), target: 10 },
    { id: 'games_50', unlockedAt: nth(50), progress: Math.min(50, sorted.length), target: 50 },
    { id: 'first_hosted', unlockedAt: hosted[0]?.start ?? null, progress: Math.min(1, hosted.length), target: 1 },
    { id: 'new_sport', unlockedAt: newSportAt, progress: Math.min(2, seenSports.size), target: 2 },
    { id: 'venues_10', unlockedAt: venues10At, progress: Math.min(10, seenVenues.size), target: 10 },
  ]
}
