import { readFileSync } from 'fs';
import { join } from 'path';
import { describe, expect, it } from 'vitest';

const sql = readFileSync(join(__dirname, '../../supabase/migrations/20261218190000_teacher_class_link_retry_cron.sql'), 'utf8');

describe('teacher class-link retry migration', () => {
  it('Given the schedule, Then it reschedules idempotently every hour with the vault secret', () => {
    expect(sql).toMatch(/cron\.unschedule\(jobid\) FROM cron\.job WHERE jobname = 'teacher-class-link-retry'/);
    expect(sql).toMatch(/cron\.schedule\(\s*'teacher-class-link-retry',\s*'25 \* \* \* \*'/);
    expect(sql).toContain('https://www.lexiclash.live/api/cron/teacher-class-link-retry');
    expect(sql).toContain("vault.decrypted_secrets WHERE name = 'cron_secret'");
  });
});
