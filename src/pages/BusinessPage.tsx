import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Building2 } from 'lucide-react'
import { PageHeader, Card, Badge, Button, Empty, Tabs, Input } from '@/components/ui'
import { BusinessGames } from './business/BusinessGames'
import { useI18n, toast } from '@/hooks'
import { useStore } from '@/store/useStore'
import { demoCoaches, demoFacilities, demoServices, getFacility } from '@/data'
import { businessPayout } from '@/lib/pricing'
import { eur, fmtDateTime } from '@/lib/utils'

export default function BusinessPage() {
  const { t, lang } = useI18n()
  const s = useStore()
  const [tab, setTab] = useState<'games' | 'reservations' | 'services' | 'affiliations' | 'revenue' | 'promote'>('games')
  const [prices, setPrices] = useState<Record<string, number>>({})
  if (!s.roles.includes('business')) return <Empty><Building2 className="mx-auto mb-2 h-8 w-8" />{t('business.noAccess')} <Link to="/apply/business" className="text-link">{t('nav.apply')}</Link></Empty>
  const myFacilityIds = demoFacilities.filter((f) => f.businessId && s.myBusinessIds.includes(f.businessId)).map((f) => f.id)
  const reservations = s.bookings.filter((b) => myFacilityIds.includes(b.facilityId) && !b.external)
  const services = demoServices.filter((x) => myFacilityIds.includes(x.facilityId))
  const affs = s.affiliations.filter((a) => myFacilityIds.includes(a.facilityId))
  const gross = reservations.filter((b) => b.status === 'confirmed').reduce((a, b) => a + b.price.base, 0)
  return (
    <div>
      <PageHeader title={t('business.title')} subtitle={myFacilityIds.map((id) => getFacility(id)?.name).join(', ')} />
      <Tabs value={tab} onChange={setTab} className="mb-4" items={[
        { value: 'games', label: t('venueGames.title') }, { value: 'reservations', label: t('business.reservations') }, { value: 'services', label: t('business.services') },
        { value: 'affiliations', label: t('business.affiliations') }, { value: 'revenue', label: t('business.revenue') }, { value: 'promote', label: t('business.promote') },
      ]} />
      {tab === 'games' && <BusinessGames facilityIds={myFacilityIds} />}
      {tab === 'reservations' && (reservations.length ? (
        <Card className="divide-y divide-line">
          {reservations.map((b) => (
            <div key={b.id} className="flex flex-wrap items-center gap-3 p-3 text-sm">
              <span className="flex-1">{b.serviceName}<span className="block text-xs text-muted">{fmtDateTime(b.start, lang)} · {b.participants} · @{s.users.find((u) => u.id === b.userId)?.username}</span></span>
              <Badge tone={b.status === 'cancelled' ? 'red' : 'green'}>{b.status}</Badge>
              {b.status === 'confirmed' && <Button size="sm" variant="outline" onClick={() => { s.cancelBooking(b.id); toast(t('booking.cancelled')) }}>{t('booking.cancel')}</Button>}
            </div>
          ))}
        </Card>
      ) : <Empty>{t('common.none')} · <Link to="/slots" className="text-link">{t('slots.title')}</Link></Empty>)}
      {tab === 'services' && (
        <Card className="divide-y divide-line">
          {services.map((sv) => (
            <div key={sv.id} className="flex flex-wrap items-center gap-3 p-3 text-sm">
              <span className="flex-1">{sv.name}<span className="block text-xs text-muted">{sv.durations.join('/')} min · {sv.capacity}</span></span>
              <label className="flex items-center gap-1 text-xs">€/h <Input type="number" className="h-8 w-20" value={prices[sv.id] ?? sv.pricePerHour} onChange={(e) => setPrices({ ...prices, [sv.id]: Number(e.target.value) })} /></label>
              <Button size="sm" variant="outline" disabled={prices[sv.id] === undefined || !(prices[sv.id] > 0)} onClick={() => { s.setServicePrice(sv.id, prices[sv.id]); setPrices(({ [sv.id]: _, ...rest }) => rest); toast(t('business.priceSaved')) }}>{t('common.save')}</Button>
            </div>
          ))}
        </Card>
      )}
      {tab === 'affiliations' && (affs.length ? (
        <Card className="divide-y divide-line">
          {affs.map((a) => {
            const c = demoCoaches.find((x) => x.id === a.coachId)
            return (
              <div key={a.id} className="flex flex-wrap items-center gap-3 p-3 text-sm">
                <Link to={`/coaches/${a.coachId}`} className="flex-1 font-semibold hover:underline">{c?.name}<span className="block text-xs font-normal text-muted">{c?.qualifications.join(', ')}</span></Link>
                <Badge tone={a.status === 'approved' ? 'green' : a.status === 'rejected' ? 'red' : 'amber'}>{a.status}</Badge>
                {a.status === 'pending' && <><Button size="sm" onClick={() => s.decideAffiliation(a.id, true)}>{t('dev.approve')}</Button><Button size="sm" variant="ghost" onClick={() => s.decideAffiliation(a.id, false)}>{t('dev.reject')}</Button></>}
              </div>
            )
          })}
        </Card>
      ) : <Empty>{t('common.none')}</Empty>)}
      {tab === 'revenue' && (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          <Card className="p-4"><p className="font-display text-2xl font-bold">{eur(gross, lang)}</p><p className="text-xs text-muted">{t('business.revenue')}</p></Card>
          <Card className="p-4"><p className="font-display text-2xl font-bold">{eur(businessPayout(gross, s.platform), lang)}</p><p className="text-xs text-muted">{t('business.payout')} ({s.platform.bookingCommissionPercent} %)</p></Card>
          <Card className="p-4"><p className="font-display text-2xl font-bold">{reservations.length}</p><p className="text-xs text-muted">{t('business.reservations')}</p></Card>
        </div>
      )}
      {tab === 'promote' && <Card className="p-4 text-sm text-muted">{t('label.sponsored')}: {s.events.filter((e) => e.sponsored).map((e) => e.title).join(', ') || '-'}. <Link to="/events" className="text-link">{t('nav.events')}</Link></Card>}
    </div>
  )
}
