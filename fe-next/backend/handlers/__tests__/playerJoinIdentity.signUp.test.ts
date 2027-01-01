import { beforeEach, describe, expect, it, vi } from 'vitest';
import { resolveJoinIdentity } from '../playerJoinIdentity';
import { signUpStartedFrom } from '../signInHoldHandler';
import { getAuthUserConnection } from '../../modules/gameStateManager';
import type { GameState } from '../../modules/gameState/types';
import type { ClassroomSeat } from '../classroomSeatGate';

vi.mock('../../modules/gameStateManager');
vi.mock('../../utils/socketHelpers');
vi.mock('../signInHoldHandler');
vi.mock('../../utils/logger', () => ({ default: { info: vi.fn(), warn: vi.fn(), error: vi.fn(), debug: vi.fn() } }));
vi.mock('../../modules/botManager', () => ({ cleanupGameBots: vi.fn() }));
vi.mock('../../modules/tournamentManager', () => ({
  addPlayerMidTournament: vi.fn(), getTournament: vi.fn(), getTournamentStandings: vi.fn(),
}));

const classRecord = { teacherId: 't-1', settings: {} };
const join = (seat: { authUserId?: string } = {}, gate: object = { game: null }, room: object = {}) => resolveJoinIdentity(
  {} as never,
  { id: 'back', data: {}, emit: vi.fn() } as never,
  { users: { 'Taco Talent': { guestTokenHash: 'mine', ...seat } }, hostSocketId: 'someone', ...room } as unknown as GameState,
  'ROOM01',
  { refused: false, ...gate } as unknown as ClassroomSeat,
  { username: 'Ann', authUserId: 'ann-1', guestTokenHash: 'mine', verifiedUserId: 'ann-1', wantsPracticeSeat: false, hostSeat: false, now: Date.UTC(2027, 0, 3) },
);

describe('an account that holds the token of a guest seat', () => {
  beforeEach(() => {
    vi.mocked(getAuthUserConnection).mockReturnValue(null as never);
    vi.mocked(signUpStartedFrom).mockReturnValue(true);
  });

  it('gets the seat its sign-up started from, and keeps it on the next visit', async () => {
    expect((await join()).username).toBe('Taco Talent');
    expect(signUpStartedFrom).toHaveBeenCalledWith('ROOM01', 'Taco Talent');
    vi.mocked(signUpStartedFrom).mockReturnValue(false);
    expect((await join({ authUserId: 'ann-1' })).username).toBe('Taco Talent');
  });

  it('gets no seat on a shared computer when nobody began to sign up from it', async () => {
    vi.mocked(signUpStartedFrom).mockReturnValue(false);
    expect((await join()).username).toBe('Ann');
  });

  it("never gets another account's seat", async () => {
    expect((await join({ authUserId: 'ben-2' })).username).toBe('Ann');
  });

  it.each([
    ['a class', { game: classRecord }, {}],
    ['a class whose record could not be read', { game: null, unread: true }, {}],
    ['a room marked as a class', { game: null }, { isClassroom: true }],
  ])('never gets a seat in %s', async (_name, gate, room) => {
    expect((await join({}, gate, room)).username).not.toBe('Taco Talent');
  });
});
