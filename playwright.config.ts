import { defineConfig, devices } from '@playwright/test'
import { existsSync } from 'node:fs'

/**
 * Uses the system Chrome when Playwright's own browser is not installed
 * (set PW_CHANNEL=chromium after `npx playwright install chromium` to use the bundled one).
 */
const channel = process.env.PW_CHANNEL ?? 'chrome'

export default defineConfig({
  testDir: './e2e',
  timeout: 30_000,
  fullyParallel: false,
  reporter: [['list']],
  use: { baseURL: 'http://localhost:5173', trace: 'retain-on-failure', locale: 'fi-FI', channel: channel === 'chromium' ? undefined : channel },
  webServer: [
    { command: 'npm run dev -- --port 5173 --strictPort', url: 'http://localhost:5173', reuseExistingServer: true, timeout: 60_000 },
    // The installable phone build is checked when it has been built (npm run build:pwa).
    ...(existsSync('dist-pwa/sw.js') ? [{ command: 'npx vite preview --mode pwa --port 4173 --strictPort', url: 'http://localhost:4173', reuseExistingServer: true, timeout: 60_000 }] : []),
  ],
  projects: [
    { name: 'mobile', use: { ...devices['Pixel 7'], channel: channel === 'chromium' ? undefined : channel } },
    { name: 'desktop', use: { ...devices['Desktop Chrome'], channel: channel === 'chromium' ? undefined : channel } },
  ],
})
