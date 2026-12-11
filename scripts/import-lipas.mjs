import { readFileSync, writeFileSync } from 'node:fs'

const CITY_CODES = ['020', '108', '143', '177', '211', '250', '418', '508', '536', '562', '581', '604', '619', '635', '702', '790', '837', '887', '908', '922', '936', '980']

const HALL = ['floorball', 'basketball', 'volleyball', 'badminton', 'futsal']
const TYPES = {
  1110: ['court', ['football', 'athletics'], false],
  1120: ['court', ['football', 'basketball'], false],
  1130: ['outdoor_gym', ['gym'], false],
  1210: ['athletics_field', ['athletics', 'running'], false],
  1220: ['athletics_field', ['athletics', 'football', 'running'], false],
  1310: ['court', ['basketball'], false],
  1320: ['court', ['volleyball'], false],
  1330: ['court', ['beach_volley'], false],
  1340: ['ball_field', ['football'], false],
  1360: ['ball_field', ['pesapallo'], false],
  1370: ['tennis', ['tennis'], false],
  1390: ['padel_hall', ['padel'], false],
  1510: ['outdoor_rink', ['ice_hockey', 'ice_skating'], false],
  1520: ['outdoor_rink', ['ice_skating'], false],
  1530: ['outdoor_rink', ['ice_hockey', 'ice_skating'], false],
  1550: ['outdoor_rink', ['ice_skating'], false],
  2110: ['gym', ['gym', 'group_training'], true],
  2120: ['gym', ['gym'], true],
  2130: ['gym', ['gym'], true],
  2140: ['sports_hall', ['group_training'], true],
  2150: ['sports_hall', HALL, true],
  2210: ['sports_hall', HALL, true],
  2220: ['multi_arena', HALL, true],
  2230: ['football_hall', ['football', 'futsal'], true],
  2240: ['sports_hall', ['floorball'], true],
  2260: ['racket_centre', ['badminton'], true],
  2270: ['racket_centre', ['squash'], true],
  2280: ['tennis', ['tennis'], true],
  2295: ['padel_hall', ['padel'], true],
  2310: ['athletics_field', ['athletics'], true],
  2320: ['sports_hall', ['gymnastics'], true],
  2350: ['gym', ['group_training', 'yoga'], true],
  2370: ['climbing', ['climbing'], true],
  2510: ['ice_rink', ['ice_hockey', 'ice_skating'], true],
  2520: ['ice_rink', ['ice_hockey', 'ice_skating'], true],
  3110: ['swimming_hall', ['swimming'], true],
  3120: ['swimming_hall', ['swimming'], true],
  3130: ['swimming_hall', ['swimming'], true],
  3210: ['outdoor_pool', ['swimming'], false],
  3220: ['beach', ['swimming'], false],
  4401: ['trail', ['running'], false],
  4710: ['climbing', ['climbing'], false],
  4720: ['climbing', ['climbing'], false],
}

const WINTER_TYPES = new Set([1510, 1520, 1530, 1550])
const SUMMER_TYPES = new Set([1330, 1370, 1390, 3210, 3220])
const RINK_TYPES = new Set([1510, 1520, 1530])
const FIELD_TYPES = new Set([1120, 1310, 1320, 1340, 1360])

function season(s) {
  const code = s.type['type-code']
  const c = (s.comment ?? '').toLowerCase()
  if (FIELD_TYPES.has(code) && /jäädyt|talvisin (luistelu|jää|kaukalo)|talvella (kentällä )?(jää|luistelu|kaukalo)|talvisin luistelukenttä/.test(c)) return 'F'
  if (RINK_TYPES.has(code) && /kesällä|kesäisin/.test(c) && /kenttä|jalkapallo|pesäpallo/.test(c)) return 'R'
  if (/vain talvi|talvikäytössä|vain talvikäyt/.test(c)) return 'W'
  if (/vain kesä|kesällä käytössä|vain kesäkäyt/.test(c)) return 'S'
  if (WINTER_TYPES.has(code)) return 'W'
  if (SUMMER_TYPES.has(code)) return 'S'
  return ''
}

