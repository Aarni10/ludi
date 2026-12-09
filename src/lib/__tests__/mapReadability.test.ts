import { describe, expect, it } from 'vitest'
import type { StyleSpecification } from 'maplibre-gl'
import { darken, enhanceStyle, scaleSize } from '@/lib/mapReadability'

describe('map readability', () => {
  it('scales label sizes in every style format', () => {
    expect(scaleSize(12, 1.5)).toBe(18)
    expect(scaleSize({ base: 1.2, stops: [[10, 10], [16, 14]] }, 2)).toEqual({ base: 1.2, stops: [[10, 20], [16, 28]] })
    expect(scaleSize(['interpolate', ['linear'], ['zoom'], 8, 10, 14, 16], 2)).toEqual(['interpolate', ['linear'], ['zoom'], 8, 20, 14, 32])
    expect(scaleSize(['step', ['zoom'], 10, 12, 14], 2)).toEqual(['step', ['zoom'], 20, 12, 28])
    expect(scaleSize(['match', ['get', 'rank'], 1, 14, 12], 2)).toEqual(['*', 2, ['match', ['get', 'rank'], 1, 14, 12]])
  })
  it('darkens plain colours and leaves expressions alone', () => {
    expect(darken('#666', 0.5)).toBe('rgb(51, 51, 51)')
    expect(darken('rgba(100, 200, 50, 0.5)', 0.5)).toBe('rgba(50, 100, 25, 0.5)')
    expect(darken('hsl(0, 0%, 40%)', 0.5)).toBe('hsl(0, 0%, 40%)')
    expect(darken(['get', 'color'], 0.5)).toEqual(['get', 'color'])
  })
  it('enlarges labels, strengthens halos and highlights pitches on light maps', () => {
    const style: StyleSpecification = {
      version: 8, sources: {}, layers: [
        { id: 'label_city', type: 'symbol', source: 'x', 'source-layer': 'place', layout: { 'text-field': '{name}', 'text-size': 14 }, paint: { 'text-color': '#666', 'text-halo-width': 1 } },
        { id: 'landuse_pitch', type: 'fill', source: 'x', 'source-layer': 'landuse', paint: { 'fill-color': '#eee' } },
        { id: 'background', type: 'background', paint: { 'background-color': '#f8f4f0' } },
      ],
    }
    const out = enhanceStyle(style, false)
    const label = out.layers[0] as { layout: Record<string, unknown>; paint: Record<string, unknown> }
    expect(label.layout['text-size']).toBe(16.1)
    expect(label.paint['text-halo-width']).toBe(1.6)
    expect(label.paint['text-color']).toBe('rgb(66, 66, 66)')
    expect((out.layers[1] as { paint: Record<string, unknown> }).paint['fill-color']).toBe('#9fd98a')
    expect(out.layers[2]).toBe(style.layers[2])
    // dark maps keep their colours
    const dark = enhanceStyle(style, true)
    expect((dark.layers[0] as { paint: Record<string, unknown> }).paint['text-color']).toBe('#666')
    expect((dark.layers[1] as { paint: Record<string, unknown> }).paint['fill-color']).toBe('#eee')
  })
})
