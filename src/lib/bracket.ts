import type { Match } from '@/types'

/** Single-elimination bracket. Byes are given when the team count is not a power of two. */
export function createBracket(teamIds: string[]): Match[] {
  if (teamIds.length < 2) return []
  let size = 1
  while (size < teamIds.length) size *= 2
  const seeded: (string | null)[] = [...teamIds, ...Array(size - teamIds.length).fill(null)]
  const matches: Match[] = []
  let round = 1
  let count = size / 2
  for (let i = 0; i < count; i++) {
    const a = seeded[i]
    const b = seeded[size - 1 - i]
    const winner = a && !b ? a : !a && b ? b : undefined
    matches.push({ id: `r1m${i + 1}`, round, a, b, winner })
  }
  while (count > 1) {
    round++
    count /= 2
    for (let i = 0; i < count; i++) matches.push({ id: `r${round}m${i + 1}`, round, a: null, b: null })
  }
  return propagate(matches)
}

/** Record a result and push the winner to the next round. */
export function recordResult(matches: Match[], matchId: string, scoreA: number, scoreB: number): Match[] {
  const next = matches.map((m) => m.id === matchId
    ? { ...m, scoreA, scoreB, winner: scoreA === scoreB ? null : scoreA > scoreB ? m.a : m.b }
    : m)
  return propagate(next)
}

function propagate(matches: Match[]): Match[] {
  const out = matches.map((m) => ({ ...m }))
  const rounds = Math.max(...out.map((m) => m.round))
  for (let r = 1; r < rounds; r++) {
    const cur = out.filter((m) => m.round === r)
    const nxt = out.filter((m) => m.round === r + 1)
    cur.forEach((m, i) => {
      const target = nxt[Math.floor(i / 2)]
      if (!target) return
      const w = m.winner ?? null
      if (i % 2 === 0) target.a = w
      else target.b = w
    })
  }
  return out
}

export function champion(matches: Match[]): string | null {
  if (!matches.length) return null
  const final = matches.filter((m) => m.round === Math.max(...matches.map((x) => x.round)))[0]
  return final?.winner ?? null
}

/** Win/loss standings from recorded results. */
export function standings(matches: Match[], teamIds: string[]) {
  const rows = new Map(teamIds.map((id) => [id, { id, played: 0, won: 0, lost: 0, diff: 0 }]))
  for (const m of matches) {
    if (m.scoreA == null || m.scoreB == null || !m.a || !m.b) continue
    const a = rows.get(m.a), b = rows.get(m.b)
    if (!a || !b) continue
    a.played++; b.played++
    a.diff += m.scoreA - m.scoreB; b.diff += m.scoreB - m.scoreA
    if (m.winner === m.a) { a.won++; b.lost++ } else if (m.winner === m.b) { b.won++; a.lost++ }
  }
  return [...rows.values()].sort((x, y) => y.won - x.won || y.diff - x.diff)
}
