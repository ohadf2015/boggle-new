-- A returning guest gets their own class seat back instead of "that name is taken".
--
-- 2026-12-02: a whole class came back for its second lesson on school computers
-- that had wiped their browser sessions. Every student was a brand-new anonymous
-- account, and every name they typed was already held by their own seat from the
-- first lesson. Nine of them were refused as "name taken" inside two minutes and
-- joined as "<name> 2" (a second roster row, progress split in two); the rest gave
-- up. Dec 1-3: 27 name_taken refusals across 25 visits.
--
-- reclaim_classroom_seat() hands the OLD seat to the NEW guest account: the same
-- membership row (joined_at, level, roster name), and the class-scoped history that
-- hangs off it. It re-checks every safety rule itself, so a caller cannot widen them:
--
--   * both accounts are anonymous guests. A registered student signs in instead,
--     and a registered account's seat is never handed over;
--   * the new account was minted in the last 15 minutes and is not yet a member,
--     so only a student who is joining right now can take a seat;
--   * the old seat is a real seat (not a teacher's rehearsal) and has been idle
--     for 30 minutes: no play, no presence, no join. A classmate cannot take over
--     someone who is in the room; that student is refused exactly as before.
--     (The route also refuses anyone seated in the class's live game.)
--   * exactly one member of the class carries that name.
--
-- Account-level totals (profile XP, achievements) stay with the old account: they
-- are not per-class and the old account may belong to another class.

create or replace function public.reclaim_classroom_seat(
  p_classroom_id uuid,
  p_from_student uuid,
  p_to_student uuid
)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_name text;
  v_from_anon boolean;
  v_to_anon boolean;
  v_to_created timestamptz;
  v_last_active timestamptz;
  v_same_name integer;
  v_membership uuid;
begin
  if p_from_student is null or p_to_student is null or p_from_student = p_to_student then
    return false;
  end if;

  -- One reclaim per class at a time: two devices typing the same name must not both win.
  perform pg_advisory_xact_lock(hashtextextended('seat_reclaim:' || p_classroom_id::text, 0));

  select cm.id, p.display_name,
         greatest(cm.joined_at, p.last_seen_at, p.last_game_at)
    into v_membership, v_name, v_last_active
  from public.classroom_memberships cm
  join public.profiles p on p.id = cm.student_id
  where cm.classroom_id = p_classroom_id
    and cm.student_id = p_from_student
    and coalesce(cm.is_rehearsal, false) = false
  for update of cm;

  if v_membership is null or v_name is null or btrim(v_name) = '' then
    return false;
  end if;
  if v_last_active is not null and v_last_active > now() - interval '30 minutes' then
    return false;
  end if;

  select is_anonymous into v_from_anon from auth.users where id = p_from_student;
  select is_anonymous, created_at into v_to_anon, v_to_created from auth.users where id = p_to_student;
  if coalesce(v_from_anon, false) = false or coalesce(v_to_anon, false) = false then
    return false;
  end if;
  if v_to_created is null or v_to_created < now() - interval '15 minutes' then
    return false;
  end if;

  if exists (
    select 1 from public.classroom_memberships
    where classroom_id = p_classroom_id and student_id = p_to_student
  ) then
    return false;
  end if;

  select count(*) into v_same_name
  from public.classroom_memberships cm
  join public.profiles p on p.id = cm.student_id
  where cm.classroom_id = p_classroom_id
    and lower(regexp_replace(btrim(p.display_name), '\s+', ' ', 'g'))
      = lower(regexp_replace(btrim(v_name), '\s+', ' ', 'g'));
  if v_same_name <> 1 then
    return false;
  end if;

  -- The seat itself: same row, so joined_at, level and the teacher's roster name stay.
  update public.classroom_memberships set student_id = p_to_student where id = v_membership;

  -- The history this class shows for that seat.
  update public.practice_sessions
     set student_id = p_to_student
   where student_id = p_from_student and classroom_id = p_classroom_id;

  update public.student_lesson_progress slp
     set student_id = p_to_student
   where slp.student_id = p_from_student
     and slp.lesson_id in (
       select lesson_id from public.lesson_assignments where classroom_id = p_classroom_id
       union
       select id from public.vocabulary_lessons where classroom_id = p_classroom_id
     )
     and not exists (
       select 1 from public.student_lesson_progress t
       where t.student_id = p_to_student and t.lesson_id = slp.lesson_id
     );

  update public.classroom_rematch_requests r
     set student_id = p_to_student
   where r.student_id = p_from_student and r.classroom_id = p_classroom_id
     and not exists (
       select 1 from public.classroom_rematch_requests t
       where t.classroom_id = p_classroom_id and t.student_id = p_to_student and t.request_date = r.request_date
     );

  update public.class_round_ratings r
     set student_id = p_to_student
   where r.student_id = p_from_student and r.classroom_id = p_classroom_id
     and not exists (
       select 1 from public.class_round_ratings t
       where t.student_id = p_to_student and t.game_code = r.game_code
     );

  update public.leaderboard_snapshots s
     set student_id = p_to_student
   where s.student_id = p_from_student and s.classroom_id = p_classroom_id
     and not exists (
       select 1 from public.leaderboard_snapshots t
       where t.classroom_id = p_classroom_id and t.student_id = p_to_student
         and t.snapshot_date = s.snapshot_date and t.time_scope = s.time_scope
     );

  update public.classroom_chest_rewards c
     set user_id = p_to_student
   where c.user_id = p_from_student
     and c.game_code in (select game_code from public.classroom_rounds where classroom_id = p_classroom_id)
     and not exists (
       select 1 from public.classroom_chest_rewards t
       where t.game_code = c.game_code and t.round_id is not distinct from c.round_id and t.user_id = p_to_student
     );

  -- The roster, the board and the standings all read display_name: keep it exactly as it was.
  update public.profiles set display_name = v_name where id = p_to_student;

  return true;
end;
$$;

revoke all on function public.reclaim_classroom_seat(uuid, uuid, uuid) from public, anon, authenticated;
grant execute on function public.reclaim_classroom_seat(uuid, uuid, uuid) to service_role;
