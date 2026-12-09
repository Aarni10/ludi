import { en, type TKey } from './en'
import { fi } from './fi'
import { sv } from './sv'
import type { Lang } from '@/types'

export const dictionaries: Record<Lang, Record<TKey, string>> = { en, fi, sv }
export type { TKey }

export function detectLang(): Lang {
  const langs = typeof navigator !== 'undefined' ? navigator.languages ?? [navigator.language] : []
  for (const l of langs) {
    const code = l.toLowerCase().slice(0, 2)
    if (code === 'fi' || code === 'sv' || code === 'en') return code
  }
  return 'fi'
}

export function translate(lang: Lang, key: TKey | string, vars?: Record<string, string | number>): string {
  const dict = dictionaries[lang] as Record<string, string>
  let s = dict[key] ?? (en as Record<string, string>)[key] ?? key
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.replace(`{${k}}`, String(v))
  return s
}
