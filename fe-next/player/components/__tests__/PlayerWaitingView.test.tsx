// @vitest-environment happy-dom
import { vi, type Mock, } from 'vitest';
/* eslint-disable react/display-name */
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import PlayerWaitingView from '../PlayerWaitingView';

// Mock framer-motion
vi.mock('framer-motion', () => ({
  m: {
    div: React.forwardRef(({ children, ...props }: React.PropsWithChildren<Record<string, unknown>>, ref: React.Ref<HTMLDivElement>) => (
      <div ref={ref} {...filterDomProps(props)}>{children}</div>
    )),
    button: React.forwardRef(({ children, ...props }: React.PropsWithChildren<Record<string, unknown>>, ref: React.Ref<HTMLButtonElement>) => (
      <button ref={ref} {...filterDomProps(props)}>{children}</button>
    )),
    li: React.forwardRef(({ children, ...props }: React.PropsWithChildren<Record<string, unknown>>, ref: React.Ref<HTMLLIElement>) => (
      <li ref={ref} {...filterDomProps(props)}>{children}</li>
    )),
  },
  AnimatePresence: ({ children }: React.PropsWithChildren) => <>{children}</>,
}));

function filterDomProps(props: Record<string, unknown>): Record<string, unknown> {
  const filtered: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(props)) {
    if (!['initial', 'animate', 'exit', 'transition', 'whileHover', 'whileTap', 'variants', 'layout'].includes(key)) {
      filtered[key] = value;
    }
  }
  return filtered;
}

// Mock child components
vi.mock('../../../host/components/pre-game/MobileShareSection', () => ({
  MobileShareSection: () => <div data-testid="mobile-share-section" />,
}));
// The real LobbyAudioButton needs Music/SFX/Language providers; the waiting-view
// suites render without them. The audio-control hand-off itself is covered by
// LobbyAudioButton.test.tsx + NavigationContext.headerAudioControl.test.tsx.
vi.mock('../../../host/components/pre-game/LobbyAudioButton', () => ({
  LobbyAudioButton: () => <button data-testid="lobby-audio-button" aria-label="Mute" />,
}));
vi.mock('../../../host/components/pre-game/desktop', () => ({
  DesktopLobbyLayout: ({ leftContent, rightContent }: { leftContent: React.ReactNode; rightContent: React.ReactNode }) => (
    <div data-testid="desktop-layout">{leftContent}{rightContent}</div>
  ),
  InviteCard: () => <div data-testid="invite-card" />,
}));
vi.mock('../../../components/RoomChat', () => ({ default: () => <div data-testid="room-chat" /> }));
vi.mock('../../../components/Avatar', () => ({ default: ({ size }: { size: string }) => <div data-testid="avatar" data-size={size} /> }));
vi.mock('../../../components/ui/alert-dialog', () => ({
  AlertDialog: ({ children, open }: { children: React.ReactNode; open: boolean }) => open ? <div data-testid="alert-dialog">{children}</div> : null,
  AlertDialogContent: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  AlertDialogHeader: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  AlertDialogTitle: ({ children }: { children: React.ReactNode }) => <h2>{children}</h2>,
  AlertDialogDescription: ({ children }: { children: React.ReactNode }) => <p>{children}</p>,
  AlertDialogFooter: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  AlertDialogAction: ({ children, onClick }: { children: React.ReactNode; onClick: () => void }) => <button onClick={onClick}>{children}</button>,
  AlertDialogCancel: ({ children }: { children: React.ReactNode }) => <button>{children}</button>,
}));

// Mock SocketContext
const mockSocket = {
  emit: vi.fn(),
  on: vi.fn(),
  off: vi.fn(),
};
vi.mock('../../../utils/SocketContext', () => ({
  useSocket: () => ({ socket: mockSocket }),
  useSocketOptional: () => ({ socket: mockSocket }),
}));

// Mock AuthContext
let mockIsAuthenticated = false;
vi.mock('../../../contexts/AuthContext', () => ({
  useAuth: () => ({ isAuthenticated: mockIsAuthenticated, updateProfile: vi.fn() }),
}));

// Mock gameState hooks
vi.mock('@/hooks/gameState', () => ({
  useGameMode: () => 'classic',
  useHostSelectedGameMode: () => 'random',
}));

// Mock the lobby reward cluster (pulls AdMob/ad providers transitively).

// Mock animation presets
vi.mock('@/lib/animation/presets', () => ({
  SPRING_PRESETS: { balanced: { type: 'spring', stiffness: 300, damping: 26 } },
}));

// Mock profileStorage
vi.mock('@/utils/profileStorage', () => ({
  getOrCreateStoredCustomAvatar: () => null,
  setStoredCustomAvatar: vi.fn(),
}));

// Mock useAvatarPremium
vi.mock('@/hooks/useAvatarPremium', () => ({
  useAvatarPremium: () => ({ isPremium: false }),
}));

// Mock AvatarBuilderModal
vi.mock('@/components/avatar/AvatarBuilderModal', () => ({
  __esModule: true,
  default: () => null,
}));

const defaultProps = {
  gameCode: 'ABCD',
  gameLanguage: 'en' as const,
  username: 'TestPlayer',
  t: (key: string) => key,
  playersReady: [
    { username: 'TestPlayer', isHost: false },
    { username: 'Player2', isHost: false },
    { username: 'HostUser', isHost: true },
  ],
  showQR: false,
  setShowQR: vi.fn(),
  showExitConfirm: false,
  setShowExitConfirm: vi.fn(),
  onExitRoom: vi.fn(),
  onConfirmExit: vi.fn(),
};

