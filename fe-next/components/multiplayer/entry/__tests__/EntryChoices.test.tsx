/**
 * The entry's TWO choices (redesign 2026-12): PLAY NOW (quick play, the one
 * filled primary) and PLAY WITH FRIENDS (one-tap private room). Replaces the
 * ArenaCTAStrip footer, whose QUICK START / CREATE pair this inherits: the
 * offline guard, the busy state, the one glint and the chunky press.
 */
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';

const net = { online: true, rttMs: 20 };
vi.mock('@/hooks/useNetworkState', () => ({ useNetworkState: () => net }));
vi.mock('@/contexts/LanguageContext', () => ({ useLanguage: () => ({ t: (k: string) => k, dir: 'ltr' }) }));
const track = vi.fn();
vi.mock('@/utils/growthTracking', () => ({ trackGrowthEvent: (...a: unknown[]) => track(...a) }));
let skip = false;
vi.mock('@/components/motion/AdaptiveMotion', async (orig) => ({
  ...(await orig<typeof import('@/components/motion/AdaptiveMotion')>()),
  useSkipAnimations: () => skip,
}));

import { EntryChoices } from '../EntryChoices';

const props = () => ({ onPlayNow: vi.fn(), onPlayWithFriends: vi.fn() });
const playNow = () => screen.getByTestId('arena-quick-start');
const friends = () => screen.getByTestId('entry-play-friends');

describe('EntryChoices', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    net.online = true;
    skip = false;
  });

  it('offers exactly two big choices, PLAY NOW first', () => {
    render(<EntryChoices {...props()} />);
    const buttons = screen.getAllByRole('button');
    expect(buttons).toHaveLength(2);
    expect(buttons[0]).toBe(playNow());
    expect(playNow().textContent).toContain('mpUi.entry.playNow');
    expect(friends().textContent).toContain('mpUi.entry.playFriends');
  });

  it('PLAY NOW starts quick play and records the choice', () => {
    const p = props();
    render(<EntryChoices {...p} />);
    fireEvent.click(playNow());
    expect(p.onPlayNow).toHaveBeenCalledTimes(1);
    expect(track).toHaveBeenCalledWith('mp_entry_choice', { choice: 'play_now' });
  });

  it('PLAY WITH FRIENDS creates the private room and records the choice', () => {
    const p = props();
    render(<EntryChoices {...p} />);
    fireEvent.click(friends());
    expect(p.onPlayWithFriends).toHaveBeenCalledTimes(1);
    expect(track).toHaveBeenCalledWith('mp_entry_choice', { choice: 'friends' });
  });

  it('PLAY NOW is the one filled primary; FRIENDS is a navy card with a pink edge', () => {
    render(<EntryChoices {...props()} />);
    expect(playNow().className).toMatch(/\bbg-neo-lime\b/);
    expect(friends().className).toMatch(/\bbg-neo-navy-light\b/);
    expect(friends().className).toMatch(/\bborder-neo-pink\b/);
  });

  it('PLAY NOW catches one decorative glint', () => {
    render(<EntryChoices {...props()} />);
    const glint = screen.getByTestId('cta-glint');
    expect(glint.getAttribute('aria-hidden')).toBe('true');
    expect(playNow()).toContainElement(glint);
  });

  it('both cards sink with the chunky press while held', () => {
    render(<EntryChoices {...props()} />);
    fireEvent.pointerDown(friends(), { button: 0 });
    expect(friends()).toHaveAttribute('data-pressed', 'true');
  });

  it('a busy choice says so and locks BOTH (one join at a time)', () => {
    const p = props();
    render(<EntryChoices {...p} friendsBusy />);
    expect(friends()).toHaveAttribute('aria-busy', 'true');
    expect(friends().textContent).toContain('mpUi.entry.settingUp');
    fireEvent.click(friends());
    fireEvent.click(playNow());
    expect(p.onPlayWithFriends).not.toHaveBeenCalled();
    expect(p.onPlayNow).not.toHaveBeenCalled();
    expect(track).not.toHaveBeenCalled();
  });

  it('quick play busy marks PLAY NOW', () => {
    render(<EntryChoices {...props()} playNowBusy />);
    expect(playNow()).toHaveAttribute('aria-busy', 'true');
    expect(friends()).not.toHaveAttribute('aria-busy');
  });

  // Onboarding friction audit 2026-08-07: bright CTAs the app knew could not work drew rage clicks.
  it('offline: both go inert and PLAY NOW says it is reconnecting', () => {
    net.online = false;
    const p = props();
    render(<EntryChoices {...p} />);
    expect(playNow()).toBeDisabled();
    expect(friends()).toBeDisabled();
    expect(playNow().textContent).toContain('mp.quality.reconnecting');
    fireEvent.click(playNow());
    fireEvent.click(friends());
    expect(p.onPlayNow).not.toHaveBeenCalled();
    expect(p.onPlayWithFriends).not.toHaveBeenCalled();
  });

  it('paints visible in the first HTML: no opacity-0 entrance', () => {
    const { container } = render(<EntryChoices {...props()} />);
    for (const el of Array.from(container.querySelectorAll<HTMLElement>('[style]'))) {
      expect(el.style.opacity === '' || el.style.opacity === '1').toBe(true);
    }
  });

  it('springs in when motion is on, and renders still under reduced motion', () => {
    const { unmount } = render(<EntryChoices {...props()} />);
    expect(screen.getByTestId('entry-choices').getAttribute('data-motion')).toBe('spring');
    unmount();
    skip = true;
    render(<EntryChoices {...props()} />);
    expect(screen.getByTestId('entry-choices').getAttribute('data-motion')).toBe('still');
  });
});
