import { ExternalLink, ShieldCheck } from 'lucide-react'
import { Sheet, Button } from '@/components/ui'
import { DataLabel } from '@/components/facility/DataLabel'
import { useBrowser, useI18n, toast } from '@/hooks'
import { useStore } from '@/store/useStore'
import { safeExternalUrl } from '@/lib/utils'
import type { Facility } from '@/types'

export function ExternalBookingSheet({ facility, open, onClose }: { facility: Facility; open: boolean; onClose: () => void }) {
  const { t } = useI18n()
  const openBrowser = useBrowser((s) => s.open)
  const save = useStore((s) => s.saveExternalBooking)
  const session = useStore((s) => s.sessionUserId)
  const url = safeExternalUrl(facility.website)
  return (
    <Sheet open={open} onClose={onClose} title={t('booking.externalTitle')}>
      <div className="space-y-4 text-sm">
        <DataLabel label="external" />
        <p className="text-muted">{t('booking.externalBody')}</p>
        <p className="flex items-center gap-2 text-xs text-muted"><ShieldCheck className="h-4 w-4 text-emerald-600" />{t('browser.externalSite')}</p>
        {url && <Button size="lg" className="w-full" onClick={() => { onClose(); openBrowser(url, facility.name) }}><ExternalLink className="h-5 w-5" />{t('booking.externalOpen')}</Button>}
        {session && (
          <Button variant="outline" className="w-full" onClick={() => { save(facility.id, facility.name, facility.sports[0]); toast(t('booking.external')); onClose() }}>
            {t('booking.externalSave')}
          </Button>
        )}
      </div>
    </Sheet>
  )
}
