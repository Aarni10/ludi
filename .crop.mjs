import { chromium } from 'playwright'
const [,, out, r, h, w] = process.argv
const seed = JSON.stringify({ state: { splashSeen: true, langChosen: true, lang: 'fi' }, version: 3 })
const b = await chromium.launch({ channel: 'chrome' })
const p = await (await b.newContext({ viewport: { width: +w || 390, height: +h || 1600 }, locale: 'fi-FI' })).newPage()
await p.goto('http://localhost:5173/'); await p.evaluate((s) => { localStorage.clear(); localStorage.setItem('ludi-demo-v1', s) }, seed)
await p.goto('http://localhost:5173/login'); await p.waitForTimeout(800)
const btn = p.getByRole('button', { name: /demokäyttäjänä/ }); if (await btn.count()) await btn.first().click()
await p.goto('http://localhost:5173/' + r); await p.waitForTimeout(1500)
await p.screenshot({ path: out }); await b.close()
