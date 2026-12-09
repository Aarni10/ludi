-- LUDI – initial database schema for Supabase (PostgreSQL 15+).
-- Prices are stored in euro cents. No card data is ever stored.
-- All tables have Row Level Security enabled. Authorisation is enforced server-side.

create extension if not exists pgcrypto;

-- ───────────────────────── Enums ─────────────────────────
create type app_role as enum ('participant', 'host', 'coach', 'club', 'business', 'developer');
create type ownership_kind as enum ('public', 'private');
create type application_kind as enum ('coach', 'business', 'club');
create type application_status as enum ('draft', 'submitted', 'under_review', 'info_requested', 'approved', 'rejected', 'suspended');
create type booking_status as enum ('confirmed', 'cancelled', 'external_pending', 'completed');
create type game_member_status as enum ('joined', 'waitlist', 'invited');
create type competitiveness as enum ('casual', 'serious', 'competitive');
create type intensity as enum ('relaxed', 'moderate', 'high');
create type visibility as enum ('public', 'private');
create type data_label as enum ('verified', 'awaiting', 'external', 'simulated');

-- ───────────────────────── Users & roles ─────────────────────────
create table profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 60),
  birth_year int check (birth_year between 1900 and extract(year from now())::int - 13),
  city text,
  avatar_url text,
  is_public boolean not null default false,          -- private by default
  show_stats boolean not null default true,
  preferred_lang text not null default 'fi' check (preferred_lang in ('fi', 'sv', 'en')),
  created_at timestamptz not null default now()
);

create table user_roles (
  user_id uuid not null references auth.users (id) on delete cascade,
  role app_role not null,
  granted_by uuid references auth.users (id),
  granted_at timestamptz not null default now(),
  primary key (user_id, role)
);

create or replace function has_role(r app_role) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from user_roles where user_id = auth.uid() and role = r)
$$;

-- Called by the client to unlock Developer Mode. The check runs on the server.
create or replace function is_developer() returns boolean
language sql stable security definer set search_path = public as $$
  select has_role('developer')
$$;

create table sports (id text primary key);
insert into sports (id) values ('swimming'),('ice_skating'),('ice_hockey'),('padel'),('tennis'),('badminton'),('squash'),('football'),('futsal'),
  ('floorball'),('basketball'),('volleyball'),('beach_volley'),('climbing'),('gym'),('group_training'),('athletics'),('running'),('pesapallo'),('gymnastics'),('yoga');

create table user_sports (
  user_id uuid not null references profiles (id) on delete cascade,
  sport_id text not null references sports (id),
  skill smallint not null default 3 check (skill between 1 and 5),
  primary key (user_id, sport_id)
);

-- ───────────────────────── Businesses & facilities ─────────────────────────
create table businesses (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  business_id_code text,                 -- Finnish Y-tunnus
  description text,
  logo_path text,
  website text,
  approved boolean not null default false,
  is_demo boolean not null default false,
  created_at timestamptz not null default now()
);

