import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { CheckCircle2, CreditCard, Users, Repeat } from 'lucide-react'
import { Sheet, Button, Chip, Field, Select, Badge } from '@/components/ui'
import { DataLabel } from '@/components/facility/DataLabel'
import { useI18n } from '@/hooks'
import { useStore } from '@/store/useStore'
import { coachSlots, getCoach, getFacility, servicesFor, slotsForFacility } from '@/data'
import { priceBreakdown, priceForDuration } from '@/lib/pricing'
import { cn, eur, fmtDate, fmtTime, isSameDay } from '@/lib/utils'
import type { Booking, Slot } from '@/types'

export function PriceTable({ base, discount = 0 }: { base: number; discount?: number }) {
  const { t, lang } = useI18n()
  const platform = useStore((s) => s.platform)
  const p = priceBreakdown(base, platform, discount)
  return (
    <dl className="space-y-1 rounded-xl bg-ink/5 p-3 text-sm">
      <div className="flex justify-between"><dt>{t('booking.base')}</dt><dd>{eur(p.base, lang)}</dd></div>
      <div className="flex justify-between"><dt>{t('booking.fee')} ({platform.serviceFeePercent} %)</dt><dd>{eur(p.serviceFee, lang)}</dd></div>
      <div className="flex justify-between"><dt>{t('booking.discount')}</dt><dd>−{eur(p.discount, lang)}</dd></div>
      <div className="flex justify-between border-t border-line pt-1 text-base font-bold"><dt>{t('booking.total')}</dt><dd>{eur(p.total, lang)}</dd></div>
    </dl>
  )
}

