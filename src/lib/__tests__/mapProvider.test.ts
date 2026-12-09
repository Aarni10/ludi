import { describe, expect, it } from 'vitest'
import { baseMap, OPENFREEMAP_ATTRIBUTION } from '@/lib/mapProvider'

describe('base map', () => {
  it('defaults to free OpenFreeMap vector styles with the required credits', () => {
    const light = baseMap(false)
    const dark = baseMap(true)
    expect(light).toMatchObject({ kind: 'vector', style: 'https://tiles.openfreemap.org/styles/liberty' })
    expect(dark).toMatchObject({ kind: 'vector', style: 'https://tiles.openfreemap.org/styles/dark' })
    expect(light.kind === 'vector' && light.attribution).toBe(OPENFREEMAP_ATTRIBUTION)
    expect(OPENFREEMAP_ATTRIBUTION).toContain('© OpenMapTiles')
    expect(OPENFREEMAP_ATTRIBUTION).toContain('https://www.openstreetmap.org/copyright')
  })
  it('never needs an API key by default', () => {
    const m = baseMap(false)
    expect(JSON.stringify(m)).not.toMatch(/token|key=/i)
  })
})
