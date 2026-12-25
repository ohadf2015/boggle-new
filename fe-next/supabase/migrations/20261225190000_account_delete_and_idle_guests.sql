-- Deleting an account failed for anyone with a community board, custom puzzle, word pack, ranked match or
-- duel win: those tables reference the account with no ON DELETE action. Other tables let the row go but
-- kept the player's name on it. Both are fixed here, for "Delete account", the teacher's class erase and
-- the daily job that removes guest accounts nobody has used for 12 months.
set lock_timeout = '10s';

do $$
declare
  r record;
  -- The row is the player's own activity, so it goes with the account. Everything else stays without them.
  v_own constant text[] := array['community_board_plays', 'community_board_ratings', 'custom_puzzle_attempts',
    'ugc_pack_plays', 'ugc_pack_upvotes', 'ugc_word_packs', 'ranked_matches'];
begin
  -- A moderation log outlives the admin who wrote it.
  if to_regclass('public.moderation_actions') is not null then
    alter table public.moderation_actions alter column admin_id drop not null;
  end if;

  for r in
    select c.conname, c.conrelid::regclass as tbl, cl.relname, a.attname, a.attnotnull, c.confrelid::regclass as ref
    from pg_constraint c
    join pg_class cl on cl.oid = c.conrelid
    join pg_namespace n on n.oid = cl.relnamespace and n.nspname = 'public'
    join pg_attribute a on a.attrelid = c.conrelid and a.attnum = c.conkey[1]
    where c.contype = 'f' and c.confdeltype = 'a' and array_length(c.conkey, 1) = 1
      and c.confrelid in ('auth.users'::regclass, 'public.profiles'::regclass)
  loop
    if r.attnotnull and r.relname <> all (v_own) then
      raise warning '%.% still blocks deleting an account', r.relname, r.attname;
      continue;
    end if;
    execute format('alter table %s drop constraint %I, add constraint %I foreign key (%I) references %s(id) on delete %s',
      r.tbl, r.conname, r.conname, r.attname, r.ref,
      case when r.relname = any (v_own) then 'cascade' else 'set null' end);
  end loop;
end $$;

-- Runs before any foreign key action, while the rows can still be found by the player's id.
create or replace function public.scrub_deleted_account()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  r record;
begin
  -- Column checks, because a missing column here would block every account delete.
  for r in
    select * from (values
      ('miss_gap_homework_runs', 'player_id', 'delete from %I where %I = $1'),
      ('game_sessions', 'user_id', 'delete from %I where %I = $1'),
      ('user_notifications', 'sender_id', 'delete from %I where %I = $1'),
      ('buzz_challenge_requests', 'player_id', 'delete from %I where %I = $1'),
      ('community_boards', 'creator_id', 'update %I set creator_id = null, creator_display_name = '''', creator_avatar = null where %I = $1'),
      ('custom_puzzles', 'creator_id', 'update %I set creator_id = null, creator_display_name = '''' where %I = $1'),
      ('connections_ugc_puzzles', 'creator_id', 'update %I set creator_id = null, creator_display_name = '''', creator_guest_fingerprint = coalesce(creator_guest_fingerprint, ''deleted'') where %I = $1')
    ) as x(tbl, col, stmt)
    where exists (select 1 from information_schema.columns c
                   where c.table_schema = 'public' and c.table_name = x.tbl and c.column_name = x.col)
  loop
    execute format(r.stmt, r.tbl, r.col) using old.id;
  end loop;

  update public.classroom_live_rooms
     set roster = coalesce((select jsonb_agg(e) from jsonb_array_elements(roster) e where e->>'userId' is distinct from old.id::text), '[]'::jsonb)
   where jsonb_typeof(roster) = 'array' and roster @> jsonb_build_array(jsonb_build_object('userId', old.id::text));

  return old;
end;
$$;
revoke all on function public.scrub_deleted_account() from public, anon, authenticated;

drop trigger if exists scrub_deleted_account on auth.users;
create trigger scrub_deleted_account before delete on auth.users
  for each row execute function public.scrub_deleted_account();

-- Guest accounts with no sign of use for 12 months. Every clock counts, because no single one is written on
-- every path. A guest who owns a class is never listed: deleting them would take the students' records too.
create or replace function public.idle_guest_accounts(p_limit integer default 200)
returns table (user_id uuid)
language sql
stable
security definer
set search_path = public
as $$
  select u.id
  from auth.users u
  left join public.profiles p on p.id = u.id
  where u.is_anonymous
    and u.created_at < now() - interval '12 months'
    and coalesce(u.last_sign_in_at, u.created_at) < now() - interval '12 months'
    and coalesce(p.last_seen_at, u.created_at) < now() - interval '12 months'
    and coalesce(p.last_game_at, u.created_at) < now() - interval '12 months'
    and not exists (select 1 from auth.sessions s where s.user_id = u.id
                     and greatest(s.created_at, s.updated_at, s.refreshed_at at time zone 'utc') >= now() - interval '12 months')
    and not exists (select 1 from public.classroom_memberships m where m.student_id = u.id and m.joined_at >= now() - interval '12 months')
    and not exists (select 1 from public.practice_sessions s where s.student_id = u.id and s.started_at >= now() - interval '12 months')
    and not exists (select 1 from public.classrooms c where c.teacher_id = u.id)
  order by u.created_at
  limit least(greatest(p_limit, 0), 1000);
$$;
revoke all on function public.idle_guest_accounts(integer) from public, anon, authenticated;
grant execute on function public.idle_guest_accounts(integer) to service_role;

reset lock_timeout;
