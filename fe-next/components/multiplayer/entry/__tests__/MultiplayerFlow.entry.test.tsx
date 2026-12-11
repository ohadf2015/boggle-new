/**
 * The entry frame (redesign 2026-12): MultiplayerFlow renders the ONE MpScreen
 * — header slot and the entry body, whose hero holds the two big choices (no
 * footer bar any more) — and wires PLAY NOW, PLAY WITH FRIENDS (one tap to a
 * private room) and JOIN BY CODE into the same join paths as before.
 * (The MultiplayerFlow.* guard tests keep the create/join/quick-play contract.)
 */
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';

let completeProfile = true;
vi.mock('@/utils/profileStorage', () => ({
  getStoredUsername: () => 'StoredPlayer',
  getOrCreateStoredUsername: () => 'StoredPlayer',
  getStoredAvatarId: () => 'avatar-1',
  hasCompleteStoredProfile: () => completeProfile,
}));
vi.mock('@/hooks/useCrazyGamesInvite', () => ({
  useCrazyGamesInvite: () => ({ isReady: true, showInviteButton: vi.fn() }),
}));
vi.mock('@/components/CrazyGamesSDK', () => ({ useCrazyGames: () => ({ isOnCrazyGamesPlatform: false, cgUser: null }) }));
vi.mock('@/utils/growthTracking', () => ({ trackGrowthEvent: vi.fn(), trackGuestJoin: vi.fn() }));
vi.mock('@/hooks/useMatchmaking', () => ({
  useMatchmaking: () => ({ status: 'idle', roomId: null, eloRange: 0, queueSize: 0, waitTime: 0, opponent: null, joinQueue: vi.fn(), leaveQueue: vi.fn() }),
}));
vi.mock('@/contexts/AuthContext', () => ({ useAuth: () => ({ isAdmin: false, profile: null }) }));
vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({ t: (k: string, p?: Record<string, string>) => (p?.name ? `${p.name} Room` : k) }),
}));
vi.mock('@/hooks/useNetworkState', () => ({ useNetworkState: () => ({ online: true, rttMs: 20 }) }));
vi.mock('../../RoomListView', () => ({
  __esModule: true,
  default: (p: { onJoinCode?: (code: string) => void; onQuickPlay?: () => void; onPlayWithFriends?: () => void; onCreateRoom: () => void; isFriendsLoading?: boolean }) => (
    <div data-testid="room-list-view" data-friends-loading={p.isFriendsLoading ? 'true' : 'false'}>
      <button type="button" onClick={() => p.onJoinCode?.('ABC123')}>code</button>
      <button type="button" onClick={p.onQuickPlay}>play-now</button>
      <button type="button" onClick={p.onPlayWithFriends}>play-friends</button>
      <button type="button" onClick={p.onCreateRoom}>create-link</button>
    </div>
  ),
}));
vi.mock('../JoinSheet', () => ({
  __esModule: true,
  default: ({ isOpen, room }: { isOpen: boolean; room: { gameCode: string } | null }) =>
    isOpen ? <div data-testid="join-room-modal">{room?.gameCode}</div> : null,
}));
vi.mock('../CreateSheet', () => ({
  __esModule: true,
  default: (p: { isOpen: boolean; onCreate: (c: object) => void }) => (p.isOpen
    ? <button data-testid="create-start-battle" onClick={() => p.onCreate({ hostUsername: 'Host', roomName: 'Room', language: 'en', visibility: 'private' })} />
    : null),
}));
vi.mock('../../MatchmakingOverlay', () => ({ MatchmakingOverlay: () => null }));

import MultiplayerFlow from '../../MultiplayerFlow';

const props = {
  handleJoin: vi.fn(), refreshRooms: vi.fn(), activeRooms: [], roomsLoading: false, isJoining: false,
  isAuthenticated: false, displayName: '', defaultLanguage: 'en' as const,
  setGameCode: vi.fn(), setUsername: vi.fn(), setRoomName: vi.fn(), setHostUsername: vi.fn(),
};

