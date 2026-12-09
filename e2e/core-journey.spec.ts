import { test, expect, type Page } from '@playwright/test'

async function skipSplash(page: Page) {
  const skip = page.getByRole('button', { name: 'Ohita' })
  if (await skip.isVisible().catch(() => false)) await skip.click()
}

test.beforeEach(async ({ page }) => {
  await page.goto('/')
  await page.evaluate(() => localStorage.clear())
  await page.goto('/')
})

test('opening animation shows slogan and can be skipped', async ({ page }) => {
  await expect(page.getByRole('dialog', { name: 'LUDI' }).getByText('Kaikki urheilu samassa apissa.')).toBeVisible()
  await skipSplash(page)
  await expect(page.getByText('Mitä tänään tapahtuu?')).toBeVisible()
})

test('discover a real facility and see verification labels', async ({ page }) => {
  await skipSplash(page)
  await page.goto('/venues')
  await page.getByPlaceholder('Hae').fill('Hervannan uimahalli')
  await page.getByRole('link', { name: 'Hervannan uimahalli' }).click()
  await expect(page.getByRole('heading', { name: 'Hervannan uimahalli' })).toBeVisible()
  await expect(page.getByText('Torisevanraitti 7, 33720 Tampere')).toBeVisible()
  await expect(page.getByText('Odottaa vahvistusta').first()).toBeVisible()
  await expect(page.getByText(/LIPAS/).first()).toBeVisible()
  // Real facility must not offer an in-app LUDI booking
  await expect(page.getByRole('button', { name: 'Varaa', exact: true })).toHaveCount(0)
})

test('external booking opens in the in-app browser and never claims confirmation', async ({ page }) => {
  await skipSplash(page)
  await page.goto('/venues/lipas-607407')
  await page.getByRole('button', { name: 'Varaa virallisella sivulla' }).click()
  await expect(page.getByText('LUDI ei vahvista sitä').first()).toBeVisible()
  await page.getByRole('button', { name: 'Avaa varaussivu' }).click()
  const dialog = page.getByRole('dialog', { name: 'Padel Factory' })
  await expect(dialog).toBeVisible()
  await expect(dialog.getByText('padelfactory.fi')).toBeVisible()
  await dialog.getByRole('button', { name: 'Sulje' }).first().click()
  await expect(page.getByRole('heading', { name: 'Padel Factory' })).toBeVisible()
})

test('demo booking with simulated payment is saved to profile', async ({ page }) => {
  await skipSplash(page)
  await page.goto('/venues/demo-b1')
  await page.getByRole('button', { name: 'Varaa', exact: true }).click()
  await page.getByRole('button', { name: 'Jatka demokäyttäjänä' }).click()
  // pick first available day with slots
  const dialog = page.getByRole('dialog')
  for (let i = 0; i < 7; i++) {
    const slotButtons = dialog.locator('div.grid button[aria-pressed]')
    if (await slotButtons.count()) { await slotButtons.first().click(); break }
    await dialog.locator('button[aria-pressed="false"]').filter({ hasText: /\d/ }).nth(0).click()
  }
  await expect(dialog.getByText('LUDI-palvelumaksu')).toBeVisible()
  await dialog.getByRole('button', { name: 'Maksa simuloidulla maksulla' }).click()
  await expect(dialog.getByText('Varaus vahvistettu (demo)')).toBeVisible()
  await dialog.getByRole('link', { name: 'Näytä varaukseni' }).click()
  await expect(page.getByText('Padel court (4 players)').first()).toBeVisible()
})

test('join a game (asks to sign in first, then returns to the game)', async ({ page }) => {
  await skipSplash(page)
  await page.goto('/games/g-4')
  await page.getByRole('button', { name: 'Liity', exact: true }).click()
  await page.getByRole('button', { name: 'Jatka demokäyttäjänä' }).click()
  await expect(page).toHaveURL(/\/games\/g-4$/)
  await page.getByRole('button', { name: 'Liity', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Poistu' })).toBeVisible()
})

test('coaches distinguish affiliated and independent', async ({ page }) => {
  await skipSplash(page)
  await page.goto('/coaches')
  await expect(page.getByText('Kuntosalin yhteistyövalmentajat')).toBeVisible()
  await expect(page.getByText('Itsenäiset valmentajat lähistöllä')).toBeVisible()
})

test('language can be switched and persists', async ({ page }) => {
  await skipSplash(page)
  await page.goto('/settings')
  await page.getByRole('radio', { name: 'English' }).click()
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Settings' })).toBeVisible()
})

test('developer mode shows applications and records decisions', async ({ page }) => {
  await skipSplash(page)
  await page.goto('/dev')
  await page.getByRole('button', { name: 'Siirry kehittäjätilaan (demo)' }).click()
  await expect(page.getByRole('tab', { name: 'Hakemukset ja hyväksynnät' })).toBeVisible()
  await page.getByRole('button', { name: 'Hyväksy', exact: true }).click()
  await expect(page.getByRole('cell', { name: 'Hyväksytty' }).first()).toBeVisible()
})
