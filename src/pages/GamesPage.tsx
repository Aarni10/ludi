import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Lightbulb, Plus } from 'lucide-react'
import { PageHeader, Tabs, Chip, Empty, SectionTitle, Card, Badge, Button } from '@/components/ui'
import { GameCard } from '@/components/games/GameCard'
import { useI18n } from '@/hooks'
import { useStore, useMe, useViewer } from '@/store/useStore'
import { canSeeGame, gameEnd, isListedPublicly } from '@/lib/games'
import { isBlockedEitherWay } from '@/lib/social'
import { allFacilities, getFacility } from '@/data'
import { suggestGames } from '@/lib/suggestions'
import { fmtDate, fmtTime } from '@/lib/utils'
import type { SportId } from '@/types'

export default function GamesPage() {
  const { t, lang } = useI18n()
  const nav = useNavigate()
  const games = useStore((s) => s.games)
  const blocks = useStore((s) => s.blocks)
  const invites = useStore((s) => s.gameInvites)
  const me = useMe()
  const viewer = useViewer()
  const [tab, setTab] = useState<'discover' | 'mine'>('discover')
  const [sport, setSport] = useState<SportId | ''>('')
  const [level, setLevel] = useState<'all' | 'casual' | 'serious' | 'competitive'>('all')
  const now = new Date()
  const list = useMemo(() => games
    .filter((g) => !g.isSuggestion && !isBlockedEitherWay(blocks, me, g.hostId))
    .filter((g) => tab === 'mine'
      ? !!viewer && (g.participants.includes(viewer) || g.hostId === viewer || g.waitlist.includes(viewer)) && gameEnd(g) > now
      : g.status === 'open' && gameEnd(g) > now && (isListedPublicly(g, now) || (g.visibility === 'private' && canSeeGame(g, viewer, invites))))
    .filter((g) => !sport || g.sport === sport)
    .filter((g) => level === 'all' || g.competitiveness === level)
    .sort((a, b) => a.start.localeCompare(b.start)),
  // eslint-disable-next-line react-hooks/exhaustive-deps
  [games, tab, sport, level, blocks, invites, me, viewer])
  const invitedTo = viewer ? games.filter((g) => g.status === 'open' && new Date(g.start) > now && invites.some((i) => i.gameId === g.id && i.toId === viewer && i.status === 'pending')) : []
  const suggestions = useMemo(() => suggestGames(allFacilities, games), [games])
  const sports = [...new Set(games.map((g) => g.sport))]

  return (
    <div>
      <PageHeader title={t('games.title')} subtitle={t('games.subtitle')} action={<Link to="/games/new" className="inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-fg"><Plus className="h-4 w-4" />{t('games.create')}</Link>} />
      <Tabs value={tab} onChange={setTab} items={[{ value: 'discover', label: t('games.discover') }, { value: 'mine', label: t('games.mine') }]} className="w-fit" />
      <div className="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-1 scrollbar-none">
        <Chip active={!sport} onClick={() => setSport('')}>{t('common.all')}</Chip>
        {sports.map((s) => <Chip key={s} active={sport === s} onClick={() => setSport(s)}>{t(`sport.${s}` as never)}</Chip>)}
        <span className="mx-1 w-px shrink-0 bg-line" />
        {(['casual', 'serious', 'competitive'] as const).map((l) => <Chip key={l} active={level === l} onClick={() => setLevel(level === l ? 'all' : l)}>{t(`games.${l}`)}</Chip>)}
      </div>
      {tab === 'discover' && invitedTo.length > 0 && (
        <div className="mt-4" data-testid="my-invites">
          <SectionTitle>{t('games.yourInvites')} ({invitedTo.length})</SectionTitle>
          <div className="grid gap-3 md:grid-cols-2">{invitedTo.map((g) => <GameCard key={g.id} g={g} />)}</div>
        </div>
      )}
      {tab === 'discover' && invitedTo.length > 0 && <SectionTitle>{t('games.discover')}</SectionTitle>}
      <div className="mt-4 grid gap-3 md:grid-cols-2">
        {list.filter((g) => tab !== 'discover' || !invitedTo.some((x) => x.id === g.id)).map((g) => <GameCard key={g.id} g={g} />)}
      </div>
      {!list.length && <Empty>{t('common.none')}</Empty>}

      {tab === 'discover' && suggestions.length > 0 && (
        <>
          <SectionTitle>{t('games.suggestions')}</SectionTitle>
          <p className="-mt-1 mb-3 text-xs text-muted">{t('games.suggestionsSub')}</p>
          <div className="grid gap-3 md:grid-cols-2">
            {suggestions.map((g) => {
              const f = getFacility(g.facilityId)
              return (
                <Card key={g.id} className="border-dashed p-4">
                  <Badge tone="amber"><Lightbulb className="h-3 w-3" />{t('label.suggested')}</Badge>
                  <p className="mt-2 font-semibold">{t(`sport.${g.sport}` as never)} · {f?.name}</p>
                  <p className="text-xs text-muted">{fmtDate(g.start, lang)} {fmtTime(g.start, lang)} · {g.minPlayers}–{g.maxPlayers}</p>
                  <Button size="sm" variant="outline" className="mt-3" onClick={() => nav(`/games/new?sport=${g.sport}&venue=${g.facilityId}&start=${encodeURIComponent(g.start)}`)}>{t('games.hostThis')}</Button>
                </Card>
              )
            })}
          </div>
        </>
      )}
    </div>
  )
}
