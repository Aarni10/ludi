import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link, NavLink, useLocation as useRoute, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import {
  Bell, LogIn, LogOut, Map as MapIcon, MessageCircle,
  Settings, Shield, Store, Trophy, User, Swords, Smartphone, UsersRound, Repeat2,
} from 'lucide-react'
import { STANDALONE, EMBEDDED } from '@/lib/env'
import { Logo } from './Logo'
import { Backdrop } from './Backdrop'
import { useI18n, useToasts } from '@/hooks'
import { useStore, useMe } from '@/store/useStore'
import { UserAvatar } from '@/components/social/People'
import { useUnreadMessages } from '@/components/social/useThreads'
import { displayName, incomingRequests } from '@/lib/social'
import { cn } from '@/lib/utils'
import { backendMode } from '@/lib/supabase'
import type { TKey } from '@/i18n'

const NAV: { to: string; key: TKey; Icon: typeof MapIcon }[] = [
  { to: '/', key: 'nav.map', Icon: MapIcon },
  { to: '/games', key: 'nav.games', Icon: Swords },
  { to: '/squads', key: 'profile.squads', Icon: UsersRound },
  { to: '/messages', key: 'nav.messages', Icon: MessageCircle },
]

function SideArt() {
  return (
    <svg aria-hidden className="pointer-events-none absolute -bottom-6 -left-10 h-[300px] w-[300px] text-ink" viewBox="0 0 300 300">
      <g fill="none" stroke="currentColor" strokeOpacity=".09" strokeWidth="2">
        <rect x="40" y="60" width="220" height="300" rx="4" />
        <path d="M40 210h220M95 60v70h110V60M125 60v28h50V60" />
        <circle cx="150" cy="210" r="38" />
      </g>
      <g stroke="currentColor" strokeOpacity=".22" strokeWidth="3" strokeLinecap="round" fill="none">
        <path d="M70 120l12 12M82 120l-12 12" />
        <circle cx="222" cy="150" r="7" />
        <path d="M86 140c30 30 80 30 126 12" strokeDasharray="2 8" />
      </g>
      <circle cx="232" cy="96" r="10" fill="var(--c-primary)" opacity=".7" />
      <path d="M48 262l10 18H38z" fill="#129e8c" opacity=".45" />
      <rect x="196" y="250" width="14" height="14" rx="3" fill="#e8702a" opacity=".45" transform="rotate(16 203 257)" />
    </svg>
  )
}

function tabOf(path: string) {
  if (path === '/') return 0
  if (path === '/games') return 1
  if (path === '/squads' || path === '/friends') return 2
  if (path.startsWith('/messages')) return 3
  return -1
}

function ProfileMenu({ onClose }: { onClose: () => void }) {
  const { t } = useI18n()
  const s = useStore()
  const me = useMe()
  const nav = useNavigate()
  const user = s.users.find((u) => u.id === me)
  const items: { to: string; key: TKey; Icon: typeof MapIcon; show?: boolean; badge?: number }[] = [
    { to: '/profile', key: 'nav.profile', Icon: User },
    { to: '/events', key: 'nav.events', Icon: Trophy },
    { to: '/settings', key: 'nav.settings', Icon: Settings },
  ]
  return (
    <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}
      className="absolute right-0 top-12 z-[1100] w-64 overflow-hidden rounded-2xl border border-line bg-surface p-1 shadow-xl" role="menu">
      {s.sessionUserId && (
        <Link to={`/u/${me}`} onClick={onClose} className="flex items-center gap-3 rounded-xl px-3 py-2 hover:bg-ink/5">
          <UserAvatar user={user} size={34} />
          <span className="min-w-0"><span className="block truncate text-sm font-semibold">{displayName(user, me)}</span><span className="block truncate text-xs text-muted">@{user?.username}</span></span>
        </Link>
      )}
      {items.filter((i) => i.show !== false).map(({ to, key, Icon, badge }) => (
        <Link key={to} to={to} onClick={onClose} role="menuitem" className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm hover:bg-ink/5">
          <Icon className="h-4 w-4 text-muted" /> <span className="flex-1">{t(key)}</span>
          {!!badge && <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1.5 text-[10px] font-bold text-white">{badge}</span>}
        </Link>
      ))}
      <Link to="/apply" onClick={onClose} role="menuitem" data-testid="menu-provider" className="mx-1 my-1 flex items-center gap-3 rounded-xl bg-primary/15 px-3 py-2.5 text-sm font-semibold hover:bg-primary/25">
        <Store className="h-4 w-4" /> <span className="flex-1">{t('nav.apply')}</span>
      </Link>
      {backendMode === 'local-demo' && (
        <Link to="/login#demo-users" onClick={onClose} role="menuitem" className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm text-purple-700 hover:bg-ink/5 dark:text-purple-300">
          <Repeat2 className="h-4 w-4" /> {t('auth.switchUser')}
        </Link>
      )}
      <div className="my-1 border-t border-line" />
      {s.sessionUserId ? (
        <button role="menuitem" onClick={() => { s.logout(); onClose(); nav('/') }} className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm hover:bg-ink/5">
          <LogOut className="h-4 w-4 text-muted" /> {t('nav.logout')}
        </button>
      ) : (
        <Link role="menuitem" to="/login" onClick={onClose} className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm hover:bg-ink/5">
          <LogIn className="h-4 w-4 text-muted" /> {t('nav.login')}
        </Link>
      )}
    </motion.div>
  )
}

