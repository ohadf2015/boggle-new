import React from 'react';
import { render, screen, act, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({ t: (k: string) => k, language: 'he', dir: 'rtl' }),
}));

const playedMock = vi.hoisted(() => ({
  value: { loading: false, today: { wordHunt: false, wordWheel: false, wordTower: false, connections: false } },
}));
vi.mock('@/hooks/useDailyPlayedStatus', () => ({ useDailyPlayedStatus: () => playedMock.value }));

import { DailyFlowChrome } from '../DailyFlowChrome';
import { markDailyHandoff, consumeDailyHandoff } from '../dailyHandoff';

describe('DailyFlowChrome', () => {
  it('always links back to the daily hub', () => {
    render(<DailyFlowChrome modeId="connections" intro={false} />);
    expect(screen.getByTestId('back-to-daily').getAttribute('href')).toBe('/he/daily');
  });
  it('offers skip on optional challenges only', () => {
    const { unmount } = render(<DailyFlowChrome modeId="connections" intro={false} />);
    expect(screen.getByTestId('skip-optional')).toBeTruthy();
    unmount();
    render(<DailyFlowChrome modeId="word-hunt" intro={false} />);
    expect(screen.queryByTestId('skip-optional')).toBeNull();
  });
  it('plays the opening animation once per day', () => {
    sessionStorage.clear();
    const { unmount } = render(<DailyFlowChrome modeId="connections" backLink={false} />);
    expect(screen.getByTestId('daily-intro')).toBeTruthy();
    unmount();
    render(<DailyFlowChrome modeId="connections" backLink={false} />);
    expect(screen.queryByTestId('daily-intro')).toBeNull();
  });
});

describe('DailyFlowChrome intro vs an auto-shown tutorial', () => {
  // The host decides its first-visit tutorial in its own layout effect, which
  // runs AFTER the chrome's (child effects first). The chrome must wait for it.
  it('given the host is still deciding, then shows nothing until told; an auto tutorial cancels the intro for good', () => {
    sessionStorage.clear();
    const { rerender } = render(<DailyFlowChrome modeId="connections" backLink={false} introDeferred />);
    expect(screen.queryByTestId('daily-intro')).toBeNull();
    rerender(<DailyFlowChrome modeId="connections" backLink={false} intro={false} />);
    expect(screen.queryByTestId('daily-intro')).toBeNull();
    rerender(<DailyFlowChrome modeId="connections" backLink={false} />);
    expect(screen.queryByTestId('daily-intro')).toBeNull();
  });

  it('given the host decides there is no tutorial, then the intro plays as before', () => {
    sessionStorage.clear();
    const { rerender } = render(<DailyFlowChrome modeId="connections" backLink={false} introDeferred />);
    rerender(<DailyFlowChrome modeId="connections" backLink={false} />);
    expect(screen.getByTestId('daily-intro')).toBeTruthy();
  });
});

describe('DailyFlowChrome skip', () => {
  // "Skip" on an optional quest used to link to the hub, which is "quit", not
  // "skip". Connections is the last quest now (Word Tower left the daily
  // challenge), so skip wraps to the first one still open, never to Word Tower.
  it('given the last optional quest, skip wraps to the first quest still open, never Word Tower', () => {
    render(<DailyFlowChrome modeId="connections" intro={false} />);
    expect(screen.getByTestId('skip-optional').getAttribute('href')).toBe('/he/daily/word-wheel');
  });
});

describe('DailyFlowChrome smart skip', () => {
  const setPlayed = (today: Partial<typeof playedMock.value.today>, loading = false) => {
    playedMock.value = { loading, today: { wordHunt: false, wordWheel: false, wordTower: false, connections: false, ...today } };
  };
  afterEach(() => setPlayed({}));

  it('given every other quest is done, skip goes to the hub, never to an undone Word Tower', () => {
    setPlayed({ wordWheel: true, wordHunt: true, wordTower: false });
    render(<DailyFlowChrome modeId="connections" intro={false} />);
    expect(screen.getByTestId('skip-optional').getAttribute('href')).toBe('/he/daily');
  });

  it('given the last quest and an unplayed required quest, skip wraps to it', () => {
    setPlayed({ wordWheel: true });
    render(<DailyFlowChrome modeId="connections" intro={false} />);
    expect(screen.getByTestId('skip-optional').getAttribute('href')).toBe('/he/daily/word-hunt');
  });

  it('given play state is still loading, no skip is offered yet', () => {
    setPlayed({}, true);
    render(<DailyFlowChrome modeId="connections" intro={false} />);
    expect(screen.queryByTestId('skip-optional')).toBeNull();
  });

  it('skip marks the handoff for the quest it actually links to', () => {
    setPlayed({ wordWheel: true });
    render(<DailyFlowChrome modeId="connections" intro={false} />);
    fireEvent.click(screen.getByTestId('skip-optional'));
    expect(consumeDailyHandoff('word-hunt')).toBe(true);
  });
});

