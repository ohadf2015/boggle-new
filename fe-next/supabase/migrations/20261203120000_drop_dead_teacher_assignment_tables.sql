-- teacher_assignments and assignment_completions were created by
-- 20260215100000_assignment_tracking.sql (Phase 42) as a new assignment schema,
-- but the Phase 42 implementation writes the pre-existing lesson_assignments
-- table (migration 056) via lib/supabase/education/assignments.ts
-- createAssignment — every caller (AssignmentCreator, createLessonWithAssignment,
-- createLessonFromPack, createWordGoalAssignment, the starter templates) routes
-- through it. No code path has ever inserted into teacher_assignments (0 rows
-- ever in prod), and assignment_completions' RLS joins teacher_assignments, so
-- nothing could ever write it either. The one reader that existed — the admin
-- teacher-funnel counter — already reads lesson_assignments.
--
-- lesson_assignments is the single assignment store; these two tables are dead
-- schema that every later assignment migration kept carrying (20260905140000,
-- 20260905180000, 20261010180000 all alter both tables). Drop them.
-- Idempotent, and rows (if any appear out-of-band) are kept in a locked backup,
-- same pattern as 20261107120000_drop_wordfall_tables.sql.
DO $$
BEGIN
  IF to_regclass('public.teacher_assignment_drop_backup_20261203') IS NULL
     AND to_regclass('public.teacher_assignments') IS NOT NULL
     AND to_regclass('public.assignment_completions') IS NOT NULL THEN
    EXECUTE $sql$
      CREATE TABLE public.teacher_assignment_drop_backup_20261203 AS
        SELECT 'teacher_assignments'::text AS source, to_jsonb(t.*) AS row FROM public.teacher_assignments t
        UNION ALL SELECT 'assignment_completions', to_jsonb(t.*) FROM public.assignment_completions t
    $sql$;
  END IF;
  IF to_regclass('public.teacher_assignment_drop_backup_20261203') IS NOT NULL THEN
    ALTER TABLE public.teacher_assignment_drop_backup_20261203 ENABLE ROW LEVEL SECURITY;
    REVOKE ALL ON public.teacher_assignment_drop_backup_20261203 FROM anon, authenticated;
  END IF;
END
$$;

-- assignment_completions holds the FK to teacher_assignments, so it goes first.
DROP TABLE IF EXISTS public.assignment_completions;
DROP TABLE IF EXISTS public.teacher_assignments;
DROP FUNCTION IF EXISTS public.update_teacher_assignment_updated_at();
