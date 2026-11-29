import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { PostGameTeacherProOffer } from '../PostGameTeacherProOffer';
import { POST_GAME_OFFER_DISMISS_KEY, POST_GAME_REPORT_PLACEMENT } from '@/lib/education/pro/postGameOfferCopy';
import { resetProOfferSession } from '@/lib/education/pro/proOfferSession';
import { resultsTrialCopy } from '@/lib/education/pro/trialCtaCopy';
import { resetFreeTierUsageCache } from '@/lib/education/pro/freeTierUsageCache';

vi.mock('next/image', () => ({
  default: ({ alt, src }: { alt?: string; src: string }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img alt={alt ?? ''} src={typeof src === 'string' ? src : ''} />
  ),
}));

const pro = vi.hoisted(() => ({
  hasPro: false,
  loading: false,
  known: true,
  trialUsed: false,
  status: 'active' as 'active' | 'past_due' | 'canceled' | 'paused' | 'trialing',
  accessTrialExpires: null as string | null,
  accessTrialEnded: false,
}));
vi.mock('@/hooks/useTeacherPro', () => ({ useTeacherPro: () => pro }));
vi.mock('@/contexts/AuthContext', () => ({ useAuth: () => ({ user: { id: 'teacher-1' } }) }));

const language = vi.hoisted(() => ({ current: 'en' }));
vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({ t: (k: string) => k, language: language.current }),
}));

const postTeacherProCheckout = vi.hoisted(() => vi.fn());
const goToPolarCheckout = vi.hoisted(() => vi.fn());
vi.mock('@/lib/education/postTeacherProCheckout', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  postTeacherProCheckout: (...a: unknown[]) => postTeacherProCheckout(...a),
  goToPolarCheckout: (...a: unknown[]) => goToPolarCheckout(...a),
}));

vi.mock('react-hot-toast', () => ({ default: { error: vi.fn(), success: vi.fn() } }));

const getClassrooms = vi.hoisted(() => vi.fn());
const getClassroomAssignments = vi.hoisted(() => vi.fn());
vi.mock('@/lib/supabase/education', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  getClassrooms: (...a: unknown[]) => getClassrooms(...a),
  getClassroomAssignments: (...a: unknown[]) => getClassroomAssignments(...a),
}));

const posts = (path: string) =>
  (globalThis.fetch as unknown as ReturnType<typeof vi.fn>).mock.calls
    .filter(([u]) => u === path)
    .map(([, init]) => JSON.parse((init as RequestInit).body as string));

const TRIAL_LABEL = resultsTrialCopy('en').trialCta;

beforeEach(() => {
  resetProOfferSession();
  resetFreeTierUsageCache();
  sessionStorage.removeItem(POST_GAME_OFFER_DISMISS_KEY);
  getClassrooms.mockReset();
  getClassroomAssignments.mockReset();
  getClassrooms.mockResolvedValue({ data: [{ id: 'c1', member_count: 8 }], error: null });
  getClassroomAssignments.mockResolvedValue({ data: [], error: null });
  language.current = 'en';
  Object.assign(pro, {
    hasPro: false,
    loading: false,
    known: true,
    trialUsed: false,
    status: 'active',
    accessTrialExpires: null,
    accessTrialEnded: false,
  });
  postTeacherProCheckout.mockReset();
  goToPolarCheckout.mockReset();
  postTeacherProCheckout.mockResolvedValue({ ok: true, url: 'https://polar.sh/c/report' });
  globalThis.fetch = vi.fn(async () => new Response(null, { status: 204 })) as unknown as typeof fetch;
  Object.defineProperty(navigator, 'sendBeacon', { configurable: true, writable: true, value: vi.fn(() => true) });
});

