/** createClassroomGame: a NEW room past the free plan's monthly class games is refused out loud. */
import { vi, type Mock } from 'vitest';

const { mockRefusal, mockResolveBoss } = vi.hoisted(() => ({ mockRefusal: vi.fn(), mockResolveBoss: vi.fn() }));
vi.mock('../classroomLiveGameCap', () => ({ liveGameRefusal: mockRefusal }));
vi.mock('../classroomLiveGameCap.js', () => ({ liveGameRefusal: mockRefusal }));
vi.mock('../../services/classroomBoss/bossEntitlement', () => ({
  resolveBossForTeacher: mockResolveBoss,
  resolveBossGrant: async () => ({ bossId: undefined, freeTry: false }),
}));
vi.mock('../../services/classroomBoss/bossEntitlement.js', () => ({
  resolveBossForTeacher: mockResolveBoss,
  resolveBossGrant: async () => ({ bossId: undefined, freeTry: false }),
}));
vi.mock('../../modules/classroomGameManager');
const { mockGetGame } = vi.hoisted(() => ({ mockGetGame: vi.fn() }));
vi.mock('../../modules/gameStateManager', () => ({ getGame: mockGetGame, bindSocketToGame: vi.fn(), unbindSocketFromGame: vi.fn() }));
vi.mock('../../modules/supabase/teacherActivation', () => ({
  markTeacherRoomOpened: vi.fn(async () => undefined),
  markTeacherLiveStarted: vi.fn(async () => undefined),
}));
vi.mock('../../modules/supabase/classroomMembership', () => ({
  isClassroomTeacher: vi.fn(),
  isClassroomStudent: vi.fn(),
  getClassroomRole: vi.fn(),
  resolveClassroomTeacher: vi.fn(),
  resolveClassroomStudent: vi.fn(),
  resolveClassroomRole: vi.fn(),
  resolveClassroomName: vi.fn(async () => 'Class'),
  resolveClassroomLanguage: vi.fn(),
}));
vi.mock('../../utils/rateLimiter', () => ({ checkRateLimit: vi.fn(() => true), default: { checkRateLimit: vi.fn(() => true) } }));
vi.mock('../../utils/socketValidation', () => {
  const { z } = require('zod');
  return {
    validatePayload: vi.fn((_s: unknown, data: unknown) => ({ success: true, data })),
    gameCodeSchema: z.string(),
    usernameSchema: z.string(),
  };
});
vi.mock('../../utils/logger', () => ({ default: { info: vi.fn(), error: vi.fn(), warn: vi.fn(), debug: vi.fn() } }));

import { registerClassroomGameHandlers } from '../classroomGameHandler';
import * as classroomGameManager from '../../modules/classroomGameManager';
import * as classroomMembership from '../../modules/supabase/classroomMembership';

const TEACHER = '00000000-0000-4000-8000-000000000001';
const base = {
  gameCode: 'CAP123',
  classroomId: '00000000-0000-4000-8000-000000000002',
  teacherId: TEACHER,
  teacherName: 'Ms Cohen',
  settings: { gameMode: 'classic' } as Record<string, unknown>,
};

async function create(payload = base) {
  const socket: any = { id: 's1', on: vi.fn(), emit: vi.fn(), join: vi.fn(), handshake: { auth: {} }, data: { verifiedUserId: TEACHER } };
  const io: any = { to: vi.fn().mockReturnThis(), emit: vi.fn() };
  registerClassroomGameHandlers(io, socket);
  const handler = socket.on.mock.calls.find((c: any[]) => c[0] === 'createClassroomGame')[1];
  await handler(payload);
  return socket;
}

const capRefusal = (socket: any) =>
  socket.emit.mock.calls.find((c: any[]) => c[0] === 'classroomGameError' && c[1]?.code === 'LIVE_GAME_CAP');

describe('createClassroomGame — free plan monthly class games', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    (classroomMembership.resolveClassroomTeacher as Mock).mockResolvedValue('yes');
    (classroomGameManager.getClassroomGame as Mock).mockResolvedValue(null);
    (classroomGameManager.createClassroomGame as Mock).mockResolvedValue(undefined);
    mockRefusal.mockResolvedValue('monthly_cap');
  });

  it('refuses a free teacher at the cap: no room is made and the lobby gets LIVE_GAME_CAP', async () => {
    const socket = await create();
    expect(capRefusal(socket)).toBeTruthy();
    expect(classroomGameManager.createClassroomGame).not.toHaveBeenCalled();
    expect(mockRefusal).toHaveBeenCalledWith(TEACHER);
  });

  it('opens the room when the teacher is under the cap', async () => {
    mockRefusal.mockResolvedValue(null);
    const socket = await create();
    expect(capRefusal(socket)).toBeFalsy();
    expect(classroomGameManager.createClassroomGame).toHaveBeenCalled();
  });

  it('never checks a room that already exists, so a lesson in progress is never cut', async () => {
    (classroomGameManager.getClassroomGame as Mock).mockResolvedValue({ gameCode: 'CAP123', status: 'waiting', players: [] });
    await create();
    expect(mockRefusal).not.toHaveBeenCalled();
  });

  it('never counts a solo rehearsal against the monthly games', async () => {
    const socket = await create({ ...base, settings: { gameMode: 'classic', rehearsal: true } });
    expect(capRefusal(socket)).toBeFalsy();
    expect(classroomGameManager.createClassroomGame).toHaveBeenCalled();
  });

  it('asks a teacher with no plan to start the free days, for a rehearsal too', async () => {
    mockRefusal.mockResolvedValue('needs_card');
    for (const rehearsal of [false, true]) {
      const socket = await create({ ...base, settings: { gameMode: 'classic', rehearsal } });
      expect(socket.emit).toHaveBeenCalledWith('classroomGameError', { error: 'education.classroomGame.cardRequired', code: 'TEACHER_CARD_REQUIRED' });
    }
    expect(classroomGameManager.createClassroomGame).not.toHaveBeenCalled();
  });
});

describe('createClassroomGame — a code that is already in use', () => {
  const room = (authUserId: string) => ({ hostSocketId: 'other', hostUsername: 'Host', users: { Host: { authUserId } } });
  const refused = (socket: any) => socket.emit.mock.calls.some((c: any[]) => c[0] === 'classroomGameError' && c[1]?.code === 'GAME_ENDED');

  beforeEach(() => {
    vi.clearAllMocks();
    mockGetGame.mockReturnValue(null);
    mockRefusal.mockResolvedValue(null);
    (classroomMembership.resolveClassroomTeacher as Mock).mockResolvedValue('yes');
    (classroomGameManager.getClassroomGame as Mock).mockResolvedValue(null);
    (classroomGameManager.createClassroomGame as Mock).mockResolvedValue(undefined);
  });

  it('asks for a fresh code when somebody else hosts a room under it', async () => {
    mockGetGame.mockReturnValue(room('someone-else'));
    const socket = await create();
    expect(refused(socket)).toBe(true);
    expect(classroomGameManager.createClassroomGame).not.toHaveBeenCalled();
    expect(socket.join).not.toHaveBeenCalled();
  });

  it("opens on the teacher's own room", async () => {
    mockGetGame.mockReturnValue(room(TEACHER));
    expect(refused(await create())).toBe(false);
  });

  it("asks for a fresh code when the record is another teacher's", async () => {
    (classroomGameManager.createClassroomGame as Mock).mockRejectedValue(Object.assign(new Error('x'), { code: 'GAME_CODE_TAKEN' }));
    const socket = await create();
    expect(refused(socket)).toBe(true);
    expect(socket.join).not.toHaveBeenCalled();
  });
});
