import { describe, it, expect, vi, beforeEach } from 'vitest';
import { NextResponse } from 'next/server';

vi.mock('@/utils/logger', () => ({ default: { info: vi.fn(), warn: vi.fn(), error: vi.fn() } }));
vi.mock('@/lib/subscriptions', () => ({ checkTeacherSubscription: vi.fn() }));
vi.mock('@/lib/education/accessTrialServer', () => ({ teacherHasProAccess: vi.fn() }));
vi.mock('@/lib/education/ownedClassroomRoute', () => ({ authorizeClassroomOwner: vi.fn() }));
vi.mock('@/lib/education/certificates/classCertificates', async (orig) => {
  const actual = await orig<typeof import('@/lib/education/certificates/classCertificates')>();
  return { ...actual, buildCertificates: vi.fn(actual.buildCertificates) };
});
vi.mock('@/lib/supabase/analyticsLastGame', () => ({ getRecentClassroomGames: vi.fn() }));

import { GET } from '../route';
import { checkTeacherSubscription } from '@/lib/subscriptions';
import { teacherHasProAccess } from '@/lib/education/accessTrialServer';
import { authorizeClassroomOwner } from '@/lib/education/ownedClassroomRoute';
import { getRecentClassroomGames } from '@/lib/supabase/analyticsLastGame';
import { ROUND_FIXTURE } from '@/components/teacher/rounds/roundFixture';
import { buildCertificates } from '@/lib/education/certificates/classCertificates';

const CLASSROOM = '11111111-1111-4111-8111-111111111111';
const call = (query = '?game=FIX001&fallback=Student') =>
  GET(new Request(`http://x/api/education/classroom/${CLASSROOM}/certificates${query}`), { params: Promise.resolve({ id: CLASSROOM }) });

describe('GET /api/education/classroom/[id]/certificates', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(authorizeClassroomOwner).mockResolvedValue({ ok: true, sb: {} as never, userId: 't1', classroom: { id: CLASSROOM } });
    vi.mocked(checkTeacherSubscription).mockResolvedValue({ has_pro: true } as never);
    vi.mocked(teacherHasProAccess).mockResolvedValue(true);
    const older = { ...ROUND_FIXTURE, gameCode: 'OLD001', players: ROUND_FIXTURE.players.map((p) => ({ ...p, accuracyPct: 0 })) };
    vi.mocked(getRecentClassroomGames).mockResolvedValue({ data: [ROUND_FIXTURE, older], error: null });
  });

  it('402s a free teacher and reads no student rows', async () => {
    vi.mocked(teacherHasProAccess).mockResolvedValue(false);
    const res = await call();
    expect(res.status).toBe(402);
    expect(getRecentClassroomGames).not.toHaveBeenCalled();
  });

  it('given the entitlement read failed, then 503 so the client keeps the free set without a paywall', async () => {
    vi.mocked(teacherHasProAccess).mockResolvedValue(null);
    expect((await call()).status).toBe(503);
    expect(getRecentClassroomGames).not.toHaveBeenCalled();
  });

  it('given a teacher who does not own the class, then their 403 stands and nothing is read', async () => {
    vi.mocked(authorizeClassroomOwner).mockResolvedValue({ ok: false, response: NextResponse.json({}, { status: 403 }) });
    expect((await call()).status).toBe(403);
    expect(getRecentClassroomGames).not.toHaveBeenCalled();
  });

  it('given a malformed game code, then 400', async () => {
    expect((await call('?game=<script>')).status).toBe(400);
  });

  it('given a game the class never played, then 404', async () => {
    expect((await call('?game=NOPE42')).status).toBe(404);
  });

  it('given a Pro teacher, then every student gets a certificate, built against the previous game', async () => {
    const res = await call();
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.certificates.map((c: { studentId: string }) => c.studentId).sort()).toEqual(['s1', 's2', 's3']);
    expect(getRecentClassroomGames).toHaveBeenCalledWith(CLASSROOM, expect.any(Number), { fallbackName: 'Student' }, expect.anything());
  });
});

describe('certificates route: previous game for Most Improved', () => {
  const run = async (older: Record<string, unknown>) => {
    vi.mocked(getRecentClassroomGames).mockResolvedValue({ data: [ROUND_FIXTURE, { ...ROUND_FIXTURE, gameCode: 'OLD001', ...older }], error: null });
    vi.mocked(buildCertificates).mockClear();
    await call();
    return vi.mocked(buildCertificates).mock.calls[0][0].previousPlayers;
  };

  it('passes the previous game only when mode and lessons match', async () => {
    expect(await run({})).toEqual(ROUND_FIXTURE.players);
    expect(await run({ gameMode: 'blast' })).toBeUndefined();
    expect(await run({ lessonIds: ['l2'] })).toBeUndefined();
    expect(await run({ lessonIds: ['l1', 'l2'] })).toBeUndefined();
  });
});
