// Writes dist-pwa/sw.js with the list of files to keep offline and a content-based version.
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import path from 'node:path'

const dir = path.resolve(import.meta.dirname, '../dist-pwa')
const files = []
const walk = (d) => {
  for (const f of readdirSync(d)) {
    const p = path.join(d, f)
    if (statSync(p).isDirectory()) walk(p)
    else files.push(path.relative(dir, p).split(path.sep).join('/'))
  }
}
walk(dir)
// index.html is cached as the scope root ('./'); screenshots are only used by the install dialog.
const assets = files.filter((f) => f !== 'sw.js' && f !== 'index.html' && !f.startsWith('screenshots/')).sort()
const template = readFileSync(path.resolve(import.meta.dirname, 'sw-template.js'), 'utf8')
const hash = createHash('sha256').update(template)
for (const f of [...assets, 'index.html']) hash.update(f).update(readFileSync(path.join(dir, f)))
const version = hash.digest('hex').slice(0, 12)
const list = ['./', ...assets.map((f) => `./${f}`)]
writeFileSync(path.join(dir, 'sw.js'), template.replace('__VERSION__', version).replace('__ASSETS__', JSON.stringify(list)))
console.log(`sw.js written: version ${version}, ${list.length} files`)
