import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';

const capture = vi.hoisted(() => vi.fn());
const auth = vi.hoisted(() => ({ isTeacher: false }));
const quiet = vi.hoisted(() => ({ on: false }));

vi.mock('@/lib/education/telemetryCore', () => ({ safeCapture: capture }));
vi.mock('@/contexts/AuthContext', () => ({ useAuth: () => auth }));
vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({ t: (k: string) => k, language: 'sv' }),
}));
vi.mock('next/navigation', () => ({ usePathname: () => '/sv/multiplayer' }));
vi.mock('next/image', () => ({ default: () => null }));
vi.mock('@/utils/growthTracking', () => ({ trackGrowthEvent: vi.fn() }));
vi.mock('@/lib/overlayQuietZone', () => ({
  useOverlayQuietZone: () => quiet.on,
  isOverlayQuietZoneActive: () => quiet.on,
}));

import ClassroomArrivalSheet, { CLASSROOM_PROMO_DELAY_MS } from '../ClassroomArrivalSheet';
import { PROMO_CONVERTED_KEY, PROMO_SHOWS_KEY } from '@/lib/education/classroomArrival';

function advance(ms = CLASSROOM_PROMO_DELAY_MS + 10) {
  act(() => {
    vi.advanceTimersByTime(ms);
  });
}

beforeEach(() => {
  vi.useFakeTimers();
  capture.mockReset();
  auth.isTeacher = false;
  quiet.on = false;
  sessionStorage.clear();
  localStorage.clear();
  document.documentElement.classList.remove('modal-open', 'has-cookie-consent');
});

afterEach(() => {
  vi.useRealTimers();
});

describe('ClassroomArrivalSheet', () => {
  it('Given a Classroom visitor on the game side, when the delay passes, then the sheet opens once and logs a show', () => {
    render(<ClassroomArrivalSheet />);
    expect(screen.queryByTestId('classroom-arrival-sheet')).toBeNull();
    advance();
    expect(screen.getByRole('dialog')).toBeTruthy();
    expect(screen.getByTestId('classroom-arrival-cta').getAttribute('href')).toBe('/sv/classroom');
    expect(capture).toHaveBeenCalledWith('edu_classroom_promo_shown', expect.objectContaining({ path: '/sv/multiplayer', show_count: 1 }));
    expect(localStorage.getItem(PROMO_SHOWS_KEY)).toBe('1');
  });

  it('Given the sheet is open, when they keep playing, then it closes and logs the dismissal without opening again this visit', () => {
    const { unmount } = render(<ClassroomArrivalSheet />);
    advance();
    fireEvent.click(screen.getByTestId('classroom-arrival-dismiss'));
    expect(screen.queryByTestId('classroom-arrival-sheet')).toBeNull();
    expect(capture).toHaveBeenCalledWith('edu_classroom_promo_dismissed', expect.objectContaining({ via: 'keep_playing' }));
    unmount();
    render(<ClassroomArrivalSheet />);
    advance(20_000);
    expect(screen.queryByTestId('classroom-arrival-sheet')).toBeNull();
  });

  it('Given the sheet is open, when they tap the offer, then it logs a tap and never asks this browser again', () => {
    render(<ClassroomArrivalSheet />);
    advance();
    fireEvent.click(screen.getByTestId('classroom-arrival-cta'));
    expect(capture).toHaveBeenCalledWith('edu_classroom_promo_tapped', expect.objectContaining({ path: '/sv/multiplayer' }));
    expect(localStorage.getItem(PROMO_CONVERTED_KEY)).toBe('1');
  });

  it('Given a signed-in teacher, then it never opens', () => {
    auth.isTeacher = true;
    render(<ClassroomArrivalSheet />);
    advance(20_000);
    expect(screen.queryByTestId('classroom-arrival-sheet')).toBeNull();
  });

  it('Given the cookie bar is on screen, then it waits until the bar goes', () => {
    document.documentElement.classList.add('has-cookie-consent');
    render(<ClassroomArrivalSheet />);
    advance(20_000);
    expect(screen.queryByTestId('classroom-arrival-sheet')).toBeNull();
    document.documentElement.classList.remove('has-cookie-consent');
    advance(3100);
    expect(screen.getByRole('dialog')).toBeTruthy();
  });

  it('Given a game or lobby holds the quiet zone, then it does not open', () => {
    quiet.on = true;
    render(<ClassroomArrivalSheet />);
    advance(20_000);
    expect(screen.queryByTestId('classroom-arrival-sheet')).toBeNull();
  });

  it('Given another modal owns the screen, then it waits until it closes', () => {
    document.documentElement.classList.add('modal-open');
    render(<ClassroomArrivalSheet />);
    advance();
    expect(screen.queryByTestId('classroom-arrival-sheet')).toBeNull();
    document.documentElement.classList.remove('modal-open', 'has-cookie-consent');
    advance(3100);
    expect(screen.getByRole('dialog')).toBeTruthy();
  });
});
