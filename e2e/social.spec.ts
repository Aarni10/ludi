import { test, expect, type BrowserContext, type Page } from '@playwright/test'

/**
 * Games, friends, messages and statistics with several demo users at once. Every tab in the same browser
 * context shares the local demo data (like one device), but each tab is signed in as its own user, so
 * these tests exercise the same rules two real people would hit. Changes made in one tab reach the others
 * through the storage event (cross-tab "realtime" of the local demo).
 */

const SEED = JSON.stringify({ state: { splashSeen: true, langChosen: true, lang: 'fi' }, version: 3 })

async function freshData(page: Page) {
  await page.goto('/')
  await page.evaluate((seed) => { localStorage.clear(); sessionStorage.clear(); localStorage.setItem('ludi-demo-v1', seed) }, SEED)
}

/** Opens a new tab signed in as the given demo user (username without @). */
async function openAs(context: BrowserContext, username: string): Promise<Page> {
  const page = await context.newPage()
  await page.goto('/login')
  await page.getByTestId(`switch-${username}`).click()
  await expect(page).toHaveURL(/\/friends/)
  return page
}

async function next(page: Page) { await page.getByRole('button', { name: 'Seuraava' }).click() }

/** Walks the 10-step "Luo peli" wizard. LUDI venues book a free court slot; other venues take date and time. */
async function createGame(page: Page, o: { venue: string; title: string; court?: string; dayIndex?: number; private?: boolean; sport?: string; invite?: string[]; max?: number }) {
  await page.goto(`/venues/${o.venue}/new-game`)
  await expect(page.getByTestId('wizard-step-1')).toBeVisible()
  if (o.court) await page.getByRole('button', { name: new RegExp(o.court) }).click()
  await next(page)
  await expect(page.getByTestId('wizard-step-2')).toBeVisible()
  if (o.court) {
    const chips = page.getByTestId('wizard-step-2').locator('.scrollbar-none button')
    await chips.nth(o.dayIndex ?? 3).click()
    await page.getByTestId('free-slots').getByRole('button').first().click()
  }
  await next(page)
  if (o.private) await page.getByRole('button', { name: /Yksityinen/ }).click()
  await next(page)
  if (o.sport) await page.getByTestId('wizard-step-4').getByRole('button', { name: o.sport, exact: true }).click()
  await next(page)
  await page.getByLabel('Otsikko').fill(o.title)
  await next(page)
  if (o.max) await page.getByLabel('Enint. pelaajat').fill(String(o.max))
  await next(page)  // players
  await next(page)  // skill
  await next(page)  // fee
  for (const name of o.invite ?? []) await page.getByTestId('wizard-step-9').getByRole('button', { name: new RegExp(name) }).click()
  await next(page)  // invite
  await expect(page.getByTestId('wizard-step-10')).toBeVisible()
  await page.getByTestId('wizard-submit').click()
  await expect(page.getByTestId('game-title')).toHaveText(o.title)
  return page.url().replace(/^https?:\/\/[^/]+/, '')
}

test.beforeEach(async ({ page }) => { await freshData(page) })

test('create a public game with a court booking, another user joins', async ({ context }) => {
  const host = await openAs(context, 'demokayttaja')
  const path = await createGame(host, { venue: 'demo-b1', court: 'Padel court', title: 'E2E padel ilta' })
  await expect(host.getByTestId('booking-confirmed')).toBeVisible()
  await expect(host.getByTestId('game-count')).toContainText('1/4')
  // Shown on the venue page for everyone.
  await host.goto('/venues/demo-b1')
  await expect(host.getByTestId('venue-games').getByText('E2E padel ilta')).toBeVisible()

  const player = await openAs(context, 'leo.a')
  await player.goto(path)
  await player.getByRole('button', { name: 'Liity', exact: true }).click()
  await expect(player.getByRole('button', { name: 'Poistu' })).toBeVisible()
  await expect(player.getByTestId('game-count')).toContainText('2/4')
  // The host's tab updates without reloading.
  await host.goto(path)
  await expect(host.getByTestId('participants')).toContainText('Leo')
})

