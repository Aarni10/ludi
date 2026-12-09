import { Link, useParams } from 'react-router-dom'
import { FileText } from 'lucide-react'
import { PageHeader, Card, Empty } from '@/components/ui'
import { useI18n } from '@/hooks'
import { LEGAL_CONTENT, LEGAL_CONTENT_FI, LEGAL_DOCS, type LegalDoc } from '@/data/legal'

export default function LegalPage() {
  const { doc } = useParams()
  const { t, lang } = useI18n()
  const content = lang === 'fi' ? LEGAL_CONTENT_FI : LEGAL_CONTENT
  const banner = <p className="mb-4 text-xs text-muted">{t('legal.draft')}</p>
  if (doc) {
    if (!LEGAL_DOCS.includes(doc as LegalDoc)) return <Empty>404</Empty>
    return (
      <article className="mx-auto max-w-2xl">
        <PageHeader title={t(`legal.${doc}` as never)} subtitle={t('legal.version')} />
        {banner}
        <Card className="space-y-3 p-5 text-sm leading-relaxed">
          {content[doc as LegalDoc].map((p, i) => <p key={i}>{p}</p>)}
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
