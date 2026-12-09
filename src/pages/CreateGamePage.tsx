import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { AlertTriangle, ArrowLeft, Check, CheckCircle2, Lock, MapPin, Search, ShieldCheck, Users } from 'lucide-react'
import { Badge, Button, Card, Chip, Empty, Field, Input, PageHeader, Select, Switch, Textarea } from '@/components/ui'
import { DataLabel, DemoBadge } from '@/components/facility/DataLabel'
import { LoginGate } from '@/components/social/LoginGate'
import { UserAvatar } from '@/components/social/People'
import { useI18n, toast } from '@/hooks'
import { useStore, useMe } from '@/store/useStore'
import { allFacilities, getFacility, isExclusiveService, servicesFor, slotsForFacility } from '@/data'
import { priceBreakdown, priceForDuration } from '@/lib/pricing'
import { validateGame } from '@/lib/validation'
import { courtConflict } from '@/lib/games'
import { displayName, friendIdsOf, isBlockedEitherWay } from '@/lib/social'
import { cn, eur, fmtDate, fmtTime, isSameDay } from '@/lib/utils'
import type { Competitiveness, Intensity, SportId } from '@/types'
import type { TKey } from '@/i18n'

const STEPS: TKey[] = ['wizard.venue', 'wizard.time', 'wizard.visibility', 'wizard.sport', 'wizard.details', 'wizard.players', 'wizard.skill', 'wizard.fee', 'wizard.invite', 'wizard.confirm']
const pad = (n: number) => String(n).padStart(2, '0')
const localDate = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

function Summary({ k, v }: { k: TKey; v: React.ReactNode }) {
  const { t } = useI18n()
  return <div className="flex justify-between gap-3 border-b border-line py-2 text-sm last:border-0"><span className="text-muted">{t(k)}</span><span className="text-right font-semibold">{v}</span></div>
}

