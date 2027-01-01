-- Adds lifetime game totals to the profile columns only the server writes.
SET LOCAL lock_timeout = '2s';

CREATE OR REPLACE FUNCTION public.guard_profiles_privileged_columns()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
DECLARE
  v_locked constant text[] := ARRAY[
    'total_xp', 'current_level', 'lifetime_xp', 'daily_xp_earned', 'daily_xp_date',
    'prestige_level', 'prestige_multiplier',
    'ranked_mmr', 'peak_mmr', 'ranked_games', 'ranked_wins', 'casual_wins', 'season_peak_tier',
    'referral_code', 'referred_by', 'referral_count', 'referral_reward_xp',
    'premium_avatar_parts', 'last_daily_part_claim_at', 'streak_freeze_count',
    'daily_boost_count', 'last_boost_reset_date', 'daily_ad_watch_count', 'daily_ad_watch_date',
    'avatar_render_url', 'avatar_render_status', 'avatar_render_seed_hash',
    'blast_access', 'is_beta_tester', 'is_test_account', 'total_hints_used',
    'email_unsubscribe_token', 'welcome_email_sent_at', 'last_reengagement_email_sent_at',
    'last_daily_push_sent_at', 'last_daily_email_sent_at', 'profile_picture_url', 'profile_picture_provider', 'practice_graduated_at',
    'birth_year', 'age_verified_at', 'safety_ack_at', 'social_features_override',
    'total_time_played', 'casual_games', 'unique_days_played', 'last_game_at',
    'prestige_unlocks', 'player_title',
    'total_games', 'total_score', 'total_words', 'longest_word', 'longest_word_length'
  ];
  -- Starting values other than null, 0, false, [] and {}.
  v_start constant jsonb := jsonb_build_object(
    'current_level', 1, 'prestige_multiplier', 1, 'ranked_mmr', 1000, 'peak_mmr', 1000,
    'daily_xp_date', current_date, 'last_boost_reset_date', current_date
  );
  v_new jsonb;
  v_old jsonb;
BEGIN
  -- Only constrain direct PostgREST table writes from client roles.
  -- Inside SECURITY DEFINER functions current_user is the function owner
  -- (postgres); service_role and direct pg connections are not client roles,
  -- so every server-side writer passes through unchanged.
  IF current_user IN ('anon', 'authenticated') THEN
    v_new := to_jsonb(NEW);
    IF TG_OP = 'UPDATE' THEN
      v_old := to_jsonb(OLD);
      IF NEW.is_admin              IS DISTINCT FROM OLD.is_admin
         OR NEW.admin_role         IS DISTINCT FROM OLD.admin_role
         OR NEW.user_role          IS DISTINCT FROM OLD.user_role
         OR NEW.total_coins        IS DISTINCT FROM OLD.total_coins
         OR NEW.lifetime_coins_earned IS DISTINCT FROM OLD.lifetime_coins_earned
         OR NEW.is_banned          IS DISTINCT FROM OLD.is_banned
         OR NEW.banned_until       IS DISTINCT FROM OLD.banned_until
         OR NEW.ban_reason         IS DISTINCT FROM OLD.ban_reason
         OR NEW.free_hints_available IS DISTINCT FROM OLD.free_hints_available
         OR EXISTS (
           SELECT 1 FROM unnest(v_locked) AS c(name)
            WHERE v_new -> c.name IS DISTINCT FROM v_old -> c.name
         )
      THEN
        RAISE EXCEPTION 'protected profile fields are server-managed'
            USING ERRCODE = '42501';
      END IF;
    ELSIF TG_OP = 'INSERT' THEN
      -- New client-created profiles must carry the column defaults.
      -- public.user_role, not user_role: search_path is empty in here.
      IF NEW.is_admin              IS DISTINCT FROM false
         OR NEW.admin_role         IS NOT NULL
         OR NEW.user_role          IS DISTINCT FROM 'student'::public.user_role
         OR NEW.total_coins        IS DISTINCT FROM 0
         OR NEW.lifetime_coins_earned IS DISTINCT FROM 0
         OR NEW.is_banned          IS DISTINCT FROM false
         OR NEW.banned_until       IS NOT NULL
         OR NEW.ban_reason         IS NOT NULL
         OR NEW.free_hints_available IS DISTINCT FROM 3
         OR EXISTS (
           SELECT 1 FROM unnest(v_locked) AS c(name)
            WHERE c.name <> 'email_unsubscribe_token' -- may default to a random value
              AND COALESCE(v_new -> c.name, 'null'::jsonb)
                  NOT IN ('null'::jsonb, '0'::jsonb, 'false'::jsonb, '[]'::jsonb, '{}'::jsonb)
              AND v_new -> c.name IS DISTINCT FROM v_start -> c.name
         )
      THEN
        RAISE EXCEPTION 'protected profile fields are server-managed'
            USING ERRCODE = '42501';
      END IF;
    END IF;
  END IF;
  RETURN NEW;
END;
$function$;

-- Stop here if a live column default is not one of the starting values above: new
-- profiles created from the browser would otherwise be refused.
DO $$
DECLARE
  r record;
  v jsonb;
  v_def text := pg_get_functiondef('public.guard_profiles_privileged_columns()'::regprocedure);
BEGIN
  FOR r IN
    SELECT column_name, column_default FROM information_schema.columns
     WHERE table_schema = 'public' AND table_name = 'profiles' AND column_default IS NOT NULL
       AND position(quote_literal(column_name) IN v_def) > 0
       AND column_name <> 'email_unsubscribe_token'
  LOOP
    EXECUTE format('SELECT to_jsonb((%s))', r.column_default) INTO v;
    IF COALESCE(v, 'null') NOT IN ('null', '0', 'false', '[]', '{}')
       AND v IS DISTINCT FROM jsonb_build_object(
         'current_level', 1, 'prestige_multiplier', 1, 'ranked_mmr', 1000, 'peak_mmr', 1000,
         'daily_xp_date', current_date, 'last_boost_reset_date', current_date) -> r.column_name
    THEN
      RAISE EXCEPTION 'profiles.% has default %, add it to v_start', r.column_name, r.column_default;
    END IF;
  END LOOP;
END $$;
