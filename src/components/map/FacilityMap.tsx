import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react'
import { MapContainer, Marker, Popup, TileLayer, useMap, useMapEvents, CircleMarker } from 'react-leaflet'
import L from 'leaflet'
import { Link } from 'react-router-dom'
import type { Facility, Game, SportEvent } from '@/types'
import { baseMap } from '@/lib/mapProvider'
import { useI18n, useIsDark } from '@/hooks'
import { openState } from '@/lib/hours'
import { TAMPERE, type LatLng } from '@/lib/geo'
import { getFacility } from '@/data'
import { FREE_TYPES } from '@/data/facilities'
import { useStore } from '@/store/useStore'
import { cn, fmtTime } from '@/lib/utils'
import { primarySport, sportSvg } from '@/lib/sportIcons'
import { sportMeta } from '@/data/sports'

const VectorBaseLayer = lazy(() => import('./VectorBaseLayer').then((m) => ({ default: m.VectorBaseLayer })))

const iconCache = new Map<string, L.DivIcon>()
export function facilityIcon(f: Facility, selected = false) {
  const state = openState(f)
  const sport = primarySport(f)
  const n = f.units?.length ?? 0
  const key = `${sport}|${state}|${f.epassi}|${selected}|${n}`
  if (iconCache.has(key)) return iconCache.get(key)!
  const color = sportMeta(sport).color
  const size = selected ? 42 : 32
  const status = state === 'unknown' ? '' : `<span style="position:absolute;right:-1px;bottom:-1px;width:10px;height:10px;border-radius:99px;background:${state === 'open' ? '#1f9d55' : '#d84a3a'};box-shadow:0 0 0 2px #fff"></span>`
  const epassi = f.epassi === true ? '<span style="position:absolute;left:-5px;top:-5px;width:15px;height:15px;border-radius:99px;background:#141414;color:#fff;font:800 9px/15px Figtree,sans-serif;text-align:center;box-shadow:0 0 0 2px #fff">E</span>' : ''
  const badge = n ? `<span style="position:absolute;right:-6px;top:-6px;min-width:17px;height:17px;padding:0 4px;border-radius:99px;background:#141414;color:#fff;font:800 10px/17px Figtree,sans-serif;text-align:center;box-shadow:0 0 0 2px #fff">${n}</span>` : ''
  const html = `<div style="position:relative;width:${size}px;height:${size}px;border-radius:99px;background:${color};box-shadow:0 0 0 2.5px #fff,0 3px 10px rgba(0,0,0,.3);display:flex;align-items:center;justify-content:center">${sportSvg(sport, Math.round(size * 0.56), '#fff', 2.2)}${status}${epassi}${badge}</div>`
  const icon = L.divIcon({ html, className: 'ludi-marker', iconSize: [size, size], iconAnchor: [size / 2, size / 2] })
  iconCache.set(key, icon)
  return icon
}

const gameIcon = L.divIcon({
  html: '<div style="width:24px;height:24px;border-radius:8px;background:#141414;box-shadow:0 0 0 2px #fff,0 2px 6px rgba(0,0,0,.3);display:flex;align-items:center;justify-content:center;color:#fff;font:800 12px/1 Figtree,sans-serif">+</div>',
  className: 'ludi-marker', iconSize: [24, 24], iconAnchor: [12, 12],
})

const MAX_MARKERS = 150
const rank = (f: Facility) => (f.isDemo ? 0 : f.units ? 1 : FREE_TYPES.has(f.type) ? 3 : f.type === 'sports_hall' || f.type === 'gym' ? 2 : 1)

function Viewport({ onChange }: { onChange: (b: L.LatLngBounds) => void }) {
  const map = useMapEvents({ moveend: () => onChange(map.getBounds().pad(0.2)) })
  useEffect(() => { onChange(map.getBounds().pad(0.2)) }, [map, onChange])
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
  const [bounds, setBounds] = useState<L.LatLngBounds | null>(null)
  const shown = useMemo(() => {
    if (!bounds) return []
    let v = facilities.filter((f) => bounds.contains([f.lat, f.lng]))
    if (v.length <= MAX_MARKERS) return v
    const top = [...v].sort((x, y) => rank(x) - rank(y)).slice(0, MAX_MARKERS)
    const sel = v.find((f) => f.id === selectedId)
    return sel && !top.includes(sel) ? [...top, sel] : top
  }, [facilities, bounds, selectedId])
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
      <Viewport onChange={setBounds} />
      {userPos && <CircleMarker center={[userPos.lat, userPos.lng]} radius={8} pathOptions={{ color: '#fff', weight: 3, fillColor: '#3b82f6', fillOpacity: 1 }} />}
      {shown.map((f) => (
        <Marker key={f.id} position={[f.lat, f.lng]} icon={facilityIcon(f, f.id === selectedId)} title={f.name} alt={f.name}
          eventHandlers={{ click: () => onSelect?.(f), keypress: () => onSelect?.(f) }} keyboard />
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
