import { test, expect } from '@playwright/test'
import { existsSync } from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

// Checks the single-file build (npm run build:standalone) opened straight from disk.
const file = path.resolve(import.meta.dirname, '../dist-standalone/LUDI.html')
const url = pathToFileURL(file).href

test.skip(!existsSync(file), 'Run npm run build:standalone first')

test('LUDI.html opens from disk and navigates with hash routes', async ({ page }, info) => {
  test.skip(info.project.name !== 'mobile', 'Phone layout check')
  await page.goto(url)
  await page.getByRole('dialog', { name: 'LUDI' }).getByRole('button', { name: 'Ohita' }).click()
  await page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: 'Pelit' }).click()
  await expect(page).toHaveURL(/#\/games$/)
  await expect(page.getByRole('heading', { name: 'Pelit', level: 1 })).toBeVisible()
  await page.goto(`${url}#/venues/demo-b1`)
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Volt Padel Club (demo)' })).toBeVisible()
})

test('LUDI.html shows the app inside a phone frame on a wide screen', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'Desktop frame check')
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto(url)
  const app = page.frameLocator('iframe')
  await app.getByRole('button', { name: 'Ohita' }).click()
  await expect(app.getByPlaceholder('Löydä liikuntaa läheltäsi')).toBeVisible()
  await page.getByRole('button', { name: 'Avaa koko näytön työpöytänäkymä' }).click()
  await expect(page.locator('iframe')).toHaveCount(0)
})
