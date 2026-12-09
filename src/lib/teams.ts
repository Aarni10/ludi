import type { Team } from '@/types'

export interface TeamPlayer { id: string; skill: number }
export interface TeamOptions {
  mode: 'random' | 'balanced'
  teamCount: number
  /** Groups of players that must end up in the same team (friends / squads). */
  together?: string[][]
  /** Pairs of players that must be in different teams. */
  apart?: [string, string][]
  /** Existing teams; locked teams are kept exactly as they are. */
  existing?: Team[]
  names?: string[]
  colors?: string[]
  seed?: number
}

const DEFAULT_COLORS = ['#ef4444', '#2563eb', '#16a34a', '#eab308', '#7c3aed', '#f97316']

function rng(seed: number) {
  let s = seed >>> 0 || 1
  return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 1_000_000) / 1_000_000 }
}

/**
 * Generates teams. The host always retains control: locked teams are untouched and the
 * result can be edited manually afterwards.
 */
export function generateTeams(players: TeamPlayer[], opts: TeamOptions): Team[] {
  const rand = rng(opts.seed ?? Date.now())
  const locked = (opts.existing ?? []).filter((t) => t.locked)
  const lockedIds = new Set(locked.flatMap((t) => t.playerIds))
  const free = players.filter((p) => !lockedIds.has(p.id))
  const nFree = Math.max(1, opts.teamCount - locked.length)

  // Build units: groups that must stay together, then singles.
  const assigned = new Set<string>()
  const units: TeamPlayer[][] = []
  for (const group of opts.together ?? []) {
    const unit = free.filter((p) => group.includes(p.id) && !assigned.has(p.id))
    if (unit.length) { unit.forEach((p) => assigned.add(p.id)); units.push(unit) }
  }
  for (const p of free) if (!assigned.has(p.id)) units.push([p])

  const unitSkill = (u: TeamPlayer[]) => u.reduce((s, p) => s + p.skill, 0)
  if (opts.mode === 'random') {
    for (let i = units.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [units[i], units[j]] = [units[j], units[i]] }
    units.sort((a, b) => b.length - a.length) // place big groups first, order otherwise random
  } else {
    units.sort((a, b) => b.length - a.length || unitSkill(b) - unitSkill(a) || (rand() - 0.5))
  }

  const buckets: TeamPlayer[][] = Array.from({ length: nFree }, () => [])
  const conflicts = (bucket: TeamPlayer[], unit: TeamPlayer[]) =>
    (opts.apart ?? []).some(([a, b]) =>
      (unit.some((p) => p.id === a) && bucket.some((p) => p.id === b)) || (unit.some((p) => p.id === b) && bucket.some((p) => p.id === a)))

  for (const unit of units) {
    const order = buckets
      .map((b, i) => ({ i, size: b.length, skill: unitSkill(b) }))
      .sort((x, y) => opts.mode === 'balanced' ? x.size - y.size || x.skill - y.skill : x.size - y.size || (rand() - 0.5))
    const target = order.find((o) => !conflicts(buckets[o.i], unit)) ?? order[0]
    buckets[target.i].push(...unit)
  }

  const names = opts.names ?? []
  const colors = opts.colors ?? DEFAULT_COLORS
  const fresh: Team[] = buckets.map((b, i) => ({
    id: `team-${locked.length + i + 1}`,
    name: names[locked.length + i] ?? `Team ${locked.length + i + 1}`,
    color: colors[(locked.length + i) % colors.length],
    playerIds: b.map((p) => p.id),
    locked: false,
  }))
  return [...locked, ...fresh]
}

export const teamSkill = (team: Team, skills: Record<string, number>) =>
  team.playerIds.reduce((s, id) => s + (skills[id] ?? 3), 0)
