import { describe, expect, it } from 'vitest'
import { champion, createBracket, recordResult, standings } from '../bracket'

describe('tournament bracket', () => {
  it('creates a full single-elimination bracket for 8 teams', () => {
    const m = createBracket(['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'])
    expect(m.filter((x) => x.round === 1)).toHaveLength(4)
    expect(m.filter((x) => x.round === 2)).toHaveLength(2)
    expect(m.filter((x) => x.round === 3)).toHaveLength(1)
  })
  it('gives byes for non power-of-two counts', () => {
    const m = createBracket(['a', 'b', 'c'])
    expect(m.find((x) => x.id === 'r1m1')!.winner).toBe('a') // a vs bye
    expect(m.find((x) => x.id === 'r2m1')!.a).toBe('a')
  })
  it('propagates winners and finds the champion', () => {
    let m = createBracket(['a', 'b', 'c', 'd'])
    m = recordResult(m, 'r1m1', 3, 1) // a vs d -> a
    m = recordResult(m, 'r1m2', 0, 2) // b vs c -> c
    expect(m.find((x) => x.id === 'r2m1')).toMatchObject({ a: 'a', b: 'c' })
    m = recordResult(m, 'r2m1', 1, 4)
    expect(champion(m)).toBe('c')
    const table = standings(m, ['a', 'b', 'c', 'd'])
    expect(table[0].id).toBe('c')
    expect(table[0].won).toBe(2)
  })
})
