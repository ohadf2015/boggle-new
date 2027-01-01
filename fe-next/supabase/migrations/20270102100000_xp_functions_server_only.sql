-- XP is granted by the server. Needs the app release that grants round, drill and
-- practice XP with the service key; before going below it, give EXECUTE on the
-- first two back to authenticated. increment_profile_xp was never for players.
SET LOCAL lock_timeout = '2s';

DO $$
DECLARE
  f regprocedure;
BEGIN
  FOR f IN
    SELECT p.oid::regprocedure FROM pg_proc p
     WHERE p.pronamespace = 'public'::regnamespace
       AND p.proname IN ('increment_player_xp', 'award_education_xp', 'increment_profile_xp')
  LOOP
    EXECUTE format('REVOKE EXECUTE ON FUNCTION %s FROM PUBLIC, anon, authenticated', f);
    EXECUTE format('GRANT EXECUTE ON FUNCTION %s TO service_role', f);
  END LOOP;
END $$;
