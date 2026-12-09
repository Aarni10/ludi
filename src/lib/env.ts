export const STANDALONE = import.meta.env.VITE_STANDALONE === 'true'

export const EMBEDDED = typeof window !== 'undefined' && (window.self !== window.top || new URLSearchParams(window.location.search).has('embed'))

export const PWA = import.meta.env.VITE_PWA === 'true'

export const HASH_ROUTING = STANDALONE || PWA || (typeof window !== 'undefined' && window.location.protocol === 'file:')

export function appUrl(path: string): string {
  if (HASH_ROUTING) return `${window.location.href.split('#')[0].replace(/\?embed=1/, '')}#${path}`
  return `${window.location.origin}${path}`
}
