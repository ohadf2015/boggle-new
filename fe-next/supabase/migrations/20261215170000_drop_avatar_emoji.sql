BEGIN;
-- Emoji avatars are gone: every player has a drawn avatar (avatar_config).
-- Keeps a private copy of the old values, then drops the field everywhere.
SET LOCAL lock_timeout = '10s';

CREATE TABLE IF NOT EXISTS public.avatar_emoji_backup_20261215 (
  source_table text NOT NULL,
  row_key jsonb NOT NULL,
  emoji text NOT NULL
);
ALTER TABLE public.avatar_emoji_backup_20261215 ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.avatar_emoji_backup_20261215 FROM PUBLIC, anon, authenticated;

INSERT INTO public.avatar_emoji_backup_20261215 (source_table, row_key, emoji)
SELECT 'profiles', jsonb_build_object('id', id), avatar_emoji FROM public.profiles WHERE avatar_emoji IS NOT NULL
UNION ALL
SELECT 'leaderboard', jsonb_build_object('id', id), avatar_emoji FROM public.leaderboard WHERE avatar_emoji IS NOT NULL
UNION ALL
SELECT 'single_player_leaderboard', jsonb_build_object('id', id), avatar_emoji FROM public.single_player_leaderboard WHERE avatar_emoji IS NOT NULL
UNION ALL
SELECT 'daily_puzzle_attempts', jsonb_build_object('id', id), avatar_emoji FROM public.daily_puzzle_attempts WHERE avatar_emoji IS NOT NULL
UNION ALL
SELECT 'daily_word_hunt_attempts', jsonb_build_object('id', id), avatar_emoji FROM public.daily_word_hunt_attempts WHERE avatar_emoji IS NOT NULL
UNION ALL
SELECT 'daily_word_wheel_attempts', jsonb_build_object('id', id), avatar_emoji FROM public.daily_word_wheel_attempts WHERE avatar_emoji IS NOT NULL
UNION ALL
SELECT 'daily_word_tower_attempts', jsonb_build_object('id', id), avatar_emoji FROM public.daily_word_tower_attempts WHERE avatar_emoji IS NOT NULL
UNION ALL
SELECT 'connections_daily_scores', jsonb_build_object('id', id), avatar_emoji FROM public.connections_daily_scores WHERE avatar_emoji IS NOT NULL
UNION ALL
SELECT 'custom_puzzle_attempts', jsonb_build_object('id', id), avatar_emoji FROM public.custom_puzzle_attempts WHERE avatar_emoji IS NOT NULL
UNION ALL
SELECT 'score_challenges', jsonb_build_object('id', id), creator_avatar_emoji FROM public.score_challenges WHERE creator_avatar_emoji IS NOT NULL
UNION ALL
SELECT 'score_challenge_attempts', jsonb_build_object('id', id), avatar_emoji FROM public.score_challenge_attempts WHERE avatar_emoji IS NOT NULL;

DROP TRIGGER IF EXISTS profile_to_leaderboard_sync ON public.profiles;

DROP VIEW
  public.public_profiles,
  public.buzz_alltime_leaderboard,
  public.connections_daily_leaderboard,
  public.custom_puzzle_leaderboard,
  public.daily_buzz_leaderboard,
  public.daily_puzzle_leaderboard,
  public.daily_puzzle_season_leaderboard,
  public.daily_word_hunt_leaderboard,
  public.daily_word_hunt_season_leaderboard,
  public.daily_word_tower_leaderboard,
  public.daily_word_wheel_leaderboard,
  public.daily_word_wheel_season_leaderboard,
  public.single_player_top_scores,
  public.word_hunt_alltime_leaderboard,
  public.word_wheel_alltime_leaderboard;

DROP FUNCTION public.search_players(text,integer);
DROP FUNCTION public.get_past_season_leaderboard(integer,integer);
DROP FUNCTION public.get_my_profile();
DROP FUNCTION public.get_leaderboard(integer,integer,text,integer);
DROP FUNCTION public.get_friend_threads(uuid);

CREATE VIEW public.public_profiles AS
 SELECT id,
    username,
    avatar_color,
    avatar_image,
    avatar_config,
    player_title,
    current_level,
    prestige_level,
    total_games,
    total_score,
    total_words,
    casual_wins,
    ranked_games,
    ranked_wins,
    ranked_mmr,
    peak_mmr,
    longest_word,
    longest_word_length,
    unique_days_played,
    display_name,
    last_seen_at
   FROM profiles p
  WHERE CURRENT_USER <> 'anon'::name OR NOT (EXISTS ( SELECT 1
           FROM classroom_memberships m
          WHERE m.student_id = p.id)) AND NOT (EXISTS ( SELECT 1
           FROM parental_consents pc
          WHERE pc.user_id = p.id));
REVOKE ALL ON public.public_profiles FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.public_profiles TO authenticated;
GRANT SELECT (id, username, avatar_color, avatar_image, avatar_config, player_title, current_level, prestige_level, total_games, total_score, total_words, casual_wins, ranked_games, ranked_wins, ranked_mmr, peak_mmr, longest_word, longest_word_length, unique_days_played, display_name) ON public.public_profiles TO anon;
GRANT ALL ON public.public_profiles TO service_role;
COMMENT ON VIEW public.public_profiles IS 'Safe public projection of public.profiles. Definer semantics BY DESIGN: public.profiles is own-row-only under RLS, so every cross-player read (friends, search, head-to-head, DM threads, leaderboards) goes through here. Do not set security_invoker = on. Logged-out (anon) reads exclude classroom students and consent-tracked minors and get no last_seen_at.';

