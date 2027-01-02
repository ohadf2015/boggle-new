/**
 * Deleting an account ends the customer's plans at Polar first.
 *
 * The real PolarClient runs against a small fake Polar (stubbed fetch), so the
 * URLs, the merging of Polar's lists and the reading of its errors are covered.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const USER = '11111111-1111-4111-8111-111111111111';
const SUB_A = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
const SUB_B = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
const PRO = 'prod-pro';

const h = vi.hoisted(() => ({
  /** Everything that changes something, in order. */
  log: [] as string[],
  events: [] as Array<{ event: string; properties: Record<string, unknown> }>,
  notices: [] as Array<{ kind: string; severity: string; dedupeKey?: string; body?: string }>,
  row: null as Record<string, unknown> | null,
  rowError: null as { message: string } | null,
  billingEvents: [] as Array<{ id: string }>,
  eventsError: null as { message: string } | null,
  deleteUserError: null as { message: string; status: number } | null,
}));

vi.mock('@/utils/supabase/server', () => ({
  createClient: async () => ({
    auth: { getUser: async () => ({ data: { user: { id: '11111111-1111-4111-8111-111111111111', email: 'a@example.com' } }, error: null }) },
  }),
}));
vi.mock('@/utils/sentry', () => ({ captureApiError: vi.fn() }));
vi.mock('@/utils/logger', () => ({ default: { log: vi.fn(), warn: vi.fn(), error: vi.fn(), debug: vi.fn() } }));
vi.mock('@/backend/utils/educationTelemetry', () => ({
  captureEduServerEvents: (events: typeof h.events) => h.events.push(...events),
}));
vi.mock('@/lib/admin/adminNotifications', () => ({
  notifyAdmins: async (n: (typeof h.notices)[number]) => h.notices.push(n),
}));
vi.mock('@/utils/supabase/admin', () => ({
  createAdminClient: () => ({
    from: (table: string) => {
      const answer = () => {
        if (table === 'subscriptions') return { data: h.row, error: h.rowError };
        if (table === 'subscription_events') return { data: h.billingEvents, error: h.eventsError };
        return { data: null, error: null };
      };
      const qb: Record<string, unknown> = {};
      for (const m of ['select', 'eq', 'in', 'not', 'gte', 'or', 'order', 'limit']) qb[m] = () => qb;
      qb.delete = () => { h.log.push(`clear ${table}`); return qb; };
      qb.maybeSingle = async () => answer();
      qb.then = (resolve: (v: unknown) => void) => resolve(answer());
      return qb;
    },
    auth: {
      admin: {
        deleteUser: async (id: string) => {
          h.log.push(`delete account ${id}`);
          return { error: h.deleteUserError };
        },
        getUserById: async (id: string) => ({ data: { user: { id } }, error: null }),
      },
    },
  }),
}));

import { DELETE } from '../route';

interface FakeSub {
  id: string;
  status: string;
  product_id: string;
  cancel_at_period_end?: boolean;
  metadata: Record<string, unknown>;
  customer: { external_id: string | null };
}

const plan = (id: string, over: Partial<FakeSub> = {}): FakeSub => ({
  id,
  status: 'active',
  product_id: PRO,
  metadata: { user_id: USER },
  customer: { external_id: USER },
  ...over,
});

const polar = {
  subs: [] as FakeSub[],
  calls: [] as Array<{ method: string; url: URL }>,
  /** Answers instead of the normal revoke, per subscription id. */
  revoke: new Map<string, () => Response>(),
  list: null as null | (() => Response | Promise<Response>),
};
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });

async function fakePolar(input: string, init: RequestInit = {}): Promise<Response> {
  const url = new URL(input);
  const method = init.method ?? 'GET';
  polar.calls.push({ method, url });
  if (method === 'DELETE') {
    const id = url.pathname.split('/').pop()!;
    const special = polar.revoke.get(id);
    if (special) return special();
    const sub = polar.subs.find((s) => s.id === id);
    if (!sub) return json({ error: 'ResourceNotFound', detail: 'Not found' }, 404);
    if (sub.status === 'canceled') return json({ error: 'AlreadyCanceledSubscription', detail: 'x' }, 403);
    sub.status = 'canceled';
    h.log.push(`end ${id}`);
    return json(sub);
  }
  if (polar.list) return polar.list();
  const live = ['active', 'trialing', 'past_due'];
  const active = url.searchParams.get('active') !== 'false';
  const external = url.searchParams.get('external_customer_id');
  const metaUser = url.searchParams.get('metadata[user_id]');
  return json({
    items: polar.subs.filter((s) =>
      live.includes(s.status) === active
      && (external === null || s.customer.external_id === external)
      && (metaUser === null || s.metadata.user_id === metaUser)),
  });
}

