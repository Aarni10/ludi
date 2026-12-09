import { useMemo, useState } from 'react'
import { Lock, Shuffle, Unlock, Scale, X } from 'lucide-react'
import { Button, Card, Chip, Field, Input, Select, Switch, Badge } from '@/components/ui'
import { useI18n, toast } from '@/hooks'
import { useStore, useMe } from '@/store/useStore'
import { displayName, friendIdsOf } from '@/lib/social'
import { generateTeams, teamSkill } from '@/lib/teams'
import type { Game, Team } from '@/types'

const COLORS = ['#ef4444', '#2563eb', '#16a34a', '#eab308', '#7c3aed', '#f97316', '#0b0d17', '#ffffff']

export function TeamBuilder({ game, editable }: { game: Game; editable: boolean }) {
  const { t } = useI18n()
  const users = useStore((s) => s.users)
  const squads = useStore((s) => s.squads)
  const friendRequests = useStore((s) => s.friendRequests)
  const me = useMe()
  const setTeams = useStore((s) => s.setTeams)
  const [mode, setMode] = useState<'random' | 'balanced'>('balanced')
  const [count, setCount] = useState(Math.max(2, game.teams.length || 2))
  const [together, setTogether] = useState(true)
  const [apart, setApart] = useState<[string, string][]>([])
  const [pa, setPa] = useState('')
  const [pb, setPb] = useState('')
  const teams = game.teams
  const name = (id: string) => displayName(users.find((u) => u.id === id), me)
  const skills = useMemo(() => Object.fromEntries(game.participants.map((id) => [id, users.find((u) => u.id === id)?.skill[game.sport] ?? 3])), [game, users])

  const groups = useMemo(() => {
    if (!together) return []
    const fromSquads = squads.map((s) => s.memberIds.filter((m) => game.participants.includes(m))).filter((g) => g.length > 1)
    const myFriends = friendIdsOf(friendRequests, me)
    const meGroup = game.participants.includes(me) ? [me, ...myFriends.filter((f) => game.participants.includes(f)).slice(0, 1)] : []
    return [...fromSquads, ...(meGroup.length > 1 ? [meGroup] : [])].map((g) => g.slice(0, Math.ceil(game.participants.length / count)))
  }, [together, squads, friendRequests, me, game.participants, count])

  const generate = () => {
    const players = game.participants.map((id) => ({ id, skill: skills[id] ?? 3 }))
    setTeams(game.id, generateTeams(players, { mode, teamCount: count, together: groups, apart, existing: teams, names: teams.map((x) => x.name), colors: COLORS }))
  }
  const update = (id: string, p: Partial<Team>) => setTeams(game.id, teams.map((x) => (x.id === id ? { ...x, ...p } : x)))
  const move = (playerId: string, toTeam: string) => setTeams(game.id, teams.map((x) => ({ ...x, playerIds: x.id === toTeam ? [...x.playerIds.filter((p) => p !== playerId), playerId] : x.playerIds.filter((p) => p !== playerId) })))
  const unassigned = game.participants.filter((p) => !teams.some((x) => x.playerIds.includes(p)))

  return (
    <div className="space-y-3">
      {editable && (
        <Card className="space-y-3 p-4">
          <p className="text-xs text-muted">{t('teams.hostControl')}</p>
          <div className="flex flex-wrap gap-2">
            <Chip active={mode === 'balanced'} onClick={() => setMode('balanced')}><Scale className="mr-1 inline h-3 w-3" />{t('teams.balanced')}</Chip>
            <Chip active={mode === 'random'} onClick={() => setMode('random')}><Shuffle className="mr-1 inline h-3 w-3" />{t('teams.random')}</Chip>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label={t('teams.count')} htmlFor="tb-count"><Select id="tb-count" value={count} onChange={(e) => setCount(Number(e.target.value))}>{[2, 3, 4].map((n) => <option key={n}>{n}</option>)}</Select></Field>
            <div className="self-end"><Switch checked={together} onChange={setTogether} label={t('teams.keepTogether')} id="tb-tog" /></div>
          </div>
          <div>
            <p className="mb-1 text-xs font-semibold text-muted">{t('teams.separate')}</p>
            <div className="flex gap-2">
              <Select value={pa} onChange={(e) => setPa(e.target.value)} aria-label="A"><option value="">-</option>{game.participants.map((p) => <option key={p} value={p}>{name(p)}</option>)}</Select>
              <Select value={pb} onChange={(e) => setPb(e.target.value)} aria-label="B"><option value="">-</option>{game.participants.map((p) => <option key={p} value={p}>{name(p)}</option>)}</Select>
              <Button variant="outline" onClick={() => { if (pa && pb && pa !== pb) { setApart([...apart, [pa, pb]]); setPa(''); setPb('') } }}>+</Button>
            </div>
            <div className="mt-2 flex flex-wrap gap-1">{apart.map(([a, b], i) => <Badge key={i}>{name(a)} ≠ {name(b)} <button onClick={() => setApart(apart.filter((_, j) => j !== i))} aria-label={t('common.remove')}><X className="h-3 w-3" /></button></Badge>)}</div>
          </div>
          <div className="flex gap-2">
            <Button onClick={generate}>{teams.length ? t('teams.regenerate') : t('teams.generate')}</Button>
            {teams.length > 0 && <Button variant="outline" onClick={() => toast(t('teams.save'))}>{t('teams.save')}</Button>}
          </div>
        </Card>
      )}
      <div className="grid gap-3 sm:grid-cols-2">
        {teams.map((team) => (
          <Card key={team.id} className="overflow-hidden">
            <div className="flex items-center gap-2 border-b border-line p-3" style={{ borderTop: `4px solid ${team.color}` }}>
              {editable ? <Input value={team.name} onChange={(e) => update(team.id, { name: e.target.value })} className="h-8 font-semibold" aria-label={t('common.name')} /> : <p className="font-semibold">{team.name}</p>}
              <span className="shrink-0 text-xs text-muted">{t('teams.skillSum')} {teamSkill(team, skills)}</span>
              {editable && (
                <Button size="icon" variant="ghost" onClick={() => update(team.id, { locked: !team.locked })} aria-pressed={team.locked} aria-label={team.locked ? t('teams.unlock') : t('teams.lock')}>
                  {team.locked ? <Lock className="h-4 w-4 text-amber-600" /> : <Unlock className="h-4 w-4" />}
                </Button>
              )}
            </div>
            {editable && (
              <div className="flex gap-1 px-3 pt-2">{COLORS.map((c) => <button key={c} onClick={() => update(team.id, { color: c })} aria-label={c} className="h-5 w-5 rounded-full border border-line" style={{ background: c, outline: team.color === c ? '2px solid var(--c-primary)' : undefined }} />)}</div>
            )}
            <ul className="divide-y divide-line">
              {team.playerIds.map((p) => (
                <li key={p} className="flex items-center gap-2 px-3 py-2 text-sm">
                  <span className="flex-1 truncate">{name(p)} <span className="text-xs text-muted">({skills[p] ?? 3})</span></span>
                  {editable ? (
                    <>
                      <Input value={team.positions?.[p] ?? ''} onChange={(e) => update(team.id, { positions: { ...team.positions, [p]: e.target.value } })} placeholder={t('teams.position')} className="h-7 w-24 text-xs" aria-label={t('teams.position')} />
                      <Select value={team.id} onChange={(e) => move(p, e.target.value)} className="h-7 w-24 text-xs" aria-label={t('teams.moveTo')} disabled={team.locked}>
                        {teams.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
                      </Select>
                    </>
                  ) : team.positions?.[p] ? <Badge>{team.positions[p]}</Badge> : null}
                </li>
              ))}
            </ul>
          </Card>
        ))}
      </div>
      {teams.length > 0 && unassigned.length > 0 && <p className="text-xs text-muted">+ {unassigned.map(name).join(', ')}</p>}
    </div>
  )
}
