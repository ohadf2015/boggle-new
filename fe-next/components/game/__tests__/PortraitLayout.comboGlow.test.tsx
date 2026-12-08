/**
 * PortraitLayout Combo Glow Tests
 *
 * Tests that the grid container gets combo-level glow classes
 * and that haptic feedback fires on word accept + combo milestones.
 */

import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';

// Mock LanguageContext
vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({
    t: (key: string) => key,
    language: 'en',
    dir: 'ltr',
  }),
  useLanguageSafe: () => ({ t: (key: string) => key, language: 'en' }),
}));

// Mock framer-motion
vi.mock('framer-motion', () => {
  const createMotionComponent = (Tag: string) => {
    const Component = React.forwardRef(
      (
        { children, ...props }: React.PropsWithChildren<Record<string, unknown>>,
        ref: React.Ref<Element>
      ) => {
        const {
          animate, initial, exit, transition,
          whileHover, whileTap, variants,
          whileInView, viewport, layout, layoutId,
          drag, dragConstraints,
          onAnimationComplete, onAnimationStart,
          style, ...domProps
        } = props as Record<string, unknown>;
        const cleanStyle = typeof style === 'object' ? style : undefined;
        return React.createElement(Tag, { ...domProps, style: cleanStyle, ref }, children);
      }
    );
    Component.displayName = `m.${Tag}`;
    return Component;
  };

  return {
    m: {
      div: createMotionComponent('div'),
      span: createMotionComponent('span'),
      p: createMotionComponent('p'),
      button: createMotionComponent('button'),
    },
    AnimatePresence: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  };
});

// Mock heavy child components to isolate layout testing
vi.mock('@/components/GridComponent', () => {
  const MockGrid = () => {
    return <div data-testid="grid-component">Grid</div>;
  };
  return { default: MockGrid };
});
const { timerProps } = vi.hoisted(() => ({ timerProps: [] as Array<Record<string, unknown>> }));
vi.mock('@/components/CircularTimer', () => {
  const MockTimer = (props: Record<string, unknown>) => {
    timerProps.push(props);
    return <div data-testid="circular-timer">Timer</div>;
  };
  return { default: MockTimer };
});
vi.mock('@/components/RoomChat', () => {
  const MockChat = () => {
    return <div>Chat</div>;
  };
  return { default: MockChat };
});
vi.mock('@/components/game/WordFormingArea', () => {
  const WordFormingArea = () => <div>WordFormingArea</div>;
  return {
    __esModule: true,
    default: WordFormingArea,
  };
});
vi.mock('@/components/game/ComboDisplay', () => {
  const MockCombo = () => {
    return <div>ComboDisplay</div>;
  };
  return { default: MockCombo };
});
vi.mock('@/components/game/ComboDisplayConnected', () => ({
  ComboDisplayConnected: () => <div>ComboDisplayConnected</div>,
}));
vi.mock('@/components/game/FloatingScoreAnimation', () => {
  const MockFloating = () => {
    return null;
  };
  return { default: MockFloating };
});
vi.mock('@/components/game/in-game/components/GameOverlays', () => ({
  GameOverlays: () => <div>GameOverlays</div>,
}));
vi.mock('@/components/game/in-game/components/GameHeader', () => ({
  GameHeader: () => <div>GameHeader</div>,
}));
vi.mock('@/components/game/in-game/components/GameLeaderboard', () => ({
  GameLeaderboard: () => <div>GameLeaderboard</div>,
}));
vi.mock('@/components/game/in-game/components/GameWordList', () => ({
  GameWordList: () => <div>GameWordList</div>,
}));
vi.mock('@/components/game/in-game/components/ScoreDisplay', () => ({
  ScoreDisplay: () => <div>ScoreDisplay</div>,
}));
vi.mock('@/components/game/LeadChangeBanner', () => ({
  LeadChangeBanner: () => null,
}));
vi.mock('@/components/game/BlastMultiplayerOverlay', () => ({
  BlastMultiplayerOverlay: () => null,
}));
vi.mock('@/components/game/WordHuntTargetArea', () => ({
  WordHuntTargetArea: () => null,
}));
vi.mock('@/components/game/WordHuntLifeBar', () => ({
  WordHuntLifeBar: () => null,
}));
vi.mock('@/components/game/WordHuntPlayerLives', () => ({
  WordHuntPlayerLives: () => null,
}));
vi.mock('@/components/game/ComboMilestoneAnnouncement', () => ({
  ComboMilestoneAnnouncement: () => null,
}));
vi.mock('@/components/game/ScreenFlashOverlay', () => ({
  ScreenFlashOverlay: ({ trigger }: { trigger: number }) => <div data-testid="flash" data-trigger={trigger} />,
}));
vi.mock('@/components/game/keyboardTrailsUtils', () => ({
  shouldShowKeyboardTrails: () => false,
}));
vi.mock('@/components/keyboard', () => ({
  KeyboardInlineHint: () => null,
}));
vi.mock('@/player/components/in-game/WordsRemaining', () => ({
  WordsRemaining: () => null,
}));

