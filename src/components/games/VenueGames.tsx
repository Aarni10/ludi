import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Lock, Plus } from 'lucide-react'
import { Empty, SectionTitle, Tabs } from '@/components/ui'
import { GameCard } from './GameCard'
import { useI18n } from '@/hooks'
import { useStore, useMe, useViewer } from '@/store/useStore'
import { canSeeGame, gameEnd, isListedPublicly } from '@/lib/games'
import { isBlockedEitherWay } from '@/lib/social'
import type { Facility } from '@/types'

/** "Pelit" section of a venue page: public games, the private games the user may see, and "Create game". */
export function VenueGames({ f }: { f: Facility }) {
  const { t } = useI18n()
  const me = useMe()
  const viewer = useViewer()
  const games = useStore((s) => s.games)
  const invites = useStore((s) => s.gameInvites)
  const blocks = useStore((s) => s.blocks)
  const [tab, setTab] = useState<'public' | 'private'>('public')
  const now = new Date()
  const here = games.filter((g) => g.facilityId === f.id && !g.isSuggestion)
  const pub = here.filter((g) => isListedPublicly(g, now) && !isBlockedEitherWay(blocks, me, g.hostId)).sort((a, b) => a.start.localeCompare(b.start))
  const priv = here.filter((g) => g.visibility === 'private' && g.status === 'open' && gameEnd(g) > now && canSeeGame(g, viewer, invites)).sort((a, b) => a.start.localeCompare(b.start))
  return (
    <section aria-labelledby="venue-games" data-testid="venue-games">
      <SectionTitle action={<Link to={`/venues/${f.id}/new-game`} className="inline-flex h-9 items-center gap-1.5 rounded-2xl bg-primary px-3.5 text-sm font-semibold text-primary-fg"><Plus className="h-4 w-4" />{t('venueGames.create')}</Link>}>
        <span id="venue-games">{t('venueGames.title')}</span>
      </SectionTitle>
      <Tabs value={tab} onChange={setTab} className="mb-3 w-fit" items={[
        { value: 'public', label: `${t('venueGames.public')} (${pub.length})` },
        { value: 'private', label: <span className="inline-flex items-center gap-1"><Lock className="h-3 w-3" />{t('venueGames.private')} ({priv.length})</span> },
      ]} />
      {tab === 'public' && (pub.length
        ? <div className="grid gap-3 md:grid-cols-2">{pub.map((g) => <GameCard key={g.id} g={g} hideVenue />)}</div>
        : <Empty>{t('venueGames.emptyPublic')} <Link to={`/venues/${f.id}/new-game`} className="font-semibold text-link">{t('venueGames.create')} →</Link></Empty>)}
      {tab === 'private' && (priv.length
        ? <div className="grid gap-3 md:grid-cols-2">{priv.map((g) => <GameCard key={g.id} g={g} hideVenue />)}</div>
        : <Empty>{t('venueGames.emptyPrivate')}</Empty>)}
    </section>
  )
}
