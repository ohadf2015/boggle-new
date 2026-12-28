/** The live Classic round on the 3D board: one side per room, never in a class or another mode. */
import { act, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const h = vi.hoisted(() => ({ flag: 'all', reduce: false }));
vi.mock('@/hooks/usePostHogFlag', () => ({ usePostHogFlag: () => h.flag }));
vi.mock('@/lib/animation/variety', async (orig) => ({ ...(await orig<object>()), lowEndMotion: () => false }));
vi.mock('@/contexts/LanguageContext', () => ({ useLanguage: () => ({ t: (k: string) => k, dir: 'rtl', language: 'he' }) }));
vi.mock('@/contexts/SoundEffectsContext', () => ({
  useSoundEffects: () => ({ playTimerHeartbeatSound: vi.fn(), playLeadChangeSound: vi.fn(), playComboSound: vi.fn(), playOpponentScoredSound: vi.fn() }),
}));
vi.mock('@/contexts/AccessibilityContext', () => ({ useShouldReduceMotion: () => h.reduce }));
vi.mock('@/components/ui/AnimatedCounter', () => ({ default: ({ value }: { value: number }) => <span>{value}</span> }));
vi.mock('@/components/Avatar', () => ({ default: () => <i /> }));
vi.mock('@/hooks/useMasterMute', () => ({ useMasterMute: () => ({ allMuted: false, toggle: vi.fn(), label: 'Mute', title: 'Mute' }) }));
vi.mock('@/contexts/NavigationContext', () => ({ useRegisterHeaderAudioControl: () => {} }));

import { ClassroomBoardProvider } from '@/components/education/live/classroomBoard';
import { useBoard3dView } from '@/components/board/depth/board3dContext';
import { MpRoundLayout, type MpRoundLayoutProps } from '../MpRoundLayout';

const Probe = () => <b data-testid="probe">{JSON.stringify(useBoard3dView())}</b>;
const CANVAS = <Probe />;
const props = (over: Partial<MpRoundLayoutProps> = {}): MpRoundLayoutProps => ({
  meId: 'me', gameMode: 'classic', remainingTime: 60, totalTime: 60, leaderboard: [{ username: 'me', score: 4 }], users: [{ username: 'me' }],
  foundWords: [], comboLevel: 0, revealed: false, onExit: vi.fn(), canvas: CANVAS, roomId: 'ROOM1', ...over,
});
const flat = () => {
  expect(screen.queryByTestId('board-arena')).toBeNull();
  expect(JSON.parse(screen.getByTestId('probe').textContent!)).toEqual({ on: false, live: false });
};

describe('MpRoundLayout on the 3D board', () => {
  beforeEach(() => { h.flag = 'all'; h.reduce = false; sessionStorage.clear(); });

  it('lights the arena and tells the board when the round goes live', () => {
    const { rerender } = render(<MpRoundLayout {...props()} />);
    expect(JSON.parse(screen.getByTestId('probe').textContent!)).toEqual({ on: true, live: false });
    rerender(<MpRoundLayout {...props({ revealed: true, comboLevel: 6 })} />);
    expect(JSON.parse(screen.getByTestId('probe').textContent!)).toEqual({ on: true, live: true });
    expect(screen.getByTestId('board-arena').dataset.heat).toBe('3');
  });

  it('is today\'s round when the switch is off', () => {
    h.flag = 'off';
    render(<MpRoundLayout {...props()} />);
    act(() => {});
    flat();
  });

  it.each(['word-hunt', 'blast'])('never touches %s', (gameMode) => {
    render(<MpRoundLayout {...props({ gameMode })} />);
    flat();
  });

  it('never touches a class round', () => {
    render(<ClassroomBoardProvider value><MpRoundLayout {...props()} /></ClassroomBoardProvider>);
    flat();
  });

  it('stays flat for reduced motion', () => {
    h.reduce = true;
    render(<MpRoundLayout {...props()} />);
    flat();
  });
});
