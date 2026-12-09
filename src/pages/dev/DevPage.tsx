import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ShieldAlert, ShieldCheck } from 'lucide-react'
import { PageHeader, Card, Button, Tabs, Badge, Field, Input, Select, Empty } from '@/components/ui'
import { ApplicationsAdmin } from './ApplicationsAdmin'
import { BrandEditor } from './BrandEditor'
import { useI18n, toast } from '@/hooks'
import { useStore, ME, currentUserId } from '@/store/useStore'
import { isSupabaseConfigured, supabase } from '@/lib/supabase'
import { allFacilities, realFacilities, demoFacilities, demoCoaches, demoClubs } from '@/data'
import { eur, fmtDateTime, uid } from '@/lib/utils'
import type { Lang, Role, ThemeMode } from '@/types'

type Tab = 'applications' | 'brand' | 'demo' | 'users' | 'stats' | 'moderation' | 'payments' | 'settings' | 'facilities' | 'ads' | 'audit'

function Stats() {
  const { t } = useI18n()
  const s = useStore()
  const rows: [string, number | string][] = [
    [t('dev.facilities') + ' (LIPAS)', realFacilities.length], [t('dev.facilities') + ' (demo)', demoFacilities.length], ['Users (demo)', s.users.length],
    [t('nav.coaches'), demoCoaches.length], [t('nav.clubs'), demoClubs.length], [t('nav.games'), s.games.length], [t('nav.events'), s.events.length],
    [t('profile.bookings'), s.bookings.length], [t('dev.applications'), s.applications.length], ['Open reports', s.reports.filter((r) => !r.resolved).length],
    [t('profile.payments') + ' (sim.)', s.payments.reduce((a, p) => a + p.amount, 0).toFixed(2) + ' €'],
  ]
  return <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">{rows.map(([l, v]) => <Card key={l} className="p-4"><p className="font-display text-2xl font-bold">{v}</p><p className="text-xs text-muted">{l}</p></Card>)}</div>
}

function Demo() {
  const { t } = useI18n()
  const s = useStore()
  const genGame = () => {
    const f = allFacilities[Math.floor(Math.random() * allFacilities.length)]
    const start = new Date(); start.setDate(start.getDate() + 1 + Math.floor(Math.random() * 5)); start.setHours(17 + Math.floor(Math.random() * 4), 0, 0, 0)
    useStore.setState((st) => ({ games: [{ id: uid('g'), hostId: 'u-eetu', sport: f.sports[0], title: `Demo: generated ${f.sports[0]} game`, description: 'Generated in developer mode (demo).', facilityId: f.id, start: start.toISOString(), durationMin: 60, minPlayers: 4, maxPlayers: 10, ageMin: 18, ageMax: 99, skill: 3, competitiveness: 'casual', intensity: 'moderate', visibility: 'public', price: 0, paymentMethod: 'free', participants: ['u-eetu', 'u-ville'], waitlist: [], joinRequests: [], teams: [], recurringWeekly: false, status: 'open', bookingStatus: f.booking === 'ludi' ? 'none' : 'external', isDemo: true }, ...st.games] }))
    s.log('demo.game', f.id); toast(t('dev.genGame'))
  }
  const genApp = () => {
    useStore.setState((st) => ({ applications: [{ id: uid('ap'), kind: 'coach', applicantId: 'u-leo', status: 'submitted', isDemo: true, createdAt: new Date().toISOString(), docs: [{ name: 'leo_cv_demo.pdf', size: 120000, kind: 'cv', storage: 'private' }], data: { name: 'Leo A. (demo)', email: 'leo@example.com', sports: 'football', intro: 'Generated demo application.', pitch: 'Demo pitch.', experience: '2 years', area: 'Nokia', price: '35 €' }, privateNotes: [], history: [{ at: new Date().toISOString(), reviewer: 'system', status: 'submitted', note: 'Simulated' }] }, ...st.applications] }))
    toast(t('dev.genApplication'))
  }
  const genRefund = () => {
    useStore.setState((st) => ({ payments: [{ id: uid('pay'), userId: currentUserId(), kind: 'refund', amount: -5, description: 'Simulated refund (dev)', createdAt: new Date().toISOString(), simulated: true }, ...st.payments] }))
    toast(t('dev.genRefund'))
  }
  return (
    <div className="space-y-4">
      <Card className="flex flex-wrap gap-2 p-4">
        <Button onClick={genGame}>{t('dev.genGame')}</Button>
        <Button variant="outline" onClick={genApp}>{t('dev.genApplication')}</Button>
        <Button variant="outline" onClick={genRefund}>{t('dev.genRefund')}</Button>
        <Button variant="outline" onClick={() => { s.notify('new_slot', 'notif.newSlot', 'Volt Padel Club (demo)', '/slots'); toast(t('dev.notifications')) }}>{t('dev.notifications')}</Button>
        <Button variant="danger" onClick={() => { if (confirm(`${t('dev.resetDemo')}?`)) { s.resetDemo(); toast(t('dev.resetDemo')) } }}>{t('dev.resetDemo')}</Button>
      </Card>
      <Card className="space-y-3 p-4">
        <p className="text-sm font-semibold">{t('dev.previewRole')}</p>
        <div className="flex flex-wrap gap-2">
          {(['participant', 'host', 'coach', 'club', 'business'] as Role[]).map((r) => <Button key={r} size="sm" variant={s.roles.includes(r) ? 'primary' : 'outline'} onClick={() => s.previewRole(r)}>{r}</Button>)}
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label={t('settings.language')} htmlFor="dv-lang"><Select id="dv-lang" value={s.lang} onChange={(e) => s.setLang(e.target.value as Lang)}><option value="fi">Suomi</option><option value="sv">Svenska</option><option value="en">English</option></Select></Field>
          <Field label={t('settings.theme')} htmlFor="dv-theme"><Select id="dv-theme" value={s.theme} onChange={(e) => s.setTheme(e.target.value as ThemeMode)}>{(['light', 'dark', 'system'] as const).map((m) => <option key={m} value={m}>{t(`settings.${m}`)}</option>)}</Select></Field>
        </div>
      </Card>
    </div>
  )
}

