import { describe, it, expect, vi, beforeEach } from 'vitest';

const { lookupLiveClassroomGame, lookupLiveGameForClassroom } = vi.hoisted(() => ({
  lookupLiveClassroomGame: vi.fn(async () => null as unknown),
  lookupLiveGameForClassroom: vi.fn(async () => null as string | null),
}));
vi.mock('@/lib/education/classroomGameLookup', () => ({ lookupLiveClassroomGame }));
vi.mock('@/lib/education/liveGameForClassroom', () => ({ lookupLiveGameForClassroom }));
vi.mock('@/utils/logger', () => ({ default: { info: vi.fn(), error: vi.fn(), warn: vi.fn(), debug: vi.fn() } }));

import { pickReclaimableSeat, findReclaimableSeat, reclaimSeat, SEAT_IDLE_MINUTES, type SeatCandidate } from '../seatReclaim';

const NOW = Date.parse('2026-12-02T05:12:00Z');
const hoursAgo = (h: number) => new Date(NOW - h * 3_600_000).toISOString();
const minutesAgo = (m: number) => new Date(NOW - m * 60_000).toISOString();

const seat = (over: Partial<SeatCandidate> = {}): SeatCandidate => ({
  studentId: 'old-1',
  displayName: 'Kahlia',
  isRehearsal: false,
  lastActiveAt: hoursAgo(48),
  ...over,
});

describe('pickReclaimableSeat', () => {
  it('Given a guest back two days later on a wiped school PC, then their own seat is theirs again', () => {
    expect(pickReclaimableSeat('Kahlia', [seat()], { now: NOW })).toBe('old-1');
  });

  it('matches the name the way the roster clash does: case and spacing ignored', () => {
    expect(pickReclaimableSeat('  kahlia ', [seat({ displayName: 'KAHLIA' })], { now: NOW })).toBe('old-1');
  });

  it('Given a classmate who played minutes ago, then a second person typing that name cannot take the seat', () => {
    expect(pickReclaimableSeat('Kahlia', [seat({ lastActiveAt: minutesAgo(5) })], { now: NOW })).toBeNull();
    expect(pickReclaimableSeat('Kahlia', [seat({ lastActiveAt: minutesAgo(SEAT_IDLE_MINUTES - 1) })], { now: NOW })).toBeNull();
  });

  it('Given the seat is in the live game right now, then it is never handed over', () => {
    expect(pickReclaimableSeat('Kahlia', [seat()], { now: NOW, seatedIds: ['old-1'] })).toBeNull();
  });

  it('Given two seats with that name, then the most-idle one is handed over: the name is never poisoned', () => {
    // The 2026-12-07 audit path: a failed reclaim left a second row, after
    // which "exactly one" blocked every later reclaim and the class grew by
    // ~one row per student per lesson. The original seat (idle longest, so
    // first) is reclaimed and the growth stops.
    const twins = [
      seat({ studentId: 'old-2', lastActiveAt: hoursAgo(20) }),
      seat({ studentId: 'old-1', lastActiveAt: hoursAgo(48) }),
    ];
    expect(pickReclaimableSeat('Kahlia', twins, { now: NOW })).toBe('old-1');
  });

  it('Given a namesake in the room and an idle duplicate, then only the idle seat can move', () => {
    const twins = [
      seat({ studentId: 'active-1', lastActiveAt: minutesAgo(2) }),
      seat({ studentId: 'old-1', lastActiveAt: hoursAgo(48) }),
    ];
    // The seat being played is never handed over, no matter who types the name.
    expect(pickReclaimableSeat('Kahlia', twins, { now: NOW, seatedIds: ['active-1'] })).toBe('old-1');
    expect(pickReclaimableSeat('Kahlia', twins, { now: NOW, seatedIds: ['active-1'] })).not.toBe('active-1');
    // And when EVERY same-name seat is active, nobody can tell whose it is.
    expect(pickReclaimableSeat('Kahlia', [seat({ lastActiveAt: minutesAgo(2) }), seat({ studentId: 'old-2', lastActiveAt: minutesAgo(5) })], { now: NOW })).toBeNull();
  });

  it('Given duplicate names, then a rehearsal or activity-less seat is still never handed over', () => {
    const withRehearsal = [seat({ isRehearsal: true }), seat({ studentId: 'old-2', lastActiveAt: hoursAgo(20) })];
    expect(pickReclaimableSeat('Kahlia', withRehearsal, { now: NOW })).toBe('old-2');
    const noRecord = [seat({ lastActiveAt: null }), seat({ studentId: 'old-2', lastActiveAt: hoursAgo(20) })];
    expect(pickReclaimableSeat('Kahlia', noRecord, { now: NOW })).toBe('old-2');
    const onlyBadSeats = [seat({ isRehearsal: true }), seat({ studentId: 'old-2', lastActiveAt: null })];
    expect(pickReclaimableSeat('Kahlia', onlyBadSeats, { now: NOW })).toBeNull();
  });

  it('is deterministic: equally-idle duplicates pick the same seat on both devices', () => {
    const a = seat({ studentId: 'b-id', lastActiveAt: hoursAgo(48) });
    const b = seat({ studentId: 'a-id', lastActiveAt: hoursAgo(48) });
    const first = pickReclaimableSeat('Kahlia', [a, b], { now: NOW });
    const second = pickReclaimableSeat('Kahlia', [b, a], { now: NOW });
    expect(first).toBe('a-id');
    expect(second).toBe(first);
  });

  it('never hands over a rehearsal seat, a seat with no activity record, or an empty name', () => {
    expect(pickReclaimableSeat('Kahlia', [seat({ isRehearsal: true })], { now: NOW })).toBeNull();
    expect(pickReclaimableSeat('Kahlia', [seat({ lastActiveAt: null })], { now: NOW })).toBeNull();
    expect(pickReclaimableSeat('   ', [seat()], { now: NOW })).toBeNull();
  });

  it('ignores seats with other names', () => {
    expect(pickReclaimableSeat('Koby', [seat()], { now: NOW })).toBeNull();
  });
});

