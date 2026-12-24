/**
 * Who may open a live room: a new teacher needs the card trial, and the kept free plan has
 * 15 live class games a month. The server is the wall (the lobby card only
 * explains it), and it fails OPEN: a failed read never stops a lesson.
 */
import { vi } from 'vitest';

const { mockAdmin, mockSub, mockAccess, mockCount } = vi.hoisted(() => ({
  mockAdmin: vi.fn(),
  mockSub: vi.fn(),
  mockAccess: vi.fn(),
  mockCount: vi.fn(),
}));

vi.mock('@/utils/supabase/admin', () => ({ createAdminClient: mockAdmin }));
vi.mock('@/lib/subscriptions', () => ({ checkTeacherSubscription: mockSub }));
vi.mock('@/lib/education/teacherPlanAccessServer', () => ({ teacherPlanAccess: mockAccess }));
vi.mock('@/lib/education/liveGameCap', async (orig) => ({
  ...(await orig<typeof import('@/lib/education/liveGameCap')>()),
  countClassGamesThisMonth: mockCount,
}));
vi.mock('../../utils/logger', () => ({ default: { info: vi.fn(), warn: vi.fn(), error: vi.fn(), debug: vi.fn() } }));
vi.mock('../../utils/logger.js', () => ({ default: { info: vi.fn(), warn: vi.fn(), error: vi.fn(), debug: vi.fn() } }));

import { liveGameRefusal } from '../classroomLiveGameCap';

describe('liveGameRefusal', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockAdmin.mockReturnValue({ from: vi.fn() });
    mockSub.mockResolvedValue({ has_pro: false });
    mockAccess.mockResolvedValue('kept_free');
    mockCount.mockResolvedValue(15);
  });

  it('refuses a free teacher who already ran 15 class games this month', async () => {
    expect(await liveGameRefusal('t1')).toBe('monthly_cap');
  });

  it('asks a teacher with no plan for the card trial, however few games they ran', async () => {
    mockAccess.mockResolvedValue('needs_card');
    mockCount.mockResolvedValue(0);
    expect(await liveGameRefusal('t1')).toBe('needs_card');
    expect(mockCount).not.toHaveBeenCalled();
  });

  it('lets a free teacher under the cap open a room', async () => {
    mockCount.mockResolvedValue(14);
    expect(await liveGameRefusal('t1')).toBeNull();
  });

  it('never counts for a Pro teacher or one inside a live access trial', async () => {
    mockAccess.mockResolvedValue('pro');
    expect(await liveGameRefusal('t1')).toBeNull();
    expect(mockCount).not.toHaveBeenCalled();
  });

  it('fails open when the plan read is unknown', async () => {
    mockAccess.mockResolvedValue(null);
    expect(await liveGameRefusal('t1')).toBeNull();
  });

  it('fails open when the count read throws', async () => {
    mockCount.mockRejectedValue(new Error('db down'));
    expect(await liveGameRefusal('t1')).toBeNull();
  });

  it('does nothing without a database (local, tests)', async () => {
    mockAdmin.mockReturnValue(null);
    expect(await liveGameRefusal('t1')).toBeNull();
    expect(mockSub).not.toHaveBeenCalled();
  });
});
