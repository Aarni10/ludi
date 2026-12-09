-- LUDI – games ↔ court bookings, private games & invites, friends, private messages and statistics.
-- Builds on 20261209000000_init.sql. Every write that has a business rule behind it goes through a
-- SECURITY DEFINER function below; plain table policies only allow what is safe without those rules.
--
-- Rules enforced here (mirrors src/lib/games.ts, src/lib/social.ts and src/lib/stats.ts):
--   * a court/hall can't be booked twice for overlapping times (exclusion constraint)
--   * a game's booking is only "confirmed" when LUDI itself booked a partner court; other venues are "external"
--   * private games are invisible to outsiders; joining needs an invite, a valid invite link or host approval
--   * blocked users can't message, invite or befriend each other, and don't see each other's public games
--   * venue businesses can hide/remove PUBLIC games at their facilities, never private games or conversations
--   * messages are readable only by the conversation's members
--   * statistics only count games that took place and that the user attended (no cancelled games, no invites)

create extension if not exists btree_gist;

-- ───────────────────────── Profiles ─────────────────────────
alter table profiles
  add column if not exists username text unique check (username ~ '^[a-z0-9._]{3,24}$'),
  add column if not exists bio text check (char_length(bio) <= 160),
  add column if not exists show_real_name boolean not null default false,
  add column if not exists show_activity boolean not null default true,
  add column if not exists last_active_at timestamptz;

-- ───────────────────────── Helpers ─────────────────────────
create or replace function is_blocked_between(a uuid, b uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from blocks where (blocker_id = a and blocked_id = b) or (blocker_id = b and blocked_id = a))
$$;

create or replace function are_friends(a uuid, b uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from friendships where status = 'accepted'
    and ((requester_id = a and addressee_id = b) or (requester_id = b and addressee_id = a)))
$$;