export function BookingSheet({ open, onClose, facilityId, coachId, initialSlot }: { open: boolean; onClose: () => void; facilityId?: string; coachId?: string; initialSlot?: Slot }) {
  const { t, lang } = useI18n()
  const s = useStore()
  const facility = facilityId ? getFacility(facilityId) : undefined
  const coach = coachId ? getCoach(coachId) : undefined
  const services = facilityId ? servicesFor(facilityId) : []
  const [serviceId, setServiceId] = useState(initialSlot?.serviceId ?? services[0]?.id ?? '')
  const service = services.find((x) => x.id === serviceId)
  const slots = useMemo(() => (coach ? coachSlots(coach.id, s.bookings, 14) : slotsForFacility(facilityId ?? '', s.bookings, 14).filter((x) => x.serviceId === serviceId)), [coach, facilityId, serviceId, s.bookings])
  const days = useMemo(() => Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() + i); return d }), [])
  const [day, setDay] = useState<Date>(() => (initialSlot ? new Date(initialSlot.start) : days[0]))
  const [slot, setSlot] = useState<Slot | null>(initialSlot ?? null)
  const durations = coach ? [coach.sessionMin] : service?.durations ?? [60]
  const [duration, setDuration] = useState<number>(initialSlot?.durationMin ?? durations[0])
  const [participants, setParticipants] = useState(1)
  const [weeks, setWeeks] = useState(1)
  const [done, setDone] = useState<Booking[] | null>(null)

  const pricePerHour = coach ? (coach.pricePerSession * 60) / coach.sessionMin : service?.pricePerHour ?? 0
  const base = priceForDuration(pricePerHour, duration)
  const name = coach ? `${coach.name} – ${t('coaches.book')}` : `${service?.name ?? ''} · ${facility?.name ?? ''}`
  const conditions = coach ? 'Free cancellation up to 24 h before start (demo policy).' : service?.conditions
  const daySlots = slots.filter((x) => isSameDay(new Date(x.start), day))
  const maxParticipants = coach ? 1 : service?.capacity ?? 1

  const reset = () => { setDone(null); setSlot(null); setWeeks(1); setParticipants(1) }
  const close = () => { reset(); onClose() }

  const confirm = () => {
    if (!slot) return
    const created = s.book({ slot: { ...slot, durationMin: duration, price: base }, serviceName: name, participants, recurringWeeks: weeks })
    setDone(created)
  }

  return (
    <Sheet open={open} onClose={close} title={done ? t('booking.confirmed') : `${t('booking.title')}: ${coach?.name ?? facility?.name ?? ''}`} wide>
      {!s.sessionUserId ? (
        <div className="space-y-3 text-sm">
          <p>{t('booking.loginRequired')}</p>
          <div className="flex gap-2">
            <Button onClick={() => s.login()}>{t('auth.demo')}</Button>
            <Link to="/login" onClick={close} className="inline-flex h-10 items-center rounded-xl border border-line px-4 font-semibold">{t('nav.login')}</Link>
          </div>
        </div>
      ) : done ? (
        <div className="space-y-4 text-center">
          <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-500" />
          <p className="text-sm text-muted">{t('booking.confirmedSub')}</p>
          <ul className="space-y-1 text-sm">
            {done.map((b) => <li key={b.id} className="font-semibold">{fmtDate(b.start, lang)} {fmtTime(b.start, lang)} · {eur(b.price.total, lang)}</li>)}
          </ul>
          <DataLabel label="simulated" />
          <div className="flex justify-center gap-2">
            <Link to="/profile/bookings" onClick={close} className="inline-flex h-10 items-center rounded-xl bg-primary px-4 text-sm font-semibold text-primary-fg">{t('booking.viewBookings')}</Link>
            <Button variant="outline" onClick={close}>{t('common.close')}</Button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <DataLabel label="simulated" />
          {services.length > 1 && (
            <Field label={t('booking.service')} htmlFor="bk-service">
              <Select id="bk-service" value={serviceId} onChange={(e) => { setServiceId(e.target.value); setSlot(null); const sv = services.find((x) => x.id === e.target.value); if (sv) setDuration(sv.durations[0]) }}>
                {services.map((sv) => <option key={sv.id} value={sv.id}>{sv.name} – {eur(sv.pricePerHour, lang)}/h</option>)}
              </Select>
            </Field>
          )}
          <div>
            <p className="mb-2 text-xs font-semibold text-muted">{t('common.date')}</p>
            <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 scrollbar-none">
              {days.map((d) => <Chip key={d.toISOString()} active={isSameDay(d, day)} onClick={() => { setDay(d); setSlot(null) }}>{fmtDate(d.toISOString(), lang)}</Chip>)}
            </div>
          </div>
          <div>
            <p className="mb-2 text-xs font-semibold text-muted">{t('booking.chooseTime')}</p>
            {daySlots.length ? (
              <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
                {daySlots.map((x) => (
                  <button key={x.id} onClick={() => setSlot(x)} aria-pressed={slot?.id === x.id}
                    className={cn('h-10 rounded-xl border text-sm font-semibold', slot?.id === x.id ? 'border-primary bg-primary text-primary-fg' : 'border-line hover:border-primary')}>
                    {fmtTime(x.start, lang)}
                  </button>
                ))}
              </div>
            ) : <p className="text-sm text-muted">{t('slots.empty')}</p>}
          </div>
          <div className="grid grid-cols-3 gap-3">
            <Field label={t('common.duration')} htmlFor="bk-dur">
              <Select id="bk-dur" value={duration} onChange={(e) => setDuration(Number(e.target.value))}>
                {durations.map((d) => <option key={d} value={d}>{d} {t('common.min')}</option>)}
              </Select>
            </Field>
            <Field label={t('booking.participants')} htmlFor="bk-part">
              <Select id="bk-part" value={participants} onChange={(e) => setParticipants(Number(e.target.value))} disabled={maxParticipants <= 1}>
                {Array.from({ length: Math.max(1, maxParticipants) }, (_, i) => i + 1).map((n) => <option key={n} value={n}>{n}</option>)}
              </Select>
            </Field>
            <Field label={t('booking.recurring')} htmlFor="bk-rec">
              <Select id="bk-rec" value={weeks} onChange={(e) => setWeeks(Number(e.target.value))}>
                {[1, 2, 4, 8].map((n) => <option key={n} value={n}>{n === 1 ? t('common.no') : `${n} ${t('booking.weeks')}`}</option>)}
              </Select>
            </Field>
          </div>
          <div className="flex flex-wrap gap-2 text-xs">
            {participants > 1 && <Badge tone="blue"><Users className="h-3 w-3" />{t('booking.group')}</Badge>}
            {weeks > 1 && <Badge tone="blue"><Repeat className="h-3 w-3" />{weeks}× </Badge>}
          </div>
          <PriceTable base={base} />
          {weeks > 1 && <p className="text-xs text-muted">× {weeks} {t('booking.weeks')}</p>}
          <div className="rounded-xl border border-line p-3 text-xs">
            <p className="font-semibold">{t('booking.conditions')}</p>
            <p className="mt-1 text-muted">{conditions}</p>
          </div>
          <div>
            <Button size="lg" className="w-full" disabled={!slot} onClick={confirm}><CreditCard className="h-5 w-5" />{t('booking.pay')}</Button>
            <p className="mt-2 text-center text-xs text-muted">{t('booking.paySub')}</p>
          </div>
        </div>
      )}
    </Sheet>
  )
}
