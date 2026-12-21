/** createClassroomGame: a NEW room past the free plan's monthly class games is refused out loud. */
import { vi, type Mock } from 'vitest';

const { mockCapBlocked, mockResolveBoss } = vi.hoisted(() => ({ mockCapBlocked: vi.fn(), mockResolveBoss: vi.fn() }));
vi.mock('../classroomLiveGameCap', () => ({ liveGameCapBlocked: mockCapBlocked }));
vi.mock('../classroomLiveGameCap.js', () => ({ liveGameCapBlocked: mockCapBlocked }));
vi.mock('../../services/classroomBoss/bossEntitlement', () => ({
  resolveBossForTeacher: mockResolveBoss,
  resolveBossGrant: async () => ({ bossId: undefined, freeTry: false }),
}));
vi.mock('../../services/classroomBoss/bossEntitlement.js', () => ({
  resolveBossForTeacher: mockResolveBoss,
  resolveBossGrant: async () => ({ bossId: undefined, freeTry: false }),
}));
vi.mock('../../modules/classroomGameManager');
vi.mock('../../modules/gameStateManager', () => ({ bindSocketToGame: vi.fn(), unbindSocketFromGame: vi.fn() }));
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
    mockCapBlocked.mockResolvedValue(true);
  });

  it('refuses a free teacher at the cap: no room is made and the lobby gets LIVE_GAME_CAP', async () => {
    const socket = await create();
    expect(capRefusal(socket)).toBeTruthy();
    expect(classroomGameManager.createClassroomGame).not.toHaveBeenCalled();
    expect(mockCapBlocked).toHaveBeenCalledWith(TEACHER);
  });

  it('opens the room when the teacher is under the cap', async () => {
    mockCapBlocked.mockResolvedValue(false);
    const socket = await create();
    expect(capRefusal(socket)).toBeFalsy();
    expect(classroomGameManager.createClassroomGame).toHaveBeenCalled();
  });

  it('never checks a room that already exists, so a lesson in progress is never cut', async () => {
    (classroomGameManager.getClassroomGame as Mock).mockResolvedValue({ gameCode: 'CAP123', status: 'waiting', players: [] });
    await create();
    expect(mockCapBlocked).not.toHaveBeenCalled();
  });

  it('never checks a solo rehearsal', async () => {
    await create({ ...base, settings: { gameMode: 'classic', rehearsal: true } });
    expect(mockCapBlocked).not.toHaveBeenCalled();
  });
});
