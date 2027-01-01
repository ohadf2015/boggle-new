-- public.public_profiles already leaves class students and consent-tracked minors out for
-- logged-out visitors. The leaderboard functions and tables now follow the same rule, and
-- one call returns at most 100 rows. Signed-in and server reads list the same players.
SET LOCAL lock_timeout = '2s';

CREATE OR REPLACE FUNCTION public.get_leaderboard(
  p_limit integer DEFAULT 100,
  p_offset integer DEFAULT 0,
  p_order_by text DEFAULT 'total_score'::text,
  p_season_id integer DEFAULT NULL::integer
)
RETURNS TABLE(
  player_id uuid, username text, display_name text, avatar_emoji text, avatar_color text,
  avatar_image text, avatar_config jsonb, total_score integer, games_played integer,
  games_won integer, ranked_mmr integer, rank_position bigint, season_id integer,
  chosen_title text, player_level integer
)
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_season_id INTEGER;
  v_limit INTEGER := LEAST(GREATEST(COALESCE(p_limit, 100), 0), 100);
  v_signed_out BOOLEAN := COALESCE(auth.role(), '') = 'anon';
BEGIN
  v_season_id := COALESCE(p_season_id, public.get_current_season_id(), 1);
  IF v_season_id = 0 THEN
    RETURN QUERY
    SELECT pr.id, pr.username, NULLIF(pr.display_name, ''), pr.avatar_emoji, pr.avatar_color, pr.avatar_image, pr.avatar_config,
           COALESCE(pr.total_score,0), COALESCE(pr.total_games,0), COALESCE(pr.casual_wins,0)+COALESCE(pr.ranked_wins,0),
           COALESCE(pr.ranked_mmr,1000),
           ROW_NUMBER() OVER (ORDER BY COALESCE(pr.total_score,0) DESC, COALESCE(pr.total_games,0) DESC), 0,
           pr.chosen_title, COALESCE(pr.current_level, 1)
      FROM profiles pr
     WHERE COALESCE(pr.total_score,0) > 0
       AND NOT COALESCE(pr.is_test_account, false)
       AND NOT (public.is_placeholder_name(pr.display_name) AND public.is_placeholder_name(pr.username))
       AND (NOT v_signed_out OR (
             NOT EXISTS (SELECT 1 FROM classroom_memberships m WHERE m.student_id = pr.id)
             AND NOT EXISTS (SELECT 1 FROM parental_consents pc WHERE pc.user_id = pr.id)))
     ORDER BY COALESCE(pr.total_score,0) DESC, COALESCE(pr.total_games,0) DESC
     LIMIT v_limit OFFSET p_offset;
    RETURN;
  END IF;
  IF p_order_by = 'ranked_mmr' THEN
    RETURN QUERY
    SELECT l.player_id, l.username, l.display_name, l.avatar_emoji, l.avatar_color, l.avatar_image, l.avatar_config,
           l.total_score, l.games_played, l.games_won, l.ranked_mmr,
           ROW_NUMBER() OVER (ORDER BY l.ranked_mmr DESC, l.games_won DESC), l.season_id,
           pr.chosen_title, COALESCE(pr.current_level, 1)
      FROM leaderboard l
      LEFT JOIN profiles pr ON pr.id = l.player_id
     WHERE l.season_id = v_season_id AND COALESCE(l.total_score,0) > 0
       AND NOT COALESCE(pr.is_test_account, false)
       AND NOT (public.is_placeholder_name(l.display_name) AND public.is_placeholder_name(l.username))
       AND (NOT v_signed_out OR (
             NOT EXISTS (SELECT 1 FROM classroom_memberships m WHERE m.student_id = l.player_id)
             AND NOT EXISTS (SELECT 1 FROM parental_consents pc WHERE pc.user_id = l.player_id)))
     ORDER BY l.ranked_mmr DESC, l.games_won DESC LIMIT v_limit OFFSET p_offset;
  ELSE
    RETURN QUERY
    SELECT l.player_id, l.username, l.display_name, l.avatar_emoji, l.avatar_color, l.avatar_image, l.avatar_config,
           l.total_score, l.games_played, l.games_won, l.ranked_mmr,
           ROW_NUMBER() OVER (ORDER BY l.total_score DESC, l.games_played DESC), l.season_id,
           pr.chosen_title, COALESCE(pr.current_level, 1)
      FROM leaderboard l
      LEFT JOIN profiles pr ON pr.id = l.player_id
     WHERE l.season_id = v_season_id AND COALESCE(l.total_score,0) > 0
       AND NOT COALESCE(pr.is_test_account, false)
       AND NOT (public.is_placeholder_name(l.display_name) AND public.is_placeholder_name(l.username))
       AND (NOT v_signed_out OR (
             NOT EXISTS (SELECT 1 FROM classroom_memberships m WHERE m.student_id = l.player_id)
             AND NOT EXISTS (SELECT 1 FROM parental_consents pc WHERE pc.user_id = l.player_id)))
     ORDER BY l.total_score DESC, l.games_played DESC LIMIT v_limit OFFSET p_offset;
  END IF;
END $function$;

