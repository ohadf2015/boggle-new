// @vitest-environment happy-dom
import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { fireEvent, render, renderHook, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { LiveGameCapCard, useLiveGameCapSlots } from '../LiveGameCap';
import { LIVE_GAME_CAP_PLACEMENT } from '@/lib/education/pro/liveGameCapCopy';

const pro = vi.hoisted(() => ({
  hasPro: false,
  loading: false,
  trialUsed: false,
  accessTrialExpires: null as string | null,
  liveGamesUsedMonth: null as number | null,
}));
vi.mock('@/hooks/useTeacherPro', () => ({ useTeacherPro: () => pro }));
vi.mock('@/contexts/AuthContext', () => ({ useAuth: () => ({ user: { id: 'teacher-1' } }) }));
vi.mock('@/contexts/LanguageContext', () => ({ useLanguage: () => ({ t: (k: string) => k, language: 'en' }) }));
const blocked = vi.hoisted(() => ({ current: false }));
vi.mock('@/hooks/useCheckoutBlockedInApp', () => ({ useCheckoutBlockedInApp: () => blocked.current }));
vi.mock('@/lib/education/reportProCtaClick', () => ({ reportProOfferClick: vi.fn(), reportProOfferImpression: vi.fn() }));
vi.mock('react-hot-toast', () => ({ default: { error: vi.fn(), success: vi.fn() } }));

const postTeacherProCheckout = vi.hoisted(() => vi.fn());
const goToPolarCheckout = vi.hoisted(() => vi.fn());
vi.mock('@/lib/education/postTeacherProCheckout', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  postTeacherProCheckout: (...a: unknown[]) => postTeacherProCheckout(...a),
  goToPolarCheckout: (...a: unknown[]) => goToPolarCheckout(...a),
}));

beforeEach(() => {
  Object.assign(pro, { hasPro: false, loading: false, trialUsed: false, accessTrialExpires: null, liveGamesUsedMonth: null });
  blocked.current = false;
  postTeacherProCheckout.mockReset();
  goToPolarCheckout.mockReset();
});

describe('LiveGameCapCard', () => {
  it('tells a free teacher the month is used up and offers the 14-day trial', () => {
    render(<LiveGameCapCard used={15} />);
    const card = screen.getByTestId('live-game-cap-card');
    expect(card).toHaveTextContent('You used all 15 free class games this month');
    expect(card).toHaveTextContent('come back on');
    expect(screen.getByTestId('live-game-cap-cta')).toHaveTextContent('Try Pro free for 14 days');
    expect(screen.getByTestId('live-game-cap-school')).toHaveAttribute('href', '/en/teacher/upgrade?plan=school&source=live_game_limit_school');
  });

  it('offers the paid plan to a teacher who already used a trial', () => {
    pro.trialUsed = true;
    render(<LiveGameCapCard used={15} />);
    expect(screen.getByTestId('live-game-cap-cta')).toHaveTextContent('Get Pro for $9 a month');
  });

  it('opens the checkout with the cap placement', async () => {
    postTeacherProCheckout.mockResolvedValue({ ok: true, url: 'https://polar.example/c' });
    render(<LiveGameCapCard used={15} />);
    fireEvent.click(screen.getByTestId('live-game-cap-cta'));
    await vi.waitFor(() => expect(goToPolarCheckout).toHaveBeenCalledWith('https://polar.example/c'));
    expect(postTeacherProCheckout).toHaveBeenCalledWith(fetch, expect.objectContaining({ trial: true, placement: LIVE_GAME_CAP_PLACEMENT }));
  });

  it('shows no checkout inside the app wrapper', () => {
    blocked.current = true;
    render(<LiveGameCapCard used={15} />);
    expect(screen.queryByTestId('live-game-cap-cta')).toBeNull();
  });
});

describe('useLiveGameCapSlots', () => {
  it('shows nothing under 10 games, the meter from 10, and the card at 15', () => {
    pro.liveGamesUsedMonth = 9;
    expect(renderHook(() => useLiveGameCapSlots(false)).result.current).toEqual({ above: null, replacement: null });
    pro.liveGamesUsedMonth = 10;
    expect(renderHook(() => useLiveGameCapSlots(false)).result.current.above).not.toBeNull();
    pro.liveGamesUsedMonth = 15;
    expect(renderHook(() => useLiveGameCapSlots(false)).result.current.replacement).not.toBeNull();
  });

  it('swaps GO LIVE for the card when the server refused the room', () => {
    pro.liveGamesUsedMonth = null;
    expect(renderHook(() => useLiveGameCapSlots(true)).result.current.replacement).not.toBeNull();
  });

  it('never caps a Pro teacher or one inside a free access window', () => {
    pro.liveGamesUsedMonth = 30;
    pro.hasPro = true;
    expect(renderHook(() => useLiveGameCapSlots(false)).result.current.replacement).toBeNull();
    pro.hasPro = false;
    pro.accessTrialExpires = new Date(Date.now() + 86_400_000).toISOString();
    expect(renderHook(() => useLiveGameCapSlots(false)).result.current.replacement).toBeNull();
  });
});
