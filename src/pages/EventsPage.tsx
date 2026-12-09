import { useState } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, Calendar, MapPin, Megaphone, Trophy, Users } from 'lucide-react'
import { PageHeader, Card, Badge, Button, Empty, SectionTitle, Tabs, Input } from '@/components/ui'
import { PriceTable } from '@/components/booking/BookingSheet'
import { useI18n, toast } from '@/hooks'
import { useStore, useMe } from '@/store/useStore'
import { demoFacilities, getClub, getFacility } from '@/data'
import { champion, standings } from '@/lib/bracket'
import { eur, fmtDate, fmtTime } from '@/lib/utils'
import { portraitUrl } from '@/lib/portrait'

export function EventsPage() {
  const { t, lang } = useI18n()
  const events = useStore((s) => s.events)
  return (
    <div>
      <PageHeader title={t('events.title')} />
      <div className="grid gap-3 md:grid-cols-2">
        {[...events].sort((a, b) => Number(!!b.sponsored) - Number(!!a.sponsored) || a.start.localeCompare(b.start)).map((e) => (
          <Card key={e.id} className="relative p-4">
            <div className="flex flex-wrap gap-1">
              <Badge tone="primary">{t(`eventKind.${e.kind}` as never)}</Badge>
              <Badge>{t(`sport.${e.sport}` as never)}</Badge>
              {e.sponsored && <Badge tone="amber"><Megaphone className="h-3 w-3" />{t('label.sponsored')}</Badge>}
            </div>
            <Link to={`/events/${e.id}`} className="mt-2 block font-semibold after:absolute after:inset-0">{e.title}</Link>
            <p className="mt-1 text-xs text-muted">{fmtDate(e.start, lang)} {fmtTime(e.start, lang)} · {getFacility(e.facilityId)?.name}</p>
            <p className="text-xs text-muted">{e.registered.length}/{e.capacity} · {e.fee ? eur(e.fee, lang) : t('common.free')}</p>
          </Card>
        ))}
      </div>
    </div>
  )
}

