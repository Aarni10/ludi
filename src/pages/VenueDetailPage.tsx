import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Clock, Database, Euro, ExternalLink, Heart, Accessibility, Navigation, Phone, Share2, Star, Users, Building2, Flag, Swords } from 'lucide-react'
import { Badge, Button, Card, Empty, SectionTitle, Avatar } from '@/components/ui'
import { DataLabel, DemoBadge } from '@/components/facility/DataLabel'
import { Weather } from '@/components/facility/Weather'
import { BookingSheet } from '@/components/booking/BookingSheet'
import { VenueGames } from '@/components/games/VenueGames'
import { ExternalBookingSheet } from '@/components/booking/ExternalBookingSheet'
import { useBrowser, useI18n, toast } from '@/hooks'
import { useStore } from '@/store/useStore'
import { demoCoaches, getFacility, servicesFor, slotsForFacility } from '@/data'
import { directionsUrl } from '@/lib/geo'
import { openState } from '@/lib/hours'
import { cn, eur, fmtDate, fmtTime, safeExternalUrl } from '@/lib/utils'
import type { Slot } from '@/types'
import { appUrl } from '@/lib/env'

const DAYS = { fi: ['Ma', 'Ti', 'Ke', 'To', 'Pe', 'La', 'Su'], sv: ['Mån', 'Tis', 'Ons', 'Tor', 'Fre', 'Lör', 'Sön'], en: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] }

function Row({ icon: Icon, title, children }: { icon: typeof Clock; title: string; children: React.ReactNode }) {
  return (
    <div className="flex gap-3 border-b border-line py-3 last:border-0">
      <Icon className="mt-0.5 h-5 w-5 shrink-0 text-muted" aria-hidden />
      <div className="min-w-0 flex-1 text-sm"><p className="font-semibold">{title}</p><div className="mt-0.5 text-muted">{children}</div></div>
    </div>
  )
}

