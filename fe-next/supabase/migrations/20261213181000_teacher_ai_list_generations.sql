-- "Make a list with AI": one row per generation, so the free monthly allowance and the daily
-- ceiling are counted on the server. A row is reserved ('pending') before the model call and
-- marked 'done' after, or deleted when nothing is kept. Teachers read their own rows; only the
-- API (service role) writes. Not in the realtime publication.

CREATE TABLE IF NOT EXISTS public.teacher_ai_list_generations (
  id         uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  teacher_id uuid        NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  language   text        NOT NULL CHECK (language IN ('en', 'he', 'sv', 'ja', 'es', 'ru')),
  status     text        NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'done')),
  word_count integer     CHECK (word_count IS NULL OR word_count > 0)
);
CREATE INDEX IF NOT EXISTS teacher_ai_list_generations_teacher_month
  ON public.teacher_ai_list_generations (teacher_id, created_at);

ALTER TABLE public.teacher_ai_list_generations ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.teacher_ai_list_generations FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.teacher_ai_list_generations TO authenticated;
GRANT ALL ON public.teacher_ai_list_generations TO service_role;
DROP POLICY IF EXISTS teacher_ai_list_generations_select_own ON public.teacher_ai_list_generations;
CREATE POLICY teacher_ai_list_generations_select_own ON public.teacher_ai_list_generations
  FOR SELECT TO authenticated USING ((select auth.uid()) = teacher_id);

-- One teacher at a time: the lock makes count-then-insert atomic, so parallel posts cannot spend
-- the same slot. p_limit NULL = no monthly limit (Pro); p_daily_cap applies to everyone.
CREATE OR REPLACE FUNCTION public.reserve_ai_list_generation(
  p_teacher uuid, p_language text, p_limit integer, p_daily_cap integer
) RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_month integer;
  v_today integer;
  v_id    uuid;
BEGIN
  PERFORM pg_advisory_xact_lock(hashtext(p_teacher::text));

  DELETE FROM public.teacher_ai_list_generations
   WHERE teacher_id = p_teacher AND status = 'pending' AND created_at < now() - interval '10 minutes';

  SELECT count(*) INTO v_month FROM public.teacher_ai_list_generations
   WHERE teacher_id = p_teacher
     AND created_at >= date_trunc('month', now() AT TIME ZONE 'UTC') AT TIME ZONE 'UTC';
  SELECT count(*) INTO v_today FROM public.teacher_ai_list_generations
   WHERE teacher_id = p_teacher
     AND created_at >= date_trunc('day', now() AT TIME ZONE 'UTC') AT TIME ZONE 'UTC';

  IF v_today >= p_daily_cap THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'daily', 'used', v_month, 'today', v_today);
  END IF;
  IF p_limit IS NOT NULL AND v_month >= p_limit THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'limit', 'used', v_month, 'today', v_today);
  END IF;

  INSERT INTO public.teacher_ai_list_generations (teacher_id, language, status)
  VALUES (p_teacher, p_language, 'pending')
  RETURNING id INTO v_id;

  RETURN jsonb_build_object('ok', true, 'id', v_id, 'used', v_month + 1, 'today', v_today + 1);
END;
$$;

REVOKE EXECUTE ON FUNCTION public.reserve_ai_list_generation(uuid, text, integer, integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.reserve_ai_list_generation(uuid, text, integer, integer) TO service_role;
