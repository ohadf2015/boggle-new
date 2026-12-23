import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Server, Socket } from 'socket.io';
import { addUserToGame, createGame, deleteGame, getGame, updateHostSocketId, updateUserSocketId } from '../../modules/gameStateManager';
import { registerConnectionHandlers } from '../connectionHandler';
import { SIGN_IN_HOLD_MS, SIGN_UP_RETURN_MS, registerSignInHoldHandlers, signUpStartedFrom } from '../signInHoldHandler';

const CODE = 'SIGNUP';
const live = new Map<string, { connected: boolean; rooms: Set<string> }>();
const sent: string[] = [];
const io = { to: () => ({ emit: (e: string) => sent.push(e) }), emit: vi.fn(), sockets: { sockets: live } } as unknown as Server;

function connect(id: string) {
  const on: Record<string, ((d?: unknown) => void)[]> = {};
  const socket = { id, data: {}, on: (e: string, fn: (d?: unknown) => void) => { (on[e] ??= []).push(fn); } } as unknown as Socket;
  live.set(id, { connected: true, rooms: new Set([`game:${CODE}`]) });
  registerConnectionHandlers(io, socket);
  registerSignInHoldHandlers(io, socket);
  return {
    say: (active: boolean) => on.signingIn.forEach((fn) => fn({ active })),
    drop: () => { live.delete(id); on.disconnect.forEach((fn) => fn('transport close')); },
  };
}

function comeBack(id: string) {
  const socket = connect(id);
  updateUserSocketId(CODE, 'Ann', id, {});
  updateHostSocketId(CODE, id);
  const seat = getGame(CODE)!.users.Ann;
  seat.disconnected = false;
  return socket;
}

describe('a host who signs up between rounds', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    sent.length = 0;
    live.clear();
    createGame(CODE, { hostSocketId: 'a1', hostUsername: 'Ann', roomName: 'Room', language: 'en' } as never);
    addUserToGame(CODE, 'Ann', 'a1', { isHost: true } as never);
    addUserToGame(CODE, 'Ben', 'b1', { isHost: false } as never);
    live.set('b1', { connected: true, rooms: new Set([`game:${CODE}`]) });
  });
  afterEach(() => {
    vi.advanceTimersByTime(SIGN_UP_RETURN_MS);
    deleteGame(CODE);
    vi.useRealTimers();
  });

  it('is still the host after the new handshake and the reload', () => {
    const first = connect('a1');
    first.say(true);
    first.drop();
    comeBack('a2').drop();
    comeBack('a3');
    vi.advanceTimersByTime(SIGN_IN_HOLD_MS);
    expect(getGame(CODE)?.hostUsername).toBe('Ann');
    expect(sent).not.toContain('hostTransferred');
  });

  it('hands the room over when they do not come back', () => {
    const host = connect('a1');
    host.say(true);
    host.drop();
    expect(getGame(CODE)?.hostUsername).toBe('Ann');
    vi.advanceTimersByTime(SIGN_IN_HOLD_MS);
    expect(getGame(CODE)?.hostUsername).toBe('Ben');
    expect(sent).toContain('hostTransferred');
  });

  it('marks only the seat that opened the box, for three minutes after it drops', () => {
    const host = connect('a1');
    host.say(true);
    host.drop();
    expect(signUpStartedFrom(CODE, 'Ben')).toBe(false);
    vi.advanceTimersByTime(SIGN_UP_RETURN_MS - 1);
    expect(signUpStartedFrom(CODE, 'Ann')).toBe(true);
    vi.advanceTimersByTime(1);
    expect(signUpStartedFrom(CODE, 'Ann')).toBe(false);
  });

  it('a socket without a seat starts nothing', () => {
    connect('stranger').say(true);
    connect('a1').drop();
    expect(getGame(CODE)?.hostUsername).toBe('Ben');
  });

  it('leaves at once as before when the box was closed first', () => {
    const host = connect('a1');
    host.say(true);
    host.say(false);
    host.drop();
    expect(getGame(CODE)?.hostUsername).toBe('Ben');
  });
});
