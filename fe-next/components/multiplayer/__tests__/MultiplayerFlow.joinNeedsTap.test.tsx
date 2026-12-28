/**
 * Facebook's link checkers open every shared invite link in a real browser and
 * used to be seated by the auto-join. The server now answers a visit from their
 * network with JOIN_NEEDS_TAP; the entry shows the join sheet for that room, and
 * only a tap on it joins. Everyone else still joins the moment the link opens.
 */

import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import MultiplayerFlow from '../MultiplayerFlow';
import type { ActiveRoom, Language } from '@/shared/types/game';
import { hasCompleteStoredProfile } from '@/utils/profileStorage';

vi.mock('@/utils/profileStorage', () => ({
  getStoredUsername: vi.fn().mockReturnValue('TestPlayer'),
  getOrCreateStoredUsername: vi.fn().mockReturnValue('TestPlayer'),
  getStoredAvatarId: vi.fn().mockReturnValue('avatar-1'),
  hasCompleteStoredProfile: vi.fn().mockReturnValue(true),
}));

vi.mock('@/hooks/useCrazyGamesInvite', () => ({
  useCrazyGamesInvite: () => ({
    isReady: true,
    inviteRoomId: null,
    isInstantMultiplayer: false,
    showInviteButton: vi.fn(),
    hideInviteButton: vi.fn(),
    createInviteLink: vi.fn(),
    isInviteButtonVisible: false,
    isInviteJoin: false,
  }),
}));

vi.mock('@/components/CrazyGamesSDK', () => ({
  useCrazyGames: () => ({ isOnCrazyGamesPlatform: false }),
}));

vi.mock('@/shared/types/customAvatar', () => ({
  getRandomAvatarConfig: () => ({
    gender: 'male', base: 'round', skinColor: '#FFDBB4', hair: 'spiky', hairColor: '#2C1B18',
    eyes: 'round', mouth: 'smile', accessory: 'none', accessoryColor: '#000000', bgColor: '#1a1a2e',
  }),
}));

vi.mock('../RoomListView', () => ({
  __esModule: true,
  default: ({
    activeRooms,
    onRoomClick,
  }: {
    activeRooms: ActiveRoom[];
    onRoomClick: (room: ActiveRoom) => void;
  }) => (
    <div data-testid="room-list-view">
      {activeRooms.map((room) => (
        <button key={room.gameCode} onClick={() => onRoomClick(room)} data-testid={`room-${room.gameCode}`}>
          {room.roomName}
        </button>
      ))}
    </div>
  ),
}));

vi.mock('../entry/JoinSheet', () => ({
  __esModule: true,
  default: ({ isOpen, room, onJoin }: { isOpen: boolean; room: ActiveRoom | null; onJoin: (name: string) => void }) =>
    isOpen ? <button data-testid="join-room-modal" onClick={() => onJoin('TestPlayer')}>Join Room: {room?.gameCode}</button> : null,
}));

const ROOM: ActiveRoom = {
  gameCode: 'ROOM01',
  roomName: 'Test Room 1',
  playerCount: 2,
  language: 'en' as Language,
  gameState: 'waiting',
  isRanked: false,
  createdAt: Date.now(),
};

const baseProps = {
  handleJoin: vi.fn(),
  refreshRooms: vi.fn(),
  activeRooms: [ROOM],
  roomsLoading: false,
  isJoining: false,
  isAuthenticated: false,
  displayName: '',
  defaultLanguage: 'en' as Language,
  setGameCode: vi.fn(),
  setUsername: vi.fn(),
  setRoomName: vi.fn(),
  setHostUsername: vi.fn(),
};

describe('invite link the server wants a tap for', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    (hasCompleteStoredProfile as ReturnType<typeof vi.fn>).mockReturnValue(true);
  });

  it('GIVEN an invite link WHEN nothing asks for a tap THEN it joins by itself and shows no sheet', async () => {
    render(<MultiplayerFlow {...baseProps} prefilledRoom="ROOM01" />);

    await waitFor(() => expect(baseProps.handleJoin).toHaveBeenCalledTimes(1));
    expect(baseProps.handleJoin.mock.calls[0][5]?.tapped).toBeUndefined();
    expect(screen.queryByTestId('join-room-modal')).not.toBeInTheDocument();
  });

  it('GIVEN the server asked for a tap THEN the sheet for that room opens and nothing joins again', async () => {
    const { rerender } = render(<MultiplayerFlow {...baseProps} prefilledRoom="ROOM01" />);
    await waitFor(() => expect(baseProps.handleJoin).toHaveBeenCalledTimes(1));

    rerender(<MultiplayerFlow {...baseProps} prefilledRoom="" joinNeedsTap={{ code: 'ROOM01', seq: 1 }} />);

    expect(await screen.findByTestId('join-room-modal')).toHaveTextContent('ROOM01');
    expect(baseProps.handleJoin).toHaveBeenCalledTimes(1);
  });

  it('WHEN the visitor taps join on that sheet THEN the join says it was tapped', async () => {
    render(<MultiplayerFlow {...baseProps} joinNeedsTap={{ code: 'ROOM01', seq: 1 }} />);
    await userEvent.click(await screen.findByTestId('join-room-modal'));

    expect(baseProps.handleJoin).toHaveBeenCalledWith(false, null, 'ROOM01', undefined, 'TestPlayer', { tapped: true });
  });
});
