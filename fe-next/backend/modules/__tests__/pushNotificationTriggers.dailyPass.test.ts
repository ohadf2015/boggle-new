import { describe, it, expect, vi, beforeEach } from 'vitest';
import { notifyDailyPass } from '../pushNotificationTriggers';

const { mockSendToUser } = vi.hoisted(() => {
  const mockSendToUser = vi.fn();
  return { mockSendToUser };
});
vi.mock('@/lib/rivals/contact', () => ({ mayNotify: async () => true }));
vi.mock('../fcmService', () => ({
  sendToUser: (...args: unknown[]) => mockSendToUser(...args),
}));

const { mockInsert, mockMaybeSingle } = vi.hoisted(() => ({
  mockInsert: vi.fn(),
  mockMaybeSingle: vi.fn(),
}));
vi.mock('../supabase', () => ({
  getSupabase: vi.fn(() => ({
    from: vi.fn((table: string) => {
      if (table === 'profiles') {
        return {
          select: vi.fn(() => ({
            eq: vi.fn(() => ({
              maybeSingle: mockMaybeSingle,
            })),
          })),
        };
      }
      return { insert: mockInsert };
    }),
  })),
  isSupabaseConfigured: vi.fn(() => true),
}));

vi.mock('../../utils/logger', () => ({ default: {
  info: vi.fn(),
  warn: vi.fn(),
  error: vi.fn(),
  debug: vi.fn(),
} }));

describe('notifyDailyPass', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockInsert.mockResolvedValue({ error: null });
    mockMaybeSingle.mockResolvedValue({ data: { language: 'en' }, error: null });
    mockSendToUser.mockResolvedValue(undefined);
  });

  it('pushes who passed you and by how much, deep-linking to the daily board', async () => {
    await notifyDailyPass('victim', 'Dana', 120, '2026-12-03', 'passer');
    expect(mockSendToUser).toHaveBeenCalledWith('victim', expect.objectContaining({
      title: expect.stringContaining('Dana'),
      body: expect.stringContaining('120'),
      data: { type: 'daily_pass', deepLink: '/daily' },
    }));
  });

  it('keeps one in-app row per day, tagged with the puzzle date', async () => {
    await notifyDailyPass('victim', 'Dana', 120, '2026-12-03');
    expect(mockInsert).toHaveBeenCalledWith(expect.objectContaining({
      user_id: 'victim',
      notification_type: 'social',
      related_entity_type: 'daily_pass:2026-12-03',
    }));
  });

  it('speaks the recipient\'s language', async () => {
    mockMaybeSingle.mockResolvedValue({ data: { language: 'he' }, error: null });
    await notifyDailyPass('victim', 'Dana', 120, '2026-12-03');
    expect(mockSendToUser.mock.calls[0][1].title).toMatch(/[֐-׿]/);
  });
});
