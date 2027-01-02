/**
 * From Polar's "subscription ended" to the emails that invite a teacher back: the real webhook
 * writes the row, the real daily job reads it. Only email, sign-off and analytics are replaced.
 */
import { createHmac } from 'crypto';
import { NextRequest } from 'next/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { postgrestDouble, type TableSeed } from '@/lib/education/__tests__/helpers/postgrestDouble';

const h = vi.hoisted(() => ({ tables: {} as Record<string, unknown>, sendEmail: vi.fn() }));
const client = () => postgrestDouble(h.tables as Record<string, TableSeed>);

vi.mock('@/utils/supabase/admin', () => ({ createAdminClient: () => client() }));
vi.mock('@/lib/email/send', () => ({ sendEmail: (...a: unknown[]) => h.sendEmail(...a) }));
vi.mock('@/lib/email', async (original) => ({ ...(await original<typeof import('@/lib/email')>()), getSupabaseAdmin: () => client() }));
vi.mock('@/lib/posthog', () => ({ getPostHogServer: () => null }));
vi.mock('@/lib/admin/adminNotifications', () => ({ notifyAdmins: vi.fn() }));
vi.mock('@/lib/education/dunning', () => ({ maybeSendPaymentFailedEmail: vi.fn() }));
vi.mock('@/utils/sentry', () => ({ captureApiError: vi.fn() }));
vi.mock('@/backend/redis/locking', () => ({
  withCronLock: async (_n: string, _ms: number, fn: () => Promise<unknown>) => ({ status: 'ran', result: await fn() }),
}));
vi.mock('@/utils/logger', () => ({ default: { log: vi.fn(), error: vi.fn(), debug: vi.fn(), warn: vi.fn() } }));

import { POST as webhook } from '@/app/api/webhook/polar/route';
import { POST as job } from '../teacher-polar-trial-expiry/route';
import { resetWebhookTelemetryOnce } from '@/lib/education/pro/webhookTelemetryOnce';

const SECRET = 'whsec_' + Buffer.from('teacher-pro-webhook-key').toString('base64');
const DAY = 86_400_000;
const TRIAL_END = Date.parse('2026-10-10T15:00:00.000Z');
const iso = (days: number) => new Date(TRIAL_END + days * DAY).toISOString();
const goTo = (days: number) => vi.setSystemTime(TRIAL_END + days * DAY);

/** One webhook from Polar, arriving at `days` from the end of the trial. */
async function polar(days: number, type: string, data: Record<string, unknown>) {
  goTo(days);
  const body = JSON.stringify({
    type,
    data: {
      id: 'sub_1', product_id: 'prod-pro-1', metadata: { user_id: 'u1', trial: true, locale: 'en' },
      created_at: iso(-7), modified_at: iso(days), trial_end: iso(0), current_period_end: iso(0), ...data,
    },
  });
  const timestamp = String(Math.floor(Date.now() / 1000));
  const signature = createHmac('sha256', Buffer.from(SECRET.slice(6), 'base64')).update(`m1.${timestamp}.${body}`).digest('base64');
  const res = await webhook(new NextRequest('http://localhost/api/webhook/polar', {
    method: 'POST',
    headers: { 'webhook-id': 'm1', 'webhook-timestamp': timestamp, 'webhook-signature': `v1,${signature}` },
    body,
  }));
  expect(res.status).toBe(200);
}

const started = () => polar(-7, 'subscription.created', { status: 'trialing' });
const cancelled = () => polar(-2, 'subscription.canceled', { status: 'trialing', cancel_at_period_end: true });
const ended = { status: 'canceled', cancel_at_period_end: true, ended_at: iso(0) };

/** The daily job from `first` to `last`; answers "day: subject" for every email. */
async function runDaily(first: number, last: number) {
  const mails: string[] = [];
  for (let day = first; day <= last; day++) {
    goTo(day + 0.75);
    h.sendEmail.mockClear();
    const res = await job(new NextRequest('http://localhost/api/cron/job', { method: 'POST', headers: { authorization: 'Bearer cron-secret' } }));
    expect(res.status).toBe(200);
    mails.push(...h.sendEmail.mock.calls.map(([m]) => `day ${day}: ${(m as { subject: string }).subject}`));
  }
  return mails;
}

