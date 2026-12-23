import { beforeEach, describe, expect, it, vi } from 'vitest';
import { resolveJoinIdentity } from '../playerJoinIdentity';
import { getAuthUserConnection } from '../../modules/gameStateManager';
import type { GameState } from '../../modules/gameState/types';
import type { ClassroomSeat } from '../classroomSeatGate';

vi.mock('../../modules/gameStateManager');
vi.mock('../../utils/socketHelpers');
vi.mock('../../utils/logger', () => ({ default: { info: vi.fn(), warn: vi.fn(), error: vi.fn(), debug: vi.fn() } }));
vi.mock('../../modules/botManager', () => ({ cleanupGameBots: vi.fn() }));
vi.mock('../../modules/tournamentManager', () => ({
  addPlayerMidTournament: vi.fn(), getTournament: vi.fn(), getTournamentStandings: vi.fn(),
}));

const join = (seat: { authUserId?: string }, room: unknown = null) => resolveJoinIdentity(
  {} as never,
  { id: 'back', data: {}, emit: vi.fn() } as never,
  { users: { 'Taco Talent': { guestTokenHash: 'mine', ...seat } }, hostSocketId: 'someone' } as unknown as GameState,
  'ROOM01',
  { game: room } as unknown as ClassroomSeat,
  { username: 'Ann', authUserId: 'ann-1', guestTokenHash: 'mine', verifiedUserId: 'ann-1', wantsPracticeSeat: false, hostSeat: false },
);

describe('a guest who signed up and comes back under their account name', () => {
  beforeEach(() => vi.mocked(getAuthUserConnection).mockReturnValue(null as never));

  it('gets the seat they had, and keeps it on the next visit', async () => {
    expect((await join({})).username).toBe('Taco Talent');
    expect((await join({ authUserId: 'ann-1' })).username).toBe('Taco Talent');
  });

  it('never gets a seat that belongs to another account, nor one in a class', async () => {
    expect((await join({ authUserId: 'ben-2' })).username).toBe('Ann');
    expect((await join({}, { teacherId: 't-1', settings: {} })).username).not.toBe('Taco Talent');
  });
});
