import type { Facility, Game } from '@/types'
import { SUGGESTABLE_SPORTS } from '@/data/sports'

/**
 * Automatic game SUGGESTIONS – ideas, not real games. They are always flagged
 * `isSuggestion: true`, have no participants and are shown in a separate section.
 */
export function suggestGames(facilities: Facility[], existing: Game[], now = new Date()): Game[] {
  const out: Game[] = []
  for (const sport of SUGGESTABLE_SPORTS) {
    const venue = facilities.find((f) => !f.isDemo && f.ownership === 'public' && f.sports.includes(sport))
    if (!venue) continue
    if (existing.some((g) => g.sport === sport && g.status === 'open' && new Date(g.start) > now && !g.isSuggestion)) continue
    const start = new Date(now)
    start.setDate(start.getDate() + 2)
    start.setHours(18, 0, 0, 0)
    out.push({
      id: `suggest-${sport}`, hostId: '', sport, title: '', description: '', facilityId: venue.id, start: start.toISOString(), durationMin: 90,
      minPlayers: sport === 'basketball' ? 6 : 10, maxPlayers: sport === 'basketball' ? 10 : 14, ageMin: 18, ageMax: 99, skill: 3,
      competitiveness: 'casual', intensity: 'moderate', visibility: 'public', price: 0, paymentMethod: 'free', participants: [], waitlist: [],
      joinRequests: [], teams: [], recurringWeekly: false, status: 'open', bookingStatus: 'external', isSuggestion: true, isDemo: true,
    })
  }
  return out
}
