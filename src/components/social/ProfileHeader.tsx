import { useMemo, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import qrcode from 'qrcode-generator'
import { Camera, Clock, Copy, Handshake, ShieldCheck, Smile, Sparkles, Users } from 'lucide-react'
import { Button, Card, Sheet } from '@/components/ui'
import { UserAvatar } from '@/components/social/People'
import { useI18n, toast } from '@/hooks'
import { useStore, useMe } from '@/store/useStore'
import { displayName, friendIdsOf, incomingRequests } from '@/lib/social'
import { playedGames } from '@/lib/stats'
import { KUDOS_KINDS, kudosSummary, reliability } from '@/lib/reliability'
import { shrinkImage } from '@/lib/image'
import { HASH_ROUTING } from '@/lib/env'
import { SportIcon } from '@/lib/sportIcons'
import { cn } from '@/lib/utils'
import type { TKey } from '@/i18n'
import type { DemoUser, KudosKind } from '@/types'

export const KUDOS_ICON: Record<KudosKind, typeof Smile> = { fair_play: Handshake, team_player: Users, on_time: Clock, good_vibes: Smile, skilled: Sparkles }

export function profileUrl(id: string) {
  const { origin, pathname } = window.location
  return HASH_ROUTING ? `${origin}${pathname}#/u/${id}` : `${origin}/u/${id}`
}

function Qr({ text }: { text: string }) {
  const { n, path } = useMemo(() => {
    const q = qrcode(0, 'M')
    q.addData(text)
    q.make()
    const n = q.getModuleCount()
    let d = ''
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) d += `M${c} ${r}h1v1h-1z`
    return { n, path: d }
  }, [text])
  return (
    <svg viewBox={`-2 -2 ${n + 4} ${n + 4}`} className="h-48 w-48 rounded-xl bg-white" role="img" aria-label="QR" data-testid="profile-qr">
      <path d={path} fill="#141414" />
    </svg>
  )
}

export function ShareProfileSheet({ user, open, onClose }: { user: DemoUser; open: boolean; onClose: () => void }) {
  const { t } = useI18n()
  const me = useMe()
  const url = profileUrl(user.id)
  const copy = async () => {
    try { await navigator.clipboard.writeText(url); toast(t('profile.linkCopied')) } catch { toast(url) }
  }
  return (
    <Sheet open={open} onClose={onClose} title={t('profile.share')}>
      <div className="flex flex-col items-center gap-3 rounded-3xl bg-primary p-6 text-primary-fg">
        <UserAvatar user={user} size={64} className="ring-4 ring-white/70" />
        <p className="text-center"><span className="block text-lg font-bold">{displayName(user, me)}</span><span className="text-sm opacity-80">@{user.username}</span></p>
        <Qr text={url} />
      </div>
      <p className="mt-3 text-center text-sm text-muted">{t('profile.shareHint')}</p>
      <p className="mt-1 break-all text-center text-xs text-muted">{url}</p>
      <Button className="mt-3 w-full" onClick={copy}><Copy className="h-4 w-4" />{t('profile.copyLink')}</Button>
    </Sheet>
  )
}

export function KudosSheet({ user, open, onClose }: { user: DemoUser; open: boolean; onClose: () => void }) {
  const { t } = useI18n()
  const me = useMe()
  const s = useStore()
  return (
    <Sheet open={open} onClose={onClose} title={`${t('kudos.give')}: ${displayName(user, me)}`}>
      <p className="mb-3 text-sm text-muted">{t('kudos.hint')}</p>
      <div className="grid grid-cols-2 gap-2" data-testid="kudos-options">
        {KUDOS_KINDS.map((k) => {
          const Icon = KUDOS_ICON[k]
          const on = s.kudos.some((x) => x.fromId === me && x.toId === user.id && x.kind === k)
          return (
            <button key={k} type="button" aria-pressed={on} onClick={() => s.toggleKudos(user.id, k)}
              className={cn('flex items-center gap-2 rounded-2xl border p-3 text-left text-sm font-semibold transition', on ? 'border-primary bg-primary/15' : 'border-line hover:bg-ink/5')}>
              <Icon className="h-5 w-5 shrink-0" />{t(`kudos.${k}` as TKey)}
            </button>
          )
        })}
      </div>
      <Button className="mt-4 w-full" onClick={onClose}>{t('common.close')}</Button>
    </Sheet>
  )
}

