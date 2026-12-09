import { describe, expect, it } from 'vitest'
import { generateTeams } from '../teams'

const players = Array.from({ length: 10 }, (_, i) => ({ id: `p${i}`, skill: (i % 5) + 1 }))
const sum = (ids: string[]) => ids.reduce((s, id) => s + players.find((p) => p.id === id)!.skill, 0)

describe('team generation', () => {
  it('assigns every player exactly once', () => {
    const teams = generateTeams(players, { mode: 'random', teamCount: 2, seed: 42 })
    const all = teams.flatMap((t) => t.playerIds)
    expect(all.sort()).toEqual(players.map((p) => p.id).sort())
    expect(teams).toHaveLength(2)
  })
  it('balances skill', () => {
    const [a, b] = generateTeams(players, { mode: 'balanced', teamCount: 2, seed: 1 })
    expect(Math.abs(sum(a.playerIds) - sum(b.playerIds))).toBeLessThanOrEqual(2)
    expect(Math.abs(a.playerIds.length - b.playerIds.length)).toBeLessThanOrEqual(1)
  })
  it('keeps groups together', () => {
    const teams = generateTeams(players, { mode: 'random', teamCount: 2, together: [['p1', 'p2', 'p3']], seed: 7 })
    const t = teams.find((x) => x.playerIds.includes('p1'))!
    expect(t.playerIds).toEqual(expect.arrayContaining(['p2', 'p3']))
  })
  it('keeps selected players apart', () => {
    for (let seed = 1; seed < 20; seed++) {
      const teams = generateTeams(players, { mode: 'random', teamCount: 2, apart: [['p0', 'p9']], seed })
      const t = teams.find((x) => x.playerIds.includes('p0'))!
      expect(t.playerIds).not.toContain('p9')
    }
  })
  it('respects locked teams on regenerate', () => {
    const first = generateTeams(players, { mode: 'balanced', teamCount: 2, seed: 3 })
    first[0].locked = true
    const second = generateTeams(players, { mode: 'random', teamCount: 2, existing: first, seed: 99 })
    expect(second[0]).toEqual(first[0])
    expect(second.flatMap((t) => t.playerIds).sort()).toEqual(players.map((p) => p.id).sort())
  })
})
