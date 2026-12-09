/**
 * Base map configuration.
 *
 * Default: OpenFreeMap vector tiles (https://openfreemap.org) – free, no API key, no usage limits,
 * commercial use allowed. Map data © OpenStreetMap contributors (ODbL), tiles © OpenMapTiles.
 * The attribution comes from the style itself and is shown automatically in the map corner.
 *
 * Alternatives (set in .env):
 *   VITE_MAP_PROVIDER=mapbox + VITE_MAPBOX_TOKEN=pk.…   Mapbox raster tiles (paid above the free tier)
 *   VITE_MAP_PROVIDER=osm                               openstreetmap.org raster tiles. Only for a hosted site:
 *                                                       the OSM tile policy requires a Referer, so they are
 *                                                       blocked when the app is opened as a local file.
 *   VITE_MAP_STYLE_LIGHT / VITE_MAP_STYLE_DARK          your own MapLibre style URLs (e.g. self-hosted tiles)
 */
export type BaseMap =
  | { kind: 'vector'; style: string; attribution?: string }
  | { kind: 'raster'; url: string; attribution: string; maxZoom: number; tileSize?: number; zoomOffset?: number }

const link = (href: string, text: string) => `<a href="${href}" target="_blank" rel="noopener noreferrer">${text}</a>`
/** Credits required by OpenFreeMap / OpenMapTiles / OpenStreetMap (ODbL). */
export const OPENFREEMAP_ATTRIBUTION = `${link('https://openfreemap.org', 'OpenFreeMap')} ${link('https://www.openmaptiles.org/', '© OpenMapTiles')} Data from ${link('https://www.openstreetmap.org/copyright', 'OpenStreetMap')}`

export const OPENFREEMAP_STYLES = {
  light: 'https://tiles.openfreemap.org/styles/liberty',
  dark: 'https://tiles.openfreemap.org/styles/dark',
} as const

export function baseMap(dark: boolean): BaseMap {
  const env = import.meta.env
  const provider = (env.VITE_MAP_PROVIDER as string | undefined)?.trim() || 'openfreemap'
  const token = env.VITE_MAPBOX_TOKEN as string | undefined
  if (provider === 'mapbox' && token) {
    const style = dark ? 'mapbox/dark-v11' : 'mapbox/streets-v12'
    return {
      kind: 'raster',
      url: `https://api.mapbox.com/styles/v1/${style}/tiles/512/{z}/{x}/{y}@2x?access_token=${token}`,
      attribution: '© <a href="https://www.mapbox.com/about/maps/">Mapbox</a> © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      maxZoom: 20, tileSize: 512, zoomOffset: -1,
    }
  }
  if (provider === 'osm') {
    return {
      kind: 'raster',
      url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
      attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19,
    }
  }
  const custom = (dark ? env.VITE_MAP_STYLE_DARK : env.VITE_MAP_STYLE_LIGHT) as string | undefined
  if (custom?.trim()) return { kind: 'vector', style: custom.trim() } // credits are read from the style's sources
  return { kind: 'vector', style: dark ? OPENFREEMAP_STYLES.dark : OPENFREEMAP_STYLES.light, attribution: OPENFREEMAP_ATTRIBUTION }
}
