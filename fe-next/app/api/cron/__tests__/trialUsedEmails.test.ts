/**
 * The emails must agree with the plan page about the free trial: only a trial that began is
 * "used". Each job runs once over one batch of teachers; the table shows who gets what.
 */
import { NextRequest } from 'next/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { postgrestDouble, type TableSeed } from '@/lib/education/__tests__/helpers/postgrestDouble';

const h = vi.hoisted(() => ({
  tables: {} as Record<string, unknown>,
  reads: [] as string[],
  sendEmail: vi.fn(),
}));
const client = () => {
  const db = postgrestDouble(h.tables as Record<string, TableSeed>);
  return { from: (table: string) => { h.reads.push(table); return db.from(table); } };
};

vi.mock('@/lib/email/send', () => ({ sendEmail: (...a: unknown[]) => h.sendEmail(...a) }));
vi.mock('@/lib/email', async (original) => ({ ...(await original<typeof import('@/lib/email')>()), getSupabaseAdmin: () => client() }));
vi.mock('@/utils/supabase/admin', () => ({ createAdminClient: () => client() }));
vi.mock('@/lib/education/proFunnelServer', () => ({
  buildPolarTrialExpirySentEvent: () => ({}), captureProFunnelServerEvent: () => {},
}));
vi.mock('@/utils/sentry', () => ({ captureApiError: vi.fn() }));
vi.mock('@/backend/redis/locking', () => ({
  withCronLock: async (_n: string, _ms: number, fn: () => Promise<unknown>) => ({ status: 'ran', result: await fn() }),
}));
vi.mock('@/utils/logger', () => ({ default: { log: vi.fn(), error: vi.fn(), debug: vi.fn(), warn: vi.fn() } }));

import { POST as day2 } from '../teacher-day2-value/route';
import { POST as digest } from '../teacher-weekly-digest/route';
import { POST as expiry } from '../teacher-polar-trial-expiry/route';
import { teacherPolarTrialExpiry } from '@/lib/email/templates/teacherPolarTrialExpiry';
import { polarTrialUsed } from '@/lib/education/pro/polarTrialUsed';

const HOUR = 3_600_000;
const ago = (hours: number) => new Date(Date.now() - hours * HOUR).toISOString();

/** What each teacher's log holds. Rows are in the shape stored before checkouts were told apart from trials. */
const LOGS: Record<string, Array<[string, Record<string, unknown>]>> = {
  never: [],
  abandoned: [['checkout_started', { mode: 'trial' }], ['checkout.created', { trial: true }], ['checkout.updated', { trial: true }], ['checkout.expired', { trial: true }]],
  paywall: [['teacher_trial_paywall_viewed', {}]],
  used: [['checkout.updated', { trial: true }], ['subscription.created', { trial: true }], ['subscription.revoked', { trial: true }]],
  recorded: [['teacher_trial_started', { trial_end: ago(24) }]],
};

function seed(names: string[]) {
  const table = (data: unknown[]) => ({ data, error: null });
  h.tables = {
    teacher_access_requests: table(names.map((n) => ({ id: `r-${n}`, status: 'approved', user_id: n, email: `${n}@school.edu`, full_name: n, locale: 'en' }))),
    profiles: table(names.map((n) => ({ id: n, user_role: 'teacher', is_test_account: false, daily_email_subscribed: null, email_unsubscribe_token: 'f'.repeat(64) }))),
    classrooms: table(names.map((n) => ({ id: `c-${n}`, name: 'Year 7', teacher_id: n, created_at: ago(50) }))),
    classroom_memberships: table(names.map((n) => ({ id: `m-${n}`, classroom_id: `c-${n}`, student_id: 's1' }))),
    practice_sessions: table(names.map((n) => ({ id: `p-${n}`, classroom_id: `c-${n}`, student_id: 's1', completed_at: ago(1), results: { lessonWordsFound: ['a'], lessonWordsMissed: [] } }))),
    subscriptions: table([]),
    subscription_events: table(names.flatMap((n) => (LOGS[n.split('-')[0]]).map(([event_type, payload], i) => ({ id: `e-${n}-${i}`, user_id: n, event_type, payload })))),
  };
}

