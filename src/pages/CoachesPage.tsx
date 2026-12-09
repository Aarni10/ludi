import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { BadgeCheck, Building2, Star } from 'lucide-react'
import { PageHeader, Chip, Card, Avatar, Badge, Button, Sheet, SectionTitle } from '@/components/ui'
import { DemoBadge } from '@/components/facility/DataLabel'
import { useI18n } from '@/hooks'
import { useStore } from '@/store/useStore'
import { demoCoaches, getFacility } from '@/data'
import { avgRating } from '@/lib/filters'
import { eur } from '@/lib/utils'
import type { Coach, SportId } from '@/types'

function CoachCard({ c, affiliatedWith, selected, onToggle }: { c: Coach; affiliatedWith: string[]; selected: boolean; onToggle: () => void }) {
  const { t, lang } = useI18n()
  const rating = useStore((s) => avgRating(s.reviews, 'coach', c.id))
  return (
    <Card className="relative p-4">
      <div className="flex gap-3">
        <Avatar name={c.name} color={c.avatarColor} size={52} />
        <div className="min-w-0 flex-1">
          <Link to={`/coaches/${c.id}`} className="font-semibold after:absolute after:inset-0 hover:underline">{c.name}</Link>
          <p className="text-xs text-muted">{c.headline}</p>
          <div className="mt-1.5 flex flex-wrap gap-1">
            {affiliatedWith.length ? (
              <Badge tone="green"><Building2 className="h-3 w-3" />{t('coaches.affiliated')}: {affiliatedWith.map((id) => getFacility(id)?.name).join(', ')}</Badge>
            ) : <Badge>{t('coaches.independent')}</Badge>}
            {c.approved && <Badge tone="blue"><BadgeCheck className="h-3 w-3" />{t('status.approved')}</Badge>}
            <DemoBadge />
          </div>
          <p className="mt-2 text-sm"><b>{eur(c.pricePerSession, lang)}</b> <span className="text-muted">{t('coaches.perSession')} · {c.sessionMin} min</span>
            {rating != null && <span className="ml-2 inline-flex items-center gap-0.5 text-xs font-semibold"><Star className="h-3 w-3 fill-amber-400 text-amber-400" />{rating.toFixed(1)}</span>}</p>
        </div>
      </div>
      <label className="relative z-10 mt-2 inline-flex items-center gap-2 text-xs text-muted">
        <input type="checkbox" checked={selected} onChange={onToggle} className="accent-[var(--c-primary)]" /> {t('coaches.compare')}
      </label>
    </Card>
  )
}

export default function CoachesPage() {
  const { t, lang } = useI18n()
  const affiliations = useStore((s) => s.affiliations)
  const [sport, setSport] = useState<SportId | ''>('')
  const [compare, setCompare] = useState<string[]>([])
  const [cmpOpen, setCmpOpen] = useState(false)
  const list = demoCoaches.filter((c) => c.approved && (!sport || c.sports.includes(sport)))
  const affOf = useMemo(() => (id: string) => affiliations.filter((a) => a.coachId === id && a.status === 'approved').map((a) => a.facilityId), [affiliations])
  const affiliated = list.filter((c) => affOf(c.id).length)
  const independent = list.filter((c) => !affOf(c.id).length)
  const sports = [...new Set(demoCoaches.flatMap((c) => c.sports))]
  const toggle = (id: string) => setCompare((c) => (c.includes(id) ? c.filter((x) => x !== id) : c.length < 3 ? [...c, id] : c))
  const cmp = demoCoaches.filter((c) => compare.includes(c.id))

  return (
    <div>
      <PageHeader title={t('coaches.title')} subtitle={<>{t('coaches.subtitle')}<Link to="/apply/coach" className="mt-1 block font-semibold text-link">{t('coaches.apply')} →</Link></>} />
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 scrollbar-none">
        <Chip active={!sport} onClick={() => setSport('')}>{t('common.all')}</Chip>
        {sports.map((s) => <Chip key={s} active={sport === s} onClick={() => setSport(s)}>{t(`sport.${s}` as never)}</Chip>)}
      </div>
      <SectionTitle>{t('coaches.affiliatedSection')}</SectionTitle>
      <div className="grid gap-3 md:grid-cols-2">{affiliated.map((c) => <CoachCard key={c.id} c={c} affiliatedWith={affOf(c.id)} selected={compare.includes(c.id)} onToggle={() => toggle(c.id)} />)}</div>
      <SectionTitle>{t('coaches.independentSection')}</SectionTitle>
      <div className="grid gap-3 md:grid-cols-2">{independent.map((c) => <CoachCard key={c.id} c={c} affiliatedWith={[]} selected={compare.includes(c.id)} onToggle={() => toggle(c.id)} />)}</div>

      {compare.length >= 2 && (
        <div className="fixed inset-x-4 bottom-28 z-[900] mx-auto max-w-md md:bottom-6">
          <Button size="lg" className="w-full shadow-xl" onClick={() => setCmpOpen(true)}>{t('coaches.compare')} ({compare.length})</Button>
        </div>
      )}
      <Sheet open={cmpOpen} onClose={() => setCmpOpen(false)} title={t('coaches.compare')} wide>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead><tr><th className="p-2" />{cmp.map((c) => <th key={c.id} className="p-2">{c.name}</th>)}</tr></thead>
            <tbody className="divide-y divide-line">
              <tr><th className="p-2 text-muted">{t('common.price')}</th>{cmp.map((c) => <td key={c.id} className="p-2">{eur(c.pricePerSession, lang)} / {c.sessionMin} min</td>)}</tr>
              <tr><th className="p-2 text-muted">{t('coaches.qualifications')}</th>{cmp.map((c) => <td key={c.id} className="p-2">{c.qualifications.join(', ')}</td>)}</tr>
              <tr><th className="p-2 text-muted">{t('coaches.specialisations')}</th>{cmp.map((c) => <td key={c.id} className="p-2">{c.specialisations.join(', ')}</td>)}</tr>
              <tr><th className="p-2 text-muted">{t('coaches.experience', { n: '' }).trim()}</th>{cmp.map((c) => <td key={c.id} className="p-2">{c.experienceYears}</td>)}</tr>
              <tr><th className="p-2 text-muted">{t('coaches.languages')}</th>{cmp.map((c) => <td key={c.id} className="p-2 uppercase">{c.languages.join(', ')}</td>)}</tr>
              <tr><th className="p-2 text-muted">{t('coaches.affiliated')}</th>{cmp.map((c) => <td key={c.id} className="p-2">{affOf(c.id).map((id) => getFacility(id)?.name).join(', ') || t('coaches.independent')}</td>)}</tr>
              <tr><th className="p-2" />{cmp.map((c) => <td key={c.id} className="p-2"><Link to={`/coaches/${c.id}`} className="font-semibold text-link">{t('coaches.book')} →</Link></td>)}</tr>
            </tbody>
          </table>
        </div>
      </Sheet>
    </div>
  )
}