test('private game with invites stays hidden from outsiders', async ({ context }) => {
  const host = await openAs(context, 'demokayttaja')
  const path = await createGame(host, { venue: 'lipas-89205', title: 'E2E yksityinen salibandy', private: true, sport: 'Salibandy', invite: ['Aino'] })
  await expect(host.getByTestId('booking-external')).toBeVisible()      // never shown as confirmed

  const outsider = await openAs(context, 'sarahoops')
  await outsider.goto(path)
  await expect(outsider.getByTestId('private-game-locked')).toBeVisible()
  await expect(outsider.getByText('E2E yksityinen salibandy')).toHaveCount(0)
  await outsider.goto('/games')
  await expect(outsider.getByText('E2E yksityinen salibandy')).toHaveCount(0)

  const invited = await openAs(context, 'aino.padel')
  await invited.goto('/games')
  await invited.getByTestId('my-invites').getByText('E2E yksityinen salibandy').click()
  await expect(invited.getByTestId('invite-banner')).toBeVisible()
  await invited.getByTestId('invite-banner').getByRole('button', { name: 'Hyväksy' }).click()
  await expect(invited.getByRole('button', { name: 'Poistu' })).toBeVisible()
  await expect(invited.getByTestId('game-count')).toContainText('2/')
})

test('accept a friend request', async ({ context }) => {
  const me = await openAs(context, 'demokayttaja')
  await me.goto('/friends?tab=incoming')
  await me.getByTestId('person-leo.a').getByRole('button', { name: 'Hyväksy' }).click()
  await expect(me.getByText('Ei uusia kaveripyyntöjä.')).toBeVisible()
  await me.goto('/friends')
  await expect(me.getByTestId('person-leo.a')).toBeVisible()
  // Leo sees the friendship too.
  const leo = await openAs(context, 'leo.a')
  await leo.goto('/friends')
  await expect(leo.getByTestId('person-demokayttaja')).toBeVisible()
})

test('open a friend profile and send a private message', async ({ context }) => {
  const me = await openAs(context, 'demokayttaja')
  await me.goto('/friends')
  await me.getByTestId('person-aino.padel').getByRole('link').first().click()
  await expect(me).toHaveURL(/\/u\/u-aino/)
  await me.getByRole('button', { name: 'Viesti', exact: true }).click()
  await me.getByLabel('Kirjoita viesti…').fill('Moi Aino, pelataanko torstaina?')
  await me.getByRole('button', { name: 'Lähetä' }).click()
  await expect(me.getByTestId('chat-messages')).toContainText('Moi Aino, pelataanko torstaina?')

  const aino = await openAs(context, 'aino.padel')
  await aino.goto('/messages')
  await aino.getByTestId('thread-list').getByText('Moi Aino, pelataanko torstaina?').click()
  await expect(aino.getByTestId('chat-messages')).toContainText('Moi Aino, pelataanko torstaina?')
  // Aino answers; the sender's open conversation receives it without a reload.
  await aino.getByLabel('Kirjoita viesti…').fill('Joo, klo 18!')
  await aino.getByRole('button', { name: 'Lähetä' }).click()
  await expect(me.getByTestId('chat-messages')).toContainText('Joo, klo 18!')
})

test('invite a friend to a game', async ({ context }) => {
  const me = await openAs(context, 'demokayttaja')
  await createGame(me, { venue: 'demo-b1', court: 'Padel court', title: 'E2E kutsupeli', dayIndex: 4 })
  await me.goto('/u/u-eetu')
  await me.getByRole('button', { name: 'Kutsu pelaamaan' }).click()
  const sheet = me.getByRole('dialog', { name: 'Kutsu pelaamaan' })
  await expect(sheet.getByRole('button', { name: /Eetu/ })).toHaveAttribute('aria-pressed', 'true')   // pre-selected
  await sheet.getByRole('button', { name: /E2E kutsupeli/ }).click()
  await sheet.getByRole('button', { name: /Lähetä kutsu/ }).click()
  await expect(sheet).toHaveCount(0)

  const eetu = await openAs(context, 'eetu_fc')
  // The invite arrives as a message that opens the game.
  await eetu.goto('/messages')
  await eetu.getByTestId('thread-list').getByRole('link').filter({ hasText: /demokayttaja|Demo-käyttäjä/ }).first().click()
  await expect(eetu.getByTestId('chat-messages')).toContainText('E2E kutsupeli')
  await eetu.getByTestId('chat-messages').getByRole('link', { name: 'Avaa peli' }).last().click()
  await expect(eetu.getByTestId('game-title')).toHaveText('E2E kutsupeli')
  await eetu.getByTestId('invite-banner').getByRole('button', { name: 'Hyväksy' }).click()
  await expect(eetu.getByRole('button', { name: 'Poistu' })).toBeVisible()
})

