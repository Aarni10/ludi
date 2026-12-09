# LUDI

**Kaikki urheilu samassa apissa. · All sports in one app. · All sport i en och samma app.**

LUDI is a sports discovery, booking and community platform. Launch area: Pirkanmaa, Finland.
The map is the centre of discovery, the booking marketplace is the core business, and coaches,
clubs, games and social features complete the ecosystem.

> **Status:** working web application in **local demo mode** (no backend connected).
> See [`PROJECT_STATUS.md`](PROJECT_STATUS.md) for what is done and what is missing, and
> [`IMPLEMENTATION_PLAN.md`](IMPLEMENTATION_PLAN.md) for the phased plan.

## Puhelinsovellus (asennettava)

`npm run build:pwa` tekee kansion `dist-pwa/` (valmiina myös paketissa `ludi-puhelinsovellus.zip`).
Se on asennettava verkkosovellus (PWA): oma kuvake kotinäytöllä, koko näytön tila ja käynnistys myös ilman nettiä.
Puhelin tarvitsee sovellukselle https-osoitteen, joten paketti julkaistaan kerran ilmaiseen palveluun:

1. Avaa tietokoneella [cloudflare.com/drop](https://cloudflare.com/drop) ja raahaa `ludi-puhelinsovellus.zip` sivulle.
   Saat heti osoitteen. Paina **Claim** ja luo ilmainen Cloudflare-tili tunnin sisällä, niin osoite säilyy.
   (Vaihtoehto: [Netlify Drop](https://app.netlify.com/drop) – osoite on salasanasuojattu, kunnes kirjaudut ilmaiselle tilille.)
2. Avaa osoite puhelimella.
   - **iPhone (Safari):** Jaa-painike → *Lisää Koti-valikkoon* → *Lisää*.
   - **Android (Chrome):** sovellus tarjoaa *Asenna*-painiketta, tai valikko ⋮ → *Asenna sovellus*.
3. LUDI aukeaa kotinäytön kuvakkeesta omana sovelluksenaan. Päivitys: raahaa uusi zip samaan projektiin.

Sovellus käyttää osoitteissa #-reititystä, joten palvelimelle ei tarvita erillisiä asetuksia.

## Avaa sovellus suoraan (ilman asennuksia)

`LUDI.html` on koko sovellus yhdessä tiedostossa. Kaksoisklikkaa sitä, niin se aukeaa selaimessa
(Chrome, Edge, Safari tai Firefox).

- **Tietokoneella** sovellus näkyy puhelinkehyksessä kuten mobiilisovellus. Painike
  *Avaa koko näytön työpöytänäkymä* vaihtaa leveään näkymään (Asetuksista tai sivupalkista takaisin mobiilinäkymään).
- **Puhelimella** tiedoston voi avata selaimessa; ilme on suoraan mobiilisovelluksen.
- Kartta on ilmainen [OpenFreeMap](https://openfreemap.org) (OpenStreetMap-aineisto, ODbL-lisenssi): ei API-avainta,
  ei käyttörajoja, kaupallinen käyttö sallittu. Tekijätiedot näkyvät kartan kulmassa, kuten lisenssi vaatii.
  Kartta on oletuksena kirkas myös tummassa teemassa (Asetukset → Kartan ulkoasu).
- Kartta, sää ja fontit tarvitsevat internetyhteyden. Sijainti ei välttämättä toimi tiedostosta
  avattuna (selain sallii sijainnin vain https-sivuilla); kartta keskittyy silloin Tampereeseen.
- Tiedot (varaukset, pelit, asetukset) tallentuvat vain tämän selaimen muistiin.

Tiedosto rakennetaan komennolla `npm run build:standalone` → `dist-standalone/LUDI.html`.

## Pelit, kaverit, viestit ja tilastot

- **Liikuntapaikan Pelit-osio** ja **Luo peli** (10 vaihetta). LUDI-kumppanipaikoissa kenttä varataan pelin mukana, ja päällekkäinen varaus estetään.
- **Yksityiset pelit** näkyvät vain kutsutuille. Yritys voi piilottaa tai poistaa vain julkisia pelejä omissa paikoissaan.
- **Kaverit** (Kaikki / Saapuneet / Lähetetyt / Ehdotetut), **Viestit** ja **Statistiikka** löytyvät profiilivalikosta.
- **Kahden käyttäjän kokeilu:** avaa kaksi välilehteä ja valitse kummassakin *Kirjaudu → Vaihda demokäyttäjää* eri käyttäjä.
  Viestit, kutsut ja liittymiset päivittyvät toiselle välilehdelle heti.
- Kaikki on demodataa tämän selaimen muistissa. Tietokannan säännöt (RLS ja palvelinfunktiot) ovat valmiina ja testattuina Supabasea varten.
  Lisätiedot: [`docs/pelit-kaverit-tilastot.md`](docs/pelit-kaverit-tilastot.md).

## Pika-aloitus (suomeksi)

1. Asenna [Node.js 20+](https://nodejs.org) (sisältää npm:n).
2. Pura zip-paketti kansioon ja avaa kansio terminaalissa.
3. `npm install`
4. `npm run dev` ja avaa selaimessa http://localhost:5173
5. Sovellus toimii heti demotilassa. Supabasen kytkeminen: katso kohta *Supabase* alla.

## Quick start

```bash
npm install
npm run dev          # http://localhost:5173
npm run build        # production build to dist/
npm run preview      # serve the build
```

| Script | What it does |
| --- | --- |
| `npm run dev` | Vite dev server |
| `npm run typecheck` | TypeScript (strict) |
| `npm run lint` | oxlint |
| `npm test` | Vitest unit tests (business logic, data rules, i18n) |
| `npm run test:e2e` | Playwright browser tests (mobile + desktop). Uses system Chrome by default; set `PW_CHANNEL=chromium` after `npx playwright install chromium` |
| `npm run build:pwa` | Installable phone app (PWA) to `dist-pwa/`: manifest, icons, service worker, hash routing for any static host |
| `npm run build:standalone` | Single self-contained file `dist-standalone/LUDI.html` (hash routing, phone frame on wide screens) |
| `npm run seed:sql` | Regenerates `supabase/seed.sql` from the real facility data |
| `bash supabase/tests/run-local.sh` | Applies all migrations to a throwaway local PostgreSQL (15+) and runs the RLS / server-rule SQL tests |

## Tech stack

React 19 · TypeScript (strict) · Vite · Tailwind CSS v4 · shadcn-style components (own `src/components/ui`, built on
`class-variance-authority`) · Zustand (state) · React Router · Leaflet + MapLibre GL with free OpenFreeMap vector tiles (OpenStreetMap data, no API key; Mapbox-ready) · Lucide icons ·
Framer Motion · Supabase (PostgreSQL, Auth, Realtime, Storage) · Vitest · Playwright.

## Project structure

```
src/
  components/      ui/ (design system), layout/ (shell, logo, splash), map/, facility/, booking/, games/, browser/ (in-app browser)
  pages/           Map, Venues, Slots, Games, Coaches, Profile, Settings, Login, Apply, Business, Events, Clubs, Legal, dev/,
                   social/ (Friends, Messages, User profile, Statistics), business/ (venue games)
  data/            facilities.ts (REAL – LIPAS), demo.ts (FICTIONAL demo content), legal.ts (draft documents)
  lib/             pricing, slots, teams, bracket, filters, hours, geo, weather, validation, supabase, mapProvider, brand,
                   games (visibility, join rules, court conflicts, .ics), social (friends, privacy, suggestions), stats
  i18n/            en.ts / fi.ts / sv.ts (UI text), detection and translate()
  store/           Zustand store (local demo persistence) and filter state
supabase/
  migrations/      full schema with Row Level Security (init + games/social/stats)
  tests/           SQL tests for RLS and server-side rules (run-local.sh)
  seed.sql         real Pirkanmaa facilities (generated)
docs/              pelit-kaverit-tilastot.md – games, friends, messages & statistics (what works, what is simulated, what is left)
e2e/               Playwright tests
```

## Data honesty rules

* **Real facilities** (47, Pirkanmaa) come from **LIPAS**, Finland's national sports facility register
  (University of Jyväskylä, `api.lipas.fi`), retrieved 2026-12-09: name, owner category, address, coordinates, website and phone.
  Opening hours, prices, Epassi acceptance, accessibility and reviews are **not** invented – they show *Awaiting verification*.
* **Demo content** (15 users, 5 businesses, 5 coaches, 3 clubs, games, events) is fictional and labelled *Demo* everywhere.
  Demo businesses have no street address.
* **Availability** is shown only for demo partners and labelled *Simulated demo availability*.
* **External bookings** open the operator's own site in the in-app browser and are labelled *External – not confirmed by LUDI*.
* **Payments** are simulated. No card details are collected. The base price, service fee, discount and total are always shown first.
* **Weather** is live from Open-Meteo (no key). If it fails, LUDI says "Weather unavailable" – never sample data.

## Supabase

1. Create a project at [supabase.com](https://supabase.com) (choose an EU region).
2. Run the files in `supabase/migrations/` in order (SQL editor or `supabase db push`), then `supabase/seed.sql`.
3. Copy `.env.example` to `.env.local` and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
4. Grant yourself the developer role:
   `insert into user_roles (user_id, role) values ('<your auth user id>', 'developer');`
5. Optional: enable Google / Apple in Supabase Auth and set `VITE_AUTH_GOOGLE_ENABLED` / `VITE_AUTH_APPLE_ENABLED`.

Currently, configuring Supabase enables real **authentication** and the **server-side developer check** (`is_developer()`).
The data screens still use the local store; moving them to Supabase repositories is the next phase (see `PROJECT_STATUS.md`).
The games / friends / messages / statistics rules already exist on the server side as RLS policies and RPC functions
(`20261209100000_social_games_stats.sql`) and are covered by `supabase/tests/`.

## Security notes

* No secrets in frontend code. Only `VITE_*` public values reach the browser.
* Developer Mode is verified server-side via the `is_developer()` SQL function when Supabase is configured. In local demo mode
  the UI shows a clear warning that no server check exists.
* CVs and certificates go to the private `application-docs` bucket (policies in the migration) and are never exposed via public URLs.
* The in-app browser uses a sandboxed iframe and never bypasses `X-Frame-Options`/CSP; blocked sites are opened externally.
* External URLs are validated to `http(s)` only.
