-- A class owner could add any player's id to their class, or change student_id on a row, straight through
-- PostgREST. Deleting a student's records trusts that row, so only the server may write it now.
-- Every app write already uses the service role (join route, level and roster name). Owners can still remove a row.
revoke insert, update on public.classroom_memberships from authenticated;
drop policy if exists merged_classroom_memberships_insert_public on public.classroom_memberships;
drop policy if exists "Teachers can add students to classrooms" on public.classroom_memberships;
drop policy if exists "Teachers can update classroom memberships" on public.classroom_memberships;
drop policy if exists "Users can update own membership" on public.classroom_memberships;
