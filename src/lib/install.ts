/** "Add to home screen" support for the installable phone build (npm run build:pwa). */
import { useSyncExternalStore } from 'react'
import { PWA } from './env'

interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

let deferred: InstallPromptEvent | null = null
let installed = false
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())

if (typeof window !== 'undefined' && PWA) {
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e as InstallPromptEvent; emit() })
  window.addEventListener('appinstalled', () => { installed = true; deferred = null; emit() })
}

export function isStandaloneDisplay(): boolean {
  if (typeof window === 'undefined') return false
  return window.matchMedia?.('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true
}

export function isIOS(): boolean {
  if (typeof navigator === 'undefined') return false
  return /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
}

/** prompt = browser install dialog available; ios = Share → Add to Home Screen; manual = browser menu. */
export type InstallState = 'unavailable' | 'installed' | 'prompt' | 'ios' | 'manual'

function snapshot(): InstallState {
  if (!PWA) return 'unavailable'
  if (installed || isStandaloneDisplay()) return 'installed'
  if (deferred) return 'prompt'
  if (isIOS()) return 'ios'
  return 'manual'
}

const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l) } }
export function useInstallState(): InstallState {
  return useSyncExternalStore(subscribe, snapshot, () => 'unavailable')
}

export async function promptInstall(): Promise<boolean> {
  const e = deferred
  if (!e) return false
  await e.prompt()
  const choice = await e.userChoice
  deferred = null
  emit()
  return choice.outcome === 'accepted'
}

export function registerServiceWorker() {
  if (!PWA || typeof navigator === 'undefined' || !('serviceWorker' in navigator) || !window.isSecureContext) return
  window.addEventListener('load', () => { navigator.serviceWorker.register('./sw.js').catch(() => { /* offline start just stays unavailable */ }) })
}
