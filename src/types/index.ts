export type Lang = 'fi' | 'sv' | 'en'
export type ThemeMode = 'light' | 'dark' | 'system'

export type SportId =
  | 'swimming' | 'ice_skating' | 'ice_hockey' | 'padel' | 'tennis' | 'badminton' | 'squash'
  | 'football' | 'futsal' | 'floorball' | 'basketball' | 'volleyball' | 'beach_volley' | 'climbing'
  | 'gym' | 'group_training' | 'athletics' | 'pesapallo' | 'gymnastics' | 'running' | 'yoga'

export type FacilityType =
  | 'swimming_hall' | 'outdoor_pool' | 'ice_rink' | 'padel_hall' | 'tennis' | 'racket_centre'
  | 'sports_hall' | 'football_hall' | 'multi_arena' | 'climbing' | 'stadium' | 'athletics_field'
  | 'gym' | 'beach_hall' | 'ball_field' | 'outdoor_rink' | 'outdoor_gym' | 'court' | 'beach' | 'trail' | 'sports_area'

export type Ownership = 'public' | 'private'

export type DataLabel = 'verified' | 'awaiting' | 'external' | 'simulated'

export interface DayHours { open: string; close: string }

export type WeeklyHours = (DayHours | null)[]

export interface Facility {
  id: string
  name: string
  type: FacilityType
  sports: SportId[]
  ownership: Ownership

  ownerCategory: string
  address: string | null
  postalCode: string | null
  city: string
  lat: number
  lng: number
  website: string | null
  phone: string | null
  indoor: boolean

  isDemo: boolean
  source: { name: string; url: string; retrieved: string; recordId?: string }

  openingHours: WeeklyHours | null

  epassi: boolean | null

  priceNote: string | null
  accessibility: string | null

  booking: 'external' | 'ludi' | 'none'
  businessId?: string
  photos?: string[]
  units?: Facility[]
  seasonFlag?: '' | 'W' | 'WH' | 'S' | 'H' | 'F' | 'R'
  closedNow?: boolean
  hiddenNow?: boolean
}

export interface Service {
  id: string
  facilityId: string
  sport: SportId
  name: string
  kind: 'court' | 'gym_session' | 'hall' | 'group_training' | 'coaching' | 'activity'
  pricePerHour: number
  durations: number[]
  capacity: number
  indoor: boolean
  conditions: string
}

export interface Slot {
  id: string
  serviceId: string
  facilityId: string
  coachId?: string
  sport: SportId
  start: string
  durationMin: number
  price: number
  capacity: number
  label: DataLabel
}

export type BookingStatus = 'confirmed' | 'cancelled' | 'external_pending' | 'completed'
export interface Booking {
  id: string
  userId: string
  slotId?: string
  facilityId: string
  serviceName: string
  coachId?: string
  sport: SportId
  start: string
  durationMin: number
  participants: number
  price: PriceBreakdown
  status: BookingStatus
  external: boolean
  createdAt: string
  recurringGroupId?: string
  paymentId?: string
}

export interface PriceBreakdown { base: number; serviceFee: number; discount: number; total: number }

export interface Payment {
  id: string
  userId: string
  kind: 'booking' | 'coaching' | 'game_fee' | 'refund' | 'event_fee'
  amount: number
  description: string
  createdAt: string
  simulated: true
  relatedId?: string
}

export type Role = 'participant' | 'host' | 'coach' | 'club' | 'business' | 'developer'

export interface DemoUser {
  id: string

  name: string

  username: string
  avatarColor: string

  photo?: string
  city: string
  sports: SportId[]
  skill: Partial<Record<SportId, number>>
  bio?: string

  isPublic: boolean
  showRealName: boolean
  showActivity: boolean
  showStats: boolean
  lastActiveAt?: string
  birthYear?: number
}

export type Competitiveness = 'casual' | 'serious' | 'competitive'
export type Intensity = 'relaxed' | 'moderate' | 'high'

export interface Team { id: string; name: string; color: string; playerIds: string[]; locked: boolean; positions?: Record<string, string> }

export type GameStatus = 'open' | 'cancelled' | 'completed' | 'removed'

export type GameDisplayStatus = 'open' | 'full' | 'in_progress' | 'ended' | 'cancelled' | 'removed'

export interface Game {
  id: string
  hostId: string

  organizer?: { kind: 'business'; id: string }
  sport: SportId
  title: string
  description: string
  facilityId: string
  start: string
  durationMin: number
  minPlayers: number
  maxPlayers: number
  ageMin: number
  ageMax: number
  skill: 1 | 2 | 3 | 4 | 5
  competitiveness: Competitiveness
  intensity: Intensity
  visibility: 'public' | 'private'
  price: number
  paymentMethod: 'free' | 'in_app' | 'on_site'
  participants: string[]
  waitlist: string[]

  joinRequests: string[]
  teams: Team[]
  recurringWeekly: boolean
  status: GameStatus

  courtName?: string
  serviceId?: string