describe('DailyFlowChrome placement', () => {
  it('inline nav sits in normal flow, not floating over the game', () => {
    render(<DailyFlowChrome modeId="connections" intro={false} inline />);
    const nav = screen.getByTestId('daily-flow-nav');
    expect(nav.className).not.toMatch(/\bfixed\b/);
  });
  it('word tower daily page is outside the daily challenge: no daily chrome, no daily arrival card', async () => {
    const fs = await import('node:fs');
    expect(fs.readFileSync('app/[locale]/word-tower/daily/page.tsx', 'utf8')).not.toContain('DailyFlowChrome');
    expect(fs.readFileSync('app/[locale]/word-tower/daily/loading.tsx', 'utf8')).not.toContain('DailyArrivalCard');
  });
});

describe('DailyFlowChrome chain handoff', () => {
  beforeEach(() => {
    sessionStorage.clear();
    vi.useFakeTimers();
  });
  afterEach(() => vi.useRealTimers());

  it('given the player came from the previous quest, then a compact step banner shows instead of the fullscreen intro', () => {
    markDailyHandoff('connections');
    const { unmount } = render(<DailyFlowChrome modeId="connections" backLink={false} />);
    expect(screen.queryByTestId('daily-intro')).toBeNull();
    const banner = screen.getByTestId('daily-step-banner');
    expect(banner.className).toMatch(/pointer-events-none/);
    expect(banner.textContent).toContain('connections.daily.questTitle');
    unmount();
    render(<DailyFlowChrome modeId="connections" backLink={false} />);
    expect(screen.queryByTestId('daily-intro')).toBeNull();
  });

  it('given a handoff, when the host shows its own tutorial (intro off), then the banner still shows; it is non-blocking', () => {
    markDailyHandoff('word-hunt');
    render(<DailyFlowChrome modeId="word-hunt" backLink={false} intro={false} />);
    expect(screen.getByTestId('daily-step-banner')).toBeTruthy();
  });

  it('given the host is still deciding, then the banner waits for it', () => {
    markDailyHandoff('connections');
    const { rerender } = render(<DailyFlowChrome modeId="connections" backLink={false} introDeferred />);
    expect(screen.queryByTestId('daily-step-banner')).toBeNull();
    rerender(<DailyFlowChrome modeId="connections" backLink={false} intro={false} />);
    expect(screen.getByTestId('daily-step-banner')).toBeTruthy();
  });

  it('given StrictMode, then the banner hides itself', () => {
    markDailyHandoff('word-hunt');
    render(<React.StrictMode><DailyFlowChrome modeId="word-hunt" backLink={false} intro={false} /></React.StrictMode>);
    expect(screen.getByTestId('daily-step-banner')).toBeTruthy();
    act(() => { vi.advanceTimersByTime(5000); });
    expect(screen.queryByTestId('daily-step-banner')).toBeNull();
  });

  it('given a handoff meant for another quest, then this quest arrives normally', () => {
    markDailyHandoff('word-hunt');
    render(<DailyFlowChrome modeId="connections" backLink={false} />);
    expect(screen.queryByTestId('daily-step-banner')).toBeNull();
    expect(screen.getByTestId('daily-intro')).toBeTruthy();
  });

  it('skip marks a handoff to the next quest', () => {
    vi.useRealTimers();
    render(<DailyFlowChrome modeId="connections" intro={false} />);
    fireEvent.click(screen.getByTestId('skip-optional'));
    expect(consumeDailyHandoff('word-wheel')).toBe(true);
  });
});

describe('DailyFlowChrome end slot', () => {
  it('Given host controls, Then the inline nav shows them at the row end, after back', () => {
    render(<DailyFlowChrome modeId="connections" intro={false} inline end={<button type="button">help</button>} />);
    const nav = screen.getByTestId('daily-flow-nav');
    const end = screen.getByTestId('daily-flow-nav-end');
    expect(nav.lastElementChild).toBe(end);
    expect(end.className).toContain('ms-auto');
    expect(end.textContent).toBe('help');
  });

  it('Given the floating nav, Then no end slot is drawn', () => {
    render(<DailyFlowChrome modeId="connections" intro={false} end={<button type="button">help</button>} />);
    expect(screen.queryByTestId('daily-flow-nav-end')).toBeNull();
  });
});
