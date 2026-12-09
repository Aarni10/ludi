import type { Facility, SportId } from '@/types'

const RADIUS_M = 250

const dist = (a: Facility, b: Facility) => {
  const dx = (a.lng - b.lng) * 111320 * Math.cos((a.lat * Math.PI) / 180)
  const dy = (a.lat - b.lat) * 110540
  return Math.hypot(dx, dy)
}
const street = (s: string | null) => (s ?? '').toLowerCase().replace(/[0-9].*$/, '').trim()
const stem = (n: string) => { const w = n.toLowerCase().split(/[\s,()/-]+/)[0]; return w.length >= 4 ? w : '' }
const firstWord = (n: string) => n.split(/[\s,()/-]+/)[0]

function linked(a: Facility, b: Facility) {
  const d = dist(a, b)
  if (d > RADIUS_M) return false
  if (a.address && a.address.toLowerCase() === b.address?.toLowerCase()) return true
  const s = stem(a.name)
  return !!s && s === stem(b.name) && (street(a.address) === street(b.address) || d < 150)
}

function mostCommon<T>(xs: T[]): T {
  const c = new Map<T, number>()
  for (const x of xs) c.set(x, (c.get(x) ?? 0) + 1)
  return [...c.entries()].sort((a, b) => b[1] - a[1])[0][0]
}

function areaName(units: Facility[]) {
  const slash = units.map((u) => u.name.split(' / ')[0]).filter((_, i) => units[i].name.includes(' / '))
  if (slash.length * 2 >= units.length) return mostCommon(slash)
  const names = units.map((u) => u.name)
  let p = names.reduce((acc, n) => { let i = 0; while (i < acc.length && acc[i].toLowerCase() === n[i]?.toLowerCase()) i++; return acc.slice(0, i) })
  if (!names.includes(p) && !names.every((n) => /[\s,(/-]/.test(n[p.length] ?? ' '))) p = p.slice(0, p.lastIndexOf(' ') + 1)
  p = p.replace(/[\s,(/-]+$/, '')
  if (p.includes(' ')) return names.includes(p) ? p : /n$/.test(p) ? `${p} liikunta-alue` : p
  const w = mostCommon(units.map((u) => firstWord(u.name)))
  if (units.filter((u) => firstWord(u.name) === w).length * 2 >= units.length && /n$/.test(w)) return `${w} liikunta-alue`
  return units[0].name
}

export function buildAreas(list: Facility[]): { areas: Facility[]; areaOf: Map<string, string> } {
  const cell = (f: Facility) => `${Math.floor(f.lat * 200)}:${Math.floor(f.lng * 100)}`
  const grid = new Map<string, number[]>()
  list.forEach((f, i) => { const k = cell(f); grid.set(k, [...(grid.get(k) ?? []), i]) })
  const par = list.map((_, i) => i)
  const find = (i: number): number => (par[i] === i ? i : (par[i] = find(par[i])))
  list.forEach((f, i) => {
    const la = Math.floor(f.lat * 200), ln = Math.floor(f.lng * 100)
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) {
      for (const j of grid.get(`${la + a}:${ln + b}`) ?? []) if (j > i && linked(f, list[j])) par[find(i)] = find(j)
    }
  })
  const groups = new Map<number, Facility[]>()
  list.forEach((f, i) => { const r = find(i); groups.set(r, [...(groups.get(r) ?? []), f]) })
  const areas: Facility[] = []
  const areaOf = new Map<string, string>()
  for (const units of groups.values()) {
    if (units.length < 2) continue
    units.sort((a, b) => Number(b.indoor) - Number(a.indoor) || a.name.localeCompare(b.name, 'fi'))
    const id = `area-${[...units].map((u) => u.source.recordId ?? u.id).sort()[0]}`
    const sportCount = new Map<SportId, number>()
    for (const u of units) for (const s of u.sports) sportCount.set(s, (sportCount.get(s) ?? 0) + 1)
    const sports = [...sportCount.entries()].sort((a, b) => b[1] - a[1]).map(([s]) => s)
    const withAddr = units.filter((u) => u.address)
    areas.push({
      id,
      name: areaName(units),
      type: 'sports_area',
      sports,
      ownership: units.some((u) => u.ownership === 'public') ? 'public' : 'private',
      ownerCategory: mostCommon(units.map((u) => u.ownerCategory)),
      address: withAddr.length ? mostCommon(withAddr.map((u) => u.address)) : null,
      postalCode: units.find((u) => u.postalCode)?.postalCode ?? null,
      city: units[0].city,
      lat: units.reduce((s, u) => s + u.lat, 0) / units.length,
      lng: units.reduce((s, u) => s + u.lng, 0) / units.length,
      website: units.find((u) => u.website)?.website ?? null,
      phone: units.find((u) => u.phone)?.phone ?? null,
      indoor: units.every((u) => u.indoor),
      isDemo: false,
      source: units[0].source,
      openingHours: null,
      epassi: null,
      priceNote: null,
      accessibility: null,
      booking: 'none',
      units,
      closedNow: units.every((u) => u.closedNow),
    })
    for (const u of units) areaOf.set(u.id, id)
  }
  const seen = new Map<string, Facility>()
  for (const a of [...areas].sort((x, y) => y.units!.length - x.units!.length)) {
    const k = `${a.name}|${a.city}`
    if (seen.has(k)) a.name = a.units!.find((u) => u.name !== a.name)?.name ?? a.name
    seen.set(k, a)
  }
  return { areas, areaOf }
}
