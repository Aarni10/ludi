import { describe, expect, it } from 'vitest'
import { businessPayout, DEFAULT_PLATFORM, priceBreakdown, priceForDuration, refundFor } from '../pricing'

describe('pricing', () => {
  it('shows base, fee, discount and total transparently', () => {
    expect(priceBreakdown(32, DEFAULT_PLATFORM)).toEqual({ base: 32, serviceFee: 1.6, discount: 0, total: 33.6 })
  })
  it('applies the minimum service fee', () => {
    expect(priceBreakdown(5, DEFAULT_PLATFORM).serviceFee).toBe(0.5)
  })
  it('free items have no fee', () => {
    expect(priceBreakdown(0, DEFAULT_PLATFORM).total).toBe(0)
  })
  it('discount never exceeds base', () => {
    expect(priceBreakdown(10, DEFAULT_PLATFORM, 50).discount).toBe(10)
  })
  it('never increases the business price – payout is base minus commission', () => {
    expect(businessPayout(100, DEFAULT_PLATFORM)).toBe(92)
  })
  it('prices by duration', () => {
    expect(priceForDuration(32, 90)).toBe(48)
  })
  it('refund policy: full >24h, half before start, none after', () => {
    const now = new Date('2026-12-09T10:00:00Z')
    expect(refundFor(40, '2026-12-11T10:00:00Z', now, DEFAULT_PLATFORM)).toBe(40)
    expect(refundFor(40, '2026-12-09T20:00:00Z', now, DEFAULT_PLATFORM)).toBe(20)
    expect(refundFor(40, '2026-12-09T09:00:00Z', now, DEFAULT_PLATFORM)).toBe(0)
  })
})
