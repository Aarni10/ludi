import { NavLink } from 'react-router-dom'
import { useI18n } from '@/hooks'
import { useStore, useMe } from '@/store/useStore'
import { incomingRequests } from '@/lib/social'
import { cn } from '@/lib/utils'

export function SocialSwitch() {
  const { t } = useI18n()
  const me = useMe()
  const requests = useStore((s) => incomingRequests(s.friendRequests, me).length)
  const items = [{ to: '/squads', label: t('profile.squads'), badge: 0 }, { to: '/friends', label: t('friends.title'), badge: requests }]
  return (
    <div className="mb-4 grid grid-cols-2 gap-1 rounded-2xl bg-ink/[0.06] p-1" role="tablist" data-testid="social-switch">
      {items.map(({ to, label, badge }) => (
        <NavLink key={to} to={to} role="tab" className={({ isActive }) => cn('flex h-10 items-center justify-center gap-1.5 rounded-xl text-sm font-semibold transition', isActive ? 'bg-surface text-ink shadow-sm' : 'text-muted hover:text-ink')}>
          {label}{badge > 0 && <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">{badge}</span>}
        </NavLink>
      ))}
    </div>
  )
}
