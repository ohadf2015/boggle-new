-- The game server refuses social sends from a player an admin blocked, but the browser can also
-- insert messages and challenges directly. Restrictive policies apply the same rule there.
-- Mirrors restrictionFrom() in lib/moderation/restrictions.ts (ban, suspend, contact_block).
CREATE OR REPLACE FUNCTION public.social_send_allowed(p_target uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT NOT EXISTS (
    SELECT 1
    FROM public.moderation_actions m
    WHERE m.target_player_id = auth.uid()
      AND m.is_active
      AND (m.expires_at IS NULL OR m.expires_at > now())
      AND (m.action_type IN ('ban', 'suspend')
           OR (m.action_type = 'contact_block' AND m.other_player_id = p_target))
  );
$$;

-- Policies run as the signed-in user, so authenticated needs EXECUTE. It only answers about the caller.
REVOKE ALL ON FUNCTION public.social_send_allowed(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.social_send_allowed(uuid) TO authenticated, service_role;

DROP POLICY IF EXISTS friend_messages_not_blocked ON public.friend_messages;
CREATE POLICY friend_messages_not_blocked ON public.friend_messages
  AS RESTRICTIVE FOR INSERT TO authenticated
  WITH CHECK (public.social_send_allowed(recipient_id));

DROP POLICY IF EXISTS friend_challenges_not_blocked ON public.friend_challenges;
CREATE POLICY friend_challenges_not_blocked ON public.friend_challenges
  AS RESTRICTIVE FOR INSERT TO authenticated
  WITH CHECK (public.social_send_allowed(challenged_id));

DROP POLICY IF EXISTS async_board_challenges_not_blocked ON public.async_board_challenges;
CREATE POLICY async_board_challenges_not_blocked ON public.async_board_challenges
  AS RESTRICTIVE FOR INSERT TO authenticated
  WITH CHECK (public.social_send_allowed(challenged_id));
