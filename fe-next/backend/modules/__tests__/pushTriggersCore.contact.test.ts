import { beforeEach, expect, it, vi } from 'vitest';

const h = vi.hoisted(() => ({ mayNotify: vi.fn(), send: vi.fn(), live: vi.fn(), insert: vi.fn(async () => ({ error: null })) }));
vi.mock('@/lib/rivals/contact', () => ({ mayNotify: h.mayNotify }));
vi.mock('../fcmService', () => ({ sendToUser: h.send }));
vi.mock('../../utils/liveNotice', () => ({ emitLiveNotice: h.live, userHasLiveSocket: () => false }));
vi.mock('../../utils/socialHelpers', () => ({ getUserProfile: async () => null }));
vi.mock('../supabase', () => ({
  isSupabaseConfigured: () => true,
  getSupabase: () => ({
    from: () => ({ insert: h.insert, select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: null, error: null }) }) }) }),
  }),
}));
vi.mock('../../utils/logger', () => ({ default: { error: vi.fn(), warn: vi.fn(), info: vi.fn(), debug: vi.fn() } }));

import { triggerPush } from '../pushTriggersCore';

const sent = () => [h.send, h.live, h.insert].map((f) => f.mock.calls.length);
beforeEach(() => vi.clearAllMocks());

it('sends nothing when the two players may not be in contact', async () => {
  h.mayNotify.mockResolvedValue(false);
  await triggerPush('to', 'friend_request', { title: 't', body: 'b' }, 'both', 'from');
  expect(h.mayNotify).toHaveBeenCalledWith(expect.anything(), 'from', 'to');
  expect(sent()).toEqual([0, 0, 0]);
});

it('sends when they may, and never asks for a notice without a sender', async () => {
  h.mayNotify.mockResolvedValue(true);
  await triggerPush('to', 'friend_request', { title: 't', body: 'b' }, 'both', 'from');
  expect(sent()).toEqual([1, 1, 1]);
  await triggerPush('to', 'achievement', { title: 't', body: 'b' });
  expect(h.mayNotify).toHaveBeenCalledTimes(1);
  expect(sent()).toEqual([2, 2, 2]);
});
