# LUDI status

_Updated 2026-12-09._

The app runs in local demo mode. Pages read and write a Zustand store in the browser. Supabase handles auth and the developer check only.

## Works (demo mode)

| Area | What you get |
| --- | --- |
| Shell & brand | Logo, yellow/black palette, Space Grotesk + Inter, light/dark/auto, desktop sidebar, mobile tab bar, bottom sheets, skippable splash |
| Languages | fi / sv / en, device detection, saved choice. Legal drafts are English only. |
| Map | Leaflet on OpenFreeMap vector tiles (no key). Public/private markers, open/closed rings only for verified hours, games and events, location, filters, legend. Mapbox or own style URLs via env. |
| Venues | 47 real Pirkanmaa facilities from LIPAS. Search, filters, sort, favourites, profiles, directions, in-app browser, Open-Meteo weather. |
| Slots & booking | Simulated partner slots. Booking flow with price breakdown, simulated payment, cancellation and refunds, recurring and group bookings. External bookings are never shown as confirmed. |
| Games | Discover, create, join, waiting list, invites, share link, host tools, game chat, team generator. Venue Games tab, 10-step wizard with linked court booking and overlap check, private games. See `docs/pelit-kaverit-tilastot.md`. |
| Social | Friends (all / incoming / sent / suggested), profiles with privacy switches, direct messages with unread and read state, game-invite cards, block and report. Each tab can act as a different demo user. |
| Statistics | 4 ranges, partners, sports, venues, monthly activity, achievements. Counts only games that took place and the user attended. |
| Coaches, clubs, events | Coach directory and booking, gym affiliation, clubs, events with brackets and standings. |
| Providers | Coach / business / club applications, business dashboard (reservations, services, affiliations, revenue, promotions). |
| Developer Mode | Approvals, brand editor, demo controls, roles, moderation, fees, audit log. |
| Settings | Theme, language, privacy (private by default), data export, account deletion. Minimum age 13. |
| PWA | `npm run build:pwa`: manifest, icons, offline app shell, install prompt. |
| Single file | `npm run build:standalone`: `LUDI.html`, opens by double-click. |

## Backend (written and tested, not wired to UI)

* `supabase/migrations/20261209000000_init.sql`: schema, RLS on every table, `decide_application()`, private storage bucket.
* `supabase/migrations/20261209100000_social_games_stats.sql`: invites, invite links, join requests, attendance, friendships, threads, read state, profile privacy, `btree_gist` constraint against double-booked courts, RPCs for every game/social/stats rule.
* `bash supabase/tests/run-local.sh` runs 56 SQL checks on PostgreSQL 16. All pass.

## Tests

67 unit tests, 56 SQL checks, 38 Playwright tests (mobile + desktop, multi-user social flows, `LUDI.html`, PWA build). All pass.

## To do

1. Supabase repositories replacing the local store, plus Realtime subscriptions.
2. Payments: Stripe Connect via Edge Functions and webhooks.
3. File upload to the private bucket. Profile photos are device-only today.
4. Push notifications (VAPID). Cross-device realtime.
5. Verified facility data: hours, prices, Epassi, accessibility, photos.
6. Lawyer review of legal drafts; fi/sv versions.
7. Native wrapper (WebView in place of the in-app browser).
8. Full club dashboard.
9. Map clustering and bundle splitting (main chunk ~770 kB before gzip).

## Known issues

* Some sites refuse to load in the in-app browser (X-Frame-Options / CSP). The app shows an "Open externally" button and cannot detect the block.
* The PWA needs an https host. Publish it yourself (Cloudflare Drop or Netlify Drop).
* `LUDI.html` from disk: browsers block geolocation outside https, so the map centres on Tampere.
* oxlint: 0 errors, 24 warnings (clock reads during render, one fast-refresh hint).
* Demo service names and descriptions are English.

## Keys and integrations

| Integration | Needed for | Variables |
| --- | --- | --- |
| Supabase | Auth, DB, storage, realtime | `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` (service role key server-side) |
| Google / Apple sign-in | OAuth | Supabase Auth config, `VITE_AUTH_GOOGLE_ENABLED`, `VITE_AUTH_APPLE_ENABLED` |
| Stripe Connect | Payments, payouts, refunds | `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `VITE_STRIPE_PUBLISHABLE_KEY` |
| Web push | Notifications | `VITE_VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY` |
| Email (e.g. Resend) | Transactional email | `RESEND_API_KEY` |
| Base map | Nothing by default | Optional `VITE_MAP_PROVIDER=mapbox` + `VITE_MAPBOX_TOKEN`, or `VITE_MAP_STYLE_LIGHT/DARK` |
| Epassi | Verified Epassi badge | Business agreement |

## Production checklist

* Static hosting for `dist/` with SPA fallback (Vercel, Netlify, Cloudflare Pages).
* Supabase in an EU region. Run migrations and seed, then add the first developer role by hand.
* HTTPS, CSP headers, lawyer-reviewed privacy and cookie policies, DPAs with processors.
* OpenFreeMap has no SLA. Self-host it for guaranteed uptime. Don't send production traffic to openstreetmap.org tiles.