create table business_members (
  business_id uuid not null references businesses (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  member_role text not null default 'staff' check (member_role in ('owner', 'staff')),
  primary key (business_id, user_id)
);

create or replace function is_business_member(b uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from business_members where business_id = b and user_id = auth.uid())
$$;

create table facilities (
  id uuid primary key default gen_random_uuid(),
  lipas_id text unique,                  -- LIPAS register id for real facilities
  name text not null,
  facility_type text not null,
  ownership ownership_kind not null,
  owner_category text,
  address text,
  postal_code text,
  city text not null,
  lat double precision not null check (lat between -90 and 90),
  lng double precision not null check (lng between -180 and 180),
  website text check (website is null or website ~* '^https?://'),
  phone text,
  indoor boolean not null default true,
  is_demo boolean not null default false,
  source_name text not null,
  source_url text,
  source_retrieved date,
  opening_hours jsonb,                   -- null = not verified
  opening_hours_label data_label not null default 'awaiting',
  epassi boolean,                        -- null = unknown / not verified
  epassi_label data_label not null default 'awaiting',
  price_note text,
  accessibility text,
  booking_mode text not null default 'external' check (booking_mode in ('external', 'ludi', 'none')),
  business_id uuid references businesses (id) on delete set null,
  updated_at timestamptz not null default now()
);
create index facilities_city_idx on facilities (city);
create index facilities_latlng_idx on facilities (lat, lng);

create table facility_sports (
  facility_id uuid not null references facilities (id) on delete cascade,
  sport_id text not null references sports (id),
  primary key (facility_id, sport_id)
);

create table facility_photos (
  id uuid primary key default gen_random_uuid(),
  facility_id uuid not null references facilities (id) on delete cascade,
  storage_path text not null,
  created_at timestamptz not null default now()
);

-- ───────────────────────── Applications & approvals ─────────────────────────
create table applications (
  id uuid primary key default gen_random_uuid(),
  kind application_kind not null,
  applicant_id uuid not null references auth.users (id) on delete cascade,
  status application_status not null default 'draft',
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index applications_status_idx on applications (status);

create table application_documents (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references applications (id) on delete cascade,
  kind text not null check (kind in ('cv', 'certificate', 'photo', 'logo', 'document')),
  file_name text not null,
  size_bytes int not null check (size_bytes between 1 and 10485760),
  storage_path text not null,            -- in PRIVATE bucket 'application-docs'; served only via signed URLs
  created_at timestamptz not null default now()
);

create table application_decisions (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references applications (id) on delete cascade,
  reviewer_id uuid not null references auth.users (id),
  status application_status not null,
  note text not null default '',
  created_at timestamptz not null default now()
);

create table application_private_notes (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references applications (id) on delete cascade,
  author_id uuid not null references auth.users (id),
  note text not null,
  created_at timestamptz not null default now()
);

-- Developers decide via this function so status + audit trail are always written together.
create or replace function decide_application(app uuid, new_status application_status, note text)
returns void language plpgsql security definer set search_path = public as $$
declare a applications;
begin
  if not has_role('developer') then raise exception 'forbidden'; end if;
  update applications set status = new_status, updated_at = now() where id = app returning * into a;
  if a.id is null then raise exception 'not found'; end if;
  insert into application_decisions (application_id, reviewer_id, status, note) values (app, auth.uid(), new_status, coalesce(note, ''));
  if new_status = 'approved' then
    insert into user_roles (user_id, role, granted_by) values (a.applicant_id, a.kind::text::app_role, auth.uid()) on conflict do nothing;
  elsif new_status in ('suspended', 'rejected') then
    delete from user_roles where user_id = a.applicant_id and role = a.kind::text::app_role;
  end if;
  insert into audit_logs (actor_id, action, target) values (auth.uid(), 'application.' || new_status, app::text);
end $$;

-- ───────────────────────── Coaches & clubs ─────────────────────────
create table coaches (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users (id) on delete cascade,
  headline text, intro text, pitch text,
  experience_years int check (experience_years between 0 and 80),
  languages text[] not null default '{}',
  service_area text,
  price_cents int check (price_cents >= 0),
  session_min int not null default 60 check (session_min between 15 and 480),
  approved boolean not null default false,
  is_demo boolean not null default false
);

create table coach_sports (coach_id uuid references coaches (id) on delete cascade, sport_id text references sports (id), primary key (coach_id, sport_id));
create table coach_qualifications (id uuid primary key default gen_random_uuid(), coach_id uuid not null references coaches (id) on delete cascade, title text not null, document_id uuid references application_documents (id));

create table coach_affiliations (
  id uuid primary key default gen_random_uuid(),
  coach_id uuid not null references coaches (id) on delete cascade,
  facility_id uuid not null references facilities (id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  decided_by uuid references auth.users (id),
  created_at timestamptz not null default now(),
  unique (coach_id, facility_id)
);

create table clubs (
  id uuid primary key default gen_random_uuid(),
  name text not null, description text, city text, website text, logo_path text,
  approved boolean not null default false, is_demo boolean not null default false
);
create table club_members (club_id uuid references clubs (id) on delete cascade, user_id uuid references auth.users (id) on delete cascade, member_role text not null default 'member' check (member_role in ('admin', 'coach', 'member')), primary key (club_id, user_id));

-- ───────────────────────── Booking marketplace ─────────────────────────
create table services (
  id uuid primary key default gen_random_uuid(),
  facility_id uuid not null references facilities (id) on delete cascade,
  sport_id text not null references sports (id),
  name text not null,
  kind text not null check (kind in ('court', 'gym_session', 'hall', 'group_training', 'coaching', 'activity')),
  price_cents_per_hour int not null check (price_cents_per_hour >= 0),
  durations int[] not null default '{60}',
  capacity int not null default 1 check (capacity > 0),
  indoor boolean not null default true,
  conditions text not null default ''
);

create table booking_slots (
  id uuid primary key default gen_random_uuid(),
  service_id uuid references services (id) on delete cascade,
  coach_id uuid references coaches (id) on delete cascade,
  starts_at timestamptz not null,
  duration_min int not null check (duration_min > 0),
  price_cents int not null check (price_cents >= 0),
  capacity int not null default 1,
  label data_label not null,             -- 'verified' only for partner-managed calendars
  check (service_id is not null or coach_id is not null)
);
create index booking_slots_time_idx on booking_slots (starts_at);

create table bookings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  slot_id uuid references booking_slots (id),
  facility_id uuid references facilities (id),
  coach_id uuid references coaches (id),
  status booking_status not null default 'confirmed',
  external boolean not null default false,   -- external bookings are NEVER confirmed by LUDI
  participants int not null default 1 check (participants > 0),
  base_cents int not null default 0, fee_cents int not null default 0, discount_cents int not null default 0, total_cents int not null default 0,
  recurring_group uuid,
  created_at timestamptz not null default now(),
  check (not (external and status = 'confirmed')),
  check (total_cents = base_cents + fee_cents - discount_cents)
);
create index bookings_user_idx on bookings (user_id);

create table payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  booking_id uuid references bookings (id),
  kind text not null check (kind in ('booking', 'coaching', 'game_fee', 'event_fee', 'refund', 'cancellation_fee')),
  amount_cents int not null,             -- negative = refund
  provider text not null default 'simulated',
  provider_ref text,                     -- e.g. Stripe PaymentIntent id. Never card data.
  simulated boolean not null default true,
  created_at timestamptz not null default now()
);

-- ───────────────────────── Games ─────────────────────────
create table games (
  id uuid primary key default gen_random_uuid(),
  host_id uuid not null references auth.users (id) on delete cascade,
  sport_id text not null references sports (id),
  title text not null check (char_length(title) between 3 and 80),
  description text,
  facility_id uuid not null references facilities (id),
  starts_at timestamptz not null,
  duration_min int not null check (duration_min between 15 and 480),
  min_players int not null check (min_players >= 2),
  max_players int not null check (max_players >= min_players and max_players <= 100),
  age_min int not null default 18 check (age_min >= 13), age_max int not null default 99 check (age_max >= age_min),
  skill smallint not null default 3 check (skill between 1 and 5),
  competitiveness competitiveness not null default 'casual',
  intensity intensity not null default 'moderate',     -- independent of competitiveness
  visibility visibility not null default 'public',
  price_cents int not null default 0 check (price_cents >= 0),
  payment_method text not null default 'free' check (payment_method in ('free', 'in_app', 'on_site')),
  recurring_weekly boolean not null default false,
  status text not null default 'open' check (status in ('open', 'cancelled', 'completed')),
  created_at timestamptz not null default now()
);
create index games_start_idx on games (starts_at);

create table game_members (
  game_id uuid not null references games (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  status game_member_status not null,
  position int,                          -- waiting-list order
  joined_at timestamptz not null default now(),
  primary key (game_id, user_id)
);

create table teams (id uuid primary key default gen_random_uuid(), game_id uuid not null references games (id) on delete cascade, name text not null, color text not null default '#2563eb', locked boolean not null default false);
create table team_members (team_id uuid references teams (id) on delete cascade, user_id uuid references auth.users (id) on delete cascade, field_position text, primary key (team_id, user_id));

-- ───────────────────────── Social ─────────────────────────
create table friendships (
  requester_id uuid not null references auth.users (id) on delete cascade,
  addressee_id uuid not null references auth.users (id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'accepted')),
  created_at timestamptz not null default now(),
  primary key (requester_id, addressee_id),
  check (requester_id <> addressee_id)
);
create table blocks (blocker_id uuid references auth.users (id) on delete cascade, blocked_id uuid references auth.users (id) on delete cascade, primary key (blocker_id, blocked_id));

create table squads (id uuid primary key default gen_random_uuid(), name text not null, description text, logo_path text, created_by uuid not null references auth.users (id));
create table squad_members (squad_id uuid references squads (id) on delete cascade, user_id uuid references auth.users (id) on delete cascade, is_admin boolean not null default false, status text not null default 'member' check (status in ('member', 'invited')), primary key (squad_id, user_id));

create table chat_threads (id uuid primary key default gen_random_uuid(), kind text not null check (kind in ('direct', 'group', 'game', 'squad')), title text, game_id uuid references games (id) on delete cascade, squad_id uuid references squads (id) on delete cascade);
create table chat_members (thread_id uuid references chat_threads (id) on delete cascade, user_id uuid references auth.users (id) on delete cascade, primary key (thread_id, user_id));
create table messages (id uuid primary key default gen_random_uuid(), thread_id uuid not null references chat_threads (id) on delete cascade, sender_id uuid not null references auth.users (id) on delete cascade, body text not null check (char_length(body) between 1 and 2000), created_at timestamptz not null default now());
create index messages_thread_idx on messages (thread_id, created_at);

create table notifications (id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users (id) on delete cascade, kind text not null, title text not null, body text, link text, read boolean not null default false, created_at timestamptz not null default now());
create table notification_prefs (user_id uuid references auth.users (id) on delete cascade, kind text not null, enabled boolean not null default true, push boolean not null default false, primary key (user_id, kind));
create table push_subscriptions (id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users (id) on delete cascade, endpoint text not null, keys jsonb not null, created_at timestamptz not null default now());

-- ───────────────────────── Reviews & moderation ─────────────────────────
create table reviews (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references auth.users (id) on delete cascade,
  target_kind text not null check (target_kind in ('facility', 'business', 'coach', 'club', 'game', 'host')),
  target_id uuid not null,
  booking_id uuid references bookings (id),
  game_id uuid references games (id),
  rating smallint not null check (rating between 1 and 5),
  body text check (char_length(body) <= 1000),
  hidden boolean not null default false,
  created_at timestamptz not null default now(),
  check (booking_id is not null or game_id is not null),       -- only after a completed interaction
  unique (author_id, booking_id), unique (author_id, game_id, target_kind)
);
create table reports (id uuid primary key default gen_random_uuid(), reporter_id uuid not null references auth.users (id) on delete cascade, target_kind text not null, target_id text not null, reason text not null, resolved boolean not null default false, resolved_by uuid references auth.users (id), created_at timestamptz not null default now());

-- ───────────────────────── Events & tournaments ─────────────────────────
create table events (
  id uuid primary key default gen_random_uuid(),
  organiser_user uuid references auth.users (id), organiser_business uuid references businesses (id), organiser_club uuid references clubs (id),
  kind text not null check (kind in ('tournament', 'competition', 'camp', 'course', 'group_session', 'public_event')),
  title text not null, description text, sport_id text not null references sports (id), facility_id uuid not null references facilities (id),
  starts_at timestamptz not null, duration_min int not null, capacity int not null check (capacity > 0), fee_cents int not null default 0,
  sponsored boolean not null default false,               -- always labelled in UI
  created_at timestamptz not null default now(),
  check (num_nonnulls(organiser_user, organiser_business, organiser_club) = 1)
);
create table event_registrations (event_id uuid references events (id) on delete cascade, user_id uuid references auth.users (id) on delete cascade, team_name text, created_at timestamptz not null default now(), primary key (event_id, user_id));
create table event_teams (id uuid primary key default gen_random_uuid(), event_id uuid not null references events (id) on delete cascade, name text not null);
create table matches (id uuid primary key default gen_random_uuid(), event_id uuid not null references events (id) on delete cascade, round int not null, team_a uuid references event_teams (id), team_b uuid references event_teams (id), score_a int, score_b int, winner uuid references event_teams (id), scheduled_at timestamptz);

-- ───────────────────────── Advertising, favourites, legal, settings ─────────────────────────
create table promotions (id uuid primary key default gen_random_uuid(), business_id uuid references businesses (id) on delete cascade, target_kind text not null, target_id uuid not null, starts_at timestamptz not null, ends_at timestamptz not null, label text not null default 'Sponsored', check (ends_at > starts_at));
create table favourites (user_id uuid references auth.users (id) on delete cascade, facility_id uuid references facilities (id) on delete cascade, created_at timestamptz not null default now(), primary key (user_id, facility_id));
create table saved_searches (id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users (id) on delete cascade, name text not null, filters jsonb not null);
create table legal_documents (id uuid primary key default gen_random_uuid(), slug text not null, lang text not null, version text not null, body text not null, is_draft boolean not null default true, published_at timestamptz, unique (slug, lang, version));
create table consent_records (id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users (id) on delete cascade, document_slug text not null, version text not null, accepted boolean not null, created_at timestamptz not null default now());
create table developer_settings (key text primary key, value jsonb not null, updated_by uuid references auth.users (id), updated_at timestamptz not null default now());
insert into developer_settings (key, value) values
  ('brand', '{"appName":"LUDI","logoText":"LUDI"}'),
  ('platform', '{"serviceFeePercent":5,"serviceFeeMin":0.5,"bookingCommissionPercent":8,"freeCancellationHours":24}');
create table audit_logs (id bigint generated always as identity primary key, actor_id uuid references auth.users (id), action text not null, target text, created_at timestamptz not null default now());

-- Membership helpers (security definer) avoid recursive RLS policies.
create or replace function is_squad_member(sq uuid) returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from squad_members where squad_id = sq and user_id = auth.uid())
$$;
create or replace function is_thread_member(th uuid) returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from chat_members where thread_id = th and user_id = auth.uid())
$$;
create or replace function is_game_member(g uuid) returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from game_members where game_id = g and user_id = auth.uid())
$$;
create or replace function is_game_host(g uuid) returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from games where id = g and host_id = auth.uid())
$$;
create or replace function game_is_public(g uuid) returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from games where id = g and visibility = 'public')
$$;

