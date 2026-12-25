-- A deleted teacher's name and email stayed on their Pro grant, and a deleted player's on their feedback.
-- Production also has checks this repo never recorded: a custom puzzle or attempt needs a player or a guest
-- fingerprint, so clearing the player alone refused the whole delete.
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
      ('custom_puzzles', 'creator_id', 'update %I set creator_id = null, creator_display_name = '''', creator_guest_fingerprint = coalesce(creator_guest_fingerprint, ''deleted'') where %I = $1'),
      ('custom_puzzle_attempts', 'player_id', 'delete from %I where %I = $1'),
      ('community_board_plays', 'player_id', 'delete from %I where %I = $1'),
      ('score_challenge_attempts', 'player_id', 'delete from %I where %I = $1'),
      ('pending_email_gifts', 'delivered_to', 'delete from %I where %I = $1'),
      ('score_challenges', 'creator_id', 'update %I set creator_username = ''Deleted Player'' where %I = $1'),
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

-- Clearing a guest's puzzles here failed on the same checks; deleting the account does all of it.
create or replace function public.erase_class_student(p_classroom_id uuid, p_teacher_id uuid, p_student_id uuid)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_guest boolean;
  v_elsewhere boolean;
begin
  -- Same lock as reclaim_classroom_seat: a seat cannot change hands halfway through.
  perform pg_advisory_xact_lock(hashtextextended('seat_reclaim:' || p_classroom_id::text, 0));

  if p_student_id = p_teacher_id
     or not exists (select 1 from public.classrooms where id = p_classroom_id and teacher_id = p_teacher_id)
     or not exists (select 1 from public.classroom_memberships where classroom_id = p_classroom_id and student_id = p_student_id)
  then
    return 'not_found';
  end if;

  select coalesce(is_anonymous, false) into v_guest from auth.users where id = p_student_id;
  v_elsewhere := exists (select 1 from public.classroom_memberships where student_id = p_student_id and classroom_id <> p_classroom_id)
              or exists (select 1 from public.classrooms where teacher_id = p_student_id);

  delete from public.practice_sessions
   where student_id = p_student_id
     and (classroom_id = p_classroom_id
       or (classroom_id is null and lesson_id in (select lesson_id from public.lesson_assignments where classroom_id = p_classroom_id
                                                  union select id from public.vocabulary_lessons where classroom_id = p_classroom_id)));
  delete from public.student_lesson_progress
   where student_id = p_student_id
     and lesson_id in (select lesson_id from public.lesson_assignments where classroom_id = p_classroom_id
                       union select id from public.vocabulary_lessons where classroom_id = p_classroom_id);
  delete from public.word_review_state
   where student_id = p_student_id
     and lesson_id in (select lesson_id from public.lesson_assignments where classroom_id = p_classroom_id
                       union select id from public.vocabulary_lessons where classroom_id = p_classroom_id);
  delete from public.student_duels where classroom_id = p_classroom_id and p_student_id in (challenger_id, opponent_id);
  delete from public.classroom_rematch_requests where classroom_id = p_classroom_id and student_id = p_student_id;
  delete from public.class_round_ratings where classroom_id = p_classroom_id and student_id = p_student_id;
  delete from public.leaderboard_snapshots where classroom_id = p_classroom_id and student_id = p_student_id;
  delete from public.classroom_chest_rewards
   where user_id = p_student_id
     and game_code in (select game_code from public.classroom_rounds where classroom_id = p_classroom_id);

  -- The live-room copy keeps the display name after the game is over.
  update public.classroom_live_rooms r
     set roster = coalesce((select jsonb_agg(e) from jsonb_array_elements(r.roster) e where e->>'userId' is distinct from p_student_id::text), '[]'::jsonb)
   where r.classroom_id = p_classroom_id and jsonb_typeof(r.roster) = 'array' and r.roster @> jsonb_build_array(jsonb_build_object('userId', p_student_id::text));

  if v_guest and not v_elsewhere then
    -- scrub_deleted_account clears the rest. The membership stays until then, so a failed delete can be tried again.
    return 'account';
  end if;

  delete from public.classroom_memberships where classroom_id = p_classroom_id and student_id = p_student_id;
  return 'class';
end;
$$;

revoke all on function public.erase_class_student(uuid, uuid, uuid) from public, anon, authenticated;
grant execute on function public.erase_class_student(uuid, uuid, uuid) to service_role;

-- Production has tables this repo's migrations never created, so check the live schema: stop here, changing
-- nothing, if any table can still refuse a delete or keep a name.
do $$
declare
  v_bad text;
  v_all text := '';
begin
  select string_agg(format('%s.%s', c.conrelid::regclass, a.attname), ', ') into v_bad
  from pg_constraint c
  join pg_attribute a on a.attrelid = c.conrelid and a.attnum = c.conkey[1]
  where c.contype = 'f' and c.confrelid in ('auth.users'::regclass, 'public.profiles'::regclass)
    and c.connamespace = 'public'::regnamespace
    and (c.confdeltype in ('a', 'r') or (c.confdeltype = 'n' and a.attnotnull));
  v_all := v_all || coalesce(' | still blocks deleting an account: ' || v_bad, '');

  select string_agg(format('%s.%s %s', c.conrelid::regclass, k.conname, pg_get_constraintdef(k.oid)), ', ') into v_bad
  from pg_constraint c
  join pg_constraint k on k.conrelid = c.conrelid and k.contype = 'c' and c.conkey[1] = any (k.conkey)
  where c.contype = 'f' and c.confdeltype = 'n' and c.connamespace = 'public'::regnamespace
    and c.confrelid in ('auth.users'::regclass, 'public.profiles'::regclass)
    and pg_get_constraintdef(k.oid) ilike '%is not null%'
    and c.conrelid::regclass::text not in ('buzz_challenge_requests', 'connections_ugc_puzzles', 'game_sessions', 'user_notifications', 'miss_gap_homework_runs', 'custom_puzzles', 'custom_puzzle_attempts');
  v_all := v_all || coalesce(' | check refuses a missing player: ' || v_bad, '');

  select string_agg(distinct format('%s.%s', c.conrelid::regclass, n.attname), ', ') into v_bad
  from pg_constraint c
  join pg_attribute n on n.attrelid = c.conrelid and not n.attisdropped and n.attnum > 0
    and n.attname ~ '(^|_)(email|username|display_name|full_name|player_name|student_name|guest_name)$'
  where c.contype = 'f' and c.confdeltype = 'n' and c.connamespace = 'public'::regnamespace
    and c.confrelid in ('auth.users'::regclass, 'public.profiles'::regclass)
    -- profiles: referred_by points at someone else. The delete route clears the teacher_access_ tables by email.
    and c.conrelid::regclass::text not in ('profiles', 'teacher_access_requests', 'teacher_access_allowlist', 'season_leaderboards', 'teacher_pro_grants',
      'feedback_reports', 'community_boards', 'community_board_plays', 'custom_puzzles', 'custom_puzzle_attempts',
      'score_challenges', 'score_challenge_attempts', 'pending_email_gifts', 'connections_ugc_puzzles', 'miss_gap_homework_runs');
  v_all := v_all || coalesce(' | keeps a name after the account is deleted: ' || v_bad, '');

  select string_agg(format('%s.%s %s', k.conrelid::regclass, k.conname, pg_get_constraintdef(k.oid)), ', ') into v_bad
  from pg_constraint k
  join pg_attribute n on n.attrelid = k.conrelid and n.attnum = any (k.conkey)
  where k.contype in ('c', 'u') and k.connamespace = 'public'::regnamespace
    and (k.conrelid::regclass::text, n.attname) in (('community_boards', 'creator_display_name'), ('custom_puzzles', 'creator_display_name'),
      ('custom_puzzles', 'creator_guest_fingerprint'), ('connections_ugc_puzzles', 'creator_display_name'), ('connections_ugc_puzzles', 'creator_guest_fingerprint'),
      ('score_challenges', 'creator_username'), ('teacher_pro_grants', 'email'), ('feedback_reports', 'email'), ('feedback_reports', 'username'))
    and k.conname not in ('creator_identity_check', 'connections_ugc_creator', 'connections_ugc_puzzle_fp_len');
  v_all := v_all || coalesce(' | rule on a column the trigger blanks: ' || v_bad, '');

  -- Guest sign-in is younger than 12 months, so a guest listed today means the idle rule is wrong.
  if now() < '2027-06-01' and exists (select 1 from public.idle_guest_accounts(1)) then
    v_all := v_all || ' | idle_guest_accounts() lists a guest already';
  end if;
  if v_all <> '' then raise exception 'live schema: %', v_all; end if;
end $$;