const press = () => DELETE({ json: async () => ({ surface: 'settings' }) } as unknown as Parameters<typeof DELETE>[0]);
const revoked = () => polar.calls.filter((c) => c.method === 'DELETE').map((c) => c.url.pathname.split('/').pop());
const accountDeleted = () => h.log.includes(`delete account ${USER}`);

beforeEach(() => {
  h.log = [];
  h.events = [];
  h.notices = [];
  h.row = { lemon_squeezy_subscription_id: SUB_A, source: 'polar' };
  h.rowError = null;
  h.billingEvents = [{ id: 'e1' }];
  h.eventsError = null;
  h.deleteUserError = null;
  polar.subs = [];
  polar.calls = [];
  polar.revoke = new Map();
  polar.list = null;
  vi.stubEnv('POLAR_ACCESS_TOKEN', 'test-token');
  vi.stubEnv('POLAR_PRO_PRODUCT_ID', PRO);
  vi.stubEnv('POLAR_ENVIRONMENT', 'sandbox');
  vi.stubGlobal('fetch', fakePolar);
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe('DELETE /api/account/delete ends paid plans first', () => {
  it.each([
    ['active', {}],
    ['trialing', { status: 'trialing' }],
    ['past_due', { status: 'past_due' }],
    ['paused', { status: 'paused' }],
    ['active until the period ends', { cancel_at_period_end: true }],
  ] as Array<[string, Partial<FakeSub>]>)('ends a plan that is %s before anything is deleted', async (_name, over) => {
    polar.subs = [plan(SUB_A, over)];
    const res = await press();
    expect(res.status).toBe(200);
    expect(polar.subs[0].status).toBe('canceled');
    expect(h.log[0]).toBe(`end ${SUB_A}`);
    expect(h.log.at(-1)).toBe(`delete account ${USER}`);
  });

  it('ends both plans when there are two, although our row knows only one', async () => {
    polar.subs = [plan(SUB_A), plan(SUB_B, { status: 'trialing' })];
    expect((await press()).status).toBe(200);
    expect(revoked().sort()).toEqual([SUB_A, SUB_B]);
    expect(polar.subs.every((s) => s.status === 'canceled')).toBe(true);
    expect(accountDeleted()).toBe(true);
  });

  it('ends a plan whose Polar customer carries another id but whose checkout was ours', async () => {
    h.row = null;
    polar.subs = [plan(SUB_B, { customer: { external_id: null } })];
    expect((await press()).status).toBe(200);
    expect(revoked()).toEqual([SUB_B]);
  });

  it('ends the plan our row names even when Polar lists neither id', async () => {
    polar.subs = [plan(SUB_A, { metadata: {}, customer: { external_id: null } })];
    expect((await press()).status).toBe(200);
    expect(revoked()).toEqual([SUB_A]);
    expect(accountDeleted()).toBe(true);
  });

  it('leaves the same customer\'s subscription to another product alone', async () => {
    h.row = null;
    polar.subs = [plan(SUB_B, { product_id: 'prod-other', metadata: {} })];
    expect((await press()).status).toBe(200);
    expect(revoked()).toEqual([]);
    expect(accountDeleted()).toBe(true);
  });

  it('never ends a stranger\'s plan: a list that ignored the filter stops the deletion', async () => {
    const stranger = plan(SUB_B, { metadata: { user_id: 'someone' }, customer: { external_id: 'someone' } });
    polar.list = () => json({ items: [stranger] });
    const res = await press();
    expect(res.status).toBe(503);
    expect(revoked()).toEqual([]);
    expect(h.log).toEqual([]);
  });
});

describe('DELETE /api/account/delete with nothing to end', () => {
  it('does not ask Polar about someone who never opened a checkout, so an outage cannot stop them', async () => {
    h.row = null;
    h.billingEvents = [];
    polar.list = () => json({}, 500);
    expect((await press()).status).toBe(200);
    expect(polar.calls).toEqual([]);
    expect(accountDeleted()).toBe(true);
  });

  it('does not ask Polar about a gifted plan nobody paid for', async () => {
    h.row = { lemon_squeezy_subscription_id: null, source: 'admin_grant' };
    h.billingEvents = [];
    expect((await press()).status).toBe(200);
    expect(polar.calls).toEqual([]);
  });

  it('deletes the account of someone with only a one-time purchase', async () => {
    h.row = { lemon_squeezy_subscription_id: null, source: 'admin_grant' };
    expect((await press()).status).toBe(200);
    expect(revoked()).toEqual([]);
    expect(accountDeleted()).toBe(true);
  });

  it('deletes the account when the plan had already ended', async () => {
    polar.subs = [plan(SUB_A, { status: 'canceled' })];
    expect((await press()).status).toBe(200);
    expect(revoked()).toEqual([]);
    expect(accountDeleted()).toBe(true);
  });

  it('does not trip over an id from the payment company before Polar', async () => {
    h.row = { lemon_squeezy_subscription_id: '123456', source: 'lemon_squeezy' };
    polar.revoke.set('123456', () => json({ detail: [{ msg: 'not a uuid' }] }, 422));
    expect((await press()).status).toBe(200);
    expect(accountDeleted()).toBe(true);
  });

  it.each([
    ['ended in the meantime', () => json({ error: 'AlreadyCanceledSubscription', detail: 'x' }, 403)],
    ['gone', () => json({ error: 'ResourceNotFound', detail: 'x' }, 404)],
  ])('deletes the account when Polar says the plan is %s', async (_name, answer) => {
    polar.subs = [plan(SUB_A)];
    polar.revoke.set(SUB_A, answer);
    expect((await press()).status).toBe(200);
    expect(accountDeleted()).toBe(true);
  });
});

describe('DELETE /api/account/delete when Polar does not confirm', () => {
  const timeout = () => { throw Object.assign(new Error('timed out'), { name: 'TimeoutError' }); };

  it.each([
    ['has an outage', () => json({ detail: 'down' }, 500)],
    ['does not answer', timeout],
    ['is busy with the plan', () => json({ error: 'SubscriptionLocked', detail: 'x' }, 409)],
    ['refuses our key', () => json({ error: 'insufficient_scope', detail: 'x' }, 403)],
  ])('deletes nothing when Polar %s', async (_name, answer) => {
    polar.subs = [plan(SUB_A)];
    polar.revoke.set(SUB_A, answer);
    const res = await press();
    expect(res.status).toBe(503);
    expect(await res.json()).toMatchObject({ code: 'plan_not_ended' });
    expect(h.log).toEqual([]);
    expect(h.events.some((e) => e.event === 'growth:account_deleted')).toBe(false);
    expect(h.notices).toEqual([expect.objectContaining({ severity: 'high', dedupeKey: expect.stringContaining(USER) })]);
    expect(JSON.stringify(h.notices)).not.toContain('a@example.com');
  });

  it('deletes nothing when the plans cannot be listed', async () => {
    polar.list = () => json({ detail: 'down' }, 502);
    expect((await press()).status).toBe(503);
    expect(h.log).toEqual([]);
  });

  it('deletes nothing when Polar is not set up here but the person has billing history', async () => {
    vi.stubEnv('POLAR_ACCESS_TOKEN', '');
    expect((await press()).status).toBe(503);
    expect(h.log).toEqual([]);
  });

  it('asks Polar when our own billing rows cannot be read', async () => {
    h.row = null;
    h.rowError = { message: 'down' };
    h.billingEvents = [];
    polar.subs = [plan(SUB_A)];
    expect((await press()).status).toBe(200);
    expect(revoked()).toEqual([SUB_A]);
  });
});

describe('DELETE /api/account/delete pressed again', () => {
  it('one of two plans failed: the second press ends only the other one and deletes the account', async () => {
    polar.subs = [plan(SUB_A), plan(SUB_B)];
    polar.revoke.set(SUB_B, () => json({ detail: 'down' }, 500));
    expect((await press()).status).toBe(503);
    expect(accountDeleted()).toBe(false);

    polar.revoke.clear();
    polar.calls = [];
    expect((await press()).status).toBe(200);
    expect(revoked()).toEqual([SUB_B]);
    expect(accountDeleted()).toBe(true);
  });

  it('the plan ended but the account could not be deleted: says so, and the second press finishes', async () => {
    polar.subs = [plan(SUB_A)];
    h.deleteUserError = { message: 'Forbidden', status: 400 };
    const first = await press();
    expect(first.status).toBe(500);
    expect(await first.json()).toMatchObject({ code: 'plan_ended_account_kept' });

    h.deleteUserError = null;
    polar.calls = [];
    expect((await press()).status).toBe(200);
    expect(revoked()).toEqual([]);
  });

  it('a failed deletion with no plan does not talk about a plan', async () => {
    h.row = null;
    h.billingEvents = [];
    h.deleteUserError = { message: 'Forbidden', status: 400 };
    expect((await (await press()).json()).code).toBeUndefined();
  });
});
