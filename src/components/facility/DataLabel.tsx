import { BadgeCheck, Clock3, ExternalLink, FlaskConical } from 'lucide-react'
import { Badge } from '@/components/ui'
import { useI18n } from '@/hooks'
import type { DataLabel as L } from '@/types'

const MAP = {
  verified: { tone: 'green', Icon: BadgeCheck, key: 'label.verified' },
  awaiting: { tone: 'amber', Icon: Clock3, key: 'label.awaiting' },
  external: { tone: 'blue', Icon: ExternalLink, key: 'label.external' },
  simulated: { tone: 'purple', Icon: FlaskConical, key: 'label.simulated' },
} as const

export function DataLabel({ label, className }: { label: L; className?: string }) {
  const { t } = useI18n()
  const m = MAP[label]
  return <Badge tone={m.tone} className={className}><m.Icon className="h-3 w-3" aria-hidden />{t(m.key)}</Badge>
}

export function DemoBadge({ className }: { className?: string }) {
  const { t } = useI18n()
  return <Badge tone="purple" className={className}><FlaskConical className="h-3 w-3" aria-hidden />{t('label.demoData')}</Badge>
}
