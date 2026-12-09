import type {
  AppNotification, Application, Booking, ChatMessage, ChatThread, Club, Coach, Affiliation, DemoUser,
  Facility, FriendRequest, Game, GameInvite, Kudos, KudosKind, Review, Service, SportEvent, SportId, Squad,
} from '@/types'
import { DEFAULT_PLATFORM, priceBreakdown, priceForDuration } from '@/lib/pricing'

export const ME = 'u-me'

type UserSeed = [id: string, name: string, username: string, color: string, city: string, sports: SportId[], skill: Partial<Record<SportId, number>>, bio: string, flags?: Partial<Pick<DemoUser, 'isPublic' | 'showRealName' | 'showActivity' | 'showStats' | 'birthYear'>>, activeHoursAgo?: number]

const userSeeds: UserSeed[] = [
  [ME, 'Aleksi H.', 'aleksi.h', '#3f3f46', 'Tampere', ['padel', 'football', 'floorball'], { padel: 3, football: 3, floorball: 2 }, '', { isPublic: false, birthYear: 1995 }, 0],
  ['u-aino', 'Aino K.', 'aino.padel', '#ec4899', 'Tampere', ['padel', 'tennis'], { padel: 4, tennis: 3 }, 'Padel joka viikko, tennistä kesällä.', {}, 2],
  ['u-eetu', 'Eetu L.', 'eetu_fc', '#16a34a', 'Tampere', ['football', 'floorball'], { football: 4, floorball: 3 }, 'Torstaifutsal ja sunnuntaisähly.', {}, 5],
  ['u-sara', 'Sara M.', 'sarahoops', '#f97316', 'Nokia', ['basketball', 'volleyball'], { basketball: 4, volleyball: 3 }, 'Koris on elämäntapa.', {}, 26],
  ['u-joel', 'Joel N.', 'joel.n', '#0ea5e9', 'Pirkkala', ['ice_hockey', 'football'], { ice_hockey: 5, football: 3 }, '', {}, 50],
  ['u-iida', 'Iida P.', 'iida_sulka', '#a855f7', 'Tampere', ['badminton', 'padel'], { badminton: 4, padel: 2 }, 'Sulkapallo ja padel. Aloittelijat tervetuloa!', {}, 8],
  ['u-mikko', 'Mikko R.', 'mikko_r', '#64748b', 'Kangasala', ['football', 'futsal'], { football: 2, futsal: 3 }, '', { showRealName: false }, 72],
  ['u-linnea', 'Linnea S.', 'linnea.s', '#14b8a6', 'Ylöjärvi', ['floorball', 'basketball'], { floorball: 4, basketball: 2 }, 'Salibandyvuoroja aloittelijoille.', {}, 30],
  ['u-ville', 'Ville T.', 'villet', '#eab308', 'Tampere', ['football', 'ice_hockey'], { football: 5, ice_hockey: 3 }, 'Jalkapallo 7v7 aina kun ehtii.', {}, 3],
  ['u-emma', 'Emma V.', 'emma_v', '#ef4444', 'Lempäälä', ['tennis', 'padel'], { tennis: 4, padel: 4 }, '', { showActivity: false }, 12],
  ['u-onni', 'Onni H.', 'onni.h', '#2563eb', 'Tampere', ['basketball', 'floorball'], { basketball: 3, floorball: 4 }, '', {}, 40],
  ['u-helmi', 'Helmi J.', 'helmi_j', '#d946ef', 'Tampere', ['climbing', 'yoga'], { climbing: 3 }, '', { isPublic: false, showRealName: false }, 90],
  ['u-leo', 'Leo A.', 'leo.a', '#f59e0b', 'Nokia', ['football', 'padel'], { football: 3, padel: 3 }, 'Uusi Tampereella, etsin pelikavereita.', {}, 1],
  ['u-venla', 'Venla E.', 'venla_volley', '#10b981', 'Tampere', ['volleyball', 'beach_volley'], { volleyball: 4, beach_volley: 4 }, 'Lentopallo ja beach volley ympäri vuoden.', {}, 20],
  ['u-niko', 'Niko U.', 'niko_u', '#84cc16', 'Valkeakoski', ['ice_hockey', 'floorball'], { ice_hockey: 2, floorball: 3 }, '', { showStats: false }, 140],
]

export function makeDemoUsers(): DemoUser[] {
  return userSeeds.map(([id, name, username, avatarColor, city, sports, skill, bio, flags = {}, activeHoursAgo]) => ({
    id, name, username, avatarColor, city, sports, skill, bio: bio || undefined,
    isPublic: true, showRealName: true, showActivity: true, showStats: true, ...flags,
    lastActiveAt: activeHoursAgo === undefined ? undefined : new Date(Date.now() - activeHoursAgo * 3_600_000).toISOString(),
  }))
}
export const demoUsers: DemoUser[] = makeDemoUsers()

