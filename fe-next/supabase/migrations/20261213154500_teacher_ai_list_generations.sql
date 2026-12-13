-- "Make a list with AI": one row per successful generation, so the free monthly allowance
-- is counted on the server. Teachers read their own rows; only the API (service role) writes.
-- Not in the realtime publication.

CREATE TABLE IF NOT EXISTS public.teacher_ai_list_generations (
  id         uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  teacher_id uuid        NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  language   text        NOT NULL CHECK (language IN ('en', 'he', 'sv', 'ja', 'es', 'ru')),
  word_count integer     NOT NULL CHECK (word_count > 0)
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
