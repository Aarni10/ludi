import { Link, useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { PageHeader, Card, Badge, Empty, Button, SectionTitle } from '@/components/ui'
import { DemoBadge } from '@/components/facility/DataLabel'
import { useI18n } from '@/hooks'
import { useStore } from '@/store/useStore'
import { demoClubs, getClub, getFacility } from '@/data'
import { fmtDate } from '@/lib/utils'

export function ClubsPage() {
  const { t } = useI18n()
  return (
    <div>
      <PageHeader title={t('clubs.title')} subtitle={<Link to="/apply/club" className="font-semibold text-link">{t('clubs.apply')} →</Link>} />
      <div className="grid gap-3 md:grid-cols-3">
        {demoClubs.map((c) => (
          <Card key={c.id} className="relative p-4">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl font-display text-xl font-bold text-white" style={{ background: c.color }}>{c.name.replace('Demo ', '')[0]}</span>
            <Link to={`/clubs/${c.id}`} className="mt-3 block font-semibold after:absolute after:inset-0">{c.name}</Link>
            <p className="text-xs text-muted">{c.city} · {t('clubs.members', { n: c.memberCount })}</p>
            <div className="mt-2 flex flex-wrap gap-1">{c.sports.map((s) => <Badge key={s}>{t(`sport.${s}` as never)}</Badge>)}<DemoBadge /></div>
          </Card>
        ))}
      </div>
    </div>
  )
}

export function ClubDetailPage() {
  const { id = '' } = useParams()
  const nav = useNavigate()
  const { t, lang } = useI18n()
  const c = getClub(id)
  const events = useStore((s) => s.events.filter((e) => e.organiser.kind === 'club' && e.organiser.id === id))
  if (!c) return <Empty>{t('venue.notFound')}</Empty>
  return (
    <div>
      <Button variant="ghost" size="sm" onClick={() => nav(-1)} className="mb-3"><ArrowLeft className="h-4 w-4" />{t('common.back')}</Button>
      <Card className="p-5">
        <span className="flex h-16 w-16 items-center justify-center rounded-2xl font-display text-2xl font-bold text-white" style={{ background: c.color }}>{c.name.replace('Demo ', '')[0]}</span>
        <h1 className="mt-3 text-2xl font-bold">{c.name}</h1>
        <p className="text-sm text-muted">{c.description}</p>
        <div className="mt-2 flex flex-wrap gap-1">{c.sports.map((s) => <Badge key={s}>{t(`sport.${s}` as never)}</Badge>)}<DemoBadge /></div>
      </Card>
      <SectionTitle>{t('nav.events')}</SectionTitle>
      {events.length ? events.map((e) => <Link key={e.id} to={`/events/${e.id}`}><Card className="mb-2 p-3 text-sm hover:border-primary"><b>{e.title}</b> · {fmtDate(e.start, lang)} · {getFacility(e.facilityId)?.name}</Card></Link>) : <Empty>{t('common.none')}</Empty>}
    </div>
  )
}
