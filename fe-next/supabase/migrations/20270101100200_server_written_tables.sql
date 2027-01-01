-- These tables are written only by the server, which uses the service role and skips
-- RLS, so the client-role write policies serve nobody. Looked up by command because the
-- live policies were merged and renamed over time. Reads are unchanged.
SET LOCAL lock_timeout = '2s';

DO $$
DECLARE
  r record;
BEGIN
  FOR r IN
    SELECT tablename, policyname
      FROM pg_policies
     WHERE schemaname = 'public'
       AND cmd IN ('INSERT', 'UPDATE')
       AND tablename IN (
         'player_ratings', 'ranked_matches', 'player_recaps',
         'student_duels', 'duel_turns',
         'daily_puzzle_attempts', 'daily_word_hunt_attempts',
         'daily_word_wheel_attempts', 'daily_blast_attempts',
         'daily_word_tower_attempts', 'daily_buzz_attempts', 'single_player_leaderboard'
       )
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', r.policyname, r.tablename);
  END LOOP;
END $$;

-- Written from the browser or with the player's own session, so inserts stay open, but a
-- row may name only its own author. Every insert policy is replaced by one explicit rule.
DO $$
DECLARE
  r record;
  p record;
BEGIN
  FOR r IN
    SELECT t.* FROM (VALUES
      ('custom_puzzles', 'creator_id'),
      ('custom_puzzle_attempts', 'player_id'),
      ('score_challenge_attempts', 'player_id'),
      ('connections_feedback', 'user_id')
    ) AS t(tbl, col)
    JOIN information_schema.columns c
      ON c.table_schema = 'public' AND c.table_name = t.tbl AND c.column_name = t.col
  LOOP
    FOR p IN
      SELECT policyname FROM pg_policies
       WHERE schemaname = 'public' AND tablename = r.tbl AND cmd = 'INSERT'
    LOOP
      EXECUTE format('DROP POLICY %I ON public.%I', p.policyname, r.tbl);
    END LOOP;
    EXECUTE format(
      'CREATE POLICY insert_names_own_author ON public.%I FOR INSERT TO anon, authenticated WITH CHECK (%I IS NULL OR %I = (SELECT auth.uid()))',
      r.tbl, r.col, r.col);
  END LOOP;
END $$;
