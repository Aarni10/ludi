import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Check, Plus } from 'lucide-react'
import { Button, Empty, Sheet } from '@/components/ui'
import { UserAvatar } from './People'
import { useI18n, toast } from '@/hooks'
import { useStore, useMe, type InviteSkip } from '@/store/useStore'
import { getFacility } from '@/data'
import { friendIdsOf, displayName, isBlockedEitherWay } from '@/lib/social'
import { freeSpots, isListedPublicly } from '@/lib/games'
import { cn, fmtDate, fmtTime } from '@/lib/utils'
import type { TKey } from '@/i18n'

/**
 * Invite one or more friends to play: to an existing game (public or private) or to a new game.
 * All rules (friends only, no blocked users, no duplicates, never more invites than free spots)
 * are enforced in the store action, the list here only pre-filters.
 */
export function InviteToPlaySheet({ open, onClose, recipients = [], gameId }: { open: boolean; onClose: () => void; recipients?: string[]; gameId?: string }) {
  const { t, lang } = useI18n()
  const nav = useNavigate()
  const me = useMe()
  const s = useStore()
  const [picked, setPicked] = useState<string[]>(recipients)
  const [game, setGame] = useState<string | undefined>(gameId)
  const friends = useMemo(() => friendIdsOf(s.friendRequests, me).filter((f) => !isBlockedEitherWay(s.blocks, me, f)), [s.friendRequests, s.blocks, me])
  const myGames = useMemo(() => s.games.filter((g) => g.status === 'open' && new Date(g.start) > new Date() && (g.hostId === me || g.participants.includes(me)) && freeSpots(g) > 0)
    .sort((a, b) => a.start.localeCompare(b.start)), [s.games, me])
  const g = s.games.find((x) => x.id === game)
  const pendingFor = (uid: string) => !!g && s.gameInvites.some((i) => i.gameId === g.id && i.toId === uid && i.status === 'pending')
  const inGame = (uid: string) => !!g && (g.participants.includes(uid) || g.waitlist.includes(uid))

  const send = () => {
    if (!g) return
    const r = s.sendGameInvites(g.id, picked)
    const reasons = [...new Set(r.skipped.map((x) => x.reason))].map((x: InviteSkip) => t(`invite.skip.${x}` as TKey)).join(', ')
    toast(r.sent.length ? t('invite.sent', { n: r.sent.length }) + (reasons ? ` · ${reasons}` : '') : `${t('invite.noneSent')}${reasons ? `: ${reasons}` : ''}`)
    if (r.sent.length) { setPicked([]); onClose() }
  }

  return (
    <Sheet open={open} onClose={onClose} title={t('invite.title')}>
      <div className="space-y-4">
        <div>
          <p className="mb-2 text-xs font-semibold text-muted">{t('invite.friends')}</p>
          {friends.length ? (
            <div className="max-h-56 space-y-1 overflow-y-auto">
              {friends.map((fid) => {
                const u = s.users.find((x) => x.id === fid)
                const disabled = inGame(fid) || pendingFor(fid)
                const on = picked.includes(fid)
                return (
                  <button key={fid} type="button" disabled={disabled} onClick={() => setPicked(on ? picked.filter((x) => x !== fid) : [...picked, fid])}
                    aria-pressed={on} className={cn('flex w-full items-center gap-3 rounded-2xl p-2 text-left text-sm transition', on ? 'bg-primary/15' : 'hover:bg-ink/5', disabled && 'opacity-50')}>
                    <UserAvatar user={u} size={32} />
                    <span className="min-w-0 flex-1"><span className="block truncate font-semibold">{displayName(u, me)}</span><span className="text-xs text-muted">@{u?.username}</span></span>
                    {disabled ? <span className="text-[11px] text-muted">{inGame(fid) ? t('invite.inGame') : t('invite.pending')}</span>
                      : <span className={cn('flex h-6 w-6 items-center justify-center rounded-full border', on ? 'border-transparent bg-primary text-primary-fg' : 'border-line')}>{on && <Check className="h-4 w-4" />}</span>}
                  </button>
                )
              })}
            </div>
          ) : <Empty>{t('friends.emptyAll')}</Empty>}
        </div>

        {!gameId && (
          <div>
            <p className="mb-2 text-xs font-semibold text-muted">{t('invite.chooseGame')}</p>
            <div className="space-y-1.5">
              {myGames.map((x) => (
                <button key={x.id} type="button" onClick={() => setGame(x.id)} aria-pressed={game === x.id}
                  className={cn('w-full rounded-2xl border p-3 text-left text-sm transition', game === x.id ? 'border-primary bg-primary/10' : 'border-line hover:bg-ink/5')}>
                  <span className="block font-semibold">{x.title}</span>
                  <span className="text-xs text-muted">{t(`sport.${x.sport}` as TKey)} · {fmtDate(x.start, lang)} {fmtTime(x.start, lang)} · {getFacility(x.facilityId)?.name} · {x.visibility === 'private' ? t('common.private') : isListedPublicly(x) ? t('common.public') : ''} · {t('games.spots', { n: freeSpots(x) })}</span>
                </button>
              ))}
              {!myGames.length && <p className="text-xs text-muted">{t('invite.noGames')}</p>}
              <button type="button" onClick={() => { onClose(); nav(`/games/new?invite=${picked.join(',')}`) }}
                className="flex w-full items-center gap-2 rounded-2xl border border-dashed border-line p-3 text-left text-sm font-semibold hover:bg-ink/5">
                <Plus className="h-4 w-4" />{t('invite.newGame')}
              </button>
            </div>
          </div>
        )}
        <Button className="w-full" size="lg" disabled={!picked.length || !g} onClick={send}>{t('invite.send', { n: picked.length })}</Button>
      </div>
    </Sheet>
  )
}
