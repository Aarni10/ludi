import { useEffect, useState } from 'react'
import { Download, Share, Smartphone, WifiOff, Zap } from 'lucide-react'
import { Button, Card, Sheet } from '@/components/ui'
import { LogoMark } from './Logo'
import { useI18n } from '@/hooks'
import { promptInstall, useInstallState } from '@/lib/install'
import { useStore } from '@/store/useStore'

const DISMISS_KEY = 'ludi-install-dismissed'

function Steps() {
  const { t } = useI18n()
  const state = useInstallState()
  if (state === 'ios') return <p className="flex gap-2 rounded-2xl bg-ink/[0.05] p-3 text-left text-sm"><Share className="mt-0.5 h-4 w-4 shrink-0" />{t('install.iosSteps')}</p>
  if (state === 'manual') return <p className="flex gap-2 rounded-2xl bg-ink/[0.05] p-3 text-left text-sm"><Smartphone className="mt-0.5 h-4 w-4 shrink-0" />{t('install.manualSteps')}</p>
  return null
}

/** One-time invitation shown after the opening animation on phones that can install the app. */
export function InstallInvite() {
  const { t } = useI18n()
  const state = useInstallState()
  const splashSeen = useStore((s) => s.splashSeen)
  const [open, setOpen] = useState(false)
  useEffect(() => {
    if (!splashSeen || (state !== 'prompt' && state !== 'ios')) return
    if (localStorage.getItem(DISMISS_KEY)) return
    const id = setTimeout(() => setOpen(true), 1500)
    return () => clearTimeout(id)
  }, [splashSeen, state])
  const close = () => { localStorage.setItem(DISMISS_KEY, '1'); setOpen(false) }
  return (
    <Sheet open={open} onClose={close}>
      <div className="flex flex-col items-center text-center">
        <LogoMark size={64} />
        <h2 className="mt-4 text-2xl font-bold">{t('install.title')}</h2>
        <p className="mt-2 text-sm text-muted">{t('install.body')}</p>
        <ul className="mt-4 grid w-full gap-2 text-left text-sm">
          <li className="flex items-center gap-2"><Smartphone className="h-4 w-4 text-link" />{t('install.point1')}</li>
          <li className="flex items-center gap-2"><Zap className="h-4 w-4 text-link" />{t('install.point2')}</li>
          <li className="flex items-center gap-2"><WifiOff className="h-4 w-4 text-link" />{t('install.point3')}</li>
        </ul>
        <div className="mt-4 w-full"><Steps /></div>
        <div className="mt-5 grid w-full gap-2">
          {state === 'prompt' && <Button size="lg" onClick={async () => { await promptInstall(); close() }}><Download className="h-5 w-5" />{t('install.button')}</Button>}
          <Button variant="ghost" onClick={close}>{state === 'ios' ? t('common.close') : t('install.later')}</Button>
        </div>
      </div>
    </Sheet>
  )
}

/** Permanent install entry in Settings. */
export function InstallCard() {
  const { t } = useI18n()
  const state = useInstallState()
  if (state === 'unavailable') return null
  return (
    <Card className="space-y-3 p-4">
      <div className="flex items-center gap-3">
        <LogoMark size={40} />
        <div>
          <p className="font-semibold">{t('install.title')}</p>
          <p className="text-sm text-muted">{state === 'installed' ? t('install.installed') : t('install.body')}</p>
        </div>
      </div>
      {state === 'prompt' && <Button onClick={() => void promptInstall()}><Download className="h-4 w-4" />{t('install.button')}</Button>}
      <Steps />
    </Card>
  )
}