CREATE VIEW public.buzz_alltime_leaderboard WITH (security_invoker=true, security_barrier=true) AS
 SELECT bs.player_id,
    p.username,
    p.avatar_image,
    p.avatar_color,
    bs.current_streak,
    bs.longest_streak,
    bs.total_challenges_completed,
    COALESCE(sum(dba.score), 0::bigint) AS total_score,
    COALESCE(avg(dba.score), 0::numeric) AS avg_score,
    row_number() OVER (ORDER BY (COALESCE(sum(dba.score), 0::bigint)) DESC) AS rank
   FROM buzz_streaks bs
     JOIN profiles p ON bs.player_id = p.id
     LEFT JOIN daily_buzz_attempts dba ON bs.player_id = dba.player_id AND dba.completed = true
  GROUP BY bs.player_id, p.username, p.avatar_image, p.avatar_color, bs.current_streak, bs.longest_streak, bs.total_challenges_completed;
REVOKE ALL ON public.buzz_alltime_leaderboard FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON public.buzz_alltime_leaderboard TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON public.buzz_alltime_leaderboard TO authenticated;
GRANT ALL ON public.buzz_alltime_leaderboard TO service_role;

CREATE VIEW public.connections_daily_leaderboard WITH (security_invoker=true) AS
 SELECT s.puzzle_date,
    COALESCE(p.display_name, s.display_name, 'Guest Player'::text) AS display_name,
    COALESCE(p.avatar_color, s.avatar_color, '#6366f1'::text) AS avatar_color,
    COALESCE(p.avatar_image, s.avatar_image) AS avatar_image,
    p.avatar_config AS custom_avatar,
    s.score,
    s.time_taken_seconds,
    s.streak,
    s.puzzles_solved,
    s.language,
    s.created_at,
    row_number() OVER (PARTITION BY s.puzzle_date ORDER BY s.score DESC, s.time_taken_seconds, s.created_at) AS rank_position
   FROM connections_daily_scores s
     LEFT JOIN public_profiles p ON p.id = s.player_id;
REVOKE ALL ON public.connections_daily_leaderboard FROM PUBLIC, anon, authenticated;
GRANT SELECT, REFERENCES, TRIGGER ON public.connections_daily_leaderboard TO anon;
GRANT SELECT, REFERENCES, TRIGGER ON public.connections_daily_leaderboard TO authenticated;
GRANT ALL ON public.connections_daily_leaderboard TO service_role;
COMMENT ON VIEW public.connections_daily_leaderboard IS 'Daily Connections leaderboard. security_invoker=true (2026-08-25): runs as caller, joins public_profiles (grants apply) instead of profiles (RLS own-row-only) so cross-user rows still resolve name/avatar.';

CREATE VIEW public.custom_puzzle_leaderboard WITH (security_invoker=true) AS
 SELECT cp.puzzle_code,
    cpa.player_id,
    cpa.guest_fingerprint,
    COALESCE(p.display_name, cpa.display_name) AS display_name,
    COALESCE(p.avatar_color, cpa.avatar_color) AS avatar_color,
    COALESCE(p.avatar_image, cpa.avatar_image) AS avatar_image,
    cpa.profile_picture_url,
    cpa.country_code,
    cpa.solved,
    cpa.attempts_used,
    cpa.efficiency_score,
    cpa.words_discovered,
    cpa.life_remaining,
    cpa.completed_at,
    row_number() OVER (PARTITION BY cp.puzzle_code ORDER BY cpa.solved DESC, cpa.efficiency_score DESC NULLS LAST, cpa.attempts_used, cpa.completed_at) AS rank_position,
    p.avatar_config
   FROM custom_puzzle_attempts cpa
     JOIN custom_puzzles cp ON cp.id = cpa.puzzle_id
     LEFT JOIN public_profiles p ON p.id = cpa.player_id
  WHERE cpa.solved = true;
REVOKE ALL ON public.custom_puzzle_leaderboard FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON public.custom_puzzle_leaderboard TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON public.custom_puzzle_leaderboard TO authenticated;
GRANT ALL ON public.custom_puzzle_leaderboard TO service_role;
COMMENT ON VIEW public.custom_puzzle_leaderboard IS 'Custom-puzzle solvers. security_invoker=true (2026-08-17): runs as caller, joins public_profiles (grants apply) instead of profiles (RLS own-row-only) so cross-user rows still resolve name/avatar_config.';

CREATE VIEW public.daily_buzz_leaderboard WITH (security_invoker=true, security_barrier=true) AS
 SELECT dba.challenge_id,
    dbc.puzzle_date,
    dbc.language,
    dbc.region,
    p.id AS player_id,
    p.username,
    p.avatar_image,
    p.avatar_color,
    dba.score,
    dba.completion_time_seconds,
    dba.submitted_at,
    row_number() OVER (PARTITION BY dbc.puzzle_date, dbc.language ORDER BY dba.score DESC, dba.completion_time_seconds) AS rank
   FROM daily_buzz_attempts dba
     JOIN daily_buzz_challenges dbc ON dba.challenge_id = dbc.id
     LEFT JOIN profiles p ON dba.player_id = p.id
  WHERE dba.completed = true AND dba.player_id IS NOT NULL;
REVOKE ALL ON public.daily_buzz_leaderboard FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON public.daily_buzz_leaderboard TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON public.daily_buzz_leaderboard TO authenticated;
GRANT ALL ON public.daily_buzz_leaderboard TO service_role;

