import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Logo } from '@/components/layout/Logo'
import { Button, Card, Field, Input, Tabs } from '@/components/ui'
import { useI18n, toast } from '@/hooks'
import { useStore, ME } from '@/store/useStore'
import { UserAvatar } from '@/components/social/People'
import { cn } from '@/lib/utils'
import { isSupabaseConfigured, supabase } from '@/lib/supabase'
import { isEmail } from '@/lib/validation'

const appleEnabled = import.meta.env.VITE_AUTH_APPLE_ENABLED === 'true'
const googleEnabled = import.meta.env.VITE_AUTH_GOOGLE_ENABLED === 'true'

export default function LoginPage() {
  const { t } = useI18n()
  const nav = useNavigate()
  const location = useLocation()
  // Return to the page that asked for a login (internal paths only).
  const from = (location.state as { from?: unknown } | null)?.from
  const back = typeof from === 'string' && from.startsWith('/') && !from.startsWith('//') ? from : null
  const s = useStore()
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [birthYear, setBirthYear] = useState('')
  const [terms, setTerms] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [busy, setBusy] = useState(false)

  const validate = () => {
    const e: Record<string, string> = {}
    if (!isEmail(email)) e.email = t('auth.invalid')
    if (password.length < 8) e.password = '≥ 8'
    if (mode === 'register') {
      if (name.trim().length < 2) e.name = t('common.required')
      const y = Number(birthYear)
      if (!y || y < 1900 || y > new Date().getFullYear()) e.birthYear = t('common.required')
      else if (new Date().getFullYear() - y < 13) e.birthYear = t('auth.tooYoung')
      if (!terms) e.terms = t('common.required')
    }
    setErrors(e)
    return !Object.keys(e).length
  }

  const submit = async (ev: React.FormEvent) => {
    ev.preventDefault()
    if (!validate()) return
    setBusy(true)
    try {
      if (supabase) {
        const res = mode === 'login'
          ? await supabase.auth.signInWithPassword({ email, password })
          : await supabase.auth.signUp({ email, password, options: { data: { name, birth_year: Number(birthYear) } } })
        if (res.error) { toast(res.error.message); return }
      }
      // Local demo: the password is validated but never stored.
      const y = Number(birthYear) || null
      s.login({ email, ...(mode === 'register' ? { name: name.trim(), birthYear: y, isPublic: false } : {}) })
      if (mode === 'register') { s.recordConsent('terms', true); s.recordConsent('privacy', true) }
      nav(back ?? '/profile')
    } finally { setBusy(false) }
  }

  const oauth = async (provider: 'google' | 'apple') => {
    if (!supabase) return
    const { error } = await supabase.auth.signInWithOAuth({ provider, options: { redirectTo: window.location.origin } })
    if (error) toast(error.message)
  }

  return (
    <div className="mx-auto max-w-md py-6">
      <div className="mb-6 text-center"><Logo size={44} /><p className="mt-2 text-sm text-muted">{t('app.slogan')}</p></div>
      <Card className="space-y-4 p-5">
        <Tabs value={mode} onChange={setMode} items={[{ value: 'login', label: t('nav.login') }, { value: 'register', label: t('auth.register') }]} />
        <div className="grid gap-2">
          <Button variant="outline" disabled={!isSupabaseConfigured || !googleEnabled} onClick={() => oauth('google')} title={!isSupabaseConfigured || !googleEnabled ? t('auth.notConfigured') : undefined}>{t('auth.google')}</Button>
          <Button variant="outline" disabled={!isSupabaseConfigured || !appleEnabled} onClick={() => oauth('apple')} title={!isSupabaseConfigured || !appleEnabled ? t('auth.notConfigured') : undefined}>{t('auth.apple')}</Button>
          {(!isSupabaseConfigured || !googleEnabled || !appleEnabled) && <p className="text-center text-[11px] text-muted">Google / Apple: {t('auth.notConfigured')}</p>}
        </div>
        <form onSubmit={submit} className="space-y-3" noValidate>
          {mode === 'register' && <Field label={t('auth.name')} htmlFor="au-name" error={errors.name}><Input id="au-name" value={name} onChange={(e) => setName(e.target.value)} aria-invalid={!!errors.name} autoComplete="name" /></Field>}
          <Field label={t('auth.email')} htmlFor="au-email" error={errors.email}><Input id="au-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={!!errors.email} autoComplete="email" /></Field>
          <Field label={t('auth.password')} htmlFor="au-pw" error={errors.password}><Input id="au-pw" type="password" value={password} onChange={(e) => setPassword(e.target.value)} aria-invalid={!!errors.password} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} /></Field>
          {mode === 'register' && (
            <>
              <Field label={t('auth.birthYear')} htmlFor="au-by" error={errors.birthYear} hint={t('auth.minorNote')}><Input id="au-by" inputMode="numeric" value={birthYear} onChange={(e) => setBirthYear(e.target.value.replace(/\D/g, '').slice(0, 4))} aria-invalid={!!errors.birthYear} /></Field>
              <label className="flex items-start gap-2 text-sm">
                <input type="checkbox" checked={terms} onChange={(e) => setTerms(e.target.checked)} className="mt-1" aria-invalid={!!errors.terms} />
                <span>{t('auth.acceptTerms')} – <Link to="/legal/terms" className="text-link">{t('legal.terms')}</Link>, <Link to="/legal/privacy" className="text-link">{t('legal.privacy')}</Link></span>
              </label>
              {errors.terms && <p className="text-xs text-red-600">{errors.terms}</p>}
            </>
          )}
          <Button type="submit" size="lg" className="w-full" disabled={busy}>{mode === 'login' ? t('nav.login') : t('auth.register')}</Button>
        </form>
        {!isSupabaseConfigured && (
          <div className="border-t border-line pt-4">
            <Button variant="dark" className="w-full" onClick={() => { s.login(); nav(back ?? '/') }}>{t('auth.demo')}</Button>
            <p className="mt-2 text-center text-[11px] text-muted">{t('auth.demoNote')}</p>
          </div>
        )}
        {!isSupabaseConfigured && (
          <div id="demo-users" className="border-t border-line pt-4" data-testid="demo-users">
            <p className="text-sm font-bold">{t('auth.switchUser')}</p>
            <p className="mt-1 text-xs text-muted">{t('auth.switchUserNote')}</p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {s.users.map((u) => (
                <button key={u.id} type="button" onClick={() => { if (u.id === ME) s.login(); else s.switchUser(u.id); nav(back ?? '/friends') }}
                  className={cn('flex items-center gap-2 rounded-2xl border p-2 text-left text-xs', s.sessionUserId === u.id ? 'border-primary bg-primary/10' : 'border-line hover:bg-ink/5')} data-testid={`switch-${u.username}`}>
                  <UserAvatar user={u} size={28} /><span className="min-w-0"><span className="block truncate font-semibold">{u.id === ME ? t('auth.myDemoAccount') : u.name}</span><span className="block truncate text-muted">@{u.username}</span></span>
                </button>
              ))}
            </div>
          </div>
        )}
      </Card>
    </div>
  )
}
