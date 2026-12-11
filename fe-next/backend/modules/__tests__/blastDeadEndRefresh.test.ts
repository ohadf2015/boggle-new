/**
 * A player's board running out of words in an MP blast round refreshes THAT
 * player's board; the round keeps going for everyone else (boards are
 * independent and the round ends on the timer).
 */
import { describe, it, expect, vi } from 'vitest';
import { refreshBlastBoardOnDeadEnd, MAX_SHUFFLE_REGENS } from '../blastBoardRegen';
import { initBlastModeState, getOrInitPlayerBoard } from '../blastModeManager';
import type { GameState } from '../gameState/types';

vi.mock('../../utils/boardSelection', () => ({ generateRichBoard: (make: () => unknown) => make() }));

const GRID = [
  ['c', 'a', 't', 's'],
  ['d', 'o', 'g', 's'],
  ['b', 'i', 'r', 'd'],
  ['f', 'i', 's', 'h'],
];

function makeGame(users: string[]): GameState {
  const blastModeState = initBlastModeState(GRID, users, 1, 42);
  return {
    gameMode: 'blast',
    language: 'en',
    minWordLength: 3,
    users: Object.fromEntries(users.map((u) => [u, { username: u }])),
    blastModeState,
  } as unknown as GameState;
}

const io = {} as never;

describe('refreshBlastBoardOnDeadEnd', () => {
  it('Given two players, When one reports a dead end, Then only their board is refreshed and sent to them', () => {
    const game = makeGame(['Ada', 'Bo']);
    const ada = getOrInitPlayerBoard(game.blastModeState!, 'Ada');
    const bo = getOrInitPlayerBoard(game.blastModeState!, 'Bo');
    const boGrid = JSON.stringify(bo.grid);
    const socket = { emit: vi.fn(), connected: true };

    const outcome = refreshBlastBoardOnDeadEnd({ io, gameCode: 'R1', game, username: 'Ada', socket: socket as never, now: 10_000 });

    expect(outcome).toBe('regenerated');
    expect(ada.refillCount).toBe(1);
    expect(JSON.stringify(bo.grid)).toBe(boGrid);
    expect(socket.emit).toHaveBeenCalledWith('blastBoardUpdate', expect.objectContaining({ clearedBy: '__board_regenerated__' }));
  });

  it('Given a solo room, When the only player reports a dead end, Then the room may end', () => {
    const game = makeGame(['Ada']);
    const outcome = refreshBlastBoardOnDeadEnd({ io, gameCode: 'R1', game, username: 'Ada', now: 10_000 });
    expect(outcome).toBe('solo');
    expect(getOrInitPlayerBoard(game.blastModeState!, 'Ada').refillCount).toBe(0);
  });

  it('Given a board refreshed a moment ago, When a stale dead-end report arrives, Then it is not refreshed twice', () => {
    const game = makeGame(['Ada', 'Bo']);
    refreshBlastBoardOnDeadEnd({ io, gameCode: 'R1', game, username: 'Ada', now: 10_000 });
    const outcome = refreshBlastBoardOnDeadEnd({ io, gameCode: 'R1', game, username: 'Ada', now: 11_000 });
    expect(outcome).toBe('recent');
    expect(getOrInitPlayerBoard(game.blastModeState!, 'Ada').refillCount).toBe(1);
  });

  it('Given a stale dead-end report, When the server answers with the current board, Then it is a plain snapshot, not a resync that would settle words in flight', () => {
    const game = makeGame(['Ada', 'Bo']);
    refreshBlastBoardOnDeadEnd({ io, gameCode: 'R1', game, username: 'Ada', now: 10_000 });
    const socket = { emit: vi.fn(), connected: true };
    refreshBlastBoardOnDeadEnd({ io, gameCode: 'R1', game, username: 'Ada', socket: socket as never, now: 11_000 });
    expect(socket.emit).toHaveBeenCalledWith('blastBoardUpdate', expect.objectContaining({ clearedBy: '__board_snapshot__' }));
  });

  function strandLoneTile(game: GameState, user: string) {
    const board = getOrInitPlayerBoard(game.blastModeState!, user);
    board.tileStates = board.tileStates.map((row, r) => row.map((t, c) => ({ ...t, isCleared: !(r === 0 && c === 0) })));
    return board;
  }

  it('Given a solo room with a stuck board, When the player asks for a shuffle, Then they get a fresh board and the round goes on', () => {
    const game = makeGame(['Ada']);
    strandLoneTile(game, 'Ada');
    const socket = { emit: vi.fn(), connected: true };
    const outcome = refreshBlastBoardOnDeadEnd({ io, gameCode: 'R1', game, username: 'Ada', socket: socket as never, now: 10_000, shuffle: true });
    expect(outcome).toBe('regenerated');
    expect(getOrInitPlayerBoard(game.blastModeState!, 'Ada').refillCount).toBe(1);
  });

  it('Given a board that still has words, When a shuffle request arrives, Then it is refused and the player is told to keep waiting', () => {
    const game = makeGame(['Ada', 'Bo']);
    const socket = { emit: vi.fn(), connected: true };
    const outcome = refreshBlastBoardOnDeadEnd({ io, gameCode: 'R1', game, username: 'Ada', socket: socket as never, now: 10_000, shuffle: true });
    expect(outcome).toBe('recent');
    expect(getOrInitPlayerBoard(game.blastModeState!, 'Ada').refillCount).toBe(0);
    expect(socket.emit).toHaveBeenCalledWith('blastBoardUpdate', expect.objectContaining({ clearedBy: '__shuffle_wait__' }));
  });

  it('Given a board refreshed a moment ago, When a shuffle request arrives, Then the player is told to keep waiting', () => {
    const game = makeGame(['Ada', 'Bo']);
    const socket = { emit: vi.fn(), connected: true };
    strandLoneTile(game, 'Ada');
    refreshBlastBoardOnDeadEnd({ io, gameCode: 'R1', game, username: 'Ada', socket: socket as never, now: 10_000, shuffle: true });
    strandLoneTile(game, 'Ada');
    socket.emit.mockClear();
    const outcome = refreshBlastBoardOnDeadEnd({ io, gameCode: 'R1', game, username: 'Ada', socket: socket as never, now: 11_000, shuffle: true });
    expect(outcome).toBe('recent');
    expect(socket.emit).toHaveBeenCalledWith('blastBoardUpdate', expect.objectContaining({ clearedBy: '__shuffle_wait__' }));
  });

  it('Given a player who has used up the shuffles for this round, When another stuck board is reported, Then no new board is dealt', () => {
    const game = makeGame(['Ada']);
    let now = 10_000;
    for (let i = 0; i < 30; i++) {
      strandLoneTile(game, 'Ada');
      refreshBlastBoardOnDeadEnd({ io, gameCode: 'R1', game, username: 'Ada', now, shuffle: true });
      now += 5_000;
    }
    expect(getOrInitPlayerBoard(game.blastModeState!, 'Ada').refillCount).toBe(MAX_SHUFFLE_REGENS);
  });
});