export const demoFacilities: Facility[] = [
  ['demo-b1', 'Volt Padel Club', 'padel_hall', ['padel'], 61.488392, 23.777782, 'b-volt'],
  ['demo-b2', 'Pohjolan Mailahalli', 'racket_centre', ['tennis', 'badminton'], 61.507787, 23.620655, 'b-northfield'],
  ['demo-b3', 'Pulssi Kuntokeskus', 'gym', ['gym', 'group_training'], 61.496842, 23.761642, 'b-pulse'],
  ['demo-b4', 'Rantasalin Liikuntahalli', 'sports_hall', ['basketball', 'floorball', 'futsal', 'volleyball'], 61.476099, 23.809936, 'b-lakeside'],
  ['demo-b5', 'Areena 5 Jalkapallohalli', 'football_hall', ['football', 'futsal'], 61.459925, 23.764764, 'b-arena5'],
].map(([id, name, type, sports, lat, lng, businessId]) => ({
  id: id as string,
  name: name as string,
  type: type as Facility['type'],
  sports: sports as Facility['sports'],
  ownership: 'private' as const,
  ownerCategory: 'demo-business',
  address: null,
  postalCode: null,
  city: 'Tampere',
  lat: lat as number,
  lng: lng as number,
  website: null,
  phone: null,
  indoor: true,
  isDemo: true,
  source: { name: 'LUDI', url: '', retrieved: '2026-12-09' },
  openingHours: [
    { open: '07:00', close: '22:00' }, { open: '07:00', close: '22:00' }, { open: '07:00', close: '22:00' },
    { open: '07:00', close: '22:00' }, { open: '07:00', close: '21:00' }, { open: '09:00', close: '19:00' }, { open: '10:00', close: '18:00' },
  ],
  epassi: null,
  priceNote: null,
  accessibility: 'Esteetön sisäänkäynti',
  booking: 'ludi' as const,
  businessId: businessId as string,
}))

export const demoServices: Service[] = [
  { id: 's-volt-court', facilityId: 'demo-b1', sport: 'padel', name: 'Padelkenttä', kind: 'court', pricePerHour: 32, durations: [60, 90, 120], capacity: 4, indoor: true, conditions: 'Maksuton peruutus 24 h ennen alkua.' },
  { id: 's-north-tennis', facilityId: 'demo-b2', sport: 'tennis', name: 'Tenniskenttä', kind: 'court', pricePerHour: 28, durations: [60, 90], capacity: 4, indoor: true, conditions: 'Maksuton peruutus 24 h ennen alkua.' },
  { id: 's-north-badminton', facilityId: 'demo-b2', sport: 'badminton', name: 'Sulkapallokenttä', kind: 'court', pricePerHour: 18, durations: [60, 90], capacity: 4, indoor: true, conditions: 'Maksuton peruutus 24 h ennen alkua.' },
  { id: 's-pulse-gym', facilityId: 'demo-b3', sport: 'gym', name: 'Kuntosalikäynti', kind: 'gym_session', pricePerHour: 9, durations: [60, 120], capacity: 30, indoor: true, conditions: 'Kertakäynti. Ei palautusta 2 h ennen alkua.' },
  { id: 's-pulse-hiit', facilityId: 'demo-b3', sport: 'group_training', name: 'HIIT-ryhmäliikunta', kind: 'group_training', pricePerHour: 14, durations: [45], capacity: 16, indoor: true, conditions: 'Maksuton peruutus 6 h ennen alkua.' },
  { id: 's-lake-hall', facilityId: 'demo-b4', sport: 'basketball', name: 'Koko sali', kind: 'hall', pricePerHour: 70, durations: [60, 90, 120], capacity: 24, indoor: true, conditions: 'Maksuton peruutus 48 h ennen alkua.' },
  { id: 's-lake-half', facilityId: 'demo-b4', sport: 'floorball', name: 'Puolikas sali', kind: 'hall', pricePerHour: 40, durations: [60, 90], capacity: 14, indoor: true, conditions: 'Maksuton peruutus 48 h ennen alkua.' },
  { id: 's-arena-pitch', facilityId: 'demo-b5', sport: 'football', name: '7v7-halli', kind: 'hall', pricePerHour: 90, durations: [60, 90], capacity: 18, indoor: true, conditions: 'Maksuton peruutus 48 h ennen alkua.' },
]

