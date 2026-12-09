import type { Facility, FacilityType, SportId } from '@/types'

/**
 * Real sports facilities in Pirkanmaa.
 *
 * Source: LIPAS – the national sports facility register of Finland, maintained by the
 * University of Jyväskylä (https://www.lipas.fi), public API https://api.lipas.fi/v2.
 * Retrieved 2026-12-09. Fields taken from LIPAS: name, owner category, address, postal
 * code, coordinates, website and phone as recorded in the register.
 *
 * NOT included on purpose (never invented): opening hours, prices, Epassi acceptance,
 * reviews and live availability. These stay `null` until verified from the operator.
 */
const RETRIEVED = '2026-12-09'

type Row = [
  lipasId: string, name: string, type: FacilityType, sports: SportId[], ownerCategory: string,
  address: string, postalCode: string, city: string, lat: number, lng: number,
  website: string | null, phone: string | null, indoor: boolean,
]

const PUBLIC_OWNERS = new Set(['city', 'city-main-owner', 'municipal-consortium', 'state'])

const rows: Row[] = [
  // Swimming
  ['505804', 'Hervannan uimahalli', 'swimming_hall', ['swimming'], 'city', 'Torisevanraitti 7', '33720', 'Tampere', 61.4532487664996, 23.8431132519138, 'https://www.tampere.fi/kulttuuri-ja-vapaa-aika/liikunta/liikuntapaikat/uimahallit-ja-maauimala/hervannan-uimahalli.html', '040 752 9610', true],
  ['505947', 'Pyynikin uimahalli', 'swimming_hall', ['swimming'], 'city', 'Kortelahdenkatu 26', '33230', 'Tampere', 61.4980302178021, 23.7459661394345, 'https://www.tampere.fi/kulttuuri-ja-vapaa-aika/liikunta/liikuntapaikat/uimahallit-ja-maauimala/pyynikin-uimahalli.html', null, true],
  ['505972', 'Tampereen uintikeskus', 'swimming_hall', ['swimming'], 'city', 'Joukahaisenkatu 7A', '33540', 'Tampere', 61.4990968687062, 23.8054817123693, 'https://www.tampere.fi/kulttuuri-ja-vapaa-aika/liikunta/liikuntapaikat/uimahallit-ja-maauimala/uintikeskus.html', null, true],
  ['505980', 'Tesoman uimahalli', 'swimming_hall', ['swimming'], 'city', 'Tuomarinkatu 7', '33310', 'Tampere', 61.5099244757543, 23.6162110486369, 'https://www.tampere.fi/kulttuuri-ja-vapaa-aika/liikunta/liikuntapaikat/uimahallit-ja-maauimala/tesoman-uimahalli.html', null, true],
  ['602802', 'Tampereen Maauimala', 'outdoor_pool', ['swimming'], 'city', 'Joukahaisenkatu 7 B', '33540', 'Tampere', 61.49927016014247, 23.804076496888396, 'https://www.tampere.fi/kulttuuri-ja-vapaa-aika/liikunta/liikuntapaikat/uimahallit-ja-maauimala/tampereen-maauimala.html', null, false],
  ['505868', 'Kangasalan uimahalli Kuohu', 'swimming_hall', ['swimming'], 'city-main-owner', 'Kirkkojärventie 4', '36200', 'Kangasala', 61.461470898055, 24.0713752748339, 'https://www.kangasalanuimahalli.fi', '03 3640 501', true],
  ['505917', 'Nokian uimahalli', 'swimming_hall', ['swimming'], 'city', 'Välikatu 24', '37100', 'Nokia', 61.4788516837692, 23.5140880312776, 'https://www.nokiankaupunki.fi/', '+358 40 844 3955', true],
  ['505994', 'Valkeakosken uimahalli', 'swimming_hall', ['swimming'], 'city', 'Apiankatu 7', '37600', 'Valkeakoski', 61.2651895932382, 24.0368838719505, 'https://www.valkeakoski.fi', '040 335 6806', true],
  ['506005', 'Ylöjärven urheilutalon uimahalli', 'swimming_hall', ['swimming'], 'city', 'Koulutie 6', '33470', 'Ylöjärvi', 61.5514918841329, 23.59130174369201, 'https://www.ylojarvi.fi/', '040 133 1482', true],
  ['614616', 'Vesimaailma Louhi', 'swimming_hall', ['swimming'], 'city-main-owner', 'Ideaparkinkatu 4', '37570', 'Lempäälä', 61.36371508097331, 23.79530464414054, 'https://vesimaailmalouhi.fi/', '050 536 3740', true],
  // Ice
  ['89868', 'Hakametsän jäähalli', 'ice_rink', ['ice_hockey', 'ice_skating'], 'city', 'Keltinkatu 2', '33530', 'Tampere', 61.495896954929, 23.8241614974419, 'https://www.tampere.fi/liikunta/liikuntapaikat/jaahallit', '03 5653 4300', true],
  ['89881', 'Hervannan jäähalli', 'ice_rink', ['ice_hockey', 'ice_skating'], 'city', 'Ruovedenkatu 1', '33720', 'Tampere', 61.4547281926113, 23.8370667563576, 'https://www.tampere.fi/liikunta/liikuntapaikat/jaahallit', '03 5653 4300', true],
  ['529628', 'Tesoman jäähalli', 'ice_rink', ['ice_hockey', 'ice_skating'], 'city', 'Tuomarinkatu 7', '33310', 'Tampere', 61.5106062357947, 23.6151151894701, 'https://www.tampere.fi/liikunta/liikuntapaikat/jaahallit', '03 5653 4300', true],
  ['608095', 'Nokia Arena', 'multi_arena', ['ice_hockey'], 'company-ltd', 'Kansikatu 3', '33100', 'Tampere', 61.49352337881735, 23.77408045868773, 'https://www.nokiaarena.fi', null, true],
  ['89773', 'Sentteri', 'ice_rink', ['ice_hockey', 'ice_skating'], 'company-ltd', 'Santaharjuntie 40', '33710', 'Tampere', 61.4734931333127, 23.8677120195898, 'https://www.sentteritampere.fi', '040 723 9249', true],
  // Padel
  ['609927', 'Padel Tampere / Hervanta', 'padel_hall', ['padel'], 'company-ltd', 'Väkipyöränkatu 8', '33720', 'Tampere', 61.45775521759323, 23.859369495000184, 'https://padeltampere.fi/klubit/hervanta/', '010 508 5610', true],
  ['607439', 'Padel Tampere / Linnainmaa', 'padel_hall', ['padel'], 'company-ltd', 'Korpikodinkatu 3', '33580', 'Tampere', 61.49560923202244, 23.893161308606512, 'https://padeltampere.fi/klubit/linnainmaa/', '010 508 5610', true],
  ['607440', 'Padel Tampere / Lielahti', 'padel_hall', ['padel'], 'company-ltd', 'Suokorvenkatu 2', '33400', 'Tampere', 61.524476992814286, 23.65477018869281, 'https://padeltampere.fi/klubit/lielahti/', '010 508 5610', true],
  ['607443', 'Padel Tampere / Linnakallio', 'padel_hall', ['padel'], 'company-ltd', 'Autokeskuksentie 12', '33960', 'Pirkkala', 61.45096206710644, 23.688458488895385, 'https://padeltampere.fi/klubit/linnakallio/', '010 508 5610', true],
  ['607407', 'Padel Factory', 'padel_hall', ['padel'], 'company-ltd', 'Vestonkulma 2', '33580', 'Tampere', 61.482141027988966, 23.907724404092594, 'https://www.padelfactory.fi/', '040 220 7981', true],
  ['607774', 'Padel West', 'padel_hall', ['padel'], 'company-ltd', 'Teerivuorenkatu 14', '33300', 'Tampere', 61.50241841209818, 23.620489080753497, 'https://padelwest.fi/', '040 865 5217', true],
  ['607321', 'PDL Center Ideapark', 'padel_hall', ['padel'], 'company-ltd', 'Ideaparkinkatu 4', '37550', 'Lempäälä', 61.365549037912004, 23.79928918153661, 'https://pdlcenter.fi/center/ideapark/', '0449 307 246', true],
  ['607513', 'Padel Nokia', 'padel_hall', ['padel'], 'company-ltd', 'Hallitie 11', '37140', 'Nokia', 61.471141745817896, 23.467709298864136, 'https://padelnokia.fi/', '050 5055 876', true],
  ['609700', 'Lentolan Padel', 'padel_hall', ['padel'], 'company-ltd', 'Lentolantie 13', '36220', 'Kangasala', 61.47590993383117, 23.983193898163652, 'https://lentolanpadel.fi/', '044 975 4507', true],
  // Racket sports
  ['89279', 'Tampereen Tenniskeskus', 'racket_centre', ['tennis', 'padel', 'badminton', 'squash', 'floorball'], 'company-ltd', 'Toimelankatu 8', '33560', 'Tampere', 61.5083549493905, 23.8450643929375, 'https://www.tampereentenniskeskus.fi/', '03 3138 4300', true],
  ['522607', 'Näsihalli', 'tennis', ['tennis'], 'company-ltd', 'Pirkankatu 30', '33230', 'Tampere', 61.4989191284406, 23.7302622254591, 'https://nasihalli.fi/', null, true],
  ['522608', 'Pyynikin tenniskentät', 'tennis', ['tennis'], 'company-ltd', 'Jalkasaarentie 6', '33230', 'Tampere', 61.49220710930684, 23.732070755387888, 'https://www.pyynikkitennis.fi/', null, false],
  ['88250', 'Kaupin tenniskentät', 'tennis', ['tennis'], 'city', 'Kuntokatu 5', '33520', 'Tampere', 61.5082245624868, 23.8078376724216, 'https://www.tampere.fi/liikunta', '03 5653 4300', false],
  ['89277', 'Kangasalan tennishalli', 'tennis', ['tennis'], 'company-ltd', 'Finnentie 41', '36200', 'Kangasala', 61.4639082884238, 24.0451259116677, 'https://www.kangasalantennispuisto.fi/', '040 776 1921', true],
  ['508517', 'Raholan Sulkis', 'racket_centre', ['badminton'], 'company-ltd', 'Teerivuorenkatu 14', '33300', 'Tampere', 61.5022009658828, 23.6208565175091, 'https://www.raholansulkis.fi/', '050 505 3335', true],
  ['519607', 'Nokian Liikuntakeskus', 'racket_centre', ['badminton', 'squash', 'floorball'], 'company-ltd', 'Ilkantie 18', '37150', 'Nokia', 61.4907890792186, 23.5283369034308, 'https://www.nokianliikuntakeskus.fi/', '040 965 5206', true],
  ['508529', 'Ylöjärven Liikuntakeskus', 'racket_centre', ['badminton', 'floorball'], 'company-ltd', 'Elotie 14', '33470', 'Ylöjärvi', 61.5574290024492, 23.5796262001347, 'https://www.ylojarvenliikuntakeskus.fi', '03 348 6441', true],
  // Halls and arenas
  ['79793', 'Pyynikin palloiluhalli', 'sports_hall', ['basketball', 'volleyball', 'floorball', 'futsal'], 'city', 'Ammattikoulunkatu 20', '33230', 'Tampere', 61.4975474368731, 23.7338789886703, 'https://www.tampere.fi/kulttuuri-ja-vapaa-aika/liikunta/liikuntapaikat/pyynikin-palloiluhalli.html', '03 5653 4300', true],
  ['522571', 'Tesoman palloiluhalli', 'sports_hall', ['basketball', 'volleyball', 'floorball', 'futsal'], 'city', 'Tesoman valtatie 46', '33310', 'Tampere', 61.5085136496175, 23.6274816472255, 'https://www.tampere.fi/kulttuuri-ja-vapaa-aika/liikunta/liikuntapaikat/tesoman-palloiluhalli.html', null, true],
  ['88936', 'Ikurin liikuntahalli', 'sports_hall', ['gymnastics'], 'city', 'Tesomankatu 33', '33310', 'Tampere', 61.5029935928147, 23.5988652342945, 'https://www.tampere.fi/kulttuuri-ja-vapaa-aika/liikunta/liikuntapaikat/ikurin-liikuntahalli.html', '040 801 6357', true],
  ['89037', 'Tampereen Messu- ja Urheilukeskus', 'multi_arena', ['football', 'floorball', 'basketball', 'athletics'], 'company-ltd', 'Ilmailunkatu 20', '33900', 'Tampere', 61.4641151473293, 23.7323505621921, 'https://messujaurheilukeskus.fi/', '0207 701 260', true],
  ['605616', 'Kauppi Sports Center', 'sports_hall', ['basketball', 'floorball', 'volleyball'], 'company-ltd', 'Kuntokatu 17', '33520', 'Tampere', 61.508359247915244, 23.807853852927423, 'https://kauppisportscenter.fi/', '050 390 5000', true],
  ['521312', 'Tamppi Areena', 'sports_hall', ['basketball', 'volleyball', 'floorball', 'gym', 'climbing'], 'company-ltd', 'Korkeakoulunkatu 12', '33720', 'Tampere', 61.4497878327222, 23.862190071774, 'https://sites.tuni.fi/sportuni/liikuntakeskukset/hervanta/', '050 461 9760', true],
  ['89205', 'Spiral-halli', 'sports_hall', ['floorball'], 'company-ltd', 'Juvankatu 16', '33710', 'Tampere', 61.473077603572, 23.8700963821497, 'https://spiraltampere.fi/', '03 356 1733', true],
  ['514831', 'Beach Halli Finland', 'beach_hall', ['beach_volley'], 'company-ltd', 'Vestonkulma 1', '33580', 'Tampere', 61.4824160705259, 23.9090011780469, 'https://www.beach-halli.fi', '050 462 7186', true],
  ['603285', 'Ylöjärven Ilves Areena', 'multi_arena', ['football', 'floorball'], 'company-ltd', 'Ulkoilijantie 3', '33480', 'Ylöjärvi', 61.556076014825, 23.58439378983001, 'https://www.ylojarvenurheiluhallit.fi/', null, true],
  // Climbing
  ['510805', 'Tampereen kiipeilykeskus Nekala', 'climbing', ['climbing'], 'company-ltd', 'Mäntyhaantie 2b', '33800', 'Tampere', 61.4806401911901, 23.7842298932258, 'https://www.tampereenkiipeilykeskus.fi', '010 420 4422', true],
  ['603068', 'Tampereen kiipeilykeskus Lielahti', 'climbing', ['climbing'], 'company-ltd', 'Harjuntausta 4', '33400', 'Tampere', 61.51489389147687, 23.67131494577741, 'https://www.tampereenkiipeilykeskus.fi/', '010 420 4421', true],
  // Outdoor fields and stadiums
  ['522417', 'Tampereen stadion (Ratina)', 'stadium', ['football', 'athletics'], 'city', 'Ratinan rantatie 1', '33100', 'Tampere', 61.492792, 23.764548, 'https://www.tampere.fi/kulttuuri-ja-vapaa-aika/liikunta.html', '040 575 6840', false],
  ['613331', 'Tammelan stadion', 'stadium', ['football'], 'city', 'Tammelankatu 25', '33500', 'Tampere', 61.50033268282081, 23.78537412637055, 'https://www.tampere.fi/liikunta/liikuntapaikat/tammelan-stadion', null, false],
  ['87613', 'Kaupin pesäpallostadion', 'stadium', ['pesapallo'], 'city', 'Kuntokatu 5', '33520', 'Tampere', 61.5086617106807, 23.8113147996539, 'https://www.tampere.fi/liikunta', '03 5653 4300', false],
  ['76149', 'Hervannan keskusurheilukenttä', 'athletics_field', ['athletics', 'football', 'running'], 'city', 'Lindforsinkatu 15', '33720', 'Tampere', 61.4492130705854, 23.8387310344211, 'https://www.tampere.fi/liikunta', '040 753 0694', false],
]

export const realFacilities: Facility[] = rows.map(
  ([lipasId, name, type, sports, ownerCategory, address, postalCode, city, lat, lng, website, phone, indoor]) => ({
    id: `lipas-${lipasId}`,
    name,
    type,
    sports,
    ownership: PUBLIC_OWNERS.has(ownerCategory) ? 'public' : 'private',
    ownerCategory,
    address,
    postalCode,
    city,
    lat,
    lng,
    website,
    phone,
    indoor,
    isDemo: false,
    source: { name: 'LIPAS', url: `https://api.lipas.fi/v2/sports-sites/${lipasId}`, retrieved: RETRIEVED, recordId: lipasId },
    openingHours: null,
    epassi: null,
    priceNote: null,
    accessibility: null,
    booking: website ? 'external' : 'none',
  }),
)
