// Inlines the favicon, drops the manifest link and writes dist-standalone/LUDI.html.
import { readFileSync, writeFileSync } from 'node:fs'
const dir = new URL('../dist-standalone/', import.meta.url)
let html = readFileSync(new URL('index.html', dir), 'utf8')
const svg = readFileSync(new URL('favicon.svg', dir), 'utf8')
html = html
  .replace(/<link rel="icon"[^>]*>/, `<link rel="icon" type="image/svg+xml" href="data:image/svg+xml,${encodeURIComponent(svg)}" />`)
  .replace(/<link rel="manifest"[^>]*>\s*/, '')
  .replace(/<link rel="apple-touch-icon"[^>]*>\s*/, '')
writeFileSync(new URL('LUDI.html', dir), html)
console.log(`LUDI.html written (${(html.length / 1024 / 1024).toFixed(2)} MB)`)
