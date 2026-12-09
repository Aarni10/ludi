import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react'
import { MapContainer, Marker, Popup, TileLayer, useMap, useMapEvents, CircleMarker } from 'react-leaflet'
import L from 'leaflet'
import { Link } from 'react-router-dom'
import type { Facility, Game, SportEvent } from '@/types'
import { baseMap } from '@/lib/mapProvider'
import { useI18n, useIsDark } from '@/hooks'
import { TAMPERE, type LatLng } from '@/lib/geo'
import { getFacility } from '@/data'
import { primarySport, sportSvg } from '@/lib/sportIcons'
import { useStore } from '@/store/useStore'
import { cn, fmtTime } from '@/lib/utils'

const VectorBaseLayer = lazy(() => import('./VectorBaseLayer').then((m) => ({ default: m.VectorBaseLayer })))

export const PUBLIC_FILL = '#ffffff'
export const PRIVATE_FILL = '#c99a06'
export const CLOSED_FILL = '#d0392b'

const iconCache = new Map<string, L.DivIcon>()
export function facilityIcon(f: Facility, selected = false) {
  const n = f.units?.length ?? 0
  const sport = primarySport(f)
  const priv = f.ownership === 'private'
  const indoor = f.units ? f.units.every((u) => u.indoor) : f.indoor
  const closed = !!f.closedNow
  const key = `${sport}|${priv}|${indoor}|${selected}|${n}|${closed}`
  if (iconCache.has(key)) return iconCache.get(key)!
  const size = selected ? 40 : 30
  const fill = closed ? CLOSED_FILL : priv ? PRIVATE_FILL : PUBLIC_FILL
  const fg = closed ? '#ffffff' : '#141414'
  const radius = indoor ? Math.round(size * 0.28) + 'px' : '99px'
  const ring = selected ? `0 0 0 3px #fff,0 0 0 5px ${PRIVATE_FILL}` : priv || closed ? '0 0 0 2px #fff' : '0 0 0 2px rgba(20,20,20,.12)'
  const badge = n ? `<span style="position:absolute;right:-7px;top:-7px;min-width:17px;height:17px;padding:0 4px;border-radius:99px;background:#fff;color:#141414;font:800 10px/17px Figtree,sans-serif;text-align:center;box-shadow:0 1px 4px rgba(0,0,0,.35)">${n}</span>` : ''
  const html = `<div style="position:relative;width:${size}px;height:${size}px;border-radius:${radius};background:${fill};box-shadow:${ring},0 3px 8px rgba(0,0,0,.3);display:flex;align-items:center;justify-content:center">${sportSvg(sport, Math.round(size * 0.56), fg, 2.1)}${badge}</div>`
  const icon = L.divIcon({ html, className: 'ludi-marker', iconSize: [size, size], iconAnchor: [size / 2, size / 2] })
  iconCache.set(key, icon)
  return icon
}

const clusterCache = new Map<number, L.DivIcon>()
function clusterIcon(n: number) {
  if (clusterCache.has(n)) return clusterCache.get(n)!
  const size = n < 10 ? 34 : n < 50 ? 40 : 48
  const html = `<div style="width:${size}px;height:${size}px;border-radius:99px;background:#fff;color:#141414;box-shadow:0 0 0 3px ${PRIVATE_FILL},0 0 0 7px rgba(201,154,6,.25),0 3px 10px rgba(0,0,0,.3);display:flex;align-items:center;justify-content:center;font:800 13px/1 Figtree,sans-serif">${n}</div>`
  const icon = L.divIcon({ html, className: 'ludi-marker', iconSize: [size, size], iconAnchor: [size / 2, size / 2] })
  clusterCache.set(n, icon)
  return icon
}

const gameIcon = L.divIcon({
  html: '<div style="width:24px;height:24px;border-radius:8px;background:#c99a06;box-shadow:0 0 0 2px #fff,0 2px 6px rgba(0,0,0,.3);display:flex;align-items:center;justify-content:center;color:#141414;font:800 12px/1 Figtree,sans-serif">+</div>',
  className: 'ludi-marker', iconSize: [24, 24], iconAnchor: [12, 12],
})

const CLUSTER_PX = 72
const CLUSTER_BELOW_ZOOM = 15
const TOWN_BELOW_ZOOM = 11
const EXPAND_AREAS_ZOOM = 16