/** Everyone here once had a plan that ended yesterday; only some of them had it as a trial. */
const endPlans = (names: string[]) => {
  h.tables.subscriptions = { data: names.map((n) => ({ id: `s-${n}`, user_id: n, tier: 'free', status: 'canceled', source: 'polar', current_period_end: ago(24) })), error: null };
};

async function run(job: typeof day2, variant: (mail: { subject: string; html: string }) => string) {
  h.reads = [];
  const res = await job(new NextRequest('http://localhost/api/cron/job', { method: 'POST', headers: { authorization: 'Bearer cron-secret' } }));
  expect(res.status).toBe(200);
  const mails = h.sendEmail.mock.calls.map(([m]) => m as { to: string; subject: string; html: string });
  return Object.fromEntries(mails.map((m) => [m.to.split('@')[0], variant(m)]));
}

const NAMES = Object.keys(LOGS);

describe('teacher emails use the same trial rule as the plan page', () => {
  beforeEach(() => {
    vi.stubEnv('CRON_SECRET', 'cron-secret');
    h.sendEmail.mockReset();
    h.sendEmail.mockResolvedValue({ ok: true });
    seed(NAMES);
  });
  afterEach(() => vi.unstubAllEnvs());

  it('Given the day-2 email, Then only a teacher whose trial began gets the paid button', async () => {
    const variant = ({ html }: { html: string }) =>
      html.includes('Upgrade to Teacher Pro') ? 'upgrade' : html.includes('Start your 7-day Teacher Pro trial') ? 'trial' : 'none';
    expect(await run(day2, variant)).toEqual({
      never: 'trial', abandoned: 'trial', paywall: 'trial', used: 'upgrade', recorded: 'upgrade',
    });
  });

  it('Given the weekly digest, Then only a teacher whose trial began reads that it ended', async () => {
    const variant = ({ html }: { html: string }) => (html.includes('Your Teacher Pro trial ended') ? 'trial ended' : 'standard');
    expect(await run(digest, variant)).toEqual({
      never: 'standard', abandoned: 'standard', paywall: 'standard', used: 'trial ended', recorded: 'trial ended',
    });
  });

  it('Given plans that ended yesterday, Then only a teacher whose trial began gets the trial-expiry email', async () => {
    endPlans(NAMES);
    const { subject: first } = teacherPolarTrialExpiry({ full_name: '', locale: 'en', bucket: 't-0', trialExpiresAt: ago(24) });
    expect(await run(expiry, ({ subject }) => subject)).toEqual({ used: first, recorded: first });
  });

  it('Given an expiry email that was sent by mistake before, Then it is not proof of a trial and no follow-up goes out', async () => {
    endPlans(NAMES);
    (h.tables.subscriptions as { data: Array<Record<string, unknown>> }).data.forEach((s) => { s.current_period_end = ago(4 * 24); });
    (h.tables.subscription_events as { data: unknown[] }).data.push({ id: 'x1', user_id: 'abandoned', event_type: 'polar_trial_expiry_sent', payload: { bucket: 't-0' } });
    expect(Object.keys(await run(expiry, ({ subject }) => subject)).sort()).toEqual(['recorded', 'used']);
  });

  it('Given the same teachers, Then the plan page gives the same answer as the emails', async () => {
    const used: string[] = [];
    for (const name of NAMES) if (await polarTrialUsed(name)) used.push(name);
    expect(used).toEqual(['used', 'recorded']);
  });

  it.each([['day-2', day2], ['weekly digest', digest], ['trial-expiry', expiry]] as const)(
    'Given 1 or 60 teachers, Then the %s job reads the event log equally often',
    async (_name, job) => {
      const logReads = async (names: string[]) => {
        seed(names);
        endPlans(names);
        await run(job, () => '');
        const inserts = job === expiry ? h.sendEmail.mock.calls.length : 0; // one "sent" row per email
        h.sendEmail.mockClear();
        return h.reads.filter((t) => t === 'subscription_events').length - inserts;
      };
      const one = await logReads(['used']);
      expect(one).toBeGreaterThan(0);
      expect(await logReads(Array.from({ length: 60 }, (_, i) => `used-${i}`))).toBe(one);
    },
  );
});
