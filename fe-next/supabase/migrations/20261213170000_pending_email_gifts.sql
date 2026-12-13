-- Gifts for players who play as guests: held on an email, delivered into the gift box
-- (admin_gift_messages) when an account with that email is confirmed.
-- Additive and idempotent; service-role only (RLS on, no policies); not in realtime.

CREATE TABLE IF NOT EXISTS public.pending_email_gifts (
  id            uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  email         text        NOT NULL CHECK (email = lower(email)),
  sender_id     uuid        REFERENCES public.profiles(id) ON DELETE SET NULL,
  title         varchar(100) NOT NULL,
  message       text        NOT NULL,
  template_type varchar     NOT NULL DEFAULT 'thank_you' CHECK (template_type IN ('top_player', 'feedback_request', 'thank_you', 'custom')),
  xp_amount     integer NOT NULL DEFAULT 0 CHECK (xp_amount BETWEEN 0 AND 10000),
  coin_amount   integer NOT NULL DEFAULT 0 CHECK (coin_amount BETWEEN 0 AND 10000),
  badge_id      text        REFERENCES public.collectible_items(id) ON DELETE SET NULL,
  avatar_part   text,
  delivered_to  uuid        REFERENCES public.profiles(id) ON DELETE SET NULL,
  delivered_at  timestamptz,
  created_at    timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS pending_email_gifts_open_email_idx
  ON public.pending_email_gifts (email) WHERE delivered_at IS NULL;

ALTER TABLE public.pending_email_gifts ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.pending_email_gifts FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.pending_email_gifts TO service_role;

CREATE OR REPLACE FUNCTION public.deliver_pending_email_gifts()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  g record;
BEGIN
  IF NEW.email IS NULL OR NEW.email_confirmed_at IS NULL THEN
    RETURN NEW;
  END IF;

  BEGIN
    IF NOT EXISTS (SELECT 1 FROM public.profiles WHERE id = NEW.id) THEN
      RETURN NEW;
    END IF;

    FOR g IN
      SELECT * FROM public.pending_email_gifts
      WHERE email = lower(NEW.email) AND delivered_at IS NULL
      FOR UPDATE
    LOOP
      INSERT INTO public.admin_gift_messages
        (recipient_id, sender_id, title, message, template_type, xp_amount, coin_amount, badge_id)
      VALUES
        (NEW.id, g.sender_id, g.title, g.message, g.template_type, g.xp_amount, g.coin_amount, g.badge_id);

      IF g.avatar_part IS NOT NULL THEN
        UPDATE public.profiles
        SET premium_avatar_parts = COALESCE(premium_avatar_parts, '[]'::jsonb) || to_jsonb(g.avatar_part),
            updated_at = now()
        WHERE id = NEW.id
          AND NOT (COALESCE(premium_avatar_parts, '[]'::jsonb) ? g.avatar_part);
      END IF;

      UPDATE public.pending_email_gifts
      SET delivered_to = NEW.id, delivered_at = now()
      WHERE id = g.id;
    END LOOP;
  EXCEPTION WHEN OTHERS THEN
    RAISE WARNING 'deliver_pending_email_gifts(%): %', NEW.id, SQLERRM;
  END;

  RETURN NEW;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.deliver_pending_email_gifts() FROM PUBLIC, anon, authenticated;

-- "zz_" sorts after on_auth_user_created, which creates the profile on insert.
DROP TRIGGER IF EXISTS zz_deliver_pending_email_gifts ON auth.users;
CREATE TRIGGER zz_deliver_pending_email_gifts
  AFTER INSERT OR UPDATE OF email, email_confirmed_at ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.deliver_pending_email_gifts();
