import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const h = vi.hoisted(() => ({ track: vi.fn(), tapped: vi.fn(), intersect: null as null | ((on: boolean) => void) }));
vi.mock('@/utils/growthTracking', () => ({ trackGrowthEvent: h.track, trackSignupPromptClicked: h.tapped }));
vi.mock('@/components/auth/AuthModal', () => ({ default: ({ onClose }: { onClose: () => void }) => <button onClick={onClose}>close-auth</button> }));

import { MpSignupLine } from '../MpSignupLine';

const t = (k: string, p?: Record<string, string | number>) => (p ? `${k}:${JSON.stringify(p)}` : k);
const line = (over = {}) => <MpSignupLine score={42} sessionGame={2} seen onOpenChange={vi.fn()} t={t} {...over} />;

describe('MpSignupLine', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    sessionStorage.clear();
    vi.stubGlobal('IntersectionObserver', class {
      constructor(cb: (e: { isIntersecting: boolean }[]) => void) { h.intersect = (on) => cb([{ isIntersecting: on }]); }
      observe() {}
      disconnect() {}
    });
  });
  afterEach(() => vi.unstubAllGlobals());

  it('names the real score, and names no number when the player scored nothing', () => {
    const { rerender } = render(line());
    expect(screen.getByText('mpUi.results.signupLine:{"score":42}')).toBeTruthy();
    rerender(line({ score: 0 }));
    expect(screen.getByText('mpUi.results.signupLineNoScore')).toBeTruthy();
  });

  it('counts as shown once, and only when the player can see it', () => {
    render(line());
    act(() => h.intersect?.(false));
    expect(h.track).not.toHaveBeenCalled();
    act(() => { h.intersect?.(true); h.intersect?.(true); });
    expect(h.track).toHaveBeenCalledTimes(1);
    expect(h.track).toHaveBeenCalledWith('signup_prompt_shown', {
      source: 'mp_results_line', surface: 'mp_results_line', trigger: 'mp_results_line', mpSessionGame: 2,
    });
  });

  it('counts once per session, however many results screens show it', () => {
    render(line()).unmount();
    for (const sessionGame of [2, 3, 4]) {
      const { unmount } = render(line({ sessionGame }));
      act(() => h.intersect?.(true));
      unmount();
    }
    expect(h.track).toHaveBeenCalledTimes(1);
  });

  it('keeps its place but stays hidden until the card is revealed', () => {
    render(line({ seen: false }));
    expect(screen.getByTestId('mp-signup-line').className).toContain('invisible');
  });

  it('a tap is credited to the line and holds the countdown until the box closes', async () => {
    const onOpenChange = vi.fn();
    render(line({ onOpenChange }));
    fireEvent.click(screen.getByText('auth.signUp'));
    expect(h.tapped).toHaveBeenCalledWith('mp_results_line');
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
    fireEvent.click(await screen.findByText('close-auth'));
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
  });
});
