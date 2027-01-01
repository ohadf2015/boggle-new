import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Server, Socket } from 'socket.io';

const { games, recordVote, updatePendingCache } = vi.hoisted(() => ({
  games: {} as Record<string, unknown>,
  recordVote: vi.fn(async () => ({ success: true, isNowValid: false, error: null })),
  updatePendingCache: vi.fn(),
}));

vi.mock('../../modules/gameStateManager.js', () => ({
  getGame: (code: string) => games[code],
  getGameBySocketId: () => 'ROOMAA',
  getUsernameBySocketId: () => 'Dana',
  recordPeerValidationVote: vi.fn(),
}));
vi.mock('../../modules/communityWordManager.js', async (original) => ({
  ...(await original<typeof import('../../modules/communityWordManager')>()),
  recordVote,
  updatePendingCache,
}));
vi.mock('../../utils/rateLimiter.js', () => ({ checkRateLimit: () => true }));
vi.mock('../wordValidationHandler', () => ({ handleWordBecameValid: vi.fn(), handlePeerRejection: vi.fn() }));

import { registerWordVoteHandlers } from '../wordVoteHandlers';

const room = (word: string, by = 'Noa') => ({
  language: 'en',
  users: { Dana: { guestTokenHash: 'seat-a' }, Noa: { guestTokenHash: 'seat-b' } },
  playerWordDetails: { [by]: [{ word, autoValidated: false, onBoard: true }] },
});

async function vote(payload: Record<string, unknown>, data: Record<string, unknown> = {}) {
  const handlers: Record<string, (p: unknown) => Promise<void>> = {};
  const socket = { id: 's1', data, emit: vi.fn(), on: (e: string, h: (p: unknown) => Promise<void>) => { handlers[e] = h; } };
  registerWordVoteHandlers({} as Server, socket as unknown as Socket);
  await handlers.submitWordVote({ voteType: 'like', ...payload });
  return socket.emit.mock.calls.at(-1)?.[1] as { success: boolean };
}

describe('community word votes', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    for (const key of Object.keys(games)) delete games[key];
    games.ROOMAA = room('zorble');
    games.ROOMBB = room('quibbet');
  });

  it('counts a vote on a word another player found', async () => {
    expect((await vote({ word: 'zorble', gameCode: 'ROOMAA' })).success).toBe(true);
    expect(recordVote).toHaveBeenCalledTimes(1);
  });

  it('counts a vote on an offered word after the next round started', async () => {
    games.ROOMAA = { ...room('x'), playerWordDetails: {} };
    expect((await vote({ word: 'zorble' }, { feedbackWords: ['zorble'] })).success).toBe(true);
  });

  it('ignores a word nobody played', async () => {
    expect((await vote({ word: 'blarg' })).success).toBe(false);
    expect(recordVote).not.toHaveBeenCalled();
  });

  it("ignores the voter's own word and words of another room", async () => {
    games.ROOMAA = room('zorble', 'Dana');
    expect((await vote({ word: 'zorble' })).success).toBe(false);
    expect((await vote({ word: 'quibbet', gameCode: 'ROOMBB' })).success).toBe(false);
    expect(recordVote).not.toHaveBeenCalled();
  });
});
