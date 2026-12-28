/**
 * HomePageClient — a room invite goes straight to the room, for new users too.
 *
 * LandingView replaces the route with /multiplayer?room= on mount. PageClient
 * used to open OnboardingFlow in the same moment, so an invited friend saw the
 * language step flash for half a second before the room, and every invite was
 * counted as an onboarding started and never completed. The invite must stay
 * saved, and the page must show the connecting spinner while the route changes.
 */
import React from 'react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import HomePageClient from '@/app/[locale]/PageClient';

const pushMock = vi.fn();
const replaceMock = vi.fn();

vi.mock('@/components/landing', () => ({
  LandingView: () => <div data-testid="landing-view" />,
}));

vi.mock('next/dynamic', () => ({
  default: () => {
    const Stub = ({ onComplete }: { onComplete: () => void }) => (
      <div data-testid="onboarding-flow">
        <button data-testid="onboarding-complete" onClick={onComplete}>done</button>
      </div>
    );
    return Stub;
  },
}));

vi.mock('next/navigation', () => ({
  usePathname: () => '/en',
  useRouter: () => ({ push: pushMock, replace: replaceMock }),
}));

vi.mock('@/components/CrazyGamesSDK', () => ({
  detectCrazyGamesSync: () => false,
}));

// Avoid PostHog network calls. PageClient also fires trackGrowthEvent
// ('landing_view') from a mount effect, so the mock must expose it too —
// otherwise the mounted component throws "No trackGrowthEvent export".
vi.mock('@/utils/growthTracking', () => ({
  trackInviteLanded: vi.fn(),
  trackInviteRedirectFired: vi.fn(),
  trackGrowthEvent: vi.fn(),
  trackOnboardingOpenRequested: vi.fn(),
}));

describe('HomePageClient room invite', () => {
  beforeEach(() => {
    pushMock.mockClear();
    replaceMock.mockClear();
    localStorage.clear();
    sessionStorage.clear();
    Object.defineProperty(window, 'location', {
      value: { search: '?room=ABC123&host=Alice', pathname: '/en', origin: 'http://localhost' },
      writable: true,
    });
  });

  it('shows the connecting spinner, not onboarding, to a new user with a room invite', () => {
    render(<HomePageClient />);
    expect(screen.queryByTestId('onboarding-flow')).not.toBeInTheDocument();
    expect(screen.getByText(/connectingToRoom|Connecting/)).toBeInTheDocument();
  });

  it('covers the landing page instead of removing it, so the page does not jump', () => {
    render(<HomePageClient />);
    expect(screen.getByTestId('landing-view')).toBeInTheDocument();
    expect(screen.getByTestId('arrival-cover')).toHaveClass('fixed', 'inset-0', 'bg-neo-navy');
  });

  it('keeps the invite saved for the pages after it', () => {
    render(<HomePageClient />);
    expect(sessionStorage.getItem('lexiclash_pending_room_invite')).toContain('ABC123');
  });

  it('redirects a returning user to the room', () => {
    localStorage.setItem('lexiclash_onboarding_completed', 'true');
    render(<HomePageClient />);
    expect(screen.queryByTestId('onboarding-flow')).not.toBeInTheDocument();
    expect(replaceMock).toHaveBeenCalledWith(expect.stringContaining('/multiplayer?room=ABC123'));
  });
});