create or replace function can_view_profile(p uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select p = auth.uid() or has_role('developer') or exists (
    select 1 from profiles pr where pr.id = p
      and not is_blocked_between(p, auth.uid())
      and (pr.is_public or are_friends(p, auth.uid())))
$$;

drop policy if exists profiles_read on profiles;
create policy profiles_read on profiles for select using (can_view_profile(id));

-- Minimal "who is this" card for participant lists, chat headers and friend lists. Real name only when the
-- person allows it (or it's yourself / a friend whose profile you can see); never for someone who blocked you.
create or replace function profile_cards(ids uuid[])
returns table (id uuid, username text, display_name text, avatar_url text, profile_visible boolean)
language sql stable security definer set search_path = public as $$
  select p.id, p.username,
         case when p.id = auth.uid() or p.show_real_name then p.display_name else null end,
         p.avatar_url, can_view_profile(p.id)
  from profiles p
  where p.id = any (ids) and not is_blocked_between(p.id, auth.uid())
$$;

-- ───────────────────────── Bookings: one court, one booking at a time ─────────────────────────
alter table bookings
  add column if not exists service_id uuid references services (id),
  add column if not exists starts_at timestamptz,
  add column if not exists ends_at timestamptz,
  add column if not exists exclusive boolean not null default false;

-- Fill service/time from the slot when only slot_id is given, and mark courts/halls as exclusive.
create or replace function bookings_fill() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.slot_id is not null and (new.service_id is null or new.starts_at is null) then
    select s.service_id, s.starts_at, s.starts_at + make_interval(mins => s.duration_min)
      into new.service_id, new.starts_at, new.ends_at
      from booking_slots s where s.id = new.slot_id;
  end if;
  if new.service_id is not null then
    select sv.kind in ('court', 'hall') into new.exclusive from services sv where sv.id = new.service_id;
  end if;
  return new;
end $$;
drop trigger if exists bookings_fill on bookings;
create trigger bookings_fill before insert or update of slot_id, service_id, starts_at, ends_at on bookings
  for each row execute function bookings_fill();

alter table bookings add constraint bookings_time_order check (ends_at is null or starts_at < ends_at);
alter table bookings add constraint bookings_no_double_court exclude using gist (
  service_id with =, tstzrange(starts_at, ends_at, '[)') with &&
) where (status = 'confirmed' and not external and exclusive and service_id is not null);

-- ───────────────────────── Games ─────────────────────────
alter table games drop constraint if exists games_status_check;
alter table games add constraint games_status_check check (status in ('open', 'cancelled', 'completed', 'removed'));
alter table games
  add column if not exists service_id uuid references services (id),
  add column if not exists court_name text,
  add column if not exists booking_id uuid references bookings (id) on delete set null,
  add column if not exists booking_status text not null default 'none' check (booking_status in ('confirmed', 'external', 'none')),
  add column if not exists organizer_business uuid references businesses (id),
  add column if not exists hidden_by_venue boolean not null default false,
  add column if not exists removed_reason text check (char_length(removed_reason) <= 300),
  add column if not exists completed_at timestamptz;
create index if not exists games_facility_idx on games (facility_id, starts_at);

-- Attendance marked by the host when the game is completed (null = not marked → counts as attended).
alter table game_members add column if not exists attended boolean;

-- Invite links live in their own table so the token is never readable through the games table.
create table if not exists game_invite_links (
  game_id uuid primary key references games (id) on delete cascade,
  token text not null unique default encode(gen_random_bytes(18), 'hex'),
  enabled boolean not null default false,
  updated_at timestamptz not null default now()
);

create table if not exists game_invites (
  id uuid primary key default gen_random_uuid(),
  game_id uuid not null references games (id) on delete cascade,
  from_id uuid not null references auth.users (id) on delete cascade,
  to_id uuid not null references auth.users (id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'accepted', 'declined', 'cancelled')),
  created_at timestamptz not null default now(),
  responded_at timestamptz,
  check (from_id <> to_id)
);
create unique index if not exists game_invites_one_pending on game_invites (game_id, to_id) where status = 'pending';
create index if not exists game_invites_to_idx on game_invites (to_id, status);

create table if not exists game_join_requests (
  game_id uuid not null references games (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (game_id, user_id)
);

create or replace function is_venue_admin_of_facility(f uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from facilities fa where fa.id = f and fa.business_id is not null and is_business_member(fa.business_id))
$$;

create or replace function has_pending_game_invite(g uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from game_invites where game_id = g and to_id = auth.uid() and status = 'pending')
$$;

-- Single source of truth for "may the current user see this game".
create or replace function can_see_game(g uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from games x where x.id = g and (
      x.host_id = auth.uid()
      or exists (select 1 from game_members m where m.game_id = x.id and m.user_id = auth.uid())
      or has_pending_game_invite(x.id)
      or has_role('developer')
      or (x.visibility = 'public' and is_venue_admin_of_facility(x.facility_id))
      or (x.visibility = 'public' and x.status <> 'removed' and not x.hidden_by_venue
          and not is_blocked_between(x.host_id, auth.uid()))
    ))
$$;

drop policy if exists games_read on games;
drop policy if exists games_update on games;
create policy games_read on games for select using (can_see_game(id));
create policy games_update on games for update using (host_id = auth.uid() and status = 'open') with check (host_id = auth.uid());
-- Hosts may only edit descriptive fields directly. Status, booking, venue moderation and the schedule change
-- through the functions below so bookings, refunds and notifications stay consistent.
revoke update on games from anon, authenticated;
grant update (title, description, skill, competitiveness, intensity, min_players, max_players, age_min, age_max, visibility, recurring_weekly)
  on games to authenticated;
-- Games are created through create_game() so the court booking and the game are always linked.
drop policy if exists games_insert on games;

drop policy if exists game_members_read on game_members;
drop policy if exists game_members_join on game_members;   -- the old policy let anyone join a private game
drop policy if exists game_members_leave on game_members;
drop policy if exists game_members_host on game_members;
create policy game_members_read on game_members for select using (can_see_game(game_id));

create policy invite_links_host on game_invite_links for select using (is_game_host(game_id));
create policy game_invites_read on game_invites for select using (auth.uid() in (from_id, to_id) or is_game_host(game_id));
create policy join_requests_read on game_join_requests for select using (user_id = auth.uid() or is_game_host(game_id));

drop policy if exists teams_read on teams;
drop policy if exists team_members_read on team_members;
create policy teams_read on teams for select using (can_see_game(game_id));
create policy team_members_read on team_members for select using (exists (select 1 from teams t where t.id = team_id and can_see_game(t.game_id)));

-- ───────────────────────── Friends ─────────────────────────
alter table friendships drop constraint if exists friendships_status_check;
alter table friendships add constraint friendships_status_check check (status in ('pending', 'accepted', 'declined'));
alter table friendships add column if not exists responded_at timestamptz;
create unique index if not exists friendships_pair on friendships (least(requester_id, addressee_id), greatest(requester_id, addressee_id));
-- Requests and answers go through send_friend_request() / respond_friend_request().
drop policy if exists friendships_request on friendships;
drop policy if exists friendships_accept on friendships;

-- Blocking removes the friendship, open requests and pending game invites both ways.
create or replace function on_block() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  delete from friendships where (requester_id = new.blocker_id and addressee_id = new.blocked_id)
                             or (requester_id = new.blocked_id and addressee_id = new.blocker_id);
  update game_invites set status = 'cancelled', responded_at = now()
   where status = 'pending' and ((from_id = new.blocker_id and to_id = new.blocked_id) or (from_id = new.blocked_id and to_id = new.blocker_id));
  delete from notifications where user_id = new.blocker_id and actor_id = new.blocked_id and not read;
  return new;
end $$;
alter table blocks add constraint blocks_not_self check (blocker_id <> blocked_id);

-- ───────────────────────── Conversations ─────────────────────────
alter table chat_threads add column if not exists direct_key text unique;   -- "<lower uuid>:<higher uuid>" for 1:1 threads
alter table chat_members add column if not exists last_read_at timestamptz;
alter table messages
  add column if not exists kind text not null default 'text' check (kind in ('text', 'game_invite')),
  add column if not exists game_id uuid references games (id) on delete set null;

create or replace function thread_peer_blocked(th uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from chat_threads t join chat_members m on m.thread_id = t.id
    where t.id = th and t.kind = 'direct' and m.user_id <> auth.uid() and is_blocked_between(m.user_id, auth.uid()))
$$;

drop policy if exists chat_members_read on chat_members;
create policy chat_members_read on chat_members for select using (user_id = auth.uid() or is_thread_member(thread_id));
drop policy if exists messages_send on messages;
create policy messages_send on messages for insert with check (
  sender_id = auth.uid() and kind = 'text' and game_id is null
  and is_thread_member(thread_id) and not thread_peer_blocked(thread_id));
-- Messages can't be edited or deleted by clients (no update/delete policy).

alter table notifications add column if not exists actor_id uuid references auth.users (id) on delete set null,
  add column if not exists ref text;

drop trigger if exists on_block on blocks;
create trigger on_block after insert on blocks for each row execute function on_block();

-- ───────────────────────── Internal helpers for the RPCs ─────────────────────────
create or replace function _notify(p_user uuid, p_kind text, p_title text, p_body text, p_link text, p_ref text default null)
returns void language plpgsql security definer set search_path = public as $$
begin
  if p_user is null or p_user = auth.uid() or is_blocked_between(p_user, auth.uid()) then return; end if;
  insert into notifications (user_id, kind, title, body, link, actor_id, ref)
  values (p_user, p_kind, p_title, p_body, p_link, auth.uid(), p_ref);
end $$;

create or replace function _direct_thread(a uuid, b uuid) returns uuid
language plpgsql security definer set search_path = public as $$
declare k text := least(a, b)::text || ':' || greatest(a, b)::text; th uuid;
begin
  select id into th from chat_threads where direct_key = k;
  if th is null then
    insert into chat_threads (kind, direct_key) values ('direct', k) returning id into th;
    insert into chat_members (thread_id, user_id) values (th, a), (th, b) on conflict do nothing;
  end if;
  return th;
end $$;

create or replace function _game_age_ok(g games, u uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select extract(year from now())::int - p.birth_year between g.age_min and g.age_max
                   from profiles p where p.id = u and p.birth_year is not null), true)
$$;

create or replace function _promote_waitlist(g uuid) returns void
language plpgsql security definer set search_path = public as $$
declare nxt uuid; mx int; joined int;
begin
  select max_players into mx from games where id = g;
  select count(*) into joined from game_members where game_id = g and status = 'joined';
  if joined >= mx then return; end if;
  select user_id into nxt from game_members where game_id = g and status = 'waitlist' order by position nulls last, joined_at limit 1;
  if nxt is not null then
    update game_members set status = 'joined', position = null where game_id = g and user_id = nxt;
    insert into chat_members (thread_id, user_id) select id, nxt from chat_threads where game_id = g on conflict do nothing;
    perform _notify(nxt, 'game_update', 'waitlist_promoted', null, '/games/' || g);
  end if;
end $$;

-- Adds the user as joined (or to the waiting list when full) and into the game chat.
create or replace function _add_to_game(g games, u uuid) returns text
language plpgsql security definer set search_path = public as $$
declare joined int; pos int;
begin
  select count(*) into joined from game_members where game_id = g.id and status = 'joined';
  if joined >= g.max_players then
    select coalesce(max(position), 0) + 1 into pos from game_members where game_id = g.id and status = 'waitlist';
    insert into game_members (game_id, user_id, status, position) values (g.id, u, 'waitlist', pos)
      on conflict (game_id, user_id) do nothing;
    return 'waitlist';
  end if;
  insert into game_members (game_id, user_id, status) values (g.id, u, 'joined')
    on conflict (game_id, user_id) do update set status = 'joined', position = null;
  insert into chat_members (thread_id, user_id) select id, u from chat_threads where game_id = g.id on conflict do nothing;
  delete from game_join_requests where game_id = g.id and user_id = u;
  update game_invites set status = 'accepted', responded_at = now() where game_id = g.id and to_id = u and status = 'pending';
  perform _notify(g.host_id, 'game_update', 'player_joined', null, '/games/' || g.id);
  return 'joined';
end $$;

-- Same order of checks as joinBlocker() in src/lib/games.ts. Returns null when joining is allowed.
create or replace function _join_blocker(g games, u uuid, p_token text, via_invite boolean) returns text
language plpgsql stable security definer set search_path = public as $$
begin
  if u is null then return 'login'; end if;
  if exists (select 1 from game_members where game_id = g.id and user_id = u and status = 'joined') then return 'already'; end if;
  if g.status = 'removed' then return 'removed'; end if;
  if g.status <> 'open' then return 'cancelled'; end if;
  if g.starts_at <= now() then return 'started'; end if;
  if is_blocked_between(g.host_id, u) then return 'blocked'; end if;
  if not _game_age_ok(g, u) then return 'age'; end if;
  if g.visibility = 'private' and g.host_id <> u and not via_invite
     and not exists (select 1 from game_invites where game_id = g.id and to_id = u and status = 'pending')
     and not exists (select 1 from game_invite_links l where l.game_id = g.id and l.enabled and p_token is not null and l.token = p_token)
  then return 'private'; end if;
  return null;
end $$;

-- ───────────────────────── Games RPCs ─────────────────────────
create or replace function create_game(
  p_facility uuid, p_sport text, p_title text, p_starts_at timestamptz, p_duration_min int,
  p_min_players int, p_max_players int, p_visibility visibility default 'public', p_description text default null,
  p_skill smallint default 3, p_competitiveness competitiveness default 'casual', p_intensity intensity default 'moderate',
  p_age_min int default 18, p_age_max int default 99, p_price_cents int default 0, p_payment_method text default 'free',
  p_service uuid default null, p_invite uuid[] default '{}', p_business uuid default null
) returns uuid
language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid(); fac facilities; sv services; gid uuid; bid uuid; th uuid; bstatus text := 'external';
begin
  if me is null then raise exception 'login_required' using errcode = '28000'; end if;
  if p_starts_at <= now() then raise exception 'start_in_past'; end if;
  select * into fac from facilities where id = p_facility;
  if not found then raise exception 'facility_not_found'; end if;
  if p_business is not null and not (is_business_member(p_business) and fac.business_id = p_business) then
    raise exception 'not_venue_admin' using errcode = '42501';
  end if;

  if p_service is not null then
    select * into sv from services where id = p_service and facility_id = p_facility;
    if not found then raise exception 'service_not_found'; end if;
    -- Only venues whose calendar LUDI manages (booking_mode 'ludi') get a confirmed booking. Anything else
    -- must be booked with the venue itself, so the game shows "book with the venue" instead.
    if fac.booking_mode = 'ludi' then
      begin
        insert into bookings (user_id, facility_id, service_id, starts_at, ends_at, status, external, participants,
                              base_cents, total_cents)
        values (me, p_facility, p_service, p_starts_at, p_starts_at + make_interval(mins => p_duration_min), 'confirmed', false,
                p_max_players, sv.price_cents_per_hour * p_duration_min / 60, sv.price_cents_per_hour * p_duration_min / 60)
        returning id into bid;
      exception when exclusion_violation then
        raise exception 'court_conflict' using errcode = '23P01';
      end;
      bstatus := 'confirmed';
    end if;
  end if;

  insert into games (host_id, sport_id, title, description, facility_id, starts_at, duration_min, min_players, max_players,
                     age_min, age_max, skill, competitiveness, intensity, visibility, price_cents, payment_method,
                     service_id, court_name, booking_id, booking_status, organizer_business)
  values (me, p_sport, p_title, p_description, p_facility, p_starts_at, p_duration_min, p_min_players, p_max_players,
          p_age_min, p_age_max, p_skill, p_competitiveness, p_intensity, p_visibility, p_price_cents, p_payment_method,
          p_service, sv.name, bid, bstatus, p_business)
  returning id into gid;

  insert into game_members (game_id, user_id, status) values (gid, me, 'joined');
  insert into chat_threads (kind, game_id) values ('game', gid) returning id into th;
  insert into chat_members (thread_id, user_id) values (th, me);
  if p_visibility = 'private' then insert into game_invite_links (game_id) values (gid); end if;
  if coalesce(array_length(p_invite, 1), 0) > 0 then perform send_game_invites(gid, p_invite); end if;
  return gid;
end $$;

create or replace function join_game(p_game uuid, p_token text default null) returns text
language plpgsql security definer set search_path = public as $$
declare g games; why text;
begin
  select * into g from games where id = p_game for update;
  if not found then return 'notFound'; end if;
  why := _join_blocker(g, auth.uid(), p_token, false);
  if why is not null then return why; end if;
  return _add_to_game(g, auth.uid());
end $$;

create or replace function leave_game(p_game uuid) returns text
language plpgsql security definer set search_path = public as $$
declare g games;
begin
  select * into g from games where id = p_game for update;
  if not found then return 'notFound'; end if;
  if g.host_id = auth.uid() then return 'host'; end if;
  if g.starts_at <= now() then return 'started'; end if;
  delete from game_members where game_id = p_game and user_id = auth.uid();
  if not found then return 'notMember'; end if;
  delete from chat_members where user_id = auth.uid() and thread_id in (select id from chat_threads where game_id = p_game);
  perform _promote_waitlist(p_game);
  perform _notify(g.host_id, 'game_update', 'player_left', null, '/games/' || p_game);
  -- Refunds are issued by the payment webhook handler (server side), never from the client.
  return 'left';
end $$;

create or replace function request_to_join(p_game uuid) returns text
language plpgsql security definer set search_path = public as $$
declare g games;
begin
  if auth.uid() is null then return 'login'; end if;
  select * into g from games where id = p_game;
  if not found or g.status <> 'open' then return 'notFound'; end if;
  if is_blocked_between(g.host_id, auth.uid()) then return 'blocked'; end if;
  if exists (select 1 from game_members where game_id = p_game and user_id = auth.uid()) then return 'already'; end if;
  insert into game_join_requests (game_id, user_id) values (p_game, auth.uid()) on conflict do nothing;
  perform _notify(g.host_id, 'game_update', 'join_request', null, '/games/' || p_game);
  return 'requested';
end $$;

create or replace function decide_join_request(p_game uuid, p_user uuid, p_approve boolean) returns text
language plpgsql security definer set search_path = public as $$
declare g games; why text;
begin
  select * into g from games where id = p_game for update;
  if not found or g.host_id <> auth.uid() then raise exception 'not_host' using errcode = '42501'; end if;
  if not exists (select 1 from game_join_requests where game_id = p_game and user_id = p_user) then return 'notFound'; end if;
  if not p_approve then
    delete from game_join_requests where game_id = p_game and user_id = p_user;
    return 'declined';
  end if;
  why := _join_blocker(g, p_user, null, true);   -- host approval counts as an invite
  if why is not null then return why; end if;
  return _add_to_game(g, p_user);
end $$;

create or replace function set_invite_link(p_game uuid, p_enabled boolean, p_rotate boolean default false) returns text
language plpgsql security definer set search_path = public as $$
declare tok text;
begin
  if not is_game_host(p_game) then raise exception 'not_host' using errcode = '42501'; end if;
  insert into game_invite_links (game_id, enabled) values (p_game, p_enabled)
    on conflict (game_id) do update set enabled = excluded.enabled, updated_at = now(),
      token = case when p_rotate then encode(gen_random_bytes(18), 'hex') else game_invite_links.token end
    returning token into tok;
  return case when p_enabled then tok else null end;
end $$;

-- One row per recipient with the outcome: invited | self | blocked | notFriend | already | duplicate | full.
create or replace function send_game_invites(p_game uuid, p_to uuid[])
returns table (to_id uuid, result text)
language plpgsql security definer set search_path = public as $$
declare g games; me uuid := auth.uid(); u uuid; taken int; th uuid;
begin
  select * into g from games where id = p_game for update;
  if not found or g.status <> 'open' or g.starts_at <= now() then raise exception 'game_not_open'; end if;
  if not exists (select 1 from game_members m where m.game_id = p_game and m.user_id = me and m.status = 'joined') then
    raise exception 'not_participant' using errcode = '42501';
  end if;
  foreach u in array p_to loop
    to_id := u;
    select count(*) into taken from game_members m where m.game_id = p_game and m.status = 'joined';
    taken := taken + (select count(*) from game_invites i where i.game_id = p_game and i.status = 'pending');
    if u = me then result := 'self';
    elsif is_blocked_between(u, me) then result := 'blocked';
    elsif not are_friends(u, me) then result := 'notFriend';
    elsif exists (select 1 from game_members m where m.game_id = p_game and m.user_id = u) then result := 'already';
    elsif exists (select 1 from game_invites i where i.game_id = p_game and i.to_id = u and i.status = 'pending') then result := 'duplicate';
    elsif taken >= g.max_players then result := 'full';
    else
      insert into game_invites (game_id, from_id, to_id) values (p_game, me, u);
      th := _direct_thread(me, u);
      insert into messages (thread_id, sender_id, body, kind, game_id) values (th, me, g.title, 'game_invite', p_game);
      perform _notify(u, 'invite', 'game_invite', g.title, '/games/' || p_game, p_game::text);
      result := 'invited';
    end if;
    return next;
  end loop;
end $$;

create or replace function respond_game_invite(p_invite uuid, p_accept boolean) returns text
language plpgsql security definer set search_path = public as $$
declare inv game_invites; g games; why text;
begin
  select * into inv from game_invites where id = p_invite and to_id = auth.uid() for update;
  if not found then return 'notFound'; end if;
  if inv.status <> 'pending' then return inv.status; end if;
  if not p_accept then
    update game_invites set status = 'declined', responded_at = now() where id = p_invite;
    perform _notify(inv.from_id, 'game_update', 'invite_declined', null, '/games/' || inv.game_id);
    return 'declined';
  end if;
  select * into g from games where id = inv.game_id for update;
  why := _join_blocker(g, auth.uid(), null, true);
  if why = 'already' then
    update game_invites set status = 'accepted', responded_at = now() where id = p_invite;
    return 'already';
  end if;
  if why is not null then return why; end if;
  if (select count(*) from game_members where game_id = g.id and status = 'joined') >= g.max_players then
    return 'full';   -- the invite stays pending so the player can try again if a spot opens
  end if;
  return _add_to_game(g, auth.uid());
end $$;

create or replace function cancel_game(p_game uuid) returns void
language plpgsql security definer set search_path = public as $$
declare g games; m uuid;
begin
  select * into g from games where id = p_game for update;
  if not found or g.host_id <> auth.uid() then raise exception 'not_host' using errcode = '42501'; end if;
  if g.status <> 'open' then return; end if;
  update games set status = 'cancelled' where id = p_game;
  if g.booking_id is not null then update bookings set status = 'cancelled' where id = g.booking_id and status = 'confirmed'; end if;
  update game_invites set status = 'cancelled', responded_at = now() where game_id = p_game and status = 'pending';
  for m in select user_id from game_members where game_id = p_game loop
    perform _notify(m, 'game_update', 'game_cancelled', g.title, '/games/' || p_game);
  end loop;
end $$;

-- Marks a game played. Only the host, only after it started. p_attended = who actually played (null → everyone joined).
create or replace function complete_game(p_game uuid, p_attended uuid[] default null) returns void
language plpgsql security definer set search_path = public as $$
declare g games;
begin
  select * into g from games where id = p_game for update;
  if not found or g.host_id <> auth.uid() then raise exception 'not_host' using errcode = '42501'; end if;
  if g.status <> 'open' then raise exception 'game_not_open'; end if;
  if g.starts_at > now() then raise exception 'not_started'; end if;
  update games set status = 'completed', completed_at = now() where id = p_game;
  update game_members set attended = (p_attended is null or user_id = any (p_attended))
   where game_id = p_game and status = 'joined';
  if g.booking_id is not null then update bookings set status = 'completed' where id = g.booking_id and status = 'confirmed'; end if;
end $$;

-- Venue moderation: hide/unhide/remove PUBLIC games at the business's own facilities. Private games and
-- conversations are never touched.
create or replace function venue_moderate_game(p_game uuid, p_action text, p_reason text default null) returns void
language plpgsql security definer set search_path = public as $$
declare g games; m uuid;
begin
  select * into g from games where id = p_game for update;
  if not found or not is_venue_admin_of_facility(g.facility_id) then raise exception 'not_venue_admin' using errcode = '42501'; end if;
  if g.visibility <> 'public' then raise exception 'private_game' using errcode = '42501'; end if;
  if p_action = 'hide' then update games set hidden_by_venue = true where id = p_game;
  elsif p_action = 'unhide' then update games set hidden_by_venue = false where id = p_game;
  elsif p_action = 'remove' then
    if g.status <> 'open' then raise exception 'game_not_open'; end if;
    update games set status = 'removed', removed_reason = left(coalesce(p_reason, ''), 300) where id = p_game;
    update game_invites set status = 'cancelled', responded_at = now() where game_id = p_game and status = 'pending';
    for m in select user_id from game_members where game_id = p_game loop
      perform _notify(m, 'game_update', 'game_removed', p_reason, '/games/' || p_game);
    end loop;
  else raise exception 'bad_action'; end if;
  insert into audit_logs (actor_id, action, target) values (auth.uid(), 'venue_' || p_action, p_game::text);
end $$;

-- ───────────────────────── Friends RPCs ─────────────────────────
create or replace function send_friend_request(p_to uuid) returns text
language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid(); f friendships;
begin
  if me is null then return 'login'; end if;
  if p_to = me then return 'self'; end if;
  if not exists (select 1 from profiles where id = p_to) then return 'notFound'; end if;
  if is_blocked_between(p_to, me) then return 'blocked'; end if;
  select * into f from friendships where (requester_id = me and addressee_id = p_to) or (requester_id = p_to and addressee_id = me);
  if found then
    if f.status = 'accepted' then return 'already'; end if;
    if f.status = 'pending' and f.requester_id = me then return 'pending'; end if;
    if f.status = 'pending' and f.requester_id = p_to then      -- they already asked → accept
      update friendships set status = 'accepted', responded_at = now() where requester_id = p_to and addressee_id = me;
      perform _notify(p_to, 'friend', 'friend_accepted', null, '/u/' || me);
      return 'accepted';
    end if;
    delete from friendships where requester_id = f.requester_id and addressee_id = f.addressee_id;   -- old decline
  end if;
  insert into friendships (requester_id, addressee_id, status) values (me, p_to, 'pending');
  perform _notify(p_to, 'friend', 'friend_request', null, '/friends?tab=incoming');
  return 'sent';
end $$;

create or replace function respond_friend_request(p_from uuid, p_accept boolean) returns text
language plpgsql security definer set search_path = public as $$
begin
  update friendships set status = case when p_accept then 'accepted' else 'declined' end, responded_at = now()
   where requester_id = p_from and addressee_id = auth.uid() and status = 'pending';
  if not found then return 'notFound'; end if;
  if p_accept then perform _notify(p_from, 'friend', 'friend_accepted', null, '/u/' || auth.uid()); end if;
  return case when p_accept then 'accepted' else 'declined' end;
end $$;

-- ───────────────────────── Messages RPCs ─────────────────────────
create or replace function open_direct_thread(p_other uuid) returns uuid
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'login_required' using errcode = '28000'; end if;
  if p_other = auth.uid() or is_blocked_between(p_other, auth.uid()) then return null; end if;
  if not exists (select 1 from profiles where id = p_other) then return null; end if;
  return _direct_thread(auth.uid(), p_other);
end $$;

create or replace function mark_thread_read(p_thread uuid) returns void
language sql security definer set search_path = public as $$
  update chat_members set last_read_at = now() where thread_id = p_thread and user_id = auth.uid()
$$;

-- Unread messages per thread for the signed-in user (excludes their own and blocked senders).
create or replace function my_unread_counts() returns table (thread_id uuid, unread bigint)
language sql stable security definer set search_path = public as $$
  select m.thread_id, count(*) from messages m
    join chat_members cm on cm.thread_id = m.thread_id and cm.user_id = auth.uid()
   where m.sender_id <> auth.uid() and m.created_at > coalesce(cm.last_read_at, '-infinity')
     and not exists (select 1 from blocks b where b.blocker_id = auth.uid() and b.blocked_id = m.sender_id)
   group by m.thread_id
$$;

-- ───────────────────────── Statistics ─────────────────────────
-- Games the user actually played: took place (completed, or ended and not cancelled/removed) and attended.
create or replace view played_games with (security_invoker = true) as
  select m.user_id, g.id as game_id, g.sport_id, g.facility_id, g.host_id, g.starts_at, g.duration_min
    from game_members m join games g on g.id = m.game_id
   where m.status = 'joined' and coalesce(m.attended, true)
     and g.status not in ('cancelled', 'removed')
     and (g.status = 'completed' or g.starts_at + make_interval(mins => g.duration_min) <= now());

create or replace function can_view_stats(p uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select p = auth.uid() or (can_view_profile(p) and coalesce((select show_stats from profiles where id = p), false))
$$;

-- Aggregated numbers only; nothing about games the viewer isn't allowed to see in detail.
create or replace function user_stats(p_user uuid, p_from timestamptz default '-infinity') returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare r jsonb;
begin
  if not can_view_stats(p_user) then raise exception 'stats_hidden' using errcode = '42501'; end if;
  with mine as (
    select m.game_id, g.sport_id, g.facility_id, g.host_id, g.starts_at, g.duration_min
      from game_members m join games g on g.id = m.game_id
     where m.user_id = p_user and m.status = 'joined' and coalesce(m.attended, true)
       and g.status not in ('cancelled', 'removed')
       and (g.status = 'completed' or g.starts_at + make_interval(mins => g.duration_min) <= now())
       and g.starts_at >= p_from
  )
  select jsonb_build_object(
    'played', (select count(*) from mine),
    'hosted', (select count(*) from mine where host_id = p_user),
    'minutes', (select coalesce(sum(duration_min), 0) from mine),
    'sports', (select count(distinct sport_id) from mine),
    'venues', (select count(distinct facility_id) from mine),
    'active_days', (select count(distinct (starts_at at time zone 'Europe/Helsinki')::date) from mine),
    'by_sport', (select coalesce(jsonb_agg(x order by x.games desc), '[]') from
                  (select sport_id as sport, count(*) as games, sum(duration_min) as minutes, max(starts_at) as last_at from mine group by sport_id) x),
    'by_venue', (select coalesce(jsonb_agg(x order by x.visits desc), '[]') from
                  (select facility_id, count(*) as visits, max(starts_at) as last_at from mine group by facility_id) x),
    'partners', (select coalesce(jsonb_agg(x order by x.games desc), '[]') from
                  (select o.user_id, count(*) as games, max(mine.starts_at) as last_at from mine
                     join game_members o on o.game_id = mine.game_id and o.user_id <> p_user and o.status = 'joined' and coalesce(o.attended, true)
                    where not is_blocked_between(o.user_id, auth.uid())
                    group by o.user_id order by count(*) desc limit 50) x),
    'monthly', (select coalesce(jsonb_agg(x order by x.month), '[]') from
                  (select to_char(starts_at at time zone 'Europe/Helsinki', 'YYYY-MM') as month, count(*) as games, sum(duration_min) as minutes
                     from mine group by 1) x)
  ) into r;
  return r;
end $$;

-- ───────────────────────── Grants ─────────────────────────
-- Internal helpers are not callable from the API.
revoke execute on function _notify(uuid, text, text, text, text, text), _direct_thread(uuid, uuid), _game_age_ok(games, uuid),
  _promote_waitlist(uuid), _add_to_game(games, uuid), _join_blocker(games, uuid, text, boolean) from public, anon, authenticated;
revoke execute on function bookings_fill(), on_block() from public, anon, authenticated;

-- ───────────────────────── Row level security for the new tables ─────────────────────────
alter table game_invite_links enable row level security;
alter table game_invites enable row level security;
alter table game_join_requests enable row level security;

-- ───────────────────────── Realtime ─────────────────────────
-- Realtime respects RLS, so subscribers only receive rows they're allowed to read.
do $$ begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    alter publication supabase_realtime add table messages, game_invites, friendships, notifications, game_members;
  end if;
end $$;