const townCache = new Map<string, L.DivIcon>()
function townIcon(name: string, n: number) {
  const key = `${name}|${n}`
  if (townCache.has(key)) return townCache.get(key)!
  const html = `<div style="display:inline-flex;align-items:center;gap:6px;white-space:nowrap;transform:translate(-50%,-50%);padding:5px 10px 5px 5px;border-radius:99px;background:#fff;color:#141414;box-shadow:0 0 0 2px ${PRIVATE_FILL},0 3px 10px rgba(0,0,0,.3);font:700 12px/1 Figtree,sans-serif"><span style="min-width:22px;height:22px;padding:0 5px;border-radius:99px;background:${PRIVATE_FILL};display:inline-flex;align-items:center;justify-content:center;font-weight:800;font-size:11px">${n}</span>${name}</div>`
  const icon = L.divIcon({ html, className: 'ludi-marker', iconSize: [0, 0], iconAnchor: [0, 0] })
  townCache.set(key, icon)
  return icon
}

type View = { bounds: L.LatLngBounds; zoom: number; map: L.Map }
type Item = { kind: 'one'; f: Facility } | { kind: 'many'; id: string; lat: number; lng: number; n: number } | { kind: 'town'; id: string; name: string; lat: number; lng: number; n: number }

function Viewport({ onChange }: { onChange: (v: View) => void }) {
  const map = useMapEvents({ moveend: () => onChange({ bounds: map.getBounds().pad(0.2), zoom: map.getZoom(), map }) })
  useEffect(() => { onChange({ bounds: map.getBounds().pad(0.2), zoom: map.getZoom(), map }) }, [map, onChange])
  return null
}

function Recenter({ center }: { center: LatLng | null }) {
  const map = useMap()
  useEffect(() => { if (center) map.flyTo([center.lat, center.lng], Math.max(map.getZoom(), 13), { duration: 0.8 }) }, [center, map])
  return null
}