CREATE VIEW public.daily_puzzle_leaderboard WITH (security_invoker=on, security_barrier=on) AS
 SELECT dpa.puzzle_date,
    dpa.puzzle_number,
    dpa.language,
    dpa.player_id,
    dpa.guest_fingerprint,
    COALESCE(dpa.display_name, p.display_name, p.username, 'Guest Player'::text) AS display_name,
    COALESCE(dpa.avatar_color, p.avatar_color, '#FFE135'::text) AS avatar_color,
    COALESCE(dpa.avatar_image, p.avatar_image) AS avatar_image,
    COALESCE(dpa.profile_picture_url, p.profile_picture_url) AS profile_picture_url,
    p.avatar_config AS custom_avatar,
    dpa.country_code,
    dpa.score,
    dpa.word_count,
    dpa.time_seconds,
    dpa.longest_word,
    dpa.completed_at,
    row_number() OVER (PARTITION BY dpa.puzzle_date, dpa.language ORDER BY dpa.score DESC, dpa.word_count DESC, dpa.time_seconds) AS rank_position
   FROM daily_puzzle_attempts dpa
     LEFT JOIN profiles p ON dpa.player_id = p.id;
REVOKE ALL ON public.daily_puzzle_leaderboard FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON public.daily_puzzle_leaderboard TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON public.daily_puzzle_leaderboard TO authenticated;
GRANT ALL ON public.daily_puzzle_leaderboard TO service_role;
COMMENT ON VIEW public.daily_puzzle_leaderboard IS 'Daily puzzle leaderboard with custom avatar support';

CREATE VIEW public.daily_puzzle_season_leaderboard WITH (security_invoker=true) AS
 WITH current_agg AS (
         SELECT a.player_id,
            a.language,
            s.id AS season_id,
            COALESCE(sum(a.score), 0::bigint) AS season_score,
            COALESCE(sum(a.word_count), 0::bigint) AS total_words,
            count(*) AS attempts,
            max(a.completed_at) AS last_played_at
           FROM daily_puzzle_attempts a
             JOIN seasons s ON a.puzzle_date >= s.start_date::date AND a.puzzle_date < s.end_date::date
          WHERE a.player_id IS NOT NULL
          GROUP BY a.player_id, a.language, s.id
        ), prior_carry AS (
         SELECT c.player_id,
            c.language,
            c.season_id + 1 AS season_id,
            floor(c.season_score::numeric * 0.10)::bigint AS carry_score
           FROM current_agg c
          WHERE c.season_score > 0
        ), combined AS (
         SELECT COALESCE(c.player_id, p.player_id) AS player_id,
            COALESCE(c.language, p.language) AS language,
            COALESCE(c.season_id, p.season_id) AS season_id,
            COALESCE(c.season_score, 0::bigint) + COALESCE(p.carry_score, 0::bigint) AS season_score,
            COALESCE(c.total_words, 0::bigint) AS total_words,
            COALESCE(c.attempts, 0::bigint) AS attempts,
            c.last_played_at
           FROM current_agg c
             FULL JOIN prior_carry p ON c.player_id = p.player_id AND c.language = p.language AND c.season_id = p.season_id
        )
 SELECT combined.season_id,
    combined.player_id,
    pr.username,
    pr.avatar_color,
    combined.language,
    combined.season_score,
    combined.total_words,
    combined.attempts,
    combined.last_played_at,
    row_number() OVER (PARTITION BY combined.season_id, combined.language ORDER BY combined.season_score DESC, combined.total_words DESC, combined.last_played_at) AS rank_position
   FROM combined
     LEFT JOIN profiles pr ON pr.id = combined.player_id;
REVOKE ALL ON public.daily_puzzle_season_leaderboard FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON public.daily_puzzle_season_leaderboard TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON public.daily_puzzle_season_leaderboard TO authenticated;
GRANT ALL ON public.daily_puzzle_season_leaderboard TO service_role;

CREATE VIEW public.daily_word_hunt_leaderboard WITH (security_invoker=on, security_barrier=on) AS
 SELECT dwa.puzzle_date,
    dwa.puzzle_number,
    dwa.language,
    dwa.player_id,
    dwa.guest_fingerprint,
    COALESCE(p.display_name, dwa.display_name, 'Guest Player'::text) AS display_name,
    COALESCE(p.avatar_color, dwa.avatar_color, '#FFE135'::text) AS avatar_color,
    p.avatar_image,
    p.profile_picture_url,
    p.avatar_config AS custom_avatar,
    COALESCE(p.country_code, dwa.country_code) AS country_code,
    dwa.solved,
    dwa.attempts_used,
    dwa.efficiency_score,
    dwa.life_remaining,
    dwa.words_discovered,
    dwa.completed_at,
    row_number() OVER (PARTITION BY dwa.puzzle_date, dwa.language ORDER BY dwa.solved DESC, dwa.efficiency_score DESC NULLS LAST, dwa.attempts_used, dwa.completed_at) AS rank_position
   FROM daily_word_hunt_attempts dwa
     LEFT JOIN profiles p ON dwa.player_id = p.id;
REVOKE ALL ON public.daily_word_hunt_leaderboard FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON public.daily_word_hunt_leaderboard TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON public.daily_word_hunt_leaderboard TO authenticated;
GRANT ALL ON public.daily_word_hunt_leaderboard TO service_role;
COMMENT ON VIEW public.daily_word_hunt_leaderboard IS 'Daily Word Hunt leaderboard with custom avatar support';

