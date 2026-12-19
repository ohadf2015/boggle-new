-- Hourly retry of the automatic class-link email for classes made while the mail provider refused (daily quota used up).
-- Idempotent. Requires vault secret 'cron_secret'. Sends dedupe in teacher_lifecycle_sends (kinds class_link_auto, class_link).

SELECT cron.unschedule(jobid) FROM cron.job WHERE jobname = 'teacher-class-link-retry';

SELECT cron.schedule(
  'teacher-class-link-retry',
  '25 * * * *',
  $$
  SELECT net.http_post(
    url := 'https://www.lexiclash.live/api/cron/teacher-class-link-retry',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'x-cron-secret', (SELECT decrypted_secret FROM vault.decrypted_secrets WHERE name = 'cron_secret')
    ),
    body := '{}'::jsonb,
    timeout_milliseconds := 120000
  );
  $$
);
