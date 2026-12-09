import type { Game, Kudos, KudosKind } from '@/types'
import { tookPlace } from './stats'

export const KUDOS_KINDS: KudosKind[] = ['fair_play', 'team_player', 'on_time', 'good_vibes', 'skilled']

export function reliability(userId: string, games: Game[], now = new Date()) {
  const joined = games.filter((g) => tookPlace(g, now) && g.attendedIds && g.participants.includes(userId))
  const showed = joined.filter((g) => g.attendedIds!.includes(userId)).length
  return { joined: joined.length, showed, rate: joined.length >= 3 ? Math.round((showed / joined.length) * 100) : null }
}

export function kudosSummary(userId: string, kudos: Kudos[]) {
  const counts = new Map<KudosKind, number>()
  for (const k of kudos) if (k.toId === userId) counts.set(k.kind, (counts.get(k.kind) ?? 0) + 1)
  return KUDOS_KINDS.map((kind) => ({ kind, n: counts.get(kind) ?? 0 })).filter((x) => x.n > 0).sort((a, b) => b.n - a.n)
}
