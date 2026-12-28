-- Blast 3D as a daily game: one result per person per day, whatever the language.
-- It fills the same place in the day as Word Hunt (streak, day clear, chests,
-- season points), so readers go through `daily_main_plays`, which holds both.
-- Written by the game server only (service role); not part of supabase_realtime.
CREATE TABLE IF NOT EXISTS public.daily_blast_attempts (
  id                uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  puzzle_date       date        NOT NULL,
  language          text        NOT NULL,
  player_id         uuid        REFERENCES public.profiles(id) ON DELETE CASCADE,
  guest_fingerprint text,
  display_name      text        NOT NULL,
  score             integer     NOT NULL CHECK (score >= 0),
  -- The score on the scale the other daily games use (Word Hunt tops out near 1000).
  points            integer     NOT NULL CHECK (points BETWEEN 0 AND 1000),
  wave              smallint    NOT NULL DEFAULT 1,
  waves             smallint    NOT NULL DEFAULT 6,
  stars             smallint    NOT NULL DEFAULT 0,
  won               boolean     NOT NULL DEFAULT false,
  completed_at      timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT daily_blast_attempts_one_owner CHECK (num_nonnulls(player_id, guest_fingerprint) = 1),
  CONSTRAINT daily_blast_attempts_player_once UNIQUE (player_id, puzzle_date),
  CONSTRAINT daily_blast_attempts_guest_once UNIQUE (guest_fingerprint, puzzle_date)
);
CREATE INDEX IF NOT EXISTS daily_blast_attempts_day_idx
  ON public.daily_blast_attempts (puzzle_date, language, points DESC);

ALTER TABLE public.daily_blast_attempts ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.daily_blast_attempts FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.daily_blast_attempts TO service_role;
GRANT SELECT ON public.daily_blast_attempts TO authenticated;
DROP POLICY IF EXISTS daily_blast_attempts_select_own ON public.daily_blast_attempts;
CREATE POLICY daily_blast_attempts_select_own ON public.daily_blast_attempts
  FOR SELECT TO authenticated USING ((select auth.uid()) = player_id);

-- Every play that fills the day's second place: Word Hunt or Blast 3D. A Blast
-- run has no lost state and no catch-up, so it always counts as solved, today.
CREATE OR REPLACE VIEW public.daily_main_plays
WITH (security_invoker = on) AS
SELECT h.id, h.puzzle_date, h.language::text AS language, h.player_id, h.guest_fingerprint,
       h.solved, h.efficiency_score, h.is_catchup, h.completed_at, 'word-hunt'::text AS game
FROM public.daily_word_hunt_attempts h
UNION ALL
SELECT b.id, b.puzzle_date, b.language, b.player_id, b.guest_fingerprint,
       true, b.points, false, b.completed_at, 'blast-3d'::text
FROM public.daily_blast_attempts b;
REVOKE ALL ON public.daily_main_plays FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.daily_main_plays TO authenticated, service_role;

-- The day's board, with the name and face of an account taken from its profile.
CREATE OR REPLACE VIEW public.daily_blast_leaderboard
WITH (security_invoker = on) AS
SELECT b.puzzle_date, b.language, b.player_id, b.guest_fingerprint,
       COALESCE(p.display_name, b.display_name) AS display_name,
       p.avatar_config AS custom_avatar,
       p.country_code,
       b.score, b.points, b.wave, b.waves, b.stars, b.won, b.completed_at
FROM public.daily_blast_attempts b
LEFT JOIN public.profiles p ON p.id = b.player_id;
REVOKE ALL ON public.daily_blast_leaderboard FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.daily_blast_leaderboard TO service_role;

-- When somebody usually plays (reminder timing): a Blast day is a play too.
CREATE OR REPLACE VIEW public.v_user_daily_play_avg
WITH (security_invoker = true) AS
WITH attempts AS (
  SELECT player_id, completed_at FROM public.daily_puzzle_attempts
  WHERE completed_at IS NOT NULL AND completed_at >= now() - interval '30 days'
  UNION ALL
  SELECT player_id, completed_at FROM public.daily_main_plays
  WHERE completed_at IS NOT NULL AND completed_at >= now() - interval '30 days'
), per_attempt AS (
  SELECT a.player_id,
         COALESCE(p.timezone, 'UTC') AS timezone,
         EXTRACT(hour FROM a.completed_at AT TIME ZONE COALESCE(p.timezone, 'UTC')) * 60
         + EXTRACT(minute FROM a.completed_at AT TIME ZONE COALESCE(p.timezone, 'UTC')) AS minute_of_day
  FROM attempts a
  JOIN public.profiles p ON p.id = a.player_id
)
SELECT player_id,
       min(timezone) AS timezone,
       count(*)::integer AS sample_size,
       ((atan2(avg(sin(minute_of_day::double precision * 2 * pi() / 1440)),
               avg(cos(minute_of_day::double precision * 2 * pi() / 1440))) / (2 * pi()) * 1440 + 1440)::integer % 1440)
         AS avg_play_minute_of_day
