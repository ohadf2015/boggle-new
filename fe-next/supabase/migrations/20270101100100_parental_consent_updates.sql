-- From the app an account holder may withdraw a consent record, nothing else. Setting
-- it active again or editing its details is left to the server.
SET LOCAL lock_timeout = '2s';

CREATE OR REPLACE FUNCTION public.guard_parental_consent_updates()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
BEGIN
  IF current_user IN ('anon', 'authenticated')
     AND (
       (OLD.revoked_at IS NOT NULL AND NEW.revoked_at IS NULL)
       OR to_jsonb(NEW) - 'revoked_at' - 'updated_at' IS DISTINCT FROM to_jsonb(OLD) - 'revoked_at' - 'updated_at'
     )
  THEN
    RAISE EXCEPTION 'a consent record can only be withdrawn' USING ERRCODE = '42501';
  END IF;
  RETURN NEW;
END;
$function$;

DROP TRIGGER IF EXISTS guard_parental_consent_updates ON public.parental_consents;
CREATE TRIGGER guard_parental_consent_updates
  BEFORE UPDATE ON public.parental_consents
  FOR EACH ROW EXECUTE FUNCTION public.guard_parental_consent_updates();