export const demoCoaches: Coach[] = [
  { id: 'c-anna', userId: 'u-coach-anna', name: 'Anna Virta', avatarColor: '#ec4899', headline: 'Personal trainer, voima ja liikkuvuus', intro: 'Autan aloittelijoita rakentamaan voimaharjoittelusta pysyvän tavan.', sports: ['gym', 'group_training'], specialisations: ['Voimaharjoittelu', 'Liikkuvuus', 'Aloittelijat'], qualifications: ['PT-tutkinto', 'EA1'], experienceYears: 6, languages: ['fi', 'en'], area: 'Tampere', pricePerSession: 65, sessionMin: 60, approved: true, isDemo: true },
  { id: 'c-tomi', userId: 'u-coach-tomi', name: 'Tomi Laine', avatarColor: '#7c3aed', headline: 'Padelvalmentaja, kaikki tasot', intro: 'Padelin tekniikka ja pelitaktiikka.', sports: ['padel'], specialisations: ['Tekniikka', 'Pelitilanteet', 'Juniorit'], qualifications: ['Padelohjaaja, taso 2'], experienceYears: 4, languages: ['fi', 'sv', 'en'], area: 'Tampere, Pirkkala', pricePerSession: 55, sessionMin: 60, approved: true, isDemo: true },
  { id: 'c-hanna', userId: 'u-coach-hanna', name: 'Hanna Koski', avatarColor: '#84cc16', headline: 'Tennisvalmentaja', intro: 'Yksityis- ja pienryhmätunnit.', sports: ['tennis'], specialisations: ['Yksityistunnit', 'Pienryhmät'], qualifications: ['Tennisvalmentajan tutkinto'], experienceYears: 9, languages: ['fi', 'en'], area: 'Tampere, Kangasala', pricePerSession: 60, sessionMin: 60, approved: true, isDemo: true },
  { id: 'c-juho', userId: 'u-coach-juho', name: 'Juho Salmi', avatarColor: '#16a34a', headline: 'Jalkapallon ja futsalin taitovalmentaja', intro: 'Yksilöllinen taitovalmennus.', sports: ['football', 'futsal'], specialisations: ['Pallonhallinta', 'Viimeistely', 'Maalivahdit'], qualifications: ['UEFA C -valmentajalisenssi'], experienceYears: 7, languages: ['fi'], area: 'Tampere, Nokia', pricePerSession: 45, sessionMin: 60, approved: true, isDemo: true },
  { id: 'c-maija', userId: 'u-coach-maija', name: 'Maija Heino', avatarColor: '#10b981', headline: 'Jooga- ja ryhmäliikuntaohjaaja', intro: 'Joogaa ja ryhmätunteja kaikille tasoille.', sports: ['yoga', 'group_training'], specialisations: ['Jooga', 'Venyttely', 'Ryhmätunnit'], qualifications: ['Joogaopettajakoulutus'], experienceYears: 5, languages: ['fi', 'sv', 'en'], area: 'Tampere, Ylöjärvi', pricePerSession: 40, sessionMin: 60, approved: true, isDemo: true },
]

export const demoAffiliations: Affiliation[] = [
  { id: 'af-1', coachId: 'c-anna', facilityId: 'demo-b3', status: 'approved', at: '2026-11-02T10:00:00Z' },
  { id: 'af-2', coachId: 'c-maija', facilityId: 'demo-b3', status: 'approved', at: '2026-11-05T10:00:00Z' },
  { id: 'af-3', coachId: 'c-tomi', facilityId: 'demo-b1', status: 'approved', at: '2026-10-20T10:00:00Z' },
  { id: 'af-4', coachId: 'c-juho', facilityId: 'demo-b5', status: 'pending', at: '2026-12-07T10:00:00Z' },
]

export const demoClubs: Club[] = [
  { id: 'cl-1', name: 'Pirkanmaan Koripalloseura', sports: ['basketball'], description: 'Aikuisten harrastekoripalloa.', city: 'Tampere', website: null, color: '#f97316', memberCount: 84, isDemo: true },
  { id: 'cl-2', name: 'Tampereen Juoksijat', sports: ['running', 'athletics'], description: 'Yhteislenkit joka viikko.', city: 'Tampere', website: null, color: '#f43f5e', memberCount: 132, isDemo: true },
  { id: 'cl-3', name: 'Pirkkalan Mailaseura', sports: ['padel', 'tennis', 'badminton'], description: 'Rankingtikkaat ja vapaata peliä.', city: 'Pirkkala', website: null, color: '#7c3aed', memberCount: 57, isDemo: true },
]

const day = (offset: number, h: number, m = 0) => {
  const d = new Date()
  d.setDate(d.getDate() + offset)
  d.setHours(h, m, 0, 0)
  return d.toISOString()
}