CREATE VIEW public.daily_word_hunt_season_leaderboard WITH (security_invoker=true) AS
 WITH current_agg AS (
         SELECT a.player_id,
            a.language,
            s.id AS season_id,
            sum(
                CASE
                    WHEN a.solved THEN 1
                    ELSE 0
                END) AS solves,
            COALESCE(sum(a.efficiency_score), 0::bigint) AS season_score,
            count(*) AS attempts,
            max(a.completed_at) AS last_played_at
           FROM daily_word_hunt_attempts a
             JOIN seasons s ON a.puzzle_date >= s.start_date::date AND a.puzzle_date < s.end_date::date
          WHERE a.player_id IS NOT NULL
          GROUP BY a.player_id, a.language, s.id
        ), prior_carry AS (
         SELECT c.player_id,
            c.language,
            c.season_id + 1 AS season_id,
            floor(c.season_score::numeric * 0.10)::bigint AS carry_score
           FROM current_agg c
          WHERE c.season_score > 0
        ), combined AS (
         SELECT COALESCE(c.player_id, p.player_id) AS player_id,
            COALESCE(c.language, p.language) AS language,
            COALESCE(c.season_id, p.season_id) AS season_id,
            COALESCE(c.solves, 0::bigint) AS solves,
            COALESCE(c.season_score, 0::bigint) + COALESCE(p.carry_score, 0::bigint) AS season_score,
            COALESCE(c.attempts, 0::bigint) AS attempts,
            c.last_played_at
           FROM current_agg c
             FULL JOIN prior_carry p ON c.player_id = p.player_id AND c.language::text = p.language::text AND c.season_id = p.season_id
        )
 SELECT combined.season_id,
    combined.player_id,
    pr.username,
    pr.avatar_color,
    combined.language,
    combined.solves,
    combined.season_score,
    combined.attempts,
    combined.last_played_at,
    row_number() OVER (PARTITION BY combined.season_id, combined.language ORDER BY combined.season_score DESC, combined.solves DESC, combined.last_played_at) AS rank_position
   FROM combined
     LEFT JOIN profiles pr ON pr.id = combined.player_id;
REVOKE ALL ON public.daily_word_hunt_season_leaderboard FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON public.daily_word_hunt_season_leaderboard TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON public.daily_word_hunt_season_leaderboard TO authenticated;
GRANT ALL ON public.daily_word_hunt_season_leaderboard TO service_role;

CREATE VIEW public.daily_word_tower_leaderboard WITH (security_invoker=on, security_barrier=on) AS
 SELECT dwt.puzzle_date,
    dwt.language,
    dwt.player_id,
    dwt.guest_fingerprint,
    COALESCE(p.display_name, dwt.display_name, 'Guest Player'::text) AS display_name,
    COALESCE(p.avatar_color, dwt.avatar_color, '#6366f1'::text) AS avatar_color,
    p.avatar_config AS custom_avatar,
    COALESCE(p.country_code, dwt.country_code) AS country_code,
    dwt.best_height_m,
    dwt.floors,
    dwt.longest_word,
    dwt.completed_at,
    row_number() OVER (PARTITION BY dwt.puzzle_date, dwt.language ORDER BY dwt.best_height_m DESC, dwt.floors DESC, dwt.completed_at) AS rank_position,
    dwt.tower_words
   FROM daily_word_tower_attempts dwt
     LEFT JOIN profiles p ON dwt.player_id = p.id;
REVOKE ALL ON public.daily_word_tower_leaderboard FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON public.daily_word_tower_leaderboard TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON public.daily_word_tower_leaderboard TO authenticated;
GRANT ALL ON public.daily_word_tower_leaderboard TO service_role;

CREATE VIEW public.daily_word_wheel_leaderboard WITH (security_invoker=on, security_barrier=on) AS
 SELECT dwa.puzzle_date,
    dwa.puzzle_number,
    dwa.language,
    dwa.player_id,
    dwa.guest_fingerprint,
    COALESCE(p.display_name, dwa.display_name, 'Guest Player'::text) AS display_name,
    COALESCE(p.avatar_color, dwa.avatar_color, '#6366f1'::text) AS avatar_color,
    p.avatar_image,
    p.profile_picture_url,
    p.avatar_config AS custom_avatar,
    COALESCE(p.country_code, dwa.country_code::text) AS country_code,
    dwa.score,
    dwa.word_count,
    dwa.longest_word,
    dwa.time_seconds,
    dwa.center_letter,
    dwa.completed_at,
    row_number() OVER (PARTITION BY dwa.puzzle_date, dwa.language ORDER BY dwa.score DESC, dwa.word_count DESC, dwa.completed_at) AS rank_position
   FROM daily_word_wheel_attempts dwa
     LEFT JOIN profiles p ON dwa.player_id = p.id;
REVOKE ALL ON public.daily_word_wheel_leaderboard FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON public.daily_word_wheel_leaderboard TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON public.daily_word_wheel_leaderboard TO authenticated;
GRANT ALL ON public.daily_word_wheel_leaderboard TO service_role;
COMMENT ON VIEW public.daily_word_wheel_leaderboard IS 'Daily Word Wheel leaderboard with avatar support';

CREATE VIEW public.daily_word_wheel_season_leaderboard WITH (security_invoker=true) AS
 WITH current_agg AS (
         SELECT a.player_id,
            a.language,
            s.id AS season_id,
            COALESCE(sum(a.score), 0::bigint) AS season_score,
            COALESCE(sum(a.word_count), 0::bigint) AS total_words,
            count(*) AS attempts,
            max(a.completed_at) AS last_played_at
           FROM daily_word_wheel_attempts a
             JOIN seasons s ON a.puzzle_date >= s.start_date::date AND a.puzzle_date < s.end_date::date
          WHERE a.player_id IS NOT NULL
          GROUP BY a.player_id, a.language, s.id
        ), prior_carry AS (
         SELECT c.player_id,
            c.language,
            c.season_id + 1 AS season_id,
            floor(c.season_score::numeric * 0.10)::bigint AS carry_score
           FROM current_agg c
          WHERE c.season_score > 0
        ), combined AS (
         SELECT COALESCE(c.player_id, p.player_id) AS player_id,
            COALESCE(c.language, p.language) AS language,
            COALESCE(c.season_id, p.season_id) AS season_id,
            COALESCE(c.season_score, 0::bigint) + COALESCE(p.carry_score, 0::bigint) AS season_score,
            COALESCE(c.total_words, 0::bigint) AS total_words,
            COALESCE(c.attempts, 0::bigint) AS attempts,
            c.last_played_at
           FROM current_agg c
             FULL JOIN prior_carry p ON c.player_id = p.player_id AND c.language::text = p.language::text AND c.season_id = p.season_id
        )
 SELECT combined.season_id,
    combined.player_id,
    pr.username,
    pr.avatar_color,
    combined.language,
    combined.season_score,
    combined.total_words,
    combined.attempts,
    combined.last_played_at,
    row_number() OVER (PARTITION BY combined.season_id, combined.language ORDER BY combined.season_score DESC, combined.total_words DESC, combined.last_played_at) AS rank_position
   FROM combined
     LEFT JOIN profiles pr ON pr.id = combined.player_id;
