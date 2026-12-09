import { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import { BrowserRouter, HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import { DeviceFrame } from '@/components/layout/DeviceFrame'
import { EMBEDDED, HASH_ROUTING, STANDALONE } from '@/lib/env'
import { AnimatePresence } from 'framer-motion'
import { AppShell } from '@/components/layout/AppShell'
import { Splash } from '@/components/layout/Splash'
import { InAppBrowser } from '@/components/browser/InAppBrowser'
import { InstallInvite } from '@/components/layout/InstallPrompt'
import { useApplyTheme, useI18n } from '@/hooks'
import { useStore } from '@/store/useStore'
import { Empty } from '@/components/ui'
import MapPage from '@/pages/MapPage'

const VenuesPage = lazy(() => import('@/pages/VenuesPage'))
const VenueDetailPage = lazy(() => import('@/pages/VenueDetailPage'))
const SlotsPage = lazy(() => import('@/pages/SlotsPage'))
const GamesPage = lazy(() => import('@/pages/GamesPage'))
const SquadsPage = lazy(() => import('@/pages/SquadsPage'))
const CreateGamePage = lazy(() => import('@/pages/CreateGamePage'))
const GameDetailPage = lazy(() => import('@/pages/GameDetailPage'))
const CoachDetailPage = lazy(() => import('@/pages/CoachDetailPage'))
const ProfilePage = lazy(() => import('@/pages/ProfilePage'))
const SettingsPage = lazy(() => import('@/pages/SettingsPage'))
const LoginPage = lazy(() => import('@/pages/LoginPage'))
const ApplyPage = lazy(() => import('@/pages/ApplyPage'))
const BusinessPage = lazy(() => import('@/pages/BusinessPage'))
const DevPage = lazy(() => import('@/pages/dev/DevPage'))
const LegalPage = lazy(() => import('@/pages/LegalPage'))
const EventsPage = lazy(() => import('@/pages/EventsPage').then((m) => ({ default: m.EventsPage })))
const EventDetailPage = lazy(() => import('@/pages/EventsPage').then((m) => ({ default: m.EventDetailPage })))
const ClubsPage = lazy(() => import('@/pages/ClubsPage').then((m) => ({ default: m.ClubsPage })))
const ClubDetailPage = lazy(() => import('@/pages/ClubsPage').then((m) => ({ default: m.ClubDetailPage })))
const FriendsPage = lazy(() => import('@/pages/social/FriendsPage'))
const UserProfilePage = lazy(() => import('@/pages/social/UserProfilePage'))
const MessagesPage = lazy(() => import('@/pages/social/MessagesPage'))
const StatsPage = lazy(() => import('@/pages/social/StatsPage'))

function NotFound() {
  const { t } = useI18n()
  return <Empty>404 · {t('common.none')}</Empty>
}

const Router = HASH_ROUTING ? HashRouter : BrowserRouter

function useWide() {
  const [wide, setWide] = useState(() => window.matchMedia('(min-width: 1024px)').matches)
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)')
    const h = (e: MediaQueryListEvent) => setWide(e.matches)
    mq.addEventListener('change', h)
    return () => mq.removeEventListener('change', h)
  }, [])
  return wide
}

export default function App() {
  useApplyTheme()
  const splashSeen = useStore((s) => s.splashSeen)
  const setSplashSeen = useStore((s) => s.setSplashSeen)
  const done = useCallback(() => setSplashSeen(true), [setSplashSeen])
  const wide = useWide()
  const [view, setView] = useState(() => { try { return localStorage.getItem('ludi-view') ?? 'phone' } catch { return 'phone' } })
  if (STANDALONE && !EMBEDDED && wide && view === 'phone') {
    return <DeviceFrame onDesktop={() => { try { localStorage.setItem('ludi-view', 'desktop') } catch {  } setView('desktop') }} />
  }
  return (
    <Router>
      <AppShell>
        <Suspense fallback={<div className="p-8 text-center text-sm text-muted">…</div>}>
          <Routes>
            <Route path="/" element={<GamesPage />} />
            <Route path="/map" element={<MapPage />} />
            <Route path="/squads" element={<SquadsPage />} />
            <Route path="/venues" element={<VenuesPage />} />
            <Route path="/venues/:id" element={<VenueDetailPage />} />
            <Route path="/venues/:id/new-game" element={<CreateGamePage />} />
            <Route path="/slots" element={<SlotsPage />} />
            <Route path="/games" element={<GamesPage />} />
            <Route path="/games/new" element={<CreateGamePage />} />
            <Route path="/games/:id" element={<GameDetailPage />} />
            <Route path="/coaches" element={<Navigate to="/venues" replace />} />
            <Route path="/coaches/:id" element={<CoachDetailPage />} />
            <Route path="/events" element={<EventsPage />} />
            <Route path="/events/:id" element={<EventDetailPage />} />
            <Route path="/clubs" element={<ClubsPage />} />
            <Route path="/clubs/:id" element={<ClubDetailPage />} />
            <Route path="/friends" element={<FriendsPage />} />
            <Route path="/u/:id" element={<UserProfilePage />} />
            <Route path="/u/:id/stats" element={<StatsPage />} />
            <Route path="/messages" element={<MessagesPage />} />
            <Route path="/messages/:threadId" element={<MessagesPage />} />
            <Route path="/stats" element={<StatsPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/profile/:section" element={<ProfilePage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/apply" element={<ApplyPage />} />
            <Route path="/apply/:kind" element={<ApplyPage />} />
            <Route path="/business" element={<BusinessPage />} />
            <Route path="/dev" element={<DevPage />} />
            <Route path="/legal" element={<LegalPage />} />
            <Route path="/legal/:doc" element={<LegalPage />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </AppShell>
      <InAppBrowser />
      <InstallInvite />
      <AnimatePresence>{!splashSeen && <Splash onDone={done} />}</AnimatePresence>
    </Router>
  )
}
