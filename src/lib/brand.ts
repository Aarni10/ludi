import type { BrandSettings, BrandTheme } from '@/types'

export const LIGHT: BrandTheme = {
  primary: '#c99a06', primaryFg: '#141414', accent: '#c99a06', accentFg: '#141414',
  bg: '#f6f5f1', surface: '#ffffff', text: '#141414', muted: '#6b6860', border: '#e7e4dc', button: '#c99a06', buttonFg: '#141414', link: '#8a6800',
}
export const DARK: BrandTheme = {
  primary: '#e0b020', primaryFg: '#141414', accent: '#f2f2f2', accentFg: '#111111',
  bg: '#0f0e0c', surface: '#1b1a17', text: '#f2f1ec', muted: '#a09c92', border: '#2d2b26', button: '#f2f1ec', buttonFg: '#111111', link: '#e8c04a',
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
