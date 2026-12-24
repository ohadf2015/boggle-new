import { describe, it, expect, vi, beforeEach } from 'vitest';

const mockCheckSub = vi.fn();
const mockAccess = vi.fn();
const mockAdmin = vi.fn();
vi.mock('@/lib/subscriptions', () => ({ checkTeacherSubscription: (...a: unknown[]) => mockCheckSub(...a) }));
vi.mock('@/lib/education/teacherPlanAccessServer', () => ({ teacherPlanAccess: (...a: unknown[]) => mockAccess(...a) }));
vi.mock('@/utils/supabase/admin', () => ({ createAdminClient: () => mockAdmin() }));
vi.mock('@/utils/logger', () => ({ default: { warn: vi.fn(), error: vi.fn(), info: vi.fn(), log: vi.fn(), debug: vi.fn() } }));

const mockCapture = vi.fn();
vi.mock('@/utils/sentry', () => ({ captureApiError: (...a: unknown[]) => mockCapture(...a) }));

import {
  readAiListAllowance,
  reserveAiListGeneration,
  finishAiListGeneration,
  refundAiListGeneration,
} from '../aiWordListServer';

const TEACHER = '550e8400-e29b-41d4-a716-446655440002';
const NOW = new Date('2026-12-13T10:00:00Z');

function countClient(result: { count: number | null; error: unknown }) {
  const gte = vi.fn().mockResolvedValue(result);
  const eq = vi.fn(() => ({ gte }));
  const select = vi.fn(() => ({ eq }));
  return { client: { from: vi.fn(() => ({ select })) }, select, eq, gte };
}

describe('readAiListAllowance', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockCheckSub.mockResolvedValue({ has_pro: false });
  });

  it('Given a free teacher with 2 lists this month, When read, Then 2 of 3 are used and generation is allowed', async () => {
    mockAccess.mockResolvedValue('kept_free');
    const { client, eq, gte } = countClient({ count: 2, error: null });
    mockAdmin.mockReturnValue(client);
    expect(await readAiListAllowance(TEACHER, NOW)).toEqual({ allowed: true, unlimited: false, used: 2, limit: 3 });
    expect(eq).toHaveBeenCalledWith('teacher_id', TEACHER);
    expect(gte).toHaveBeenCalledWith('created_at', '2026-12-01T00:00:00.000Z');
  });

  it('Given a free teacher at 3 lists, When read, Then generation is refused', async () => {
    mockAccess.mockResolvedValue('kept_free');
    mockAdmin.mockReturnValue(countClient({ count: 3, error: null }).client);
    expect(await readAiListAllowance(TEACHER, NOW)).toMatchObject({ allowed: false, used: 3 });
  });

  it('Given a teacher with no plan yet, When read or reserved, Then there are no lists and no model call is paid for', async () => {
    mockAccess.mockResolvedValue('needs_card');
    expect(await readAiListAllowance(TEACHER, NOW)).toEqual({ allowed: false, unlimited: false, used: 0, limit: 0 });
    expect(await reserveAiListGeneration(TEACHER, 'en')).toMatchObject({ status: 'limit' });
    expect(mockAdmin).not.toHaveBeenCalled();
  });

  it('Given a Pro teacher, When read, Then it is unlimited without counting', async () => {
    mockAccess.mockResolvedValue('pro');
    expect(await readAiListAllowance(TEACHER, NOW)).toMatchObject({ allowed: true, unlimited: true });
    expect(mockAdmin).not.toHaveBeenCalled();
  });

  it('Given the Pro lookup throws, When read, Then generation is allowed and the meter is unknown', async () => {
    mockCheckSub.mockRejectedValue(new Error('db down'));
    expect(await readAiListAllowance(TEACHER, NOW)).toMatchObject({ allowed: true, unlimited: false, unknown: true });
  });

  it('Given the usage count errors, When read, Then generation is allowed and the meter is unknown', async () => {
    mockAccess.mockResolvedValue('kept_free');
    mockAdmin.mockReturnValue(countClient({ count: null, error: { message: 'boom' } }).client);
    expect(await readAiListAllowance(TEACHER, NOW)).toMatchObject({ allowed: true, unlimited: false, unknown: true });
  });

  it('Given no service client, When read, Then generation is allowed (fail open)', async () => {
    mockAccess.mockResolvedValue('kept_free');
    mockAdmin.mockReturnValue(null);
    expect(await readAiListAllowance(TEACHER, NOW)).toMatchObject({ allowed: true });
  });
});