const MIN_AREA = { 1120: 4000, 1310: 390, 1340: 4000, 1520: 3000, 1530: 1200 }

function area(p) {
  return p['area-m2'] ?? (p['field-length-m'] ?? 0) * (p['field-width-m'] ?? 0)
}

function bigEnough(s) {
  const code = s.type['type-code']
  const p = s.properties ?? {}
  if (MIN_AREA[code] && area(p) < MIN_AREA[code]) return false
  if (code === 1340) return (p['surface-material'] ?? []).some((m) => /turf|grass/.test(m))
  if (code === 1310) return !/yhden|mini|pieni/i.test(p['basketball-field-type'] ?? '')
  return true
}

const PRO_ONLY = /Ratinan stadion|Tampereen stadion|Tammelan stadion|Monitoimiareena|Nokia Arena|messukeskuksen A-halli/i

const CITY = { '020': 'Akaa', '108': 'Hämeenkyrö', '143': 'Ikaalinen', '177': 'Juupajoki', '211': 'Kangasala', '250': 'Kihniö', '418': 'Lempäälä', '508': 'Mänttä-Vilppula', '536': 'Nokia', '562': 'Orivesi', '581': 'Parkano', '604': 'Pirkkala', '619': 'Punkalaidun', '635': 'Pälkäne', '702': 'Ruovesi', '790': 'Sastamala', '837': 'Tampere', '887': 'Urjala', '908': 'Valkeakoski', '922': 'Vesilahti', '936': 'Virrat', '980': 'Ylöjärvi' }

async function download() {
  const all = []
  for (const c of CITY_CODES) {
    for (let page = 1; ; page++) {
      const r = await (await fetch(`https://api.lipas.fi/v2/sports-sites?city-codes=${c}&statuses=active&page-size=100&page=${page}`)).json()
      all.push(...r.items)
      if (page >= r.pagination['total-pages']) break
    }
  }
  return all
}

function point(s) {
  for (const f of s.location.geometries.features) {
    const g = f.geometry
    if (g.type === 'Point') return g.coordinates
    if (g.type === 'LineString') return g.coordinates[0]
    if (g.type === 'Polygon') return g.coordinates[0][0]
  }
  return null
}

const sites = process.argv[2] ? JSON.parse(readFileSync(process.argv[2], 'utf8')) : await download()
const rows = []
for (const s of sites) {
  const m = TYPES[s.type['type-code']]
  if (!m || s.status !== 'active' || PRO_ONLY.test(s.name) || !bigEnough(s)) continue
  const p = point(s)
  if (!p) continue
  const code = String(s.location.city['city-code']).padStart(3, '0')
  rows.push([String(s['lipas-id']), s.name.trim(), m[0], m[1], s.owner ?? 'unknown', s.location.address ?? null, s.location['postal-code'] ?? null, CITY[code] ?? s.location['postal-office'] ?? '', +p[1].toFixed(6), +p[0].toFixed(6), s.www ?? null, s['phone-number'] ?? null, m[2], season(s), s.type['type-code']])
}
const near = (a, b) => Math.hypot((a[9] - b[9]) * 111320 * Math.cos((a[8] * Math.PI) / 180), (a[8] - b[8]) * 110540)
const rinks = rows.filter((r) => RINK_TYPES.has(r[14]))
for (const r of rows) {
  if (FIELD_TYPES.has(r[14]) && !r[13] && rinks.some((k) => near(r, k) < 45)) r[13] = 'H'
}
const fields = rows.filter((r) => r[13] === 'H')
for (const r of rinks) if (r[13] === 'W' && fields.some((k) => near(r, k) < 45)) r[13] = 'WH'
for (const r of rows) r.pop()
rows.sort((a, b) => a[7].localeCompare(b[7], 'fi') || a[1].localeCompare(b[1], 'fi'))
writeFileSync(new URL('../src/data/lipas-pirkanmaa.json', import.meta.url), '[\n' + rows.map((r) => JSON.stringify(r)).join(',\n') + '\n]\n')
console.log(`Wrote ${rows.length} facilities`)
