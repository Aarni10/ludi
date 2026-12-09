import type { BrandSettings, BrandTheme } from '@/types'

export const LIGHT: BrandTheme = {
  primary: '#ffd000', primaryFg: '#0a0a0a', accent: '#0a0a0a', accentFg: '#ffd000',
  bg: '#f4f4f1', surface: '#ffffff', text: '#0a0a0a', muted: '#5f6168', border: '#e7e6e1', button: '#0a0a0a', buttonFg: '#ffd000', link: '#8a6400',
}
export const DARK: BrandTheme = {
  primary: '#ffd000', primaryFg: '#0a0a0a', accent: '#ffd000', accentFg: '#0a0a0a',
  bg: '#0a0a0b', surface: '#161618', text: '#f5f5f4', muted: '#9c9da4', border: '#27272b', button: '#ffd000', buttonFg: '#0a0a0a', link: '#ffd000',
}

export const DEFAULT_BRAND: BrandSettings = {
  appName: 'LUDI',
  logoText: 'LUDI',
  logoDataUrl: null,
  fontSans: '"Inter", ui-sans-serif, system-ui, sans-serif',
  fontDisplay: '"Space Grotesk", "Inter", ui-sans-serif, system-ui, sans-serif',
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
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', dark ? theme.bg : theme.primary)
  el.style.setProperty('--font-sans-brand', brand.fontSans)
  el.style.setProperty('--font-display-brand', brand.fontDisplay)
  el.classList.toggle('dark', dark)
  document.title = brand.appName
}
