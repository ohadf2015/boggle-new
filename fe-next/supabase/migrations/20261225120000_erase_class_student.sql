-- A teacher deletes one student's records from one class, for good.
-- One transaction: either every row goes and the caller learns whether the account may go too, or nothing changes.
-- Returns 'account' when the student is a guest nobody else holds (the caller deletes the auth user, which
-- cascades to profile, practice and membership), 'class' when only this class's rows were removed,
-- 'not_found' when the student is not on this class's list.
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
    -- Homework rows keep the typed name with player_id set to null when an account goes.
    delete from public.miss_gap_homework_runs where player_id = p_student_id;
    -- These reference auth.users with no ON DELETE action, so one row would block deleting the account.
    delete from public.community_board_plays where player_id = p_student_id;
    delete from public.community_board_ratings where player_id = p_student_id;
    delete from public.custom_puzzle_attempts where player_id = p_student_id;
    delete from public.ugc_pack_plays where player_id = p_student_id;
    delete from public.ugc_pack_upvotes where player_id = p_student_id;
    update public.community_board_reports set reporter_id = null where reporter_id = p_student_id;
    update public.ugc_pack_reports set reporter_id = null where reporter_id = p_student_id;
    update public.community_boards set creator_id = null, creator_display_name = '' where creator_id = p_student_id;
    update public.custom_puzzles set creator_id = null, creator_display_name = '' where creator_id = p_student_id;
    -- The membership stays until the account is deleted, so a failed delete can be tried again.
    return 'account';
  end if;

  delete from public.classroom_memberships where classroom_id = p_classroom_id and student_id = p_student_id;
  return 'class';
end;
$$;

revoke all on function public.erase_class_student(uuid, uuid, uuid) from public, anon, authenticated;
grant execute on function public.erase_class_student(uuid, uuid, uuid) to service_role;

-- season_leaderboards has no display_name in any migration, so the old body raised 42703 on every
-- profile delete. Scrub the column only where it exists.
create or replace function public.anonymize_season_leaderboards_on_profile_delete()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.season_leaderboards set username = 'Deleted Player' where player_id = old.id;
  if exists (select 1 from information_schema.columns
              where table_schema = 'public' and table_name = 'season_leaderboards' and column_name = 'display_name') then
    execute 'update public.season_leaderboards set display_name = null where player_id = $1' using old.id;
  end if;
  return old;
end;
$$;
revoke execute on function public.anonymize_season_leaderboards_on_profile_delete() from public, anon, authenticated;
grant execute on function public.anonymize_season_leaderboards_on_profile_delete() to service_role;