const baseGame = {
  ageMin: 18, ageMax: 99, teams: [], recurringWeekly: false, status: 'open' as const, joinRequests: [] as string[],
  visibility: 'public' as const, paymentMethod: 'free' as const, price: 0, isDemo: true, waitlist: [] as string[],
  bookingStatus: 'external' as Game['bookingStatus'],
}

const GAME_BOOKINGS: [gameId: string, serviceId: string][] = [['g-2', 's-volt-court'], ['g-3', 's-lake-hall'], ['g-5', 's-arena-pitch'], ['g-7', 's-volt-court']]

export function makeDemoGames(): Game[] {
  const upcoming: Game[] = [
    { ...baseGame, id: 'g-1', hostId: 'u-eetu', sport: 'football', title: 'Iltafutis 7v7', description: 'Rento 7v7, kaikki tervetulleita. Ota vaalea ja tumma paita.', facilityId: 'lipas-76149', start: day(0, 18), durationMin: 90, minPlayers: 10, maxPlayers: 14, skill: 3, competitiveness: 'casual', intensity: 'moderate', participants: ['u-eetu', 'u-ville', 'u-mikko', 'u-leo', 'u-joel', 'u-onni', 'u-linnea', 'u-niko', 'u-sara'] },
    { ...baseGame, id: 'g-2', hostId: 'u-aino', sport: 'padel', title: 'Padelnelinpeli, keskitaso', description: 'Kaksi pelaajaa puuttuu. Kenttä varattu.', facilityId: 'demo-b1', start: day(1, 19), durationMin: 90, minPlayers: 4, maxPlayers: 4, skill: 3, competitiveness: 'serious', intensity: 'moderate', price: 12, paymentMethod: 'in_app', participants: ['u-aino', 'u-emma'] },
    { ...baseGame, id: 'g-3', hostId: 'u-sara', sport: 'basketball', title: 'Sunnuntaikoris', description: 'Koko kenttä, järjestäjä tasaa joukkueet.', facilityId: 'demo-b4', start: day(3, 16), durationMin: 120, minPlayers: 8, maxPlayers: 10, skill: 3, competitiveness: 'competitive', intensity: 'high', price: 7, paymentMethod: 'in_app', participants: ['u-sara', 'u-onni', 'u-linnea', 'u-venla', 'u-leo', 'u-ville', 'u-joel', 'u-eetu', 'u-iida', 'u-mikko'], waitlist: ['u-niko'] },
    { ...baseGame, id: 'g-4', hostId: 'u-linnea', sport: 'floorball', title: 'Sähly aloittelijoille', description: 'Leppoisaa sählyä. Mailoja saa lainaan.', facilityId: 'lipas-89205', start: day(2, 20), durationMin: 60, minPlayers: 8, maxPlayers: 16, skill: 1, competitiveness: 'casual', intensity: 'relaxed', participants: ['u-linnea', 'u-onni', 'u-niko'], recurringWeekly: true },
    { ...baseGame, id: 'g-5', hostId: ME, sport: 'football', title: 'Torstaifutsal', description: 'Joukkueet arvotaan ennen peliä.', facilityId: 'demo-b5', start: day(4, 19), durationMin: 60, minPlayers: 8, maxPlayers: 12, skill: 3, competitiveness: 'serious', intensity: 'high', price: 8, paymentMethod: 'in_app', participants: [ME, 'u-eetu', 'u-ville', 'u-mikko', 'u-leo', 'u-joel', 'u-onni', 'u-niko', 'u-venla', 'u-sara'] },
    { ...baseGame, id: 'g-6', hostId: 'u-venla', sport: 'volleyball', title: 'Lentopallotreenit', description: 'Vain kutsutuille.', facilityId: 'lipas-79793', start: day(5, 18), durationMin: 90, minPlayers: 6, maxPlayers: 12, skill: 4, competitiveness: 'serious', intensity: 'moderate', visibility: 'private', participants: ['u-venla', 'u-sara'] },
    { ...baseGame, id: 'g-7', hostId: 'u-iida', sport: 'padel', title: 'Iidan ja Ainon padel', description: 'Nelinpeli kavereiden kesken.', facilityId: 'demo-b1', start: day(2, 17), durationMin: 60, minPlayers: 4, maxPlayers: 4, skill: 2, competitiveness: 'casual', intensity: 'relaxed', visibility: 'private', participants: ['u-iida', 'u-aino'] },
  ]
  for (const g of upcoming) {
    const link = GAME_BOOKINGS.find(([id]) => id === g.id)
    if (link) { g.bookingStatus = 'confirmed'; g.serviceId = link[1]; g.bookingId = `bk-${g.id}`; g.courtName = demoServices.find((x) => x.id === link[1])?.name }
  }
  return [...upcoming, ...makePastGames()]
}

