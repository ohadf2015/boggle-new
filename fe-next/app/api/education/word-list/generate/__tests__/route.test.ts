import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('next/server', () => {
  class MockNextRequest {
    private _body: unknown;
    url: string;
    headers = new Map<string, string>();
    constructor(url: string, init?: { method?: string; body?: string }) {
      this.url = url;
      this._body = init?.body ? JSON.parse(init.body) : null;
    }
    async json() {
      return this._body;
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
const mockRecord = vi.fn();
vi.mock('@/lib/education/aiWordListServer', () => ({
  readAiListAllowance: (...a: unknown[]) => mockAllowance(...a),
  recordAiListGeneration: (...a: unknown[]) => mockRecord(...a),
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
  POST(new NextRequest('http://localhost/api/education/word-list/generate', { method: 'POST', body: JSON.stringify(body) }) as never);
const free = (used: number) => ({ allowed: used < 3, unlimited: false, used, limit: 3 });
const reply = (words: string[]) => JSON.stringify({ words: words.map((word) => ({ word, definition: `about ${word}` })) });

describe('POST /api/education/word-list/generate', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockRate.mockReturnValue({ success: true });
    mockSupabase({ user_role: 'teacher' });
    mockAllowance.mockResolvedValue(free(1));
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

  it('Given a free teacher at the limit, When posting, Then 402 with the allowance and no model call', async () => {
    mockAllowance.mockResolvedValue(free(3));
    const res = await post({ topic: 'ocean', language: 'en' });
    expect(res.status).toBe(402);
    expect(await res.json()).toEqual({ code: 'ai_list_allowance', used: 3, limit: 3 });
    expect(mockGenerate).not.toHaveBeenCalled();
  });

  it('Given a free teacher under the limit, When the model returns words, Then only dictionary words come back and one use is recorded', async () => {
    mockGenerate.mockResolvedValue(reply(['Ocean', 'reef', 'glarbix', 'tide']));
    const res = await post({ topic: 'ocean', language: 'en', count: 10 });
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.words.map((w: { word: string }) => w.word)).toEqual(['ocean', 'reef', 'tide']);
    expect(body.dropped).toBe(1);
    expect(body.allowance).toEqual({ unlimited: false, used: 2, limit: 3 });
    expect(mockRecord).toHaveBeenCalledWith(TEACHER, 'en', 3);
  });

  it('Given a long pasted passage with control characters, When posting, Then the model sees it capped and clean', async () => {
    mockGenerate.mockResolvedValue(reply(['ocean']));
    await post({ text: `tide\u0007 ${'x'.repeat(6000)}`, language: 'en' });
    const prompt = mockGenerate.mock.calls[0][0] as string;
    expect(prompt).not.toMatch(/\u0007/);
    expect(prompt.length).toBeLessThan(5500);
  });

  it('Given every word fails the dictionary, When posting, Then the teacher gets an empty list and no use is spent', async () => {
    mockGenerate.mockResolvedValue(reply(['glarbix']));
    const body = await (await post({ topic: 'ocean', language: 'en' })).json();
    expect(body.words).toEqual([]);
    expect(mockRecord).not.toHaveBeenCalled();
  });

  it('Given the model is down, When posting, Then 503 and no use is spent', async () => {
    mockGenerate.mockRejectedValue(new Error('vertex down'));
    expect((await post({ topic: 'ocean', language: 'en' })).status).toBe(503);
    expect(mockRecord).not.toHaveBeenCalled();
  });

  it('Given the dictionary is unavailable, When posting, Then 503 before the model is called', async () => {
    mockChecker.mockResolvedValue(null);
    expect((await post({ topic: 'ocean', language: 'en' })).status).toBe(503);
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

  it('Given a signed-out visitor, When reading the meter, Then 401', async () => {
    mockSupabase(null, null);
    expect((await GET()).status).toBe(401);
  });
});
