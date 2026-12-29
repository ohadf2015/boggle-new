import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { SIGNUP_PROMPT_ACTIVE_EVENT, emitSignupPromptActive } from '@/lib/auth/signupPromptCoordination';

const reduced = vi.hoisted(() => ({ value: false }));
vi.mock('@/hooks/usePrefersReducedMotion', () => ({ usePrefersReducedMotion: () => reduced.value }));
vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({
    t: (key: string, p?: Record<string, unknown>) => (p ? `${key}:${JSON.stringify(p)}` : key),
    language: 'en',
    dir: 'ltr',
  }),
}));
const tracking = vi.hoisted(() => ({
  trackGrowthEvent: vi.fn(),
  trackSignupPromptClicked: vi.fn(),
  latchSignupSource: vi.fn(),
}));
vi.mock('@/utils/growthTracking', () => tracking);
const native = vi.hoisted(() => ({ value: false }));
const cg = vi.hoisted(() => ({ value: false }));
vi.mock('@/components/CrazyGamesSDK', () => ({ useCrazyGames: () => ({ isOnCrazyGamesPlatform: cg.value }) }));
vi.mock('@/utils/platform', () => ({ isNative: () => native.value }));
vi.mock('@/components/avatar/art/PartThumb', () => ({ PartThumb: () => <svg data-testid="part-thumb" /> }));
vi.mock('@/components/auth/GoogleSignInButton', () => ({
  default: ({ analyticsSource, onIntent }: { analyticsSource?: string; onIntent?: () => void }) => <button type="button" data-testid="google-btn" data-source={analyticsSource} onClick={onIntent} />,
}));
vi.mock('@/components/auth/AuthModal', () => ({
  default: ({ isOpen, initialMode }: { isOpen: boolean; initialMode?: string }) =>
    isOpen ? <div data-testid="auth-modal" data-mode={initialMode} /> : null,
}));
vi.mock('next/dynamic', () => ({
  default: () => (props: { isOpen: boolean; initialMode?: string }) =>
    props.isOpen ? <div data-testid="auth-modal" data-mode={props.initialMode} /> : null,
}));

import { GuestSaveCard, GUEST_SAVE_SESSION_KEY } from '../GuestSaveCard';