export function makeDemoGameBookings(games: Game[]): Booking[] {
  return GAME_BOOKINGS.map(([gameId, serviceId]) => {
    const g = games.find((x) => x.id === gameId)!
    const sv = demoServices.find((x) => x.id === serviceId)!
    return {
      id: `bk-${gameId}`, userId: g.hostId, slotId: `slot|${serviceId}|${g.start}`, facilityId: g.facilityId, serviceName: `${sv.name} · ${g.title}`,
      sport: g.sport, start: g.start, durationMin: g.durationMin, participants: g.maxPlayers,
      price: priceBreakdown(priceForDuration(sv.pricePerHour, g.durationMin), DEFAULT_PLATFORM), status: 'confirmed', external: false, createdAt: day(-1, 12),
    }
  })
}

function makePastGames(): Game[] {
  type P = [id: string, daysAgo: number, hour: number, sport: SportId, facilityId: string, hostId: string, durationMin: number, players: string[], extra?: Partial<Game>]
  const rows: P[] = [
    ['p-1', 300, 19, 'football', 'demo-b5', 'u-eetu', 60, ['u-eetu', ME, 'u-ville', 'u-mikko', 'u-leo', 'u-joel', 'u-onni', 'u-niko', 'u-venla', 'u-sara']],
    ['p-2', 270, 18, 'padel', 'demo-b1', 'u-aino', 90, ['u-aino', ME, 'u-iida', 'u-emma']],
    ['p-3', 240, 20, 'floorball', 'lipas-89205', 'u-linnea', 60, ['u-linnea', ME, 'u-onni', 'u-niko', 'u-eetu', 'u-sara', 'u-mikko', 'u-joel']],
    ['p-4', 200, 18, 'football', 'lipas-76149', ME, 90, [ME, 'u-eetu', 'u-ville', 'u-leo', 'u-mikko', 'u-joel', 'u-onni', 'u-niko', 'u-linnea', 'u-venla'], { price: 5, paymentMethod: 'in_app' }],
    ['p-5', 170, 19, 'padel', 'demo-b1', ME, 90, [ME, 'u-aino', 'u-iida', 'u-leo'], { price: 12, paymentMethod: 'in_app' }],
    ['p-6', 140, 19, 'football', 'demo-b5', 'u-ville', 60, ['u-ville', ME, 'u-eetu', 'u-joel', 'u-leo', 'u-mikko', 'u-niko', 'u-onni']],
    ['p-7', 110, 20, 'floorball', 'demo-b4', ME, 90, [ME, 'u-linnea', 'u-onni', 'u-niko', 'u-eetu', 'u-ville']],
    ['p-8', 80, 17, 'padel', 'demo-b1', 'u-iida', 60, ['u-iida', ME, 'u-aino', 'u-emma']],
    ['p-9', 50, 19, 'football', 'demo-b5', 'u-eetu', 60, ['u-eetu', ME, 'u-ville', 'u-leo', 'u-joel', 'u-mikko', 'u-sara', 'u-venla', 'u-onni', 'u-niko']],
    ['p-10', 35, 16, 'basketball', 'demo-b4', 'u-sara', 120, ['u-sara', ME, 'u-onni', 'u-linnea', 'u-venla', 'u-leo', 'u-joel', 'u-eetu']],
    ['p-11', 20, 19, 'padel', 'demo-b1', 'u-aino', 90, ['u-aino', ME, 'u-emma', 'u-iida']],
    ['p-12', 12, 18, 'football', 'lipas-76149', ME, 90, [ME, 'u-eetu', 'u-ville', 'u-mikko', 'u-leo', 'u-joel', 'u-onni', 'u-niko'], { price: 5, paymentMethod: 'on_site' }],
    ['p-13', 6, 20, 'floorball', 'lipas-89205', 'u-linnea', 60, ['u-linnea', ME, 'u-onni', 'u-niko', 'u-sara', 'u-eetu']],
    ['p-14', 9, 18, 'football', 'lipas-76149', 'u-leo', 60, ['u-leo', ME, 'u-eetu'], { status: 'cancelled' }],
    ['p-15', 15, 18, 'volleyball', 'lipas-79793', 'u-venla', 90, ['u-venla', 'u-sara', 'u-helmi'], { visibility: 'private' }],
    ['p-16', 3, 19, 'padel', 'demo-b1', 'u-emma', 60, ['u-emma', 'u-aino', ME, 'u-leo'], { attendedIds: ['u-emma', 'u-aino', 'u-leo'] }],
  ]
  return rows.map(([id, daysAgo, hour, sport, facilityId, hostId, durationMin, players, extra = {}]) => {
    const start = day(-daysAgo, hour)
    const end = new Date(new Date(start).getTime() + durationMin * 60_000).toISOString()
    const demoVenue = facilityId.startsWith('demo-')
    return {
      ...baseGame, id, hostId, sport, facilityId, start, durationMin, participants: players, maxPlayers: Math.max(players.length, sport === 'padel' ? 4 : 12),
      minPlayers: sport === 'padel' ? 4 : 6, skill: 3, competitiveness: 'casual', intensity: 'moderate',
      title: sport === 'padel' ? 'Padelnelinpeli' : sport === 'football' ? 'Futis 7v7' : sport === 'floorball' ? 'Sähly' : sport === 'basketball' ? 'Koris' : 'Lentopallotreenit',
      description: '', bookingStatus: demoVenue ? 'confirmed' : 'external',
      status: 'completed', completedAt: end, attendedIds: players, ...extra,
    } as Game
  })
}

