import http from 'http';
import { describe, it, expect, vi, afterEach } from 'vitest';
import type { Request, Response, NextFunction } from 'express';
import { requestTimeout } from '../middleware';

/**
 * Run the timeout middleware for a path and advance past the 30s cap.
 * Returns the status the middleware answered with, or null if it left the
 * request alone (the route owns its own timeout).
 */
function statusAfterTimeout(path: string): number | null {
  let status: number | null = null;
  const res = {
    headersSent: false,
    status(code: number) {
      status = code;
      return this;
    },
    json: vi.fn(),
    on: vi.fn(),
    setMaxListeners: vi.fn(),
  } as unknown as Response;
  const req = { path } as unknown as Request;
  const next: NextFunction = vi.fn();

  vi.useFakeTimers();
  requestTimeout()(req, res, next);
  vi.advanceTimersByTime(60_000);
  return status;
}

afterEach(() => {
  vi.useRealTimers();
});

describe('requestTimeout', () => {
  it('caps an ordinary route at 30s with a 408', () => {
    expect(statusAfterTimeout('/api/game/state')).toBe(408);
  });

  // Regression: the 408 destroyed the socket mid-optimization and poisoned that
  // image cache key for good — the home hub's daily mascot and season banner
  // then rendered with no art on every later request.
  it('never times out the Next image optimizer', () => {
    expect(statusAfterTimeout('/_next/image')).toBeNull();
  });

  // Regression: granting Teacher Pro chains Express adminAuth (~1-2s) then the
  // Next route's own sequential Supabase reads/writes + a Resend send — the
  // same shape as the admin email routes above. The 30s global Express cap
  // fired mid-grant and answered 408 while the DB write (and sometimes the
  // email) was still in flight, so the admin saw a timeout even though the
  // grant may have already landed.
  it('never times out granting or listing Teacher Pro', () => {
    expect(statusAfterTimeout('/api/admin/teacher-pro')).toBeNull();
  });

  it('never times out the re-engagement email cron', () => {
    expect(statusAfterTimeout('/api/email/send-reengagement')).toBeNull();
  });

  it('drops its timer when the client hangs up, and leaves room for the listeners a response carries', () => {
    vi.useFakeTimers();
    const req = Object.assign(new http.IncomingMessage(null as never), { path: '/api/game/state' });
    const res = new http.ServerResponse(req);
    requestTimeout()(req as unknown as Request, res as unknown as Response, vi.fn());
    expect(vi.getTimerCount()).toBe(1);
    expect(res.getMaxListeners()).toBe(20);

    res.emit('close');
    expect(vi.getTimerCount()).toBe(0);
  });

  it('leaves the same room on a route that owns its timeout', () => {
    const req = Object.assign(new http.IncomingMessage(null as never), { path: '/api/analytics/guest-session' });
    const res = new http.ServerResponse(req);
    requestTimeout()(req as unknown as Request, res as unknown as Response, vi.fn());
    expect(res.getMaxListeners()).toBe(20);
  });
});
