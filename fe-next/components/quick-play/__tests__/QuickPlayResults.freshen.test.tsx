import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { act, render, screen } from '@testing-library/react';
import { QuickPlayResults, COIN_LAUNCH_MS } from '../QuickPlayResults';
import { isQuickResultsOnScreen } from '@/lib/quickPlay/resultsCalm';
import type { QuickRoundResult, QuickSubmitOutcome } from '../types';

const auth = vi.hoisted(() => ({ user: null as null | { id: string }, profile: null as null | Record<string, unknown> }));
const guestAvatar = vi.hoisted(() => ({ face: 'guest-face' }));

vi.mock('../useTodayPlan', () => ({
  // Day already cleared: these tests cover the screen without today's plan.
  useTodayPlan: () => ({ plan: { steps: [], requiredDone: 2, requiredTotal: 2, next: null }, streak: 0 }),
}));
vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({ t: (k: string) => k, language: 'en' }),
}));
vi.mock('@/contexts/AuthContext', () => ({ useAuth: () => auth }));
vi.mock('@/utils/haptics/HapticsManager', () => ({ haptics: { success: vi.fn() } }));
vi.mock('@/components/daily/RivalCompareCard', () => ({ default: () => null }));
vi.mock('@/hooks/useReducedMotion', () => ({ __esModule: true, default: vi.fn(() => false), useReducedMotion: vi.fn(() => false) }));
const coinFx = vi.hoisted(() => ({ emit: vi.fn() }));
vi.mock('@/utils/coinEarnedFx', async (orig) => ({
  ...(await orig<typeof import('@/utils/coinEarnedFx')>()),
  emitCoinEarned: coinFx.emit,
}));
vi.mock('@/utils/profileStorage', () => ({ getOrCreateStoredCustomAvatar: () => guestAvatar }));
vi.mock('@/lib/quickPlay/guestProgress', async (orig) => ({
  ...(await orig<typeof import('@/lib/quickPlay/guestProgress')>()),
  getGuestProgress: () => ({ coinsPending: 300 }),
}));
vi.mock('@/components/Avatar', () => ({
  default: ({ customAvatar, userId, mood }: { customAvatar?: { face?: string }; userId?: string; mood?: string }) => (
    <span data-testid="avatar" data-face={customAvatar?.face ?? ''} data-seed={userId ?? ''} data-mood={mood ?? 'idle'} />
  ),
}));

const result: QuickRoundResult = {
  mode: 'wheel-rush',
  seed: 's-2',
  score: 900,
  perfectScore: 1000,
  scorePct: 90,
  wordsFound: 9,
  totalWords: 12,
  durationMs: 60000,
};

const outcome: QuickSubmitOutcome = {
  scorePct: 90,
  coins: 120,
  xp: 80,
  percentileToday: 95,
  history: [90, 40, 30],
  totalPoints: 1200,
};

function renderResults(over: Partial<QuickRoundResult> = {}, out: Partial<QuickSubmitOutcome> = {}, isGuest = true) {
  return render(
    <QuickPlayResults
      result={{ ...result, ...over }}
      outcome={{ ...outcome, ...out }}
      rival={null}
      isGuest={isGuest}
      onNextRound={() => undefined}
      onChallenge={() => undefined}
    />
  );
}

