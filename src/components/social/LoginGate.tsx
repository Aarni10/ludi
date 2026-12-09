import type { ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Shield } from 'lucide-react'
import { Button } from '@/components/ui'
import { useI18n } from '@/hooks'
import { useStore } from '@/store/useStore'

/** Friends, messages and statistics are personal: they need a signed-in user. */
export function LoginGate({ children }: { children: ReactNode }) {
  const { t } = useI18n()
  const session = useStore((s) => s.sessionUserId)
  const login = useStore((s) => s.login)
  const location = useLocation()
  if (session) return <>{children}</>
  return (
    <div className="mx-auto max-w-sm py-16 text-center">
      <Shield className="mx-auto h-10 w-10 text-muted" />
      <p className="mt-3 text-sm text-muted">{t('booking.loginRequired')}</p>
      <div className="mt-4 flex justify-center gap-2">
        <Button onClick={() => login()}>{t('auth.demo')}</Button>
        <Link to="/login" state={{ from: location.pathname + location.search }} className="inline-flex h-10 items-center rounded-xl border border-line px-4 text-sm font-semibold">{t('nav.login')}</Link>
      </div>
    </div>
  )
}
