import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('next/server', () => ({
  NextRequest: class {
    headers = new Map<string, string>();
    constructor(public url: string, private init?: { body?: string }) {}
    async json() {
      return JSON.parse(this.init?.body ?? '');
    }
  },
  NextResponse: { json: vi.fn((data: unknown, init?: { status?: number }) => ({ json: async () => data, status: init?.status || 200 })) },
}));
vi.mock('@/utils/supabase/server');
vi.mock('@/utils/logger', () => ({ default: { log: vi.fn(), debug: vi.fn(), warn: vi.fn(), error: vi.fn(), info: vi.fn() } }));
vi.mock('@/lib/apiRateLimit', () => ({ checkApiRateLimit: () => ({ success: true }), rateLimitResponse: vi.fn() }));
vi.mock('../generate', () => ({ generateAiListText: vi.fn().mockResolvedValue(JSON.stringify({ words: [{ word: 'ocean', definition: 'big water' }] })) }));
vi.mock('@/lib/server/dictionarySet', () => ({ loadWordChecker: vi.fn().mockResolvedValue((w: string) => w === 'ocean') }));
vi.mock('@/lib/subscriptions', () => ({ checkTeacherSubscription: vi.fn().mockResolvedValue({ has_pro: false }) }));
vi.mock('@/lib/education/accessTrialServer', () => ({ teacherHasProAccess: vi.fn().mockResolvedValue(false) }));
const mockAdmin = vi.fn();
vi.mock('@/utils/supabase/admin', () => ({ createAdminClient: () => mockAdmin() }));
const mockCapture = vi.fn();
vi.mock('@/utils/sentry', () => ({ captureApiError: (...a: unknown[]) => mockCapture(...a) }));

import { NextRequest } from 'next/server';
import { POST } from '../route';
import { createClient } from '@/utils/supabase/server';

const TEACHER = '550e8400-e29b-41d4-a716-446655440002';

describe('POST /api/education/word-list/generate during a total outage of the allowance store', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    (createClient as ReturnType<typeof vi.fn>).mockResolvedValue({
      auth: { getUser: vi.fn().mockResolvedValue({ data: { user: { id: TEACHER } }, error: null }) },
      from: vi.fn(() => ({ select: vi.fn().mockReturnThis(), eq: vi.fn().mockReturnThis(), single: vi.fn().mockResolvedValue({ data: { user_role: 'teacher' }, error: null }) })),
    });
  });

  it.each([
    ['the RPC errors (migration not applied)', { rpc: vi.fn().mockResolvedValue({ data: null, error: { message: 'function public.reserve_ai_list_generation does not exist' } }), from: vi.fn(() => { throw new Error('table missing'); }) }],
    ['the RPC throws', { rpc: vi.fn().mockRejectedValue(new Error('network')), from: vi.fn(() => { throw new Error('down'); }) }],
  ])('Given %s, When a free teacher posts, Then 200 with an unknown meter and the failure is reported', async (_n, client) => {
    mockAdmin.mockReturnValue(client);
    const res = await POST(new NextRequest('http://localhost/x', { body: JSON.stringify({ topic: 'ocean', language: 'en' }) }) as never);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.words).toHaveLength(1);
    expect(body.allowance).toEqual({ unknown: true });
    expect(mockCapture).toHaveBeenCalledTimes(1);
    expect(mockCapture.mock.calls[0][1]).toBe('education-word-list-reserve');
  });
});
