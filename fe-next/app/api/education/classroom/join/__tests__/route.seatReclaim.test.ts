import { describe, it, expect, vi, beforeEach } from 'vitest';

/**
 * 2026-12-02: a class came back for its second lesson on school PCs that had wiped
 * their sessions. Each student was a new guest and their own seat held their name.
 * The join route now hands that idle seat back instead of adding a second row.
 */

const { insert, findReclaimableSeat, reclaimSeat, canAddStudent, getAuthedUser } = vi.hoisted(() => ({
  insert: vi.fn(async () => ({ error: null as null | { code?: string; message?: string } })),
  findReclaimableSeat: vi.fn(async () => null as string | null),
  reclaimSeat: vi.fn(async () => false),
  canAddStudent: vi.fn(),
  getAuthedUser: vi.fn(async () => null as null | { id: string }),
}));

vi.mock('@/utils/supabase/server', () => ({ createClient: vi.fn() }));
vi.mock('@/utils/supabase/admin', () => ({ createAdminClient: () => ({ from: () => ({ insert }), rpc: vi.fn() }) }));
vi.mock('@/lib/auth/getAuthedUser', () => ({ getAuthedUser }));
vi.mock('@/lib/subscriptions', () => ({ canAddStudent }));
vi.mock('@/lib/education/classroomGameLookup', () => ({ lookupLiveClassroomGame: vi.fn(async () => null) }));
vi.mock('@/lib/education/liveGameForClassroom', () => ({ lookupLiveGameForClassroom: vi.fn(async () => null) }));
vi.mock('@/lib/education/seatReclaim', () => ({ findReclaimableSeat, reclaimSeat }));
vi.mock('@/lib/education/joinTelemetry', () => ({ captureStudentJoinEvents: vi.fn(async () => {}) }));
vi.mock('@/lib/education/firstStudentEmail', () => ({ notifyFirstStudent: vi.fn(async () => {}) }));

import { POST } from '../route';
import { createClient } from '@/utils/supabase/server';

const makeClient = () => ({
  auth: { signInAnonymously: vi.fn(async () => ({ data: { user: { id: 'new-1' } }, error: null })) },
  rpc: vi.fn(async () => ({ data: [{ id: 'c1', teacher_id: 't1' }], error: null })),
  from: vi.fn(() => ({
    select: () => ({ eq: () => ({ eq: () => ({ maybeSingle: async () => ({ data: null, error: null }) }) }) }),
  })),
});

const req = (body: Record<string, unknown>, bearer?: string) =>
  new Request('http://t/api/education/classroom/join', {
    method: 'POST',
    headers: bearer ? { authorization: `Bearer ${bearer}` } : {},
    body: JSON.stringify({ joinCode: 'A5R68Y', ...body }),
  }) as never;

beforeEach(() => {
  vi.clearAllMocks();
  (createClient as unknown as ReturnType<typeof vi.fn>).mockResolvedValue(makeClient());
  canAddStudent.mockResolvedValue({ allowed: true, currentCount: 3, limit: 50 });
  insert.mockResolvedValue({ error: null });
  findReclaimableSeat.mockResolvedValue(null);
  reclaimSeat.mockResolvedValue(false);
  getAuthedUser.mockResolvedValue(null);
});

describe('join route: a returning guest reclaims their own seat', () => {
  it('Given a new guest typing the name of an idle seat, then they get that seat back, not a second row', async () => {
    findReclaimableSeat.mockResolvedValue('old-1');
    reclaimSeat.mockResolvedValue(true);

    const res = await POST(req({ guestName: 'Kahlia' }));
    const body = await res.json();

    expect(findReclaimableSeat).toHaveBeenCalledWith(expect.anything(), 'c1', 'Kahlia', { liveGameCode: null });
    expect(reclaimSeat).toHaveBeenCalledWith(expect.anything(), { classroomId: 'c1', fromStudentId: 'old-1', toStudentId: 'new-1' });
    expect(insert).not.toHaveBeenCalled();
    expect(res.status).toBe(200);
    expect(body).toMatchObject({ classroomId: 'c1', alreadyMember: true, seatReclaimed: true });
  });

  it('Given a full roster, then taking back a seat is still allowed: it needs no new one', async () => {
    canAddStudent.mockResolvedValue({ allowed: false, currentCount: 50, limit: 50 });
    findReclaimableSeat.mockResolvedValue('old-1');
    reclaimSeat.mockResolvedValue(true);

    const res = await POST(req({ guestName: 'Kahlia' }));

    expect(res.status).toBe(200);
    expect(canAddStudent).not.toHaveBeenCalled();
  });

  it('Given the database refuses the hand-over, then it is an ordinary join', async () => {
    findReclaimableSeat.mockResolvedValue('old-1');
    reclaimSeat.mockResolvedValue(false);

    const res = await POST(req({ guestName: 'Kahlia' }));
    const body = await res.json();

    expect(insert).toHaveBeenCalled();
    expect(res.status).toBe(200);
    expect(body.seatReclaimed).toBeUndefined();
  });

  it('Given a guest the browser already minted, then the reclaim goes to that account', async () => {
    getAuthedUser.mockResolvedValue({ id: 'client-guest' });
    findReclaimableSeat.mockResolvedValue('old-1');
    reclaimSeat.mockResolvedValue(true);

    const res = await POST(req({ guestName: 'Kahlia' }, 'token'));

    expect(reclaimSeat).toHaveBeenCalledWith(expect.anything(), { classroomId: 'c1', fromStudentId: 'old-1', toStudentId: 'client-guest' });
    expect((await res.json()).seatReclaimed).toBe(true);
  });

  it('never looks for a seat for a signed-in student who typed no name, or for a teacher rehearsal', async () => {
    getAuthedUser.mockResolvedValue({ id: 'registered-1' });
    await POST(req({}, 'token'));
    expect(findReclaimableSeat).not.toHaveBeenCalled();

    await POST(req({ guestName: 'Kahlia', rehearsal: true }));
    expect(findReclaimableSeat).not.toHaveBeenCalled();
  });
});
