type Hair = 'short' | 'side' | 'buzz' | 'curly' | 'bun' | 'long' | 'ponytail' | 'bob'
interface Look { skin: number; hair: Hair; hairColor: number; shirt: string; beard?: boolean; glasses?: boolean }

const SKIN = ['#f5d6bc', '#ebbf9c', '#d9a07a', '#b07650', '#7d4e33']
const HAIR = ['#2a1c14', '#5b3a22', '#8a5a2e', '#d2a55c', '#b4492b', '#161616', '#cfc8bd']

const LOOKS: Record<string, Look> = {
  'u-aino': { skin: 0, hair: 'long', hairColor: 3, shirt: '#e8702a' },
  'u-eetu': { skin: 1, hair: 'side', hairColor: 1, shirt: '#1d6fd6', beard: true },
  'u-sara': { skin: 2, hair: 'ponytail', hairColor: 0, shirt: '#d9487f' },
  'u-joel': { skin: 0, hair: 'short', hairColor: 3, shirt: '#2b2b2b', glasses: true },
  'u-iida': { skin: 1, hair: 'bob', hairColor: 4, shirt: '#129e8c' },
  'u-mikko': { skin: 1, hair: 'buzz', hairColor: 1, shirt: '#3d4350', beard: true },
  'u-linnea': { skin: 0, hair: 'bun', hairColor: 3, shirt: '#7fa818' },
  'u-ville': { skin: 2, hair: 'curly', hairColor: 0, shirt: '#c99a06' },
  'u-emma': { skin: 3, hair: 'curly', hairColor: 5, shirt: '#6d4ae0' },
  'u-onni': { skin: 0, hair: 'short', hairColor: 2, shirt: '#0a9fbe' },
  'u-helmi': { skin: 1, hair: 'long', hairColor: 1, shirt: '#d84a3a', glasses: true },
  'u-leo': { skin: 4, hair: 'buzz', hairColor: 5, shirt: '#1f9d55' },
  'u-venla': { skin: 0, hair: 'ponytail', hairColor: 4, shirt: '#2756c7' },
  'u-niko': { skin: 2, hair: 'side', hairColor: 0, shirt: '#e2475d' },
  'u-coach-anna': { skin: 0, hair: 'ponytail', hairColor: 3, shirt: '#141414' },
  'u-coach-tomi': { skin: 1, hair: 'short', hairColor: 1, shirt: '#6d4ae0', beard: true },
  'u-coach-hanna': { skin: 2, hair: 'bob', hairColor: 0, shirt: '#7fa818' },
  'u-coach-juho': { skin: 0, hair: 'side', hairColor: 6, shirt: '#1d6fd6', glasses: true },
  'u-coach-maija': { skin: 3, hair: 'bun', hairColor: 5, shirt: '#d9487f' },
}

const STYLES: Hair[] = ['short', 'side', 'buzz', 'curly', 'bun', 'long', 'ponytail', 'bob']

function hash(s: string) { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0 }

function lookFor(id: string, color: string): Look {
  if (LOOKS[id]) return LOOKS[id]
  const h = hash(id)
  return { skin: h % SKIN.length, hair: STYLES[(h >> 3) % STYLES.length], hairColor: (h >> 7) % (HAIR.length - 1), shirt: color, beard: (h >> 11) % 5 === 0, glasses: (h >> 13) % 4 === 0 }
}

function back(hair: Hair, c: string) {
  if (hair === 'long') return `<path d="M17 30c0-12 7-19 15-19s15 7 15 19v20H17z" fill="${c}"/>`
  if (hair === 'bob') return `<path d="M18 29c0-11 6-17 14-17s14 6 14 17v10H18z" fill="${c}"/>`
  if (hair === 'ponytail') return `<path d="M42 20c7 2 9 10 6 20-2-6-5-9-8-11z" fill="${c}"/>`
  if (hair === 'bun') return `<circle cx="32" cy="11" r="6" fill="${c}"/>`
  return ''
}

