import type { PlatformSettings, PriceBreakdown } from '@/types'

export const DEFAULT_PLATFORM: PlatformSettings = {
  serviceFeePercent: 5,
  serviceFeeMin: 0.5,
  bookingCommissionPercent: 8,
  freeCancellationHours: 24,
}

const round2 = (n: number) => Math.round(n * 100) / 100

/**
 * Price shown to the user before confirmation. The business' own price is never changed:
 * LUDI's service fee is shown as a separate, transparent line.
 */
export function priceBreakdown(base: number, settings: PlatformSettings, discount = 0): PriceBreakdown {
  if (base <= 0) return { base: 0, serviceFee: 0, discount: 0, total: 0 }
  const serviceFee = round2(Math.max(settings.serviceFeeMin, (base * settings.serviceFeePercent) / 100))
  const d = round2(Math.min(discount, base))
  return { base: round2(base), serviceFee, discount: d, total: round2(base + serviceFee - d) }
}

/** Commission LUDI keeps from the business' price (business payout = base - commission). */
export const businessPayout = (base: number, settings: PlatformSettings) =>
  round2(base - (base * settings.bookingCommissionPercent) / 100)

/** Refund amount under the default cancellation policy. */
export function refundFor(totalPaid: number, startIso: string, now: Date, settings: PlatformSettings): number {
  const hoursBefore = (new Date(startIso).getTime() - now.getTime()) / 3_600_000
  if (hoursBefore >= settings.freeCancellationHours) return round2(totalPaid)
  if (hoursBefore > 0) return round2(totalPaid * 0.5)
  return 0
}

export const priceForDuration = (pricePerHour: number, minutes: number) => round2((pricePerHour * minutes) / 60)
