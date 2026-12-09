import { Link, useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, ExternalLink } from 'lucide-react'
import { PageHeader, Card, Badge, Empty, Button, SectionTitle } from '@/components/ui'
import { useI18n, toast } from '@/hooks'
import { useStore } from '@/store/useStore'
import { demoClubs, getClub, getFacility } from '@/data'
import { fmtDate } from '@/lib/utils'

export function ClubsPage() {
  const { t } = useI18n()
  const mine = useStore((s) => s.myClubs)
  return (
    <div>
      <PageHeader title={t('clubs.title')} subtitle={<Link to="/apply/club" className="font-semibold text-link">{t('clubs.apply')}</Link>} />
      <div className="grid gap-3 md:grid-cols-3">
        {demoClubs.map((c) => (
          <Card key={c.id} className="relative p-4">
            <div className="flex items-start justify-between">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl font-display text-xl font-bold text-white" style={{ background: c.color }}>{c.name[0]}</span>
              {mine.includes(c.id) && <Badge tone="green">{t('clubs.member')}</Badge>}
            </div>
            <Link to={`/clubs/${c.id}`} className="mt-3 block font-semibold after:absolute after:inset-0">{c.name}</Link>
            <p className="text-xs text-muted">{c.city} · {t('clubs.members', { n: c.memberCount + (mine.includes(c.id) ? 1 : 0) })}</p>
            <div className="mt-2 flex flex-wrap gap-1">{c.sports.map((s) => <Badge key={s}>{t(`sport.${s}` as never)}</Badge>)}</div>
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
  const allEvents = useStore((s) => s.events)
  const joined = useStore((s) => s.myClubs.includes(id))
  const toggleClub = useStore((s) => s.toggleClub)
  if (!c) return <Empty>{t('venue.notFound')}</Empty>
  const events = allEvents.filter((e) => e.organiser.kind === 'club' && e.organiser.id === id).sort((a, b) => a.start.localeCompare(b.start))
  const toggle = () => { toggleClub(c.id); toast(t(joined ? 'clubs.left' : 'clubs.joinedToast', { name: c.name })) }
  return (
    <div>
      <Button variant="ghost" size="sm" onClick={() => nav(-1)} className="mb-3"><ArrowLeft className="h-4 w-4" />{t('common.back')}</Button>
      <Card className="p-5">
        <span className="flex h-16 w-16 items-center justify-center rounded-2xl font-display text-2xl font-bold text-white" style={{ background: c.color }}>{c.name[0]}</span>
        <h1 className="mt-3 text-2xl font-bold">{c.name}</h1>
        <p className="text-sm text-muted">{c.city} · {t('clubs.members', { n: c.memberCount + (joined ? 1 : 0) })}</p>
        <p className="mt-3 text-sm">{c.description}</p>
        <div className="mt-3 flex flex-wrap gap-1">{c.sports.map((s) => <Badge key={s}>{t(`sport.${s}` as never)}</Badge>)}</div>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button variant={joined ? 'outline' : 'primary'} onClick={toggle}>{t(joined ? 'clubs.leave' : 'clubs.join')}</Button>
          {c.website && <a href={c.website} target="_blank" rel="noreferrer"><Button variant="outline"><ExternalLink className="h-4 w-4" />{t('venue.websiteShort')}</Button></a>}
        </div>
      </Card>
      <SectionTitle>{t('nav.events')}</SectionTitle>
      {events.length ? (
        <Card className="divide-y divide-line">
          {events.map((e) => (
            <Link key={e.id} to={`/events/${e.id}`} className="block p-3 text-sm hover:bg-ink/5">
              <span className="block font-semibold">{e.title}</span>
              <span className="text-xs text-muted">{fmtDate(e.start, lang)} · {getFacility(e.facilityId)?.name}</span>
            </Link>
          ))}
        </Card>
      ) : <Empty>{t('clubs.noEvents')}</Empty>}
    </div>
  )
}
