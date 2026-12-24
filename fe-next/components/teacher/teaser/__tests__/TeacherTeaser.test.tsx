import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const h = vi.hoisted(() => ({ trialUsed: false, inApp: false, language: 'en', start: vi.fn(), options: null as unknown, track: vi.fn() }));
vi.mock('@/hooks/useTeacherPro', () => ({ useTeacherPro: () => ({ trialUsed: h.trialUsed }) }));
vi.mock('@/hooks/useCheckoutBlockedInApp', () => ({ useCheckoutBlockedInApp: () => h.inApp }));
vi.mock('@/hooks/useStartTeacherProTrial', () => ({
  useStartTeacherProTrial: (_t: unknown, _l: string, source: string, options: unknown) => { h.options = { source, options }; return { start: h.start, pending: false }; },
}));
vi.mock('@/contexts/LanguageContext', () => ({ useLanguage: () => ({ t: (k: string) => k, language: h.language }) }));
vi.mock('@/components/education/shell/EducationShell', () => ({
  EducationShell: ({ children, footer }: { children: React.ReactNode; footer?: React.ReactNode }) => <div>{children}{footer}</div>,
}));
vi.mock('@/components/teacher/pro/ProStage', () => ({ ProStage: () => <div data-testid="pro-stage" /> }));
vi.mock('@/components/teacher/motion/useTeacherReveal', () => ({ useTeacherReveal: () => ({ current: null }) }));
vi.mock('@/lib/education/proFunnelTelemetry', () => ({ trackTrialCtaView: vi.fn(), trackTrialCtaTap: vi.fn() }));
vi.mock('@/utils/growthTracking', () => ({ trackGrowthEvent: (...a: unknown[]) => h.track(...a) }));

import { findWordOnBoard } from '@/lib/education/eslCefrDemo';
import { landingDemoBoard } from '@/lib/education/landingDemoBoards';
import { TEASER_ROUND_SECONDS } from '@/lib/education/teaserRound';
import { TeacherTeaser } from '../TeacherTeaser';

const tap = (word: string) => {
  const { letters } = landingDemoBoard(h.language);
  for (const i of findWordOnBoard(letters, word)!) {
    fireEvent.click(screen.getByTestId('teaser-board').querySelector(`[data-tile="${i}"]`)!);
  }
};
const go = (ms: number) => act(() => { vi.advanceTimersByTime(ms); });
const countDown = () => { for (let i = 0; i < 3; i += 1) go(700); };

describe('<TeacherTeaser>', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    Object.assign(h, { trialUsed: false, inApp: false, language: 'en' });
    h.start.mockClear();
    h.track.mockClear();
  });
  afterEach(() => vi.useRealTimers());

  it('shows the price after the free days and the button from the first frame', () => {
    render(<TeacherTeaser />);
    const panel = within(screen.getByTestId('teaser-trial-panel'));
    expect(panel.getByTestId('teaser-price')).toHaveTextContent('$0 today');
    expect(panel.getByTestId('teaser-then')).toHaveTextContent(/^Then \$9 a month from /);
    fireEvent.click(panel.getByTestId('teaser-cta'));
    expect(h.start).toHaveBeenCalledTimes(1);
    expect(h.options).toEqual({ source: 'teacher_teaser', options: { trial: true } });
    expect(h.track).toHaveBeenCalledWith('teacher_teaser_viewed', { lapsed: false });
  });

  it('says a payment is due today once the free days are used, and offers no second trial', () => {
    h.trialUsed = true;
    render(<TeacherTeaser />);
    expect(screen.getByTestId('teaser-price')).toHaveTextContent('$9 a month');
    expect(screen.getByText('The first payment is today. Cancel whenever you like.')).toBeInTheDocument();
    expect(screen.queryByTestId('trial-timeline')).toBeNull();
    expect(h.options).toEqual({ source: 'teacher_teaser', options: { trial: false } });
  });

  it('sells nothing inside the Android app, but the sample game still plays', () => {
    h.inApp = true;
    render(<TeacherTeaser />);
    expect(screen.getByTestId('teaser-not-in-app')).toBeInTheDocument();
    expect(screen.queryByTestId('teaser-cta')).toBeNull();
    expect(screen.queryByTestId('teaser-bar')).toBeNull();
    expect(screen.getByTestId('teaser-start')).toBeInTheDocument();
  });

  it('plays a round: words score, the round ends, and it can be played again', () => {
    render(<TeacherTeaser />);
    fireEvent.click(screen.getByTestId('teaser-start'));
    countDown();
    expect(screen.getByTestId('teaser-game')).toHaveAttribute('data-phase', 'playing');
    tap('PEN');
    expect(screen.getByText('PEN')).toBeInTheDocument();
    go(TEASER_ROUND_SECONDS * 1000 + 500);
    go(500);
    expect(screen.getByTestId('teaser-podium')).toBeInTheDocument();
    expect(screen.getByText('1 of 8 words')).toBeInTheDocument();
    expect(h.track).toHaveBeenCalledWith('teacher_teaser_round_completed', expect.objectContaining({ wordCount: 1 }));
    fireEvent.click(screen.getByTestId('teaser-again'));
    countDown();
    expect(screen.getByTestId('teaser-game')).toHaveAttribute('data-phase', 'playing');
  });

  it('ends early with a win when every word is found, in Hebrew too', () => {
    h.language = 'he';
    render(<TeacherTeaser />);
    expect(screen.getByTestId('teacher-teaser')).toHaveAttribute('dir', 'rtl');
    fireEvent.click(screen.getByTestId('teaser-start'));
    countDown();
    for (const word of landingDemoBoard('he').targets) tap(word);
    go(450);
    expect(screen.getByText('ניצחתם בסבב!')).toBeInTheDocument();
  });
});
