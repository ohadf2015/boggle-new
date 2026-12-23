import { expect, it, vi } from 'vitest';
import type { Server, Socket } from 'socket.io';

import { registerAvatarHandlers } from '../avatarHandler';
import { addUserToGame, createGame, getGame } from '../../modules/gameStateManager';
import { DEFAULT_AVATAR_CONFIG } from '../../../shared/types/customAvatar';

it('changes only the seat this connection holds, whatever room the page names', () => {
  for (const code of ['AVA111', 'AVA222']) {
    createGame(code, { hostSocketId: `host-${code}`, hostUsername: 'Host', roomName: 'Room', language: 'en' });
    addUserToGame(code, 'Sam', `sam-${code}`);
  }
  let update: (payload: unknown) => void = () => {};
  const emit = vi.fn();
  const to = vi.fn(() => ({ emit }));
  const socket = { id: 'sam-AVA111', data: {}, on: (_event: string, fn: typeof update) => { update = fn; }, emit: vi.fn() };
  registerAvatarHandlers({ to } as unknown as Server, socket as unknown as Socket);

  const before = getGame('AVA222')?.users.Sam.avatar;
  update({ gameCode: 'AVA222', customAvatar: DEFAULT_AVATAR_CONFIG });

  expect(getGame('AVA222')?.users.Sam.avatar).toEqual(before);
  expect(getGame('AVA111')?.users.Sam.avatar).toEqual({ customAvatar: DEFAULT_AVATAR_CONFIG });
  expect(emit).toHaveBeenCalledTimes(1);
  expect(to).toHaveBeenCalledWith(expect.stringContaining('AVA111'));
});
