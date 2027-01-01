import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/utils/supabase/admin', () => ({ createAdminClient: () => null }));
import { EXAM_PASS_DAYS, handleExamPassEvent, isExamPassProduct } from '../pass';

const PRODUCT = 'prod_exam';
const paid = { id: 'o1', total_amount: 100, created_at: '2027-01-02T00:00:00Z' };

function fakeDb(error: { code?: string; message: string } | null = null) {
  const calls: { table: string; op: string; row: Record<string, unknown> }[] = [];
  const db = {
    from: (table: string) => ({
      insert: async (row: Record<string, unknown>) => { calls.push({ table, op: 'insert', row }); return { error }; },
      update: (row: Record<string, unknown>) => { calls.push({ table, op: 'update', row }); return { eq: () => ({ is: async () => ({ error }) }) }; },
    }),
  };
  return { calls, db: db as never };
}

describe('exam pass', () => {
  afterEach(() => vi.unstubAllEnvs());

  it('is off while no product is set', () => {
    vi.stubEnv('POLAR_EXAM_PASS_PRODUCT_ID', '');
    expect(isExamPassProduct('')).toBe(false);
    expect(isExamPassProduct(undefined)).toBe(false);
    expect(isExamPassProduct('prod_pro')).toBe(false);
    vi.stubEnv('POLAR_EXAM_PASS_PRODUCT_ID', PRODUCT);
    expect(isExamPassProduct(PRODUCT)).toBe(true);
  });

  it('a paid order opens a pass and touches nothing else', async () => {
    const { calls, db } = fakeDb();
    await handleExamPassEvent({ eventType: 'order.paid', data: paid, userId: 'u1' }, db);
    expect(calls).toHaveLength(1);
    expect(calls[0]).toMatchObject({ table: 'exam_passes', op: 'insert', row: { order_id: 'o1', player_id: 'u1' } });
    expect(Date.parse(calls[0].row.expires_at as string) - Date.parse(paid.created_at)).toBe(EXAM_PASS_DAYS * 86_400_000);
  });

  it('only a full refund ends it', async () => {
    const { calls, db } = fakeDb();
    await handleExamPassEvent({ eventType: 'order.refunded', data: { ...paid, status: 'partially_refunded' }, userId: 'u1' }, db);
    expect(calls).toEqual([]);
    await handleExamPassEvent({ eventType: 'order.refunded', data: { ...paid, status: 'refunded' }, userId: 'u1' }, db);
    expect(calls[0]).toMatchObject({ table: 'exam_passes', op: 'update' });
  });

  it('a second delivery is fine, a failed write is not swallowed', async () => {
    await expect(handleExamPassEvent({ eventType: 'order.paid', data: paid, userId: 'u1' }, fakeDb({ code: '23505', message: 'dup' }).db)).resolves.toBeUndefined();
    await expect(handleExamPassEvent({ eventType: 'order.paid', data: paid, userId: 'u1' }, fakeDb({ message: 'down' }).db)).rejects.toThrow('down');
    await expect(handleExamPassEvent({ eventType: 'order.paid', data: paid, userId: undefined }, fakeDb().db)).rejects.toThrow('no account');
  });
});
