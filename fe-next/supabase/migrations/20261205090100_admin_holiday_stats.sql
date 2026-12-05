-- Holiday games for the admin: every holiday-* game from analytics_events (guests included),
-- plus signed-in season participation from the holiday tables. Test and admin accounts left out.
CREATE OR REPLACE FUNCTION public.admin_holiday_stats()
RETURNS json
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
SET statement_timeout TO '8s'
AS $function$
  WITH staff AS (
    SELECT id FROM profiles WHERE is_test_account OR is_admin
  ),
  ev AS (
    SELECT event_type,
           substr(metadata->>'mode', 9) AS game,
           coalesce(player_id::text, session_id) AS person,
           player_id,
           (created_at AT TIME ZONE 'Asia/Jerusalem')::date AS day
    FROM analytics_events
    WHERE event_type IN ('game_started', 'game_completed')
      AND created_at >= '2026-11-01'
      AND metadata->>'mode' LIKE 'holiday-%'
      AND (player_id IS NULL OR player_id NOT IN (SELECT id FROM staff))
  ),
  per_game AS (
    SELECT game,
           count(*) FILTER (WHERE event_type = 'game_started') AS started,
           count(*) FILTER (WHERE event_type = 'game_completed') AS finished,
           count(DISTINCT person) AS players,
           count(DISTINCT player_id) AS signed_in
    FROM ev GROUP BY game
  ),
  per_day AS (
    SELECT day,
           count(*) FILTER (WHERE event_type = 'game_started') AS started,
           count(*) FILTER (WHERE event_type = 'game_completed') AS finished,
           count(DISTINCT person) AS players
    FROM ev GROUP BY day ORDER BY day DESC LIMIT 14
  )
  SELECT json_build_object(
    'totals', (SELECT json_build_object(
        'started',  count(*) FILTER (WHERE event_type = 'game_started'),
        'finished', count(*) FILTER (WHERE event_type = 'game_completed'),
        'players',  count(DISTINCT person),
        'signedIn', count(DISTINCT player_id)) FROM ev),
    'games', coalesce((SELECT json_agg(json_build_object('game', game, 'started', started, 'finished', finished, 'players', players, 'signedIn', signed_in) ORDER BY started DESC) FROM per_game), '[]'::json),
    'days', coalesce((SELECT json_agg(json_build_object('day', day, 'started', started, 'finished', finished, 'players', players) ORDER BY day DESC) FROM per_day), '[]'::json),
    'season', json_build_object(
      'eventDays', (SELECT count(DISTINCT user_id) FROM holiday_event_progress WHERE created_at >= '2026-11-01' AND user_id NOT IN (SELECT id FROM staff)),
      'dailyBoard', (SELECT count(DISTINCT user_id) FROM holiday_daily_results WHERE created_at >= '2026-11-01' AND user_id NOT IN (SELECT id FROM staff)),
      'arcadeCoins', (SELECT coalesce(sum(coins), 0) FROM holiday_arcade_rounds WHERE user_id NOT IN (SELECT id FROM staff))
    )
  );
$function$;

REVOKE ALL ON FUNCTION public.admin_holiday_stats() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.admin_holiday_stats() TO service_role;