export function FacilityMap({ facilities, games = [], events = [], userPos, focus, onSelect, selectedId }: {
  facilities: Facility[]; games?: Game[]; events?: SportEvent[]; userPos: LatLng | null; focus: LatLng | null
  onSelect?: (f: Facility) => void; selectedId?: string | null
}) {
  const dark = useIsDark()
  const { t, lang } = useI18n()
  const mapLook = useStore((s) => s.mapLook)
  const darkMap = dark && mapLook === 'theme'
  const base = useMemo(() => baseMap(darkMap), [darkMap])
  const [tilesOk, setTilesOk] = useState(true)
  const onStatus = useCallback((ok: boolean) => setTilesOk(ok), [])
  const [view, setView] = useState<View | null>(null)
  const items = useMemo<Item[]>(() => {
    if (!view) return []
    const count = (f: Facility) => f.units?.length ?? 1
    if (view.zoom < TOWN_BELOW_ZOOM) {
      const towns = new Map<string, Facility[]>()
      for (const f of facilities) towns.set(f.city, [...(towns.get(f.city) ?? []), f])
      const all = [...towns].map(([name, fs]) => ({ kind: 'town' as const, id: `town-${name}`, name, n: fs.reduce((a, x) => a + count(x), 0), lat: fs.reduce((a, x) => a + x.lat, 0) / fs.length, lng: fs.reduce((a, x) => a + x.lng, 0) / fs.length }))
        .sort((a, b) => b.n - a.n)
      const placed: (typeof all[number] & { p: L.Point })[] = []
      for (const tw of all) {
        const p = view.map.project([tw.lat, tw.lng], view.zoom)
        const hit = placed.find((x) => Math.abs(x.p.x - p.x) < 110 && Math.abs(x.p.y - p.y) < 34)
        if (hit) hit.n += tw.n
        else placed.push({ ...tw, p })
      }
      return placed.map(({ p: _p, ...tw }) => tw)
    }
    const expanded = view.zoom >= EXPAND_AREAS_ZOOM ? facilities.flatMap((f) => f.units ?? [f]) : facilities
    const inView = expanded.filter((f) => view.bounds.contains([f.lat, f.lng]))
    if (view.zoom >= CLUSTER_BELOW_ZOOM || inView.length < 40) return inView.map((f) => ({ kind: 'one', f }))
    const cells = new Map<string, Facility[]>()
    for (const f of inView) {
      if (f.id === selectedId) continue
      const p = view.map.project([f.lat, f.lng], view.zoom)
      const k = `${Math.floor(p.x / CLUSTER_PX)}:${Math.floor(p.y / CLUSTER_PX)}`
      cells.set(k, [...(cells.get(k) ?? []), f])
    }
    const out: Item[] = []
    for (const [k, fs] of cells) {
      if (fs.length === 1) out.push({ kind: 'one', f: fs[0] })
      else out.push({ kind: 'many', id: k, n: fs.reduce((a, x) => a + count(x), 0), lat: fs.reduce((a, x) => a + x.lat, 0) / fs.length, lng: fs.reduce((a, x) => a + x.lng, 0) / fs.length })
    }
    const sel = inView.find((f) => f.id === selectedId)
    if (sel) out.push({ kind: 'one', f: sel })
    return out
  }, [facilities, view, selectedId])
  return (
    <div className="relative h-full w-full">
    {!tilesOk && (
      <p role="status" className="pointer-events-none absolute left-1/2 top-1/2 z-[810] w-[min(86%,340px)] -translate-x-1/2 -translate-y-1/2 rounded-2xl bg-surface/95 px-4 py-3 text-center text-sm font-medium text-ink shadow-lg">
        {t('map.tilesFailed')}
      </p>
    )}
    <MapContainer center={[TAMPERE.lat, TAMPERE.lng]} zoom={12} maxZoom={19} className={cn('ludi-map h-full w-full', !darkMap && 'ludi-map-bright')} zoomControl={false} attributionControl>
      {base.kind === 'vector'
        ? <Suspense fallback={null}><VectorBaseLayer style={base.style} attribution={base.attribution} dark={darkMap} onStatus={onStatus} /></Suspense>
        : <TileLayer url={base.url} attribution={base.attribution} maxZoom={base.maxZoom} tileSize={base.tileSize ?? 256} zoomOffset={base.zoomOffset ?? 0} className={darkMap ? 'ludi-raster-tiles ludi-raster-dark' : 'ludi-raster-tiles'} />}
      <Recenter center={focus} />
      <Viewport onChange={setView} />
      {userPos && <CircleMarker center={[userPos.lat, userPos.lng]} radius={8} pathOptions={{ color: '#fff', weight: 3, fillColor: '#3b82f6', fillOpacity: 1 }} />}
      {items.map((it) => it.kind === 'town' ? (
        <Marker key={it.id} position={[it.lat, it.lng]} icon={townIcon(it.name, it.n)} title={t('map.clusterTitle', { n: it.n })}
          eventHandlers={{ click: () => view?.map.flyTo([it.lat, it.lng], 13, { duration: 0.7 }) }} />
      ) : it.kind === 'one' ? (
        <Marker key={it.f.id} position={[it.f.lat, it.f.lng]} icon={facilityIcon(it.f, it.f.id === selectedId)} title={it.f.name} alt={it.f.name}
          eventHandlers={{ click: () => onSelect?.(it.f), keypress: () => onSelect?.(it.f) }} keyboard zIndexOffset={it.f.id === selectedId ? 1000 : 0} />
      ) : (
        <Marker key={it.id} position={[it.lat, it.lng]} icon={clusterIcon(it.n)} title={t('map.clusterTitle', { n: it.n })}
          eventHandlers={{ click: () => view?.map.flyTo([it.lat, it.lng], Math.min(view.zoom + 2, CLUSTER_BELOW_ZOOM), { duration: 0.6 }) }} />
      ))}
      {[...games.map((g) => ({ id: g.id, title: g.title, start: g.start, facilityId: g.facilityId, link: `/games/${g.id}` })),
        ...events.map((e) => ({ id: e.id, title: e.title, start: e.start, facilityId: e.facilityId, link: `/events/${e.id}` }))].map((item) => {
        const f = getFacility(item.facilityId)
        if (!f) return null
        return (
          <Marker key={item.id} position={[f.lat + 0.0012, f.lng + 0.0018]} icon={gameIcon} title={item.title}>
            <Popup>
              <div className="text-sm">
                <p className="font-semibold">{item.title}</p>
                <p className="text-xs opacity-70">{f.name} · {fmtTime(item.start, lang)}</p>
                <Link to={item.link} className="mt-1 inline-block text-xs font-semibold text-[var(--c-primary)]">{t('common.details')}</Link>
              </div>
            </Popup>
          </Marker>
        )
      })}
    </MapContainer>
    </div>
  )
}