-- ───────────────────────── Row Level Security ─────────────────────────
do $$ declare t text; begin
  for t in select tablename from pg_tables where schemaname = 'public' loop
    execute format('alter table public.%I enable row level security', t);
  end loop;
end $$;

-- Profiles: owner full access; others see public profiles only.
create policy profiles_read on profiles for select using (is_public or id = auth.uid() or has_role('developer'));
create policy profiles_write on profiles for insert with check (id = auth.uid());
create policy profiles_update on profiles for update using (id = auth.uid());
create policy profiles_delete on profiles for delete using (id = auth.uid());

create policy roles_read on user_roles for select using (user_id = auth.uid() or has_role('developer'));
create policy roles_admin on user_roles for all using (has_role('developer')) with check (has_role('developer'));

create policy sports_read on sports for select using (true);
create policy user_sports_own on user_sports for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy user_sports_read on user_sports for select using (exists (select 1 from profiles p where p.id = user_id and p.is_public));

-- Public catalogue data
create policy facilities_read on facilities for select using (true);
create policy facilities_dev on facilities for all using (has_role('developer')) with check (has_role('developer'));
create policy facilities_business on facilities for update using (business_id is not null and is_business_member(business_id));
create policy facility_sports_read on facility_sports for select using (true);
create policy facility_photos_read on facility_photos for select using (true);
create policy businesses_read on businesses for select using (approved or is_business_member(id) or has_role('developer'));
create policy businesses_update on businesses for update using (is_business_member(id) or has_role('developer'));
create policy business_members_read on business_members for select using (user_id = auth.uid() or is_business_member(business_id) or has_role('developer'));
create policy services_read on services for select using (true);
create policy services_manage on services for all using (exists (select 1 from facilities f where f.id = facility_id and f.business_id is not null and is_business_member(f.business_id)))
  with check (exists (select 1 from facilities f where f.id = facility_id and f.business_id is not null and is_business_member(f.business_id)));
