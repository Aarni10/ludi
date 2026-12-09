import { useState, type ReactNode } from 'react'
import { Link, NavLink, useLocation as useRoute, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Bell, Building2, CalendarClock, Code2, Dumbbell, FileText, LogIn, LogOut, Map as MapIcon, MapPin, MessageCircle,
  Settings, Shield, Trophy, User, Users, Swords, BriefcaseBusiness, FlaskConical, Smartphone, BarChart3, UserRound, Repeat2,
} from 'lucide-react'
import { STANDALONE, EMBEDDED } from '@/lib/env'
import { Logo } from './Logo'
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
  { to: '/venues', key: 'nav.venues', Icon: MapPin },
  { to: '/slots', key: 'nav.slots', Icon: CalendarClock },
  { to: '/games', key: 'nav.games', Icon: Swords },
  { to: '/coaches', key: 'nav.coaches', Icon: Dumbbell },
]

function ProfileMenu({ onClose }: { onClose: () => void }) {
  const { t } = useI18n()
  const s = useStore()
  const me = useMe()
  const nav = useNavigate()
  const unread = useUnreadMessages()
  const requests = incomingRequests(s.friendRequests, me).length
  const user = s.users.find((u) => u.id === me)
  const items: { to: string; key: TKey; Icon: typeof MapIcon; show?: boolean; badge?: number }[] = [
    { to: '/profile', key: 'nav.profile', Icon: User },
    { to: '/friends', key: 'friends.title', Icon: UserRound, badge: requests },
    { to: '/messages', key: 'nav.messages', Icon: MessageCircle, badge: unread },
    { to: '/stats', key: 'stats.title', Icon: BarChart3 },
    { to: '/events', key: 'nav.events', Icon: Trophy },
    { to: '/clubs', key: 'nav.clubs', Icon: Users },
    { to: '/apply', key: 'nav.apply', Icon: BriefcaseBusiness },
    { to: '/business', key: 'nav.business', Icon: Building2, show: s.roles.includes('business') },
    { to: '/dev', key: 'nav.dev', Icon: Code2 },
    { to: '/settings', key: 'nav.settings', Icon: Settings },
    { to: '/legal', key: 'nav.legal', Icon: FileText },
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
  const isMap = route.pathname === '/'
  const toasts = useToasts((s) => s.toasts)

  return (
    <div className="flex min-h-full flex-col md:flex-row">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-[3000] focus:m-2 focus:rounded-lg focus:bg-surface focus:p-2">Skip to content</a>
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-line bg-surface p-4 md:flex">
        <Link to="/" aria-label="LUDI home"><Logo size={34} /></Link>
        <p className="mt-1 text-xs text-muted">{t('app.slogan')}</p>
        <nav className="mt-6 flex flex-col gap-1" aria-label="Primary">
          {NAV.map(({ to, key, Icon }) => (
            <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => cn('flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition', isActive ? 'bg-btn text-btn-fg' : 'text-muted hover:bg-ink/5 hover:text-ink')}>
              <Icon className="h-5 w-5" /> {t(key)}
            </NavLink>
          ))}
          <div className="my-3 border-t border-line" />
          <NavLink to="/events" className={({ isActive }) => cn('flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium', isActive ? 'text-ink' : 'text-muted hover:text-ink')}><Trophy className="h-4 w-4" /> {t('nav.events')}</NavLink>
          <NavLink to="/clubs" className={({ isActive }) => cn('flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium', isActive ? 'text-ink' : 'text-muted hover:text-ink')}><Users className="h-4 w-4" /> {t('nav.clubs')}</NavLink>
          <NavLink to="/apply" className={({ isActive }) => cn('flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium', isActive ? 'text-ink' : 'text-muted hover:text-ink')}><BriefcaseBusiness className="h-4 w-4" /> {t('nav.apply')}</NavLink>
        </nav>
        {STANDALONE && !EMBEDDED && (
          <button onClick={() => { localStorage.setItem('ludi-view', 'phone'); window.location.reload() }} className="mt-auto mb-2 flex items-center gap-2 rounded-xl border border-line px-3 py-2 text-xs font-semibold hover:bg-ink/5">
            <Smartphone className="h-4 w-4" /> {t('app.phoneView')}
          </button>
        )}
        <div className={cn(!(STANDALONE && !EMBEDDED) && 'mt-auto', 'rounded-xl bg-purple-500/10 p-3 text-[11px] leading-snug text-purple-800 dark:text-purple-200')}>
          <FlaskConical className="mb-1 h-4 w-4" />
          {backendMode === 'local-demo' ? t('banner.localDemo') : t('banner.supabase')}
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top bar */}
        <header className={cn('glass sticky top-0 z-[900] flex h-[calc(3.5rem+env(safe-area-inset-top))] items-center gap-2 border-b border-line/60 px-4 pt-[env(safe-area-inset-top)]', isMap && 'md:border-b-0 md:bg-transparent md:backdrop-blur-none md:pointer-events-none')}>
          <Link to="/" className="md:hidden" aria-label="LUDI home"><Logo size={28} /></Link>
          {backendMode === 'local-demo' && (
            <span className="ml-1 hidden items-center gap-1 rounded-full bg-purple-500/12 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-purple-700 dark:text-purple-300 sm:inline-flex md:hidden">
              <FlaskConical className="h-3 w-3" /> Demo
            </span>
          )}
          {devMode && <Link to="/dev" className="ml-1 inline-flex items-center gap-1 rounded-full bg-amber-400/25 px-2 py-0.5 text-[10px] font-bold uppercase text-amber-800 dark:text-amber-300 md:pointer-events-auto"><Shield className="h-3 w-3" /> Dev</Link>}
          <div className="ml-auto flex items-center gap-1 md:pointer-events-auto md:rounded-2xl md:bg-surface/90 md:p-1 md:shadow-sm md:backdrop-blur">
            {session && (
              <Link to="/messages" className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl hover:bg-ink/5" aria-label={`${t('nav.messages')} (${unreadMessages})`} data-testid="header-messages">
                <MessageCircle className="h-5 w-5" />
                {unreadMessages > 0 && <span className="absolute right-1.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">{unreadMessages}</span>}
              </Link>
            )}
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

        <main id="main" className={cn('flex-1', isMap ? 'md:-mt-14' : 'mx-auto w-full max-w-5xl px-4 pb-36 pt-5 md:pb-10')}>
          <motion.div key={route.pathname} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.22, ease: 'easeOut' }}>
            {children}
          </motion.div>
        </main>
      </div>

      {/* Mobile floating tab bar */}
      <nav className="fixed inset-x-3 bottom-[calc(env(safe-area-inset-bottom)+10px)] z-[950] md:hidden" aria-label="Primary">
        <div className="glass-strong grid grid-cols-5 gap-1 rounded-[28px] border border-line/70 p-1.5 shadow-[0_16px_40px_-14px_rgba(0,0,0,0.45)]">
          {NAV.map(({ to, key, Icon }) => (
            <NavLink key={to} to={to} end={to === '/'} className="relative flex flex-col items-center gap-0.5 rounded-[22px] py-2 text-[10px] font-semibold active:scale-95 transition">
              {({ isActive }) => (<>
                {isActive && <motion.span layoutId="tab-pill" className="absolute inset-0 rounded-[22px] bg-primary shadow-[0_6px_18px_-6px_rgba(255,208,0,0.9)]" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />}
                <Icon className={cn('relative h-5 w-5', isActive ? 'text-primary-fg' : 'text-muted')} strokeWidth={isActive ? 2.4 : 2} />
                <span className={cn('relative whitespace-nowrap leading-none', isActive ? 'text-primary-fg' : 'text-muted')}>{t(key === 'nav.slots' ? 'nav.slotsTab' : key)}</span>
              </>)}
            </NavLink>
          ))}
        </div>
      </nav>

      <div className="pointer-events-none fixed inset-x-0 bottom-28 z-[2500] flex flex-col items-center gap-2 px-4 md:bottom-6" aria-live="polite">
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
