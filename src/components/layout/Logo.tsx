import { useStore } from '@/store/useStore'
import { cn } from '@/lib/utils'

/** LUDI mark: a ball split by a fast diagonal "track" line, next to the wordmark. */
export function LogoMark({ size = 32, className }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden className={className}>
      <rect width="64" height="64" rx="18" fill="var(--c-primary)" />
      <circle cx="32" cy="32" r="17" fill="none" stroke="var(--c-primary-fg)" strokeWidth="6" />
      <path d="M14 46 L50 18" stroke="var(--c-primary)" strokeWidth="9" strokeLinecap="round" />
      <path d="M17 44 L47 20" stroke="var(--c-primary-fg)" strokeWidth="4" strokeLinecap="round" />
    </svg>
  )
}

export function Logo({ size = 32, className, showText = true }: { size?: number; className?: string; showText?: boolean }) {
  const brand = useStore((s) => s.brand)
  return (
    <span className={cn('inline-flex items-center gap-2', className)}>
      {brand.logoDataUrl ? <img src={brand.logoDataUrl} alt="" width={size} height={size} className="rounded-xl object-cover" style={{ width: size, height: size }} /> : <LogoMark size={size} />}
      {showText && <span className="font-display text-xl font-bold tracking-tight" style={{ fontSize: size * 0.68 }}>{brand.logoText}</span>}
    </span>
  )
}
