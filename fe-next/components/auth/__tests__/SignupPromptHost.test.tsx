import React from 'react';
import { act, render, screen } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';

const mockUseAuth = vi.fn();
const mockUseSignupPrompt = vi.fn();
const mockUsePathname = vi.fn();

vi.mock('@/contexts/AuthContext', () => ({
  useAuth: () => mockUseAuth(),
}));

vi.mock('@/components/singleplayer/results/hooks/useSignupPrompt', () => ({
  useSignupPrompt: (args: unknown) => mockUseSignupPrompt(args),
}));

vi.mock('next/navigation', () => ({
  usePathname: () => mockUsePathname(),
}));

vi.mock('@/components/auth/GsiClientPreloader', () => ({
  GsiClientPreloader: () => React.createElement('div', { 'data-testid': 'gsi-client-preload' }),
}));

const modalMounts = vi.hoisted(() => ({ count: 0 }));

vi.mock('next/dynamic', () => ({
  default: () => {
    const Stub = (props: { isOpen: boolean; variant?: string; surface?: string }) => {
      modalMounts.count += 1;
      return props.isOpen
        ? React.createElement(
            'div',
            {
              'data-testid': 'first-win-signup-modal',
              'data-variant': props.variant,
              'data-surface': props.surface,
            },
            'modal'
          )
        : null;
    };
    return Stub;
  },
}));

import { SignupPromptHost } from '../SignupPromptHost';
import { resetLandingAuthGateForTests } from '@/lib/auth/landingAuthGate';

describe('SignupPromptHost', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    modalMounts.count = 0;
    resetLandingAuthGateForTests();
    localStorage.clear();
    sessionStorage.clear();
    mockUseSignupPrompt.mockReturnValue({
      showSignupModal: false,
      setShowSignupModal: vi.fn(),
      dismissSignupModal: vi.fn(),
      isFirstWin: false,
      frictionVariant: 'soft-sheet',
    });
    mockUsePathname.mockReturnValue('/he');
    mockUseAuth.mockReturnValue({ isAuthenticated: false, user: null, loading: false });
  });

  it('does not pull the signup modal on a cold landing visit', () => {
    render(<SignupPromptHost />);
    expect(modalMounts.count).toBe(0);
  });

  it('mounts the signup modal after the first tap so it is ready to open', async () => {
    render(<SignupPromptHost />);
    await act(async () => {
      window.dispatchEvent(new Event('pointerdown'));
    });
    expect(modalMounts.count).toBe(0);
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0));
    });
    expect(modalMounts.count).toBeGreaterThan(0);
  });

  it('mounts the signup modal right away off the landing page', () => {
    mockUsePathname.mockReturnValue('/en/practice');
    render(<SignupPromptHost />);
    expect(modalMounts.count).toBeGreaterThan(0);
  });

  it('still opens the signup prompt on a landing visit with no tap yet', () => {
    mockUseSignupPrompt.mockReturnValue({
      showSignupModal: true,
      setShowSignupModal: vi.fn(),
      dismissSignupModal: vi.fn(),
      isFirstWin: true,
      frictionVariant: 'soft-sheet',
    });
    render(<SignupPromptHost />);
    expect(screen.getByTestId('first-win-signup-modal')).toBeTruthy();
  });

  it('renders nothing when hook says not to show', () => {
    render(<SignupPromptHost />);
    expect(screen.queryByTestId('first-win-signup-modal')).toBeNull();
    expect(screen.queryByTestId('gsi-client-preload')).toBeNull();
  });

  it('does not preload GSI for guests until the signup sheet is open', () => {
    render(<SignupPromptHost />);
    expect(screen.queryByTestId('gsi-client-preload')).toBeNull();
  });

  it('renders modal when guest hook signals show', () => {
    mockUseSignupPrompt.mockReturnValue({
      showSignupModal: true,
      setShowSignupModal: vi.fn(),
      dismissSignupModal: vi.fn(),
      isFirstWin: false,
      frictionVariant: 'soft-sheet',
    });
    render(<SignupPromptHost />);
    expect(screen.getByTestId('first-win-signup-modal')).toBeInTheDocument();
    expect(screen.getByTestId('gsi-client-preload')).toBeInTheDocument();
  });

  it('uses the firstWin celebration variant when the hook flags a first win', () => {
    // Regression: the host used to hardcode variant="multiGames", so the
    // hook's isFirstWin was computed but never consumed — first-time winners
    // (the prompt's largest population) got generic copy and no confetti.
    mockUseSignupPrompt.mockReturnValue({
      showSignupModal: true,
      setShowSignupModal: vi.fn(),
      dismissSignupModal: vi.fn(),
      isFirstWin: true,
      frictionVariant: 'soft-sheet',
    });
    render(<SignupPromptHost />);
    expect(screen.getByTestId('first-win-signup-modal')).toHaveAttribute('data-variant', 'firstWin');
  });

  it('keeps the multiGames variant for non-first-win prompts', () => {
    mockUseSignupPrompt.mockReturnValue({
      showSignupModal: true,
      setShowSignupModal: vi.fn(),
      dismissSignupModal: vi.fn(),
      isFirstWin: false,
      frictionVariant: 'soft-sheet',
    });
    render(<SignupPromptHost />);
    expect(screen.getByTestId('first-win-signup-modal')).toHaveAttribute('data-variant', 'multiGames');
  });

  it('disables hook on multiplayer routes (delegated to useMultiplayerSignupNudge)', () => {
    mockUsePathname.mockReturnValue('/he/multiplayer');
    render(<SignupPromptHost />);
    const args = mockUseSignupPrompt.mock.calls[0]?.[0] as { disabled?: boolean };
    expect(args?.disabled).toBe(true);
  });

  it('does not disable hook on non-multiplayer routes', () => {
    mockUsePathname.mockReturnValue('/he/blast');
    render(<SignupPromptHost />);
    const args = mockUseSignupPrompt.mock.calls[0]?.[0] as { disabled?: boolean };
    expect(args?.disabled).toBe(false);
  });

  it('passes auth state through to hook', () => {
    mockUseAuth.mockReturnValue({ isAuthenticated: true, user: { id: 'u1' }, loading: false });
    render(<SignupPromptHost />);
    const args = mockUseSignupPrompt.mock.calls[0]?.[0] as {
      isAuthenticated: boolean;
      hasUser: boolean;
      authLoading: boolean;
    };
    expect(args.isAuthenticated).toBe(true);
    expect(args.hasUser).toBe(true);
    expect(args.authLoading).toBe(false);
  });
});

  it('passes soft-sheet surface by default (friction v1)', () => {
    mockUseSignupPrompt.mockReturnValue({
      showSignupModal: true,
      setShowSignupModal: vi.fn(),
      dismissSignupModal: vi.fn(),
      isFirstWin: true,
      frictionVariant: 'soft-sheet',
    });
    render(<SignupPromptHost />);
    expect(screen.getByTestId('first-win-signup-modal')).toHaveAttribute('data-surface', 'sheet');
  });

  it('passes dialog surface for control holdout', () => {
    mockUseSignupPrompt.mockReturnValue({
      showSignupModal: true,
      setShowSignupModal: vi.fn(),
      dismissSignupModal: vi.fn(),
      isFirstWin: true,
      frictionVariant: 'control',
    });
    render(<SignupPromptHost />);
    expect(screen.getByTestId('first-win-signup-modal')).toHaveAttribute('data-surface', 'dialog');
  });

