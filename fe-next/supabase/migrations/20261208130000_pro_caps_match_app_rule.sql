-- The free-tier caps triggers ask teacher_has_pro_for_caps; the app asks
-- resolveProEntitlement (lib/education/proGrant.ts). They disagreed: a past_due
-- teacher inside the app's 7-day grace was Pro in the app but capped here, so a
-- student was refused "class full" while the dashboard said Pro; and a trialing
-- row whose trial ended long ago stayed uncapped here forever.

CREATE OR REPLACE FUNCTION public.teacher_has_pro_for_caps(p_teacher uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  select exists (
    select 1 from public.subscriptions s
    where s.user_id = p_teacher
      and s.tier = 'pro'
      and (
        (coalesce(s.source, 'polar') <> 'admin_grant' and (
          s.status = 'active'
          or (s.status = 'trialing' and (s.current_period_end is null or now() < s.current_period_end + interval '1 day'))
          or (s.status = 'past_due' and now() < least(s.provider_event_at, s.current_period_end) + interval '7 days')
        ))
        or (s.source = 'admin_grant' and s.status = 'active' and s.current_period_end > now())
      )
  ) or exists (
    select 1 from public.teacher_access_requests t
    where t.user_id = p_teacher and t.status = 'approved' and t.trial_expires_at > now()
  );
$$;

REVOKE ALL ON FUNCTION public.teacher_has_pro_for_caps(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.teacher_has_pro_for_caps(uuid) TO service_role;

-- Polar retries and parallel deliveries can land an older event after a newer
-- one. The app checks provider_event_at before writing, but that read and the
-- upsert are two statements; this keeps the newer state under the row lock.
-- Named to sort before set_subscriptions_updated_at, so a dropped event does
-- not bump updated_at either.
CREATE OR REPLACE FUNCTION public.subscriptions_keep_newer_provider_event()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF NEW.provider_event_at IS NOT NULL
     AND OLD.provider_event_at IS NOT NULL
     AND NEW.provider_event_at < OLD.provider_event_at THEN
    RETURN NULL;
  END IF;
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.subscriptions_keep_newer_provider_event() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS keep_newer_provider_event ON public.subscriptions;
CREATE TRIGGER keep_newer_provider_event
  BEFORE UPDATE ON public.subscriptions
  FOR EACH ROW EXECUTE FUNCTION public.subscriptions_keep_newer_provider_event();

-- An ended class game's code is looked up by game_code when its live record has expired.
CREATE INDEX IF NOT EXISTS classroom_rounds_game_code_idx ON public.classroom_rounds (game_code, completed_at DESC);