function Users() {
  const s = useStore()
  return (
    <Card className="divide-y divide-line">
      {s.users.map((u) => (
        <div key={u.id} className="flex items-center gap-3 p-3 text-sm">
          <span className="flex-1">{u.name} <span className="text-xs text-muted">· {u.city} · {u.id}</span></span>
          <Badge>{u.id === ME ? s.roles.join(', ') : 'participant'}</Badge>
          <Button size="sm" variant="ghost" disabled={s.sessionUserId === u.id} onClick={() => (u.id === ME ? s.login() : s.switchUser(u.id))}>{s.sessionUserId === u.id ? '✓' : 'Act as (demo)'}</Button>
        </div>
      ))}
    </Card>
  )
}

function Moderation() {
  const { t, lang } = useI18n()
  const s = useStore()
  return s.reports.length ? (
    <Card className="divide-y divide-line">
      {s.reports.map((r) => (
        <div key={r.id} className="flex items-center gap-3 p-3 text-sm">
          <span className="flex-1">{r.targetKind} · {r.targetId} · {r.reason}<span className="block text-xs text-muted">{fmtDateTime(r.at, lang)}</span></span>
          {r.resolved ? <Badge tone="green">✓</Badge> : (
            <>
              {r.targetKind === 'review' && <Button size="sm" variant="danger" onClick={() => { useStore.setState((st) => ({ reviews: st.reviews.filter((x) => x.id !== r.targetId) })); s.resolveReport(r.id) }}>{t('common.delete')}</Button>}
              <Button size="sm" variant="outline" onClick={() => s.resolveReport(r.id)}>OK</Button>
            </>
          )}
        </div>
      ))}
    </Card>
  ) : <Empty>{t('common.none')}</Empty>
}

function Payments() {
  const { lang } = useI18n()
  const payments = useStore((s) => s.payments)
  return payments.length ? (
    <Card className="divide-y divide-line">{payments.map((p) => <div key={p.id} className="flex justify-between p-3 text-sm"><span>{p.description} <span className="text-xs text-muted">· {p.kind} · {fmtDateTime(p.createdAt, lang)}</span></span><span className="font-semibold">{eur(p.amount, lang)}</span></div>)}</Card>
  ) : <Empty>—</Empty>
}

function Fees() {
  const { t } = useI18n()
  const p = useStore((s) => s.platform)
  const set = useStore((s) => s.setPlatform)
  return (
    <Card className="grid gap-3 p-4 sm:grid-cols-2">
      <Field label="Service fee %" htmlFor="fee-p"><Input id="fee-p" type="number" min={0} max={30} step={0.5} value={p.serviceFeePercent} onChange={(e) => set({ serviceFeePercent: Number(e.target.value) })} /></Field>
      <Field label="Minimum service fee €" htmlFor="fee-m"><Input id="fee-m" type="number" min={0} step={0.1} value={p.serviceFeeMin} onChange={(e) => set({ serviceFeeMin: Number(e.target.value) })} /></Field>
      <Field label="Booking commission % (from business)" htmlFor="fee-c"><Input id="fee-c" type="number" min={0} max={50} step={0.5} value={p.bookingCommissionPercent} onChange={(e) => set({ bookingCommissionPercent: Number(e.target.value) })} /></Field>
      <Field label={`${t('legal.cancellation')}: h`} htmlFor="fee-h"><Input id="fee-h" type="number" min={0} max={168} value={p.freeCancellationHours} onChange={(e) => set({ freeCancellationHours: Number(e.target.value) })} /></Field>
      <p className="text-xs text-muted sm:col-span-2">Fees are always shown as separate lines before confirmation. Business prices are never increased.</p>
    </Card>
  )
}

