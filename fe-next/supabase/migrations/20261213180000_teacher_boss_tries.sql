-- One free class game per locked classroom boss per teacher, ever.
-- The game server (service role) writes the row when the round with that boss
-- actually starts; the teacher reads her own rows to see which tries are used.
-- Not in realtime.

CREATE TABLE IF NOT EXISTS public.teacher_boss_tries (
  teacher_id uuid        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  boss_id    text        NOT NULL CHECK (boss_id IN (
    'lexiconDragon', 'msGrammar', 'spellingBee', 'professorThesaurus', 'captainMetaphor',
    'baronBuildaword', 'puzzleMaster', 'reflectionKing', 'cosmicWordsmith', 'linguistSage'
  )),
  used_at    timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (teacher_id, boss_id)
);

ALTER TABLE public.teacher_boss_tries ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.teacher_boss_tries FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.teacher_boss_tries TO authenticated;
GRANT ALL ON public.teacher_boss_tries TO service_role;
DROP POLICY IF EXISTS teacher_boss_tries_select_own ON public.teacher_boss_tries;
CREATE POLICY teacher_boss_tries_select_own ON public.teacher_boss_tries
  FOR SELECT TO authenticated USING ((select auth.uid()) = teacher_id);