REVOKE ALL ON public.daily_word_wheel_season_leaderboard FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON public.daily_word_wheel_season_leaderboard TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON public.daily_word_wheel_season_leaderboard TO authenticated;
GRANT ALL ON public.daily_word_wheel_season_leaderboard TO service_role;

CREATE VIEW public.single_player_top_scores WITH (security_invoker=true, security_barrier=true) AS
 SELECT guest_fingerprint,
    username,
    avatar_color,
    total_score,
    games_played,
    best_score,
    longest_word,
    rank() OVER (ORDER BY total_score DESC) AS rank_position,
    updated_at
   FROM single_player_leaderboard
  WHERE games_played > 0
  ORDER BY total_score DESC
 LIMIT 100;
REVOKE ALL ON public.single_player_top_scores FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON public.single_player_top_scores TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON public.single_player_top_scores TO authenticated;
GRANT ALL ON public.single_player_top_scores TO service_role;

CREATE VIEW public.word_hunt_alltime_leaderboard WITH (security_invoker=on, security_barrier=on) AS
 SELECT dwa.player_id::text AS player_identifier,
    dwa.player_id,
    max(dwa.guest_fingerprint) AS guest_fingerprint,
    max(dwa.language::text) AS language,
    COALESCE(p.display_name, max(dwa.display_name), 'Guest Player'::text) AS display_name,
    COALESCE(p.avatar_color, max(dwa.avatar_color), '#FFE135'::text) AS avatar_color,
    p.avatar_image,
    p.profile_picture_url,
    p.avatar_config AS custom_avatar,
    COALESCE(p.country_code, max(dwa.country_code)) AS country_code,
    sum(
        CASE
            WHEN dwa.solved THEN COALESCE(dwa.efficiency_score, 0)
            ELSE 0
        END)::integer AS total_efficiency_score,
    count(*)::integer AS total_games,
    count(*) FILTER (WHERE dwa.solved)::integer AS games_won,
    round(avg(dwa.attempts_used) FILTER (WHERE dwa.solved), 1) AS avg_attempts,
    max(dwa.efficiency_score) FILTER (WHERE dwa.solved) AS best_efficiency,
    max(dwa.completed_at) AS last_played_at,
    row_number() OVER (ORDER BY (sum(
        CASE
            WHEN dwa.solved THEN COALESCE(dwa.efficiency_score, 0)
            ELSE 0
        END)) DESC, (count(*) FILTER (WHERE dwa.solved)) DESC, (max(dwa.completed_at)) DESC) AS rank_position
   FROM daily_word_hunt_attempts dwa
     LEFT JOIN profiles p ON dwa.player_id = p.id
  WHERE dwa.player_id IS NOT NULL
  GROUP BY dwa.player_id, p.display_name, p.avatar_color, p.avatar_image, p.profile_picture_url, p.avatar_config, p.country_code;
REVOKE ALL ON public.word_hunt_alltime_leaderboard FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON public.word_hunt_alltime_leaderboard TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON public.word_hunt_alltime_leaderboard TO authenticated;
GRANT ALL ON public.word_hunt_alltime_leaderboard TO service_role;
COMMENT ON VIEW public.word_hunt_alltime_leaderboard IS 'All-time Word Hunt leaderboard — aggregates each player across ALL languages and ranks globally.';

CREATE VIEW public.word_wheel_alltime_leaderboard WITH (security_invoker=on, security_barrier=on) AS
 SELECT dwa.player_id::text AS player_identifier,
    dwa.player_id,
    max(dwa.guest_fingerprint) AS guest_fingerprint,
    max(dwa.language::text) AS language,
    COALESCE(p.display_name, max(dwa.display_name), 'Guest Player'::text) AS display_name,
    COALESCE(p.avatar_color, max(dwa.avatar_color), '#6366f1'::text) AS avatar_color,
    p.avatar_image,
    p.profile_picture_url,
    p.avatar_config AS custom_avatar,
    COALESCE(p.country_code, max(dwa.country_code::text)) AS country_code,
    sum(COALESCE(dwa.score, 0))::integer AS total_efficiency_score,
    count(*)::integer AS total_games,
    count(*) FILTER (WHERE dwa.score > 0)::integer AS games_won,
    NULL::numeric AS avg_attempts,
    max(dwa.score) AS best_efficiency,
    max(dwa.completed_at) AS last_played_at,
    row_number() OVER (ORDER BY (sum(COALESCE(dwa.score, 0))) DESC, (count(*)) DESC, (max(dwa.completed_at)) DESC) AS rank_position
   FROM daily_word_wheel_attempts dwa
     LEFT JOIN profiles p ON dwa.player_id = p.id
  WHERE dwa.player_id IS NOT NULL
  GROUP BY dwa.player_id, p.display_name, p.avatar_color, p.avatar_image, p.profile_picture_url, p.avatar_config, p.country_code;