describe('GuestSaveCard', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    reduced.value = false;
    native.value = false;
    vi.stubEnv('NEXT_PUBLIC_GOOGLE_WEB_CLIENT_ID', 'cid');
    Object.values(tracking).forEach((f) => f.mockClear());
    sessionStorage.clear();
    localStorage.clear();
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllEnvs();
  });

  it('Given a guest with XP, Then it shows the keep-XP headline, the meter, the next unlock and the inline Google button', () => {
    render(<GuestSaveCard gained={35} />);
    expect(screen.getByTestId('next-unlock-guest')).toHaveTextContent('progression.xp.signInToKeep:{"xp":"35"}');
    expect(screen.getByTestId('xp-moment-not-saved')).toBeInTheDocument();
    expect(screen.getByTestId('locked-unlock-thumb')).toBeInTheDocument();
    expect(screen.getByTestId('rarity-chip')).toBeInTheDocument();
    expect(screen.getByTestId('google-btn')).toHaveAttribute('data-source', 'results_card');
  });

  it('Given no XP, Then it shows the unlock headline and no meter', () => {
    render(<GuestSaveCard gained={0} />);
    expect(screen.getByTestId('next-unlock-guest')).toHaveTextContent('progression.unlock.signInToUnlock');
    expect(screen.queryByTestId('xp-moment')).toBeNull();
  });

  it('When the secondary button is tapped, Then the click is attributed and AuthModal opens in signup mode', () => {
    render(<GuestSaveCard gained={10} />);
    fireEvent.click(screen.getByTestId('guest-save-more-ways'));
    expect(tracking.trackSignupPromptClicked).toHaveBeenCalledWith('results_card');
    expect(tracking.latchSignupSource).toHaveBeenCalledWith('results_card');
    expect(screen.getByTestId('auth-modal')).toHaveAttribute('data-mode', 'signup');
  });

  it('Given motion allowed, Then the card holds in place, enters after the hero settles and reports one impression', () => {
    render(<GuestSaveCard gained={10} />);
    const card = screen.getByTestId('next-unlock-guest');
    expect(card).toHaveAttribute('data-entered', 'false');
    expect(card.className).toContain('invisible');
    expect(tracking.trackGrowthEvent).not.toHaveBeenCalled();
    act(() => { vi.advanceTimersByTime(700); });
    expect(card).toHaveAttribute('data-entered', 'true');
    expect(card.className).not.toContain('invisible');
    expect(screen.getByTestId('guest-save-thumb').className).toContain('quick-node-float');
    expect(tracking.trackGrowthEvent).toHaveBeenCalledTimes(1);
    expect(tracking.trackGrowthEvent).toHaveBeenCalledWith('signup_prompt_shown', expect.objectContaining({ source: 'results_card' }));
  });

  it('Given reduced motion, Then the card is on screen at once with no idle bob or hover lift', () => {
    reduced.value = true;
    render(<GuestSaveCard gained={10} />);
    const card = screen.getByTestId('next-unlock-guest');
    expect(card).toHaveAttribute('data-entered', 'true');
    expect(card.className).not.toContain('hover:-translate-y');
    expect(screen.getByTestId('guest-save-thumb').className).not.toContain('quick-node-float');
  });

  it('Given the post-game sheet opens, Then the card goes quiet (no idle bob)', () => {
    render(<GuestSaveCard gained={10} />);
    act(() => { vi.advanceTimersByTime(700); });
    act(() => { window.dispatchEvent(new CustomEvent(SIGNUP_PROMPT_ACTIVE_EVENT, { detail: { active: true } })); });
    expect(screen.getByTestId('next-unlock-guest')).toHaveAttribute('data-quiet', 'true');
    expect(screen.getByTestId('guest-save-thumb').className).not.toContain('quick-node-float');
    act(() => { window.dispatchEvent(new CustomEvent(SIGNUP_PROMPT_ACTIVE_EVENT, { detail: { active: false } })); });
    expect(screen.getByTestId('next-unlock-guest')).toHaveAttribute('data-quiet', 'false');
  });

  it('Given the sheet was already open before the card mounted, Then the card starts quiet', () => {
    emitSignupPromptActive(true);
    render(<GuestSaveCard gained={10} />);
    expect(screen.getByTestId('next-unlock-guest')).toHaveAttribute('data-quiet', 'true');
    emitSignupPromptActive(false);
  });

  it('Given CrazyGames (no outside sign-in allowed), Then no card renders', () => {
    cg.value = true;
    const { container } = render(<GuestSaveCard gained={10} />);
    expect(container.firstChild).toBeNull();
    cg.value = false;
  });

  it('Given no inline Google (native app), Then "more ways" becomes the primary button', () => {
    native.value = true;
    render(<GuestSaveCard gained={10} />);
    expect(screen.queryByTestId('google-btn')).toBeNull();
    expect(screen.getByTestId('guest-save-more-ways')).toHaveAttribute('data-primary', 'true');
  });

  it('Given a screen whose primary is elsewhere (daily results), Then "more ways" is a full-width secondary button, never lime', () => {
    native.value = true;
    render(<GuestSaveCard gained={10} secondary />);
    const btn = screen.getByTestId('guest-save-more-ways');
    expect(btn).toHaveAttribute('data-primary', 'false');
    expect(btn.className).not.toContain('bg-neo-lime');
    expect(btn.className).toContain('w-full');
    native.value = false;
  });

  it('Given a short offer and its own placement, Then only the offer shows and every event carries that placement', () => {
    reduced.value = true;
    const onIntent = vi.fn();
    render(<GuestSaveCard gained={35} source="daily_results" offer={{ title: 'Keep it', body: 'Anywhere' }} onIntent={onIntent} />);
    const card = screen.getByTestId('next-unlock-guest');
    expect(card).toHaveTextContent('Keep it');
    expect(card).toHaveTextContent('Anywhere');
    expect(card).not.toHaveTextContent('signInToKeep');
    expect(screen.queryByTestId('guest-save-thumb')).toBeNull();
    expect(screen.queryByTestId('xp-moment-not-saved')).toBeNull();
    expect(tracking.trackGrowthEvent).toHaveBeenCalledWith('signup_prompt_shown', { source: 'daily_results', surface: 'daily_results', trigger: 'daily_results' });
    fireEvent.click(screen.getByTestId('google-btn'));
    expect(screen.getByTestId('google-btn')).toHaveAttribute('data-source', 'daily_results');
    expect(onIntent).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByTestId('guest-save-more-ways'));
    expect(onIntent).toHaveBeenCalledTimes(2);
    expect(tracking.trackSignupPromptClicked).toHaveBeenCalledWith('daily_results');
    expect(tracking.latchSignupSource).toHaveBeenCalledWith('daily_results');
  });

  describe('frequency cap', () => {
    const shownOnGames = (games: number) => {
      const shown: number[] = [];
      for (let game = 1; game <= games; game++) {
        const { unmount } = render(<GuestSaveCard gained={10} />);
        if (screen.queryByTestId('next-unlock-guest')) shown.push(game);
        unmount();
      }
      return shown;
    };

    it('Given a new session, Then the card shows on the first results screen and then every 5th game', () => {
      expect(shownOnGames(11)).toEqual([1, 6, 11]);
    });

    it('Given a new session after a hidden streak, Then the first results screen shows the card again', () => {
      shownOnGames(3);
      sessionStorage.removeItem(GUEST_SAVE_SESSION_KEY);
      expect(shownOnGames(2)).toEqual([1]);
    });

    it('Given a hidden results screen, Then no impression is tracked', () => {
      shownOnGames(2);
      expect(tracking.trackGrowthEvent).toHaveBeenCalledTimes(0);
      reduced.value = true;
      shownOnGames(1);
      expect(tracking.trackGrowthEvent).toHaveBeenCalledTimes(0);
    });

    it('Given storage throws, Then the card still shows', () => {
      const blocked = { getItem: () => { throw new Error('blocked'); }, setItem: () => { throw new Error('blocked'); } };
      vi.stubGlobal('sessionStorage', blocked);
      vi.stubGlobal('localStorage', blocked);
      expect(shownOnGames(2)).toEqual([1, 2]);
      vi.unstubAllGlobals();
    });
  });
});
