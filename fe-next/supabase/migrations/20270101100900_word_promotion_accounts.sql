-- A word is promoted by two registered accounts that are at least a day old.
-- Runs as owner to read account age; every other condition is unchanged.
SET LOCAL lock_timeout = '2s';

CREATE OR REPLACE FUNCTION public.word_scores_promote_on_threshold()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $function$
DECLARE
  authed_voter_count INTEGER;
BEGIN
  IF NEW.is_potentially_valid = FALSE
     AND (NEW.likes_count - NEW.dislikes_count) >= 8 THEN
    SELECT COUNT(DISTINCT v.user_id) INTO authed_voter_count
      FROM public.word_votes v
      JOIN auth.users u ON u.id = v.user_id
     WHERE v.word = NEW.word
       AND v.language = NEW.language
       AND v.vote_type = 'like'
       AND NOT COALESCE(u.is_anonymous, false)
       AND u.created_at < now() - interval '1 day';
    IF authed_voter_count >= 2 THEN
      NEW.is_potentially_valid := TRUE;
    END IF;
  END IF;
  RETURN NEW;
END;
$function$;

REVOKE ALL ON FUNCTION public.word_scores_promote_on_threshold() FROM PUBLIC, anon, authenticated;