create policy slots_read on booking_slots for select using (true);
create policy coaches_read on coaches for select using (approved or user_id = auth.uid() or has_role('developer'));
create policy coaches_update on coaches for update using (user_id = auth.uid());
create policy coach_sports_read on coach_sports for select using (true);
create policy coach_quals_read on coach_qualifications for select using (true);
create policy affiliations_read on coach_affiliations for select using (true);
create policy affiliations_request on coach_affiliations for insert with check (exists (select 1 from coaches c where c.id = coach_id and c.user_id = auth.uid() and c.approved));
create policy affiliations_decide on coach_affiliations for update using (exists (select 1 from facilities f where f.id = facility_id and f.business_id is not null and is_business_member(f.business_id)));
create policy clubs_read on clubs for select using (approved or has_role('developer'));
create policy club_members_read on club_members for select using (true);

-- Applications: applicant sees own; developers see all. Decisions via decide_application().
create policy applications_own on applications for select using (applicant_id = auth.uid() or has_role('developer'));
create policy applications_insert on applications for insert with check (applicant_id = auth.uid() and status in ('draft', 'submitted'));
create policy applications_update_own on applications for update using (applicant_id = auth.uid() and status in ('draft', 'info_requested'))
  with check (applicant_id = auth.uid() and status in ('draft', 'submitted'));
