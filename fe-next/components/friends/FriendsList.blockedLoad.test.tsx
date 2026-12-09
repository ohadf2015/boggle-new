import { render, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import FriendsList from './FriendsList';

const mockUseAuth = vi.fn();
const mockUseFriends = vi.fn();

vi.mock('@/contexts/AuthContext', () => ({ useAuth: () => mockUseAuth() }));
vi.mock('@/hooks/useFriends', () => ({ useFriends: () => mockUseFriends() }));
vi.mock('@/hooks/useFriendMessages', () => ({
  useFriendMessages: () => ({
    threads: [], messages: [], unreadCount: 0,
    sendMessage: vi.fn(), loadMessages: vi.fn(), markAsRead: vi.fn(),
    refreshThreads: vi.fn(), setTyping: vi.fn(), typingUsername: null,
    deleteMessage: vi.fn(), acceptChallenge: vi.fn(), declineChallenge: vi.fn(),
  }),
}));
vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({ t: (k: string) => k, language: 'en' }),
}));
vi.mock('@/utils/ThemeContext', () => ({ useTheme: () => ({ theme: 'dark' }) }));
vi.mock('@/contexts/NavigationContext', () => ({ useHideNavigation: () => vi.fn() }));
vi.mock('@/utils/SocketContext', () => ({ useSocketOptional: () => null }));
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
  useSearchParams: () => ({ get: () => null }),
}));

const friendsState = (over: Record<string, unknown> = {}) => ({
  friends: [], pendingRequests: [], outgoingRequests: [], pendingChallenges: [],
  isLoading: false, blockedUsers: [],
  sendRequest: vi.fn(), acceptRequest: vi.fn(), declineRequest: vi.fn(),
  cancelRequest: vi.fn(), unfriend: vi.fn(), block: vi.fn(), unblock: vi.fn(),
  search: vi.fn(), refreshBlockedUsers: vi.fn(() => Promise.resolve()),
  ...over,
});

describe('FriendsList — blocked list on open', () => {
  beforeEach(() => {
    mockUseAuth.mockReset();
    mockUseFriends.mockReset();
  });

  it('Given a signed-in player, When the friends page opens, Then it loads their blocked users', async () => {
    const state = friendsState();
    mockUseAuth.mockReturnValue({ isAuthenticated: true, profile: { id: 'u1' }, loading: false });
    mockUseFriends.mockReturnValue(state);

    render(<FriendsList />);

    await waitFor(() => expect(state.refreshBlockedUsers).toHaveBeenCalledTimes(1));
  });

  it('Given a signed-out visitor, When the page opens, Then nothing is loaded', () => {
    const state = friendsState();
    mockUseAuth.mockReturnValue({ isAuthenticated: false, profile: null, loading: false });
    mockUseFriends.mockReturnValue(state);

    render(<FriendsList />);

    expect(state.refreshBlockedUsers).not.toHaveBeenCalled();
  });

  it('Given the compact list, When it opens, Then it skips the blocked users it never shows', () => {
    const state = friendsState();
    mockUseAuth.mockReturnValue({ isAuthenticated: true, profile: { id: 'u1' }, loading: false });
    mockUseFriends.mockReturnValue(state);

    render(<FriendsList compact />);

    expect(state.refreshBlockedUsers).not.toHaveBeenCalled();
  });
});
