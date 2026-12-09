import { en } from './src/i18n/en.ts'
import { fi } from './src/i18n/fi.ts'
import { sv } from './src/i18n/sv.ts'
for (const [name, d] of [['fi', fi], ['sv', sv]] as const) {
  const missing = Object.keys(en).filter((k) => !(k in d))
  const same = Object.keys(en).filter((k) => k in d && (d as any)[k] === (en as any)[k] && /[a-z]{3}/i.test((en as any)[k]))
  console.log(name, 'missing', missing.length, missing.join(' '))
  console.log(name, 'same', same.map((k) => `${k}=${(en as any)[k]}`).join(' | '))
}
