import { describe, it, expect } from 'vitest';
import { fulfilYearOrder, refundYearOrder } from '../yearPlanServer';
import { yearGrantReason } from '../yearPlan';

const NOW = Date.parse('2026-12-18T12:00:00Z');
const DAY = 86_400_000;
const iso = (ms: number) => new Date(ms).toISOString();
type Row = Record<string, unknown>;

/** In-memory PostgREST subset with the one constraint that matters: a unique year reason. */
function fakeAdmin(seed: { subscriptions?: Row[]; grants?: Row[] } = {}, opts: { failUpsertOnce?: boolean } = {}) {
  const db: Record<string, Row[]> = {
    subscriptions: seed.subscriptions ?? [],
    teacher_pro_grants: seed.grants ?? [],
    profiles: [{ id: 'u1', user_role: 'teacher' }],
  };
  let failUpsert = opts.failUpsertOnce === true;
  let n = 0;
  const from = (table: string) => {
    const filters: Array<(r: Row) => boolean> = [];
    let op: 'select' | 'insert' | 'update' | 'upsert' = 'select';
    let values: Row = {};
    let order: string | null = null;
    const run = () => {
      const rows = db[table];
      if (op === 'insert') {
        if (rows.some((r) => r.reason === values.reason)) return { data: null, error: { code: '23505', message: 'duplicate' } };
        const row = { id: `g${++n}`, applied_at: null, revoked_at: null, ...values };
        rows.push(row);
        return { data: [row], error: null };
      }
      if (op === 'upsert') {
        if (failUpsert) { failUpsert = false; return { data: null, error: { message: 'db down' } }; }
        const hit = rows.find((r) => r.user_id === values.user_id);
        if (hit) Object.assign(hit, values); else rows.push({ ...values });
        return { data: [values], error: null };
      }
      let hits = rows.filter((r) => filters.every((f) => f(r)));
      if (op === 'update') hits.forEach((r) => Object.assign(r, values));
      if (order) hits = [...hits].sort((a, b) => String(b[order!]).localeCompare(String(a[order!])));
      return { data: hits, error: null };
    };
    const one = async () => { const r = run(); return { data: r.data?.[0] ?? null, error: r.error }; };
    const q: Record<string, unknown> = {
      select: () => q, limit: () => q,
      insert: (v: Row) => { op = 'insert'; values = v; return q; },
      update: (v: Row) => { op = 'update'; values = v; return q; },
      upsert: (v: Row) => { op = 'upsert'; values = v; return q; },
      eq: (k: string, v: unknown) => { filters.push((r) => r[k] === v); return q; },
      neq: (k: string, v: unknown) => { filters.push((r) => r[k] !== v); return q; },
      is: (k: string, v: unknown) => { filters.push((r) => (r[k] ?? null) === v); return q; },
      not: (k: string) => { filters.push((r) => r[k] != null); return q; },
      gt: (k: string, v: string) => { filters.push((r) => String(r[k]) > v); return q; },
      order: (k: string) => { order = k; return q; },
      maybeSingle: one, single: one,
      then: (ok: (v: unknown) => unknown) => Promise.resolve(run()).then(ok),
    };
    return q;
  };
  return { admin: { from } as never, db };
}

const order = { userId: 'u1', orderId: 'ord_1', email: 'T@School.org', nowMs: NOW };

describe('fulfilYearOrder', () => {
  it('gives a free teacher Pro for 365 days', async () => {
    const { admin, db } = fakeAdmin();
    expect(await fulfilYearOrder(order, admin)).toEqual({ result: 'granted', expiresAt: iso(NOW + 365 * DAY) });
    expect(db.subscriptions[0]).toMatchObject({ tier: 'pro', status: 'active', current_period_end: iso(NOW + 365 * DAY) });
    expect(db.teacher_pro_grants[0]).toMatchObject({ email: 't@school.org', reason: yearGrantReason('ord_1'), granted_by: null });
    expect(db.teacher_pro_grants[0].applied_at).toBeTruthy();
  });

  it('a redelivered order never adds a second year', async () => {
    const { admin, db } = fakeAdmin();
    await fulfilYearOrder(order, admin);
    expect((await fulfilYearOrder({ ...order, nowMs: NOW + DAY }, admin)).result).toBe('already');
    expect(db.teacher_pro_grants).toHaveLength(1);
    expect(db.subscriptions[0].current_period_end).toBe(iso(NOW + 365 * DAY));
  });

  it('finishes on redelivery when the entitlement write failed the first time', async () => {
    const { admin, db } = fakeAdmin({}, { failUpsertOnce: true });
    await expect(fulfilYearOrder(order, admin)).rejects.toThrow();
    expect((await fulfilYearOrder(order, admin)).result).toBe('granted');
    expect(db.subscriptions[0].tier).toBe('pro');
  });

  it('adds the year after time the teacher already has', async () => {
    const end = NOW + 30 * DAY;
    const { admin } = fakeAdmin({ subscriptions: [{ user_id: 'u1', tier: 'pro', status: 'active', source: 'admin_grant', current_period_end: iso(end) }] });
    expect((await fulfilYearOrder(order, admin)).expiresAt).toBe(iso(end + 365 * DAY));
  });

  it('never overwrites a live monthly subscription', async () => {
    const { admin, db } = fakeAdmin({ subscriptions: [{ user_id: 'u1', tier: 'pro', status: 'active', source: 'polar', current_period_end: null }] });
    expect((await fulfilYearOrder(order, admin)).result).toBe('conflict');
    expect(db.subscriptions[0].source).toBe('polar');
    expect(db.teacher_pro_grants[0].applied_at).toBeNull();
  });

  it('a late order.paid after the refund does not give Pro back', async () => {
    const { admin, db } = fakeAdmin();
    await fulfilYearOrder(order, admin);
    await refundYearOrder('ord_1', admin, NOW);
    expect((await fulfilYearOrder(order, admin)).result).toBe('already');
    expect(db.subscriptions[0].tier).toBe('free');
  });
});

describe('refundYearOrder', () => {
  it('ends Pro for that order', async () => {
    const { admin, db } = fakeAdmin();
    await fulfilYearOrder(order, admin);
    expect(await refundYearOrder('ord_1', admin, NOW)).toBe(true);
    expect(db.subscriptions[0]).toMatchObject({ tier: 'free', current_period_end: null });
  });

  it('keeps an earlier grant that still has time left', async () => {
    const { admin, db } = fakeAdmin();
    await fulfilYearOrder(order, admin);
    await fulfilYearOrder({ ...order, orderId: 'ord_2' }, admin);
    await refundYearOrder('ord_2', admin, NOW);
    expect(db.subscriptions[0]).toMatchObject({ tier: 'pro', current_period_end: iso(NOW + 365 * DAY) });
  });

  it('reports an order it never fulfilled', async () => {
    expect(await refundYearOrder('nope', fakeAdmin().admin, NOW)).toBe(false);
  });
});
