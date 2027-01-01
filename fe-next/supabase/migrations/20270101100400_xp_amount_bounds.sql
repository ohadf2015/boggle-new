-- Awards made with a player's own session share a total per UTC day. Server calls are
-- unchanged. 10000 is the daily practice cap in lib/education/practiceXpLimits.ts; the
-- profile total also takes game XP, so it gets twice that.
SET LOCAL lock_timeout = '2s';

CREATE SCHEMA IF NOT EXISTS private;
REVOKE ALL ON SCHEMA private FROM PUBLIC;

CREATE TABLE IF NOT EXISTS public.session_xp_days (
  player_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  kind text NOT NULL,
  day date NOT NULL,
  total integer NOT NULL,
  PRIMARY KEY (player_id, kind)
);
ALTER TABLE public.session_xp_days ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.session_xp_days FROM PUBLIC, anon, authenticated;

-- The part of p_amount that still fits today. The upsert locks the player's row, so
-- parallel calls queue up.
CREATE OR REPLACE FUNCTION private.take_session_xp(p_player_id uuid, p_kind text, p_amount integer, p_cap integer)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $$
DECLARE
  v_today constant date := (now() AT TIME ZONE 'utc')::date;
  v_used integer;
  v_grant integer;
BEGIN
  IF auth.uid() IS NULL THEN
    RETURN p_amount;
  END IF;
  INSERT INTO public.session_xp_days AS d (player_id, kind, day, total)
  VALUES (p_player_id, p_kind, v_today, 0)
  ON CONFLICT (player_id, kind) DO UPDATE
    SET total = CASE WHEN d.day = v_today THEN d.total ELSE 0 END, day = v_today
  RETURNING total INTO v_used;
  v_grant := GREATEST(LEAST(COALESCE(p_amount, 0), p_cap - v_used), 0);
  UPDATE public.session_xp_days SET total = v_used + v_grant
   WHERE player_id = p_player_id AND kind = p_kind;
  RETURN v_grant;
END;
$$;
REVOKE ALL ON FUNCTION private.take_session_xp(uuid, text, integer, integer) FROM PUBLIC;

CREATE OR REPLACE FUNCTION public.increment_player_xp(p_player_id uuid, p_xp_amount integer)
RETURNS TABLE(new_total_xp bigint, new_lifetime_xp bigint, new_level integer, xp_granted integer)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  PERFORM public.assert_xp_target_is_caller(p_player_id);
  RETURN QUERY SELECT * FROM public.increment_player_xp_unchecked(p_player_id, private.take_session_xp(p_player_id, 'profile', p_xp_amount, 20000));
END;
$$;

CREATE OR REPLACE FUNCTION public.award_education_xp(p_student_id uuid, p_xp_amount integer, p_lesson_id uuid DEFAULT NULL::uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_amount integer;
BEGIN
  PERFORM public.assert_xp_target_is_caller(p_student_id);

  -- Same rule as lib/education/lessonAccess.ts, plus public lists and lessons already started.
  IF p_lesson_id IS NOT NULL AND (
    auth.uid() IS NULL
    OR EXISTS (
      SELECT 1 FROM vocabulary_lessons l
       WHERE l.id = p_lesson_id
         AND (l.is_public OR l.teacher_id = p_student_id OR EXISTS (
           SELECT 1 FROM classroom_memberships cm
            WHERE cm.student_id = p_student_id AND cm.classroom_id = l.classroom_id)))
    OR EXISTS (
      SELECT 1 FROM lesson_assignments la
        JOIN classroom_memberships cm ON cm.classroom_id = la.classroom_id
       WHERE la.lesson_id = p_lesson_id AND cm.student_id = p_student_id)
    OR EXISTS (
      SELECT 1 FROM student_lesson_progress sp
       WHERE sp.lesson_id = p_lesson_id AND sp.student_id = p_student_id)
  ) THEN
    v_amount := private.take_session_xp(p_student_id, 'lesson', p_xp_amount, 10000);
    INSERT INTO student_lesson_progress (
      student_id,
      lesson_id,
      total_xp,
      total_practice_sessions,
      last_practice_date
    )
    VALUES (
      p_student_id,
      p_lesson_id,
      v_amount,
      1,
      CURRENT_DATE
    )
    ON CONFLICT (student_id, lesson_id) DO UPDATE
    SET
      total_xp = student_lesson_progress.total_xp + v_amount,
      total_practice_sessions = student_lesson_progress.total_practice_sessions + 1,
      last_practice_date = CURRENT_DATE;
  END IF;
END;
$$;
REVOKE ALL ON FUNCTION public.award_education_xp(uuid, integer, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.award_education_xp(uuid, integer, uuid) TO authenticated, service_role;
