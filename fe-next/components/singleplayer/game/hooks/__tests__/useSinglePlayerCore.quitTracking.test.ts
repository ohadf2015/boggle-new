// @vitest-environment happy-dom
/**
 * Quit-attempt tracking: handleQuitRequest must emit game_abandon_attempted
 * for non-practice modes so PostHog can measure intentional mid-game quits
 * (distinct from passive pagehide-based game_abandoned events).
 */
import { renderHook, act } from '@testing-library/react';
import { vi, describe, it, expect, beforeEach } from 'vitest';

const mockTrackGrowthEvent = vi.fn();
const comboMilestone = vi.hoisted(() => ({ run: (_level: number) => {} }));
const signedIn = vi.hoisted(() => ({ user: null as { id: string } | null }));
vi.mock('@/contexts/AuthContext', () => ({ useAuth: () => signedIn }));
vi.mock('@/utils/growthTracking', () => ({
  trackGrowthEvent: (...args: unknown[]) => mockTrackGrowthEvent(...args),
  trackGameStart: vi.fn(),
  trackGameEnd: vi.fn(),
  trackDeadTime: vi.fn(),
  markFirstGameActivation: vi.fn(),
}));

vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({ t: (k: string) => k, language: 'en' }),
}));
vi.mock('@/contexts/AccessibilityContext', () => ({
  useCosyMode: () => false,
  useSuppressTimerUrgency: () => false,
}));
vi.mock('@/contexts/SoundEffectsContext', () => ({
  useSoundEffects: () => ({ playSound: vi.fn(), stopSound: vi.fn(), playWordFound: vi.fn(), playWordError: vi.fn(), playCountdownBeep: vi.fn(), stopAllMusic: vi.fn(), setGameActive: vi.fn() }),
}));
vi.mock('@/hooks/useGameMusic', () => ({ useGameMusic: () => ({ startMusic: vi.fn(), stopMusic: vi.fn() }) }));
vi.mock('@/hooks/useEarthquakeFireRound', () => ({ useEarthquakeFireRound: () => ({ fireRoundActive: false, fireRoundRemaining: 0, earthquakeState: null, startFireRound: vi.fn() }) }));
vi.mock('@/hooks/useComboSystem', () => ({ useComboSystem: (o: { onComboMilestone: (n: number) => void }) => { comboMilestone.run = o.onComboMilestone; return ({ combo: { comboLevel: 0, comboTimeRemaining: 0, isDangerState: false, maxCombo: 0 }, comboCoinReward: null, recordComboWord: vi.fn(), resetCombo: vi.fn(), handleCoinAnimationComplete: vi.fn() }); } }));
vi.mock('@/hooks/useDevicePerformance', () => ({ useDevicePerformance: () => ({ tier: 'high' }) }));
vi.mock('@/hooks/useGameTimer', () => ({ useGameTimer: () => ({ timer: { remainingTime: 120 }, startTimer: vi.fn(), pauseTimer: vi.fn(), resumeTimer: vi.fn() }) }));
vi.mock('@/hooks/useWordPace', () => ({ useWordPace: () => ({ recordWord: vi.fn(), pace: 0 }) }));
vi.mock('@/hooks/useAutoScrollOnGameStart', () => ({ useAutoScrollOnGameStart: vi.fn() }));
vi.mock('@/hooks/useDesktopLayout', () => ({ useDesktopLayout: () => ({ isDesktop: false, isTv: false, isLandscape: false }) }));
vi.mock('@/hooks/useNavigationGuard', () => ({ useNavigationGuard: () => ({ disableGuard: vi.fn() }) }));
vi.mock('@/hooks/useGiftModalPause', () => ({ useGiftModalPause: () => ({ isPausedByGift: false }) }));
vi.mock('@/hooks/useRewardAdPause', () => ({ useRewardAdPause: () => ({ isPausedByAd: false }) }));
vi.mock('@/components/GameAnnouncer', () => ({ useAnnouncer: () => ({ announce: vi.fn() }) }));
vi.mock('@/hooks/useDirectionPatternGuidance', () => ({ useDirectionPatternGuidance: () => ({ directionGuidance: null }) }));
vi.mock('@/hooks/useCrazyGamesLifecycle', () => ({ useCrazyGamesLifecycle: vi.fn() }));
vi.mock('@/hooks/useTrainingAnalysis', () => ({ useTrainingAnalysis: () => ({ trainingAnalysisTrackPath: vi.fn() }) }));
vi.mock('@/hooks/useTrainingProgress', () => ({ useTrainingProgress: () => ({ trainingCompletedSkills: new Set(), trainingJustUnlocked: null, trainingUpdateProgress: vi.fn(), trainingTrackPath: vi.fn() }) }));
vi.mock('@/hooks/useKeyboardWordInput', () => ({ useKeyboardWordInput: () => ({ keyboardInput: null }) }));
vi.mock('@/utils/singlePlayerAchievements', () => ({ checkLiveAchievements: () => [], createAchievementState: () => ({}) }));
vi.mock('@/shared/utils/scoring', () => ({ getComboBonus: () => 0, calculateWordScore: () => 5 }));
vi.mock('@/lib/cosy/cosyGameplay', () => ({ shouldPlayCountdownBeep: () => false }));
// These siblings live one level up from __tests__/, and useSinglePlayerCore
// imports them as './…'. vi.mock resolves relative to THIS test file, so the
// specifier must be '../…' to actually intercept core's import — with './…' the
// mock silently no-ops and the REAL hooks run (network heartbeat, undefined refs).
// Match the hooks' real return shapes — core destructures botWords/resetBots/
// initializeBotUsedWords and checkSubmission/resetSpamDetection, so a partial
// mock leaves those undefined and the rendered hook throws when it calls them.
vi.mock('../useBotSimulation', () => ({ useBotSimulation: () => ({ botScores: [], botWords: [], resetBots: vi.fn(), initializeBotUsedWords: vi.fn() }) }));
vi.mock('../useSpamDetection', () => ({ useSpamDetection: () => ({ checkSubmission: vi.fn(() => ({ allowed: true })), resetSpamDetection: vi.fn() }) }));
// Core reads effects.gameStartTimeRef/lastWordFoundTimeRef/showLandscapeTutorial/
// dismissLandscapeTutorial, so the mock must return that shape (not bare undefined).
vi.mock('../useSinglePlayerEffects', () => ({
  useSinglePlayerEffects: () => ({
    showLandscapeTutorial: false,
    dismissLandscapeTutorial: vi.fn(),
    lastWordFoundTimeRef: { current: 0 },
    gameStartTimeRef: { current: 0 },
  }),
}));
vi.mock('../buildGameResults', () => ({
  buildGameResults: vi.fn(),
  buildFallbackResults: vi.fn(),
  emitSinglePlayerGameEnd: vi.fn(),
}));
vi.mock('@/lib/boardSelection', () => ({ pickRichestBoardClient: vi.fn().mockResolvedValue(null) }));
vi.mock('@/utils/wordPathFinder', () => ({ selectRandomRevealWord: vi.fn(), getRevealableWordCount: () => 0 }));
vi.mock('@/utils/clientWordValidator', () => ({ validateWordLocally: vi.fn(), isWordOnBoard: vi.fn() }));
vi.mock('@/components/NeoToast', () => ({ wordErrorToast: vi.fn() }));
vi.mock('@/utils/coinManager', () => ({ awardComboCoins: vi.fn(() => 5) }));
vi.mock('@/utils/haptics', () => ({ hapticForWordScore: vi.fn(), hapticError: vi.fn() }));
vi.mock('@/utils/invalidWordTracker', () => ({ recordNotInDictionary: vi.fn() }));
vi.mock('@/utils/utils', () => ({ generateRandomTable: () => [] }));

