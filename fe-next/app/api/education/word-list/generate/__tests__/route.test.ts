import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('next/server', () => {
  class MockNextRequest {
    private _raw: string | undefined;
    url: string;
    headers = new Map<string, string>();
    constructor(url: string, init?: { method?: string; body?: string }) {
      this.url = url;
      this._raw = init?.body;
    }
    async json() {
      return JSON.parse(this._raw ?? '');
    }
  }
  return {
    NextRequest: MockNextRequest,
    NextResponse: {
      json: vi.fn((data: unknown, init?: { status?: number }) => ({ json: async () => data, status: init?.status || 200 })),
    },
  };
});
vi.mock('@/utils/supabase/server');
vi.mock('@/utils/logger', () => ({ default: { log: vi.fn(), debug: vi.fn(), warn: vi.fn(), error: vi.fn(), info: vi.fn() } }));

const mockRate = vi.fn().mockReturnValue({ success: true });
vi.mock('@/lib/apiRateLimit', () => ({
  checkApiRateLimit: (...a: unknown[]) => mockRate(...a),
  rateLimitResponse: vi.fn(() => ({ status: 429, json: async () => ({}) })),
}));
const mockGenerate = vi.fn();
vi.mock('../generate', () => ({ generateAiListText: (...a: unknown[]) => mockGenerate(...a) }));
const mockAllowance = vi.fn();
const mockReserve = vi.fn();
const mockFinish = vi.fn();
const mockRefund = vi.fn();
vi.mock('@/lib/education/aiWordListServer', () => ({
  readAiListAllowance: (...a: unknown[]) => mockAllowance(...a),
  reserveAiListGeneration: (...a: unknown[]) => mockReserve(...a),
  finishAiListGeneration: (...a: unknown[]) => mockFinish(...a),
  refundAiListGeneration: (...a: unknown[]) => mockRefund(...a),
}));
const mockChecker = vi.fn();
vi.mock('@/lib/server/dictionarySet', () => ({ loadWordChecker: (...a: unknown[]) => mockChecker(...a) }));

import { NextRequest } from 'next/server';
import { GET, POST } from '../route';
import { createClient } from '@/utils/supabase/server';

const TEACHER = '550e8400-e29b-41d4-a716-446655440002';

function mockSupabase(profile: { user_role?: string } | null, user: { id: string } | null = { id: TEACHER }) {
  (createClient as ReturnType<typeof vi.fn>).mockResolvedValue({
    auth: { getUser: vi.fn().mockResolvedValue({ data: { user }, error: user ? null : new Error('nope') }) },
    from: vi.fn(() => ({
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      single: vi.fn().mockResolvedValue({ data: profile, error: null }),
    })),
  });
}

const post = (body: unknown) =>
  POST(
    new NextRequest('http://localhost/api/education/word-list/generate', {
      method: 'POST',
      body: typeof body === 'string' ? body : JSON.stringify(body),
    }) as never,
  );
const free = (used: number) => ({ allowed: used < 3, unlimited: false, used, limit: 3 });
const reserved = (used: number, id: string | null = 'g1') => ({ status: 'reserved', id, allowance: free(used) });
const reply = (words: string[]) => JSON.stringify({ words: words.map((word) => ({ word, definition: `about ${word}` })) });

