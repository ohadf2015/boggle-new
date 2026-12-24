// @ts-nocheck
import { vi } from 'vitest';

const mockJson = vi.fn((data: unknown, init?: { status?: number }) => ({
  json: async () => data,
  status: init?.status ?? 200,
}));

vi.mock('next/server', () => ({
  NextRequest: vi.fn(),
  NextResponse: { json: (...args: unknown[]) => mockJson(...args) },
}));

const h = vi.hoisted(() => ({
  sendEmailSpy: vi.fn(async () => ({ ok: true })),
  tables: {} as Record<string, { data: unknown; error: { message: string } | null }>,
  inserts: [] as Array<{ table: string; values: any }>,
  deletes: [] as string[],
  claimError: null as { message: string } | null,
  authUsers: {} as Record<string, { email: string; user_metadata?: Record<string, string> }>,
}));

function chainFor(name: string) {
  const result = h.tables[name] ?? { data: [], error: null };
  const chain: Record<string, unknown> = {};
  let inserting = false;
  const self = () => chain;
  chain.select = self;
  chain.eq = self;
  chain.in = self;
  chain.gte = self;
  chain.limit = self;
  chain.insert = (values: unknown) => {
    inserting = true;
    h.inserts.push({ table: name, values });
    return chain;
  };
  chain.single = async () => (h.claimError ? { data: null, error: h.claimError } : { data: { id: 'evt-1' }, error: null });
  chain.delete = () => {
    h.deletes.push(name);
    return chain;
  };
  chain.then = (resolve: unknown, reject: unknown) =>
    Promise.resolve(inserting ? { data: null, error: null } : result).then(resolve as never, reject as never);
  return chain;
}

vi.mock('@/lib/email/send', () => ({ sendEmail: h.sendEmailSpy }));
vi.mock('@/lib/email', async (importOriginal) => ({
  ...(await importOriginal()),
  getSupabaseAdmin: () => ({
    from: (name: string) => chainFor(name),
    auth: { admin: { getUserById: async (id: string) => ({ data: { user: h.authUsers[id] ?? null }, error: null }) } },
  }),
}));
// The durable funnel module reads/writes through the service-role client and
// logSubscriptionEvent — pin both into the same in-memory tables.
vi.mock('@/utils/supabase/admin', () => ({
  createAdminClient: () => ({ from: (name: string) => chainFor(name) }),
}));
vi.mock('@/lib/subscriptions', () => ({
  logSubscriptionEvent: vi.fn(async (row: { userId?: string; eventType: string; subscriptionId?: string | null; payload: unknown }) => {
    h.inserts.push({
      table: 'subscription_events',
      values: {
        user_id: row.userId ?? null,
        event_type: row.eventType,
        subscription_id: row.subscriptionId ?? null,
        payload: row.payload,
      },
    });
  }),
}));
vi.mock('@/utils/sentry', () => ({ captureApiError: vi.fn() }));
vi.mock('@/lib/education/proFunnelServer', () => ({
  buildPolarTrialDay10SentEvent: vi.fn(() => ({})),
  captureProFunnelServerEvent: vi.fn(),
}));
vi.mock('@/backend/redis/locking', () => ({
  withCronLock: async (_n: string, _ms: number, fn: () => Promise<unknown>) => ({ status: 'ran', result: await fn() }),
}));
vi.mock('@/utils/logger', () => ({
  default: { log: vi.fn(), error: vi.fn(), debug: vi.fn(), warn: vi.fn() },
}));

import { POST } from '../route';

const CRON_SECRET = 'test-secret-polar';
const HOUR = 60 * 60 * 1000;
const inHours = (n: number) => new Date(Date.now() + n * HOUR).toISOString();

const authed = () =>
  ({
    headers: { get: (n: string) => (n.toLowerCase() === 'authorization' ? `Bearer ${CRON_SECRET}` : null) },
    nextUrl: { searchParams: new URLSearchParams('') },
  }) as any;

const sub = (over = {}) => ({
  user_id: 'u1',
  tier: 'pro',
  status: 'trialing',
  source: 'polar',
  current_period_end: inHours(20),
  cancel_at_period_end: false,
  ...over,
});
const access = { user_id: 'u1', email: 'ada@school.edu', full_name: 'Ada Lovelace', locale: 'en' };

