import { useCallback, useEffect, useMemo, useState } from 'react'
import { create } from 'zustand'
import { useStore } from '@/store/useStore'
import { translate, type TKey } from '@/i18n'
import { applyBrand } from '@/lib/brand'
import type { LatLng } from '@/lib/geo'

export function useI18n() {
  const lang = useStore((s) => s.lang)
  const t = useCallback((k: TKey, vars?: Record<string, string | number>) => translate(lang, k, vars), [lang])
  return { t, lang }
}

export function useIsDark() {
  const theme = useStore((s) => s.theme)
  const [sys, setSys] = useState(() => typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches)
  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-color-scheme: dark)')
    if (!mq) return
    const h = (e: MediaQueryListEvent) => setSys(e.matches)
    mq.addEventListener('change', h)
    return () => mq.removeEventListener('change', h)
  }, [])
  return theme === 'dark' || (theme === 'system' && sys)
}

export function useApplyTheme() {
  const dark = useIsDark()
  const brand = useStore((s) => s.brand)
  const lang = useStore((s) => s.lang)
  useEffect(() => { applyBrand(brand, dark) }, [brand, dark])
  useEffect(() => { document.documentElement.lang = lang }, [lang])
}

// ---- Toasts ----
interface Toast { id: number; text: string }
export const useToasts = create<{ toasts: Toast[]; push: (text: string) => void; remove: (id: number) => void }>((set) => ({
  toasts: [],
  push: (text) => {
    const id = Date.now() + Math.random()
    set((s) => ({ toasts: [...s.toasts, { id, text }] }))
    setTimeout(() => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })), 3500)
  },
  remove: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}))
export const toast = (text: string) => useToasts.getState().push(text)

// ---- In-app browser ----
interface BrowserState { url: string | null; title: string; history: string[]; index: number; open: (url: string, title?: string) => void; close: () => void; go: (delta: number) => void }
export const useBrowser = create<BrowserState>((set, get) => ({
  url: null, title: '', history: [], index: -1,
  open: (url, title = '') => set({ url, title, history: [url], index: 0 }),
  close: () => set({ url: null, history: [], index: -1 }),
  go: (delta) => {
    const { history, index } = get()
    const i = Math.min(history.length - 1, Math.max(0, index + delta))
    set({ index: i, url: history[i] })
  },
}))

// ---- Geolocation ----
export const useLocation = create<{ pos: LatLng | null; status: 'idle' | 'prompt' | 'granted' | 'denied' | 'unavailable'; request: () => void }>((set) => ({
  pos: null,
  status: 'idle',
  request: () => {
    if (!('geolocation' in navigator)) return set({ status: 'unavailable' })
    set({ status: 'prompt' })
    navigator.geolocation.getCurrentPosition(
      (p) => set({ pos: { lat: p.coords.latitude, lng: p.coords.longitude }, status: 'granted' }),
      () => set({ status: 'denied' }),
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 },
    )
  },
}))

export function useDebounced<T>(value: T, ms = 200) {
  const [v, setV] = useState(value)
  useEffect(() => { const id = setTimeout(() => setV(value), ms); return () => clearTimeout(id) }, [value, ms])
  return v
}

export function useNow(intervalMs = 60_000) {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => { const id = setInterval(() => setNow(new Date()), intervalMs); return () => clearInterval(id) }, [intervalMs])
  return useMemo(() => now, [now])
}