create policy app_docs_read on application_documents for select using (has_role('developer') or exists (select 1 from applications a where a.id = application_id and a.applicant_id = auth.uid()));
create policy app_docs_insert on application_documents for insert with check (exists (select 1 from applications a where a.id = application_id and a.applicant_id = auth.uid()));
create policy decisions_read on application_decisions for select using (has_role('developer') or exists (select 1 from applications a where a.id = application_id and a.applicant_id = auth.uid()));
create policy private_notes_dev on application_private_notes for all using (has_role('developer')) with check (has_role('developer'));

-- Bookings & payments: strictly private to the user (and the business that owns the facility).
create policy bookings_own on bookings for select using (user_id = auth.uid() or has_role('developer')
  or exists (select 1 from facilities f where f.id = facility_id and f.business_id is not null and is_business_member(f.business_id)));
create policy bookings_insert on bookings for insert with check (user_id = auth.uid());
create policy bookings_cancel on bookings for update using (user_id = auth.uid()
  or exists (select 1 from facilities f where f.id = facility_id and f.business_id is not null and is_business_member(f.business_id)));
create policy payments_own on payments for select using (user_id = auth.uid() or has_role('developer'));
-- payments are inserted only by server-side code (service role / webhooks), never by clients.

-- Games
create policy games_read on games for select using (visibility = 'public' or host_id = auth.uid() or is_game_member(id));
create policy games_insert on games for insert with check (host_id = auth.uid());
create policy games_update on games for update using (host_id = auth.uid());
create policy game_members_read on game_members for select using (game_is_public(game_id) or is_game_host(game_id) or is_game_member(game_id));
create policy game_members_join on game_members for insert with check ((user_id = auth.uid() and (game_is_public(game_id) or status = 'joined')) or is_game_host(game_id));
create policy game_members_leave on game_members for delete using (user_id = auth.uid() or is_game_host(game_id));
create policy game_members_host on game_members for update using (is_game_host(game_id));
create policy teams_read on teams for select using (true);
create policy teams_host on teams for all using (exists (select 1 from games g where g.id = game_id and g.host_id = auth.uid())) with check (exists (select 1 from games g where g.id = game_id and g.host_id = auth.uid()));
create policy team_members_read on team_members for select using (true);
create policy team_members_host on team_members for all using (exists (select 1 from teams t join games g on g.id = t.game_id where t.id = team_id and g.host_id = auth.uid()))
  with check (exists (select 1 from teams t join games g on g.id = t.game_id where t.id = team_id and g.host_id = auth.uid()));

