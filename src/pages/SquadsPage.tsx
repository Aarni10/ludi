import { PageHeader } from '@/components/ui'
import { useI18n } from '@/hooks'
import { Squads } from './ProfilePage'

export default function SquadsPage() {
  const { t } = useI18n()
  return (
    <div>
      <PageHeader title={t('profile.squads')} subtitle={t('squads.tagline')} />
      <Squads />
    </div>
  )
}
