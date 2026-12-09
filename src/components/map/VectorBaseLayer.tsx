import { useEffect } from 'react'
import { useMap } from 'react-leaflet'
import { setWorkerUrl, type StyleSpecification } from 'maplibre-gl'
import { maplibreGL } from '@maplibre/maplibre-gl-leaflet'
import 'maplibre-gl/dist/maplibre-gl.css'

import workerSource from 'maplibre-gl/dist/maplibre-gl-worker.mjs?raw'
import { enhanceStyle } from '@/lib/mapReadability'

let workerReady = false
function ensureWorker() {
  if (workerReady) return
  workerReady = true
  setWorkerUrl(URL.createObjectURL(new Blob([workerSource], { type: 'text/javascript' })))
}

const EMPTY: StyleSpecification = { version: 8, sources: {}, layers: [] }

export function VectorBaseLayer({ style, attribution, dark = false, onStatus }: {
  style: string; attribution?: string; dark?: boolean; onStatus?: (ok: boolean) => void
}) {
  const map = useMap()
  useEffect(() => {
    ensureWorker()
    const layer = maplibreGL({ style: EMPTY, attributionControl: attribution ? { customAttribution: attribution } : undefined })
    layer.addTo(map)
    const gl = layer.getMaplibreMap()
    gl.setStyle(style, { diff: false, transformStyle: (_prev, next) => enhanceStyle(next, dark) })
    const onError = () => onStatus?.(false)
    const onData = (e: { dataType?: string; tile?: unknown }) => { if (e.dataType === 'source' && e.tile) onStatus?.(true) }
    gl.on('error', onError)
    gl.on('sourcedata', onData)
    return () => {
      gl.off('error', onError)
      gl.off('sourcedata', onData)
      layer.remove()
    }
  }, [map, style, attribution, dark, onStatus])
  return null
}