-- Social
create policy friendships_own on friendships for select using (auth.uid() in (requester_id, addressee_id));
create policy friendships_request on friendships for insert with check (requester_id = auth.uid() and status = 'pending'
  and not exists (select 1 from blocks b where b.blocker_id = addressee_id and b.blocked_id = auth.uid()));
create policy friendships_accept on friendships for update using (addressee_id = auth.uid());
create policy friendships_delete on friendships for delete using (auth.uid() in (requester_id, addressee_id));
create policy blocks_own on blocks for all using (blocker_id = auth.uid()) with check (blocker_id = auth.uid());
create policy squads_read on squads for select using (is_squad_member(id) or created_by = auth.uid());
create policy squads_insert on squads for insert with check (created_by = auth.uid());
create policy squad_members_read on squad_members for select using (user_id = auth.uid() or is_squad_member(squad_id));
create policy chat_threads_read on chat_threads for select using (is_thread_member(id));
create policy chat_members_read on chat_members for select using (user_id = auth.uid());
create policy messages_read on messages for select using (is_thread_member(thread_id)
  and not exists (select 1 from blocks b where b.blocker_id = auth.uid() and b.blocked_id = sender_id));
create policy messages_send on messages for insert with check (sender_id = auth.uid() and is_thread_member(thread_id));
create policy notifications_own on notifications for select using (user_id = auth.uid());
create policy notifications_mark on notifications for update using (user_id = auth.uid());
create policy notif_prefs_own on notification_prefs for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy push_subs_own on push_subscriptions for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Reviews: only after a completed interaction by the author.
create policy reviews_read on reviews for select using (not hidden or author_id = auth.uid() or has_role('developer'));
create policy reviews_insert on reviews for insert with check (author_id = auth.uid() and (
  exists (select 1 from bookings b where b.id = booking_id and b.user_id = auth.uid() and not b.external and b.status in ('confirmed', 'completed')
          and exists (select 1 from booking_slots s where s.id = b.slot_id and s.starts_at < now()))
  or exists (select 1 from game_members m join games g on g.id = m.game_id where m.game_id = reviews.game_id and m.user_id = auth.uid() and m.status = 'joined' and g.starts_at < now())));
