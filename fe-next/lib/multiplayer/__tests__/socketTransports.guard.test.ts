import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { SOCKET_TRANSPORTS } from '../socketTransports';

const root = join(__dirname, '../../..');
const DIALLERS = [
  'utils/SocketContext.tsx',
  'hooks/useActiveClassroomGame.ts',
  'hooks/useDuelSocket.ts',
  'components/education/lobby/useClassroomLaunchSocket.ts',
  'components/v2/link/socketLink.ts',
];

describe('dialling the game server', () => {
  it('goes on to plain requests when the network blocks web sockets', () => {
    // Without tryAllTransports socket.io only ever tries the first name in the list.
    expect(SOCKET_TRANSPORTS).toEqual({ transports: ['websocket', 'polling'], tryAllTransports: true });
  });

  it.each(DIALLERS)('%s uses the shared transports', (file) => {
    const source = readFileSync(join(root, file), 'utf8');
    expect(source).toContain('...SOCKET_TRANSPORTS');
    expect(source).not.toMatch(/transports:\s*\[/);
  });
});