test('statistics update after a game: count, partner, sport and venue', async ({ context }) => {
  const me = await openAs(context, 'demokayttaja')
  await me.goto('/stats')
  const played = async () => Number((await me.getByTestId('stat-played').textContent())?.replace(/\D/g, ''))
  const before = await played()
  // Leo has played with the demo user before; the shared-games count must go up by one.
  const sharedWithLeo = async () => Number((await me.getByTestId('stats-partners').getByRole('link').filter({ hasText: 'Leo A.' }).textContent())?.match(/(\d+) yhteistä/)?.[1] ?? 0)
  const leoBefore = await sharedWithLeo()
  const voltVisits = async () => {
    const row = me.getByTestId('stats-venues').getByRole('link').filter({ hasText: 'Volt Padel Club' })
    return (await row.count()) ? Number((await row.textContent())?.match(/(\d+) käyn/)?.[1] ?? 0) : 0
  }
  const voltBefore = await voltVisits()

  const path = await createGame(me, { venue: 'demo-b1', court: 'Padel court', title: 'E2E tilastopeli', dayIndex: 1 })
  const leo = await openAs(context, 'leo.a')
  await leo.goto(path)
  await leo.getByRole('button', { name: 'Liity', exact: true }).click()
  await expect(leo.getByRole('button', { name: 'Poistu' })).toBeVisible()
  await leo.close()

  // Jump past the game's start so the host can mark it played.
  const start = await me.evaluate((id) => {
    const s = JSON.parse(localStorage.getItem('ludi-demo-v1')!).state
    return s.games.find((g: { id: string }) => g.id === id).start as string
  }, path.split('/').pop())
  await me.clock.install({ time: new Date(new Date(start).getTime() + 2 * 3_600_000) })
  await me.goto(path)
  await me.getByTestId('host-tools').getByRole('button', { name: 'Merkitse pelatuksi' }).click()
  await me.getByRole('dialog', { name: 'Merkitse pelatuksi' }).getByRole('button', { name: 'Tallenna' }).click()

  await me.goto('/stats')
  await expect(me.getByTestId('stat-played')).toHaveText(String(before + 1))
  expect(await sharedWithLeo()).toBe(leoBefore + 1)
  expect(await voltVisits()).toBe(voltBefore + 1)
  await expect(me.getByTestId('sport-detail')).toBeVisible()
})

test('outsiders cannot open private conversations or private games', async ({ context }) => {
  const outsider = await openAs(context, 'sarahoops')
  await outsider.goto('/messages/' + encodeURIComponent('dm:u-aino:u-me'))
  await expect(outsider.getByTestId('chat-messages')).toHaveCount(0)
  await expect(outsider.getByText('Lähdetkö padeliin huomenna?')).toHaveCount(0)
  await outsider.goto('/games/g-7')
  await expect(outsider.getByTestId('private-game-locked')).toBeVisible()
  // Signed out: private games are locked too.
  await outsider.evaluate(() => { sessionStorage.removeItem('ludi-tab-user'); localStorage.removeItem('ludi-last-user') })
  await outsider.goto('/games/g-6')
  await expect(outsider.getByTestId('private-game-locked')).toBeVisible()
  await expect(outsider.getByText('Demo: Private volleyball practice')).toHaveCount(0)
})
