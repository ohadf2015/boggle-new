// @vitest-environment jsdom
import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { ChallengeBackButton } from '../ChallengeBackButton';

const push = vi.fn();
vi.mock('next/navigation', () => ({ useRouter: () => ({ push }) }));
vi.mock('react-hot-toast', () => ({ default: Object.assign(vi.fn(), { success: vi.fn(), error: vi.fn() }) }));
vi.mock('@/utils/growthTracking', () => ({ trackGrowthEvent: vi.fn() }));
vi.mock('@/components/auth/AuthModal', () => ({ default: () => <div data-testid="auth-modal" /> }));
vi.mock('@/contexts/LanguageContext', () => ({ useLanguage: () => ({ language: 'en', t: (k: string) => k }) }));
vi.mock('@/components/friends/FriendStatusContext', () => ({
  FriendStatusProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  useFriendStatus: () => status,
}));

const auth = { user: { id: 'me' } as { id: string } | null, isAuthenticated: true };
vi.mock('@/contexts/AuthContext', () => ({ useAuth: () => auth }));
const social = { tier: 'adult' };
vi.mock('@/hooks/useSocialCapabilities', () => ({ useSocialCapabilities: () => social }));

let relation = 'friend';
const sendTo = vi.fn(async () => 'sent' as const);
const acceptFrom = vi.fn(async () => true);
const status = {
  relationFor: () => relation,
  sendTo,
  acceptFrom,
};

const challenge = {
  challengeCode: 'ABC123',
  creatorId: 'creator-1',
  creatorUsername: 'Nia',
  language: 'en',
  durationSeconds: 120,
} as never;

beforeEach(() => {
  push.mockClear();
  sendTo.mockClear();
  acceptFrom.mockClear();
  sessionStorage.clear();
  auth.user = { id: 'me' };
  auth.isAuthenticated = true;
  social.tier = 'adult';
  relation = 'friend';
});

describe('ChallengeBackButton', () => {
  it('friends: stashes the async challenge for the creator and opens a fresh board', () => {
    render(<ChallengeBackButton challenge={challenge} />);
    fireEvent.click(screen.getByTestId('challenge-back'));
    const cfg = JSON.parse(sessionStorage.getItem('pendingAsyncChallenge')!);
    expect(cfg).toMatchObject({ friendUserId: 'creator-1', gameMode: 'classic', durationSeconds: 120 });
    expect(push).toHaveBeenCalledWith('/en/singleplayer?autoStart=challenge');
  });

  it('not friends: offers Add friend and sends the request', async () => {
    relation = 'none';
    render(<ChallengeBackButton challenge={challenge} />);
    expect(screen.queryByTestId('challenge-back')).toBeNull();
    fireEvent.click(screen.getByTestId('challenge-back-add-friend'));
    await waitFor(() => expect(sendTo).toHaveBeenCalledWith('creator-1', 'shared_challenge_results'));
    expect(push).not.toHaveBeenCalled();
  });

  it('incoming request: accepts it instead', async () => {
    relation = 'incoming';
    render(<ChallengeBackButton challenge={challenge} />);
    fireEvent.click(screen.getByTestId('challenge-back-add-friend'));
    await waitFor(() => expect(acceptFrom).toHaveBeenCalledWith('creator-1', 'shared_challenge_results'));
  });

  it('request already sent: shows the sent state', () => {
    relation = 'sent';
    render(<ChallengeBackButton challenge={challenge} />);
    expect(screen.getByTestId('challenge-back-sent')).toBeDisabled();
  });

  it('signed out: offers sign-in', () => {
    auth.isAuthenticated = false;
    auth.user = null;
    render(<ChallengeBackButton challenge={challenge} />);
    fireEvent.click(screen.getByTestId('challenge-back-signin'));
    expect(screen.getByTestId('auth-modal')).toBeInTheDocument();
  });

  it('hidden for the creator, unknown creator, and child tier', () => {
    auth.user = { id: 'creator-1' };
    const a = render(<ChallengeBackButton challenge={challenge} />);
    expect(a.container).toBeEmptyDOMElement();
    a.unmount();
    auth.user = { id: 'me' };
    const b = render(<ChallengeBackButton challenge={{ ...(challenge as object), creatorId: null } as never} />);
    expect(b.container).toBeEmptyDOMElement();
    b.unmount();
    social.tier = 'child';
    const c = render(<ChallengeBackButton challenge={challenge} />);
    expect(c.container).toBeEmptyDOMElement();
  });
});
