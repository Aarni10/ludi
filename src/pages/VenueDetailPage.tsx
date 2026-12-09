import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Clock, Euro, ExternalLink, Heart, Accessibility, Navigation, Phone, Share2, Star, Users, Flag, Swords } from 'lucide-react'
import { Button, Card, Empty, SectionTitle } from '@/components/ui'
import { Weather } from '@/components/facility/Weather'
import { BookingSheet } from '@/components/booking/BookingSheet'
import { VenueGames } from '@/components/games/VenueGames'
import { ExternalBookingSheet } from '@/components/booking/ExternalBookingSheet'
import { useBrowser, useI18n, toast } from '@/hooks'
import { useStore } from '@/store/useStore'
import { areaOf, demoCoaches, getFacility, servicesFor, slotsForFacility } from '@/data'
import { AreaView } from '@/components/facility/AreaView'
import { FREE_TYPES } from '@/data/facilities'
import { seasonMonths } from '@/lib/season'
import { directionsUrl } from '@/lib/geo'
import { openState } from '@/lib/hours'
import { cn, eur, fmtDate, fmtTime, safeExternalUrl } from '@/lib/utils'
import type { Slot } from '@/types'
import { appUrl } from '@/lib/env'
import { portraitUrl } from '@/lib/portrait'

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
  if (f.units) return <AreaView f={f} />
  const area = areaOf.has(f.id) ? getFacility(areaOf.get(f.id)!) : undefined

  const fav = s.favourites.includes(f.id)
  const state = openState(f)
  const services = servicesFor(f.id)
  const reviews = s.reviews.filter((r) => r.target.kind === 'facility' && r.target.id === f.id)
  const canReview = s.bookings.some((b) => b.facilityId === f.id && b.status === 'confirmed' && new Date(b.start) < new Date())
  const coachIds = s.affiliations.filter((a) => a.facilityId === f.id && a.status === 'approved').map((a) => a.coachId)
  const coaches = demoCoaches.filter((c) => coachIds.includes(c.id))
  const sportCoaches = coaches.length ? [] : demoCoaches.filter((c) => c.approved && c.sports.some((sp) => f.sports.includes(sp))).slice(0, 3)
  const shownCoaches = coaches.length ? coaches : sportCoaches
  const events = s.events.filter((e) => e.facilityId === f.id)
  const website = safeExternalUrl(f.website)
  const ownerLabel = f.isDemo ? t('venue.ownerCompany') : f.ownerCategory.startsWith('city') ? t('venue.ownerCity') : f.ownerCategory.includes('association') ? t('venue.ownerAssociation') : t('venue.ownerCompany')

  const share = async () => {
    const url = appUrl(`/venues/${f.id}`)
    if (navigator.share) { try { await navigator.share({ title: f.name, url }) } catch { return } }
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

      {area && <Link to={`/venues/${area.id}`} className="mb-1 inline-block text-sm font-semibold text-link">{area.name}</Link>}
      <h1 className="text-3xl font-bold leading-tight">{f.name}</h1>
      {f.closedNow && <p className="mt-2 rounded-xl bg-red-600/10 px-3 py-2 text-sm font-semibold text-red-700 dark:text-red-300" data-testid="season-closed">{t(seasonMonths(f) === 'winter' ? 'season.closedWinterLong' : 'season.closedSummerLong')}</p>}
      {!f.closedNow && seasonMonths(f) && <p className="mt-2 text-sm text-muted">{t(seasonMonths(f) === 'winter' ? 'season.winterOnly' : 'season.summerOnly')}</p>}
      <p className="mt-1 text-sm text-muted">{f.address ? `${f.address}, ${f.postalCode} ${f.city}` : f.city}</p>
      <p className="mt-1 text-sm text-muted">
        {[t(`type.${f.type}` as never), f.indoor ? t('common.indoor') : t('common.outdoor'), ownerLabel].join(' · ')}
        {state !== 'unknown' && <span className={cn('ml-2 font-semibold', state === 'open' ? 'text-emerald-600' : 'text-red-600')}>{state === 'open' ? t('common.open') : t('common.closed')}</span>}
      </p>

      <div className="mt-4 flex flex-wrap gap-2 [&>*]:flex-1 [&>*]:min-w-[30%]">
        {f.booking === 'ludi' ? (
          <Button size="lg" className="!basis-full" onClick={() => { setInitialSlot(undefined); setBookOpen(true) }}>{t('venue.book')}</Button>
        ) : website ? (
          <Button size="lg" className="!basis-full" onClick={() => setExtOpen(true)}><ExternalLink className="h-5 w-5" />{t('venue.bookExternal')}</Button>
        ) : null}
        <Link to={`/venues/${f.id}/new-game`} className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-line bg-surface text-sm font-semibold" data-testid="venue-create-game"><Swords className="h-4 w-4" />{t('venueGames.create')}</Link>
        <a href={directionsUrl(f)} target="_blank" rel="noopener noreferrer" className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-line bg-surface text-sm font-semibold"><Navigation className="h-4 w-4" />{t('venue.directions')}</a>
        {website && <Button variant="outline" className="h-11" onClick={() => openBrowser(website, f.name)}><ExternalLink className="h-4 w-4" />{t('venue.websiteShort')}</Button>}
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_320px]">
        <div>
          <Card className="px-4">
            <Row icon={Users} title={t('venue.sports')}>
              {f.sports.map((sp) => t(`sport.${sp}` as never)).join(', ')}
              {services.length > 0 && <ul className="mt-2 space-y-1">{services.map((sv) => <li key={sv.id}>{sv.name} · {eur(sv.pricePerHour, lang)}/h</li>)}</ul>}
            </Row>
            {f.openingHours && (
              <Row icon={Clock} title={t('venue.hours')}>
                <ul className="grid grid-cols-2 gap-x-4">{f.openingHours.map((h, i) => <li key={i}>{DAYS[lang][i]} {h ? `${h.open}-${h.close}` : '-'}</li>)}</ul>
              </Row>
            )}
            {f.priceNote && <Row icon={Euro} title={t('venue.prices')}>{f.priceNote}</Row>}
            {FREE_TYPES.has(f.type) && <Row icon={Euro} title={t('venue.prices')}>{t('venue.freeUse')}</Row>}
            {f.accessibility && <Row icon={Accessibility} title={t('venue.accessibility')}>{f.accessibility}</Row>}
            {f.booking === 'ludi' && services[0]?.conditions && <Row icon={Flag} title={t('venue.bookingReq')}>{services[0].conditions}</Row>}
            {f.booking !== 'ludi' && !FREE_TYPES.has(f.type) && (!f.openingHours || !f.priceNote) && <p className="border-b border-line py-3 text-sm text-muted last:border-0">{t('venue.notVerified')}</p>}
            {(f.phone || website) && (
              <Row icon={Phone} title={t('venue.contact')}>
                {f.phone && <a className="font-medium text-link" href={`tel:${f.phone.replace(/\s/g, '')}`}>{f.phone}</a>}
                {website && <p><button className="inline-flex items-center gap-1 text-left font-semibold text-link underline-offset-2 hover:underline" onClick={() => openBrowser(website, f.name)} data-testid="venue-website">{f.name}<ExternalLink className="h-3.5 w-3.5 shrink-0" /></button><span className="block text-xs">{new URL(website).hostname.replace(/^www\./, '')}</span></p>}
              </Row>
            )}
          </Card>
          {!f.isDemo && <p className="mt-2 text-xs text-muted">LIPAS <a href={f.source.url} target="_blank" rel="noopener noreferrer" className="text-link">#{f.source.recordId}</a>, {f.source.retrieved}</p>}

          {f.booking === 'ludi' && <SectionTitle>{t('venue.slots')}</SectionTitle>}
          {f.booking !== 'ludi' ? null : slots.length ? (
            <div className="space-y-2">
              <div className="flex flex-wrap gap-2">
                {slots.slice(0, 9).map((sl) => (
                  <button key={sl.id} onClick={() => { setInitialSlot(sl); setBookOpen(true) }} className="rounded-xl border border-line bg-surface px-3 py-2 text-left text-sm hover:border-ink/40" title={servicesFor(f.id).find((x) => x.id === sl.serviceId)?.name}>
                    <span className="font-semibold">{fmtDate(sl.start, lang)} {fmtTime(sl.start, lang)}</span> <span className="text-muted">{eur(sl.price, lang)}</span>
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
                      <span className="font-semibold">{u?.name ?? '-'}</span>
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
          {shownCoaches.length > 0 && <Card className="p-4" data-testid="venue-coaches">
            <p className="text-sm font-semibold">{coaches.length ? t('venue.coaches') : t('venue.sportCoaches')}</p>
            {!coaches.length && <p className="mb-1 text-xs text-muted">{t('venue.sportCoachesNote')}</p>}
            {shownCoaches.map((c) => (
              <Link key={c.id} to={`/coaches/${c.id}`} className="flex items-center gap-3 rounded-xl p-2 hover:bg-ink/5">
                <img src={portraitUrl(c.userId, c.avatarColor)} alt="" width={40} height={40} className="shrink-0 rounded-full" />
                <span className="min-w-0 flex-1 text-sm"><span className="block font-semibold">{c.name}</span><span className="block truncate text-xs text-muted">{c.headline}</span></span>
                <span className="shrink-0 text-sm font-bold">{eur(c.pricePerSession, lang)}</span>
              </Link>
            ))}
            <Link to="/?panel=coaches" className="mt-1 block px-2 text-xs font-semibold text-link">{t('venue.allCoaches')}</Link>
          </Card>}
        </aside>
      </div>

      {bookOpen && <BookingSheet key={initialSlot?.id ?? 'new'} open onClose={() => setBookOpen(false)} facilityId={f.id} initialSlot={initialSlot} />}
      <ExternalBookingSheet facility={f} open={extOpen} onClose={() => setExtOpen(false)} />
    </div>
  )
}
