// @vitest-environment jsdom
import React from 'react';
import { render, screen } from '@testing-library/react';
import { ChallengeBackButton } from '../ChallengeBackButton';

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }) }));
vi.mock('react-hot-toast', () => ({ default: Object.assign(vi.fn(), { success: vi.fn(), error: vi.fn() }) }));
vi.mock('@/utils/growthTracking', () => ({ trackGrowthEvent: vi.fn() }));
vi.mock('@/components/auth/AuthModal', () => ({ default: () => <div data-testid="auth-modal" /> }));
vi.mock('@/contexts/LanguageContext', () => ({ useLanguage: () => ({ language: 'en', t: (k: string) => k }) }));
vi.mock('@/components/friends/FriendStatusContext', () => ({
  FriendStatusProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  useFriendStatus: () => ({ relationFor: () => relation, sendTo: vi.fn(), acceptFrom: vi.fn() }),
}));
const auth = { user: { id: 'me' } as { id: string } | null, isAuthenticated: true };
vi.mock('@/contexts/AuthContext', () => ({ useAuth: () => auth }));
vi.mock('@/hooks/useSocialCapabilities', () => ({ useSocialCapabilities: () => ({ tier: 'adult' }) }));
vi.mock('@/components/Avatar', () => ({
  default: ({ userId }: { userId?: string }) => <div data-testid="avatar" data-user={userId} />,
}));

let relation = 'friend';
const challenge = {
  challengeCode: 'ABC123',
  creatorId: 'creator-1',
  creatorUsername: 'NiaStar',
  language: 'en',
  durationSeconds: 120,
} as never;

beforeEach(() => {
  auth.user = { id: 'me' };
  auth.isAuthenticated = true;
  relation = 'friend';
});

describe('Challenge back opponent row', () => {
  it('friends: shows the creator avatar and name, a short line, and a small Challenge button', () => {
    render(<ChallengeBackButton challenge={challenge} />);
    const row = screen.getByTestId('challenge-back-row');
    expect(screen.getByTestId('avatar').getAttribute('data-user')).toBe('creator-1');
    expect(row.querySelector('img[src*="mascot"]')).toBeNull();
    expect(row).toHaveTextContent('NiaStar');
    expect(row).toHaveTextContent('challengeResults.sendNewChallenge');
    expect(screen.getByTestId('challenge-back')).toHaveTextContent('challengeResults.challengeShort');
  });

  it('not friends: shows Add friend with the explanation', () => {
    relation = 'none';
    render(<ChallengeBackButton challenge={challenge} />);
    expect(screen.getByTestId('challenge-back-row')).toHaveTextContent('challengeResults.addFriendToChallengeBack');
    expect(screen.getByTestId('challenge-back-add-friend')).toHaveTextContent('challengeResults.addFriendShort');
  });

  it('signed out: the row button opens sign-in', () => {
    auth.isAuthenticated = false;
    auth.user = null;
    render(<ChallengeBackButton challenge={challenge} />);
    expect(screen.getByTestId('challenge-back-row')).toContainElement(screen.getByTestId('challenge-back-signin'));
  });
});