export function TrustRow({ user }: { user: DemoUser }) {
  const { t } = useI18n()
  const s = useStore()
  const rel = useMemo(() => reliability(user.id, s.games), [user.id, s.games])
  const kudos = kudosSummary(user.id, s.kudos)
  return (
    <div className="flex flex-wrap gap-1.5" data-testid="trust-row">
      <span title={rel.joined ? t('rel.detail', { showed: rel.showed, joined: rel.joined }) : undefined}
        className={cn('inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold', rel.rate === null ? 'bg-ink/[0.06]' : rel.rate >= 90 ? 'bg-emerald-600/15 text-emerald-800 dark:text-emerald-300' : 'bg-amber-500/15 text-amber-800 dark:text-amber-300')}>
        <ShieldCheck className="h-3.5 w-3.5" />{rel.rate === null ? t('rel.new') : t('rel.rate', { rate: rel.rate })}
      </span>
      {kudos.slice(0, 3).map(({ kind, n }) => {
        const Icon = KUDOS_ICON[kind]
        return <span key={kind} className="inline-flex items-center gap-1 rounded-full bg-ink/[0.06] px-2.5 py-1 text-xs font-semibold"><Icon className="h-3.5 w-3.5" />{t(`kudos.${kind}` as TKey)} <span className="text-muted">{n}</span></span>
      })}
    </div>
  )
}

export function ProfileHeader({ user, own, visible = true, actions }: { user: DemoUser; own: boolean; visible?: boolean; actions?: ReactNode }) {
  const { t } = useI18n()
  const me = useMe()
  const s = useStore()
  const played = playedGames(user.id, s.games).length
  const friends = friendIdsOf(s.friendRequests, user.id).length
  const squads = s.squads.filter((q) => q.memberIds.includes(user.id)).length
  const requests = own ? incomingRequests(s.friendRequests, me).length : 0
  const counts: { n: number; key: TKey; to?: string; testId: string; badge?: number }[] = [
    { n: played, key: 'profile.countGames', to: own ? '/stats' : `/u/${user.id}/stats`, testId: 'link-stats' },
    { n: friends, key: 'profile.friends', to: own ? '/friends' : undefined, testId: 'link-friends', badge: requests },
    { n: squads, key: 'profile.squads', to: own ? '/squads' : undefined, testId: 'link-squads' },
  ]
  const avatar = <UserAvatar user={user} size={84} className="ring-4 ring-surface" />
  return (
    <Card className="relative overflow-hidden p-5">
      <div className="absolute inset-x-0 top-0 h-20 bg-primary/25" aria-hidden />
      <div className="relative flex items-center gap-4">
        {own ? (
          <label className="relative shrink-0 cursor-pointer" data-testid="profile-photo">
            {avatar}
            <span className="absolute bottom-0 right-0 flex h-7 w-7 items-center justify-center rounded-full bg-btn text-btn-fg ring-2 ring-surface"><Camera className="h-3.5 w-3.5" /></span>
            <span className="sr-only">{t('settings.photo')}</span>
            <input type="file" accept="image/*" className="sr-only" onChange={async (e) => { const file = e.target.files?.[0]; if (file) { s.updateMyUser({ photo: await shrinkImage(file) }); toast(t('profile.photoSaved')) } }} />
          </label>
        ) : avatar}
        {visible && (
          <div className="grid flex-1 grid-cols-3 text-center">
            {counts.map(({ n, key, to, testId, badge }) => {
              const body = <><span className="block font-display text-xl font-bold">{n}</span><span className="block text-xs text-muted">{t(key)}</span>{!!badge && <span className="absolute right-1 top-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">{badge}</span>}</>
              return to ? <Link key={key} to={to} data-testid={testId} className="relative rounded-xl py-1 hover:bg-ink/5">{body}</Link> : <span key={key} className="relative py-1">{body}</span>
            })}
          </div>
        )}
      </div>
      <div className="relative mt-3">
        <h1 className="truncate text-xl font-bold">{displayName(user, me)}</h1>
        <p className="text-sm text-muted">@{user.username}</p>
        {visible && user.bio && <p className="mt-1.5 text-sm">{user.bio}</p>}
      </div>
      {visible && (
        <div className="relative mt-3 space-y-2">
          <TrustRow user={user} />
          {user.sports.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {user.sports.map((sp) => (
                <span key={sp} className="inline-flex items-center gap-1.5 rounded-full border border-line px-2.5 py-1 text-xs font-semibold">
                  <SportIcon sport={sp} className="h-3.5 w-3.5" />{t(`sport.${sp}` as TKey)}
                  {user.skill[sp] ? <span className="flex gap-0.5" aria-label={`${user.skill[sp]}/5`}>{[1, 2, 3, 4, 5].map((i) => <span key={i} className={cn('h-1 w-1.5 rounded-full', i <= user.skill[sp]! ? 'bg-primary' : 'bg-ink/15')} />)}</span> : null}
                </span>
              ))}
            </div>
          )}
        </div>
      )}
      {actions && <div className="relative mt-4">{actions}</div>}
    </Card>
  )
}
