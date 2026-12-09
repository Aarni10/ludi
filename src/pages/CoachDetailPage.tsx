import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Award, Building2, Globe, MapPin, Star } from 'lucide-react'
import { Avatar, Badge, Button, Card, Empty, SectionTitle } from '@/components/ui'
import { DataLabel, DemoBadge } from '@/components/facility/DataLabel'
import { BookingSheet } from '@/components/booking/BookingSheet'
import { useI18n } from '@/hooks'
import { useStore } from '@/store/useStore'
import { coachSlots, getCoach, getFacility } from '@/data'
import { eur, fmtDate, fmtTime } from '@/lib/utils'
import type { Slot } from '@/types'

export default function CoachDetailPage() {
  const { id = '' } = useParams()
  const { t, lang } = useI18n()
  const nav = useNavigate()
  const c = getCoach(id)
  const s = useStore()
  const [slot, setSlot] = useState<Slot | undefined>()
  const [open, setOpen] = useState(false)
  const slots = useMemo(() => (c ? coachSlots(c.id, s.bookings, 5) : []), [c, s.bookings])
  if (!c) return <Empty>{t('coaches.notFound')}</Empty>
  const aff = s.affiliations.filter((a) => a.coachId === c.id && a.status === 'approved')
  const reviews = s.reviews.filter((r) => r.target.kind === 'coach' && r.target.id === c.id)
  return (
    <div className="pb-24">
      <Button variant="ghost" size="sm" onClick={() => nav(-1)} className="mb-3"><ArrowLeft className="h-4 w-4" />{t('common.back')}</Button>
      <Card className="p-5">
        <div className="flex flex-wrap items-center gap-4">
          <Avatar name={c.name} color={c.avatarColor} size={72} />
          <div>
            <h1 className="text-2xl font-bold">{c.name}</h1>
            <p className="text-sm text-muted">{c.headline}</p>
            <div className="mt-2 flex flex-wrap gap-1">
              {aff.length ? aff.map((a) => <Link key={a.id} to={`/venues/${a.facilityId}`}><Badge tone="green"><Building2 className="h-3 w-3" />{t('coaches.affiliated')}: {getFacility(a.facilityId)?.name}</Badge></Link>) : <Badge>{t('coaches.independent')}</Badge>}
              <DemoBadge />
            </div>
          </div>
          <div className="ml-auto text-right">
            <p className="text-2xl font-bold">{eur(c.pricePerSession, lang)}</p>
            <p className="text-xs text-muted">{t('coaches.perSession')} · {c.sessionMin} min</p>
            <Button className="mt-2" onClick={() => { setSlot(undefined); setOpen(true) }}>{t('coaches.book')}</Button>
          </div>
        </div>
        <p className="mt-4 text-sm">{c.intro}</p>
        <div className="mt-4 grid gap-3 text-sm sm:grid-cols-3">
          <p className="flex items-center gap-2"><Award className="h-4 w-4 text-muted" />{t('coaches.experience', { n: c.experienceYears })}</p>
          <p className="flex items-center gap-2"><Globe className="h-4 w-4 text-muted" />{t('coaches.languages')}: {c.languages.join(', ').toUpperCase()}</p>
          <p className="flex items-center gap-2"><MapPin className="h-4 w-4 text-muted" />{t('coaches.area')}: {c.area}</p>
        </div>
      </Card>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <Card className="p-4">
          <p className="mb-2 font-semibold">{t('coaches.qualifications')}</p>
          <ul className="list-inside list-disc text-sm text-muted">{c.qualifications.map((q) => <li key={q}>{q}</li>)}</ul>
        </Card>
        <Card className="p-4">
          <p className="mb-2 font-semibold">{t('coaches.specialisations')}</p>
          <div className="flex flex-wrap gap-1">{c.specialisations.map((q) => <Badge key={q}>{q}</Badge>)}{c.sports.map((sp) => <Badge key={sp} tone="primary">{t(`sport.${sp}` as never)}</Badge>)}</div>
        </Card>
      </div>
      <SectionTitle action={<DataLabel label="simulated" />}>{t('venue.slots')}</SectionTitle>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {slots.slice(0, 8).map((sl) => (
          <button key={sl.id} onClick={() => { setSlot(sl); setOpen(true) }} className="rounded-xl border border-line bg-surface p-3 text-left text-sm hover:border-primary">
            <p className="font-semibold">{fmtDate(sl.start, lang)}</p><p className="text-xs text-muted">{fmtTime(sl.start, lang)}</p>
          </button>
        ))}
      </div>
      <SectionTitle>{t('venue.reviews')}</SectionTitle>
      {reviews.length ? reviews.map((r) => (
        <Card key={r.id} className="mb-2 p-3 text-sm">
          <span className="inline-flex">{Array.from({ length: r.rating }, (_, i) => <Star key={i} className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />)}</span>
          <p className="text-muted">{r.text}</p>
        </Card>
      )) : <Empty>{t('venue.noReviews')}</Empty>}
      {open && <BookingSheet key={slot?.id ?? 'c'} open onClose={() => setOpen(false)} coachId={c.id} initialSlot={slot} />}
    </div>
  )
}
