import type { LayerSpecification, StyleSpecification } from 'maplibre-gl'

export const LABEL_SCALE = 1.15
const round = (n: number) => Math.round(n * 100) / 100

export function scaleSize(v: unknown, k: number): unknown {
  if (typeof v === 'number') return round(v * k)
  if (Array.isArray(v)) {
    const op = v[0]
    if (op === 'interpolate' || op === 'interpolate-hcl' || op === 'interpolate-lab') {

      return v.map((x, i) => (i >= 4 && (i - 4) % 2 === 0 ? scaleSize(x, k) : x))
    }
    if (op === 'step') {

      return v.map((x, i) => (i >= 2 && i % 2 === 0 ? scaleSize(x, k) : x))
    }
    if (op === 'literal') return v

    return ['*', k, v]
  }
  if (v && typeof v === 'object' && 'stops' in v && Array.isArray((v as { stops: unknown[] }).stops)) {
    const f = v as { stops: [unknown, unknown][] }
    return { ...f, stops: f.stops.map(([z, out]) => [z, typeof out === 'number' ? round(out * k) : out]) }
  }
  return v
}

export function darken(color: unknown, amount: number): unknown {
  if (typeof color !== 'string') return color
  let r: number, g: number, b: number, a = 1
  const hex = color.trim().match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i)
  const rgb = color.trim().match(/^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*(?:,\s*([\d.]+)\s*)?\)$/i)
  if (hex) {
    const h = hex[1].length === 3 ? hex[1].split('').map((c) => c + c).join('') : hex[1]
    r = parseInt(h.slice(0, 2), 16); g = parseInt(h.slice(2, 4), 16); b = parseInt(h.slice(4, 6), 16)
  } else if (rgb) {
    r = +rgb[1]; g = +rgb[2]; b = +rgb[3]; a = rgb[4] != null ? +rgb[4] : 1
  } else return color
  const f = 1 - amount
  const out = [r, g, b].map((c) => Math.round(c * f))
  return a === 1 ? `rgb(${out.join(', ')})` : `rgba(${out.join(', ')}, ${a})`
}

function enhanceLayer(layer: LayerSpecification, dark: boolean): LayerSpecification {
  if (layer.type === 'symbol' && layer.layout?.['text-field'] != null) {
    const layout = { ...layer.layout, 'text-size': scaleSize(layer.layout['text-size'] ?? 16, LABEL_SCALE) }
    const paint = { ...(layer.paint ?? {}) } as Record<string, unknown>
    const halo = paint['text-halo-width']
    if (halo == null || (typeof halo === 'number' && halo < 1.6)) paint['text-halo-width'] = 1.6
    if (paint['text-halo-color'] == null) paint['text-halo-color'] = dark ? 'rgba(0, 0, 0, 0.85)' : '#ffffff'
    if (!dark && paint['text-color'] != null) paint['text-color'] = darken(paint['text-color'], 0.35)
    return { ...layer, layout, paint } as LayerSpecification
  }
  if (!dark && layer.type === 'fill' && /pitch/.test(layer.id)) {
    return { ...layer, paint: { ...(layer.paint ?? {}), 'fill-color': '#9fd98a', 'fill-outline-color': '#5fae4a', 'fill-opacity': 1 } } as LayerSpecification
  }
  return layer
}

export function enhanceStyle(style: StyleSpecification, dark: boolean): StyleSpecification {
  return { ...style, layers: style.layers.map((l) => enhanceLayer(l, dark)) }
}
