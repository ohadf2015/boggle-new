-- Guest sessions are read and written by the server. The service role needs no policy.
DO $$
DECLARE
  v_policy text;
  v_columns text;
  v_function regprocedure;
BEGIN
  IF to_regclass('public.guest_tokens') IS NOT NULL THEN
    FOR v_policy IN
      SELECT policyname FROM pg_policies WHERE schemaname = 'public' AND tablename = 'guest_tokens'
    LOOP
      EXECUTE format('DROP POLICY %I ON public.guest_tokens', v_policy);
    END LOOP;
    ALTER TABLE public.guest_tokens ENABLE ROW LEVEL SECURITY;
    REVOKE ALL ON public.guest_tokens FROM PUBLIC, anon, authenticated;
    GRANT ALL ON public.guest_tokens TO service_role;
  END IF;

  FOR v_function IN
    SELECT p.oid::regprocedure FROM pg_proc p
     WHERE p.pronamespace = 'public'::regnamespace AND p.proname = 'claim_guest_stats'
  LOOP
    EXECUTE format('REVOKE ALL ON FUNCTION %s FROM PUBLIC, anon, authenticated', v_function);
    EXECUTE format('GRANT EXECUTE ON FUNCTION %s TO service_role', v_function);
  END LOOP;

  -- Votes stay readable, without the session columns.
  SELECT string_agg(quote_ident(column_name), ', ' ORDER BY ordinal_position) INTO v_columns
    FROM information_schema.columns
   WHERE table_schema = 'public' AND table_name = 'word_votes'
     AND column_name NOT IN ('guest_id', 'game_code');
  IF v_columns IS NOT NULL THEN
    REVOKE SELECT ON public.word_votes FROM PUBLIC, anon, authenticated;
    EXECUTE format('GRANT SELECT (%s) ON public.word_votes TO anon, authenticated', v_columns);
    GRANT ALL ON public.word_votes TO service_role;
  END IF;
END $$;
