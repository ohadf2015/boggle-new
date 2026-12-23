/** A friend challenge never opens a room on a code that belongs to a class. */
import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({ getGame: vi.fn(), getClassroomGame: vi.fn(), persisted: vi.fn(), openChallengeRoom: vi.fn() }));
vi.mock('../../modules/gameStateManager', () => ({ getGame: mocks.getGame }));
vi.mock('../../modules/classroomGameManager', () => ({
  getClassroomGame: mocks.getClassroomGame,
  isClassroomAwaitingRoom: (r: { status?: string } | null) => r?.status === 'waiting',
}));
vi.mock('../../modules/classroomLiveRoomPersistence', () => ({ restoreLiveRoomFromDb: vi.fn(async () => false), getPersistedLiveRoomState: mocks.persisted }));
vi.mock('../classroomGameMove', () => ({ findNewerClassroomGame: vi.fn(async () => null), emitClassroomGameMoved: vi.fn(), captureClassroomGameMoved: vi.fn() }));
vi.mock('../friendChallengeRoom', () => ({ openChallengeRoom: mocks.openChallengeRoom }));
vi.mock('../../utils/eduLiveEvents', () => ({ captureJoinRefusal: vi.fn() }));
vi.mock('../../utils/logger', () => ({ default: { info: vi.fn(), warn: vi.fn(), error: vi.fn(), debug: vi.fn() } }));

import { answerMissingRoom } from '../classroomMissingRoom';

const socket = () => ({ id: 's', data: {}, emit: vi.fn(), join: vi.fn(), once: vi.fn(), to: () => ({ emit: vi.fn() }) }) as never;

describe('friend challenge on a class code', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.getGame.mockReturnValue(undefined);
    mocks.getClassroomGame.mockResolvedValue(null);
    mocks.persisted.mockResolvedValue(null);
    mocks.openChallengeRoom.mockResolvedValue(true);
  });

  it.each(['waiting', 'active', 'ended'])('given a class game that is %s, then no challenge room is looked up', async (status) => {
    mocks.getClassroomGame.mockResolvedValue({ gameCode: 'CLASS2', classroomId: 'c', status });
    await answerMissingRoom(socket(), 'CLASS2', 'Pip');
    expect(mocks.openChallengeRoom).not.toHaveBeenCalled();
  });

  it.each(['waiting', 'playing', 'ended'])('given only a saved live room in phase %s, then no challenge room is looked up', async (currentPhase) => {
    mocks.persisted.mockResolvedValue({ classroomId: 'c', currentPhase });
    await answerMissingRoom(socket(), 'CLASS2', 'Pip');
    expect(mocks.openChallengeRoom).not.toHaveBeenCalled();
  });

  it('given the room exists, then it is left alone', async () => {
    mocks.getGame.mockReturnValue({ gameCode: 'ROOM22' });
    expect(await answerMissingRoom(socket(), 'ROOM22', 'Pip')).toBe('opened');
    expect(mocks.openChallengeRoom).not.toHaveBeenCalled();
  });

  it('given no class owns the code, then the challenge is looked up', async () => {
    expect(await answerMissingRoom(socket(), 'CHAL22', 'Pip')).toBe('opened');
    expect(mocks.openChallengeRoom).toHaveBeenCalledTimes(1);
  });
});
