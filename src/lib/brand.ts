import type { BrandSettings, BrandTheme } from '@/types'

export const LIGHT: BrandTheme = {
  primary: '#0a8754', primaryFg: '#ffffff', accent: '#141414', accentFg: '#ffffff',
  bg: '#f5f5f5', surface: '#ffffff', text: '#141414', muted: '#6b6b6b', border: '#e8e8e8', button: '#141414', buttonFg: '#ffffff', link: '#0a8754',
}
export const DARK: BrandTheme = {
  primary: '#2bb673', primaryFg: '#05170e', accent: '#f2f2f2', accentFg: '#111111',
  bg: '#0e0e0e', surface: '#1a1a1a', text: '#f2f2f2', muted: '#9a9a9a', border: '#2a2a2a', button: '#f2f2f2', buttonFg: '#111111', link: '#3ccf87',
}

export const DEFAULT_BRAND: BrandSettings = {
  appName: 'LUDI',
  logoText: 'ludi',
  logoDataUrl: null,
  fontSans: '"Figtree", ui-sans-serif, system-ui, sans-serif',
  fontDisplay: '"Figtree", ui-sans-serif, system-ui, sans-serif',
  light: LIGHT,
  dark: DARK,
}

const VAR: Record<keyof BrandTheme, string> = {
  primary: '--c-primary', primaryFg: '--c-primary-fg', accent: '--c-accent', accentFg: '--c-accent-fg', bg: '--c-bg',
  surface: '--c-surface', text: '--c-text', muted: '--c-muted', border: '--c-border', button: '--c-button', buttonFg: '--c-button-fg', link: '--c-link',
}

export function applyBrand(brand: BrandSettings, dark: boolean, el: HTMLElement = document.documentElement) {
  const theme = dark ? brand.dark : brand.light
  for (const [k, v] of Object.entries(VAR)) el.style.setProperty(v, theme[k as keyof BrandTheme] ?? (dark ? DARK : LIGHT)[k as keyof BrandTheme])
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', theme.surface)
  el.style.setProperty('--font-sans-brand', brand.fontSans)
  el.style.setProperty('--font-display-brand', brand.fontDisplay)
  el.classList.toggle('dark', dark)
  document.title = brand.appName
}