import { useSinglePlayerCore } from '../useSinglePlayerCore';
import type { SinglePlayerGameState } from '../../../SinglePlayerView';

const baseSettings: SinglePlayerGameState = {
  mode: 'classic',
  // DIFFICULTIES is keyed EASY/MEDIUM/HARD (uppercase) — a lowercase 'medium'
  // yields an undefined config and a "reading 'rows'" crash on the classic path.
  difficulty: 'MEDIUM',
  language: 'en',
  timerSeconds: 180,
  gridSize: 4,
} as unknown as SinglePlayerGameState;

describe('useSinglePlayerCore quit tracking', () => {
  beforeEach(() => {
    mockTrackGrowthEvent.mockClear();
  });

  it('emits game_abandon_attempted when handleQuitRequest fires for non-practice mode', async () => {
    const onQuit = vi.fn();
    const { result } = renderHook(() =>
      useSinglePlayerCore({ settings: baseSettings, targetHighScore: null, onGameEnd: vi.fn(), onQuit })
    );

    act(() => {
      result.current.handleQuitRequest();
    });

    expect(mockTrackGrowthEvent).toHaveBeenCalledWith(
      'game_abandon_attempted',
      expect.objectContaining({ mode: 'classic' }),
    );
  });

  it('does NOT emit game_abandon_attempted for practice mode', async () => {
    const practiceSettings = { ...baseSettings, mode: 'practice' } as unknown as SinglePlayerGameState;
    const onQuit = vi.fn();
    const { result } = renderHook(() =>
      useSinglePlayerCore({ settings: practiceSettings, targetHighScore: null, onGameEnd: vi.fn(), onQuit })
    );

    act(() => {
      result.current.handleQuitRequest();
    });

    expect(mockTrackGrowthEvent).not.toHaveBeenCalledWith(
      'game_abandon_attempted',
      expect.anything(),
    );
  });
});

describe('combo coins on the board', () => {
  const comboCoins = (user: { id: string } | null) => {
    signedIn.user = user;
    const { result } = renderHook(() =>
      useSinglePlayerCore({ settings: baseSettings, targetHighScore: null, onGameEnd: vi.fn(), onQuit: vi.fn() })
    );
    act(() => comboMilestone.run(5));
    return result.current.comboCoinReward;
  };

  it('fly for a guest, whose balance is on the device', () => {
    expect(comboCoins(null)).toBe(5);
  });

  it('stay away for an account, which is not paid for combos', () => {
    expect(comboCoins({ id: 'u1' })).toBeNull();
  });
});
