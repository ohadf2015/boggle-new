import { describe, it, expect, vi, beforeEach } from 'vitest';

/**
 * 2026-11-30, Korea "Music Club": the roster hit the free 50 on its third lesson and 29
 * students standing in the room were told the class was full. A class with a live game
 * now admits them past the cap; outside a live game the cap binds as before.
 */

const { insert, adminRpc, canAddStudent, lookupLiveGameForClassroom } = vi.hoisted(() => ({
  insert: vi.fn(async () => ({ error: null as null | { code?: string; message?: string } })),
  adminRpc: vi.fn(async () => ({ error: null as null | { code?: string; message?: string } })),
  canAddStudent: vi.fn(),
  lookupLiveGameForClassroom: vi.fn(async () => null as string | null),
}));

vi.mock('@/utils/supabase/server', () => ({ createClient: vi.fn() }));
vi.mock('@/utils/supabase/admin', () => ({ createAdminClient: () => ({ from: () => ({ insert }), rpc: adminRpc }) }));
vi.mock('@/lib/auth/getAuthedUser', () => ({ getAuthedUser: vi.fn(async () => null) }));
vi.mock('@/lib/subscriptions', () => ({ canAddStudent }));
vi.mock('@/lib/education/classroomGameLookup', () => ({ lookupLiveClassroomGame: vi.fn(async () => null) }));
vi.mock('@/lib/education/liveGameForClassroom', () => ({ lookupLiveGameForClassroom }));

import { POST } from '../route';
import { createClient } from '@/utils/supabase/server';

const makeClient = () => ({
  auth: { signInAnonymously: vi.fn(async () => ({ data: { user: { id: 'guest-1' } }, error: null })) },
  rpc: vi.fn(async () => ({ data: [{ id: 'c1', teacher_id: 't1' }], error: null })),
  from: vi.fn(() => ({ upsert: vi.fn() })),
});

const req = () =>
  new Request('http://t/api/education/classroom/join', {
    method: 'POST',
    body: JSON.stringify({ joinCode: 'A5R68Y', guestName: 'Mina' }),
  }) as never;

const capRefusal = { message: 'STUDENT_LIMIT_REACHED', code: 'P0001' };

beforeEach(() => {
  vi.clearAllMocks();
  (createClient as unknown as ReturnType<typeof vi.fn>).mockResolvedValue(makeClient());
  insert.mockResolvedValue({ error: null });
  adminRpc.mockResolvedValue({ error: null });
  lookupLiveGameForClassroom.mockResolvedValue(null);
});

describe('join route: the free roster cap during a live lesson', () => {
  it('admits a guest past a full roster while the class has a live game', async () => {
    lookupLiveGameForClassroom.mockResolvedValue('DTAQYV');
    canAddStudent.mockResolvedValue({ allowed: true, overCap: true, currentCount: 50, limit: 50 });
    insert.mockResolvedValue({ error: capRefusal });

    const res = await POST(req());
    const body = await res.json();

    expect(canAddStudent).toHaveBeenCalledWith('c1', { liveLesson: true });
    expect(adminRpc).toHaveBeenCalledWith('join_classroom_live_overflow', {
      p_classroom_id: 'c1',
      p_student_id: 'guest-1',
      p_is_rehearsal: false,
    });
    expect(res.status).toBe(200);
    expect(body.gameCode).toBe('DTAQYV');
  });

  it('still refuses a full roster when no game is live', async () => {
    canAddStudent.mockResolvedValue({ allowed: false, currentCount: 50, limit: 50 });

    const res = await POST(req());

    expect(canAddStudent).toHaveBeenCalledWith('c1', { liveLesson: false });
    expect(res.status).toBe(403);
    expect(await res.json()).toEqual({ error: 'STUDENT_LIMIT_REACHED' });
    expect(adminRpc).not.toHaveBeenCalled();
  });

  it('keeps the refusal when the overflow write itself fails (ceiling, or function not deployed)', async () => {
    lookupLiveGameForClassroom.mockResolvedValue('DTAQYV');
    canAddStudent.mockResolvedValue({ allowed: true, overCap: true, currentCount: 99, limit: 50 });
    insert.mockResolvedValue({ error: capRefusal });
    adminRpc.mockResolvedValue({ error: capRefusal });

    const res = await POST(req());

    expect(res.status).toBe(403);
  });

  it('does not call a seat check that failed to run "full"; the insert decides', async () => {
    canAddStudent.mockResolvedValue({ allowed: false, reason: 'Classroom not found', currentCount: 0, limit: 50 });

    const res = await POST(req());

    expect(res.status).toBe(200);
    expect(insert).toHaveBeenCalled();
  });
});