// Mock haptic feedback
const mockVibrateWordSubmit = vi.fn();
const mockVibrateComboMilestone = vi.fn();
vi.mock('@/components/grid/hapticFeedback', () => ({
  vibrateWordSubmit: (...args: unknown[]) => mockVibrateWordSubmit(...args),
}));

import { PortraitLayout } from '../in-game/components/PortraitLayout';

const baseProps = {
  username: 'testUser',
  gameCode: 'ABC123',
  isHost: false,
  isPlaying: true,
  t: (key: string) => key,
  dir: 'ltr' as const,
  letterGrid: [
    ['A', 'B', 'C', 'D'],
    ['E', 'F', 'G', 'H'],
    ['I', 'J', 'K', 'L'],
    ['M', 'N', 'O', 'P'],
  ],
  remainingTime: 120,
  timerValue: 3,
  gameActive: true,
  showStartAnimation: false,
  gameLanguage: 'en' as const,
  comboLevel: 0,
  lastWordTime: null,
  fireRoundActive: false,
  minWordLength: 3,
  hasAnimated: true,
  earthquakeState: 'idle' as const,
  gameplayFocusMode: false,
  playerScore: 50,
  playerRank: 1,
  leaderboard: [],
  deferredLeaderboard: [],
  foundWords: [],
  formedWord: '',
  letterCount: 0,
  currentFeedback: null,
  isTypingMode: false,
  typedWord: '',
  highlightedCells: [],
  lastWordFoundTime: 0,
  onWordSubmit: vi.fn(),
  onWordChange: vi.fn(),
  onSingleTapDetected: vi.fn(),
  fireRoundRemaining: 0,
  showDragTutorial: false,
  onDismissDragTutorial: vi.fn(),
  isDesktop: false,
  showQuickTip: false,
  onDismissQuickTip: vi.fn(),
  isHelpOpen: false,
  onCloseHelp: vi.fn(),
  tournamentData: null,
  totalBoardWords: null,
  gameStatsRef: { current: null },
};

describe('PortraitLayout Combo Glow', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should have no glow class when comboLevel is 0', () => {
    render(<PortraitLayout {...baseProps} comboLevel={0} />);
    const gridContainer = screen.getByTestId('grid-container');
    expect(gridContainer.className).not.toContain('shadow-[0_0_');
  });

  it('should have no glow class when comboLevel is 2', () => {
    render(<PortraitLayout {...baseProps} comboLevel={2} />);
    const gridContainer = screen.getByTestId('grid-container');
    expect(gridContainer.className).not.toContain('shadow-[0_0_');
  });

  it('should have cyan glow when comboLevel >= 3', () => {
    render(<PortraitLayout {...baseProps} comboLevel={3} />);
    const gridContainer = screen.getByTestId('grid-container');
    expect(gridContainer.className).toContain('shadow-[0_0_10px_rgba(0,255,255,0.3)]');
  });

  it('should have yellow glow when comboLevel >= 5', () => {
    render(<PortraitLayout {...baseProps} comboLevel={5} />);
    const gridContainer = screen.getByTestId('grid-container');
    expect(gridContainer.className).toContain('shadow-[0_0_15px_rgba(122,162,255,0.4)]');
  });

  it('should have magenta glow when comboLevel >= 7', () => {
    render(<PortraitLayout {...baseProps} comboLevel={7} />);
    const gridContainer = screen.getByTestId('grid-container');
    expect(gridContainer.className).toContain('shadow-[0_0_20px_rgba(255,0,255,0.4)]');
  });

  it('should have transition-shadow class for smooth glow transitions', () => {
    render(<PortraitLayout {...baseProps} comboLevel={5} />);
    const gridContainer = screen.getByTestId('grid-container');
    expect(gridContainer.className).toContain('transition-shadow');
    expect(gridContainer.className).toContain('duration-500');
  });

  // Roomy portrait screens (e.g. 820×1048 tablets) sit in the mobile base
  // branch and were capped at a phone-sized 600px grid, leaving a large empty
  // band. The base clamp is widened so the grid grows into that space; the
  // smaller short:/medium-short: height-variants still protect short devices.
  it('lets the base grid clamp grow on roomy screens (raised cap, trimmed reserve)', () => {
    render(<PortraitLayout {...baseProps} comboLevel={0} />);
    const frame = screen.getByTestId('grid-frame');
    expect(frame.className).toContain('w-[min(720px,94cqi,calc(100cqb-200px))]');
    // Old phone-sized cap must be gone.
    expect(frame.className).not.toContain('w-[min(600px,92cqi,calc(100cqb-240px))]');
  });
});