describe('POST /api/education/word-list/generate', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockRate.mockReturnValue({ success: true });
    mockSupabase({ user_role: 'teacher' });
    mockAllowance.mockResolvedValue(free(1));
    mockReserve.mockResolvedValue(reserved(2));
    mockChecker.mockResolvedValue((w: string) => ['ocean', 'reef', 'tide'].includes(w));
  });

  it('Given a signed-out visitor, When posting, Then 401 and no model call', async () => {
    mockSupabase(null, null);
    expect((await post({ topic: 'ocean', language: 'en' })).status).toBe(401);
    expect(mockGenerate).not.toHaveBeenCalled();
  });

  it('Given a student, When posting, Then 403', async () => {
    mockSupabase({ user_role: 'student' });
    expect((await post({ topic: 'ocean', language: 'en' })).status).toBe(403);
  });

  it('Given neither a topic nor text, When posting, Then 400', async () => {
    expect((await post({ topic: ' \u0000 ', language: 'en' })).status).toBe(400);
    expect(mockGenerate).not.toHaveBeenCalled();
  });

  it('Given a count outside 10-30, When posting, Then 400', async () => {
    expect((await post({ topic: 'ocean', language: 'en', count: 50 })).status).toBe(400);
  });

  it('Given a malformed JSON body, When posting, Then 400 and nothing is reserved', async () => {
    expect((await post('{"topic": "oce')).status).toBe(400);
    expect(mockReserve).not.toHaveBeenCalled();
  });

  it('Given a signed-in teacher, When posting, Then the rate limit is keyed on the user id, after auth', async () => {
    mockGenerate.mockResolvedValue(reply(['ocean']));
    await post({ topic: 'ocean', language: 'en' });
    expect(mockRate).toHaveBeenCalledTimes(1);
    expect(mockRate.mock.calls[0][1]).toContain(TEACHER);
    mockRate.mockClear();
    mockSupabase(null, null);
    await post({ topic: 'ocean', language: 'en' });
    expect(mockRate).not.toHaveBeenCalled();
  });

  it('Given the daily cap is hit, When posting, Then 429 and no model call', async () => {
    mockReserve.mockResolvedValue({ status: 'daily' });
    const res = await post({ topic: 'ocean', language: 'en' });
    expect(res.status).toBe(429);
    expect(await res.json()).toEqual({ code: 'ai_list_daily_cap' });
    expect(mockGenerate).not.toHaveBeenCalled();
  });

  it('Given a free teacher at the limit, When posting, Then 402 with the allowance and no model call', async () => {
    mockReserve.mockResolvedValue({ status: 'limit', allowance: free(3) });
    const res = await post({ topic: 'ocean', language: 'en' });
    expect(res.status).toBe(402);
    expect(await res.json()).toEqual({ code: 'ai_list_allowance', used: 3, limit: 3 });
    expect(mockGenerate).not.toHaveBeenCalled();
  });

  it('Given a free teacher under the limit, When the model returns words, Then only dictionary words come back and the reservation is finished', async () => {
    mockGenerate.mockResolvedValue(reply(['Ocean', 'reef', 'glarbix', 'tide']));
    const res = await post({ topic: 'ocean', language: 'en', count: 10 });
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.words.map((w: { word: string }) => w.word)).toEqual(['ocean', 'reef', 'tide']);
    expect(body.dropped).toBe(1);
    expect(body.allowance).toEqual({ unlimited: false, used: 2, limit: 3 });
    expect(mockReserve).toHaveBeenCalledWith(TEACHER, 'en');
    expect(mockFinish).toHaveBeenCalledWith('g1', 3);
    expect(mockRefund).not.toHaveBeenCalled();
  });

  it('Given a long pasted passage with control characters, When posting, Then the model sees it capped and clean', async () => {
    mockGenerate.mockResolvedValue(reply(['ocean']));
    await post({ text: `tide\u0007 ${'x'.repeat(6000)}`, language: 'en' });
    const prompt = mockGenerate.mock.calls[0][0] as string;
    expect(prompt).not.toMatch(/\u0007/);
    expect(prompt.length).toBeLessThan(5500);
  });

  it('Given every word fails the dictionary, When posting, Then the teacher gets an empty list and the use is refunded', async () => {
    mockGenerate.mockResolvedValue(reply(['glarbix']));
    const body = await (await post({ topic: 'ocean', language: 'en' })).json();
    expect(body.words).toEqual([]);
    expect(body.allowance).toEqual({ unlimited: false, used: 1, limit: 3 });
    expect(mockRefund).toHaveBeenCalledWith('g1');
    expect(mockFinish).not.toHaveBeenCalled();
  });

  it('Given the model is down, When posting, Then 503 and the use is refunded', async () => {
    mockGenerate.mockRejectedValue(new Error('vertex down'));
    expect((await post({ topic: 'ocean', language: 'en' })).status).toBe(503);
    expect(mockRefund).toHaveBeenCalledWith('g1');
    expect(mockFinish).not.toHaveBeenCalled();
  });

  it('Given the reserve itself failed, When the model returns words, Then 200 with an unknown meter, not unlimited', async () => {
    mockReserve.mockResolvedValue({ status: 'reserved', id: null, allowance: { allowed: true, unlimited: false, unknown: true, used: 0, limit: 3 } });
    mockGenerate.mockResolvedValue(reply(['ocean']));
    const res = await post({ topic: 'ocean', language: 'en' });
    expect(res.status).toBe(200);
    expect((await res.json()).allowance).toEqual({ unknown: true });
  });

  it('Given used=2 and five parallel posts, When the reserve is atomic, Then exactly one gets 200 and four get 402', async () => {
    let used = 2;
    mockReserve.mockImplementation(async () => {
      await Promise.resolve();
      if (used >= 3) return { status: 'limit', allowance: free(used) };
      used += 1;
      return reserved(used, `g${used}`);
    });
    mockGenerate.mockImplementation(async () => {
      await new Promise((r) => setTimeout(r, 5));
      return reply(['ocean']);
    });
    const statuses = (await Promise.all(Array.from({ length: 5 }, () => post({ topic: 'ocean', language: 'en' })))).map((r) => r.status);
    expect(statuses.filter((s) => s === 200)).toHaveLength(1);
    expect(statuses.filter((s) => s === 402)).toHaveLength(4);
    expect(mockGenerate).toHaveBeenCalledTimes(1);
  });

  it('Given the dictionary is unavailable, When posting, Then 503 before anything is reserved or the model is called', async () => {
    mockChecker.mockResolvedValue(null);
    expect((await post({ topic: 'ocean', language: 'en' })).status).toBe(503);
    expect(mockReserve).not.toHaveBeenCalled();
    expect(mockGenerate).not.toHaveBeenCalled();
  });
});

describe('GET /api/education/word-list/generate', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockSupabase({ user_role: 'teacher' });
  });

  it('Given a free teacher, When reading the meter, Then used and limit come back', async () => {
    mockAllowance.mockResolvedValue(free(2));
    const res = await GET();
    expect(await res.json()).toEqual({ unlimited: false, used: 2, limit: 3 });
  });

  it('Given the usage could not be read, When reading the meter, Then the meter is unknown, not unlimited', async () => {
    mockAllowance.mockResolvedValue({ allowed: true, unlimited: false, unknown: true, used: 0, limit: 3 });
    expect(await (await GET()).json()).toEqual({ unknown: true });
  });

  it('Given a signed-out visitor, When reading the meter, Then 401', async () => {
    mockSupabase(null, null);
    expect((await GET()).status).toBe(401);
  });
});
