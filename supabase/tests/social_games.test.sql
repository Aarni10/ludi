-- RLS and server-side rule tests for 20261209100000_social_games_stats.sql.
-- Run with supabase/tests/run-local.sh. Any failed assert stops the run with a non-zero exit code.
\set ON_ERROR_STOP on
set client_min_messages = notice;

-- ───────────── helpers (test-only schema) ─────────────
create schema tests;
create table tests.users (name text primary key, id uuid not null);
create table tests.vars (k text primary key, v uuid);
grant usage on schema tests to authenticated;
grant all on all tables in schema tests to authenticated;

create function tests.uid(n text) returns uuid language sql stable as $$ select id from tests.users where name = n $$;
create function tests.login(n text) returns void language sql as $$ select set_config('request.jwt.claim.sub', tests.uid(n)::text, false) $$;
create function tests.v(k text) returns uuid language sql stable as $$ select v from tests.vars where tests.vars.k = $1 $$;
create function tests.put(k text, v uuid) returns void language sql as $$
  insert into tests.vars values (k, v) on conflict (k) do update set v = excluded.v $$;
-- Runs a statement and asserts that it fails with a message (or SQLSTATE) matching the pattern.
create function tests.fails(stmt text, pattern text) returns void language plpgsql as $$
begin
  begin
    execute stmt;
  exception when others then
    if sqlerrm ilike '%' || pattern || '%' or sqlstate = pattern then return; end if;
    raise exception 'expected "%" to fail with "%", got: % (%)', stmt, pattern, sqlerrm, sqlstate;
  end;
  raise exception 'expected "%" to fail with "%", but it succeeded', stmt, pattern;
end $$;
create function tests.eq(actual anyelement, expected anyelement, what text) returns void language plpgsql as $$
begin
  if actual is distinct from expected then raise exception 'FAIL %: expected %, got %', what, expected, actual; end if;
  raise notice 'ok  %', what;
end $$;
grant execute on all functions in schema tests to authenticated;

-- ───────────── fixtures (as the database owner) ─────────────
insert into tests.users values
  ('alice', 'aaaaaaaa-0000-0000-0000-000000000001'), ('bob', 'bbbbbbbb-0000-0000-0000-000000000002'),
  ('carol', 'cccccccc-0000-0000-0000-000000000003'), ('dave', 'dddddddd-0000-0000-0000-000000000004'),
  ('erin',  'eeeeeeee-0000-0000-0000-000000000005'), ('biz',  'ffffffff-0000-0000-0000-000000000006');
insert into auth.users (id) select id from tests.users;
insert into profiles (id, display_name, username, is_public)
  select id, initcap(name) || ' Test', name || '.test', name in ('erin') from tests.users;
insert into businesses (id, name, approved) values ('10000000-0000-0000-0000-000000000001', 'Test Padel Oy', true);
insert into business_members values ('10000000-0000-0000-0000-000000000001', tests.uid('biz'), 'owner');
insert into facilities (id, name, facility_type, ownership, city, lat, lng, source_name, booking_mode, business_id) values
  ('20000000-0000-0000-0000-000000000001', 'Partner court hall', 'padel', 'private', 'Tampere', 61.5, 23.8, 'test', 'ludi', '10000000-0000-0000-0000-000000000001'),
  ('20000000-0000-0000-0000-000000000002', 'External hall', 'sports_hall', 'public', 'Tampere', 61.5, 23.7, 'test', 'external', null);
insert into services (id, facility_id, sport_id, name, kind, price_cents_per_hour) values
  ('30000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001', 'padel', 'Court 1', 'court', 3200),
  ('30000000-0000-0000-0000-000000000002', '20000000-0000-0000-0000-000000000002', 'floorball', 'Hall', 'hall', 6000);
-- alice ↔ bob and alice ↔ carol are friends, alice has blocked dave.
insert into friendships (requester_id, addressee_id, status) values
  (tests.uid('alice'), tests.uid('bob'), 'accepted'), (tests.uid('carol'), tests.uid('alice'), 'accepted');
insert into blocks values (tests.uid('alice'), tests.uid('dave'));

set role authenticated;

-- ───────────── 1. Create a public game; the court booking is linked and confirmed ─────────────
select tests.login('alice');
select tests.put('g_pub', create_game(
  p_facility => '20000000-0000-0000-0000-000000000001', p_sport => 'padel', p_title => 'Padel doubles',
  p_starts_at => date_trunc('day', now()) + interval '1 day 18 hours', p_duration_min => 90,
  p_min_players => 2, p_max_players => 4, p_service => '30000000-0000-0000-0000-000000000001'));
