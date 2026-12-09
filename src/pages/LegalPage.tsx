import { Link, useParams } from 'react-router-dom'
import { AlertTriangle, FileText } from 'lucide-react'
import { PageHeader, Card, Empty } from '@/components/ui'
import { useI18n } from '@/hooks'
import { LEGAL_CONTENT, LEGAL_DOCS, type LegalDoc } from '@/data/legal'

export default function LegalPage() {
  const { doc } = useParams()
  const { t } = useI18n()
  const banner = <div className="mb-4 flex gap-2 rounded-xl border border-red-300 bg-red-500/10 p-3 text-sm font-semibold text-red-700 dark:text-red-300"><AlertTriangle className="h-5 w-5 shrink-0" />{t('legal.draft')}</div>
  if (doc) {
    if (!LEGAL_DOCS.includes(doc as LegalDoc)) return <Empty>404</Empty>
    return (
      <article className="mx-auto max-w-2xl">
        <PageHeader title={t(`legal.${doc}` as never)} subtitle="Version draft-0.1 · 2026-12-09" />
        {banner}
        <Card className="space-y-3 p-5 text-sm leading-relaxed">
          {LEGAL_CONTENT[doc as LegalDoc].map((p, i) => <p key={i}>{p}</p>)}
        </Card>
        <Link to="/legal" className="mt-4 inline-block text-sm text-link">← {t('nav.legal')}</Link>
      </article>
    )
  }
  return (
    <div>
      <PageHeader title={t('nav.legal')} />
      {banner}
      <div className="grid gap-2 sm:grid-cols-3">
        {LEGAL_DOCS.map((d) => <Link key={d} to={`/legal/${d}`}><Card className="flex items-center gap-2 p-4 text-sm font-semibold hover:border-primary"><FileText className="h-4 w-4 text-muted" />{t(`legal.${d}` as never)}</Card></Link>)}
      </div>
    </div>
  )
}