export function makeDemoEvents(): SportEvent[] {
  return [
    { id: 'e-1', organiser: { kind: 'club', id: 'cl-3' }, kind: 'tournament', title: 'Talven Padel Cup', description: 'Cup-kaavio, 8 paria.', sport: 'padel', facilityId: 'demo-b1', start: day(6, 10), durationMin: 360, capacity: 8, fee: 30, registered: [], sponsored: true, isDemo: true,
      teams: [ 'Lasiseinä', 'Verkkovelhot', 'Smassarit', 'Kulmapallo', 'Bandejaveljet', 'Lobbaajat', 'Hervannan Haukat', 'Kalevan Kärjet' ].map((name, i) => ({ id: `t${i + 1}`, name })), matches: [] },
    { id: 'e-2', organiser: { kind: 'club', id: 'cl-2' }, kind: 'group_session', title: 'Lauantain yhteislenkki', description: '8-10 km, rauhallinen vauhti.', sport: 'running', facilityId: 'lipas-76149', start: day(3, 9), durationMin: 75, capacity: 40, fee: 0, registered: ['u-helmi', 'u-aino'], teams: [], matches: [], isDemo: true },
    { id: 'e-3', organiser: { kind: 'business', id: 'b-pulse' }, kind: 'course', title: 'Kahvakuulakurssi, 4 viikkoa', description: 'Perustekniikat ja ohjelma kotiin.', sport: 'group_training', facilityId: 'demo-b3', start: day(0, 17, 30), durationMin: 60, capacity: 12, fee: 79, registered: ['u-iida'], teams: [], matches: [], isDemo: true },
    { id: 'e-4', organiser: { kind: 'club', id: 'cl-1' }, kind: 'group_session', title: 'Avoimet koriskokeilut', description: 'Kaikille avoin harjoitus aikuisille. Pallot löytyvät seuralta.', sport: 'basketball', facilityId: 'demo-b4', start: day(5, 19), durationMin: 90, capacity: 20, fee: 5, registered: ['u-leo', 'u-joel', 'u-mikko'], teams: [], matches: [], isDemo: true },
  ]
}

export function makeDemoFriendRequests(): FriendRequest[] {
  const accepted: [string, string, number][] = [
    [ME, 'u-aino', 300], ['u-eetu', ME, 280], [ME, 'u-ville', 250], ['u-iida', ME, 200],
    ['u-aino', 'u-emma', 400], ['u-aino', 'u-iida', 380], ['u-eetu', 'u-ville', 500], ['u-eetu', 'u-mikko', 320], ['u-ville', 'u-joel', 260],
    ['u-sara', 'u-venla', 210], ['u-sara', 'u-onni', 190], ['u-linnea', 'u-onni', 180], ['u-niko', 'u-linnea', 150], ['u-leo', 'u-eetu', 90], ['u-venla', 'u-helmi', 60],
  ]
  return [
    ...accepted.map(([fromId, toId, daysAgo], i): FriendRequest => ({ id: `fr-${i + 1}`, fromId, toId, status: 'accepted', createdAt: day(-daysAgo - 1, 12), respondedAt: day(-daysAgo, 12) })),
    { id: 'fr-leo', fromId: 'u-leo', toId: ME, status: 'pending', createdAt: day(0, 7) },
    { id: 'fr-emma', fromId: ME, toId: 'u-emma', status: 'pending', createdAt: day(-2, 18) },
  ]
}

export function makeDemoGameInvites(): GameInvite[] {
  return [
    { id: 'gi-1', gameId: 'g-6', fromId: 'u-venla', toId: ME, status: 'pending', sentAt: day(0, 6, 40) },
    { id: 'gi-2', gameId: 'g-1', fromId: 'u-eetu', toId: ME, status: 'pending', sentAt: day(0, 7, 50) },
    { id: 'gi-3', gameId: 'p-15', fromId: 'u-venla', toId: ME, status: 'declined', sentAt: day(-17, 12), respondedAt: day(-16, 9) },
  ]
}

