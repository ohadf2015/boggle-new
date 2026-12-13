import { describe, it, expect, vi, beforeEach } from 'vitest';

const mockCheckSub = vi.fn();
const mockHasPro = vi.fn();
const mockAdmin = vi.fn();
vi.mock('@/lib/subscriptions', () => ({ checkTeacherSubscription: (...a: unknown[]) => mockCheckSub(...a) }));
vi.mock('@/lib/education/accessTrialServer', () => ({ teacherHasProAccess: (...a: unknown[]) => mockHasPro(...a) }));
vi.mock('@/utils/supabase/admin', () => ({ createAdminClient: () => mockAdmin() }));
vi.mock('@/utils/logger', () => ({ default: { warn: vi.fn(), error: vi.fn(), info: vi.fn(), log: vi.fn(), debug: vi.fn() } }));

import { readAiListAllowance, recordAiListGeneration } from '../aiWordListServer';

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
    mockHasPro.mockResolvedValue(false);
    const { client, eq, gte } = countClient({ count: 2, error: null });
    mockAdmin.mockReturnValue(client);
    expect(await readAiListAllowance(TEACHER, NOW)).toEqual({ allowed: true, unlimited: false, used: 2, limit: 3 });
    expect(eq).toHaveBeenCalledWith('teacher_id', TEACHER);
    expect(gte).toHaveBeenCalledWith('created_at', '2026-12-01T00:00:00.000Z');
  });

  it('Given a free teacher at 3 lists, When read, Then generation is refused', async () => {
    mockHasPro.mockResolvedValue(false);
    mockAdmin.mockReturnValue(countClient({ count: 3, error: null }).client);
    expect(await readAiListAllowance(TEACHER, NOW)).toMatchObject({ allowed: false, used: 3 });
  });

  it('Given a Pro teacher, When read, Then it is unlimited without counting', async () => {
    mockHasPro.mockResolvedValue(true);
    expect(await readAiListAllowance(TEACHER, NOW)).toMatchObject({ allowed: true, unlimited: true });
    expect(mockAdmin).not.toHaveBeenCalled();
  });

  it('Given the Pro lookup throws, When read, Then generation is allowed (fail open)', async () => {
    mockCheckSub.mockRejectedValue(new Error('db down'));
    expect(await readAiListAllowance(TEACHER, NOW)).toMatchObject({ allowed: true, unlimited: true });
  });

  it('Given the usage count errors, When read, Then generation is allowed (fail open)', async () => {
    mockHasPro.mockResolvedValue(false);
    mockAdmin.mockReturnValue(countClient({ count: null, error: { message: 'boom' } }).client);
    expect(await readAiListAllowance(TEACHER, NOW)).toMatchObject({ allowed: true, unlimited: true });
  });

  it('Given no service client, When read, Then generation is allowed (fail open)', async () => {
    mockHasPro.mockResolvedValue(false);
    mockAdmin.mockReturnValue(null);
    expect(await readAiListAllowance(TEACHER, NOW)).toMatchObject({ allowed: true });
  });
});

describe('recordAiListGeneration', () => {
  it('Given a successful generation, When recorded, Then one row with language and word count is inserted', async () => {
    const insert = vi.fn().mockResolvedValue({ error: null });
    mockAdmin.mockReturnValue({ from: vi.fn(() => ({ insert })) });
    await recordAiListGeneration(TEACHER, 'he', 12);
    expect(insert).toHaveBeenCalledWith({ teacher_id: TEACHER, language: 'he', word_count: 12 });
  });

  it('Given the insert fails, When recorded, Then it does not throw', async () => {
    mockAdmin.mockReturnValue({ from: vi.fn(() => ({ insert: vi.fn().mockRejectedValue(new Error('x')) })) });
    await expect(recordAiListGeneration(TEACHER, 'en', 3)).resolves.toBeUndefined();
  });
});