FROM per_attempt
GROUP BY player_id
HAVING count(*) >= 3;

-- Season points: one play of the day's second place counts per day and
-- language, the first solved one. Everything else is the function as it was.
CREATE OR REPLACE FUNCTION public.recompute_current_season_leaderboard(p_player_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_sid int; v_start timestamptz; v_end timestamptz;
  v_score numeric := 0; v_games bigint := 0; v_wins bigint := 0;
  v_username text; v_display text; v_emoji text; v_color text; v_mmr int;
BEGIN
  SELECT id, start_date, end_date INTO v_sid, v_start, v_end
  FROM seasons WHERE now() >= start_date AND now() < end_date
  ORDER BY start_date DESC LIMIT 1;
  IF v_sid IS NULL THEN RETURN; END IF;

  SELECT username, display_name, avatar_emoji, avatar_color, COALESCE(ranked_mmr, 1000)
  INTO v_username, v_display, v_emoji, v_color, v_mmr
  FROM profiles WHERE id = p_player_id;
  IF v_username IS NULL THEN RETURN; END IF;

  WITH first_hunt AS (
    SELECT DISTINCT ON (puzzle_date, language) completed_at, solved, efficiency_score
    FROM daily_main_plays WHERE player_id = p_player_id
    ORDER BY puzzle_date, language, solved DESC, completed_at ASC
  ),
  first_wheel AS (
    SELECT DISTINCT ON (puzzle_date, language) completed_at, score
    FROM daily_word_wheel_attempts WHERE player_id = p_player_id
    ORDER BY puzzle_date, language, completed_at ASC
  ),
  mp AS (
    SELECT score, placement, created_at FROM game_results
    WHERE player_id = p_player_id
      AND game_mode IS DISTINCT FROM 'word-tower' AND game_mode IS DISTINCT FROM 'shiritori'
      AND (real_player_count IS NULL OR real_player_count >= 2)
  )
  SELECT
    COALESCE((SELECT SUM(ROUND(efficiency_score * 1)) FROM first_hunt
              WHERE solved AND efficiency_score > 0 AND completed_at >= v_start AND completed_at < v_end), 0)
  + COALESCE((SELECT SUM(ROUND(score * 1)) FROM first_wheel
              WHERE score > 0 AND completed_at >= v_start AND completed_at < v_end), 0)
  + COALESCE((SELECT SUM(ROUND(score * 1)) FROM mp
              WHERE score > 0 AND created_at >= v_start AND created_at < v_end), 0),
    COALESCE((SELECT count(*) FROM first_hunt
              WHERE solved AND completed_at >= v_start AND completed_at < v_end), 0)
  + COALESCE((SELECT count(*) FROM first_wheel
              WHERE score > 0 AND completed_at >= v_start AND completed_at < v_end), 0)
  + COALESCE((SELECT count(*) FROM mp
              WHERE created_at >= v_start AND created_at < v_end), 0),
    COALESCE((SELECT count(*) FROM mp
              WHERE placement = 1 AND created_at >= v_start AND created_at < v_end), 0)
  INTO v_score, v_games, v_wins;

  INSERT INTO leaderboard
    (player_id, season_id, username, display_name, avatar_emoji, avatar_color,
     total_score, games_played, games_won, ranked_mmr, last_updated)
  VALUES
    (p_player_id, v_sid, v_username, v_display, v_emoji, v_color,
     GREATEST(0, v_score)::int, GREATEST(0, v_games)::int,
     LEAST(GREATEST(0, v_games), GREATEST(0, v_wins))::int, v_mmr, now())
  ON CONFLICT (player_id, season_id) DO UPDATE SET
    total_score=EXCLUDED.total_score, games_played=EXCLUDED.games_played, games_won=EXCLUDED.games_won,
    username=EXCLUDED.username, display_name=EXCLUDED.display_name, avatar_emoji=EXCLUDED.avatar_emoji,
    avatar_color=EXCLUDED.avatar_color, ranked_mmr=EXCLUDED.ranked_mmr, last_updated=now();
END;
$function$;
REVOKE ALL ON FUNCTION public.recompute_current_season_leaderboard(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.recompute_current_season_leaderboard(uuid) TO service_role;
