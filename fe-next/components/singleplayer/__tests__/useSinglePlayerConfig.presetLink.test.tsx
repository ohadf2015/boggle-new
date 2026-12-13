import { renderHook, act } from '@testing-library/react';

const mockPreset = { current: 'earthquake' };
const mockRouterReplace = vi.fn();
const mockRouterPush = vi.fn();
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockRouterPush, replace: mockRouterReplace, prefetch: vi.fn() }),
  useSearchParams: () => ({ get: (key: string) => (key === 'preset' ? mockPreset.current : null) }),
}));
vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({ t: (k: string) => k, language: 'en', dir: 'ltr' }),
}));
vi.mock('@/contexts/MusicContext', () => ({
  useMusic: () => ({ unlockAudio: vi.fn(), stopMusic: vi.fn() }),
}));
vi.mock('@/contexts/AuthContext', () => ({
  useAuth: () => ({ isAuthenticated: false, profile: null }),
}));
vi.mock('@/utils/onboardingStorage', () => ({
  hasCompletedOnboarding: () => true,
  markOnboardingComplete: vi.fn(),
  hasPlayedBotsGame: () => false,
}));
vi.mock('@/utils/contextualGuidanceStorage', () => ({
  shouldShowGuidance: () => false,
  markGuidanceShown: vi.fn(),
}));
vi.mock('@/utils/posthogEngagement', () => ({
  trackReplayClicked: vi.fn(),
  trackNextGameStarted: vi.fn(),
}));
vi.mock('@/lib/analytics/lazyPosthog', () => ({ default: { capture: vi.fn() } }));
vi.mock('@/lib/retention/firstWin', () => ({ isFirstSessionPlayer: () => false }));

import { useSinglePlayerConfig } from '../useSinglePlayerConfig';
import { useSearchParams } from 'next/navigation';

describe('useSinglePlayerConfig — ?preset= link', () => {
  it('Given /singleplayer?preset=earthquake, When the page opens, Then the first board is the 7x7 Earthquake game, not the default', () => {
    const { result } = renderHook(() => useSinglePlayerConfig({ searchParams: useSearchParams() }));
    expect(result.current.phase).toBe('playing');
    expect(result.current.gameState.difficulty).toBe('HARD');
    expect(result.current.gameState.timerSeconds).toBe(180);
    expect(result.current.gameState.earthquake).toBe(true);
    expect(mockRouterReplace).not.toHaveBeenCalled();
  });

  it('Given /singleplayer?preset=bots, When the round ends, Then the results screen stays up instead of a new game starting by itself', () => {
    mockPreset.current = 'bots';
    const { result } = renderHook(() => useSinglePlayerConfig({ searchParams: useSearchParams() }));
    expect(result.current.gameState.mode).toBe('solo-bots');
    expect(result.current.gameState.difficulty).toBe('EASY');
    act(() => result.current.setPhase('results'));
    expect(result.current.phase).toBe('results');
    mockPreset.current = 'earthquake';
  });
});
