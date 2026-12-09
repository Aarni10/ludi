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
  await expect(page.getByPlaceholder('Löydä liikuntaa läheltäsi')).toBeVisible()
})

test('discover a real facility', async ({ page }) => {
  await skipSplash(page)
  await page.getByPlaceholder('Löydä liikuntaa läheltäsi').fill('Hervannan uimahalli')
  await page.getByTestId('search-results').getByRole('button', { name: /Hervannan uimahalli/ }).first().click()
  await page.getByRole('link', { name: 'Hervannan uimahalli', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Hervannan uimahalli', level: 1 })).toBeVisible()
  await page.getByTestId('area-sports').getByRole('button', { name: /Uinti/ }).click()
  await page.getByTestId('area-units').getByRole('link', { name: /Hervannan uimahalli/ }).first().click()
  await expect(page.getByText('Torisevanraitti 7, 33720 Tampere')).toBeVisible()
  await expect(page.getByText('Aukioloajat ja hinnat löytyvät ylläpitäjän sivuilta.')).toBeVisible()
  await expect(page.getByText(/LIPAS/).first()).toBeVisible()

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

  const dialog = page.getByRole('dialog')
  for (let i = 0; i < 7; i++) {
    const slotButtons = dialog.locator('div.grid button[aria-pressed]')
    if (await slotButtons.count()) { await slotButtons.first().click(); break }
    await dialog.locator('button[aria-pressed="false"]').filter({ hasText: /\d/ }).nth(0).click()
  }
  await expect(dialog.getByText('LUDI-palvelumaksu')).toBeVisible()
  await dialog.getByRole('button', { name: 'Maksa simuloidulla maksulla' }).click()
  await expect(dialog.getByText('Varaus vahvistettu')).toBeVisible()
  await dialog.getByRole('link', { name: 'Näytä varaukseni' }).click()
  await expect(page.getByText('Padelkenttä').first()).toBeVisible()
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

test('coaches are found on the gym page', async ({ page }) => {
  await skipSplash(page)
  await page.goto('/venues/demo-b3')
  await expect(page.getByText('Yhteistyövalmentajat')).toBeVisible()
  await page.goto('/coaches')
  await expect(page).toHaveURL(/\/\?panel=coaches$/)
  await expect(page.getByTestId('coach-list').getByText('Anna Virta')).toBeVisible()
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
  await page.getByRole('button', { name: 'Siirry kehittäjätilaan' }).click()
  await expect(page.getByRole('tab', { name: 'Hakemukset ja hyväksynnät' })).toBeVisible()
  await page.getByRole('button', { name: 'Hyväksy', exact: true }).click()
  await expect(page.getByRole('cell', { name: 'Hyväksytty' }).first()).toBeVisible()
})

test('profile photo can be uploaded from the profile page', async ({ page }) => {
  await skipSplash(page)
  await page.goto('/login')
  await page.getByTestId('switch-aino.padel').click()
  await page.goto('/profile')
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAYAAABytg0kAAAAFklEQVR42mP8z8Dwn4EIwDiqkL4KAQB3+QH/pTOV/QAAAABJRU5ErkJggg==', 'base64')
  await page.getByTestId('profile-photo').locator('input[type=file]').setInputFiles({ name: 'me.png', mimeType: 'image/png', buffer: png })
  await expect(page.getByTestId('profile-photo').locator('img')).toHaveAttribute('src', /^data:image\/jpeg/)
})

test('profile shows reliability, kudos, share code and play again', async ({ page }) => {
  await skipSplash(page)
  await page.goto('/login')
  await page.getByTestId('switch-aleksi.h').click()
  await page.goto('/profile')
  await expect(page.getByTestId('trust-row')).toContainText('Saapuu')
  await page.getByRole('button', { name: 'Jaa profiili' }).click()
  await expect(page.getByTestId('profile-qr')).toBeVisible()
  await page.keyboard.press('Escape')
  const again = page.getByTestId('play-again').getByRole('link', { name: 'Pelaa uudestaan' }).first()
  await expect(again).toHaveAttribute('href', /\/games\/new\?venue=.+&sport=.+&invite=/)
  await page.goto('/u/u-aino')
  await page.getByTestId('give-kudos').click()
  const opt = page.getByTestId('kudos-options').getByRole('button', { name: 'Joukkuepelaaja' })
  await opt.click()
  await expect(opt).toHaveAttribute('aria-pressed', 'true')
  await page.keyboard.press('Escape')
  await expect(page.getByTestId('trust-row')).toContainText('Joukkuepelaaja')
})
