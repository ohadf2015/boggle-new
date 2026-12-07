-- Idle anonymous guest seats no longer fill the free roster cap.
--
-- 2026-12-07: every active class is anonymous guests, and each lesson adds most
-- of the class again as new rows. roster_name is null, so a name match has
-- nothing to reclaim against. A 25-student class showed 59 seats and tripped
-- the 50 cap. A seat still counts when it is a rehearsal or a registered
-- student. An anonymous guest counts only if they joined or played in the
-- last 14 days. Never-played guests older than that do not.
--
-- The live-lesson overflow (ceiling 100) is unchanged. Direct inserts still
-- stop at the free cap; only the count of seats that fill it changed.

create or replace function public.free_cap_seat_counts(
  p_is_rehearsal boolean,
  p_is_anonymous boolean,
  p_joined_at timestamptz,
  p_last_game_at timestamptz
) returns boolean
language sql
stable
as $$
  select coalesce(p_is_rehearsal, false)
    or coalesce(p_is_anonymous, false) = false
    or p_joined_at > now() - interval '14 days'
    or p_last_game_at > now() - interval '14 days';
$$;

revoke all on function public.free_cap_seat_counts(boolean, boolean, timestamptz, timestamptz) from public, anon, authenticated;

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
  from public.classroom_memberships cm
  left join public.profiles p on p.id = cm.student_id
  left join auth.users u on u.id = cm.student_id
  where cm.classroom_id = new.classroom_id
    and cm.student_id <> v_teacher
    and public.free_cap_seat_counts(cm.is_rehearsal, u.is_anonymous, cm.joined_at, p.last_game_at);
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

-- Same predicate as the trigger, for the join route. Service role only.
create or replace function public.count_free_cap_seats(p_classroom_id uuid)
returns integer
language sql
security definer
set search_path = public
as $$
  select count(*)::integer
  from public.classroom_memberships cm
  join public.classrooms c on c.id = cm.classroom_id
  left join public.profiles p on p.id = cm.student_id
  left join auth.users u on u.id = cm.student_id
  where cm.classroom_id = p_classroom_id
    and cm.student_id <> c.teacher_id
    and public.free_cap_seat_counts(cm.is_rehearsal, u.is_anonymous, cm.joined_at, p.last_game_at);
$$;

revoke all on function public.count_free_cap_seats(uuid) from public, anon, authenticated;
grant execute on function public.count_free_cap_seats(uuid) to service_role;

-- Meter count: rehearsal seats stay off the number the teacher sees, matching
-- getClassrooms. The teacher may only read their own classes.
create or replace function public.active_student_counts(p_classroom_ids uuid[])
returns table(classroom_id uuid, active_count integer)
language sql
security definer
set search_path = public
as $$
  select c.id,
    (
      select count(*)::integer
      from public.classroom_memberships cm
      left join public.profiles p on p.id = cm.student_id
      left join auth.users u on u.id = cm.student_id
      where cm.classroom_id = c.id
        and cm.student_id <> c.teacher_id
        and coalesce(cm.is_rehearsal, false) = false
        and public.free_cap_seat_counts(false, u.is_anonymous, cm.joined_at, p.last_game_at)
    )
  from public.classrooms c
  where c.id = any(p_classroom_ids)
    and (c.teacher_id = auth.uid() or auth.role() = 'service_role');
$$;

revoke all on function public.active_student_counts(uuid[]) from public, anon;
grant execute on function public.active_student_counts(uuid[]) to authenticated, service_role;