describe('/api/cron/teacher-polar-trial-day10 day-before notice', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.CRON_SECRET = CRON_SECRET;
    h.inserts = [];
    h.deletes = [];
    h.claimError = null;
    h.tables = {
      subscriptions: { data: [sub()], error: null },
      subscription_events: { data: [], error: null },
      teacher_access_requests: { data: [access], error: null },
      teacher_free_plan_keepers: { data: [], error: null },
    };
  });

  it('emails the charge date, $9 and a way to cancel inside the last 24 hours, and records it', async () => {
    const body = await (await POST(authed())).json();
    expect(body).toMatchObject({ sent: 1 });
    const mail = h.sendEmailSpy.mock.calls[0][0];
    expect(mail.to).toBe('ada@school.edu');
    expect(mail.subject).toBe('Your Teacher Pro trial ends tomorrow');
    expect(mail.html).toContain('$9');
    expect(mail.html).toContain('Cancel or give feedback');
    expect(mail.html).toContain('/en/teacher/trial?');
    expect(mail.html).toContain('utm_campaign=polar_trial_day_before');
    // A charge notice is account mail: a teacher who turned off nudges still gets it.
    expect(mail.stream).toBe('transactional');
    const charge = h.tables.subscriptions.data[0].current_period_end;
    expect(h.inserts[0].values).toMatchObject({ event_type: 'polar_trial_day_before_sent', payload: { bucket: 'day-before', charge_at: charge } });
  });

  it('still warns a trialist with no approved access request, at their account email', async () => {
    h.tables.teacher_access_requests = { data: [], error: null };
    h.authUsers = { u1: { email: 'noreq@school.de', user_metadata: { full_name: 'Kim Berg' } } };
    const body = await (await POST(authed())).json();
    expect(body).toMatchObject({ sent: 1 });
    expect(h.sendEmailSpy.mock.calls[0][0].to).toBe('noreq@school.de');
    h.authUsers = {};
  });

  it('does not send it twice', async () => {
    h.tables.subscription_events = { data: [{ user_id: 'u1', event_type: 'polar_trial_day_before_sent' }], error: null };
    const body = await (await POST(authed())).json();
    expect(body).toMatchObject({ sent: 0 });
    expect(h.sendEmailSpy).not.toHaveBeenCalled();
  });

  it('tells a teacher who cancelled when Pro ends, with no charge and a way to keep it, once', async () => {
    h.tables.subscriptions = { data: [sub({ cancel_at_period_end: true, current_period_end: inHours(72) })], error: null };
    const body = await (await POST(authed())).json();
    expect(body).toMatchObject({ sent: 1 });
    const mail = h.sendEmailSpy.mock.calls[0][0];
    expect(mail.subject).toMatch(/^Your Teacher Pro ends on /);
    expect(mail.html).toMatch(/won(&#39;|&#x27;|')t be charged/);
    expect(mail.html).not.toContain('Cancel or give feedback');
    expect(mail.html).toContain('stay closed until you start Teacher Pro again');
    expect(mail.html).toContain('utm_campaign=polar_trial_canceled_ending');
    expect(h.inserts[0].values).toMatchObject({ event_type: 'polar_trial_day10_sent', payload: { bucket: 'canceled-ending' } });

    h.sendEmailSpy.mockClear();
    h.tables.subscription_events = { data: [{ user_id: 'u1', event_type: 'polar_trial_day10_sent' }], error: null };
    await POST(authed());
    expect(h.sendEmailSpy).not.toHaveBeenCalled();
  });

  it('never sends the charge-tomorrow notice to a teacher who cancelled', async () => {
    h.tables.subscriptions = { data: [sub({ cancel_at_period_end: true })], error: null };
    h.tables.subscription_events = { data: [{ user_id: 'u1', event_type: 'polar_trial_day10_sent' }], error: null };
    await POST(authed());
    expect(h.sendEmailSpy).not.toHaveBeenCalled();
  });

  it('tells a cancelled teacher who keeps the old free plan that the classes move there', async () => {
    h.tables.subscriptions = { data: [sub({ cancel_at_period_end: true, current_period_end: inHours(72) })], error: null };
    h.tables.teacher_free_plan_keepers = { data: [{ user_id: 'u1', ends_at: null }], error: null };
    await POST(authed());
    expect(h.sendEmailSpy.mock.calls[0][0].html).toContain('move to the free plan');
  });

  it('sends a teacher who has not cancelled nothing before the last 24 hours', async () => {
    for (const hours of [25, 72, 160]) {
      h.tables.subscriptions = { data: [sub({ current_period_end: inHours(hours) })], error: null };
      await POST(authed());
    }
    expect(h.sendEmailSpy).not.toHaveBeenCalled();
  });

  it('warns again when the charge moved to a later date', async () => {
    h.tables.subscription_events = {
      data: [{ user_id: 'u1', event_type: 'polar_trial_day_before_sent', payload: { charge_at: inHours(-24 * 30) } }],
      error: null,
    };
    await POST(authed());
    expect(h.sendEmailSpy).toHaveBeenCalledTimes(1);
  });

  it('sends nothing it cannot record, so an hourly run never repeats itself', async () => {
    h.claimError = { message: 'db down' };
    const body = await (await POST(authed())).json();
    expect(body).toMatchObject({ sent: 0, failed: 1 });
    expect(h.sendEmailSpy).not.toHaveBeenCalled();
  });

  it('gives the slot back when the send fails, so the next run tries again', async () => {
    h.sendEmailSpy.mockResolvedValueOnce({ ok: false, error: 'provider down' });
    const body = await (await POST(authed())).json();
    expect(body).toMatchObject({ sent: 0, failed: 1 });
    expect(h.deletes).toEqual(['subscription_events']);
  });

  it('records the durable teacher_trial_expiring funnel step alongside the notice ledger', async () => {
    await POST(authed());
    const steps = h.inserts.map((i) => i.values.event_type);
    expect(steps).toContain('polar_trial_day_before_sent');
    expect(steps).toContain('teacher_trial_expiring');
    const step = h.inserts.find((i) => i.values.event_type === 'teacher_trial_expiring');
    expect(step.values.payload).toMatchObject({ bucket: 'day-before', days_left: expect.any(Number) });
  });

  it('sends one email per run', async () => {
    await POST(authed());
    expect(h.sendEmailSpy).toHaveBeenCalledTimes(1);
    expect(h.inserts.map((i) => i.values.event_type)).toEqual(['polar_trial_day_before_sent', 'teacher_trial_expiring']);
  });
});
