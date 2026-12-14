// @vitest-environment happy-dom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { act, render, renderHook } from '@testing-library/react';

type Tier = 'child' | 'adult' | 'unknown';
const s = vi.hoisted(() => ({
  tier: 'adult' as Tier,
  authResolved: true,
  auth: { isAuthenticated: true, profile: { id: 'p1' } as { id: string } | null },
  native: false,
  rewarded: vi.fn(),
  midgame: vi.fn(),
  banner: vi.fn(),
  clearBanner: vi.fn(),
  admobInterstitial: vi.fn(),
}));

vi.mock('@/hooks/useSocialCapabilities', () => ({
  useSocialCapabilities: () => ({ tier: s.tier, authResolved: s.authResolved }),
}));
vi.mock('@/contexts/AuthContext', () => ({ useAuth: () => s.auth }));
vi.mock('@capacitor/core', () => ({
  Capacitor: { isNativePlatform: () => s.native, getPlatform: () => (s.native ? 'android' : 'web') },
}));
vi.mock('@/components/CrazyGamesSDK', () => {
  const value = {
    isLoading: false,
    gameplayStart: vi.fn(),
    gameplayStop: vi.fn(),
    showRewardedAd: s.rewarded,
    requestBanner: s.banner,
    requestResponsiveBanner: s.banner,
    clearBanner: s.clearBanner,
  };
  return { useCrazyGames: () => ({ ...value, isAvailable: !s.native, isOnCrazyGamesPlatform: !s.native }) };
});
vi.mock('@/hooks/useCrazyGamesAds', () => ({ useCrazyGamesAds: () => ({ requestMidgameAd: s.midgame }) }));
vi.mock('@/hooks/useAdMob', () => ({
  useAdMob: () => ({ showInterstitial: s.admobInterstitial, showRewarded: s.rewarded, prepareRewarded: vi.fn() }),
  INTERSTITIAL_MAX_WAIT_MS: 1000,
}));
vi.mock('@/contexts/CoinContext', () => ({
  useCoinContext: () => ({ awardWatchedAd: vi.fn(), rewards: { WATCH_AD: 30 } }),
}));

import { useRewardedAd } from '../useRewardedAd';
import { useInterstitialAd } from '../useInterstitialAd';
import CrazyGamesBanner from '@/components/CrazyGamesBanner';

const players: Array<[string, boolean, () => void]> = [
  ['an adult', true, () => {}],
  ['an undeclared age (settled)', true, () => { s.tier = 'unknown'; }],
  ['a guest of undeclared age', true, () => { s.tier = 'unknown'; s.auth = { isAuthenticated: false, profile: null }; }],
  ['a child', false, () => { s.tier = 'child'; }],
  ['an age still loading with auth', false, () => { s.tier = 'unknown'; s.authResolved = false; }],
  ['a signed-in player whose profile has not arrived', false, () => { s.tier = 'unknown'; s.auth = { isAuthenticated: true, profile: null }; }],
];

// Banners share a module-level 30s cooldown, so each test starts well after the last.
let clock = Date.parse('2026-01-01T00:00:00Z');
beforeEach(() => {
  clock += 600_000;
  vi.useFakeTimers({ now: clock });
  vi.clearAllMocks();
  s.midgame.mockResolvedValue(true);
  Object.assign(s, { tier: 'adult', authResolved: true, native: false, auth: { isAuthenticated: true, profile: { id: 'p1' } } });
});
afterEach(() => vi.useRealTimers());

describe.each(players)('web ads for %s', (_who, allowed, setup) => {
  beforeEach(setup);
  const times = allowed ? 1 : 0;

  it(`rewarded: ${allowed ? 'offered and shown' : 'not offered, and a stray call is refused out loud'}`, () => {
    const onAdError = vi.fn();
    const { result } = renderHook(() => useRewardedAd({ onAdError }));
    expect(result.current.canShowAd).toBe(allowed);
    act(() => result.current.showAd());
    expect(s.rewarded).toHaveBeenCalledTimes(times);
    expect(onAdError).toHaveBeenCalledTimes(allowed ? 0 : 1);
  });

  it(`between games: ${allowed ? 'shown' : 'skipped'}`, async () => {
    const { result } = renderHook(() => useInterstitialAd());
    await act(() => result.current.showInterstitial('round-complete'));
    expect(s.midgame).toHaveBeenCalledTimes(times);
  });

  it(`banner: ${allowed ? 'requested' : 'not rendered or requested'}`, () => {
    const { container } = render(<CrazyGamesBanner />);
    act(() => { vi.advanceTimersByTime(60_000); });
    expect(s.banner).toHaveBeenCalledTimes(times);
    expect(container.childElementCount).toBe(times);
  });
});

it('a player who turns out to be a child loses the banner already on screen', () => {
  const { container, rerender } = render(<CrazyGamesBanner />);
  act(() => { vi.advanceTimersByTime(60_000); });
  expect(s.banner).toHaveBeenCalledTimes(1);
  s.tier = 'child';
  // memo'd component: a new prop stands in for the context update that re-renders it in the app.
  rerender(<CrazyGamesBanner className="x" />);
  expect(s.clearBanner).toHaveBeenCalled();
  expect(container.childElementCount).toBe(0);
});

it('an ad skipped while the age loads can still show once it is known', async () => {
  s.authResolved = false;
  const { result, rerender } = renderHook(() => useInterstitialAd());
  await act(() => result.current.showInterstitial('round-complete'));
  s.authResolved = true;
  rerender();
  await act(() => result.current.showInterstitial('round-complete'));
  expect(s.midgame).toHaveBeenCalledTimes(1);
});

describe('native', () => {
  beforeEach(() => { s.native = true; });

  it('while the age loads nothing changes here: AdMobContext does the waiting', async () => {
    s.authResolved = false;
    const rewarded = renderHook(() => useRewardedAd());
    expect(rewarded.result.current.canShowAd).toBe(true);
    const { result } = renderHook(() => useInterstitialAd());
    await act(() => result.current.showInterstitial('round-complete'));
    expect(s.admobInterstitial).toHaveBeenCalledTimes(1);
  });

  it('a child is not offered a rewarded ad', () => {
    s.tier = 'child';
    expect(renderHook(() => useRewardedAd()).result.current.canShowAd).toBe(false);
  });
});