select tests.eq((select booking_status from games where id = tests.v('g_pub')), 'confirmed', 'LUDI venue booking is confirmed');
select tests.eq((select count(*) from bookings where id = (select booking_id from games where id = tests.v('g_pub'))), 1::bigint, 'booking row linked to game');
select tests.eq((select count(*) from chat_members cm join chat_threads t on t.id = cm.thread_id where t.game_id = tests.v('g_pub')), 1::bigint, 'host is in the game chat');
select tests.fails($$ insert into games (host_id, sport_id, title, facility_id, starts_at, duration_min, min_players, max_players)
  values (auth.uid(), 'padel', 'Direct insert', '20000000-0000-0000-0000-000000000001', now() + interval '2 days', 60, 2, 4) $$, 'row-level security');

-- ───────────── 2. The same court can't be double-booked; back-to-back is fine ─────────────
select tests.login('bob');
select tests.fails($$ select create_game(p_facility => '20000000-0000-0000-0000-000000000001', p_sport => 'padel', p_title => 'Overlap',
  p_starts_at => date_trunc('day', now()) + interval '1 day 18 hours 30 minutes', p_duration_min => 60, p_min_players => 2, p_max_players => 4,
  p_service => '30000000-0000-0000-0000-000000000001') $$, 'court_conflict');
select tests.put('g_next', create_game(p_facility => '20000000-0000-0000-0000-000000000001', p_sport => 'padel', p_title => 'Back to back',
  p_starts_at => date_trunc('day', now()) + interval '1 day 19 hours 30 minutes', p_duration_min => 60, p_min_players => 2, p_max_players => 4,
  p_service => '30000000-0000-0000-0000-000000000001'));
select tests.eq((select booking_status from games where id = tests.v('g_next')), 'confirmed', 'adjacent slot books fine');

-- External venue: never shown as confirmed in LUDI.
select tests.put('g_ext', create_game(p_facility => '20000000-0000-0000-0000-000000000002', p_sport => 'floorball', p_title => 'Floorball',
  p_starts_at => now() + interval '3 days', p_duration_min => 60, p_min_players => 6, p_max_players => 12,
  p_service => '30000000-0000-0000-0000-000000000002'));
select tests.eq((select booking_status from games where id = tests.v('g_ext')), 'external', 'external venue booking is external');
select tests.eq((select booking_id from games where id = tests.v('g_ext')), null::uuid, 'no LUDI booking for external venue');
select tests.fails($$ select create_game(p_facility => '20000000-0000-0000-0000-000000000002', p_sport => 'floorball', p_title => 'Past',
  p_starts_at => now() - interval '1 hour', p_duration_min => 60, p_min_players => 2, p_max_players => 4) $$, 'start_in_past');

-- ───────────── 3. Another user joins; blocked users can't ─────────────
select tests.login('erin');
select tests.eq(join_game(tests.v('g_pub')), 'joined', 'erin joins the public game');
select tests.eq(join_game(tests.v('g_pub')), 'already', 'joining twice is refused');
select tests.eq((select count(*) from game_members where game_id = tests.v('g_pub') and status = 'joined'), 2::bigint, 'participant count is 2');
select tests.login('dave');
select tests.eq((select count(*) from games where id = tests.v('g_pub')), 0::bigint, 'blocked user does not see the host''s game');
select tests.eq(join_game(tests.v('g_pub')), 'blocked', 'blocked user cannot join');
select tests.fails(format($$ insert into game_members (game_id, user_id, status) values (%L, auth.uid(), 'joined') $$, tests.v('g_pub')), 'row-level security');

-- ───────────── 4. Private game with invites ─────────────
select tests.login('alice');
select tests.put('g_priv', create_game(p_facility => '20000000-0000-0000-0000-000000000002', p_sport => 'floorball', p_title => 'Private floorball',
  p_starts_at => now() + interval '4 days', p_duration_min => 60, p_min_players => 2, p_max_players => 3,
  p_visibility => 'private', p_invite => array[tests.uid('bob')]));
select tests.eq((select count(*) from game_invites where game_id = tests.v('g_priv') and status = 'pending'), 1::bigint, 'invite created with the game');
select tests.eq((select result from send_game_invites(tests.v('g_priv'), array[tests.uid('bob')])), 'duplicate', 'no duplicate invites');
select tests.eq((select result from send_game_invites(tests.v('g_priv'), array[tests.uid('erin')])), 'notFriend', 'only friends can be invited');
select tests.eq((select result from send_game_invites(tests.v('g_priv'), array[tests.uid('dave')])), 'blocked', 'blocked users cannot be invited');

