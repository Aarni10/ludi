# LUDI – Project status

_Last updated: 2026-12-09_

## Findings from inspection
* The target folder was empty: no previous app, no “Sportly” references, no Supabase configuration.
* Tooling available: Node 22, npm 10, Git 2.43.

## Implemented (working in local demo mode)
* **Brand & design system:** LUDI logo mark and wordmark, yellow (#FFD000) + near-black palette with a separate readable link colour, Space Grotesk / Inter, light / dark / automatic themes, runtime brand variables, reusable UI components, responsive shell (desktop sidebar; on phones a floating glass tab bar with animated active pill, page transitions, bottom sheets with drag handle), skippable opening animation with language-specific slogan.
* **Installable phone app (PWA):** `npm run build:pwa` → `dist-pwa/` (also delivered as `ludi-puhelinsovellus.zip`). Web app manifest with PNG and maskable icons and install screenshots, iOS home-screen tags, full-screen standalone mode with notch-safe header, self-hosted fonts, service worker that keeps the app shell available offline (only LUDI's own files are cached; map tiles and weather always come from the network), one-time install invitation (Android install prompt or iPhone *Add to Home Screen* steps) and an install card in Settings. Hash routing, so it runs on any static host without rewrite rules. Verified in Chrome: no installability errors (apart from Playwright's incognito profile) and cold start offline works.
* **Single-file app:** `npm run build:standalone` produces `dist-standalone/LUDI.html` (everything inlined, hash routing) that opens by double-click. On wide screens it shows the app inside a phone frame with a simulated status bar; a button switches to the full desktop layout.
* **Languages:** Finnish, Swedish, English for the whole UI; device language detection; persisted choice. (Legal draft texts are English only.)
* **Map:** Leaflet markers on a MapLibre GL vector base map from OpenFreeMap (free, no API key, no request limits, commercial use allowed; OpenStreetMap data under ODbL with the required “OpenFreeMap © OpenMapTiles Data from OpenStreetMap” credit). The map stays bright in every theme by default (Settings → Map look can switch to the *Dark* style in dark mode). Readability tweaks on top of the *Liberty* style: labels 15 % larger with stronger halos and darker text, more saturated parks and water, sports pitches highlighted in green. Works from the single-file build too (worker started from a blob). Notice shown if the base map cannot load. Provider abstraction for Mapbox, plain OSM raster or own style URLs; public (blue) / private (purple) markers, open (green) / closed (red) rings only for verified hours, yellow E only for verified Epassi; games & events on map; current location; list/map toggle; legend; filters (sport, ownership, indoor/outdoor, free/paid, open now, availability, Epassi, accessibility, type, city, distance, price); “What’s happening today?”.
* **Venues:** search (accent-insensitive), categories, filters, sorting (distance, name, price, rating, slots), list & map views, favourites, facility profiles with every required section and data labels, directions, official website in the in-app browser, live weather for outdoor venues (Open-Meteo).
* **Real data:** 47 real Pirkanmaa facilities from LIPAS (Tampere, Nokia, Ylöjärvi, Kangasala, Lempäälä, Pirkkala, Valkeakoski).
* **Open Slots & booking:** simulated partner slots with filters (sport, date, time of day, duration, location/distance, price, facility, capacity, type); booking flow (service → date → time → duration → participants → recurring → price breakdown → simulated payment → confirmation saved to profile); cancellations with refund policy; recurring and group bookings; booking history; external booking flow that never claims confirmation.
* **Games 2 – venue games, friends, messages, statistics** (details in `docs/pelit-kaverit-tilastot.md`): venue *Games* tab (public / private), game cards with avatars, free spots, price per player and live status; 10-step *Create game* wizard that books a LUDI partner court together with the game and refuses overlapping court bookings (other venues are always "book with the venue", never confirmed); private games hidden from outsiders, joinable by invite, host-enabled invite link or host approval; join with price/terms, leave with refund preview, add to calendar (.ics), host attendance ("mark played"); business *Games* tab with hide/remove for public games only; Instagram-style friends (All / Incoming / Sent / Suggested, no blocked users in suggestions), profiles with photo, username, bio and privacy switches; private one-to-one messages with unread badges, read receipts and game-invite cards; invite friends to existing or new games with friends-only / no-duplicate / capacity checks; block & report; statistics with 4 ranges, partners, sports, favourite venues, monthly activity and achievements computed only from games that actually took place and were attended. Multi-user demo: each browser tab can act as a different demo user (Login → *Switch demo user*), changes reach other tabs instantly.
* **Games:** discover / my games, create with validation (all required fields; competitiveness and intensity independent), public/private, join, waiting list with auto-promotion, invites, share link, host can remove/promote players, cancel, recurring flag, game chat, simulated game fees, suggested games clearly separated; team generator (random, skill-balanced, keep friends/squads together, keep apart, lock, regenerate, manual moves, positions, team names & colours).
* **Coaches:** directory, affiliated vs independent sections, comparison table, profiles, simulated booking slots; coach–gym affiliation requests and approvals.
* **Profile:** stats (games played/hosted, hours, activity by month, frequent teammates), bookings, coaching sessions, games, payments with receipts, friends (requests, add, remove, block, report), squads (create, invite, join, leave), messages, notifications centre with preferences, applications, businesses, clubs, saved venues.
* **Providers:** coach / business / club application forms with validation, drafts, private document metadata (PDF-only CV, 10 MB limit), consent records; business dashboard (reservations, services & prices, affiliation requests, revenue & payout after commission, promotions).
* **Events & tournaments:** list with sponsored labels, registration with fees, single-elimination bracket generation, score entry, champion, standings.
* **Clubs:** directory and profile pages with club events.
* **Developer Mode:** applications & approvals (review, approve, reject, request info, suspend, private notes, full history), brand editor with live light/dark previews and logo upload, demo controls (generate games/applications/refunds, test notifications, reset, preview roles, languages, themes), users & roles, facilities overview, moderation queue, simulated payments, configurable fees, advertising toggles, audit log, platform statistics.
* **Settings & privacy:** language, theme, profile, privacy (private by default), location permission, security note, payments note, consent history, data export (JSON), account deletion. Minimum age 13, minors private by default.
* **Legal:** nine draft documents, each clearly labelled DRAFT – not legally reviewed.
* **Backend for games 2 / social / stats:** `20261209100000_social_games_stats.sql` adds invites, invite links, join requests, attendance, friendships with decline, direct-thread keys, read state, message kinds, profile privacy fields, a `btree_gist` exclusion constraint against double-booked courts, RLS for private games / messages / profiles, column-level grants so hosts can't change status or moderation fields directly, and security-definer RPCs for every rule (join, leave, invite, respond, moderate, complete, friend requests, direct threads, unread counts, stats). **Verified** with `bash supabase/tests/run-local.sh` (56 checks on PostgreSQL 16).
* **Backend architecture:** complete Supabase schema with enums, foreign keys, indexes, check constraints, Row Level Security on every table, security-definer helpers, `decide_application()` with audit trail, private storage bucket policies; `seed.sql` with the real facilities. **Verified** by applying it to PostgreSQL 16 with a Supabase auth shim and running RLS checks.
* **Tests:** 67 unit tests (map provider and readability, pricing, refunds, teams, brackets, filters, data honesty rules, i18n completeness, validation, URL safety, game rules, friends & privacy, statistics, multi-user store flows), 56 SQL checks for RLS and server rules, and 38 Playwright tests (15 journeys × mobile + desktop incl. 7 multi-user social journeys, 2 checks of `LUDI.html` opened from disk, 2 checks of the installable phone build). All passing. 26 screens checked on a 375 px phone viewport in light and dark mode for horizontal overflow.

## Not done yet / remaining work
1. **Data screens on Supabase:** pages still read/write the local Zustand store. Supabase is wired for auth and the developer check only. The games / friends / messages / stats schema, RLS and RPCs are ready and tested; the repository layer calling them and the Realtime subscriptions are not written yet.
2. **Real payments:** Stripe Connect (or another Finnish-compatible provider) via Edge Functions and webhooks.
3. **File uploads:** documents are captured as metadata only in demo mode; upload to the private bucket is not implemented.
4. **Realtime across devices** (the local demo syncs only between tabs of one browser) and **push notifications** (service worker + VAPID). Profile photos are stored on the device only.
5. **Verified facility details:** opening hours, prices, Epassi, accessibility, photos – need operator confirmation.
6. **Legal:** lawyer review; Finnish and Swedish versions.
7. **Native mobile:** the in-app browser is ready to be swapped for a WebView.
8. **Club dashboard** is minimal (club events and profile); full registration/communication management is pending.
9. Map marker clustering and further bundle splitting (main chunk ~770 kB before gzip).

## Known issues
* Some websites refuse to be shown inside the in-app browser (X-Frame-Options / CSP). LUDI shows a notice and an “Open externally” button; it cannot detect the block automatically.
* The phone app needs an https address. Publishing it (Cloudflare Drop / Netlify Drop) needs the owner's own free account; it was not published from the build environment.
* `LUDI.html` opened from disk: geolocation is usually blocked by the browser outside https, so the map centres on Tampere. Map tiles, weather and fonts need an internet connection.
* Lint (oxlint): 0 errors, 24 warnings – React purity hints about reading the clock (`new Date()`) during render so time-based labels refresh on the next render, and one fast-refresh hint. No functional impact.
* Demo service names and demo descriptions are in English (treated as business-provided content).

## Missing API keys / external integrations
| Integration | Needed for | Variable |
| --- | --- | --- |
| Supabase project | Auth, database, storage, realtime | `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` (+ service role key server-side) |
| Google / Apple sign-in | OAuth | Configure in Supabase Auth; `VITE_AUTH_GOOGLE_ENABLED`, `VITE_AUTH_APPLE_ENABLED` (Apple requires an Apple Developer account) |
| Stripe (Connect) | Payments, payouts, refunds | `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `VITE_STRIPE_PUBLISHABLE_KEY` |
| Web push | Push notifications | `VITE_VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY` |
| Email provider (e.g. Resend) | Transactional email | `RESEND_API_KEY` |
| Base map | None needed: OpenFreeMap is the default | Optional: `VITE_MAP_PROVIDER=mapbox` + `VITE_MAPBOX_TOKEN`, or own styles `VITE_MAP_STYLE_LIGHT` / `VITE_MAP_STYLE_DARK` |
| Epassi partnership | Verified Epassi acceptance | Business agreement |

## Production deployment requirements
* Static hosting for `dist/` (e.g. Vercel, Netlify, Cloudflare Pages) with SPA fallback to `index.html`.
* Supabase project in an EU region; run migration + seed; set the first developer role manually.
* HTTPS, CSP headers, privacy policy and cookie policy reviewed by a lawyer; DPA with processors.
* Base map: OpenFreeMap is a free community service with no SLA (“as is”, may change without notice). For guaranteed uptime self-host OpenFreeMap (open source) and point `VITE_MAP_STYLE_LIGHT/DARK` at it. Do not use openstreetmap.org tiles for production traffic (tile usage policy; they are also refused without a Referer, e.g. from a local file).
