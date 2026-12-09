import { useStore } from '@/store/useStore'
import { cn } from '@/lib/utils'

export const LOGO_SVG = (bg: string, fg: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="15" fill="${bg}"/><path d="M19 13v38h28" fill="none" stroke="${fg}" stroke-width="9" stroke-linejoin="round"/><circle cx="43" cy="22" r="7.5" fill="${fg}"/></svg>`

export function LogoMark({ size = 32, className }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden className={className}>
      <rect width="64" height="64" rx="15" fill="var(--c-primary)" />
      <path d="M19 13v38h28" fill="none" stroke="var(--c-primary-fg)" strokeWidth="9" strokeLinejoin="round" />
      <circle cx="43" cy="22" r="7.5" fill="var(--c-primary-fg)" />
    </svg>
  )
}

export function Wordmark({ size = 24, className }: { size?: number; className?: string }) {
  const brand = useStore((s) => s.brand)
  return <span className={cn('font-display font-black leading-none tracking-[-0.04em]', className)} style={{ fontSize: size }}>{brand.logoText}</span>
}

export function Logo({ size = 32, className, showText = true }: { size?: number; className?: string; showText?: boolean }) {
  const brand = useStore((s) => s.brand)
  return (
    <span className={cn('inline-flex items-center gap-2', className)}>
      {brand.logoDataUrl ? <img src={brand.logoDataUrl} alt="" width={size} height={size} className="rounded-xl object-cover" style={{ width: size, height: size }} /> : <LogoMark size={size} />}
      {showText && <Wordmark size={size * 0.75} />}
    </span>
  )
}