describe('PostGameTeacherProOffer', () => {
  it('shows the light hero card, names real missed words, and records a post_game_report impression', () => {
    render(<PostGameTeacherProOffer language="en" missedWords={['rhythm', 'believe', 'library']} />);
    const card = screen.getByTestId('post-game-pro-offer');
    expect(card).toHaveAttribute('data-edu-theme', 'sky');
    expect(card).toHaveClass('bg-edu-surface');
    expect(card).toHaveAttribute('data-placement', POST_GAME_REPORT_PLACEMENT);
    expect(screen.getByRole('img')).toHaveAttribute('src', '/images/education/teacher-pro-upsell-hero.webp');
    expect(card).toHaveTextContent('This class missed 3 words');
    expect(card).toHaveTextContent('“rhythm”');
    expect(card).toHaveTextContent('“believe”');
    expect(card).not.toHaveTextContent('library');
    expect(screen.getByTestId('post-game-pro-offer-cta')).toHaveTextContent(TRIAL_LABEL);
    expect(posts('/api/education/pro-offer-impression')).toEqual([
      expect.objectContaining({
        placement: POST_GAME_REPORT_PLACEMENT,
        stage: 'rendered',
        locale: 'en',
        cta: 'teacher_pro_trial',
        offer: 'trial',
      }),
    ]);
  });

  it('uses the generic benefit copy when the class has no missed-word list', () => {
    render(<PostGameTeacherProOffer language="en" missedWords={[]} />);
    expect(screen.getByTestId('post-game-pro-offer')).toHaveTextContent(resultsTrialCopy('en').title);
    expect(screen.getByTestId('post-game-pro-offer')).not.toHaveTextContent('This class missed');
  });

  it('stays off the report for a Pro teacher, a live access trial, past due, and while entitlement is unknown', () => {
    pro.hasPro = true;
    const { rerender } = render(<PostGameTeacherProOffer language="en" missedWords={['cat']} />);
    expect(screen.queryByTestId('post-game-pro-offer')).not.toBeInTheDocument();

    pro.hasPro = false;
    pro.accessTrialExpires = new Date(Date.now() + 86_400_000).toISOString();
    rerender(<PostGameTeacherProOffer language="en" missedWords={['cat']} />);
    expect(screen.queryByTestId('post-game-pro-offer')).not.toBeInTheDocument();

    pro.accessTrialExpires = null;
    pro.status = 'past_due';
    rerender(<PostGameTeacherProOffer language="en" missedWords={['cat']} />);
    expect(screen.queryByTestId('post-game-pro-offer')).not.toBeInTheDocument();

    pro.status = 'active';
    pro.known = false;
    rerender(<PostGameTeacherProOffer language="en" missedWords={['cat']} />);
    expect(screen.queryByTestId('post-game-pro-offer')).not.toBeInTheDocument();
    expect(posts('/api/education/pro-offer-impression')).toEqual([]);
  });

  it('starts a tagged Polar trial from the CTA and does not navigate to the upgrade page', async () => {
    render(<PostGameTeacherProOffer language="en" missedWords={['dog']} />);
    expect(screen.getByTestId('post-game-pro-offer-cta').tagName).toBe('BUTTON');
    fireEvent.click(screen.getByTestId('post-game-pro-offer-cta'));
    await vi.waitFor(() => expect(postTeacherProCheckout).toHaveBeenCalledTimes(1));
    expect(postTeacherProCheckout).toHaveBeenCalledWith(fetch, {
      trial: true,
      locale: 'en',
      placement: POST_GAME_REPORT_PLACEMENT,
      source: POST_GAME_REPORT_PLACEMENT,
    });
    expect(goToPolarCheckout).toHaveBeenCalledWith('https://polar.sh/c/report');
    const beacon = (navigator.sendBeacon as unknown as ReturnType<typeof vi.fn>).mock.calls[0];
    expect(beacon[0]).toBe('/api/education/pro-offer-click');
    expect(JSON.parse(await (beacon[1] as Blob).text())).toMatchObject({
      placement: POST_GAME_REPORT_PLACEMENT,
      offer: 'trial',
    });
  });

  it('asks for $9, not a second trial, once the trial is used', async () => {
    pro.trialUsed = true;
    render(<PostGameTeacherProOffer language="en" missedWords={['dog']} />);
    expect(screen.getByTestId('post-game-pro-offer-cta')).toHaveTextContent(resultsTrialCopy('en').upgradeCta);
    fireEvent.click(screen.getByTestId('post-game-pro-offer-cta'));
    await vi.waitFor(() => expect(postTeacherProCheckout).toHaveBeenCalledTimes(1));
    expect(postTeacherProCheckout).toHaveBeenCalledWith(
      fetch,
      expect.objectContaining({ trial: false, placement: POST_GAME_REPORT_PLACEMENT }),
    );
  });

  it('hides after dismiss for the rest of the session, then returns near a class cap', async () => {
    const first = render(<PostGameTeacherProOffer language="en" missedWords={['dog']} />);
    const dismiss = await screen.findByTestId('post-game-pro-offer-dismiss');
    fireEvent.click(dismiss);
    expect(screen.queryByTestId('post-game-pro-offer')).not.toBeInTheDocument();
    first.unmount();
    const second = render(<PostGameTeacherProOffer language="en" missedWords={['dog']} />);
    expect(screen.queryByTestId('post-game-pro-offer')).not.toBeInTheDocument();
    second.unmount();
    render(<PostGameTeacherProOffer language="en" missedWords={['dog']} usage={{ classroomCount: 2 }} />);
    expect(screen.getByTestId('post-game-pro-offer')).toBeInTheDocument();
    expect(screen.queryByTestId('post-game-pro-offer-dismiss')).not.toBeInTheDocument();
  });

  it('loads this class usage in the background and brings the offer back near a cap after a dismiss', async () => {
    getClassrooms.mockResolvedValue({
      data: [
        { id: 'c1', member_count: 40 },
        { id: 'c2', member_count: 3 },
      ],
      error: null,
    });
    getClassroomAssignments.mockResolvedValue({ data: [{ id: 'a1' }, { id: 'a2' }], error: null });
    sessionStorage.setItem(POST_GAME_OFFER_DISMISS_KEY, '1');
    render(<PostGameTeacherProOffer language="en" classroomId="c1" missedWords={['dog']} />);
    expect(screen.queryByTestId('post-game-pro-offer')).not.toBeInTheDocument();
    expect(await screen.findByTestId('post-game-pro-offer')).toBeInTheDocument();
    expect(screen.queryByTestId('post-game-pro-offer-dismiss')).not.toBeInTheDocument();
    expect(getClassrooms).toHaveBeenCalledTimes(1);
    expect(getClassroomAssignments).toHaveBeenCalledWith('c1');
  });

  it('does not start a usage fetch when usage is already provided, or when the teacher is on Pro', () => {
    render(<PostGameTeacherProOffer language="en" classroomId="c1" missedWords={['dog']} usage={{ classroomCount: 1 }} />);
    expect(screen.getByTestId('post-game-pro-offer-dismiss')).toBeInTheDocument();
    expect(getClassrooms).not.toHaveBeenCalled();
    expect(getClassroomAssignments).not.toHaveBeenCalled();

    pro.hasPro = true;
    render(<PostGameTeacherProOffer language="en" classroomId="c1" missedWords={['cat']} />);
    expect(getClassrooms).not.toHaveBeenCalled();
  });

  it('reads right to left for a Hebrew teacher', () => {
    language.current = 'he';
    render(<PostGameTeacherProOffer language="he" missedWords={['dog']} />);
    expect(screen.getByTestId('post-game-pro-offer')).toHaveAttribute('dir', 'rtl');
  });
});