/** Create a game in ten steps. At LUDI partner venues the court is booked together with the game. */
export default function CreateGamePage() {
  const { id: routeVenue } = useParams()
  const [params] = useSearchParams()
  const { t, lang } = useI18n()
  const nav = useNavigate()
  const me = useMe()
  const s = useStore()
  const initialStart = params.get('start') ? new Date(params.get('start')!) : null
  const [step, setStep] = useState(0)
  const [venueId, setVenueId] = useState(routeVenue ?? params.get('venue') ?? '')
  const [venueQuery, setVenueQuery] = useState('')
  const venue = getFacility(venueId)
  const services = venue ? servicesFor(venue.id) : []
  const ludi = venue?.booking === 'ludi' && services.length > 0
  const [serviceId, setServiceId] = useState('')
  const service = services.find((x) => x.id === serviceId)
  const [courtName, setCourtName] = useState('')
  const days = useMemo(() => Array.from({ length: 14 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() + i); d.setHours(0, 0, 0, 0); return d }), [])
  const [day, setDay] = useState<Date>(initialStart ?? days[0])
  const [slotStart, setSlotStart] = useState<string>('')
  const [date, setDate] = useState(localDate(initialStart ?? new Date(Date.now() + 86_400_000)))
  const [time, setTime] = useState(initialStart ? `${pad(initialStart.getHours())}:${pad(initialStart.getMinutes())}` : '18:00')
  const [duration, setDuration] = useState(90)
  const [visibility, setVisibility] = useState<'public' | 'private'>('public')
  const [linkJoin, setLinkJoin] = useState(false)
  const [sport, setSport] = useState<SportId | ''>((params.get('sport') as SportId) ?? '')
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [minPlayers, setMinPlayers] = useState(4)
  const [maxPlayers, setMaxPlayers] = useState(10)
  const [skill, setSkill] = useState(3)
  const [competitiveness, setCompetitiveness] = useState<Competitiveness>('casual')
  const [intensity, setIntensity] = useState<Intensity>('moderate')
  const [ageMin, setAgeMin] = useState(18)
  const [ageMax, setAgeMax] = useState(99)
  const [price, setPrice] = useState(0)
  const [paymentMethod, setPaymentMethod] = useState<'free' | 'in_app' | 'on_site'>('free')
  const [recurring, setRecurring] = useState(false)
  const [invitees, setInvitees] = useState<string[]>(() => (params.get('invite') ?? '').split(',').filter(Boolean))
  const [error, setError] = useState('')
  const asBusiness = params.get('org') === 'business' && s.roles.includes('business') && !!venue?.businessId && s.myBusinessIds.includes(venue.businessId)

  const slots = useMemo(() => (ludi && service ? slotsForFacility(venue!.id, s.bookings, 14).filter((x) => x.serviceId === service.id) : []), [ludi, service, venue, s.bookings])
  const daySlots = slots.filter((x) => isSameDay(new Date(x.start), day))
  const start = ludi ? slotStart : date && time ? new Date(`${date}T${time}`).toISOString() : ''
  const conflict = ludi && service && start && isExclusiveService(service.id) ? courtConflict(s.bookings, service.id, start, duration) : undefined
  const sportOptions: SportId[] = service ? [...new Set([service.sport, ...(venue?.sports ?? [])])] : venue?.sports ?? []
  const capacity = service?.capacity ?? 100
  const courtCost = ludi && service ? priceForDuration(service.pricePerHour, duration) : 0
  const friends = friendIdsOf(s.friendRequests, me).filter((f) => !isBlockedEitherWay(s.blocks, me, f))
  const venues = useMemo(() => allFacilities.filter((f) => !venueQuery || `${f.name} ${f.city}`.toLowerCase().includes(venueQuery.toLowerCase()))
    .sort((a, b) => Number(b.booking === 'ludi') - Number(a.booking === 'ludi') || a.name.localeCompare(b.name)).slice(0, 30), [venueQuery])

  const valid: boolean[] = [
    !!venue && (!ludi || !!service),
    !!start && new Date(start) > new Date() && !conflict && duration >= 15,
    true,
    !!sport,
    title.trim().length >= 3 && title.length <= 80,
    minPlayers >= 2 && maxPlayers >= minPlayers && maxPlayers <= capacity,
    ageMin >= 13 && ageMax <= 99 && ageMin <= ageMax,
    price >= 0 && price <= 500 && !(price > 0 && paymentMethod === 'free'),
    true,
    true,
  ]

  const submit = () => {
    setError('')
    const errs = validateGame({
      sport, title, description, facilityId: venueId, date: start ? localDate(new Date(start)) : '', time: start ? `${pad(new Date(start).getHours())}:${pad(new Date(start).getMinutes())}` : '',
      durationMin: duration, minPlayers, maxPlayers, ageMin, ageMax, skill, competitiveness, intensity, visibility, price, paymentMethod,
    })
    if (Object.keys(errs).length) { setError(t('auth.invalid')); return }
    const r = s.createGame({
      sport: sport as SportId, title: title.trim(), description: description.trim(), facilityId: venueId, start, durationMin: duration,
      minPlayers, maxPlayers, ageMin, ageMax, skill: skill as 1, competitiveness, intensity, visibility, price, paymentMethod, recurringWeekly: recurring,
      organizer: asBusiness && venue?.businessId ? { kind: 'business', id: venue.businessId } : undefined,
      serviceId: ludi ? serviceId : undefined, courtName: ludi ? undefined : courtName.trim() || undefined, inviteLinkEnabled: visibility === 'private' ? linkJoin : undefined,
    }, { inviteIds: invitees })
    if (!r.ok) {
      if (r.error === 'conflict') { setError(t('wizard.conflict')); setStep(1); setSlotStart('') } else setError(t(`wizard.error.${r.error}` as TKey))
      return
    }
    toast(r.invited.length ? `${t('games.created')} · ${t('invite.sent', { n: r.invited.length })}` : t('games.created'))
    nav(`/games/${r.game.id}`, { replace: true })
  }

  return (
    <LoginGate>
      <Button variant="ghost" size="sm" onClick={() => (step > 0 ? setStep(step - 1) : nav(-1))} className="mb-3"><ArrowLeft className="h-4 w-4" />{t('common.back')}</Button>
      <PageHeader title={asBusiness ? t('business.createGame') : t('games.create')} subtitle={venue ? venue.name : t('wizard.subtitle')} />
      <div className="mb-4">
        <div className="flex items-center justify-between text-xs font-semibold text-muted"><span>{t('wizard.step', { n: step + 1, total: STEPS.length })}</span><span data-testid="wizard-step-title">{t(STEPS[step])}</span></div>
        <div className="mt-2 flex gap-1" aria-hidden>{STEPS.map((_, i) => <span key={i} className={cn('h-1.5 flex-1 rounded-full', i <= step ? 'bg-primary' : 'bg-ink/10')} />)}</div>
      </div>

      <Card className="space-y-4 p-4" data-testid={`wizard-step-${step + 1}`}>
        <h2 className="text-lg font-bold">{t(STEPS[step])}</h2>

        {step === 0 && (
          <>
            {!routeVenue && (
              <div className="space-y-2">
                <div className="relative"><Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" /><Input className="pl-10" value={venueQuery} onChange={(e) => setVenueQuery(e.target.value)} placeholder={t('wizard.searchVenue')} aria-label={t('wizard.searchVenue')} /></div>
                <div className="max-h-64 space-y-1 overflow-y-auto">
                  {venues.map((f) => (
                    <button key={f.id} type="button" onClick={() => { setVenueId(f.id); setServiceId(''); setSlotStart('') }} aria-pressed={venueId === f.id}
                      className={cn('flex w-full items-center gap-3 rounded-2xl border p-2.5 text-left text-sm', venueId === f.id ? 'border-primary bg-primary/10' : 'border-line hover:bg-ink/5')}>
                      <MapPin className="h-4 w-4 shrink-0 text-muted" />
                      <span className="min-w-0 flex-1"><span className="block truncate font-semibold">{f.name}</span><span className="text-xs text-muted">{f.city} · {f.sports.slice(0, 3).map((x) => t(`sport.${x}` as TKey)).join(', ')}</span></span>
                      {f.booking === 'ludi' ? <Badge tone="green">{t('wizard.bookable')}</Badge> : <Badge tone="blue">{t('wizard.externalShort')}</Badge>}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {venue && ludi && (
              <div className="space-y-2">
                <p className="text-xs font-semibold text-muted">{t('wizard.chooseCourt')}</p>
                {services.map((sv) => (
                  <button key={sv.id} type="button" onClick={() => { setServiceId(sv.id); setDuration(sv.durations[0]); setSlotStart(''); setSport(sv.sport); setMaxPlayers(Math.min(maxPlayers, sv.capacity)); setMinPlayers(Math.min(minPlayers, sv.capacity)) }}
                    aria-pressed={serviceId === sv.id} className={cn('w-full rounded-2xl border p-3 text-left text-sm', serviceId === sv.id ? 'border-primary bg-primary/10' : 'border-line hover:bg-ink/5')}>
                    <span className="block font-semibold">{sv.name}</span>
                    <span className="text-xs text-muted">{eur(sv.pricePerHour, lang)}/h · {t('wizard.capacity', { n: sv.capacity })} · {sv.durations.join('/')} min</span>
                  </button>
                ))}
                <DataLabel label="simulated" />
              </div>
            )}
            {venue && !ludi && (
              <>
                <Field label={`${t('wizard.courtName')} (${t('common.optional')})`} htmlFor="w-court"><Input id="w-court" value={courtName} onChange={(e) => setCourtName(e.target.value)} maxLength={60} placeholder={t('wizard.courtPlaceholder')} /></Field>
                <div className="flex items-start gap-2 rounded-2xl bg-amber-400/15 p-3 text-xs text-amber-900 dark:text-amber-200"><AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" /><span>{t('wizard.externalNote')}</span></div>
              </>
            )}
          </>
        )}

        {step === 1 && (ludi ? (
          <>
            <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 scrollbar-none">
              {days.map((d) => <Chip key={d.toISOString()} active={isSameDay(d, day)} onClick={() => { setDay(d); setSlotStart('') }}>{fmtDate(d.toISOString(), lang)}</Chip>)}
            </div>
            {daySlots.length ? (
              <div className="grid grid-cols-4 gap-2 sm:grid-cols-6" data-testid="free-slots">
                {daySlots.map((x) => (
                  <button key={x.id} type="button" onClick={() => setSlotStart(x.start)} aria-pressed={slotStart === x.start}
                    className={cn('h-10 rounded-xl border text-sm font-semibold', slotStart === x.start ? 'border-primary bg-primary text-primary-fg' : 'border-line hover:border-primary')}>{fmtTime(x.start, lang)}</button>
                ))}
              </div>
            ) : <Empty>{t('wizard.noFreeSlots')}</Empty>}
            <Field label={t('common.duration')} htmlFor="w-dur">
              <Select id="w-dur" value={duration} onChange={(e) => setDuration(Number(e.target.value))}>{(service?.durations ?? [60]).map((d) => <option key={d} value={d}>{d} {t('common.min')}</option>)}</Select>
            </Field>
            {conflict && <p className="text-sm text-red-600" role="alert">{t('wizard.conflict')}</p>}
            <p className="text-xs text-muted">{t('wizard.slotsNote')}</p>
          </>
        ) : (
          <>
            <div className="grid grid-cols-3 gap-3">
              <Field label={t('common.date')} htmlFor="w-date"><Input id="w-date" type="date" value={date} min={localDate(new Date())} onChange={(e) => setDate(e.target.value)} /></Field>
              <Field label={t('common.time')} htmlFor="w-time"><Input id="w-time" type="time" value={time} onChange={(e) => setTime(e.target.value)} /></Field>
              <Field label={`${t('common.duration')} (min)`} htmlFor="w-dur2"><Input id="w-dur2" type="number" min={15} max={480} step={15} value={duration} onChange={(e) => setDuration(Number(e.target.value))} /></Field>
            </div>
            {start && new Date(start) <= new Date() && <p className="text-sm text-red-600">{t('wizard.past')}</p>}
            <p className="text-xs text-muted">{t('wizard.externalTime')}</p>
          </>
        ))}

        {step === 2 && (
          <div className="space-y-2">
            {(['public', 'private'] as const).map((v) => (
              <button key={v} type="button" onClick={() => setVisibility(v)} aria-pressed={visibility === v} className={cn('w-full rounded-2xl border p-3 text-left', visibility === v ? 'border-primary bg-primary/10' : 'border-line hover:bg-ink/5')}>
                <span className="flex items-center gap-2 font-semibold">{v === 'private' ? <Lock className="h-4 w-4" /> : <Users className="h-4 w-4" />}{t(`common.${v}` as TKey)}</span>
                <span className="text-xs text-muted">{t(`wizard.${v}Note` as TKey)}</span>
              </button>
            ))}
            {visibility === 'private' && <div><Switch id="w-link" checked={linkJoin} onChange={setLinkJoin} label={t('games.inviteLink')} /><p className="text-xs text-muted">{t('games.inviteLinkNote')}</p></div>}
          </div>
        )}

        {step === 3 && (
          <div className="flex flex-wrap gap-2">
            {sportOptions.map((x) => <Chip key={x} active={sport === x} onClick={() => setSport(x)}>{t(`sport.${x}` as TKey)}</Chip>)}
          </div>
        )}

        {step === 4 && (
          <>
            <Field label={t('games.titleField')} htmlFor="w-title" hint={t('wizard.titleHint')}><Input id="w-title" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={80} /></Field>
            <Field label={`${t('common.description')} (${t('common.optional')})`} htmlFor="w-desc"><Textarea id="w-desc" value={description} onChange={(e) => setDescription(e.target.value)} maxLength={1000} /></Field>
          </>
        )}

        {step === 5 && (
          <>
            <div className="grid grid-cols-2 gap-3">
              <Field label={t('games.minPlayers')} htmlFor="w-min"><Input id="w-min" type="number" min={2} max={capacity} value={minPlayers} onChange={(e) => setMinPlayers(Number(e.target.value))} /></Field>
              <Field label={t('games.maxPlayers')} htmlFor="w-max"><Input id="w-max" type="number" min={2} max={capacity} value={maxPlayers} onChange={(e) => setMaxPlayers(Number(e.target.value))} /></Field>
            </div>
            {service && <p className="text-xs text-muted">{t('wizard.capacityNote', { n: service.capacity })}</p>}
            {!valid[5] && <p className="text-sm text-red-600">{t('wizard.playersInvalid')}</p>}
          </>
        )}

        {step === 6 && (
          <>
            <Field label={`${t('games.skill')}: ${skill}/5`} htmlFor="w-skill"><input id="w-skill" type="range" min={1} max={5} value={skill} onChange={(e) => setSkill(Number(e.target.value))} className="w-full accent-[var(--c-primary)]" /></Field>
            <p className="-mt-2 text-xs text-muted">{t(`wizard.skill${skill}` as TKey)}</p>
            <div className="grid grid-cols-2 gap-3">
              <Field label={t('games.competitiveness')} htmlFor="w-comp"><Select id="w-comp" value={competitiveness} onChange={(e) => setCompetitiveness(e.target.value as Competitiveness)}>{(['casual', 'serious', 'competitive'] as const).map((x) => <option key={x} value={x}>{t(`games.${x}` as TKey)}</option>)}</Select></Field>
              <Field label={t('games.intensity')} htmlFor="w-int"><Select id="w-int" value={intensity} onChange={(e) => setIntensity(e.target.value as Intensity)}>{(['relaxed', 'moderate', 'high'] as const).map((x) => <option key={x} value={x}>{t(`games.${x}` as TKey)}</option>)}</Select></Field>
              <Field label={`${t('games.age')} min`} htmlFor="w-amin"><Input id="w-amin" type="number" min={13} max={99} value={ageMin} onChange={(e) => setAgeMin(Number(e.target.value))} /></Field>
              <Field label={`${t('games.age')} max`} htmlFor="w-amax"><Input id="w-amax" type="number" min={13} max={99} value={ageMax} onChange={(e) => setAgeMax(Number(e.target.value))} /></Field>
            </div>
            <Switch checked={recurring} onChange={setRecurring} label={t('games.recurring')} id="w-rec" />
          </>
        )}

        {step === 7 && (
          <>
            {courtCost > 0 && (
              <div className="rounded-2xl bg-ink/5 p-3 text-sm">
                <p>{t('wizard.courtCost', { amount: eur(priceBreakdown(courtCost, s.platform).total, lang) })}</p>
                <button type="button" className="mt-1 text-xs font-semibold text-link" onClick={() => { setPrice(Math.ceil((courtCost / maxPlayers) * 2) / 2); setPaymentMethod('in_app') }}>{t('wizard.splitCost', { amount: eur(Math.ceil((courtCost / maxPlayers) * 2) / 2, lang), n: maxPlayers })}</button>
              </div>
            )}
            <div className="grid grid-cols-2 gap-3">
              <Field label={`${t('wizard.feePerPlayer')} (€)`} htmlFor="w-price"><Input id="w-price" type="number" min={0} max={500} step={0.5} value={price} onChange={(e) => { const v = Number(e.target.value); setPrice(v); if (v > 0 && paymentMethod === 'free') setPaymentMethod('in_app'); if (v === 0) setPaymentMethod('free') }} /></Field>
              <Field label={t('games.payment')} htmlFor="w-pay"><Select id="w-pay" value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value as 'free')}><option value="free">{t('games.payFree')}</option><option value="in_app">{t('games.payInApp')}</option><option value="on_site">{t('games.payOnSite')}</option></Select></Field>
            </div>
            {price > 0 && paymentMethod === 'in_app' && <p className="text-xs text-muted">{t('wizard.feeNote', { amount: eur(priceBreakdown(price, s.platform).total, lang) })}</p>}
            {!valid[7] && <p className="text-sm text-red-600">{t('wizard.feeInvalid')}</p>}
          </>
        )}

        {step === 8 && (friends.length ? (
          <div className="max-h-72 space-y-1 overflow-y-auto">
            {friends.map((fid) => {
              const u = s.users.find((x) => x.id === fid)
              const on = invitees.includes(fid)
              return (
                <button key={fid} type="button" onClick={() => setInvitees(on ? invitees.filter((x) => x !== fid) : [...invitees, fid])} aria-pressed={on}
                  className={cn('flex w-full items-center gap-3 rounded-2xl p-2 text-left text-sm', on ? 'bg-primary/15' : 'hover:bg-ink/5')}>
                  <UserAvatar user={u} size={32} /><span className="flex-1 font-semibold">{displayName(u, me)}</span>
                  <span className={cn('flex h-6 w-6 items-center justify-center rounded-full border', on ? 'border-transparent bg-primary text-primary-fg' : 'border-line')}>{on && <Check className="h-4 w-4" />}</span>
                </button>
              )
            })}
            {invitees.length >= maxPlayers && <p className="text-xs text-amber-700">{t('wizard.tooManyInvites', { n: maxPlayers - 1 })}</p>}
          </div>
        ) : <Empty>{t('friends.emptyAll')} <Link to="/friends?tab=suggested" className="text-link">{t('friends.seeSuggestions')}</Link></Empty>)}

        {step === 9 && (
          <>
            <div>
              <Summary k="games.venue" v={<>{venue?.name}{service ? ` · ${service.name}` : courtName ? ` · ${courtName}` : ''}</>} />
              <Summary k="common.time" v={start ? `${fmtDate(start, lang)} ${fmtTime(start, lang)} · ${duration} min` : '—'} />
              <Summary k="games.visibility" v={t(`common.${visibility}` as TKey)} />
              <Summary k="common.sport" v={sport ? t(`sport.${sport}` as TKey) : '—'} />
              <Summary k="games.titleField" v={title} />
              <Summary k="common.participants" v={`${minPlayers}–${maxPlayers}`} />
              <Summary k="games.skill" v={`${skill}/5 · ${t(`games.${competitiveness}` as TKey)}`} />
              <Summary k="wizard.feePerPlayer" v={price > 0 ? `${eur(price, lang)} · ${t(paymentMethod === 'in_app' ? 'games.payInApp' : 'games.payOnSite')}` : t('games.payFree')} />
              <Summary k="wizard.invite" v={invitees.length ? invitees.map((x) => displayName(s.users.find((u) => u.id === x), me)).join(', ') : '—'} />
            </div>
            {ludi ? (
              <div className="space-y-2 rounded-2xl bg-emerald-500/10 p-3 text-sm text-emerald-900 dark:text-emerald-200">
                <p className="flex items-center gap-2 font-semibold"><ShieldCheck className="h-4 w-4" />{t('wizard.bookingIncluded')}</p>
                <p className="text-xs">{t('wizard.bookingCost', { amount: eur(priceBreakdown(courtCost, s.platform).total, lang) })}</p>
                <DemoBadge />
              </div>
            ) : (
              <div className="flex items-start gap-2 rounded-2xl bg-amber-400/15 p-3 text-xs text-amber-900 dark:text-amber-200" data-testid="wizard-external"><AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" /><span>{t('wizard.externalConfirm')}</span></div>
            )}
          </>
        )}

        {error && <p className="text-sm text-red-600" role="alert">{error}</p>}
        <div className="flex gap-2 pt-2">
          {step > 0 && <Button variant="outline" size="lg" onClick={() => setStep(step - 1)}>{t('common.back')}</Button>}
          {step < STEPS.length - 1
            ? <Button size="lg" className="flex-1" disabled={!valid[step]} onClick={() => { setError(''); setStep(step + 1) }}>{t('common.next')}</Button>
            : <Button size="lg" className="flex-1" onClick={submit} data-testid="wizard-submit"><CheckCircle2 className="h-5 w-5" />{ludi ? t('wizard.confirmBooking') : t('wizard.confirmGame')}</Button>}
        </div>
      </Card>
    </LoginGate>
  )
}