export default function VenueDetailPage() {
  const { id = '' } = useParams()
  const nav = useNavigate()
  const { t, lang } = useI18n()
  const f = getFacility(id)
  const s = useStore()
  const openBrowser = useBrowser((x) => x.open)
  const [bookOpen, setBookOpen] = useState(false)
  const [initialSlot, setInitialSlot] = useState<Slot | undefined>()
  const [extOpen, setExtOpen] = useState(false)
  const slots = useMemo(() => (f ? slotsForFacility(f.id, s.bookings, 3) : []), [f, s.bookings])
  if (!f) return <Empty>{t('venue.notFound')}</Empty>

  const fav = s.favourites.includes(f.id)
  const state = openState(f)
  const services = servicesFor(f.id)
  const reviews = s.reviews.filter((r) => r.target.kind === 'facility' && r.target.id === f.id)
  const canReview = s.bookings.some((b) => b.facilityId === f.id && b.status === 'confirmed' && new Date(b.start) < new Date())
  const coachIds = s.affiliations.filter((a) => a.facilityId === f.id && a.status === 'approved').map((a) => a.coachId)
  const coaches = demoCoaches.filter((c) => coachIds.includes(c.id))
  const events = s.events.filter((e) => e.facilityId === f.id)
  const website = safeExternalUrl(f.website)
  const ownerLabel = f.isDemo ? t('venue.ownerDemo') : f.ownerCategory.startsWith('city') ? t('venue.ownerCity') : f.ownerCategory.includes('association') ? t('venue.ownerAssociation') : t('venue.ownerCompany')

  const share = async () => {
    const url = appUrl(`/venues/${f.id}`)
    if (navigator.share) { try { await navigator.share({ title: f.name, url }) } catch { /* cancelled */ } }
    else { await navigator.clipboard?.writeText(url); toast(t('common.copied')) }
  }

  return (
    <div className="pb-24">
      <div className="mb-3 flex items-center justify-between">
        <Button variant="ghost" size="sm" onClick={() => (window.history.length > 1 ? nav(-1) : nav('/venues'))}><ArrowLeft className="h-4 w-4" />{t('common.back')}</Button>
        <div className="flex gap-1">
          <Button variant="ghost" size="icon" onClick={share} aria-label={t('common.share')}><Share2 className="h-5 w-5" /></Button>
          <Button variant="ghost" size="icon" onClick={() => s.toggleFavourite(f.id)} aria-pressed={fav} aria-label={fav ? t('venue.saved') : t('venue.save')}>
            <Heart className={cn('h-5 w-5', fav && 'fill-red-500 text-red-500')} />
          </Button>
        </div>
      </div>

      <div className="relative overflow-hidden rounded-[28px] p-6 text-white shadow-[0_20px_50px_-24px_rgba(0,0,0,0.6)]" style={{ background: `radial-gradient(120% 120% at 100% 0%, ${f.ownership === 'public' ? 'rgba(37,99,235,0.55)' : 'rgba(124,58,237,0.55)'}, transparent 55%), radial-gradient(80% 80% at 0% 100%, rgba(255,208,0,0.35), transparent 60%), #0a0a0a` }}>
        <div className="flex flex-wrap gap-1.5">
          <Badge className="bg-white/20 text-white">{t(`common.${f.ownership}`)}</Badge>
          <Badge className="bg-white/20 text-white">{t(`type.${f.type}` as never)}</Badge>
          <Badge className="bg-white/20 text-white">{f.indoor ? t('common.indoor') : t('common.outdoor')}</Badge>
          {state !== 'unknown' && <Badge className={state === 'open' ? 'bg-emerald-500 text-white' : 'bg-red-500 text-white'}>{state === 'open' ? t('common.open') : t('common.closed')}</Badge>}
        </div>
        <h1 className="mt-3 text-3xl font-bold">{f.name}</h1>
        <p className="mt-1 text-sm text-white/85">{f.address ? `${f.address}, ${f.postalCode} ${f.city}` : f.city}</p>
        <div className="mt-3">{f.isDemo ? <DemoBadge className="bg-white text-purple-700" /> : <DataLabel label="verified" className="bg-white text-emerald-700" />}</div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {f.booking === 'ludi' ? (
          <Button size="lg" className="col-span-2" onClick={() => { setInitialSlot(undefined); setBookOpen(true) }}>{t('venue.book')}</Button>
        ) : website ? (
          <Button size="lg" className="col-span-2" onClick={() => setExtOpen(true)}><ExternalLink className="h-5 w-5" />{t('venue.bookExternal')}</Button>
        ) : null}
        <Link to={`/venues/${f.id}/new-game`} className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-line bg-surface text-sm font-semibold" data-testid="venue-create-game"><Swords className="h-4 w-4" />{t('venueGames.create')}</Link>
        <a href={directionsUrl(f)} target="_blank" rel="noopener noreferrer" className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-line bg-surface text-sm font-semibold"><Navigation className="h-4 w-4" />{t('venue.directions')}</a>
        {website && <Button variant="outline" size="lg" onClick={() => openBrowser(website, f.name)}><ExternalLink className="h-4 w-4" />{t('venue.website')}</Button>}
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_320px]">
        <div>
          <Card className="px-4">
            <Row icon={Users} title={t('venue.sports')}>
              <div className="flex flex-wrap gap-1">{f.sports.map((sp) => <Badge key={sp}>{t(`sport.${sp}` as never)}</Badge>)}</div>
              {services.length > 0 && <ul className="mt-2 space-y-1">{services.map((sv) => <li key={sv.id}>{sv.name} · {eur(sv.pricePerHour, lang)}/h · {sv.capacity} {t('common.participants').toLowerCase()}</li>)}</ul>}
            </Row>
            <Row icon={Clock} title={t('venue.hours')}>
              {f.openingHours ? (
                <ul className="grid grid-cols-2 gap-x-4">{f.openingHours.map((h, i) => <li key={i}>{DAYS[lang][i]} {h ? `${h.open}–${h.close}` : '–'}</li>)}</ul>
              ) : <span className="inline-flex flex-wrap items-center gap-2"><DataLabel label="awaiting" />{t('venue.notVerified')}</span>}
              {f.isDemo && <p className="mt-1 text-xs">{t('label.demoData')}</p>}
            </Row>
            <Row icon={Euro} title={t('venue.prices')}>
              {f.priceNote ?? <span className="inline-flex flex-wrap items-center gap-2"><DataLabel label="awaiting" />{t('venue.notVerified')}</span>}
            </Row>
            <Row icon={Building2} title={t('venue.operator')}>{ownerLabel} <span className="text-xs">({f.ownerCategory})</span></Row>
            <Row icon={Accessibility} title={t('venue.accessibility')}>{f.accessibility ?? <DataLabel label="awaiting" />}</Row>
            <Row icon={Flag} title={t('venue.bookingReq')}>
              {f.booking === 'ludi' ? services[0]?.conditions : f.booking === 'external' ? <span className="inline-flex flex-wrap items-center gap-2"><DataLabel label="external" />{t('venue.externalNote')}</span> : t('common.unknown')}
            </Row>
            <Row icon={Phone} title={t('venue.contact')}>
              {f.phone ? <a className="font-medium text-link" href={`tel:${f.phone.replace(/\s/g, '')}`}>{f.phone}</a> : '–'}
              {website && <p><button className="font-medium text-link underline-offset-2 hover:underline" onClick={() => openBrowser(website, f.name)}>{website.replace(/^https?:\/\//, '').replace(/\/$/, '')}</button></p>}
            </Row>
            <Row icon={Database} title={t('venue.source')}>
              {f.isDemo ? t('label.demoData') : (
                <>LIPAS – {t('label.verified').toLowerCase()} ({f.source.retrieved}). <a href={f.source.url} target="_blank" rel="noopener noreferrer" className="text-link">#{f.source.recordId}</a></>
              )}
            </Row>
          </Card>

          <SectionTitle>{t('venue.slots')}</SectionTitle>
          {slots.length ? (
            <div className="space-y-2">
              <DataLabel label="simulated" />
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {slots.slice(0, 9).map((sl) => (
                  <button key={sl.id} onClick={() => { setInitialSlot(sl); setBookOpen(true) }} className="rounded-xl border border-line bg-surface p-3 text-left text-sm hover:border-primary">
                    <p className="font-semibold">{fmtDate(sl.start, lang)} {fmtTime(sl.start, lang)}</p>
                    <p className="text-xs text-muted">{servicesFor(f.id).find((x) => x.id === sl.serviceId)?.name}</p>
                    <p className="mt-1 text-xs font-semibold">{eur(sl.price, lang)}</p>
                  </button>
                ))}
              </div>
            </div>
          ) : <Empty>{t('venue.noSlots')}</Empty>}

          <VenueGames f={f} />

          {events.length > 0 && (
            <>
              <SectionTitle>{t('venue.eventsOnly')}</SectionTitle>
              <div className="space-y-2">
                {events.map((e) => <Link key={e.id} to={`/events/${e.id}`} className="block rounded-xl border border-line bg-surface p-3 text-sm hover:border-primary"><span className="font-semibold">{e.title}</span> · {fmtDate(e.start, lang)}</Link>)}
              </div>
            </>
          )}

          <SectionTitle action={canReview ? <Link to="/profile/bookings" className="text-xs font-semibold text-link">{t('booking.review')}</Link> : undefined}>{t('venue.reviews')}</SectionTitle>
          {reviews.length ? (
            <div className="space-y-2">
              {reviews.map((r) => {
                const u = s.users.find((x) => x.id === r.authorId)
                return (
                  <Card key={r.id} className="p-3 text-sm">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold">{u?.name ?? '—'}</span>
                      <span className="inline-flex">{Array.from({ length: r.rating }, (_, i) => <Star key={i} className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />)}</span>
                      <button onClick={() => { s.report('review', r.id, 'User report'); toast(t('social.reportSent')) }} className="ml-auto text-xs text-muted hover:text-red-600">{t('common.report')}</button>
                    </div>
                    <p className="mt-1 text-muted">{r.text}</p>
                  </Card>
                )
              })}
            </div>
          ) : <Empty>{t('venue.noReviews')}</Empty>}
        </div>

        <aside className="space-y-4">
          {!f.indoor && <Weather lat={f.lat} lng={f.lng} />}
          {s.roles.includes('coach') && f.isDemo && (() => {
            const me = demoCoaches.find((c) => c.id === 'c-juho')!
            const existing = s.affiliations.find((a) => a.coachId === me.id && a.facilityId === f.id)
            return (
              <Button variant="outline" className="w-full" disabled={!!existing} onClick={() => { s.requestAffiliation(me.id, f.id); toast(t('coaches.requested')) }}>
                {existing ? `${t('coaches.requested')} · ${existing.status}` : t('coaches.requestAffiliation', { name: me.name })}
              </Button>
            )
          })()}
          <Card className="p-4">
            <p className="mb-2 text-sm font-semibold">{t('venue.coaches')}</p>
            {coaches.length ? coaches.map((c) => (
              <Link key={c.id} to={`/coaches/${c.id}`} className="flex items-center gap-3 rounded-xl p-2 hover:bg-ink/5">
                <Avatar name={c.name} color={c.avatarColor} />
                <span className="text-sm"><span className="block font-semibold">{c.name}</span><span className="text-xs text-muted">{c.headline}</span></span>
              </Link>
            )) : <p className="text-sm text-muted">{t('common.none')}</p>}
          </Card>
        </aside>
      </div>

      {bookOpen && <BookingSheet key={initialSlot?.id ?? 'new'} open onClose={() => setBookOpen(false)} facilityId={f.id} initialSlot={initialSlot} />}
      <ExternalBookingSheet facility={f} open={extOpen} onClose={() => setExtOpen(false)} />
    </div>
  )
}