describe('reserveAiListGeneration', () => {
  const rpcClient = (result: unknown) => {
    const rpc = vi.fn().mockResolvedValue(result);
    mockAdmin.mockReturnValue({ rpc });
    return rpc;
  };

  beforeEach(() => {
    vi.clearAllMocks();
    mockCheckSub.mockResolvedValue({ has_pro: false });
    mockAccess.mockResolvedValue('kept_free');
  });

  it('Given a free teacher, When reserving, Then the RPC gets the free limit and the daily cap', async () => {
    const rpc = rpcClient({ data: { ok: true, id: 'g1', used: 2, today: 2 }, error: null });
    const res = await reserveAiListGeneration(TEACHER, 'en');
    expect(rpc).toHaveBeenCalledWith('reserve_ai_list_generation', { p_teacher: TEACHER, p_language: 'en', p_limit: 3, p_daily_cap: 100 });
    expect(res).toEqual({ status: 'reserved', id: 'g1', allowance: { allowed: true, unlimited: false, used: 2, limit: 3 } });
  });

  it('Given a Pro teacher, When reserving, Then no monthly limit is sent and the meter is unlimited', async () => {
    mockAccess.mockResolvedValue('pro');
    const rpc = rpcClient({ data: { ok: true, id: 'g2', used: 40, today: 3 }, error: null });
    const res = await reserveAiListGeneration(TEACHER, 'en');
    expect(rpc).toHaveBeenCalledWith('reserve_ai_list_generation', expect.objectContaining({ p_limit: null, p_daily_cap: 100 }));
    expect(res).toMatchObject({ status: 'reserved', id: 'g2', allowance: { unlimited: true } });
  });

  it('Given the month is used up, When reserving, Then it is refused with the allowance', async () => {
    rpcClient({ data: { ok: false, reason: 'limit', used: 3, today: 3 }, error: null });
    expect(await reserveAiListGeneration(TEACHER, 'en')).toEqual({
      status: 'limit',
      allowance: { allowed: false, unlimited: false, used: 3, limit: 3 },
    });
  });

  it('Given the daily cap is hit, When reserving, Then it is refused as daily', async () => {
    rpcClient({ data: { ok: false, reason: 'daily', used: 9, today: 100 }, error: null });
    expect(await reserveAiListGeneration(TEACHER, 'en')).toEqual({ status: 'daily' });
  });

  it.each([
    ['an error', { data: null, error: { message: 'function does not exist' } }],
    ['a malformed answer', { data: 'nope', error: null }],
  ])('Given the RPC returns %s, When reserving, Then it fails open with an unknown meter and reports', async (_n, result) => {
    rpcClient(result);
    const res = await reserveAiListGeneration(TEACHER, 'en');
    expect(res).toMatchObject({ status: 'reserved', id: null, allowance: { allowed: true, unlimited: false, unknown: true } });
    expect(mockCapture).toHaveBeenCalledTimes(1);
    expect(mockCapture.mock.calls[0][1]).toBe('education-word-list-reserve');
  });

  it('Given the RPC throws, When reserving, Then it fails open and reports', async () => {
    mockAdmin.mockReturnValue({ rpc: vi.fn().mockRejectedValue(new Error('network')) });
    expect(await reserveAiListGeneration(TEACHER, 'en')).toMatchObject({ status: 'reserved', id: null });
    expect(mockCapture).toHaveBeenCalledTimes(1);
  });

  it('Given no service client, When reserving, Then it fails open and reports', async () => {
    mockAdmin.mockReturnValue(null);
    expect(await reserveAiListGeneration(TEACHER, 'en')).toMatchObject({ status: 'reserved', id: null });
    expect(mockCapture).toHaveBeenCalledTimes(1);
  });
});

describe('finishAiListGeneration / refundAiListGeneration', () => {
  beforeEach(() => vi.clearAllMocks());

  it('Given a reservation, When finished, Then the row is marked done with its word count', async () => {
    const eq = vi.fn().mockResolvedValue({ error: null });
    const update = vi.fn(() => ({ eq }));
    mockAdmin.mockReturnValue({ from: vi.fn(() => ({ update })) });
    await finishAiListGeneration('g1', 12);
    expect(update).toHaveBeenCalledWith({ status: 'done', word_count: 12 });
    expect(eq).toHaveBeenCalledWith('id', 'g1');
  });

  it('Given a reservation, When refunded, Then the pending row is deleted', async () => {
    const eq2 = vi.fn().mockResolvedValue({ error: null });
    const eq1 = vi.fn(() => ({ eq: eq2 }));
    const del = vi.fn(() => ({ eq: eq1 }));
    mockAdmin.mockReturnValue({ from: vi.fn(() => ({ delete: del })) });
    await refundAiListGeneration('g1');
    expect(eq1).toHaveBeenCalledWith('id', 'g1');
    expect(eq2).toHaveBeenCalledWith('status', 'pending');
  });

  it('Given no reservation id, When finished or refunded, Then nothing is called', async () => {
    await finishAiListGeneration(null, 3);
    await refundAiListGeneration(null);
    expect(mockAdmin).not.toHaveBeenCalled();
  });

  it('Given the write throws, When finished or refunded, Then it does not throw', async () => {
    mockAdmin.mockReturnValue({ from: vi.fn(() => { throw new Error('x'); }) });
    await expect(finishAiListGeneration('g1', 3)).resolves.toBeUndefined();
    await expect(refundAiListGeneration('g1')).resolves.toBeUndefined();
  });
});