create policy reviews_moderate on reviews for update using (has_role('developer'));
create policy reports_insert on reports for insert with check (reporter_id = auth.uid());
create policy reports_dev on reports for select using (has_role('developer') or reporter_id = auth.uid());
create policy reports_resolve on reports for update using (has_role('developer'));

-- Events
create policy events_read on events for select using (true);
create policy events_insert on events for insert with check (organiser_user = auth.uid() or (organiser_business is not null and is_business_member(organiser_business))
  or (organiser_club is not null and exists (select 1 from club_members c where c.club_id = organiser_club and c.user_id = auth.uid() and c.member_role = 'admin')));
create policy event_reg_own on event_registrations for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy event_teams_read on event_teams for select using (true);
create policy matches_read on matches for select using (true);

create policy promotions_read on promotions for select using (true);
create policy promotions_dev on promotions for all using (has_role('developer')) with check (has_role('developer'));
create policy favourites_own on favourites for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy saved_searches_own on saved_searches for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy legal_read on legal_documents for select using (true);
create policy legal_dev on legal_documents for all using (has_role('developer')) with check (has_role('developer'));
create policy consent_own on consent_records for select using (user_id = auth.uid());
create policy consent_insert on consent_records for insert with check (user_id = auth.uid());
create policy dev_settings_read on developer_settings for select using (true);
create policy dev_settings_write on developer_settings for update using (has_role('developer')) with check (has_role('developer'));
create policy audit_dev on audit_logs for select using (has_role('developer'));

-- ───────────────────────── Private storage for application documents ─────────────────────────
-- Runs only on Supabase (where the storage schema exists). CVs and certificates are never public.
do $$ begin
  if exists (select 1 from pg_namespace where nspname = 'storage') then
    insert into storage.buckets (id, name, public) values ('application-docs', 'application-docs', false) on conflict (id) do nothing;
    execute $p$create policy "applicant uploads own docs" on storage.objects for insert to authenticated
      with check (bucket_id = 'application-docs' and (storage.foldername(name))[1] = auth.uid()::text)$p$;
    execute $p$create policy "applicant or developer reads docs" on storage.objects for select to authenticated
      using (bucket_id = 'application-docs' and ((storage.foldername(name))[1] = auth.uid()::text or public.has_role('developer')))$p$;
  end if;
end $$;
