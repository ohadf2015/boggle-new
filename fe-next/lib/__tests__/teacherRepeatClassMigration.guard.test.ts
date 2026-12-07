import { readFileSync } from 'fs';
import { join } from 'path';
import { describe, expect, it } from 'vitest';

const sql = readFileSync(join(__dirname, '../../supabase/migrations/20261207200000_teacher_repeat_class_reminder.sql'), 'utf8');

describe('teacher repeat-class reminder migration', () => {
  it('Given the cron scan by start time, Then classroom_rounds is indexed on started_at, re-runnably', () => {
    expect(sql).toMatch(/CREATE INDEX IF NOT EXISTS \w+\s+ON public\.classroom_rounds \(started_at\)/);
  });

  it('Given the schedule, Then it reschedules idempotently every 15 minutes with the vault secret', () => {
    expect(sql).toMatch(/cron\.unschedule\(jobid\) FROM cron\.job WHERE jobname = 'teacher-repeat-class'/);
    expect(sql).toMatch(/cron\.schedule\(\s*'teacher-repeat-class',\s*'5,20,35,50 \* \* \* \*'/);
    expect(sql).toContain('https://www.lexiclash.live/api/cron/teacher-repeat-class');
    expect(sql).toContain("vault.decrypted_secrets WHERE name = 'cron_secret'");
  });

  it('never publishes a table to realtime', () => {
    expect(sql).not.toMatch(/ALTER PUBLICATION/i);
  });
});
