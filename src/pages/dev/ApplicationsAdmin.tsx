import { useState } from 'react'
import { FileText, Lock } from 'lucide-react'
import { Badge, Button, Card, Chip, Empty, Field, Textarea } from '@/components/ui'
import { useI18n } from '@/hooks'
import { useStore } from '@/store/useStore'
import { fmtDateTime } from '@/lib/utils'
import { APPLY_LABELS } from '@/i18n/applyLabels'
import type { ApplicationStatus } from '@/types'

const STATUSES: ApplicationStatus[] = ['draft', 'submitted', 'under_review', 'info_requested', 'approved', 'rejected', 'suspended']

export function ApplicationsAdmin() {
  const { t, lang } = useI18n()
  const s = useStore()
  const [filter, setFilter] = useState<ApplicationStatus | 'all'>('all')
  const [openId, setOpenId] = useState<string | null>(s.applications[0]?.id ?? null)
  const [note, setNote] = useState('')
  const [pnote, setPnote] = useState('')
  const list = s.applications.filter((a) => filter === 'all' || a.status === filter)
  const a = s.applications.find((x) => x.id === openId)
  const applicant = (id: string) => s.users.find((u) => u.id === id)?.name ?? id
  const decide = (st: ApplicationStatus) => { if (!a) return; s.decideApplication(a.id, st, note.trim() || t(`status.${st}`)); setNote('') }

  return (
    <div className="grid gap-4 lg:grid-cols-[300px_1fr]">
      <div className="space-y-2">
        <div className="flex flex-wrap gap-1">
          <Chip active={filter === 'all'} onClick={() => setFilter('all')}>{t('common.all')}</Chip>
          {STATUSES.map((st) => <Chip key={st} active={filter === st} onClick={() => setFilter(st)}>{t(`status.${st}`)}</Chip>)}
        </div>
        <Card className="divide-y divide-line">
          {list.map((x) => (
            <button key={x.id} onClick={() => setOpenId(x.id)} className={`block w-full p-3 text-left text-sm ${openId === x.id ? 'bg-primary/10' : 'hover:bg-ink/5'}`}>
              <span className="font-semibold">{x.data.name || x.data.businessName || x.data.clubName || applicant(x.applicantId)}</span>
              <span className="mt-1 flex gap-1"><Badge>{x.kind}</Badge><Badge tone={x.status === 'approved' ? 'green' : x.status === 'rejected' || x.status === 'suspended' ? 'red' : 'amber'}>{t(`status.${x.status}`)}</Badge></span>
            </button>
          ))}
          {!list.length && <p className="p-3 text-sm text-muted">{t('common.none')}</p>}
        </Card>
      </div>
      {a ? (
        <Card className="space-y-4 p-4">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-lg font-bold">{t(`apply.${a.kind}`)}</h3>
            <Badge tone="amber">{t(`status.${a.status}`)}</Badge>
            {a.isDemo && <Badge tone="purple">{t('label.demoData')}</Badge>}
            <span className="ml-auto text-xs text-muted">{applicant(a.applicantId)} · {fmtDateTime(a.createdAt, lang)}</span>
          </div>
          <dl className="grid gap-2 text-sm sm:grid-cols-2">
            {Object.entries(a.data).map(([k, v]) => (
              <div key={k} className={k === 'pitch' || k === 'description' || k === 'intro' ? 'sm:col-span-2' : ''}>
                <dt className="text-xs font-semibold text-muted">{APPLY_LABELS[lang][k] ?? k}</dt>
                <dd className={k === 'pitch' ? 'rounded-xl bg-accent/30 p-2 italic' : ''}>{v || '-'}</dd>
              </div>
            ))}
          </dl>
          <div>
            <p className="mb-1 text-xs font-semibold text-muted">{t('apply.cv')} / {t('apply.certs')} / {t('apply.photos')}</p>
            <div className="flex flex-wrap gap-2">
              {a.docs.map((d, i) => (
                <span key={i} className="inline-flex items-center gap-2 rounded-xl border border-line px-3 py-2 text-xs"><FileText className="h-4 w-4" />{d.name}<Badge><Lock className="h-3 w-3" />{t('dev.privateFile')}</Badge></span>
              ))}
              {!a.docs.length && <span className="text-xs text-muted">-</span>}
            </div>
            <p className="mt-1 text-[11px] text-muted">{t('apply.docsNote')}</p>
          </div>
          <Field label={t('dev.note')} htmlFor="ad-note"><Textarea id="ad-note" value={note} onChange={(e) => setNote(e.target.value)} className="min-h-16" /></Field>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="outline" onClick={() => decide('under_review')}>{t('dev.startReview')}</Button>
            <Button size="sm" onClick={() => decide('approved')}>{t('dev.approve')}</Button>
            <Button size="sm" variant="outline" onClick={() => decide('info_requested')}>{t('dev.requestInfo')}</Button>
            <Button size="sm" variant="danger" onClick={() => decide('rejected')}>{t('dev.reject')}</Button>
            <Button size="sm" variant="ghost" onClick={() => decide('suspended')}>{t('dev.suspend')}</Button>
          </div>
          <div>
            <p className="text-xs font-semibold text-muted">{t('dev.privateNote')}</p>
            <ul className="mt-1 list-inside list-disc text-sm">{a.privateNotes.map((n, i) => <li key={i}>{n}</li>)}</ul>
            <div className="mt-2 flex gap-2"><Textarea value={pnote} onChange={(e) => setPnote(e.target.value)} className="min-h-10" aria-label={t('dev.privateNote')} /><Button variant="outline" onClick={() => { if (pnote.trim()) { s.addPrivateNote(a.id, pnote.trim()); setPnote('') } }}>+</Button></div>
          </div>
          <div>
            <p className="text-xs font-semibold text-muted">{t('dev.history')}</p>
            <table className="mt-1 w-full text-left text-xs">
              <thead className="text-muted"><tr><th className="py-1">{t('common.date')}</th><th>{t('dev.reviewer')}</th><th>{t('common.status')}</th><th>{t('dev.note')}</th></tr></thead>
              <tbody>{a.history.map((h, i) => <tr key={i} className="border-t border-line"><td className="py-1">{fmtDateTime(h.at, lang)}</td><td>{h.reviewer === 'system' || h.reviewer === 'applicant' ? t(`reviewer.${h.reviewer}`) : h.reviewer}</td><td>{t(`status.${h.status}`)}</td><td>{h.note}</td></tr>)}</tbody>
            </table>
          </div>
        </Card>
      ) : <Empty>{t('common.none')}</Empty>}
    </div>
  )
}
