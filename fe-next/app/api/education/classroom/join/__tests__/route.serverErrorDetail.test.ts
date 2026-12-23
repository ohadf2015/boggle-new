/**
 * Every 500 this route returns must say WHICH stage broke, as a bounded
 * machine `detail` the client can ride on `student_join_failed` —
 * without it, a DB timeout and a missing service key are the same opaque
 * `server_error` in PostHog (56 students, 7 days, zero diagnosable).
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('@/utils/supabase/server', () => ({ createClient: vi.fn() }));
vi.mock('@/utils/supabase/admin', () => ({ createAdminClient: vi.fn() }));
vi.mock('@/lib/auth/getAuthedUser', () => ({ getAuthedUser: vi.fn(async () => null) }));
vi.mock('@/lib/subscriptions', () => ({
  canAddStudent: vi.fn(async () => ({ allowed: true, currentCount: 0, limit: 50 })),
}));
vi.mock('@/lib/education/classroomGameLookup', () => ({ lookupLiveClassroomGame: vi.fn(async () => null) }));
vi.mock('@/lib/education/liveGameForClassroom', () => ({ lookupLiveGameForClassroom: vi.fn(async () => null) }));
vi.mock('../endedSessionCode', () => ({
  lookupEndedClassroomSession: vi.fn(async () => null),
  recordEndedCodeTry: vi.fn(async () => undefined),
}));

import { POST } from '../route';
import { createClient } from '@/utils/supabase/server';
import { createAdminClient } from '@/utils/supabase/admin';
import { getAuthedUser } from '@/lib/auth/getAuthedUser';

const mocked = (fn: unknown) => fn as ReturnType<typeof vi.fn>;

let ipCounter = 0;
const req = (body: unknown) =>
  new Request('https://x.test/api/education/classroom/join', {
    method: 'POST',
    headers: { 'x-forwarded-for': `10.1.0.${++ipCounter % 250}` },
    body: JSON.stringify(body),
  }) as never;

const setupClient = (signInAnonymously: ReturnType<typeof vi.fn>) => {
  mocked(createClient).mockResolvedValue({
    auth: { signInAnonymously },
    rpc: vi.fn(async () => ({ data: [{ id: 'c1', teacher_id: 't1' }], error: null })),
    from: vi.fn(() => ({
      select: () => ({ eq: () => ({ eq: () => ({ maybeSingle: async () => ({ data: null, error: null }) }) }) }),
    })),
  });
};

const setupAdmin = (insert: ReturnType<typeof vi.fn>) => {
  mocked(createAdminClient).mockReturnValue({
    from: vi.fn(() => ({ insert })),
  });
};

beforeEach(() => {
  vi.clearAllMocks();
  mocked(getAuthedUser).mockResolvedValue(null);
});

describe('join route 500s carry a machine-readable detail', () => {
  it('guest session creation failure → guest_session_create:<pgcode>', async () => {
    setupClient(vi.fn(async () => ({ data: { user: null }, error: { code: '53300', message: 'too many connections' } })));
    const res = await POST(req({ joinCode: 'ABC123', guestName: 'Dana' }));
    expect(res.status).toBe(500);
    const body = await res.json();
    expect(body.detail).toBe('guest_session_create:53300');
  });

  it('guest sign-in refused for too many sign-ins → guest_session_create:rate_limited', async () => {
    setupClient(vi.fn(async () => ({ data: { user: null }, error: { status: 429, code: 'over_request_rate_limit', message: 'Request rate limit reached' } })));
    const res = await POST(req({ joinCode: 'ABC123', guestName: 'Dana' }));
    expect((await res.json()).detail).toBe('guest_session_create:rate_limited');
  });

  it('missing service role key → service_role_missing', async () => {
    setupClient(vi.fn(async () => ({ data: { user: { id: 'g1' } }, error: null })));
    mocked(createAdminClient).mockReturnValue(null);
    const res = await POST(req({ joinCode: 'ABC123', guestName: 'Dana' }));
    expect(res.status).toBe(500);
    const body = await res.json();
    expect(body.detail).toBe('service_role_missing');
  });

  it('membership insert failure → membership_insert:<pgcode>', async () => {
    setupClient(vi.fn(async () => ({ data: { user: { id: 'g1' } }, error: null })));
    setupAdmin(vi.fn(async () => ({ error: { code: '57014', message: 'canceling statement due to statement timeout' } })));
    const res = await POST(req({ joinCode: 'ABC123', guestName: 'Dana' }));
    expect(res.status).toBe(500);
    const body = await res.json();
    expect(body.detail).toBe('membership_insert:57014');
  });

  it('an unexpected throw → unhandled:<hint>, never the raw message', async () => {
    mocked(createClient).mockRejectedValue(new TypeError('secret internals'));
    const res = await POST(req({ joinCode: 'ABC123', guestName: 'Dana' }));
    expect(res.status).toBe(500);
    const body = await res.json();
    expect(body.detail).toBe('unhandled:TypeError');
    expect(JSON.stringify(body)).not.toContain('secret');
  });
});
