-- A deleted teacher's name and email stayed on their Pro grant, and a deleted player's on their feedback.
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
      ('connections_ugc_puzzles', 'creator_id', 'update %I set creator_id = null, creator_display_name = '''', creator_guest_fingerprint = coalesce(creator_guest_fingerprint, ''deleted'') where %I = $1'),
      -- The grant row records a paid or gifted year, and refunds look it up by order, so only the person goes.
      ('teacher_pro_grants', 'user_id', 'update %I set email = ''deleted'', full_name = null, note = null where %I = $1'),
      ('feedback_reports', 'user_id', 'update %I set username = null, email = null where %I = $1')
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

-- Production has tables this repo's migrations never created, so check the live schema: stop here, changing
-- nothing, if any table can still refuse a delete or keep a name.
do $$
declare
  v_bad text;
begin
  select string_agg(format('%s.%s', c.conrelid::regclass, a.attname), ', ') into v_bad
  from pg_constraint c
  join pg_attribute a on a.attrelid = c.conrelid and a.attnum = c.conkey[1]
  where c.contype = 'f' and c.confrelid in ('auth.users'::regclass, 'public.profiles'::regclass)
    and c.connamespace = 'public'::regnamespace
    and (c.confdeltype in ('a', 'r') or (c.confdeltype = 'n' and a.attnotnull));
  if v_bad is not null then raise exception 'still blocks deleting an account: %', v_bad; end if;

  select string_agg(format('%s.%s', c.conrelid::regclass, k.conname), ', ') into v_bad
  from pg_constraint c
  join pg_constraint k on k.conrelid = c.conrelid and k.contype = 'c' and c.conkey[1] = any (k.conkey)
  where c.contype = 'f' and c.confdeltype = 'n' and c.connamespace = 'public'::regnamespace
    and c.confrelid in ('auth.users'::regclass, 'public.profiles'::regclass)
    and pg_get_constraintdef(k.oid) ilike '%is not null%'
    and c.conrelid::regclass::text not in ('buzz_challenge_requests', 'connections_ugc_puzzles', 'game_sessions', 'user_notifications', 'miss_gap_homework_runs');
  if v_bad is not null then raise exception 'check constraint refuses a missing player: %', v_bad; end if;

  select string_agg(distinct format('%s.%s', c.conrelid::regclass, n.attname), ', ') into v_bad
  from pg_constraint c
  join pg_attribute n on n.attrelid = c.conrelid and not n.attisdropped and n.attnum > 0
    and n.attname ~ '(^|_)(email|username|display_name|full_name|player_name|student_name|guest_name)$'
  where c.contype = 'f' and c.confdeltype = 'n' and c.connamespace = 'public'::regnamespace
    and c.confrelid in ('auth.users'::regclass, 'public.profiles'::regclass)
    -- profiles: referred_by points at someone else. The delete route clears the teacher_access_ tables by email.
    and c.conrelid::regclass::text not in ('profiles', 'teacher_access_requests', 'teacher_access_allowlist', 'season_leaderboards', 'teacher_pro_grants',
      'feedback_reports', 'community_boards', 'custom_puzzles', 'connections_ugc_puzzles', 'miss_gap_homework_runs');
  if v_bad is not null then raise exception 'keeps a name after the account is deleted: %', v_bad; end if;

  -- Guest sign-in is younger than 12 months, so a guest listed today means the idle rule is wrong.
  if now() < '2027-06-01' and exists (select 1 from public.idle_guest_accounts(1)) then
    raise exception 'idle_guest_accounts() lists a guest already';
  end if;
end $$;