type Rows = Record<string, unknown[]>;
function makeAdmin(rows: Rows, owner: { is_anonymous?: boolean } | null = { is_anonymous: true }) {
  const getUserById = vi.fn(async () => ({ data: { user: owner }, error: null }));
  const rpc = vi.fn(async () => ({ data: true, error: null }));
  const admin = {
    from: (table: string) => ({
      select: () => ({
        eq: async () => ({ data: rows[table] ?? [], error: null }),
        in: async () => ({ data: rows[table] ?? [], error: null }),
      }),
    }),
    auth: { admin: { getUserById } },
    rpc,
  };
  return { admin: admin as never, getUserById, rpc };
}

const roster: Rows = {
  classroom_memberships: [
    { student_id: 'old-1', is_rehearsal: false, joined_at: hoursAgo(48) },
    { student_id: 'other', is_rehearsal: false, joined_at: hoursAgo(48) },
  ],
  profiles: [
    { id: 'old-1', display_name: 'Kahlia', last_seen_at: hoursAgo(47), last_game_at: hoursAgo(47) },
    { id: 'other', display_name: 'Koby', last_seen_at: minutesAgo(1), last_game_at: null },
  ],
};

describe('findReclaimableSeat', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    lookupLiveGameForClassroom.mockResolvedValue(null);
    lookupLiveClassroomGame.mockResolvedValue(null);
  });

  it('finds the idle guest seat for that name', async () => {
    const { admin, getUserById } = makeAdmin(roster);
    expect(await findReclaimableSeat(admin, 'c-1', 'Kahlia', { now: NOW })).toBe('old-1');
    expect(getUserById).toHaveBeenCalledWith('old-1');
  });

  it('Given a name already duplicated by a failed reclaim (the 12-07 audit roster), then it reclaims the original seat instead of null → new row', async () => {
    // Two idle 'Kahlia' rows: lesson 1 and a lesson-2 duplicate. Before the
    // fix this returned null, the join route minted a THIRD guest and inserted
    // a third row — the per-lesson growth the audit counted. Now the most-idle
    // (original) seat moves and the row count holds.
    const duplicated: Rows = {
      classroom_memberships: [
        { student_id: 'old-1', is_rehearsal: false, joined_at: hoursAgo(72) },
        { student_id: 'old-2', is_rehearsal: false, joined_at: hoursAgo(20) },
        { student_id: 'other', is_rehearsal: false, joined_at: hoursAgo(48) },
      ],
      profiles: [
        { id: 'old-1', display_name: 'Kahlia', last_seen_at: hoursAgo(70), last_game_at: hoursAgo(70) },
        { id: 'old-2', display_name: 'Kahlia', last_seen_at: hoursAgo(20), last_game_at: hoursAgo(20) },
        { id: 'other', display_name: 'Koby', last_seen_at: hoursAgo(48), last_game_at: null },
      ],
    };
    const { admin, getUserById } = makeAdmin(duplicated);
    expect(await findReclaimableSeat(admin, 'c-1', 'Kahlia', { now: NOW })).toBe('old-1');
    expect(getUserById).toHaveBeenCalledWith('old-1');
  });

  it('Given every duplicate of that name played within the idle window, then no seat moves and the join stays an ordinary insert', async () => {
    const allActive: Rows = {
      classroom_memberships: [
        { student_id: 'old-1', is_rehearsal: false, joined_at: minutesAgo(40) },
        { student_id: 'old-2', is_rehearsal: false, joined_at: minutesAgo(10) },
      ],
      profiles: [
        { id: 'old-1', display_name: 'Kahlia', last_seen_at: minutesAgo(20), last_game_at: minutesAgo(20) },
        { id: 'old-2', display_name: 'Kahlia', last_seen_at: minutesAgo(10), last_game_at: minutesAgo(10) },
      ],
    };
    const { admin, getUserById } = makeAdmin(allActive);
    expect(await findReclaimableSeat(admin, 'c-1', 'Kahlia', { now: NOW })).toBeNull();
    expect(getUserById).not.toHaveBeenCalled();
  });

  it("Given the seat belongs to a registered account, then it is not handed over: they sign in instead", async () => {
    const { admin } = makeAdmin(roster, { is_anonymous: false });
    expect(await findReclaimableSeat(admin, 'c-1', 'Kahlia', { now: NOW })).toBeNull();
  });

  it('Given the student is seated in the class live game, then the seat stays theirs', async () => {
    lookupLiveGameForClassroom.mockResolvedValue('TCEXZW');
    lookupLiveClassroomGame.mockResolvedValue({ classroomId: 'c-1', playerUserIds: ['old-1'] });
    const { admin } = makeAdmin(roster);
    expect(await findReclaimableSeat(admin, 'c-1', 'Kahlia', { now: NOW })).toBeNull();
  });

  it('Given the live room cannot be read, then it fails closed (today’s "name taken")', async () => {
    lookupLiveGameForClassroom.mockRejectedValue(new Error('redis down'));
    const { admin } = makeAdmin(roster);
    expect(await findReclaimableSeat(admin, 'c-1', 'Kahlia', { now: NOW })).toBeNull();
  });

  it('never throws on a broken client', async () => {
    expect(await findReclaimableSeat({ from: () => ({}) } as never, 'c-1', 'Kahlia', { now: NOW })).toBeNull();
    expect(await findReclaimableSeat(null, 'c-1', 'Kahlia', { now: NOW })).toBeNull();
  });
});

describe('reclaimSeat', () => {
  it('is true only when the database moved the seat', async () => {
    const { admin, rpc } = makeAdmin(roster);
    expect(await reclaimSeat(admin, { classroomId: 'c-1', fromStudentId: 'old-1', toStudentId: 'new-1' })).toBe(true);
    expect(rpc).toHaveBeenCalledWith('reclaim_classroom_seat', { p_classroom_id: 'c-1', p_from_student: 'old-1', p_to_student: 'new-1' });

    rpc.mockResolvedValueOnce({ data: false, error: null });
    expect(await reclaimSeat(admin, { classroomId: 'c-1', fromStudentId: 'old-1', toStudentId: 'new-1' })).toBe(false);

    rpc.mockResolvedValueOnce({ data: null, error: { message: 'function does not exist' } } as never);
    expect(await reclaimSeat(admin, { classroomId: 'c-1', fromStudentId: 'old-1', toStudentId: 'new-1' })).toBe(false);
  });
});
