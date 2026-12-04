import { describe, it, expect, vi, beforeEach } from 'vitest';

/**
 * The pre-flight is where returning guests were refused (27 name_taken, Dec 1-3).
 * A name held by an idle guest seat is that student coming back, so it is
 * "available": the join route hands them the seat.
 */

const { findReclaimableSeat, canAddStudent } = vi.hoisted(() => ({
  findReclaimableSeat: vi.fn(async () => null as string | null),
  canAddStudent: vi.fn(),
}));

vi.mock('@/utils/supabase/admin', () => ({
  createAdminClient: () => ({
    from: (table: string) => {
      if (table === 'classrooms') {
        return { select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: { id: 'c-1' }, error: null }) }) }) };
      }
      if (table === 'classroom_memberships') {
        return { select: () => ({ eq: async () => ({ data: [{ student_id: 'old-1' }], error: null }) }) };
      }
      return { select: () => ({ in: async () => ({ data: [{ display_name: 'Kahlia' }], error: null }) }) };
    },
  }),
}));
vi.mock('@/lib/subscriptions', () => ({ canAddStudent }));
vi.mock('@/lib/education/classroomGameLookup', () => ({ lookupLiveClassroomGame: vi.fn(async () => null) }));
vi.mock('@/lib/education/liveGameForClassroom', () => ({ lookupLiveGameForClassroom: vi.fn(async () => null) }));
vi.mock('@/lib/education/seatReclaim', () => ({ findReclaimableSeat }));
vi.mock('@/utils/logger', () => ({ default: { info: vi.fn(), error: vi.fn(), warn: vi.fn(), debug: vi.fn() } }));

import { POST } from '../route';

let ip = 0;
const post = (name: string) =>
  POST(
    new Request('http://t/api/education/guest-name', {
      method: 'POST',
      headers: { 'x-forwarded-for': `198.51.100.${++ip}` },
      body: JSON.stringify({ name, joinCode: 'A5R68Y' }),
    }),
  );

beforeEach(() => {
  vi.clearAllMocks();
  canAddStudent.mockResolvedValue({ allowed: true, currentCount: 3, limit: 50 });
  findReclaimableSeat.mockResolvedValue(null);
});

describe('POST /api/education/guest-name — returning guests', () => {
  it('Given the name belongs to an idle guest seat, then it is available and names nobody', async () => {
    findReclaimableSeat.mockResolvedValue('old-1');
    const res = await post('Kahlia');
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ available: true, name: 'Kahlia' });
    expect(findReclaimableSeat).toHaveBeenCalledWith(expect.anything(), 'c-1', 'Kahlia', { liveGameCode: null });
  });

  it('Given the seat is active or in the room, then the name is taken exactly as before', async () => {
    const res = await post('Kahlia');
    expect(res.status).toBe(409);
    expect(await res.json()).toMatchObject({ code: 'NAME_TAKEN', suggestedName: 'Kahlia 2' });
  });

  it('does not look for a seat when the name is free', async () => {
    const res = await post('Koby');
    expect(res.status).toBe(200);
    expect(findReclaimableSeat).not.toHaveBeenCalled();
  });

  it('Given a full roster, then a returning student is still let through to take back their seat', async () => {
    canAddStudent.mockResolvedValue({ allowed: false, currentCount: 50, limit: 50 });
    findReclaimableSeat.mockResolvedValue('old-1');
    expect((await post('Kahlia')).status).toBe(200);

    findReclaimableSeat.mockResolvedValue(null);
    expect((await post('Kahlia')).status).toBe(403);
  });
});