function front(hair: Hair, c: string) {
  switch (hair) {
    case 'buzz': return `<path d="M20.5 25c0-8 5-12.5 11.5-12.5S43.5 17 43.5 25c-3-3.5-7-5-11.5-5s-8.5 1.5-11.5 5z" fill="${c}" opacity=".85"/>`
    case 'short': return `<path d="M19.5 27c-1-10 5-15.5 12.5-15.5S45.5 17 44.5 27c-1.5-4-4-6.5-8-7-3 2.5-9 3-13 1-1.5 1.5-3 3.5-4 6z" fill="${c}"/>`
    case 'side': return `<path d="M19.5 28c-1.5-11 5-16.5 13-16.5 7 0 13 5 12 15-3-5-9-8-17-6.5-3 1-5.5 3.5-8 8z" fill="${c}"/>`
    case 'curly': return `<g fill="${c}"><circle cx="22" cy="21" r="5"/><circle cx="27" cy="16" r="5.5"/><circle cx="33" cy="14.5" r="5.5"/><circle cx="39" cy="17" r="5"/><circle cx="43" cy="22" r="4.5"/><circle cx="20" cy="26" r="3.5"/><circle cx="44" cy="27" r="3.5"/></g>`
    case 'bun': case 'ponytail': return `<path d="M19.5 27c-1-10 5-15 12.5-15s13.5 5 12.5 15c-2-5-6-8.5-12.5-8.5S21.5 22 19.5 27z" fill="${c}"/>`
    case 'long': case 'bob': return `<path d="M19 30c-1-11 5-17 13-17s14 6 13 17c-1-6-4-9-8-10.5-4 3-11 4-15 3-1.5 2-2.5 4.5-3 7.5z" fill="${c}"/>`
  }
}

export function portraitSvg(id: string, color: string) {
  const l = lookFor(id, color)
  const skin = SKIN[l.skin], hair = HAIR[l.hairColor]
  const beard = l.beard ? `<path d="M21 31c1 8 5 12.5 11 12.5S42 39 43 31c-2 4-5 5.5-11 5.5S23 35 21 31z" fill="${hair}" opacity=".9"/>` : ''
  const glasses = l.glasses ? `<g fill="none" stroke="#1b1b1b" stroke-width="1.3"><circle cx="27" cy="29" r="3.6"/><circle cx="37" cy="29" r="3.6"/><path d="M30.6 29h2.8"/></g>` : ''
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><clipPath id="c"><circle cx="32" cy="32" r="32"/></clipPath></defs><g clip-path="url(#c)"><rect width="64" height="64" fill="${color}" opacity=".22"/><rect width="64" height="64" fill="#fff" opacity=".35"/>${back(l.hair, hair)}<path d="M8 66c0-13 10-21 24-21s24 8 24 21z" fill="${l.shirt}"/><path d="M27 38h10v9c-3 2-7 2-10 0z" fill="${skin}"/><path d="M27 44c3 2 7 2 10 0v2.5c-3 2-7 2-10 0z" fill="#000" opacity=".08"/><circle cx="19.6" cy="30" r="2.6" fill="${skin}"/><circle cx="44.4" cy="30" r="2.6" fill="${skin}"/><ellipse cx="32" cy="28.5" rx="12.5" ry="14" fill="${skin}"/>${beard}<circle cx="27" cy="29.2" r="1.35" fill="#1b1b1b"/><circle cx="37" cy="29.2" r="1.35" fill="#1b1b1b"/><path d="M24.6 25.4q2.4-1.4 4.8 0M34.6 25.4q2.4-1.4 4.8 0" stroke="${hair}" stroke-width="1.3" fill="none" stroke-linecap="round"/><path d="M28.6 35.2q3.4 2.6 6.8 0" stroke="#8a3b2c" stroke-width="1.5" fill="none" stroke-linecap="round"/><circle cx="23.5" cy="33" r="2" fill="#e8706a" opacity=".18"/><circle cx="40.5" cy="33" r="2" fill="#e8706a" opacity=".18"/>${glasses}${front(l.hair, hair)}</g></svg>`
}

const cache = new Map<string, string>()
export function portraitUrl(id: string, color: string) {
  const k = `${id}|${color}`
  if (!cache.has(k)) cache.set(k, `data:image/svg+xml;charset=utf-8,${encodeURIComponent(portraitSvg(id, color))}`)
  return cache.get(k)!
}
