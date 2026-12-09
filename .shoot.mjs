import { chromium } from 'playwright'
const out = process.argv[2], tag = process.argv[3] || 'before', only = process.argv[4]
const routes = ['/', '/venues', '/venues/lipas-76149', '/venues/demo-b1', '/slots', '/games', '/games/g-2', '/games/new', '/coaches', '/coaches/c-anna', '/events', '/clubs', '/friends', '/messages', '/stats', '/profile', '/settings', '/login', '/apply', '/business', '/dev']
const seed = JSON.stringify({ state: { splashSeen: true, langChosen: true, lang: 'fi' }, version: 3 })
const b = await chromium.launch({ channel: 'chrome' })
for (const [name, vp] of [['m', { width: 390, height: 844 }], ['d', { width: 1366, height: 860 }]]) {
  const ctx = await b.newContext({ viewport: vp, locale: 'fi-FI' })
  const p = await ctx.newPage()
  await p.goto('http://localhost:5173/'); await p.evaluate((s) => { localStorage.clear(); localStorage.setItem('ludi-demo-v1', s) }, seed)
  for (const r of routes) {
    if (only && !only.split(',').includes(r)) continue
    await p.goto('http://localhost:5173' + r); await p.waitForTimeout(1500)
    const f = `${out}/${tag}-${name}${r.replace(/\//g, '_') || '_'}.png`
    await p.screenshot({ path: f, fullPage: name === 'm' })
  }
  await ctx.close()
}
await b.close()
