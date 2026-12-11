import { describe, expect, it } from 'vitest'
import { applySeason } from '@/lib/season'
import { realFacilities } from '@/data/facilities'

const winter = new Date('2026-01-15')
const summer = new Date('2026-07-15')
const find = (flag: string) => realFacilities.find((f) => f.seasonFlag === flag)!

describe('seasonal places', () => {
  it('hides pitches that carry an ice rink in winter and shows them in summer', () => {
    const f = find('H')
    expect(applySeason(f, winter).hiddenNow).toBe(true)
    expect(applySeason(f, summer).hiddenNow).toBeUndefined()
  })
  it('hides the rink built on a pitch in summer', () => {
    expect(applySeason(find('WH'), summer).hiddenNow).toBe(true)
    expect(applySeason(find('WH'), winter).hiddenNow).toBeUndefined()
  })
  it('marks summer-only places closed in winter', () => {
    expect(applySeason(find('S'), winter).closedNow).toBe(true)
    expect(applySeason(find('S'), summer).closedNow).toBeUndefined()
  })
  it('turns fields that are frozen in winter into rinks', () => {
    const field = realFacilities.find((f) => f.type === 'ball_field')!
    const f = applySeason({ ...field, seasonFlag: 'F' }, winter)
    expect(f.type).toBe('outdoor_rink')
    expect(f.sports).toContain('ice_hockey')
  })
})
