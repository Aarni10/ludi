import { test, expect, devices } from '@playwright/test'
import { existsSync } from 'node:fs'

// Installable phone build (npm run build:pwa), served by `vite preview --mode pwa` on port 4173.
const URL = 'http://localhost:4173/'
test.skip(!existsSync('dist-pwa/sw.js'), 'Run npm run build:pwa first')

test('phone build is installable and starts offline', async ({ page, context }, info) => {
  test.skip(info.project.name !== 'desktop', 'Chrome installability check')
  await page.goto(URL)
  const manifest = await page.evaluate(async () => (await fetch(document.querySelector<HTMLLinkElement>('link[rel=manifest]')!.href)).json())
  expect(manifest.display).toBe('standalone')
  expect(manifest.icons.map((i: { sizes: string }) => i.sizes)).toEqual(expect.arrayContaining(['192x192', '512x512']))
  // Service worker installs, caches the app and takes control
  await page.evaluate(() => navigator.serviceWorker.ready)
  await page.reload()
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true)
  const cdp = await context.newCDPSession(page)
  const { installabilityErrors } = await cdp.send('Page.getInstallabilityErrors')
  // Playwright contexts are incognito-like; that is the only thing allowed to block installing.
  expect(installabilityErrors.filter((e) => e.errorId !== 'in-incognito')).toEqual([])
  // Offline start
  await context.setOffline(true)
  await page.goto(`${URL}#/games`)
  await page.reload() // a real cold start from the cache, not just a hash change
  await page.getByRole('dialog', { name: 'LUDI' }).getByRole('button', { name: 'Ohita' }).click().catch(() => {})
  await expect(page.getByRole('heading', { name: 'Pelit', level: 1 })).toBeVisible()
  await context.setOffline(false)
})

test('iPhone users get Add to Home Screen instructions once', async ({ browser }, info) => {
  test.skip(info.project.name !== 'mobile', 'Phone check')
  const ctx = await browser.newContext({ ...devices['iPhone 14'], locale: 'fi-FI' })
  const page = await ctx.newPage()
  await page.goto(URL)
  await page.getByRole('dialog', { name: 'LUDI' }).getByRole('button', { name: 'Ohita' }).click()
  const invite = page.getByRole('heading', { name: 'Asenna LUDI puhelimeesi' })
  await expect(invite).toBeVisible()
  await expect(page.getByText('Lisää Koti-valikkoon').first()).toBeVisible()
  await page.getByRole('button', { name: 'Sulje' }).last().click()
  await expect(invite).toBeHidden()
  await page.reload()
  await page.waitForTimeout(2500)
  await expect(invite).toBeHidden()
  // Still available from Settings
  await page.goto(`${URL}#/settings`)
  await expect(page.getByText('Asenna LUDI puhelimeesi')).toBeVisible()
  await ctx.close()
})
