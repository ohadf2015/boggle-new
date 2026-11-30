import { describe, it, expect, vi, beforeEach } from 'vitest';

/**
 * The guest pre-flight is where the 2026-11-30 Music Club students were refused: the
 * roster read 50/50 and the route answered 403 before any account existed. With a game
 * live for the class it now lets the student on to the join, which admits them past
 * the free cap (route.liveLessonCap.test.ts in the join route).
 */

const { lookupLiveClassroomGame, lookupLiveGameForClassroom, roster } = vi.hoisted(() => ({
  lookupLiveClassroomGame: vi.fn(async () => null as unknown),
  lookupLiveGameForClassroom: vi.fn(async () => null as string | null),
  roster: { classroom: { id: 'c-1' } as { id: string } | null },
}));

vi.mock('@/utils/supabase/admin', () => ({
  createAdminClient: () => ({
    from: (table: string) =>
      table === 'classrooms'
        ? { select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: roster.classroom, error: null }) }) }) }
        : { select: () => ({ eq: async () => ({ data: [], error: null }) }) },
  }),
}));
vi.mock('@/lib/subscriptions', () => ({ canAddStudent: async () => ({ allowed: false, currentCount: 50, limit: 50 }) }));
vi.mock('@/lib/education/classroomGameLookup', () => ({ lookupLiveClassroomGame }));
vi.mock('@/lib/education/liveGameForClassroom', () => ({ lookupLiveGameForClassroom }));
vi.mock('@/utils/logger', () => ({ default: { info: vi.fn(), error: vi.fn(), warn: vi.fn(), debug: vi.fn() } }));

import { POST } from '../route';

const req = (joinCode: string) =>
  new Request('http://t/api/education/guest-name', { method: 'POST', body: JSON.stringify({ name: 'Mina', joinCode }) });

beforeEach(() => {
  vi.clearAllMocks();
  roster.classroom = { id: 'c-1' };
  lookupLiveGameForClassroom.mockResolvedValue(null);
  lookupLiveClassroomGame.mockResolvedValue(null);
});

describe('POST /api/education/guest-name with a full free roster', () => {
  it('still says full when no game is live', async () => {
    const res = await POST(req('A5R68Y'));
    expect(res.status).toBe(403);
    expect(await res.json()).toEqual({ code: 'STUDENT_LIMIT_REACHED' });
  });

  it('lets the student through when the roster code is typed during a live game', async () => {
    lookupLiveGameForClassroom.mockResolvedValue('DTAQYV');
    const res = await POST(req('A5R68Y'));
    expect(res.status).toBe(200);
    expect(lookupLiveGameForClassroom).toHaveBeenCalledWith('c-1');
  });

  it('lets the student through when the projector game code is typed', async () => {
    roster.classroom = null;
    lookupLiveClassroomGame.mockResolvedValue({ classroomId: 'c-1', status: 'waiting', settings: {} });
    const res = await POST(req('DTAQYV'));
    expect(res.status).toBe(200);
  });
});
