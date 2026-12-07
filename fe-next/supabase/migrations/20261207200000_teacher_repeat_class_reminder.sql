-- "Same class, same time": remind a teacher 45-75 minutes before the weekday and hour they ran a class last week.
-- The cron reads real-class rounds of the last 15 days by start time, so index that scan.
-- Idempotent. Requires vault secret 'cron_secret'. Sends dedupe in teacher_lifecycle_sends (kind repeat_class).

CREATE INDEX IF NOT EXISTS classroom_rounds_started_at_idx
  ON public.classroom_rounds (started_at);

SELECT cron.unschedule(jobid) FROM cron.job WHERE jobname = 'teacher-repeat-class';

SELECT cron.schedule(
  'teacher-repeat-class',
  '5,20,35,50 * * * *',
  $$
  SELECT net.http_post(
    url := 'https://www.lexiclash.live/api/cron/teacher-repeat-class',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'x-cron-secret', (SELECT decrypted_secret FROM vault.decrypted_secrets WHERE name = 'cron_secret')
    ),
    body := '{}'::jsonb,
    timeout_milliseconds := 120000
  );
  $$
);
