// @vitest-environment node
/**
 * PostHog inbox 01a1c16a: an empty POST body threw "Unexpected end of JSON
 * input", was captured as a server error and answered 500. Bad bodies are a
 * client mistake: answer 400 and keep them out of error tracking.
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { NextRequest } from 'next/server';

const captureApiError = vi.fn();
const buildQuickRound = vi.fn();

vi.mock('@/lib/apiRateLimit', () => ({ checkApiRateLimit: () => ({ success: true }) }));
vi.mock('@/utils/sentry', () => ({ captureApiError: (...a: unknown[]) => captureApiError(...a) }));
vi.mock('@/backend/modules/quickPlayRound', () => ({ buildQuickRound: (...a: unknown[]) => buildQuickRound(...a) }));
vi.mock('@/lib/quickPlay/fetchGhostRivals', () => ({ fetchGhostRivals: async () => [] }));
vi.mock('@/utils/supabase/server', () => ({
  createClient: async () => ({ auth: { getUser: async () => ({ data: { user: null } }) } }),
}));

import { POST } from '../route';

const post = (body?: string) =>
  new NextRequest('http://localhost/api/quick-play/round', {
    method: 'POST',
    body,
    headers: { 'content-type': 'application/json' },
  });

beforeEach(() => {
  captureApiError.mockClear();
  buildQuickRound.mockReset();
  buildQuickRound.mockResolvedValue({ seed: 's', words: ['a', 'b'] });
});

describe('POST /api/quick-play/round body guard', () => {
  it.each([
    ['empty body', undefined],
    ['truncated JSON', '{"mode":"cla'],
    ['JSON null', 'null'],
    ['JSON array', '[]'],
  ])('answers 400 without capturing on %s', async (_label, body) => {
    const res = await POST(post(body));
    expect(res.status).toBe(400);
    expect(captureApiError).not.toHaveBeenCalled();
    expect(buildQuickRound).not.toHaveBeenCalled();
  });

  it('still builds a round for a valid body', async () => {
    const res = await POST(post(JSON.stringify({ mode: 'classic', language: 'en' })));
    expect(res.status).toBe(200);
    expect(buildQuickRound).toHaveBeenCalledWith('classic', 'en', undefined);
  });

  it('names one short word on a first round and still strips the word list', async () => {
    buildQuickRound.mockResolvedValue({
      seed: 's',
      mode: 'classic',
      words: ['elephant', 'cat', 'tone'],
      hintWord: undefined,
    });
    const res = await POST(post(JSON.stringify({ mode: 'classic', language: 'en', firstRound: true })));
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.hintWord).toBe('cat');
    expect(body.words).toBeUndefined();
  });

  it('does not replace a coach hint and does not hint a returning round', async () => {
    buildQuickRound.mockResolvedValue({ seed: 's', mode: 'classic', words: ['cat', 'wet'], hintWord: 'planted' });
    const coached = await POST(post(JSON.stringify({ mode: 'classic', language: 'en', firstRound: true })));
    expect((await coached.json()).hintWord).toBe('planted');

    buildQuickRound.mockResolvedValue({ seed: 's', mode: 'classic', words: ['cat', 'wet'] });
    const returning = await POST(post(JSON.stringify({ mode: 'classic', language: 'en' })));
    expect((await returning.json()).hintWord).toBeUndefined();
  });
});
