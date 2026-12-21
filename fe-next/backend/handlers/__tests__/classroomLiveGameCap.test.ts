/**
 * Free plan: 15 live class games a month. The server is the wall (the lobby card only
 * explains it), and it fails OPEN: a failed read never stops a lesson.
 */
import { vi } from 'vitest';

const { mockAdmin, mockSub, mockHasPro, mockCount } = vi.hoisted(() => ({
  mockAdmin: vi.fn(),
  mockSub: vi.fn(),
  mockHasPro: vi.fn(),
  mockCount: vi.fn(),
}));

vi.mock('@/utils/supabase/admin', () => ({ createAdminClient: mockAdmin }));
vi.mock('@/lib/subscriptions', () => ({ checkTeacherSubscription: mockSub }));
vi.mock('@/lib/education/accessTrialServer', () => ({ teacherHasProAccess: mockHasPro }));
vi.mock('@/lib/education/liveGameCap', async (orig) => ({
  ...(await orig<typeof import('@/lib/education/liveGameCap')>()),
  countClassGamesThisMonth: mockCount,
}));
vi.mock('../../utils/logger', () => ({ default: { info: vi.fn(), warn: vi.fn(), error: vi.fn(), debug: vi.fn() } }));
vi.mock('../../utils/logger.js', () => ({ default: { info: vi.fn(), warn: vi.fn(), error: vi.fn(), debug: vi.fn() } }));

import { liveGameCapBlocked } from '../classroomLiveGameCap';

describe('liveGameCapBlocked', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockAdmin.mockReturnValue({ from: vi.fn() });
    mockSub.mockResolvedValue({ has_pro: false });
    mockHasPro.mockResolvedValue(false);
    mockCount.mockResolvedValue(15);
  });

  it('refuses a free teacher who already ran 15 class games this month', async () => {
    expect(await liveGameCapBlocked('t1')).toBe(true);
  });

  it('lets a free teacher under the cap open a room', async () => {
    mockCount.mockResolvedValue(14);
    expect(await liveGameCapBlocked('t1')).toBe(false);
  });

  it('never counts for a Pro teacher or one inside a live access trial', async () => {
    mockHasPro.mockResolvedValue(true);
    expect(await liveGameCapBlocked('t1')).toBe(false);
    expect(mockCount).not.toHaveBeenCalled();
  });

  it('fails open when the plan read is unknown', async () => {
    mockHasPro.mockResolvedValue(null);
    expect(await liveGameCapBlocked('t1')).toBe(false);
  });

  it('fails open when the count read throws', async () => {
    mockCount.mockRejectedValue(new Error('db down'));
    expect(await liveGameCapBlocked('t1')).toBe(false);
  });

  it('does nothing without a database (local, tests)', async () => {
    mockAdmin.mockReturnValue(null);
    expect(await liveGameCapBlocked('t1')).toBe(false);
    expect(mockSub).not.toHaveBeenCalled();
  });
});
