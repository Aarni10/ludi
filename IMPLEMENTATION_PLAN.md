# LUDI – Implementation plan

Starting point (2026-12-09): empty folder – no existing code, no Sportly references to migrate, no backend configured.
Decision: build a React + TypeScript web app (mobile-first, responsive) that runs fully in a labelled local demo mode,
with a Supabase schema ready for production.

## Phase 0 – Inspection ✅
* Environment: Node 22, npm 10, Git 2.43. No repository content. No Supabase credentials.
* Acceptance: findings recorded in `PROJECT_STATUS.md`.

## Phase 1 – Foundation ✅
Tasks: Vite + React + TS (strict) + Tailwind v4; design system (`src/components/ui`); LUDI brand (logo mark, palette, Space Grotesk + Inter);
light/dark/auto themes with runtime brand variables; responsive shell (sidebar on desktop, bottom nav on mobile, profile top-right);
routing; i18n fi/sv/en with device detection and persisted choice; opening animation; auth architecture (Supabase or demo).
Acceptance: `npm run build` passes; language/theme persist after reload (e2e); splash skippable (e2e).

## Phase 2 – Core journey ✅
Map (Leaflet + OpenFreeMap vector tiles, provider abstraction for Mapbox/own styles) → filters → facility profile → slots → demo booking or external booking →
games (discover/join) → coaches → profile & bookings.
Dependencies: Phase 1, real facility data (LIPAS).
Acceptance: e2e `core-journey.spec.ts` (discover real facility, external booking in in-app browser, demo booking saved to profile,
join game, coach sections); unit tests for pricing, filters and data rules.

## Phase 3 – Providers ✅ (demo) / ⏳ (production)
Coach/business/club applications with private documents; Developer Mode “Applications & Approvals” with statuses, notes, history;
business dashboard (reservations, services, affiliations, revenue); coach–gym affiliation flow.
Acceptance: approval records reviewer/date/status/note (e2e + SQL test of `decide_application`).

## Phase 4 – Social & advanced ✅ (demo)
Team generation (random/balanced/keep together/apart/lock/manual), waiting lists, invites, chats, friends, squads, blocking/reporting,
notifications + preferences, events & tournaments (brackets, results, standings), reviews after completed interactions, sponsored labels,
brand editor, demo controls, fee settings, audit log.
Acceptance: unit tests for teams and brackets.

## Phase 4b – Venue games, friends, messages, statistics ✅ (demo + database)
Venue Games tab, 10-step create-game wizard with linked court booking and overlap protection, private games (invite / link / approval),
business game moderation (public games only), friends (all / incoming / sent / suggested), profiles with privacy, private messages with
read state and game-invite cards, invite-to-play, block & report, statistics and achievements from real attended games only.
Database: `20261209100000_social_games_stats.sql` (tables, RLS, RPCs, exclusion constraint, realtime publication).
Acceptance: unit + store-flow tests, 7 multi-user Playwright journeys, 56 SQL checks (`supabase/tests/run-local.sh`). See `docs/pelit-kaverit-tilastot.md`.

## Phase 5 – Production backend ⏳ (next)
1. Supabase repositories replacing the local store, table by table (facilities → bookings → games → social). Games/social/stats call the RPCs from Phase 4b.
2. Supabase Auth session sync (profiles row on sign-up, role loading).
3. Storage upload to the private `application-docs` bucket with signed URLs for reviewers.
4. Realtime for chats, game rosters and notifications.
5. Edge Functions: booking/payment (Stripe Connect), refunds, webhooks, push notifications (VAPID), email.
Acceptance: RLS tests per table; e2e suite running against a Supabase test project.

## Phase 6 – Data verification & launch ⏳
Verify opening hours, prices, Epassi and accessibility with operators; partner agreements; legal review of draft documents;
Finnish/Swedish legal translations; accessibility audit (WCAG 2.1 AA); performance (code splitting, map clustering); PWA/native wrapper.
