import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs))

let counter = 0
export const uid = (prefix = 'id') => `${prefix}-${Date.now().toString(36)}-${(counter++).toString(36)}${Math.random().toString(36).slice(2, 6)}`

export const eur = (n: number, lang = 'fi') =>
  new Intl.NumberFormat(lang === 'en' ? 'en-IE' : lang === 'sv' ? 'sv-FI' : 'fi-FI', { style: 'currency', currency: 'EUR' }).format(n)

const locale = (lang: string) => (lang === 'en' ? 'en-GB' : lang === 'sv' ? 'sv-FI' : 'fi-FI')
export const fmtDate = (iso: string, lang: string) =>
  new Date(iso).toLocaleDateString(locale(lang), { weekday: 'short', day: 'numeric', month: 'numeric' })
export const fmtTime = (iso: string, lang: string) =>
  new Date(iso).toLocaleTimeString(locale(lang), { hour: '2-digit', minute: '2-digit' })
/** Locale-aware number (decimal comma in fi/sv). */
export const fmtNum = (n: number, lang = 'fi', maxDecimals = 1) =>
  new Intl.NumberFormat(locale(lang), { maximumFractionDigits: maxDecimals }).format(n)
/** Compact month label for chart axes: no trailing period, at most 3–4 letters ("maalis" -> "maa"). */
export const fmtMonthShort = (monthKey: string, lang: string) => {
  const s = new Date(`${monthKey}-01T12:00:00`).toLocaleDateString(locale(lang), { month: 'short' }).replace(/\.$/, '')
  return lang === 'fi' ? s.slice(0, 3) : s
}
export const fmtDateTime = (iso: string, lang: string) => `${fmtDate(iso, lang)} ${fmtTime(iso, lang)}`

export const isSameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()

export const domainOf = (url: string) => {
  try { return new URL(url).hostname.replace(/^www\./, '') } catch { return url }
}

/** Ensures the URL is an absolute http(s) URL. Returns null for anything else (e.g. javascript:). */
export const safeExternalUrl = (url: string | null | undefined): string | null => {
  if (!url) return null
  const withProto = /^https?:\/\//i.test(url) ? url : `https://${url}`
  try {
    const u = new URL(withProto)
    return u.protocol === 'https:' || u.protocol === 'http:' ? u.toString() : null
  } catch { return null }
}
