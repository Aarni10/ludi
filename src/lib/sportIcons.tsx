import type { Facility, FacilityType, SportId } from '@/types'

const BALL = '<circle cx="12" cy="12" r="9"/>'
const STICK = '<path d="M8 2.5 13 17a2 2 0 0 0 1.9 1.5H21"/>'

const ICONS = {
  football: `${BALL}<path d="m12 7.5 4 2.9-1.5 4.6h-5L8 10.4z"/><path d="M12 7.5V3M16 10.4l4.3-1.4M14.5 15l2.7 3.7M9.5 15l-2.7 3.7M8 10.4 3.7 9"/>`,
  basketball: `${BALL}<path d="M3 12h18M12 3v18M5.6 5.6c3.2 3.4 3.2 9.4 0 12.8M18.4 5.6c-3.2 3.4-3.2 9.4 0 12.8"/>`,
  volleyball: `${BALL}<path d="M12 12a13 13 0 0 0 0-9M12 12a13 13 0 0 1-7.8 4.5M12 12a13 13 0 0 1 7.8 4.5M7.5 4.2a13 13 0 0 0 4.5 7.8M20.9 13a13 13 0 0 0-8.9-1M7.2 19.9A13 13 0 0 0 12 12"/>`,
  tennis: `${BALL}<path d="M5.6 5.6a9 9 0 0 1 0 12.8M18.4 5.6a9 9 0 0 0 0 12.8"/>`,
  ice_hockey: `${STICK}<ellipse cx="6" cy="19" rx="3.2" ry="1.6"/>`,
  floorball: `${STICK}<circle cx="5.5" cy="18" r="2.6"/>`,
  ice_skating: '<path d="M5 3.5h5V9l6.2 2.6A3 3 0 0 1 18 14.4V16H5z"/><path d="M3 20h16.5a1.5 1.5 0 0 0 1.5-1.5M8 16v4M15 16v4"/>',
  padel: '<path d="M14.6 3.4a5.5 5.5 0 0 1 6 6l-.9 1.9a4 4 0 0 1-1 1.3l-2.4 2a4 4 0 0 1-5.4-.3l-1.2-1.2a4 4 0 0 1-.3-5.4l2-2.4a4 4 0 0 1 1.3-1z"/><path d="M9.4 14.6 3.5 20.5"/><circle cx="15" cy="8" r=".6"/><circle cx="17" cy="10.5" r=".6"/><circle cx="13" cy="10.5" r=".6"/>',
  badminton: '<path d="M9.5 17h5l-1 3.5h-3z"/><path d="M9.5 17 5.5 4.5M14.5 17l4-12.5M12 17V3.5M7.2 10h9.6"/>',
  squash: '<ellipse cx="15" cy="8.5" rx="5" ry="6" transform="rotate(40 15 8.5)"/><path d="M11 13 3.5 20.5"/><circle cx="5" cy="6" r="1.8"/>',
  swimming: '<path d="M2 15.5c1.7 0 2.3-1.3 4-1.3s2.3 1.3 4 1.3 2.3-1.3 4-1.3 2.3 1.3 4 1.3 2.3-1.3 4-1.3M2 20c1.7 0 2.3-1.3 4-1.3s2.3 1.3 4 1.3 2.3-1.3 4-1.3 2.3 1.3 4 1.3 2.3-1.3 4-1.3"/><circle cx="16.5" cy="6" r="2"/><path d="m4.5 11.5 5-3 3 2.5 3-1.5"/>',
  climbing: '<path d="m8 4 4 8 4-4.5L22 20H2z"/><path d="m8 4-2.5 5"/>',
  gym: '<rect x="4" y="7" width="3" height="10" rx="1"/><rect x="17" y="7" width="3" height="10" rx="1"/><path d="M7 12h10M2 10v4M22 10v4"/>',
  group_training: '<path d="M8.5 9.5a3.5 3.5 0 1 1 7 0"/><path d="M6.8 10.5h10.4a6.5 6.5 0 1 1-10.4 0z"/>',
  athletics: '<circle cx="12" cy="13.5" r="7.5"/><path d="M12 13.5 15 10.5M10 2.5h4M12 2.5V6M19 6.5l1.5-1.5"/>',
  running: '<path d="M3.5 17 5 8l4 1.2 2 3 6 2.3a3.5 3.5 0 0 1 3.5 3.5H3.5z"/><path d="M3.5 20.5h17M9.5 13l2-1.2M12 15.5l1.8-1.1"/>',
  pesapallo: '<path d="M20.4 3.6a2 2 0 0 0-2.8 0L7.5 13.7l2.8 2.8L20.4 6.4a2 2 0 0 0 0-2.8z"/><path d="m7.5 13.7-1.4 1.4 2.8 2.8 1.4-1.4M6.1 17.9 3.5 20.5"/><circle cx="6" cy="6" r="2.5"/>',
  gymnastics: '<circle cx="12" cy="4.5" r="2"/><path d="M12 8v6M5 9.5l7 1 7-1M12 14l-4 7M12 14l4 7"/>',
  pin: '<circle cx="12" cy="12" r="3.5"/>',
} as const

export type IconKey = keyof typeof ICONS

const SPORT_ICON: Partial<Record<SportId, IconKey>> = {
  futsal: 'football', beach_volley: 'volleyball', yoga: 'gymnastics',
}

const TYPE_SPORT: Partial<Record<FacilityType, SportId>> = {
  ice_rink: 'ice_hockey', multi_arena: 'ice_hockey', swimming_hall: 'swimming', outdoor_pool: 'swimming', padel_hall: 'padel',
  tennis: 'tennis', racket_centre: 'tennis', football_hall: 'football', climbing: 'climbing', athletics_field: 'athletics', gym: 'gym', beach_hall: 'beach_volley',
}

export const iconKey = (s: SportId): IconKey => SPORT_ICON[s] ?? (s in ICONS ? (s as IconKey) : 'pin')
export const primarySport = (f: Facility): SportId => TYPE_SPORT[f.type] ?? f.sports[0] ?? 'football'

export const sportSvg = (s: SportId, size: number, color: string, stroke = 2) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round">${ICONS[iconKey(s)]}</svg>`

export function SportIcon({ sport, className, strokeWidth = 2 }: { sport: SportId; className?: string; strokeWidth?: number }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden
      dangerouslySetInnerHTML={{ __html: ICONS[iconKey(sport)] }} />
  )
}