select tests.login('erin');   -- outsider
select tests.eq((select count(*) from games where id = tests.v('g_priv')), 0::bigint, 'outsider cannot see the private game');
select tests.eq((select count(*) from game_members where game_id = tests.v('g_priv')), 0::bigint, 'outsider cannot see private participants');
select tests.eq((select count(*) from game_invite_links), 0::bigint, 'outsider cannot read invite tokens');
select tests.eq(join_game(tests.v('g_priv')), 'private', 'outsider cannot join without invite');

select tests.login('bob');
select tests.eq((select count(*) from games where id = tests.v('g_priv')), 1::bigint, 'invited user sees the private game');
select tests.eq((select count(*) from messages where kind = 'game_invite' and game_id = tests.v('g_priv')), 1::bigint, 'invite arrives as a chat message');
select tests.eq(respond_game_invite((select id from game_invites where game_id = tests.v('g_priv') and to_id = auth.uid()), true), 'joined', 'bob accepts the invite');

-- Invite link: disabled links don't work, enabled ones do.
select tests.login('alice');
select set_config('tests.token', (select token from game_invite_links where game_id = tests.v('g_priv')), false);
select tests.login('erin');
select tests.eq(join_game(tests.v('g_priv'), current_setting('tests.token')), 'private', 'disabled invite link is refused');
select tests.login('alice');
select set_config('tests.token', set_invite_link(tests.v('g_priv'), true), false);
select tests.login('erin');
select tests.eq(join_game(tests.v('g_priv'), 'wrong-token'), 'private', 'wrong token is refused');
select tests.eq(join_game(tests.v('g_priv'), current_setting('tests.token')), 'joined', 'valid invite link lets erin join');
select tests.login('bob');
select tests.fails(format($$ select set_invite_link(%L, true) $$, tests.v('g_priv')), 'not_host');

-- Capacity: max 3 → alice, bob, erin. carol's invite counts against capacity only while pending.
select tests.login('alice');
select tests.eq((select result from send_game_invites(tests.v('g_priv'), array[tests.uid('carol')])), 'full', 'invite refused when the game is full');

-- ───────────── 5. Friend requests ─────────────
select tests.login('erin');
select tests.eq(send_friend_request(tests.uid('bob')), 'sent', 'erin sends bob a request');
select tests.eq(send_friend_request(tests.uid('bob')), 'pending', 'second request is not duplicated');
select tests.fails(format($$ insert into friendships (requester_id, addressee_id, status) values (auth.uid(), %L, 'accepted') $$, tests.uid('carol')), 'row-level security');
select tests.login('bob');
select tests.eq(respond_friend_request(tests.uid('erin'), true), 'accepted', 'bob accepts');
select tests.eq(are_friends(tests.uid('bob'), tests.uid('erin')), true, 'erin and bob are friends');
select tests.login('dave');
select tests.eq(send_friend_request(tests.uid('alice')), 'blocked', 'blocked user cannot send a request');
-- Profiles: private profile visible to friends only.
select tests.login('bob');
select tests.eq((select count(*) from profiles where id = tests.uid('alice')), 1::bigint, 'friend sees private profile');
select tests.login('erin');
select tests.eq((select count(*) from profiles where id = tests.uid('alice')), 0::bigint, 'non-friend does not see private profile');
select tests.eq((select username from profile_cards(array[tests.uid('alice')])), 'alice.test', 'but gets the minimal card (username)');
select tests.eq((select display_name from profile_cards(array[tests.uid('alice')])), null::text, 'without the real name');

-- ───────────── 6. Private messages ─────────────
select tests.login('bob');
select tests.put('dm_ab', open_direct_thread(tests.uid('alice')));
insert into messages (thread_id, sender_id, body) values (tests.v('dm_ab'), auth.uid(), 'Moi! Pelataanko huomenna?');
select tests.fails(format($$ insert into messages (thread_id, sender_id, body, kind, game_id) values (%L, auth.uid(), 'fake', 'game_invite', %L) $$,
  tests.v('dm_ab'), tests.v('g_pub')), 'row-level security');