CREATE OR REPLACE FUNCTION public.get_past_season_leaderboard(
    p_season_id integer,
    p_limit integer DEFAULT 50
)
RETURNS TABLE(
    player_id uuid,
    username text,
    display_name text,
    total_score integer,
    games_played integer,
    games_won integer,
    ranked_mmr integer,
    rank_position integer,
    peak_tier text,
    avatar_emoji text,
    avatar_color text,
    avatar_image text,
    avatar_config jsonb
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  SELECT sl.player_id,
         sl.username,
         COALESCE(NULLIF(sl.display_name, ''), p.display_name) AS display_name,
         sl.total_score, sl.games_played, sl.games_won,
         sl.ranked_mmr, sl.rank_position, sl.peak_tier,
         -- season_leaderboards archives no avatar, so show the player's current one
         p.avatar_emoji, p.avatar_color, p.avatar_image, p.avatar_config
    FROM season_leaderboards sl
    LEFT JOIN profiles p ON p.id = sl.player_id
   WHERE sl.season_id = p_season_id
     AND COALESCE(sl.total_score, 0) > 0
     AND (COALESCE(auth.role(), '') <> 'anon' OR (
           NOT EXISTS (SELECT 1 FROM classroom_memberships m WHERE m.student_id = sl.player_id)
           AND NOT EXISTS (SELECT 1 FROM parental_consents pc WHERE pc.user_id = sl.player_id)))
   ORDER BY sl.rank_position ASC
   LIMIT LEAST(GREATEST(COALESCE(p_limit, 50), 0), 100);
$function$;

-- The same rule for direct reads of every public table that pairs a player with a name or
-- a score. The list lives outside the API schemas, so it cannot be called over REST, and it
-- is read once per query, not once per row.
CREATE SCHEMA IF NOT EXISTS private;
REVOKE ALL ON SCHEMA private FROM PUBLIC;
GRANT USAGE ON SCHEMA private TO anon;

CREATE OR REPLACE FUNCTION private.unlisted_player_ids()
RETURNS SETOF uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO ''
AS $$
  SELECT student_id FROM public.classroom_memberships WHERE student_id IS NOT NULL
  UNION
  SELECT user_id FROM public.parental_consents WHERE user_id IS NOT NULL;
$$;
REVOKE ALL ON FUNCTION private.unlisted_player_ids() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION private.unlisted_player_ids() TO anon;

DO $$
DECLARE
  r record;
BEGIN
  FOR r IN
    SELECT t.tbl, string_agg(
             format('(%1$I IS NULL OR %1$I NOT IN (SELECT private.unlisted_player_ids()))', t.col), ' AND ') AS rule
      FROM (VALUES
        ('leaderboard', 'player_id'), ('season_leaderboards', 'player_id'),
        ('daily_puzzle_attempts', 'player_id'), ('daily_word_hunt_attempts', 'player_id'),
        ('daily_word_wheel_attempts', 'player_id'), ('daily_word_tower_attempts', 'player_id'),
        ('daily_buzz_attempts', 'player_id'), ('daily_blast_attempts', 'player_id'),
        ('connections_daily_scores', 'player_id'), ('custom_puzzle_attempts', 'player_id'),
        ('score_challenge_attempts', 'player_id'), ('word_hunt_player_stats', 'player_id'),
        ('community_board_plays', 'player_id'), ('ugc_pack_plays', 'player_id'),
        ('vault_board_scores', 'player_id'), ('weekly_challenge_scores', 'user_id'),
        ('quick_play_results', 'user_id'), ('event_participation', 'user_id'),
        ('league_members', 'user_id'), ('word_club_members', 'user_id'),
        ('player_ratings', 'user_id'), ('game_records', 'holder_id'),
        ('ranked_matches', 'winner_id'), ('ranked_matches', 'loser_id'),
        ('head_to_head', 'player1_id'), ('head_to_head', 'player2_id'), ('word_votes', 'user_id'), ('word_clubs', 'owner_id'), ('community_word_approvals', 'approved_by'),
        ('player_words', 'first_submitted_by'), ('player_words', 'last_submitted_by')
      ) AS t(tbl, col)
      JOIN information_schema.columns c
        ON c.table_schema = 'public' AND c.table_name = t.tbl AND c.column_name = t.col AND c.data_type = 'uuid'
      JOIN pg_class k ON k.relname = t.tbl AND k.relnamespace = 'public'::regnamespace AND k.relkind IN ('r', 'p')
     GROUP BY t.tbl
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS signed_out_scope ON public.%I', r.tbl);
    EXECUTE format('CREATE POLICY signed_out_scope ON public.%I AS RESTRICTIVE FOR SELECT TO anon USING (%s)', r.tbl, r.rule);
  END LOOP;
END $$;

-- Views read with the caller's rights, so the policies above reach them too.
ALTER VIEW IF EXISTS public.connections_daily_leaderboard SET (security_invoker = true);
ALTER VIEW IF EXISTS public.custom_puzzle_leaderboard SET (security_invoker = true);
ALTER VIEW IF EXISTS public.daily_buzz_leaderboard SET (security_invoker = true);
ALTER VIEW IF EXISTS public.buzz_alltime_leaderboard SET (security_invoker = true);