export const demoSquads: Squad[] = [
  { id: 'sq-1', name: 'Torstain porukka', description: 'Viikkovuoro.', color: '#16a34a', memberIds: [ME, 'u-eetu', 'u-ville', 'u-leo'], adminIds: [ME], invitedIds: [] },
  { id: 'sq-2', name: 'Padelporukka', description: 'Padelkaverit.', color: '#7c3aed', memberIds: ['u-aino', 'u-emma', 'u-iida'], adminIds: ['u-aino'], invitedIds: [ME] },
]

export const DM_AINO = 'dm:u-aino:u-me'
export const DM_EETU = 'dm:u-eetu:u-me'

export function makeDemoThreads(): ChatThread[] {
  return [
    { id: DM_AINO, kind: 'direct', title: '', memberIds: [ME, 'u-aino'], lastRead: { [ME]: day(-1, 20), 'u-aino': day(0, 8, 5) } },
    { id: DM_EETU, kind: 'direct', title: '', memberIds: [ME, 'u-eetu'], lastRead: { [ME]: day(-1, 20), 'u-eetu': day(0, 7, 50) } },
    { id: 'th-sq-1', kind: 'squad', title: 'Torstain porukka', memberIds: [ME, 'u-eetu', 'u-ville', 'u-leo'], lastRead: { [ME]: day(-2, 12) } },
    { id: 'th-g-5', kind: 'game', title: 'Torstaifutsal', memberIds: [ME, 'u-eetu', 'u-ville', 'u-mikko', 'u-leo', 'u-joel', 'u-onni', 'u-niko', 'u-venla', 'u-sara'], lastRead: { [ME]: day(0, 8) } },
  ]
}

export function makeDemoMessages(): ChatMessage[] {
  return [
    { id: 'm0', threadId: DM_AINO, userId: ME, text: 'Hei! Oliko hyvä peli eilen?', at: day(-1, 19, 40) },
    { id: 'm1', threadId: DM_AINO, userId: 'u-aino', text: 'Moi! Lähdetkö padeliin huomenna?', at: day(0, 8, 5) },
    { id: 'm5', threadId: DM_EETU, userId: 'u-eetu', text: 'Iltafutis 7v7', at: day(0, 7, 50), kind: 'game_invite', gameId: 'g-1' },
    { id: 'm2', threadId: 'th-sq-1', userId: 'u-eetu', text: 'Torstaina taas, kuka tuo pallon?', at: day(-1, 21) },
    { id: 'm3', threadId: 'th-sq-1', userId: 'u-ville', text: 'Mä tuon!', at: day(-1, 21, 4) },
    { id: 'm4', threadId: 'th-g-5', userId: 'u-eetu', text: 'Joukkueet arvotaan paikan päällä?', at: day(0, 7, 30) },
  ]
}

export function makeDemoNotifications(): AppNotification[] {
  return [
    { id: 'n1', userId: ME, kind: 'friend_request', title: 'notif.friendRequest', body: '', actorId: 'u-leo', at: day(0, 7), read: false, link: '/friends?tab=incoming', ref: { kind: 'friend_request', id: 'fr-leo' } },
    { id: 'n2', userId: ME, kind: 'game_invite', title: 'notif.gameInvite', body: 'Lentopallotreenit', actorId: 'u-venla', at: day(0, 6, 40), read: false, link: '/games/g-6', ref: { kind: 'game_invite', id: 'gi-1' } },
    { id: 'n6', userId: ME, kind: 'game_invite', title: 'notif.gameInvite', body: 'Iltafutis 7v7', actorId: 'u-eetu', at: day(0, 7, 50), read: false, link: '/games/g-1', ref: { kind: 'game_invite', id: 'gi-2' } },
    { id: 'n3', userId: ME, kind: 'squad_invite', title: 'notif.squadInvite', body: 'Padelporukka', at: day(-1, 12), read: false, link: '/profile/squads' },
    { id: 'n4', userId: ME, kind: 'nearby_game', title: 'notif.nearbyGame', body: 'Iltafutis 7v7', at: day(-1, 9), read: true, link: '/games/g-1' },
    { id: 'n5', userId: ME, kind: 'new_slot', title: 'notif.newSlot', body: 'Volt Padel Club', at: day(-2, 15), read: true, link: '/slots' },
  ]
}