describe('MultiplayerFlow entry frame', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    completeProfile = true;
  });

  it('renders one MpScreen with the header slot and the entry body — the choices live in the body, no footer bar', () => {
    render(<MultiplayerFlow {...props} header={<div data-testid="slot-header" />} />);
    expect(screen.getByTestId('mp-entry')).toBeInTheDocument();
    expect(screen.getByTestId('mp-entry-header')).toContainElement(screen.getByTestId('slot-header'));
    expect(screen.getByTestId('mp-entry-body')).toContainElement(screen.getByTestId('room-list-view'));
    expect(screen.queryByTestId('mp-entry-footer')).toBeNull();
    expect(screen.queryByTestId('arena-cta-strip')).toBeNull();
  });

  it('sits on the multiplayer ambient backdrop', () => {
    render(<MultiplayerFlow {...props} />);
    expect(screen.getByTestId('mp-entry').querySelector('[data-ambient]')).not.toBeNull();
  });

  // Phone screenshot 2026-11-12: on a short phone under the app's ad banner the
  // empty state's bottom was clipped behind the footer. The arenas body now
  // scrolls inside its own region instead of clipping; the page never scrolls.
  it('lets the arenas body scroll on its own instead of clipping behind the footer', () => {
    render(<MultiplayerFlow {...props} />);
    const body = screen.getByTestId('mp-entry-body');
    expect(body.className).toMatch(/\boverflow-y-auto\b/);
    expect(body.className).not.toMatch(/\boverflow-hidden\b/);
  });

  it('PLAY NOW fires quick play', () => {
    render(<MultiplayerFlow {...props} />);
    fireEvent.click(screen.getByText('play-now'));
    expect(props.handleJoin).toHaveBeenCalledWith(
      expect.any(Boolean), expect.anything(), expect.any(String), expect.anything(), expect.any(String),
      expect.objectContaining({ quickPlay: true }),
    );
  });

  it('PLAY WITH FRIENDS creates a private room in the player\'s language in ONE tap — no sheet', () => {
    render(<MultiplayerFlow {...props} defaultLanguage="he" />);
    fireEvent.click(screen.getByText('play-friends'));
    expect(screen.queryByTestId('create-start-battle')).toBeNull();
    expect(props.handleJoin).toHaveBeenCalledTimes(1);
    expect(props.handleJoin).toHaveBeenCalledWith(
      true, 'he', expect.stringMatching(/^[A-Z2-9]{6}$/), 'StoredPlayer Room', 'StoredPlayer', { visibility: 'private' },
    );
    expect(screen.getByTestId('room-list-view').getAttribute('data-friends-loading')).toBe('true');
  });

  it('CREATE ROOM (the quiet link) still opens the full sheet and hands the picked visibility on', () => {
    render(<MultiplayerFlow {...props} />);
    fireEvent.click(screen.getByText('create-link'));
    fireEvent.click(screen.getByTestId('create-start-battle'));
    expect(props.handleJoin).toHaveBeenCalledWith(
      true, expect.anything(), expect.any(String), expect.any(String), expect.any(String),
      expect.objectContaining({ visibility: 'private' }),
    );
  });

  it('a typed code joins directly when the player has a profile', () => {
    render(<MultiplayerFlow {...props} />);
    fireEvent.click(screen.getByText('code'));
    expect(props.setGameCode).toHaveBeenCalledWith('ABC123');
    expect(props.handleJoin).toHaveBeenCalledWith(false, null, 'ABC123', undefined, 'StoredPlayer');
  });

  it('a guest typing a code without a complete profile joins with the name the entry shows, no sheet', () => {
    completeProfile = false;
    render(<MultiplayerFlow {...props} />);
    fireEvent.click(screen.getByText('code'));
    expect(screen.queryByTestId('join-room-modal')).toBeNull();
    expect(props.handleJoin).toHaveBeenCalledWith(false, null, 'ABC123', undefined, expect.any(String));
  });

  it('a signed-in player with no display name still gets the join sheet for a typed code', () => {
    completeProfile = false;
    render(<MultiplayerFlow {...props} isAuthenticated displayName="" />);
    fireEvent.click(screen.getByText('code'));
    expect(props.handleJoin).not.toHaveBeenCalled();
    expect(screen.getByTestId('join-room-modal').textContent).toBe('ABC123');
  });

  it('a typed code always JOINS — never the classroom host "create this code" path', () => {
    render(<MultiplayerFlow {...props} host />);
    fireEvent.click(screen.getByText('code'));
    expect(props.handleJoin).toHaveBeenCalledWith(false, null, 'ABC123', undefined, 'StoredPlayer');
    expect(props.handleJoin).not.toHaveBeenCalledWith(true, expect.anything(), 'ABC123', expect.anything(), expect.anything(), expect.anything());
  });
});