describe('PlayerWaitingView', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockIsAuthenticated = false;
  });

  describe('Ready Button (lobby)', () => {
    it('renders the ready button when onToggleReady is provided', () => {
      render(<PlayerWaitingView {...defaultProps} onToggleReady={vi.fn()} />);
      // Rendered in both desktop + mobile layouts → at least one
      expect(screen.getAllByTestId('ready-button').length).toBeGreaterThanOrEqual(1);
    });

    it('omits the ready button when no toggle handler (e.g. spectator)', () => {
      render(<PlayerWaitingView {...defaultProps} />);
      expect(screen.queryByTestId('ready-button')).not.toBeInTheDocument();
    });

    it('calls onToggleReady when tapped', () => {
      const onToggleReady = vi.fn();
      render(<PlayerWaitingView {...defaultProps} onToggleReady={onToggleReady} />);
      fireEvent.click(screen.getAllByTestId('ready-button')[0]);
      expect(onToggleReady).toHaveBeenCalledTimes(1);
    });

    it('shows confirmed label + aria-pressed when ready', () => {
      render(<PlayerWaitingView {...defaultProps} onToggleReady={vi.fn()} isReady />);
      const btn = screen.getAllByTestId('ready-button')[0];
      expect(btn).toHaveAttribute('aria-pressed', 'true');
      expect(screen.getAllByText('playerView.readyConfirmed').length).toBeGreaterThanOrEqual(1);
    });

    it('renders a ready badge for each ready roster player', () => {
      render(
        <PlayerWaitingView
          {...defaultProps}
          onToggleReady={vi.fn()}
          readyUsernames={['Player2']}
        />,
      );
      expect(screen.getAllByTestId('roster-ready-badge').length).toBeGreaterThanOrEqual(1);
    });
  });

  describe('Guest Name Editing', () => {
    it('should show edit button for guest users', () => {
      mockIsAuthenticated = false;
      render(<PlayerWaitingView {...defaultProps} />);
      const editButtons = screen.getAllByTestId('edit-name-button');
      expect(editButtons.length).toBeGreaterThanOrEqual(1);
    });

    it('should NOT show edit button for authenticated users', () => {
      mockIsAuthenticated = true;
      render(<PlayerWaitingView {...defaultProps} />);
      expect(screen.queryByTestId('edit-name-button')).not.toBeInTheDocument();
    });

    it('should show name input when edit button is clicked', () => {
      mockIsAuthenticated = false;
      render(<PlayerWaitingView {...defaultProps} />);
      const editButtons = screen.getAllByTestId('edit-name-button');
      fireEvent.click(editButtons[0]);
      const inputs = screen.getAllByTestId('name-edit-input');
      expect(inputs.length).toBeGreaterThanOrEqual(1);
    });

    it('should call onNameChange when name is submitted', () => {
      mockIsAuthenticated = false;
      const onNameChange = vi.fn();
      render(<PlayerWaitingView {...defaultProps} onNameChange={onNameChange} />);
      const editButtons = screen.getAllByTestId('edit-name-button');
      fireEvent.click(editButtons[0]);
      const inputs = screen.getAllByTestId('name-edit-input');
      fireEvent.change(inputs[0], { target: { value: 'NewName' } });
      const saveButtons = screen.getAllByTestId('name-save-button');
      fireEvent.click(saveButtons[0]);
      expect(onNameChange).toHaveBeenCalledWith('NewName');
    });
  });

  describe('Lobby emote — single avatar-mood affordance', () => {
    it('renders the avatar-mood reactions as one-tap buttons, always in view', () => {
      render(<PlayerWaitingView {...defaultProps} />);
      expect(screen.getByTestId('quick-reactions')).toBeInTheDocument();
      expect(screen.queryByTestId('emote-trigger')).not.toBeInTheDocument();
    });

    it('does NOT render the floating-emoji LobbyReactions toy (dedup)', () => {
      // The lobby must expose ONE emote affordance — the EmoteTray that changes
      // the player's avatar face — not the separate floating-emoji social toy.
      render(<PlayerWaitingView {...defaultProps} />);
      expect(screen.queryByTestId('lobby-reactions-overlay')).not.toBeInTheDocument();
    });
  });

  describe('Lobby cleanup — removed reward/daily clutter', () => {
    it('does NOT render the redundant "+20 gold" reward cluster', () => {
      // The gold ad was removed; the avatar-part reward moved into the builder.
      render(<PlayerWaitingView {...defaultProps} />);
      expect(screen.queryByTestId('lobby-reward-cluster')).not.toBeInTheDocument();
    });

    it('does NOT render the daily-challenge promotion ember', () => {
      render(<PlayerWaitingView {...defaultProps} />);
      expect(screen.queryByTestId('lobby-daily-ember-slot')).not.toBeInTheDocument();
    });
  });

  describe('Header audio control (FAB overlap fix)', () => {
    it('hosts its own mute control (in the "more" tray) so the global in-game FAB stands down', () => {
      render(<PlayerWaitingView {...defaultProps} />);
      fireEvent.click(screen.getByTestId('lobby-more-button'));
      expect(screen.getByTestId('lobby-audio-button')).toBeInTheDocument();
    });
  });

  describe('Existing Functionality', () => {
    it('should not render room code in header (removed)', () => {
      render(<PlayerWaitingView {...defaultProps} />);
      expect(screen.queryByTestId('room-code')).not.toBeInTheDocument();
    });

    it('should render player names in roster', () => {
      render(<PlayerWaitingView {...defaultProps} />);
      // Player names appear multiple times (desktop + mobile), use getAllByText
      const testPlayerElements = screen.getAllByText('TestPlayer');
      expect(testPlayerElements.length).toBeGreaterThanOrEqual(1);
      const player2Elements = screen.getAllByText('Player2');
      expect(player2Elements.length).toBeGreaterThanOrEqual(1);
    });
  });
});
