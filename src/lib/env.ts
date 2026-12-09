/** Built as a single self-contained HTML file (npm run build:standalone). */
export const STANDALONE = import.meta.env.VITE_STANDALONE === 'true'
/** Running inside the desktop phone frame (or any iframe). */
export const EMBEDDED = typeof window !== 'undefined' && (window.self !== window.top || new URLSearchParams(window.location.search).has('embed'))
/** Installable phone build (npm run build:pwa): service worker, install prompt. */
export const PWA = import.meta.env.VITE_PWA === 'true'
/** Hash routing works on any static host without server rules, and from a file:// URL. */
export const HASH_ROUTING = STANDALONE || PWA || (typeof window !== 'undefined' && window.location.protocol === 'file:')

/** Absolute link to an in-app route, valid for both browser and hash routing. */
export function appUrl(path: string): string {
  if (HASH_ROUTING) return `${window.location.href.split('#')[0].replace(/\?embed=1/, '')}#${path}`
  return `${window.location.origin}${path}`
}
