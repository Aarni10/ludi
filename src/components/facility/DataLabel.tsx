import { ExternalLink } from 'lucide-react'
import { Badge } from '@/components/ui'
import { useI18n } from '@/hooks'
import type { DataLabel as L } from '@/types'

export function DataLabel({ label, className }: { label: L; className?: string }) {
  const { t } = useI18n()
  if (label !== 'external') return null
  return <Badge tone="blue" className={className}><ExternalLink className="h-3 w-3" aria-hidden />{t('label.external')}</Badge>
}