export function makeDemoApplications(): Application[] {
  const at = (d: number) => day(d, 10)
  return [
    { id: 'ap-1', kind: 'coach', applicantId: 'u-iida', status: 'submitted', isDemo: true, createdAt: at(-2), docs: [{ name: 'iida_cv.pdf', size: 182000, kind: 'cv', storage: 'private' }, { name: 'sulkapallo_valmentaja.pdf', size: 95000, kind: 'certificate', storage: 'private' }],
      data: { name: 'Iida P.', email: 'iida@example.com', sports: 'badminton', intro: 'Entinen junioripelaaja, valmennan aloittelijoita.', pitch: 'Teen sulkapallosta hauskaa ensikertalaisille.', experience: '3 vuotta', languages: 'fi, en', area: 'Tampere', price: '40 € / 60 min' },
      privateNotes: [], history: [{ at: at(-2), reviewer: 'system', status: 'submitted', note: 'Hakemus lähetetty' }] },
    { id: 'ap-2', kind: 'business', applicantId: 'u-mikko', status: 'under_review', isDemo: true, createdAt: at(-5), docs: [{ name: 'logo.png', size: 42000, kind: 'logo', storage: 'private' }],
      data: { businessName: 'Lielahden Futsal Oy', businessId: '0000000-0', email: 'hello@example.com', sports: 'futsal, football', description: 'Futsalhalli Lielahdessa.', pitch: 'Kaksi uutta sisäkenttää ja joustavia iltavuoroja.', bookingSystem: 'Oma kalenteri', website: 'https://example.com' },
      privateNotes: ['Tarkista Y-tunnus YTJ:stä ennen hyväksyntää.'], history: [
        { at: at(-5), reviewer: 'system', status: 'submitted', note: 'Hakemus lähetetty' },
        { at: at(-4), reviewer: 'Kehittäjä', status: 'under_review', note: 'Käsittely aloitettu' } ] },
    { id: 'ap-3', kind: 'club', applicantId: 'u-venla', status: 'info_requested', isDemo: true, createdAt: at(-9), docs: [],
      data: { clubName: 'Tampereen Beach Volley', email: 'club@example.com', sports: 'beach volley', description: 'Beach volleyta aikuisille.', pitch: 'Beach volleyta aikuisille ympäri vuoden.', contact: 'Venla E.' },
      privateNotes: [], history: [
        { at: at(-9), reviewer: 'system', status: 'submitted', note: 'Hakemus lähetetty' },
        { at: at(-7), reviewer: 'Kehittäjä', status: 'info_requested', note: 'Lisää yhdistysrekisterinumero.' } ] },
  ]
}

export const demoReviews: Review[] = [
  { id: 'r-1', authorId: 'u-aino', target: { kind: 'facility', id: 'demo-b1' }, rating: 5, text: 'Hyvät kentät ja valaistus.', at: day(-10, 12), bookingId: 'demo' },
  { id: 'r-2', authorId: 'u-eetu', target: { kind: 'coach', id: 'c-juho' }, rating: 4, text: 'Käytännöllisiä harjoitteita.', at: day(-14, 12), bookingId: 'demo' },
  { id: 'r-3', authorId: 'u-iida', target: { kind: 'coach', id: 'c-anna' }, rating: 5, text: 'Selkeä ohjelma.', at: day(-20, 12), bookingId: 'demo' },
]

const KUDOS: [string, string, KudosKind, number][] = [
  ['u-eetu', 'u-aino', 'fair_play', 3], ['u-sara', 'u-aino', 'good_vibes', 5], ['u-emma', 'u-aino', 'skilled', 8], ['u-leo', 'u-aino', 'fair_play', 12],
  ['u-aino', 'u-eetu', 'team_player', 2], ['u-mikko', 'u-eetu', 'on_time', 9], ['u-joel', 'u-eetu', 'team_player', 15],
  ['u-aino', ME, 'good_vibes', 4], ['u-emma', ME, 'on_time', 6], ['u-leo', ME, 'fair_play', 10], ['u-sara', ME, 'good_vibes', 20],
  ['u-aino', 'u-emma', 'skilled', 1], ['u-ville', 'u-emma', 'skilled', 7], ['u-onni', 'u-emma', 'team_player', 11],
  ['u-eetu', 'u-mikko', 'on_time', 4], ['u-iida', 'u-sara', 'good_vibes', 3], ['u-helmi', 'u-sara', 'fair_play', 14],
  ['u-niko', 'u-leo', 'skilled', 5], ['u-venla', 'u-leo', 'team_player', 9], ['u-linnea', 'u-joel', 'on_time', 6],
  ['u-joel', 'u-linnea', 'good_vibes', 8], ['u-sara', 'u-iida', 'fair_play', 2], ['u-onni', 'u-ville', 'team_player', 13],
]
export function makeDemoKudos(): Kudos[] {
  return KUDOS.map(([fromId, toId, kind, daysAgo], i) => ({ id: `k-${i}`, fromId, toId, kind, at: new Date(Date.now() - daysAgo * 86_400_000).toISOString() }))
}
