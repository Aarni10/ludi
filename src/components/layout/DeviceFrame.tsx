import { useEffect, useState } from 'react'
import { BatteryFull, Monitor, SignalHigh, Wifi } from 'lucide-react'
import { LogoMark } from './Logo'
import { useI18n } from '@/hooks'
import { useStore } from '@/store/useStore'

/**
 * Desktop presentation for the standalone build: the real app runs inside a phone-sized
 * iframe (same file, ?embed=1), so it gets a genuine mobile viewport and layout.
 */
export function DeviceFrame({ onDesktop }: { onDesktop: () => void }) {
  const { t } = useI18n()
  const brand = useStore((s) => s.brand)
  const [scale, setScale] = useState(1)
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const fit = () => setScale(Math.min(1, (window.innerHeight - 40) / 884))
    fit()
    window.addEventListener('resize', fit)
    // The app inside the frame writes to the same localStorage: follow its theme/brand changes.
    const sync = (e: StorageEvent) => { if (e.key === 'ludi-demo-v1') void useStore.persist.rehydrate() }
    window.addEventListener('storage', sync)
    const tick = setInterval(() => setNow(new Date()), 15_000)
    return () => { window.removeEventListener('resize', fit); window.removeEventListener('storage', sync); clearInterval(tick) }
  }, [])
  const src = `${window.location.pathname}?embed=1${window.location.hash || '#/'}`
  return (
    <div className="flex min-h-screen items-center justify-center gap-16 overflow-hidden bg-[#0a0a0a] px-10 text-white"
      style={{ background: 'radial-gradient(60% 70% at 75% 40%, rgba(255,208,0,0.22), transparent 70%), radial-gradient(40% 50% at 10% 90%, rgba(255,208,0,0.10), transparent 70%), #0a0a0a' }}>
      <section className="hidden max-w-md lg:block">
        <div className="flex items-center gap-3"><LogoMark size={56} /><span className="font-display text-5xl font-bold tracking-tight">{brand.appName}</span></div>
        <h1 className="mt-8 font-display text-[44px] font-bold leading-[1.05] tracking-tight">{t('app.frameTitle')}</h1>
        <p className="mt-3 text-xl font-semibold text-[#ffd000]">{t('app.slogan')}</p>
        <p className="mt-4 text-base leading-relaxed text-white/70">{t('app.frameBody')}</p>
        <p className="mt-6 text-sm font-semibold text-white/85">{t('app.frameFeatures')}</p>
        <button onClick={onDesktop} className="mt-10 inline-flex items-center gap-2 rounded-2xl border border-white/20 px-4 py-2.5 text-sm font-semibold text-white/85 transition hover:bg-white/10">
          <Monitor className="h-4 w-4" /> {t('app.desktopView')}
        </button>
      </section>
      <div style={{ width: 414 * scale, height: 884 * scale }} className="shrink-0">
        <div className="relative origin-top-left rounded-[62px] bg-[#1c1c1f] p-3 shadow-[0_40px_120px_-30px_rgba(255,208,0,0.35),0_30px_80px_-20px_rgba(0,0,0,0.9),inset_0_0_0_2px_rgba(255,255,255,0.08)]"
          style={{ width: 414, height: 884, transform: `scale(${scale})` }}>
          <div className="flex h-full w-full flex-col overflow-hidden rounded-[50px] bg-surface">
            {/* Simulated iOS-style status bar with the dynamic island */}
            <div className="relative flex h-[50px] shrink-0 items-center justify-between px-8 pt-1 text-ink" aria-hidden>
              <span className="w-16 text-[15px] font-semibold tabular-nums">{now.toLocaleTimeString('fi-FI', { hour: '2-digit', minute: '2-digit' })}</span>
              <span className="absolute left-1/2 top-[11px] h-[30px] w-[112px] -translate-x-1/2 rounded-full bg-black" />
              <span className="flex w-16 items-center justify-end gap-1"><SignalHigh className="h-4 w-4" strokeWidth={2.6} /><Wifi className="h-4 w-4" strokeWidth={2.6} /><BatteryFull className="h-5 w-5" strokeWidth={2} /></span>
            </div>
            <iframe title={brand.appName} src={src} className="w-full flex-1 border-0 bg-surface" allow="geolocation; clipboard-write; web-share" />
            <div className="pointer-events-none absolute bottom-[15px] left-1/2 h-[5px] w-[130px] -translate-x-1/2 rounded-full bg-ink/80" aria-hidden />
          </div>
        </div>
      </div>
    </div>
  )
}
