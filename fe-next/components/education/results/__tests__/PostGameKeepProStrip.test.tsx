import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { PostGameKeepProStrip } from '../PostGameKeepProStrip';
import { POST_GAME_KEEP_PRO_PLACEMENT } from '@/lib/education/pro/postGameKeepProCopy';

const inDays = (d: number) => new Date(Date.now() + d * 86_400_000).toISOString();

const pro = vi.hoisted(() => ({
  hasPro: false,
  loading: false,
  known: true as boolean | undefined,
  trialUsed: false,
  accessTrialExpires: null as string | null,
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
  Object.assign(pro, { hasPro: false, loading: false, known: true, trialUsed: false, accessTrialExpires: inDays(9) });
  blocked.current = false;
  postTeacherProCheckout.mockReset();
  goToPolarCheckout.mockReset();
});

describe('PostGameKeepProStrip', () => {
  it('asks a teacher in the free window to keep Pro after a real class game, naming the first charge day', () => {
    render(<PostGameKeepProStrip students={12} practice={false} />);
    const strip = screen.getByTestId('post-game-keep-pro');
    expect(strip).toHaveTextContent('Free Pro until');
    expect(strip).toHaveTextContent('nothing today');
    expect(screen.getByTestId('post-game-keep-pro-year')).toHaveAttribute('href', '/en/teacher/upgrade?source=post_game_keep_pro_year');
  });

  it('Keep Pro opens the trial checkout, so billing waits for the free days to end', async () => {
    postTeacherProCheckout.mockResolvedValue({ ok: true, url: 'https://polar.example/c' });
    render(<PostGameKeepProStrip students={12} practice={false} />);
    fireEvent.click(screen.getByTestId('post-game-keep-pro-cta'));
    await vi.waitFor(() => expect(goToPolarCheckout).toHaveBeenCalledWith('https://polar.example/c'));
    expect(postTeacherProCheckout).toHaveBeenCalledWith(fetch, expect.objectContaining({ trial: true, placement: POST_GAME_KEEP_PRO_PLACEMENT }));
  });

  it.each([
    ['a Pro teacher', { hasPro: true }, 12, false],
    ['a teacher whose free window ended', { accessTrialExpires: inDays(-1) }, 12, false],
    ['a teacher with no free window', { accessTrialExpires: null }, 12, false],
    ['a teacher who already used a card trial (checkout would charge today)', { trialUsed: true }, 12, false],
    ['an unknown plan read', { known: undefined }, 12, false],
    ['a round with one student', {}, 1, false],
    ['a practice round', {}, 12, true],
  ])('stays hidden for %s', (_label, state, students, practice) => {
    Object.assign(pro, state);
    render(<PostGameKeepProStrip students={students as number} practice={practice as boolean} />);
    expect(screen.queryByTestId('post-game-keep-pro')).not.toBeInTheDocument();
  });

  it('stays hidden inside the native app, where Pro cannot be bought', () => {
    blocked.current = true;
    render(<PostGameKeepProStrip students={12} practice={false} />);
    expect(screen.queryByTestId('post-game-keep-pro')).not.toBeInTheDocument();
  });
});
