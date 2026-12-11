/**
 * Word Tower left the daily challenge (owner's call, 2026-12): the hub shows
 * Word Wheel, Word Hunt and Connections only, and a Word Tower daily climb on
 * this device neither shows on the map nor counts toward the day.
 */

import React from 'react';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { DailyChallengeLanding } from '../DailyChallengeLanding';
import { LanguageProvider } from '@/contexts/LanguageContext';
import { AuthProvider } from '@/contexts/AuthProvider';
import { dailyBestKey } from '@/lib/wordTower/dailyBest';
import { utcDateKey } from '@/lib/wordTower/dailySeed';

const mockPush = vi.fn();

vi.mock('next/navigation', async () => {
  const actual = await vi.importActual<typeof import('next/navigation')>('next/navigation');
  return {
    ...actual,
    useRouter: () => ({ push: mockPush, replace: vi.fn(), prefetch: vi.fn() }),
    usePathname: () => '/en/daily',
    useSearchParams: () => new URLSearchParams(''),
  };
});

vi.mock('@/utils/dailyChallenge/storage', () => ({
  hasPlayedToday: vi.fn(() => false),
  getWordHuntStatusToday: vi.fn(() => null),
  hasPlayedWordWheelToday: vi.fn(() => false),
}));

vi.mock('@/utils/guestManager', async (orig) => ({ ...(await orig<object>()),
  getGuestFingerprint: vi.fn(() => 'test-fingerprint'),
}));

vi.mock('@/utils/dailyChallenge', () => ({
  getSecondsUntilNextDaily: vi.fn(() => 3600),
  formatCountdown: vi.fn(() => '01:00:00'),
}));

vi.mock('@/hooks/useTiltEffect', () => ({
  useTiltEffect: () => ({
    ref: { current: null },
    style: {},
    handlers: {
      onMouseEnter: vi.fn(), onMouseLeave: vi.fn(), onMouseMove: vi.fn(),
      onTouchStart: vi.fn(), onTouchMove: vi.fn(), onTouchEnd: vi.fn(),
    },
  }),
}));

vi.mock('@/hooks/useDevicePerformance', () => ({
  useDevicePerformance: () => ({ enableComplexAnimations: true, prefersReducedMotion: false }),
}));

vi.mock('framer-motion', () => ({
  ...vi.importActual('framer-motion'),
  m: {
    div: ({ children, className, style, animate, initial, ...props }: React.ComponentProps<'div'> & { animate?: unknown; initial?: unknown }) => (
      <div className={className} style={style} {...props}>{children}</div>
    ),
    span: ({ children, className, ...props }: React.ComponentProps<'span'>) => (
      <span className={className} {...props}>{children}</span>
    ),
    button: ({ children, ...props }: React.ComponentProps<'button'>) => <button {...props}>{children}</button>,
    a: ({ children, className, style, animate, initial, transition, ...props }: React.ComponentProps<'a'> & { animate?: unknown; initial?: unknown; transition?: unknown }) => (
      <a className={className} style={style} {...props}>{children}</a>
    ),
    path: ({ d, ...props }: React.SVGProps<SVGPathElement>) => <path d={d} {...props} />,
  },
  AnimatePresence: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  useReducedMotion: () => false,
}));

const mockFetch = vi.fn();
global.fetch = mockFetch;

function renderHub() {
  return render(
    <AuthProvider>
      <LanguageProvider initialLanguage="en">
        <DailyChallengeLanding
          onSelectWordHunt={vi.fn()}
          onSelectWordWheel={vi.fn()}
          currentLanguage="en"
        />
      </LanguageProvider>
    </AuthProvider>,
  );
}

describe('DailyChallengeLanding — Word Tower is not part of the daily challenge', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    mockFetch.mockImplementation(() => Promise.resolve({ ok: true, json: () => Promise.resolve({ data: [] }) }));
  });

  it('shows no Word Tower stop, card or row on the hub', async () => {
    renderHub();
    await screen.findByTestId('secondary-modes');
    expect(screen.queryByTestId('quest-card-word-tower')).not.toBeInTheDocument();
    expect(screen.queryByTestId('compact-row-cyan')).not.toBeInTheDocument();
    expect(document.querySelector('[data-stop="word-tower"]')).toBeNull();
    const stops = screen.getAllByTestId('world-stop').map((s) => s.getAttribute('data-stop'));
    expect(stops).toEqual(['word-wheel', 'word-hunt', 'connections', 'prize']);
  });

  it('given a Word Tower daily climb on this device, then the day still opens on Word Wheel', async () => {
    localStorage.setItem(dailyBestKey(utcDateKey()), '42');
    renderHub();
    const primary = await screen.findByTestId('quest-card-word-wheel');
    expect(primary).toBeInTheDocument();
  });

  it('keeps the progress bar on the two required games', async () => {
    renderHub();
    await waitFor(() => {
      const bar = screen.getByTestId('xp-progress-bar');
      expect(bar).toHaveAttribute('aria-valuemax', '2');
    });
  });

  it('renders Connections as a public quest (no BETA tag)', async () => {
    renderHub();
    await waitFor(() => {
      const heroCard = screen.queryByTestId('quest-card-connections');
      const compactRow = screen.queryByTestId('compact-row-purple');
      expect(heroCard || compactRow).toBeInTheDocument();
    });
    expect(screen.queryByTestId('daily-quest-card-connections')).not.toBeInTheDocument();
  });
});