const JOURNEY = [
  'day 0: Your Teacher Pro trial ends today',
  'day 3: Want your Teacher Pro reports back?',
  'day 14: Your classes are still here',
  'day 30: Your classes are still waiting',
];
const row = () => (h.tables.subscriptions as { data: Array<Record<string, unknown>> }).data[0];

describe('emails after a Teacher Pro trial ended', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.stubEnv('CRON_SECRET', 'cron-secret');
    vi.stubEnv('POLAR_WEBHOOK_SECRET', SECRET);
    vi.stubEnv('POLAR_PRO_PRODUCT_ID', 'prod-pro-1');
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    resetWebhookTelemetryOnce();
    h.sendEmail.mockReset();
    h.sendEmail.mockResolvedValue({ ok: true });
    const table = (data: unknown[]) => ({ data, error: null });
    h.tables = {
      teacher_access_requests: table([{ id: 'r1', status: 'approved', user_id: 'u1', email: 'ada@school.edu', full_name: 'Ada', locale: 'en' }]),
      profiles: table([{ id: 'u1', user_role: 'teacher', is_test_account: false, daily_email_subscribed: null, email_unsubscribe_token: 'f'.repeat(64) }]),
      classrooms: table([{ id: 'c1', teacher_id: 'u1' }]),
    };
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it('Given a cancelled trial that Polar ends, When the job runs every day, Then each planned email goes out once', async () => {
    await started();
    await cancelled();
    await polar(0, 'subscription.updated', ended);
    await polar(0, 'subscription.revoked', ended);
    expect(row()).toMatchObject({ tier: 'free', status: 'canceled', current_period_end: iso(0) });
    expect(await runDaily(0, 65)).toEqual(JOURNEY);
  });

  it('Given the end arrives twice and in the other order, Then the emails are the same', async () => {
    await started();
    await polar(0, 'subscription.revoked', ended);
    await polar(0, 'subscription.updated', ended);
    await polar(0, 'subscription.revoked', ended);
    expect(await runDaily(0, 65)).toEqual(JOURNEY);
  });

  it('Given a trial ended on the spot before its last day, Then the days count from when it really ended', async () => {
    await started();
    await polar(-5, 'subscription.revoked', { status: 'canceled', ended_at: iso(-5) });
    expect(row().current_period_end).toBe(iso(-5));
    expect((await runDaily(-5, 30)).map((m) => m.split(':')[0])).toEqual(['day -5', 'day -2', 'day 9', 'day 25']);
  });

  it('Given trials that ended before this change, whose date is already gone, Then the first run emails nobody', async () => {
    await started();
    await polar(0, 'subscription.revoked', ended);
    row().current_period_end = null;
    expect(await runDaily(1, 65)).toEqual([]);
  });

  it('Given a trial that became a paid plan which ended later, Then no "your trial ended" email', async () => {
    await started();
    await polar(0, 'subscription.updated', { status: 'active', current_period_end: iso(30) });
    await polar(30, 'subscription.revoked', { status: 'canceled', current_period_end: iso(30), ended_at: iso(30) });
    expect(row().current_period_end).toBeNull();
    expect(await runDaily(30, 65)).toEqual([]);
  });

  it('Given a paid plan that never had a trial, When it ends, Then no email', async () => {
    const paid = { metadata: { user_id: 'u1', trial: false }, trial_end: null, current_period_end: iso(30) };
    await polar(0, 'subscription.active', { ...paid, status: 'active' });
    await polar(30, 'subscription.revoked', { ...paid, status: 'canceled', ended_at: iso(30) });
    expect(await runDaily(30, 65)).toEqual([]);
  });

  it('Given the teacher subscribes again after the first email, Then the rest stop', async () => {
    await started();
    await polar(0, 'subscription.revoked', ended);
    expect(await runDaily(0, 1)).toEqual([JOURNEY[0]]);
    await polar(2, 'subscription.active', { id: 'sub_2', status: 'active', trial_end: null, current_period_end: iso(32), metadata: { user_id: 'u1' } });
    expect(await runDaily(2, 65)).toEqual([]);
  });

  it('Given the teacher unsubscribed, Then nothing is sent', async () => {
    (h.tables.profiles as { data: Array<Record<string, unknown>> }).data[0].daily_email_subscribed = false;
    await started();
    await polar(0, 'subscription.revoked', ended);
    expect(await runDaily(0, 65)).toEqual([]);
  });
});
