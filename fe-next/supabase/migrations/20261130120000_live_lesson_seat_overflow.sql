-- A live lesson is never where the free roster cap turns a student away.
--
-- 2026-11-30: a free teacher's roster reached 50 on its third lesson (every row an
-- anonymous guest; most returning students come back on a new guest account), and
-- 29 students in the room were refused as "full". The join route now admits a
-- seatless student while the class has a live game, up to twice the free cap, and
-- writes that row through join_classroom_live_overflow(), the one path that may
-- pass the cap. Direct inserts still stop at 50 exactly as before.
--
-- The overflow flag is a transaction-local setting only this service-role function
-- sets; PostgREST never exposes set_config, so no client can raise it. Ceiling
-- mirrors LIVE_LESSON_ROSTER_CEILING in lib/education/liveLessonSeats.ts.

create or replace function public.enforce_free_student_cap()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_student_limit constant integer := 50;
  v_live_ceiling constant integer := 100;
  v_teacher uuid;
  v_count integer;
begin
  select teacher_id into v_teacher from public.classrooms where id = new.classroom_id;
  if v_teacher is null or new.student_id = v_teacher then
    return new;
  end if;
  perform pg_advisory_xact_lock(hashtextextended('student_cap:' || new.classroom_id::text, 0));
  if public.teacher_has_pro_for_caps(v_teacher) then
    return new;
  end if;
  select count(*) into v_count
  from public.classroom_memberships
  where classroom_id = new.classroom_id and student_id <> v_teacher;
  if v_count >= v_student_limit then
    if coalesce(current_setting('lexiclash.live_lesson_overflow', true), '') = 'on'
       and v_count < v_live_ceiling then
      return new;
    end if;
    raise exception 'STUDENT_LIMIT_REACHED'
      using detail = json_build_object('currentCount', v_count, 'limit', v_student_limit)::text;
  end if;
  return new;
end;
$$;

revoke all on function public.enforce_free_student_cap() from public, anon, authenticated;

create or replace function public.join_classroom_live_overflow(
  p_classroom_id uuid,
  p_student_id uuid,
  p_is_rehearsal boolean default false
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  perform set_config('lexiclash.live_lesson_overflow', 'on', true);
  insert into public.classroom_memberships (classroom_id, student_id, is_rehearsal)
  values (p_classroom_id, p_student_id, coalesce(p_is_rehearsal, false));
  perform set_config('lexiclash.live_lesson_overflow', 'off', true);
end;
$$;

revoke all on function public.join_classroom_live_overflow(uuid, uuid, boolean) from public, anon, authenticated;
grant execute on function public.join_classroom_live_overflow(uuid, uuid, boolean) to service_role;