REVOKE ALL ON public.word_wheel_alltime_leaderboard FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON public.word_wheel_alltime_leaderboard TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON public.word_wheel_alltime_leaderboard TO authenticated;
GRANT ALL ON public.word_wheel_alltime_leaderboard TO service_role;
COMMENT ON VIEW public.word_wheel_alltime_leaderboard IS 'All-time Word Wheel leaderboard — aggregates each player across ALL languages and ranks globally.';

CREATE OR REPLACE FUNCTION public.search_players(p_query text, p_limit integer DEFAULT 20)
 RETURNS TABLE(player_id uuid, username text, avatar_color text, total_score integer, ranked_mmr integer, similarity real)
 LANGUAGE plpgsql
 STABLE
 SET search_path TO 'public'
AS $function$
BEGIN
    RETURN QUERY
    SELECT
        p.id as player_id,
        p.username,
        p.avatar_color,
        p.total_score,
        p.ranked_mmr,
        SIMILARITY(p.username, p_query) as similarity
    FROM profiles p
    WHERE p.username ILIKE '%' || p_query || '%'
       OR SIMILARITY(p.username, p_query) > 0.2
    ORDER BY
        CASE WHEN p.username ILIKE p_query || '%' THEN 0 ELSE 1 END,
        SIMILARITY(p.username, p_query) DESC
    LIMIT p_limit;
