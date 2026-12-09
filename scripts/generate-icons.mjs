// Renders the LUDI logo into the PNG app icons in public/icons (run: node scripts/generate-icons.mjs).
import { chromium } from '@playwright/test'
const mark = (s) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="${s}" height="${s}"><circle cx="32" cy="32" r="17" fill="none" stroke="#0a0a0a" stroke-width="6"/><path d="M14 46 L50 18" stroke="#ffd000" stroke-width="9" stroke-linecap="round"/><path d="M17 44 L47 20" stroke="#0a0a0a" stroke-width="4" stroke-linecap="round"/></svg>`
// Full-bleed yellow square; the mark fills `scale` of it (maskable icons keep it inside the 80 % safe zone).
const page = (size, scale) => `<html><body style="margin:0"><div style="width:${size}px;height:${size}px;background:#ffd000;display:flex;align-items:center;justify-content:center">${mark(Math.round(size * scale))}</div></body></html>`
const icons = [['icon-192.png', 192, 0.86], ['icon-512.png', 512, 0.86], ['icon-maskable-512.png', 512, 0.62], ['apple-touch-icon.png', 180, 0.8]]
const b = await chromium.launch({ channel: process.env.PW_CHANNEL ?? 'chrome' })
const p = await b.newPage()
for (const [name, size, scale] of icons) {
  await p.setViewportSize({ width: size, height: size })
  await p.setContent(page(size, scale))
  await p.screenshot({ path: new URL(`../public/icons/${name}`, import.meta.url).pathname, omitBackground: false })
}
await b.close()
console.log('icons written')