export function AppShell({ children }: { children: ReactNode }) {
  const { t } = useI18n()
  const [menu, setMenu] = useState(false)
  const me = useMe()
  const notifications = useStore((s) => s.notifications)
  const unread = notifications.filter((n) => n.userId === me && !n.read).length
  const unreadMessages = useUnreadMessages()
  const devMode = useStore((s) => s.devMode)
  const session = useStore((s) => s.sessionUserId)
  const user = useStore((s) => s.users.find((u) => u.id === me))
  const route = useRoute()
  const friendRequests = useStore((st) => incomingRequests(st.friendRequests, st.sessionUserId ?? '').length)
  const on = (to: string, a: boolean) => a || (to === '/squads' && route.pathname.startsWith('/friends'))
  const badgeOf = (to: string) => (to === '/messages' ? unreadMessages : to === '/squads' ? friendRequests : 0)
  const isMap = route.pathname === '/'
  const tab = tabOf(route.pathname)
  const prevTab = useRef(tab)
  const dir = tab >= 0 && prevTab.current >= 0 ? Math.sign(tab - prevTab.current) : 0
  useEffect(() => { prevTab.current = tab }, [tab])
  const reduce = useReducedMotion()
  const pageKey = tab >= 0 ? `tab-${tab}` : route.pathname
  const toasts = useToasts((s) => s.toasts)

  return (
    <div className="flex min-h-full flex-col md:flex-row">
      {!isMap && <Backdrop />}
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-[3000] focus:m-2 focus:rounded-lg focus:bg-surface focus:p-2">{t('a11y.skip')}</a>

      <aside className="deco-side sticky top-0 hidden h-screen w-60 shrink-0 flex-col overflow-hidden border-r border-line p-4 md:flex">
        <SideArt />
        <Link to="/" aria-label="LUDI home" className="relative"><Logo size={34} /></Link>
        <nav className="relative mt-6 flex flex-col gap-1" aria-label={t('nav.primary')}>
          {NAV.map(({ to, key, Icon }) => (
            <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => cn('flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition', on(to, isActive) ? 'bg-ink/[0.07] text-ink' : 'text-muted hover:bg-ink/5 hover:text-ink')}>
              <Icon className="h-5 w-5" /> <span className="flex-1">{t(key)}</span>{badgeOf(to) > 0 && <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1.5 text-[10px] font-bold text-white">{badgeOf(to)}</span>}
            </NavLink>
          ))}
        </nav>
        {STANDALONE && !EMBEDDED && (
          <button onClick={() => { localStorage.setItem('ludi-view', 'phone'); window.location.reload() }} className="mt-auto mb-2 flex items-center gap-2 rounded-xl border border-line px-3 py-2 text-xs font-semibold hover:bg-ink/5">
            <Smartphone className="h-4 w-4" /> {t('app.phoneView')}
          </button>
        )}
        <p className={cn(!(STANDALONE && !EMBEDDED) && 'mt-auto', 'px-3 text-[11px] text-muted')}>{backendMode === 'local-demo' ? t('banner.localDemo') : t('banner.supabase')}</p>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">

        <header className={cn('deco-bar sticky top-0 flex', isMap && 'md:!bg-none md:after:hidden', menu ? 'z-[1100]' : 'z-[900]', 'h-[calc(3.5rem+env(safe-area-inset-top))] items-center gap-2 border-b border-line px-4 pt-[env(safe-area-inset-top)]', isMap && 'md:border-b-0 md:bg-transparent md:backdrop-blur-none md:pointer-events-none')}>
          <Link to="/" className="md:hidden" aria-label="LUDI home"><Logo size={28} /></Link>
          {devMode && <Link to="/dev" className="ml-1 inline-flex items-center gap-1 rounded-full bg-amber-400/25 px-2 py-0.5 text-[10px] font-bold uppercase text-amber-800 dark:text-amber-300 md:pointer-events-auto"><Shield className="h-3 w-3" /> Dev</Link>}
          <div className={cn('ml-auto flex items-center gap-1 md:pointer-events-auto', isMap && 'md:rounded-2xl md:bg-surface/90 md:p-1 md:shadow-sm md:backdrop-blur')}>
            <Link to="/profile/notifications" className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl hover:bg-ink/5" aria-label={`${t('nav.notifications')} (${unread})`}>
              <Bell className="h-5 w-5" />
              {unread > 0 && <span className="absolute right-1.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">{unread}</span>}
            </Link>
            <div className="relative">
              <button onClick={() => setMenu((m) => !m)} aria-haspopup="menu" aria-expanded={menu} aria-label={t('nav.profile')}
                className="inline-flex h-10 items-center gap-2 rounded-xl px-1.5 hover:bg-ink/5">
                {session ? <UserAvatar user={user} size={30} /> : <span className="inline-flex h-[30px] w-[30px] items-center justify-center rounded-full bg-ink/10"><User className="h-4 w-4" /></span>}
              </button>
              <AnimatePresence>{menu && <ProfileMenu onClose={() => setMenu(false)} />}</AnimatePresence>
            </div>
          </div>
        </header>
        {menu && <div className="fixed inset-0 z-[1050]" onClick={() => setMenu(false)} aria-hidden />}

        <main id="main" className={cn('flex-1', isMap ? 'md:-mt-14' : 'mx-auto w-full max-w-5xl px-4 pb-28 pt-5 md:pb-10')}>
          <motion.div key={pageKey} className={isMap ? 'h-full' : undefined} initial={reduce ? { opacity: 0 } : { opacity: 0, x: dir * 36, y: dir ? 0 : 8 }} animate={{ opacity: 1, x: 0, y: 0 }} transition={{ type: 'spring', stiffness: 420, damping: 38, mass: 0.7 }}>
            {children}
          </motion.div>
        </main>
      </div>

      <nav className="fixed inset-x-0 bottom-0 z-[950] border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] md:hidden" aria-label={t('nav.primary')}>
        <div className="grid grid-cols-4">
          {NAV.map(({ to, key, Icon }) => (
            <NavLink key={to} to={to} end={to === '/'} className="flex flex-col items-center gap-1 pb-2 pt-2.5 text-[11px] font-semibold">
              {({ isActive }) => (<>
                <span className="relative flex h-8 w-14 items-center justify-center">{on(to, isActive) && <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-full bg-primary/25" transition={{ type: 'spring', stiffness: 500, damping: 38 }} />}<Icon className={cn('relative h-6 w-6', on(to, isActive) ? 'text-ink' : 'text-muted')} strokeWidth={on(to, isActive) ? 2.3 : 1.8} />{badgeOf(to) > 0 && <span className="absolute right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">{badgeOf(to)}</span>}</span>
                <span className={cn('whitespace-nowrap leading-none', on(to, isActive) ? 'text-ink' : 'text-muted')}>{t(key)}</span>
              </>)}
            </NavLink>
          ))}
        </div>
      </nav>

      <div className="pointer-events-none fixed inset-x-0 bottom-24 z-[2500] flex flex-col items-center gap-2 px-4 md:bottom-6" aria-live="polite">
        <AnimatePresence>
          {toasts.map((x) => (
            <motion.div key={x.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              className="pointer-events-auto rounded-xl bg-btn px-4 py-2.5 text-sm font-medium text-btn-fg shadow-lg">{x.text}</motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  )
}
