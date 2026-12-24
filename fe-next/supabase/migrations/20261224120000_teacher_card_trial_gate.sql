-- New teachers start Teacher Pro with a card (7 free days, then $9 a month) before their
-- first class. Teachers from before this migration were promised a free plan with no card
-- and no time limit, so they keep it: one row each here, written once, below.
--
-- The app reads the same table (lib/education/teacherPlanAccessServer.ts). While it does not
-- exist the app lets everyone through, so the gate starts when this migration runs.
--
-- To end the free plan for those teachers later, give them a date; nothing else changes:
--   update public.teacher_free_plan_keepers set ends_at = '2027-02-01' where ends_at is null;
-- To turn the whole gate off, add every teacher again:
--   insert into public.teacher_free_plan_keepers (user_id)
--   select id from public.profiles where user_role = 'teacher' on conflict do nothing;

create table if not exists public.teacher_free_plan_keepers (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  -- null = no end date
  ends_at timestamptz
);

alter table public.teacher_free_plan_keepers enable row level security;
revoke all on public.teacher_free_plan_keepers from public, anon, authenticated;
grant select, insert, update, delete on public.teacher_free_plan_keepers to service_role;

insert into public.teacher_free_plan_keepers (user_id)
select p.id
from public.profiles p
join auth.users u on u.id = p.id
where p.user_role in ('teacher', 'admin')
   or p.is_admin is true
   or exists (select 1 from public.classrooms c where c.teacher_id = p.id)
on conflict (user_id) do nothing;

-- The app's rule (teacherPlanRule.ts) for the triggers below.
create or replace function public.teacher_may_run_class(p_teacher uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.teacher_has_pro_for_caps(p_teacher)
    or exists (
      select 1 from public.teacher_free_plan_keepers k
      where k.user_id = p_teacher and (k.ends_at is null or k.ends_at > now())
    )
    or exists (
      select 1 from public.profiles p where p.id = p_teacher and p.is_admin is true
    );
$$;

revoke all on function public.teacher_may_run_class(uuid) from public, anon, authenticated;
grant execute on function public.teacher_may_run_class(uuid) to service_role;

-- Same caps as before for teachers who keep the free plan. The refusal keeps the old code, so
-- an app version from before this change shows its trial offer, not a crash; the new app reads
-- `cardRequired` from the detail.
create or replace function public.enforce_free_classroom_cap()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_class_limit constant integer := 3;
  v_count integer;
begin
  perform pg_advisory_xact_lock(hashtextextended('classroom_cap:' || new.teacher_id::text, 0));
  if public.teacher_has_pro_for_caps(new.teacher_id) then
    return new;
  end if;
  select count(*) into v_count from public.classrooms where teacher_id = new.teacher_id;
  if not public.teacher_may_run_class(new.teacher_id) then
    raise exception 'CLASS_LIMIT_REACHED'
      using detail = json_build_object('currentCount', v_count, 'limit', 0, 'cardRequired', true)::text;
  end if;
  if v_count >= v_class_limit then
    raise exception 'CLASS_LIMIT_REACHED'
      using detail = json_build_object('currentCount', v_count, 'limit', v_class_limit)::text;
  end if;
  return new;
end;
$$;

revoke all on function public.enforce_free_classroom_cap() from public, anon, authenticated;

create or replace function public.enforce_free_assignment_cap()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_assignment_limit constant integer := 3;
  v_teacher uuid;
  v_count integer;
begin
  select teacher_id into v_teacher from public.classrooms where id = new.classroom_id;
  if v_teacher is null then
    return new;
  end if;
  perform pg_advisory_xact_lock(hashtextextended('assignment_cap:' || new.classroom_id::text, 0));
  if exists (
    select 1 from public.lesson_assignments
    where classroom_id = new.classroom_id and lesson_id = new.lesson_id
  ) then
    return new;
  end if;
  if public.teacher_has_pro_for_caps(v_teacher) then
    return new;
  end if;
  select count(*) into v_count
  from public.lesson_assignments
  where classroom_id = new.classroom_id;
  if not public.teacher_may_run_class(v_teacher) then
    raise exception 'ASSIGNMENT_LIMIT_REACHED'
      using detail = json_build_object('currentCount', v_count, 'limit', 0, 'cardRequired', true)::text;
  end if;
  if v_count >= v_assignment_limit then
    raise exception 'ASSIGNMENT_LIMIT_REACHED'
      using detail = json_build_object('currentCount', v_count, 'limit', v_assignment_limit)::text;
  end if;
  return new;
end;
$$;

revoke all on function public.enforce_free_assignment_cap() from public, anon, authenticated;

-- The "you will be charged tomorrow" email goes out in the last 24 hours before the charge.
-- A once-a-day run could miss that window's start by most of a day, so it runs every hour;
-- the subscription_events ledger still sends each teacher one notice.
do $$
declare
  v_job bigint;
begin
  -- Its own IF: without pg_cron (a local database) the cron schema cannot even be named.
  if exists (select 1 from pg_extension where extname = 'pg_cron') then
    select jobid into v_job from cron.job where jobname = 'teacher-polar-trial-day10';
    if v_job is not null then
      perform cron.alter_job(job_id := v_job, schedule := '45 * * * *');
    end if;
  end if;
end;
$$;
