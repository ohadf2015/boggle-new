import { describe, it, expect, vi, beforeEach } from 'vitest';
import { NextRequest } from 'next/server';

const unsubscribeByToken = vi.fn();
vi.mock('@/lib/email', () => ({ unsubscribeByToken: (t: string) => unsubscribeByToken(t) }));

import { GET } from '../route';

const TOKEN = 'a'.repeat(64);
const get = (query: string, cookie?: string) =>
  GET(new NextRequest(`https://www.lexiclash.live/api/email/unsubscribe${query}`, {
    headers: cookie ? { cookie } : {},
  }));

describe('GET /api/email/unsubscribe', () => {
  beforeEach(() => {
    unsubscribeByToken.mockReset();
    vi.stubEnv('NEXT_PUBLIC_APP_URL', 'https://www.lexiclash.live');
  });

  it('lands on the page in the player\'s saved language after unsubscribing', async () => {
    unsubscribeByToken.mockResolvedValue({ success: true });
    const res = await get(`?token=${TOKEN}`, 'boggle_language=he');
    expect(res.headers.get('location')).toBe('https://www.lexiclash.live/he/unsubscribe?success=true');
  });

  it('falls back to English without a language cookie', async () => {
    unsubscribeByToken.mockResolvedValue({ success: true });
    const res = await get(`?token=${TOKEN}`);
    expect(res.headers.get('location')).toBe('https://www.lexiclash.live/en/unsubscribe?success=true');
  });

  it('shows the page, not raw JSON, for an unknown token', async () => {
    unsubscribeByToken.mockResolvedValue({ success: false, error: 'Invalid or expired unsubscribe link' });
    const res = await get(`?token=${TOKEN}`, 'boggle_language=ru');
    expect(res.headers.get('location')).toBe('https://www.lexiclash.live/ru/unsubscribe?error=invalid');
  });

  it('shows the page for a malformed or missing token without touching the database', async () => {
    expect((await get('?token=nope')).headers.get('location')).toBe('https://www.lexiclash.live/en/unsubscribe?error=invalid');
    expect((await get('')).headers.get('location')).toBe('https://www.lexiclash.live/en/unsubscribe?error=invalid');
    expect(unsubscribeByToken).not.toHaveBeenCalled();
  });

  it('ignores a cookie that is not a supported locale', async () => {
    unsubscribeByToken.mockResolvedValue({ success: true });
    const res = await get(`?token=${TOKEN}`, 'boggle_language=xx');
    expect(res.headers.get('location')).toBe('https://www.lexiclash.live/en/unsubscribe?success=true');
  });
});