  bookingStatus: 'confirmed' | 'external' | 'none'
  bookingId?: string

  inviteLinkEnabled?: boolean
  inviteToken?: string

  hiddenByVenue?: boolean
  removedReason?: string
  completedAt?: string

  attendedIds?: string[]
  isSuggestion?: boolean
  isDemo: boolean
}

export interface GameInvite {
  id: string
  gameId: string
  fromId: string
  toId: string
  status: 'pending' | 'accepted' | 'declined' | 'cancelled'
  sentAt: string
  respondedAt?: string
}

export interface ChatMessage {
  id: string; threadId: string; userId: string; text: string; at: string

  kind?: 'text' | 'game_invite'
  gameId?: string
}
export interface ChatThread {
  id: string; kind: 'direct' | 'group' | 'game' | 'squad'; title: string; memberIds: string[]

  lastRead?: Record<string, string>
}

export interface Squad {
  id: string; name: string; description: string; color: string
  memberIds: string[]; adminIds: string[]; invitedIds: string[]
}

export type ApplicationKind = 'coach' | 'business' | 'club'
export type ApplicationStatus = 'draft' | 'submitted' | 'under_review' | 'info_requested' | 'approved' | 'rejected' | 'suspended'

export interface ApplicationDecision { at: string; reviewer: string; status: ApplicationStatus; note: string }
export interface UploadedDoc { name: string; size: number; kind: 'cv' | 'certificate' | 'photo' | 'logo' | 'document'; storage: 'private' }

export interface Application {
  id: string
  kind: ApplicationKind
  applicantId: string
  status: ApplicationStatus
  data: Record<string, string>
  docs: UploadedDoc[]
  privateNotes: string[]
  history: ApplicationDecision[]
  createdAt: string
  isDemo: boolean
}

export interface Coach {
  id: string
  userId: string
  name: string
  avatarColor: string
  headline: string
  intro: string
  sports: SportId[]
  specialisations: string[]
  qualifications: string[]
  experienceYears: number
  languages: Lang[]
  area: string
  pricePerSession: number
  sessionMin: number
  approved: boolean
  isDemo: true
}

export interface Affiliation { id: string; coachId: string; facilityId: string; status: 'pending' | 'approved' | 'rejected'; at: string }

export interface Club {
  id: string; name: string; sports: SportId[]; description: string; city: string
  website: string | null; color: string; memberCount: number; isDemo: true
}

export interface SportEvent {
  id: string
  organiser: { kind: 'user' | 'business' | 'club'; id: string }
  kind: 'tournament' | 'competition' | 'camp' | 'course' | 'group_session' | 'public_event'
  title: string
  description: string
  sport: SportId
  facilityId: string
  start: string
  durationMin: number
  capacity: number
  fee: number
  registered: string[]
  teams: { id: string; name: string }[]
  matches: Match[]
  sponsored?: boolean
  isDemo: boolean
}
export interface Match { id: string; round: number; a: string | null; b: string | null; scoreA?: number; scoreB?: number; winner?: string | null }

export type NotificationKind =
  | 'friend_request' | 'game_invite' | 'nearby_game' | 'new_slot' | 'booking' | 'payment'
  | 'message' | 'squad_invite' | 'application' | 'favourite_venue' | 'game_update'
export interface AppNotification {
  id: string

  userId: string
  kind: NotificationKind; title: string; body: string; at: string; read: boolean; link?: string

  actorId?: string

  ref?: { kind: 'friend_request' | 'game_invite' | 'join_request'; id: string }
}

export type KudosKind = 'fair_play' | 'team_player' | 'on_time' | 'good_vibes' | 'skilled'
export interface Kudos { id: string; fromId: string; toId: string; kind: KudosKind; at: string }

export interface Review {
  id: string; authorId: string; target: { kind: 'facility' | 'coach' | 'game' | 'club' | 'host'; id: string }
  rating: number; text: string; at: string; bookingId?: string; reported?: boolean
}

export interface FriendRequest {
  id: string
  fromId: string
  toId: string
  status: 'pending' | 'accepted' | 'declined'
  createdAt: string
  respondedAt?: string
}
export interface Block { blockerId: string; blockedId: string; at: string }
export interface Report { id: string; reporterId: string; targetKind: string; targetId: string; reason: string; at: string; resolved: boolean }

export interface BrandTheme {
  primary: string; primaryFg: string; accent: string; accentFg: string
  bg: string; surface: string; text: string; muted: string; border: string; button: string; buttonFg: string; link: string
}
export interface BrandSettings {
  appName: string
  logoText: string
  logoDataUrl: string | null
  fontSans: string
  fontDisplay: string
  light: BrandTheme
  dark: BrandTheme
}

export interface PlatformSettings { serviceFeePercent: number; serviceFeeMin: number; bookingCommissionPercent: number; freeCancellationHours: number }

export interface ConsentRecord { id: string; doc: string; version: string; at: string; accepted: boolean }
export interface AuditEntry { id: string; at: string; actor: string; action: string; target: string }