export function EventDetailPage() {
  const { id = '' } = useParams()
  const nav = useNavigate()
  const { t, lang } = useI18n()
  const s = useStore()
  const me = useMe()
  const e = s.events.find((x) => x.id === id)
  const [tab, setTab] = useState<'info' | 'bracket' | 'standings'>('info')
  const [scores, setScores] = useState<Record<string, [string, string]>>({})
  if (!e) return <Empty>{t('venue.notFound')}</Empty>
  const f = getFacility(e.facilityId)
  const registered = e.registered.includes(me)
  const teamName = (tid: string | null) => (tid ? e.teams.find((x) => x.id === tid)?.name ?? tid : '-')
  const organiser = e.organiser.kind === 'club' ? getClub(e.organiser.id)?.name : e.organiser.kind === 'business' ? demoFacilities.find((x) => x.businessId === e.organiser.id)?.name : s.users.find((u) => u.id === e.organiser.id)?.name
  const isOrganiser = s.roles.includes('club') || s.devMode
  const rounds = [...new Set(e.matches.map((m) => m.round))]
  const champ = champion(e.matches)
  return (
    <div className="pb-24">
      <Button variant="ghost" size="sm" onClick={() => nav(-1)} className="mb-3"><ArrowLeft className="h-4 w-4" />{t('common.back')}</Button>
      <Card className="p-5">
        <div className="flex flex-wrap gap-1"><Badge tone="primary">{t(`eventKind.${e.kind}` as never)}</Badge>{e.sponsored && <Badge tone="amber">{t('label.sponsored')}</Badge>}</div>
        <h1 className="mt-2 text-2xl font-bold">{e.title}</h1>
        <p className="mt-1 text-sm text-muted">{e.description}</p>
        <div className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
          <p className="flex items-center gap-2"><Calendar className="h-4 w-4 text-muted" />{fmtDate(e.start, lang)} {fmtTime(e.start, lang)}</p>
          <Link to={`/venues/${e.facilityId}`} className="flex items-center gap-2 hover:underline"><MapPin className="h-4 w-4 text-muted" />{f?.name}</Link>
          <p className="flex items-center gap-2"><Users className="h-4 w-4 text-muted" />{e.registered.length}/{e.capacity}</p>
          <p>{t('events.organiser')}: {organiser}</p>
        </div>
        {e.fee > 0 && !registered && <div className="mt-3"><PriceTable base={e.fee} /></div>}
        <Button className="mt-4" disabled={registered || e.registered.length >= e.capacity} onClick={() => { if (!s.sessionUserId) s.login(); s.registerEvent(e.id); toast(t('events.registered')) }}>
          {registered ? `✓ ${t('events.registered')}` : t('events.register')}
        </Button>
      </Card>
      {e.kind === 'tournament' && (
        <>
          <Tabs className="mt-5 w-fit" value={tab} onChange={setTab} items={[{ value: 'info', label: t('games.teams') }, { value: 'bracket', label: t('events.bracket') }, { value: 'standings', label: t('events.standings') }]} />
          {tab === 'info' && <Card className="mt-3 divide-y divide-line">{e.teams.map((tm) => <p key={tm.id} className="p-3 text-sm">{tm.name}</p>)}</Card>}
          {tab === 'bracket' && (
            <div className="mt-3 space-y-3">
              {!e.matches.length ? (isOrganiser ? <Button onClick={() => s.generateBracket(e.id)}>{t('events.generateBracket')}</Button> : <Empty>{t('common.none')}</Empty>) : (
                <>
                  {champ && <Card className="flex items-center gap-2 border-amber-400 p-4 font-semibold"><Trophy className="h-5 w-5 text-amber-500" />{t('events.champion')}: {teamName(champ)}</Card>}
                  <div className="flex gap-4 overflow-x-auto pb-2">
                    {rounds.map((r) => (
                      <div key={r} className="min-w-56 space-y-3">
                        <p className="text-xs font-bold uppercase text-muted">{t('events.round', { n: r })}</p>
                        {e.matches.filter((m) => m.round === r).map((m) => (
                          <Card key={m.id} className="p-3 text-sm">
                            {[['a', m.a, m.scoreA], ['b', m.b, m.scoreB]].map(([k, tid, sc]) => (
                              <div key={String(k)} className={`flex items-center justify-between ${m.winner && m.winner === tid ? 'font-bold' : ''}`}>
                                <span>{teamName(tid as string | null)}</span>
                                {isOrganiser && m.a && m.b ? (
                                  <Input className="h-7 w-14 text-center" inputMode="numeric" aria-label={t('events.score')} value={scores[m.id]?.[k === 'a' ? 0 : 1] ?? (sc ?? '')} onChange={(ev) => { const cur = scores[m.id] ?? [String(m.scoreA ?? ''), String(m.scoreB ?? '')]; const n: [string, string] = k === 'a' ? [ev.target.value, cur[1]] : [cur[0], ev.target.value]; setScores({ ...scores, [m.id]: n }) }} />
                                ) : <span>{sc ?? ''}</span>}
                              </div>
                            ))}
                            {isOrganiser && m.a && m.b && <Button size="sm" variant="outline" className="mt-2 w-full" onClick={() => { const sc = scores[m.id]; if (sc && sc[0] !== '' && sc[1] !== '') s.recordEventResult(e.id, m.id, Number(sc[0]), Number(sc[1])) }}>{t('events.saveScore')}</Button>}
                          </Card>
                        ))}
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}
          {tab === 'standings' && (
            <Card className="mt-3 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="text-xs text-muted"><tr><th className="p-2">#</th><th>{t('common.name')}</th><th>P</th><th>W</th><th>L</th><th>+/-</th></tr></thead>
                <tbody>{standings(e.matches, e.teams.map((x) => x.id)).map((r, i) => <tr key={r.id} className="border-t border-line"><td className="p-2">{i + 1}</td><td>{teamName(r.id)}</td><td>{r.played}</td><td>{r.won}</td><td>{r.lost}</td><td>{r.diff}</td></tr>)}</tbody>
              </table>
            </Card>
          )}
        </>
      )}
      <SectionTitle>{t('common.participants')}</SectionTitle>
      {e.registered.length ? (
        <div className="flex flex-wrap gap-2">
          {e.registered.map((id) => s.users.find((x) => x.id === id)).filter((u) => !!u).map((u) => (
            <Link key={u.id} to={`/u/${u.id}`} className="flex items-center gap-2 rounded-full border border-line bg-surface py-1 pl-1 pr-3 text-sm hover:border-primary"><img src={portraitUrl(u.id, u.avatarColor)} alt="" width={24} height={24} className="rounded-full" />{u.name}</Link>
          ))}
        </div>
      ) : <Empty>{t('events.noParticipants')}</Empty>}
    </div>
  )
}