describe('PortraitLayout Haptic Feedback', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should trigger haptic on word accept', () => {
    const { rerender } = render(<PortraitLayout {...baseProps} comboLevel={0} />);

    // Simulate accepted word feedback
    rerender(
      <PortraitLayout
        {...baseProps}
        comboLevel={0}
        currentFeedback={{ type: 'accepted', score: 10, word: 'test', id: '1', timestamp: Date.now() }}
      />
    );

    expect(mockVibrateWordSubmit).toHaveBeenCalledWith(4, 0, false);
  });

  it('should trigger haptic with correct combo level and fire round state', () => {
    const { rerender } = render(<PortraitLayout {...baseProps} comboLevel={5} fireRoundActive={true} />);

    rerender(
      <PortraitLayout
        {...baseProps}
        comboLevel={5}
        fireRoundActive={true}
        currentFeedback={{ type: 'accepted', score: 25, word: 'blaze', id: '2', timestamp: Date.now() }}
      />
    );

    expect(mockVibrateWordSubmit).toHaveBeenCalledWith(5, 5, true);
  });

  it('should not trigger haptic on rejected word', () => {
    const { rerender } = render(<PortraitLayout {...baseProps} />);

    rerender(
      <PortraitLayout
        {...baseProps}
        currentFeedback={{ type: 'rejected', word: 'xx', id: '3', timestamp: Date.now() }}
      />
    );

    expect(mockVibrateWordSubmit).not.toHaveBeenCalled();
  });

  describe('CircularTimer collapse (4 mounts → 1)', () => {
    it('renders exactly ONE CircularTimer (was 4 CSS-hidden mounts ticking every second)', () => {
      timerProps.length = 0;
      render(<PortraitLayout {...baseProps} />);
      expect(screen.getAllByTestId('circular-timer')).toHaveLength(1);
    });

    it('forwards onTimerState to the timer (latent bug: 2 of the 4 old mounts dropped it → urgency vignette dead on those breakpoints)', () => {
      timerProps.length = 0;
      const onTimerState = vi.fn();
      render(<PortraitLayout {...baseProps} onTimerState={onTimerState} />);
      const timer = timerProps[timerProps.length - 1];
      expect(timer.onTimerState).toBe(onTimerState);
      expect(['xs', 'sm', 'md', 'lg']).toContain(timer.size);
    });

    it('suppresses the timer entirely when the desktop shell owns it', () => {
      timerProps.length = 0;
      render(<PortraitLayout {...baseProps} inDesktopShell={true} />);
      expect(screen.queryByTestId('circular-timer')).toBeNull();
    });
  });

  it('does not flash on accepted words, only on combo milestones', () => {
    const { rerender } = render(<PortraitLayout {...baseProps} comboLevel={1} foundWords={[]} />);
    rerender(<PortraitLayout {...baseProps} comboLevel={2} foundWords={[{ word: 'CAT' } as never]} />);
    expect(screen.getByTestId('flash').dataset.trigger).toBe('0');
    rerender(<PortraitLayout {...baseProps} comboLevel={3} foundWords={[{ word: 'CAT' } as never, { word: 'DOG' } as never]} />);
    expect(screen.getByTestId('flash').dataset.trigger).toBe('1');
  });

  it('flashes at most once per 600ms', () => {
    vi.useFakeTimers();
    const { rerender } = render(<PortraitLayout {...baseProps} comboLevel={4} />);
    rerender(<PortraitLayout {...baseProps} comboLevel={5} />);
    rerender(<PortraitLayout {...baseProps} comboLevel={6} />);
    rerender(<PortraitLayout {...baseProps} comboLevel={7} />);
    expect(screen.getByTestId('flash').dataset.trigger).toBe('1');
    vi.advanceTimersByTime(600);
    rerender(<PortraitLayout {...baseProps} comboLevel={10} />);
    expect(screen.getByTestId('flash').dataset.trigger).toBe('2');
    vi.useRealTimers();
  });

  it('replays the mythic shake: class leaves on animation end and returns on the next trigger', () => {
    const { container, rerender } = render(<PortraitLayout {...baseProps} comboLevel={6} />);
    rerender(<PortraitLayout {...baseProps} comboLevel={7} />);
    const shaking = () => container.querySelector('.animate-combo-shake') as HTMLElement | null;
    expect(shaking()).not.toBeNull();
    fireEvent.animationEnd(shaking()!);
    expect(shaking()).toBeNull();
    rerender(<PortraitLayout {...baseProps} comboLevel={8} />);
    expect(shaking()).not.toBeNull();
  });
});