END;
$function$;
REVOKE ALL ON FUNCTION public.search_players(text,integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.search_players(text,integer) TO PUBLIC, anon, authenticated, service_role;

CREATE OR REPLACE FUNCTION public.sync_profile_to_leaderboard()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_season_id INTEGER;
BEGIN
  v_season_id := COALESCE(get_current_season_id(), 1);

  INSERT INTO leaderboard (
    player_id, username, display_name, avatar_color,
    avatar_image, profile_picture_url,
    total_score, games_played, games_won, ranked_mmr,
    season_id, last_updated
  ) VALUES (
    NEW.id, NEW.username, NEW.display_name, NEW.avatar_color,
    NEW.avatar_image, NEW.profile_picture_url,
    0, 0, 0, COALESCE(NEW.ranked_mmr, 1000),
    v_season_id, NOW()
  )
  ON CONFLICT (player_id, season_id) DO UPDATE SET
    username             = EXCLUDED.username,
    display_name         = EXCLUDED.display_name,
    avatar_color         = EXCLUDED.avatar_color,
    avatar_image         = EXCLUDED.avatar_image,
    profile_picture_url  = EXCLUDED.profile_picture_url,
    last_updated         = NOW();
  RETURN NEW;
END;
$function$;
REVOKE ALL ON FUNCTION public.sync_profile_to_leaderboard() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.sync_profile_to_leaderboard() TO service_role;

CREATE OR REPLACE FUNCTION public.get_past_season_leaderboard(p_season_id integer, p_limit integer DEFAULT 50)
 RETURNS TABLE(player_id uuid, username text, display_name text, total_score integer, games_played integer, games_won integer, ranked_mmr integer, rank_position integer, peak_tier text, avatar_color text, avatar_image text, avatar_config jsonb)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT sl.player_id,
         sl.username,
         COALESCE(NULLIF(sl.display_name, ''), p.display_name) AS display_name,
         sl.total_score, sl.games_played, sl.games_won,
         sl.ranked_mmr, sl.rank_position, sl.peak_tier,
         p.avatar_color, p.avatar_image, p.avatar_config
    FROM season_leaderboards sl
    LEFT JOIN profiles p ON p.id = sl.player_id
   WHERE sl.season_id = p_season_id
     AND COALESCE(sl.total_score, 0) > 0
   ORDER BY sl.rank_position ASC
   LIMIT p_limit;
$function$;
REVOKE ALL ON FUNCTION public.get_past_season_leaderboard(integer,integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_past_season_leaderboard(integer,integer) TO PUBLIC, anon, authenticated, service_role;

CREATE OR REPLACE FUNCTION public.get_my_profile()
 RETURNS TABLE(id uuid, username text, display_name text, avatar_color text, total_games integer, total_score integer, ranked_mmr integer)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
    RETURN QUERY
    SELECT
        p.id,
        p.username,
        p.display_name,
        p.avatar_color,
        p.total_games,
        p.total_score,
        p.ranked_mmr
    FROM profiles p
    WHERE p.id = auth.uid();
END;
$function$;
REVOKE ALL ON FUNCTION public.get_my_profile() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_my_profile() TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.get_leaderboard(p_limit integer DEFAULT 100, p_offset integer DEFAULT 0, p_order_by text DEFAULT 'total_score'::text, p_season_id integer DEFAULT NULL::integer)
 RETURNS TABLE(player_id uuid, username text, display_name text, avatar_color text, avatar_image text, avatar_config jsonb, total_score integer, games_played integer, games_won integer, ranked_mmr integer, rank_position bigint, season_id integer, chosen_title text, player_level integer)
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE v_season_id INTEGER;
BEGIN
  v_season_id := COALESCE(p_season_id, public.get_current_season_id(), 1);
  IF v_season_id = 0 THEN
    RETURN QUERY
    SELECT pr.id, pr.username, NULLIF(pr.display_name, ''), pr.avatar_color, pr.avatar_image, pr.avatar_config,
           COALESCE(pr.total_score,0), COALESCE(pr.total_games,0), COALESCE(pr.casual_wins,0)+COALESCE(pr.ranked_wins,0),
           COALESCE(pr.ranked_mmr,1000),
           ROW_NUMBER() OVER (ORDER BY COALESCE(pr.total_score,0) DESC, COALESCE(pr.total_games,0) DESC), 0,
           pr.chosen_title, COALESCE(pr.current_level, 1)
      FROM profiles pr
     WHERE COALESCE(pr.total_score,0) > 0
       AND NOT COALESCE(pr.is_test_account, false)
       AND NOT (public.is_placeholder_name(pr.display_name) AND public.is_placeholder_name(pr.username))
     ORDER BY COALESCE(pr.total_score,0) DESC, COALESCE(pr.total_games,0) DESC
     LIMIT p_limit OFFSET p_offset;
    RETURN;
  END IF;
  IF p_order_by = 'ranked_mmr' THEN
    RETURN QUERY
    SELECT l.player_id, l.username, l.display_name, l.avatar_color, l.avatar_image, l.avatar_config,
           l.total_score, l.games_played, l.games_won, l.ranked_mmr,
           ROW_NUMBER() OVER (ORDER BY l.ranked_mmr DESC, l.games_won DESC), l.season_id,
           pr.chosen_title, COALESCE(pr.current_level, 1)
      FROM leaderboard l
      LEFT JOIN profiles pr ON pr.id = l.player_id
     WHERE l.season_id = v_season_id AND COALESCE(l.total_score,0) > 0
       AND NOT COALESCE(pr.is_test_account, false)
       AND NOT (public.is_placeholder_name(l.display_name) AND public.is_placeholder_name(l.username))
     ORDER BY l.ranked_mmr DESC, l.games_won DESC LIMIT p_limit OFFSET p_offset;
  ELSE
    RETURN QUERY
    SELECT l.player_id, l.username, l.display_name, l.avatar_color, l.avatar_image, l.avatar_config,
           l.total_score, l.games_played, l.games_won, l.ranked_mmr,
           ROW_NUMBER() OVER (ORDER BY l.total_score DESC, l.games_played DESC), l.season_id,
           pr.chosen_title, COALESCE(pr.current_level, 1)
      FROM leaderboard l
      LEFT JOIN profiles pr ON pr.id = l.player_id
     WHERE l.season_id = v_season_id AND COALESCE(l.total_score,0) > 0
       AND NOT COALESCE(pr.is_test_account, false)
       AND NOT (public.is_placeholder_name(l.display_name) AND public.is_placeholder_name(l.username))
     ORDER BY l.total_score DESC, l.games_played DESC LIMIT p_limit OFFSET p_offset;
  END IF;
END $function$;
REVOKE ALL ON FUNCTION public.get_leaderboard(integer,integer,text,integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_leaderboard(integer,integer,text,integer) TO anon, authenticated, service_role;

CREATE OR REPLACE FUNCTION public.recompute_current_season_leaderboard(p_player_id uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_sid int; v_start timestamptz; v_end timestamptz;
  v_score numeric := 0; v_games bigint := 0; v_wins bigint := 0;
  v_username text; v_display text; v_color text; v_mmr int;
BEGIN
  SELECT id, start_date, end_date INTO v_sid, v_start, v_end
  FROM seasons WHERE now() >= start_date AND now() < end_date
  ORDER BY start_date DESC LIMIT 1;
  IF v_sid IS NULL THEN RETURN; END IF;

  SELECT username, display_name, avatar_color, COALESCE(ranked_mmr, 1000)
  INTO v_username, v_display, v_color, v_mmr
  FROM profiles WHERE id = p_player_id;
  IF v_username IS NULL THEN RETURN; END IF;

  WITH first_hunt AS (
    SELECT DISTINCT ON (puzzle_date, language) completed_at, solved, efficiency_score
    FROM daily_word_hunt_attempts WHERE player_id = p_player_id
    ORDER BY puzzle_date, language, completed_at ASC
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
    (player_id, season_id, username, display_name, avatar_color,
     total_score, games_played, games_won, ranked_mmr, last_updated)
  VALUES
    (p_player_id, v_sid, v_username, v_display, v_color,
     GREATEST(0, v_score)::int, GREATEST(0, v_games)::int,
     LEAST(GREATEST(0, v_games), GREATEST(0, v_wins))::int, v_mmr, now())
  ON CONFLICT (player_id, season_id) DO UPDATE SET
    total_score=EXCLUDED.total_score, games_played=EXCLUDED.games_played, games_won=EXCLUDED.games_won,
    username=EXCLUDED.username, display_name=EXCLUDED.display_name,
    avatar_color=EXCLUDED.avatar_color, ranked_mmr=EXCLUDED.ranked_mmr, last_updated=now();
END;
$function$;
REVOKE ALL ON FUNCTION public.recompute_current_season_leaderboard(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.recompute_current_season_leaderboard(uuid) TO service_role;

CREATE OR REPLACE FUNCTION public.handle_new_user()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_oauth_name TEXT;
  v_email_prefix TEXT := split_part(COALESCE(NEW.email, ''), '@', 1);
  v_meta JSONB := COALESCE(NEW.raw_user_meta_data, '{}'::jsonb);
  v_utm_source TEXT := left(NULLIF(TRIM(v_meta->>'utm_source'), ''), 200);
  v_utm_medium TEXT := left(NULLIF(TRIM(v_meta->>'utm_medium'), ''), 200);
  v_utm_campaign TEXT := left(NULLIF(TRIM(v_meta->>'utm_campaign'), ''), 200);
  v_referrer TEXT := left(NULLIF(TRIM(v_meta->>'referrer_domain'), ''), 200);
  v_landing_path TEXT := left(NULLIF(TRIM(v_meta->>'landing_path'), ''), 500);
  v_signup_surface TEXT := left(NULLIF(TRIM(v_meta->>'signup_surface'), ''), 100);
  v_language TEXT := NULLIF(lower(left(TRIM(COALESCE(v_meta->>'language', '')), 8)), '');
  v_country TEXT := upper(left(NULLIF(TRIM(v_meta->>'country_code'), ''), 2));
  v_role public.user_role := CASE
    WHEN v_meta->>'intended_role' = 'teacher' THEN 'teacher'::public.user_role
    ELSE 'student'::public.user_role
  END;
BEGIN
  IF v_language IS NOT NULL AND v_language NOT IN ('he', 'en', 'sv', 'ja', 'es', 'ru') THEN
    v_language := NULL;
  END IF;
  IF v_country IS NOT NULL AND v_country !~ '^[A-Z]{2}$' THEN
    v_country := NULL;
  END IF;
  IF v_country IN ('XX', 'T1') THEN
    v_country := NULL;
  END IF;

  v_oauth_name := NULLIF(TRIM(COALESCE(
    v_meta->>'full_name',
    v_meta->>'name',
    v_meta->'custom_claims'->>'global_name',
    v_meta->>'preferred_username',
    v_meta->>'user_name',
    CASE WHEN v_email_prefix ~* '^[0-9a-f-]{12,}$' AND v_email_prefix ~ '[0-9]' THEN NULL ELSE v_email_prefix END
  )), '');

  INSERT INTO public.profiles (
    id, username, display_name, avatar_color, has_customized_profile,
    utm_source, utm_medium, utm_campaign, referrer, landing_path, signup_surface,
    language, country_code, user_role
  )
  VALUES (
    NEW.id,
    COALESCE(v_meta->>'username', 'Player_' || substr(NEW.id::text, 1, 8)),
    v_oauth_name,
    COALESCE(v_meta->>'avatar_color', '#4F46E5'),
    v_oauth_name IS NOT NULL,
    v_utm_source,
    v_utm_medium,
    v_utm_campaign,
    v_referrer,
    v_landing_path,
    v_signup_surface,
    v_language,
    v_country,
    v_role
  );
  RETURN NEW;
END;
$function$;
REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.handle_new_user() TO service_role;

CREATE OR REPLACE FUNCTION public.get_friend_threads(p_user_id uuid)
 RETURNS TABLE(friend_id uuid, username text, display_name text, avatar_color text, avatar_image text, avatar_config jsonb, last_seen_at timestamp with time zone, last_message text, last_message_at timestamp with time zone, last_message_sender_id uuid, unread_count bigint)
 LANGUAGE sql
 STABLE
 SET search_path TO ''
AS $function$
  WITH friend_ids AS (
    SELECT CASE WHEN f.user_id = p_user_id THEN f.friend_id ELSE f.user_id END AS fid
    FROM public.friends f
    WHERE f.status = 'accepted'
      AND (f.user_id = p_user_id OR f.friend_id = p_user_id)
  ),
  last_msgs AS (
    SELECT DISTINCT ON (sub.other)
      sub.other, sub.message, sub.created_at, sub.sender_id
    FROM (
      SELECT
        CASE WHEN m.sender_id = p_user_id THEN m.recipient_id ELSE m.sender_id END AS other,
        m.message, m.created_at, m.sender_id
      FROM public.friend_messages m
      WHERE (m.sender_id = p_user_id AND m.deleted_for_sender = false)
         OR (m.recipient_id = p_user_id AND m.deleted_for_recipient = false)
    ) sub
    ORDER BY sub.other, sub.created_at DESC
  ),
  unread AS (
    SELECT m.sender_id, count(*) AS cnt
    FROM public.friend_messages m
    WHERE m.recipient_id = p_user_id
      AND m.read = false
      AND m.deleted_for_recipient = false
    GROUP BY m.sender_id
  )
  SELECT
    fi.fid,
    pr.username,
    pr.display_name,
    pr.avatar_color,
    pr.avatar_image,
    pr.avatar_config,
    pr.last_seen_at,
    lm.message,
    lm.created_at,
    lm.sender_id,
    COALESCE(u.cnt, 0)
  FROM friend_ids fi
  JOIN last_msgs lm ON lm.other = fi.fid
  -- public_profiles, NOT profiles: the caller cannot SELECT another player's
  -- profile row, and this function is deliberately not SECURITY DEFINER.
  JOIN public.public_profiles pr ON pr.id = fi.fid
  LEFT JOIN unread u ON u.sender_id = fi.fid
  ORDER BY lm.created_at DESC;
$function$;
REVOKE ALL ON FUNCTION public.get_friend_threads(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_friend_threads(uuid) TO PUBLIC, anon, authenticated, service_role;

CREATE TRIGGER profile_to_leaderboard_sync
  AFTER INSERT OR UPDATE OF username, display_name, avatar_color, avatar_image, profile_picture_url ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.sync_profile_to_leaderboard();

ALTER TABLE public.profiles DROP COLUMN avatar_emoji;
ALTER TABLE public.leaderboard DROP COLUMN avatar_emoji;
ALTER TABLE public.single_player_leaderboard DROP COLUMN avatar_emoji;
ALTER TABLE public.daily_puzzle_attempts DROP COLUMN avatar_emoji;
ALTER TABLE public.daily_word_hunt_attempts DROP COLUMN avatar_emoji;
ALTER TABLE public.daily_word_wheel_attempts DROP COLUMN avatar_emoji;
ALTER TABLE public.daily_word_tower_attempts DROP COLUMN avatar_emoji;
ALTER TABLE public.connections_daily_scores DROP COLUMN avatar_emoji;
ALTER TABLE public.custom_puzzle_attempts DROP COLUMN avatar_emoji;
ALTER TABLE public.score_challenges DROP COLUMN creator_avatar_emoji;
ALTER TABLE public.score_challenge_attempts DROP COLUMN avatar_emoji;

NOTIFY pgrst, 'reload schema';
COMMIT;
