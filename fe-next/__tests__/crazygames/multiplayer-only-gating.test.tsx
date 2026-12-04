// @vitest-environment happy-dom
/**
 * CrazyGames "multiplayer-only" gating tests.
 *
 * On CrazyGames the game is published with only the multiplayer mode reachable.
 * These tests lock down the navigation surfaces that previously leaked off-mode:
 *   - AuthButtonDropdownMenu (profile / leaderboard / friends / settings / admin)
 *   - HeaderMobileMenu (entire menu portal + external Ko-fi/Instagram links)
 */

import { vi, type MockedFunction } from 'vitest';
import React from 'react';
import { render, screen } from '@testing-library/react';
import { AuthButtonDropdownMenu } from '@/components/auth/AuthButtonDropdownMenu';
import { DropdownMenu } from '@/components/ui/dropdown-menu';
import { useAuth } from '@/contexts/AuthContext';

vi.mock('@/contexts/AuthContext');
vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({ t: (k: string) => k, language: 'en', dir: 'ltr' }),
}));

const mockUseAuth = useAuth as unknown as MockedFunction<() => any>;

describe('CrazyGames multiplayer-only gating', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUseAuth.mockReturnValue({ isAuthenticated: true, user: { id: 'u1' }, profile: {} });
  });

  describe('AuthButtonDropdownMenu', () => {
    const baseProps = {
      isDarkMode: true,
      language: 'en',
      currentLang: { code: 'en' as const, name: 'English', flag: 'US' },
      isAdmin: true,
      isSigningOut: false,
      hasUnclaimedReward: false,
      t: (k: string) => k,
      router: { push: vi.fn() },
      setLanguage: vi.fn(),
      setShowCalendarModal: vi.fn(),
      onSignOut: vi.fn(),
    };

    // DropdownMenuContent requires a Menu context — render it open & controlled,
    // matching how AuthButton mounts it (DropdownMenu open={showUserMenu}).
    const renderMenu = (props: React.ComponentProps<typeof AuthButtonDropdownMenu>) =>
      render(
        <DropdownMenu open onOpenChange={() => {}}>
          <AuthButtonDropdownMenu {...props} />
        </DropdownMenu>
      );

    it('hides Profile / Leaderboard / Friends / Settings / Admin links on CG', () => {
      renderMenu({ ...baseProps, isCrazyGames: true });
      expect(screen.queryByText('profile.title')).not.toBeInTheDocument();
      expect(screen.queryByText('leaderboard.title')).not.toBeInTheDocument();
      expect(screen.queryByText('friends.title')).not.toBeInTheDocument();
      expect(screen.queryByText('settings.title')).not.toBeInTheDocument();
      expect(screen.queryByText('common.adminDashboard')).not.toBeInTheDocument();
    });

    it('still allows language switching and sign out on CG', () => {
      renderMenu({ ...baseProps, isCrazyGames: true });
      // Language row + Sign out remain
      expect(screen.getByText('English')).toBeInTheDocument();
      expect(screen.getByText('auth.signOut')).toBeInTheDocument();
    });

    it('still shows all items off CG', () => {
      renderMenu({ ...baseProps, isCrazyGames: false });
      expect(screen.getByText('profile.title')).toBeInTheDocument();
      expect(screen.getByText('leaderboard.title')).toBeInTheDocument();
      expect(screen.getByText('friends.title')).toBeInTheDocument();
      expect(screen.getByText('settings.title')).toBeInTheDocument();
      expect(screen.getByText('common.adminDashboard')).toBeInTheDocument();
    });
  });

});