function Ads() {
  const { t } = useI18n()
  const events = useStore((s) => s.events)
  return (
    <Card className="divide-y divide-line">
      {events.map((e) => (
        <label key={e.id} className="flex items-center gap-3 p-3 text-sm">
          <input type="checkbox" checked={!!e.sponsored} onChange={() => useStore.setState((st) => ({ events: st.events.map((x) => (x.id === e.id ? { ...x, sponsored: !x.sponsored } : x)) }))} />
          <span className="flex-1">{e.title}</span>{e.sponsored && <Badge tone="amber">{t('label.sponsored')}</Badge>}
        </label>
      ))}
    </Card>
  )
}

export default function DevPage() {
  const { t, lang } = useI18n()
  const s = useStore()
  const [tab, setTab] = useState<Tab>('applications')
  const [checking, setChecking] = useState(false)

  const enter = async () => {
    if (!s.sessionUserId) s.login()
    if (supabase) {
      // Server-side check: the is_developer() SQL function reads the caller's role under RLS.
      setChecking(true)
      const { data, error } = await supabase.rpc('is_developer')
      setChecking(false)
      if (error || data !== true) { toast('Access denied'); return }
    }
    s.enterDevMode()
  }

  if (!s.devMode) {
    return (
      <div className="mx-auto max-w-lg py-10">
        <Card className="space-y-4 p-6 text-center">
          <ShieldAlert className="mx-auto h-10 w-10 text-amber-500" />
          <h1 className="text-xl font-bold">{t('dev.title')}</h1>
          <p className="text-sm text-muted">{t('dev.warning')}</p>
          <Button onClick={enter} disabled={checking}>{t('dev.enter')}</Button>
        </Card>
      </div>
    )
  }

  return (
    <div>
      <PageHeader title={t('dev.title')} action={<Button variant="outline" size="sm" onClick={s.exitDevMode}>{t('common.close')}</Button>} />
      <div className="mb-4 flex gap-2 rounded-xl bg-amber-400/15 p-3 text-xs text-amber-900 dark:text-amber-200">
        {isSupabaseConfigured ? <ShieldCheck className="h-4 w-4 shrink-0" /> : <ShieldAlert className="h-4 w-4 shrink-0" />}<p>{t('dev.warning')}</p>
      </div>
      <Tabs value={tab} onChange={setTab} className="mb-4" items={[
        { value: 'applications', label: t('dev.applications') }, { value: 'brand', label: t('dev.brand') }, { value: 'demo', label: t('dev.demo') },
        { value: 'stats', label: t('dev.stats') }, { value: 'users', label: t('dev.users') }, { value: 'facilities', label: t('dev.facilities') },
        { value: 'moderation', label: t('dev.moderation') }, { value: 'payments', label: t('dev.payments') }, { value: 'settings', label: t('dev.settings') },
        { value: 'ads', label: t('dev.advertising') }, { value: 'audit', label: t('dev.audit') },
      ]} />
      {tab === 'applications' && <ApplicationsAdmin />}
      {tab === 'brand' && <BrandEditor />}
      {tab === 'demo' && <Demo />}
      {tab === 'stats' && <Stats />}
      {tab === 'users' && <Users />}
      {tab === 'moderation' && <Moderation />}
      {tab === 'payments' && <Payments />}
      {tab === 'settings' && <Fees />}
      {tab === 'ads' && <Ads />}
      {tab === 'facilities' && (
        <Card className="divide-y divide-line">
          {allFacilities.map((f) => (
            <Link key={f.id} to={`/venues/${f.id}`} className="flex items-center gap-2 p-2 text-sm hover:bg-ink/5">
              <span className="flex-1">{f.name} <span className="text-xs text-muted">· {f.city}</span></span>
              <Badge tone={f.isDemo ? 'purple' : 'green'}>{f.isDemo ? 'demo' : `LIPAS ${f.source.recordId}`}</Badge>
              <Badge tone={f.openingHours ? 'green' : 'amber'}>{f.openingHours ? 'hours ✓' : 'hours ?'}</Badge>
            </Link>
          ))}
        </Card>
      )}
      {tab === 'audit' && (
        <Card className="divide-y divide-line text-xs">
          {s.audit.map((a) => <p key={a.id} className="p-2"><span className="text-muted">{fmtDateTime(a.at, lang)}</span> · {a.actor} · <b>{a.action}</b> · {a.target}</p>)}
          {!s.audit.length && <p className="p-3 text-muted">—</p>}
        </Card>
      )}
    </div>
  )
}
