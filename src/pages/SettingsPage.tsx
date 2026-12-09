import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Camera, ChevronRight, Download, Trash2 } from 'lucide-react'
import { PageHeader, Card, Chip, Field, Input, Switch, Button, SectionTitle, Textarea } from '@/components/ui'
import { UserAvatar } from '@/components/social/People'
import { useI18n, useLocation, toast } from '@/hooks'
import { useStore, useMe, ME } from '@/store/useStore'
import type { Lang, ThemeMode } from '@/types'
import type { TKey } from '@/i18n'
import { InstallCard } from '@/components/layout/InstallPrompt'

export default function SettingsPage() {
  const { t } = useI18n()
  const s = useStore()
  const loc = useLocation()
  const me = useMe()
  const user = s.users.find((u) => u.id === me)
  const [username, setUsername] = useState(user?.username ?? '')
  const [usernameError, setUsernameError] = useState('')
  const blockedCount = s.blocks.filter((b) => b.blockerId === me).length

  const exportData = () => {
    const st = useStore.getState()
    const mineThreads = new Set(st.threads.filter((th) => th.memberIds.includes(me)).map((th) => th.id))
    const data = {
      profile: me === ME ? st.profile : undefined, user: st.users.find((u) => u.id === me),
      bookings: st.bookings.filter((b) => b.userId === me), payments: st.payments.filter((p) => p.userId === me),
      games: st.games.filter((g) => g.hostId === me || g.participants.includes(me) || g.waitlist.includes(me)),
      friendRequests: st.friendRequests.filter((r) => r.fromId === me || r.toId === me), blocks: st.blocks.filter((b) => b.blockerId === me),
      gameInvites: st.gameInvites.filter((i) => i.fromId === me || i.toId === me),
      messages: st.messages.filter((m) => mineThreads.has(m.threadId)), notifications: st.notifications.filter((n) => n.userId === me),
      applications: st.applications.filter((a) => a.applicantId === me), reviews: st.reviews.filter((r) => r.authorId === me),
      favourites: st.favourites, consents: st.consents, settings: { lang: st.lang, theme: st.theme, notifPrefs: st.notifPrefs },
    }
    const blob = new Blob([JSON.stringify({ exportedAt: new Date().toISOString(), note: 'LUDI local demo data export', data }, null, 2)], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = 'ludi-data-export.json'
    a.click()
    URL.revokeObjectURL(a.href)
  }
  const MORE: { to: string; key: TKey; show?: boolean }[] = [
    { to: '/stats', key: 'stats.title' },
    { to: '/events', key: 'nav.events' },
    { to: '/clubs', key: 'nav.clubs' },
    { to: '/profile/favourites', key: 'profile.favVenues' },
    { to: '/profile/payments', key: 'profile.payments' },
    { to: '/apply', key: 'nav.apply' },
    { to: '/business', key: 'nav.business', show: s.roles.includes('business') },
    { to: '/dev', key: 'nav.dev' },
  ]
  return (
    <div className="space-y-2">
      <PageHeader title={t('settings.title')} />
      <SectionTitle>{t('settings.appearance')}</SectionTitle>
      <Card className="space-y-3 p-4">
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={t('settings.language')}>
          {([['fi', 'Suomi'], ['sv', 'Svenska'], ['en', 'English']] as [Lang, string][]).map(([l, n]) => <Chip key={l} role="radio" aria-checked={s.lang === l} active={s.lang === l} onClick={() => s.setLang(l)}>{n}</Chip>)}
        </div>
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={t('settings.theme')}>
          {(['light', 'dark', 'system'] as ThemeMode[]).map((m) => <Chip key={m} role="radio" aria-checked={s.theme === m} active={s.theme === m} onClick={() => s.setTheme(m)}>{t(`settings.${m}`)}</Chip>)}
        </div>
        <div>
          <p className="mb-1.5 text-xs font-semibold text-muted">{t('settings.mapLook')}</p>
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={t('settings.mapLook')}>
            {(['bright', 'theme'] as const).map((m) => <Chip key={m} role="radio" aria-checked={s.mapLook === m} active={s.mapLook === m} onClick={() => s.setMapLook(m)}>{t(m === 'bright' ? 'settings.mapBright' : 'settings.mapTheme')}</Chip>)}
          </div>
        </div>
        <Button variant="ghost" size="sm" onClick={() => s.setSplashSeen(false)}>{t('settings.replaySplash')}</Button>
      </Card>

      <InstallCard />

      <SectionTitle>{t('settings.profile')}</SectionTitle>
      <Card className="space-y-3 p-4">
        <div className="flex items-center gap-4">
          <UserAvatar user={user} size={64} />
          <label className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-2xl border border-line px-4 text-sm font-semibold hover:bg-ink/5">
            <Camera className="h-4 w-4" />{t('settings.photo')}
            <input type="file" accept="image/*" className="sr-only" onChange={async (e) => { const file = e.target.files?.[0]; if (file) { const photo = await shrinkImage(file); s.updateMyUser({ photo }) } }} />
          </label>
          {user?.photo && <Button size="sm" variant="ghost" onClick={() => s.updateMyUser({ photo: undefined })}>{t('common.remove')}</Button>}
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {me === ME && <Field label={t('auth.name')} htmlFor="st-name"><Input id="st-name" value={s.profile.name} onChange={(e) => s.updateProfile({ name: e.target.value })} maxLength={60} /></Field>}
          {me === ME && <Field label={t('auth.email')} htmlFor="st-email"><Input id="st-email" type="email" value={s.profile.email} onChange={(e) => s.updateProfile({ email: e.target.value })} /></Field>}
          <Field label={t('settings.username')} htmlFor="st-username" error={usernameError} hint={t('settings.usernameHint')}>
            <div className="flex gap-2">
              <Input id="st-username" value={username} onChange={(e) => { setUsername(e.target.value); setUsernameError('') }} maxLength={24} />
              <Button variant="outline" disabled={username === user?.username} onClick={() => { const r = s.updateMyUser({ username }); if (r === 'ok') toast(t('settings.saved')); else setUsernameError(t(`settings.${r}`)) }}>{t('common.save')}</Button>
            </div>
          </Field>
        </div>
        <Field label={t('settings.bio')} htmlFor="st-bio" hint={t('settings.bioHint')}><Textarea id="st-bio" value={user?.bio ?? ''} onChange={(e) => s.updateMyUser({ bio: e.target.value })} maxLength={160} /></Field>
      </Card>

      <SectionTitle>{t('settings.privacy')}</SectionTitle>
      <Card className="px-4 py-2">
        <Switch id="st-public" checked={!!user?.isPublic} onChange={(v) => { s.updateMyUser({ isPublic: v }) }} label={t('settings.publicProfile')} />
        <Switch id="st-realname" checked={!!user?.showRealName} onChange={(v) => { s.updateMyUser({ showRealName: v }) }} label={t('settings.showRealName')} />
        <Switch id="st-activity" checked={!!user?.showActivity} onChange={(v) => { s.updateMyUser({ showActivity: v }) }} label={t('settings.showActivity')} />
        <Switch id="st-stats" checked={!!user?.showStats} onChange={(v) => { s.updateMyUser({ showStats: v }) }} label={t('settings.showStats')} />
        <p className="pb-2 text-xs text-muted">{t('settings.privacyNote')}</p>
        {s.profile.birthYear && new Date().getFullYear() - s.profile.birthYear < 18 && <p className="pb-2 text-xs text-muted">{t('auth.minorNote')}</p>}
        <Link to="/friends" className="block py-2 text-sm text-link">{t('social.blocked')} ({blockedCount})</Link>
      </Card>

      <SectionTitle>{t('settings.location')}</SectionTitle>
      <Card className="flex items-center justify-between p-4 text-sm">
        <span>{t('settings.locationStatus', { s: loc.status })}</span>
        <Button size="sm" variant="outline" onClick={loc.request}>{t('map.myLocation')}</Button>
      </Card>

      <SectionTitle>{t('settings.more')}</SectionTitle>
      <Card className="divide-y divide-line">
        {MORE.filter((m) => m.show !== false).map((m) => <Link key={m.to} to={m.to} className="flex items-center justify-between p-4 text-sm font-medium hover:bg-ink/5">{t(m.key)}<ChevronRight className="h-4 w-4 text-muted" /></Link>)}
      </Card>

      <SectionTitle>{t('settings.yourData')}</SectionTitle>
      <Card className="flex flex-wrap gap-2 p-4">
        <Button variant="outline" onClick={exportData}><Download className="h-4 w-4" />{t('settings.export')}</Button>
        <Button variant="danger" onClick={() => { if (confirm(t('settings.deleteConfirm'))) { s.deleteAccount(); toast(t('settings.delete')) } }}><Trash2 className="h-4 w-4" />{t('settings.delete')}</Button>
      </Card>
      <p className="pt-2 text-xs text-muted"><Link to="/legal" className="text-link">{t('nav.legal')}</Link></p>
    </div>
  )
}

function shrinkImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => {
      const size = 192
      const c = document.createElement('canvas')
      c.width = size
      c.height = size
      const scale = Math.max(size / img.width, size / img.height)
      const w = img.width * scale
      const h = img.height * scale
      c.getContext('2d')!.drawImage(img, (size - w) / 2, (size - h) / 2, w, h)
      URL.revokeObjectURL(img.src)
      resolve(c.toDataURL('image/jpeg', 0.85))
    }
    img.onerror = reject
    img.src = URL.createObjectURL(file)
  })
}
