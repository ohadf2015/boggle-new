import { describe, it, expect } from 'vitest';
import type { NextRequest } from 'next/server';
import { checkApiRateLimit } from '../apiRateLimit';

const from = (ip: string) => ({ headers: new Headers({ 'x-real-ip': ip }) }) as unknown as NextRequest;
const limit = { maxRequests: 30, windowMs: 60_000 };

describe('api rate limit behind one school address', () => {
  it('given one endpoint is flooded, then that endpoint is blocked and joining a class still works', () => {
    const school = from('203.0.113.20');
    for (let i = 0; i < 80; i++) checkApiRateLimit(school, 'analytics', limit);
    expect(checkApiRateLimit(school, 'analytics', limit)).toMatchObject({ success: false, blocked: true });
    expect(checkApiRateLimit(school, 'classroom-join', { maxRequests: 180, windowMs: 60_000 }).success).toBe(true);
  });
});
