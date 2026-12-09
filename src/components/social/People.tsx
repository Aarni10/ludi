import { Link } from 'react-router-dom'
import { Avatar } from '@/components/ui'
import { useStore, useMe } from '@/store/useStore'
import { displayName } from '@/lib/social'
import { cn } from '@/lib/utils'
import type { DemoUser } from '@/types'

/** Profile picture (own uploaded photo) or coloured initials. */
export function UserAvatar({ user, size = 36, className }: { user: DemoUser | undefined; size?: number; className?: string }) {
  const viewer = useMe()
  if (user?.photo) {
    return <img src={user.photo} alt="" width={size} height={size} className={cn('shrink-0 rounded-full object-cover', className)} style={{ width: size, height: size }} />
  }
  const label = user ? displayName(user, viewer).replace(/^@/, '') : '?'
  return <span className={cn('inline-flex shrink-0 rounded-full', className)}><Avatar name={label} color={user?.avatarColor ?? '#9ca3af'} size={size} /></span>
}

export function useUser(id: string | undefined) {
  return useStore((s) => (id ? s.users.find((u) => u.id === id) : undefined))
}

export function UserName({ user, className }: { user: DemoUser | undefined; className?: string }) {
  const viewer = useMe()
  return <span className={className}>{displayName(user, viewer)}</span>
}

/** Overlapping avatars of the first `max` users, then "+n". */
export function AvatarStack({ ids, max = 5, size = 26, link }: { ids: string[]; max?: number; size?: number; link?: boolean }) {
  const users = useStore((s) => s.users)
  const shown = ids.slice(0, max)
  return (
    <span className="inline-flex items-center">
      {shown.map((id, i) => {
        const u = users.find((x) => x.id === id)
        const av = <UserAvatar user={u} size={size} className="rounded-full ring-2 ring-surface" />
        return (
          <span key={id} className={cn(i > 0 && '-ml-2')} style={{ zIndex: max - i }}>
            {link ? <Link to={`/u/${id}`} aria-label={u?.username} className="relative z-[1]">{av}</Link> : av}
          </span>
        )
      })}
      {ids.length > max && <span className="-ml-2 inline-flex items-center justify-center rounded-full bg-ink/10 text-[10px] font-bold ring-2 ring-surface" style={{ width: size, height: size }}>+{ids.length - max}</span>}
    </span>
  )
}

/** "5 min ago" style relative time. */
export function relTime(iso: string, lang: string, now = Date.now()) {
  const rtf = new Intl.RelativeTimeFormat(lang === 'en' ? 'en' : lang === 'sv' ? 'sv' : 'fi', { numeric: 'auto' })
  const diff = (new Date(iso).getTime() - now) / 1000
  const abs = Math.abs(diff)
  if (abs < 60) return rtf.format(Math.round(diff), 'second')
  if (abs < 3600) return rtf.format(Math.round(diff / 60), 'minute')
  if (abs < 86400) return rtf.format(Math.round(diff / 3600), 'hour')
  if (abs < 86400 * 30) return rtf.format(Math.round(diff / 86400), 'day')
  return rtf.format(Math.round(diff / (86400 * 30)), 'month')
}