select tests.login('alice');
select tests.eq((select unread from my_unread_counts() where thread_id = tests.v('dm_ab')), 1::bigint, 'alice has 1 unread');
select mark_thread_read(tests.v('dm_ab'));
select tests.eq((select count(*) from my_unread_counts() where thread_id = tests.v('dm_ab')), 0::bigint, 'read state clears');
select tests.login('erin');
select tests.eq((select count(*) from messages where thread_id = tests.v('dm_ab')), 0::bigint, 'outsider cannot read the conversation');
select tests.fails(format($$ insert into messages (thread_id, sender_id, body) values (%L, auth.uid(), 'hi') $$, tests.v('dm_ab')), 'row-level security');
select tests.login('dave');
select tests.eq(open_direct_thread(tests.uid('alice')), null::uuid, 'blocked user cannot open a conversation');
-- Blocking an existing contact stops messages both ways and ends the friendship.
select tests.login('carol');
select tests.put('dm_ac', open_direct_thread(tests.uid('alice')));
insert into messages (thread_id, sender_id, body) values (tests.v('dm_ac'), auth.uid(), 'Moi');
select tests.login('alice');
insert into blocks values (auth.uid(), tests.uid('carol'));
select tests.eq(are_friends(tests.uid('alice'), tests.uid('carol')), false, 'block removes the friendship');
select tests.fails(format($$ insert into messages (thread_id, sender_id, body) values (%L, auth.uid(), 'x') $$, tests.v('dm_ac')), 'row-level security');
select tests.login('carol');
select tests.fails(format($$ insert into messages (thread_id, sender_id, body) values (%L, auth.uid(), 'x') $$, tests.v('dm_ac')), 'row-level security');

-- ───────────── 7. Venue moderation: public games only, never private content ─────────────
select tests.login('biz');
select tests.eq((select count(*) from games where id = tests.v('g_priv')), 0::bigint, 'business cannot see private games');
select tests.eq((select count(*) from messages), 0::bigint, 'business cannot read conversations');
select venue_moderate_game(tests.v('g_next'), 'hide');
select tests.fails(format($$ select venue_moderate_game(%L, 'remove', 'x') $$, tests.v('g_ext')), 'not_venue_admin');
select tests.login('carol');
select tests.eq((select count(*) from games where id = tests.v('g_next')), 0::bigint, 'hidden game no longer listed to outsiders');
select tests.login('bob');
select tests.eq((select count(*) from games where id = tests.v('g_next')), 1::bigint, 'host still sees the hidden game');
select tests.login('alice');
select tests.fails(format($$ update games set hidden_by_venue = false where id = %L $$, tests.v('g_next')), 'permission denied');
select tests.fails(format($$ update games set status = 'completed' where id = %L $$, tests.v('g_pub')), 'permission denied');
update games set title = 'Padel doubles (edited)' where id = tests.v('g_pub');
select tests.eq((select title from games where id = tests.v('g_pub')), 'Padel doubles (edited)', 'host can edit descriptive fields');
select tests.login('erin');
update games set title = 'hijack' where id = tests.v('g_pub');
select tests.eq((select title from games where id = tests.v('g_pub')), 'Padel doubles (edited)', 'participant cannot edit the game');

-- ───────────── 8. Statistics: only games that took place and that the user attended ─────────────
reset role;
-- Move two games into the past (setup only – clients can't change start times).
update games set starts_at = now() - interval '3 hours' where id in (tests.v('g_pub'), tests.v('g_priv'));
set role authenticated;
select tests.login('alice');
select tests.eq((user_stats(auth.uid())->>'played')::int, 2, 'ended games count before marking');
select complete_game(tests.v('g_pub'), array[tests.uid('alice')]);   -- erin did not show up
select cancel_game(tests.v('g_priv'));                                  -- (already started, cancel is the host's call)
select tests.eq((user_stats(auth.uid())->>'played')::int, 1, 'cancelled game does not count');
select tests.eq((user_stats(auth.uid())->>'minutes')::int, 90, 'minutes from played games');
select tests.eq((user_stats(auth.uid())->>'hosted')::int, 1, 'hosted count');
select tests.login('erin');
select tests.eq((user_stats(auth.uid())->>'played')::int, 0, 'no-show and cancelled games do not count');
select tests.login('bob');
select tests.eq((user_stats(auth.uid())->>'played')::int, 0, 'invites alone do not count');
select tests.eq((user_stats(tests.uid('alice'))->>'played')::int, 1, 'friend can view stats');
select tests.login('erin');
select tests.fails(format($$ select user_stats(%L) $$, tests.uid('alice')), 'stats_hidden');
-- Partner shows up once both actually played.
reset role;
update game_members set attended = true where game_id = tests.v('g_pub') and user_id = tests.uid('erin');
set role authenticated;
select tests.login('alice');
select tests.eq((user_stats(auth.uid())->'partners'->0->>'user_id')::uuid, tests.uid('erin'), 'partner listed after a game together');
select tests.eq((user_stats(auth.uid())->'by_sport'->0->>'sport'), 'padel', 'sport listed');
select tests.eq((user_stats(auth.uid())->'by_venue'->0->>'facility_id')::uuid, '20000000-0000-0000-0000-000000000001'::uuid, 'venue listed');

reset role;
\echo 'social_games.test.sql: all assertions passed'