describe('QuickPlayResults freshen', () => {
  beforeEach(() => {
    coinFx.emit.mockReset();
    auth.user = null;
    auth.profile = null;
    vi.stubGlobal('fetch', vi.fn(() => Promise.resolve({ ok: true, json: async () => ({ entries: [] }) })));
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("puts a guest's own stored avatar front and center", () => {
    renderResults();
    const hero = screen.getByTestId('quick-hero-avatar');
    expect(hero.querySelector('[data-testid="avatar"]')).toHaveAttribute('data-face', 'guest-face');
  });

  it('the avatar reacts as the round lands: a grin, then star eyes with a hop as the last stat and coins arrive', () => {
    vi.useFakeTimers();
    renderResults();
    const avatar = () => screen.getByTestId('quick-hero-avatar').querySelector('[data-testid="avatar"]');
    expect(avatar()).toHaveAttribute('data-mood', 'idle');
    act(() => {
      vi.advanceTimersByTime(600);
    });
    expect(avatar()).toHaveAttribute('data-mood', 'correct');
    expect(screen.queryByTestId('quick-hero-hop')).toBeNull();
    act(() => {
      vi.advanceTimersByTime(1200);
    });
    expect(avatar()).toHaveAttribute('data-mood', 'win');
    expect(screen.getByTestId('quick-hero-hop')).toBeTruthy();
    act(() => {
      vi.advanceTimersByTime(8000);
    });
    expect(avatar()).toHaveAttribute('data-mood', 'win');
  });

  it('a wordless round keeps the avatar calm: no cheer, no hop', () => {
    vi.useFakeTimers();
    renderResults({ wordsFound: 0, score: 0, scorePct: 0 }, { coins: 0 });
    act(() => {
      vi.advanceTimersByTime(3000);
    });
    expect(screen.getByTestId('quick-hero-avatar').querySelector('[data-testid="avatar"]')).toHaveAttribute('data-mood', 'idle');
    expect(screen.queryByTestId('quick-hero-hop')).toBeNull();
  });

  it("puts a signed-in player's profile avatar front and center", () => {
    auth.user = { id: 'u-1' };
    auth.profile = { username: 'ohad', avatar_config: { face: 'mine' }, total_coins: 50 };
    renderResults({}, {}, false);
    const avatar = screen.getByTestId('quick-hero-avatar').querySelector('[data-testid="avatar"]');
    expect(avatar).toHaveAttribute('data-face', 'mine');
    expect(avatar).toHaveAttribute('data-seed', 'u-1');
  });

  it('turns the light rays behind the hero and plays a small confetti puff', () => {
    renderResults();
    expect(screen.getByTestId('quick-results-rays')).toHaveAttribute('data-spinning', 'true');
    expect(screen.getByTestId('quick-confetti')).toBeInTheDocument();
    expect(screen.getByTestId('quick-results-sparkles')).toBeInTheDocument();
  });

  it('keeps the confetti for rounds that found something', () => {
    renderResults({ scorePct: 0, score: 0, wordsFound: 0 }, { scorePct: 0, coins: 10 });
    expect(screen.queryByTestId('quick-confetti')).toBeNull();
  });

  it("flies the earned coins from the reward chip into the one shared wallet, which rolls once they land", () => {
    vi.useFakeTimers();
    renderResults();
    const wallet = screen.getByTestId('quick-wallet');
    expect(wallet).toHaveAttribute('data-from', '180');
    expect(wallet).toHaveAttribute('data-to', '300');
    const counter = wallet.querySelector('[data-coin-counter="true"]');
    expect(counter).not.toBeNull();
    expect(screen.getByTestId('coin-counter-value')).toHaveTextContent('180');
    expect(coinFx.emit).not.toHaveBeenCalled();
    act(() => {
      vi.advanceTimersByTime(COIN_LAUNCH_MS);
    });
    expect(coinFx.emit).toHaveBeenCalledTimes(1);
    expect(coinFx.emit).toHaveBeenCalledWith(
      120,
      expect.objectContaining({ x: expect.any(Number), y: expect.any(Number) }),
      expect.objectContaining({ inline: true })
    );
    expect(screen.getByTestId('coin-counter-value')).toHaveTextContent('300');
  });

  it('draws the wallet digits at a weight the display font really has, so synthetic bold never clips them', () => {
    renderResults();
    expect(screen.getByTestId('quick-wallet').className).toContain('[&_[data-strip]]:font-bold');
  });

  it("adds the earned coins on top of a signed-in player's balance", () => {
    auth.user = { id: 'u-1' };
    auth.profile = { username: 'ohad', total_coins: 50 };
    renderResults({}, {}, false);
    const wallet = screen.getByTestId('quick-wallet');
    expect(wallet).toHaveAttribute('data-from', '50');
    expect(wallet).toHaveAttribute('data-to', '170');
  });

  it('flies no coins on a round that earned none', () => {
    vi.useFakeTimers();
    renderResults({}, { coins: 0 });
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(coinFx.emit).not.toHaveBeenCalled();
  });

  it('pins one primary action outside the scrolling details', () => {
    renderResults();
    const bar = screen.getByTestId('quick-results-cta-bar');
    expect(bar).toContainElement(screen.getByTestId('quick-results-next'));
    expect(screen.getByTestId('quick-results-scroll')).not.toContainElement(bar);
    // Mode chips wear their mode's colour (Classic is lime); the action row has one filled button.
    const actionButtons = [...bar.querySelectorAll('button.bg-neo-lime')].filter(
      (b) => !screen.getByTestId('quick-next-mode-picker').contains(b)
    );
    expect(actionButtons).toHaveLength(1);
  });

  it('fades the details peeking under the pinned action instead of clipping them', () => {
    renderResults();
    const fade = screen.getByTestId('quick-results-cta-fade');
    expect(screen.getByTestId('quick-results-cta-bar')).toContainElement(fade);
    expect(fade).toHaveAttribute('aria-hidden', 'true');
    expect(fade.className).toContain('pointer-events-none');
  });

  it('caps the screen at the viewport so the pinned action stays on screen on desktop', () => {
    renderResults();
    expect(screen.getByTestId('quick-play-results').className).toContain('max-h-[100dvh]');
  });

  it('hides the floating feedback launcher while the results are up, so it never sits on the pinned buttons', () => {
    const { unmount } = renderResults();
    expect(document.body.classList.contains('quick-results-open')).toBe(true);
    unmount();
    expect(document.body.classList.contains('quick-results-open')).toBe(false);
  });

  it('keeps the primary action clear of the app tab bar', () => {
    renderResults();
    expect(screen.getByTestId('quick-results-cta-bar').className).toContain('var(--bottom-nav-height');
  });

  // Owner ask (Nov 7): the next-round modes stay on screen, never under the ad.
  it('pins the next-round mode picker in the bar with the primary button, not in the scrolling details', () => {
    renderResults();
    const bar = screen.getByTestId('quick-results-cta-bar');
    expect(bar).toContainElement(screen.getByTestId('quick-next-mode-picker'));
    expect(screen.getByTestId('quick-results-scroll')).not.toContainElement(screen.getByTestId('quick-next-mode-picker'));
    expect(screen.getByTestId('quick-results-details')).toContainElement(screen.getByTestId('quick-rank-bar'));
  });

  it('Given a 360px phone, Then the details grid column can shrink to the screen instead of growing to its widest child', () => {
    renderResults();
    expect(screen.getByTestId('quick-results-details').className).toContain('grid-cols-[minmax(0,1fr)]');
  });

  it('lifts the pinned bar above the native ad band as well as the tab bar', () => {
    renderResults();
    expect(screen.getByTestId('quick-results-cta-bar').className).toContain('var(--admob-banner-height');
  });

  it('gives the hero the whole first screen and leaves the details below the fold', () => {
    renderResults();
    const stage = screen.getByTestId('quick-results-stage');
    expect(stage.className).toContain('min-h-[calc(100dvh-var(--bottom-nav-height');
    expect(stage).toContainElement(screen.getByTestId('quick-hero-card'));
    expect(stage).toContainElement(screen.getByTestId('quick-wallet'));
    expect(stage).not.toContainElement(screen.getByTestId('quick-results-details'));
  });

  it('keeps the plus sign in front of the earned amounts in Hebrew', () => {
    renderResults();
    for (const id of ['results-reward-coins', 'results-reward-xp']) {
      const amount = screen.getByTestId(id).querySelector('[dir="ltr"]');
      expect(amount?.textContent).toMatch(/^\+\d+$/);
    }
  });

  it('holds the signup nudge through the celebration, then lets it through', () => {
    vi.useFakeTimers();
    const { unmount } = renderResults();
    expect(isQuickResultsOnScreen()).toBe(true);
    act(() => vi.advanceTimersByTime(5500));
    expect(isQuickResultsOnScreen()).toBe(true);
    act(() => vi.advanceTimersByTime(1000));
    expect(isQuickResultsOnScreen()).toBe(false);
    unmount();
  });
});
