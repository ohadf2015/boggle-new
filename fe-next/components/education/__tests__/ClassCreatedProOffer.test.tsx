import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { ClassCreatedProOffer, CLASS_CREATED_OFFER_PLACEMENT } from '../ClassCreatedProOffer';
import { resetProOfferSession } from '@/lib/education/pro/proOfferSession';
import { keepAfterTrialCopy } from '@/lib/education/pro/keepAfterTrialCopy';
import { classCreatedTrialCopy, resultsTrialCopy } from '@/lib/education/pro/trialCtaCopy';
import { PRO_OFFER_PLACEMENTS } from '@/lib/education/pro/proOfferPlacements';
import {
  CLASS_CREATED_OFFER_DISMISS_KEY,
  CLASS_CREATED_OFFER_DISMISS_MS,
  classCreatedOfferDismissed,
} from '@/lib/education/pro/classCreatedOfferDismiss';

vi.mock('next/image', () => ({
  default: ({ alt, src }: { alt?: string; src: string }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img alt={alt ?? ''} src={typeof src === 'string' ? src : ''} />
  ),
}));
vi.mock('next/link', () => ({
  default: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => (
    <a href={href} {...rest}>
      {children}
    </a>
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

const posts = (path: string) =>
  (globalThis.fetch as unknown as ReturnType<typeof vi.fn>).mock.calls
    .filter(([u]) => u === path)
    .map(([, init]) => JSON.parse((init as RequestInit).body as string));

beforeEach(() => {
  resetProOfferSession();
  localStorage.removeItem(CLASS_CREATED_OFFER_DISMISS_KEY);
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
  postTeacherProCheckout.mockResolvedValue({ ok: true, url: 'https://polar.sh/c/new-class' });
  globalThis.fetch = vi.fn(async () => new Response(null, { status: 204 })) as unknown as typeof fetch;
  Object.defineProperty(navigator, 'sendBeacon', { configurable: true, writable: true, value: vi.fn(() => true) });
});

describe('ClassCreatedProOffer', () => {
  it('is a registered offer placement', () => {
    expect(PRO_OFFER_PLACEMENTS.has(CLASS_CREATED_OFFER_PLACEMENT)).toBe(true);
  });

  it('shows a free teacher the light Education card with the classroom hero and the 14-day trial', () => {
    render(<ClassCreatedProOffer />);
    const card = screen.getByTestId('class-created-pro-offer');
    expect(card).toHaveAttribute('data-edu-theme', 'sky');
    expect(card).toHaveAttribute('data-placement', 'class_created');
    expect(card).toHaveAttribute('data-offer', 'trial');
    expect(screen.getByRole('img')).toHaveAttribute('src', expect.stringContaining('teacher-pro-upsell-hero'));
    expect(screen.getByTestId('class-created-pro-offer-cta')).toHaveTextContent(resultsTrialCopy('en').trialCta);
    expect(screen.getByTestId('class-created-pro-offer-note')).toHaveTextContent('$9/mo');
    expect(screen.getByTestId('class-created-school-quote-link').getAttribute('href')).toMatch(/^\/en\/education\/for-schools/);
  });

  it('records the offer under the class_created placement', () => {
    render(<ClassCreatedProOffer />);
    expect(posts('/api/education/pro-offer-impression')).toEqual([
      expect.objectContaining({ placement: 'class_created', stage: 'rendered', locale: 'en', cta: 'teacher_pro_trial', offer: 'trial' }),
    ]);
  });

  it('starts the tagged Polar trial from the button and records the click', async () => {
    render(<ClassCreatedProOffer />);
    fireEvent.click(screen.getByTestId('class-created-pro-offer-cta'));
    await vi.waitFor(() => expect(postTeacherProCheckout).toHaveBeenCalledTimes(1));
    expect(postTeacherProCheckout).toHaveBeenCalledWith(fetch, {
      trial: true,
      locale: 'en',
      placement: 'class_created',
      source: 'class_created',
    });
    expect(goToPolarCheckout).toHaveBeenCalledWith('https://polar.sh/c/new-class');
    const beacon = (navigator.sendBeacon as unknown as ReturnType<typeof vi.fn>).mock.calls.find(([u]) => u === '/api/education/pro-offer-click');
    expect(beacon).toBeTruthy();
    expect(JSON.parse(await (beacon![1] as Blob).text())).toEqual(
      expect.objectContaining({ placement: 'class_created', cta: 'teacher_pro_trial', offer: 'trial' }),
    );
  });

  it('offers the plain $9/month upgrade, never a second trial, once the trial is used', async () => {
    pro.trialUsed = true;
    render(<ClassCreatedProOffer />);
    expect(screen.getByTestId('class-created-pro-offer')).toHaveAttribute('data-offer', 'paid');
    expect(screen.getByTestId('class-created-pro-offer-cta')).toHaveTextContent(resultsTrialCopy('en').upgradeCta);
    fireEvent.click(screen.getByTestId('class-created-pro-offer-cta'));
    await vi.waitFor(() => expect(postTeacherProCheckout).toHaveBeenCalledTimes(1));
    expect(postTeacherProCheckout).toHaveBeenCalledWith(fetch, expect.objectContaining({ trial: false, placement: 'class_created' }));
  });

  it('stays off for Pro, a Polar trial, past-due billing, and an unread entitlement', () => {
    const cases: Array<Partial<typeof pro>> = [
      { hasPro: true },
      { hasPro: true, status: 'trialing' },
      { status: 'past_due' },
      { status: 'past_due', accessTrialExpires: new Date(Date.now() + 5 * 86_400_000).toISOString() },
      { hasPro: true, accessTrialExpires: new Date(Date.now() + 5 * 86_400_000).toISOString() },
      { loading: true },
      { known: false },
    ];
    for (const patch of cases) {
      resetProOfferSession();
      Object.assign(pro, { hasPro: false, loading: false, known: true, status: 'active', accessTrialExpires: null }, patch);
      const { container, unmount } = render(<ClassCreatedProOffer />);
      expect(container).toBeEmptyDOMElement();
      unmount();
    }
    expect(posts('/api/education/pro-offer-impression')).toEqual([]);
    expect(postTeacherProCheckout).not.toHaveBeenCalled();
  });

  describe('live free access window', () => {
    const ends = () => new Date(Date.now() + 5 * 86_400_000).toISOString();

    it('shows the same light card with the keep-after-trial variant and the existing checkout button', async () => {
      pro.accessTrialExpires = ends();
      render(<ClassCreatedProOffer />);
      const card = screen.getByTestId('class-created-pro-offer');
      expect(card).toHaveAttribute('data-edu-theme', 'sky');
      expect(card).toHaveAttribute('data-placement', 'class_created');
      expect(card).toHaveAttribute('data-offer', 'keep_after_trial');
      expect(screen.getByRole('img')).toHaveAttribute('src', expect.stringContaining('teacher-pro-upsell-hero'));
      const keep = keepAfterTrialCopy('en', pro.accessTrialExpires);
      expect(screen.getByTestId('class-created-pro-offer-cta')).toHaveTextContent(keep.cta);
      expect(screen.getByTestId('class-created-pro-offer-note')).toHaveTextContent('$9/mo');
      expect(card.textContent).not.toMatch(/14-day|Try Teacher Pro free/);
      fireEvent.click(screen.getByTestId('class-created-pro-offer-cta'));
      await vi.waitFor(() => expect(postTeacherProCheckout).toHaveBeenCalledTimes(1));
      expect(postTeacherProCheckout).toHaveBeenCalledWith(fetch, {
        trial: true,
        locale: 'en',
        placement: 'class_created',
        source: 'class_created',
      });
      expect(goToPolarCheckout).toHaveBeenCalledWith('https://polar.sh/c/new-class');
    });

    it('records impressions and clicks as offer=keep_after_trial under class_created', async () => {
      pro.accessTrialExpires = ends();
      render(<ClassCreatedProOffer />);
      expect(posts('/api/education/pro-offer-impression')).toEqual([
        expect.objectContaining({ placement: 'class_created', stage: 'rendered', cta: 'teacher_pro_trial', offer: 'keep_after_free_access' }),
      ]);
      fireEvent.click(screen.getByTestId('class-created-pro-offer-cta'));
      const beacon = (navigator.sendBeacon as unknown as ReturnType<typeof vi.fn>).mock.calls.find(([u]) => u === '/api/education/pro-offer-click');
      expect(JSON.parse(await (beacon![1] as Blob).text())).toEqual(
        expect.objectContaining({ placement: 'class_created', offer: 'keep_after_free_access' }),
      );
    });

    it('keeps the 14-day dismissal and the one-full-card-per-session cap', () => {
      pro.accessTrialExpires = ends();
      const first = render(<ClassCreatedProOffer />);
      first.unmount();
      render(<ClassCreatedProOffer />);
      expect(screen.queryByTestId('class-created-pro-offer')).not.toBeInTheDocument();
      expect(screen.getByText(keepAfterTrialCopy('en', pro.accessTrialExpires).cta)).toBeInTheDocument();

      resetProOfferSession();
      localStorage.setItem(CLASS_CREATED_OFFER_DISMISS_KEY, String(Date.now() - 86_400_000));
      const { container } = render(<ClassCreatedProOffer />);
      expect(container).toBeEmptyDOMElement();
    });

    it.each([
      ['en', undefined],
      ['he', 'rtl'],
      ['es', undefined],
      ['sv', undefined],
      ['ja', undefined],
      ['ru', undefined],
    ])('speaks %s', (locale, dir) => {
      language.current = locale;
      pro.accessTrialExpires = ends();
      render(<ClassCreatedProOffer />);
      const card = screen.getByTestId('class-created-pro-offer');
      if (dir) expect(card).toHaveAttribute('dir', dir);
      else expect(card).not.toHaveAttribute('dir');
      expect(screen.getByTestId('class-created-pro-offer-cta')).toHaveTextContent(keepAfterTrialCopy(locale, pro.accessTrialExpires).cta);
      expect(screen.getByTestId('class-created-pro-offer-cta').textContent).not.toBe(resultsTrialCopy(locale).trialCta);
      expect(card.textContent).not.toMatch(/teacher\.(subscription|assignment)\./);
    });
  });

  it('shows the offer again after a free access window has ended', () => {
    pro.accessTrialExpires = new Date(Date.now() - 86_400_000).toISOString();
    pro.accessTrialEnded = true;
    render(<ClassCreatedProOffer />);
    expect(screen.getByTestId('class-created-pro-offer')).toHaveAttribute('data-offer', 'paid');
  });

  it('dismisses for 14 days on this device and does not flash on the next visit', () => {
    const { unmount } = render(<ClassCreatedProOffer />);
    fireEvent.click(screen.getByTestId('class-created-pro-offer-dismiss'));
    expect(screen.queryByTestId('class-created-pro-offer')).not.toBeInTheDocument();
    expect(classCreatedOfferDismissed()).toBe(true);
    expect(classCreatedOfferDismissed(Date.now() + CLASS_CREATED_OFFER_DISMISS_MS + 1000)).toBe(false);
    unmount();

    resetProOfferSession();
    const { container } = render(<ClassCreatedProOffer />);
    expect(container).toBeEmptyDOMElement();
  });

  it('honors a dismissal saved by the earlier class-ready card (same storage key)', () => {
    localStorage.setItem('lexi:proTrialCardDismissed:class_created', String(Date.now() - 86_400_000));
    const { container } = render(<ClassCreatedProOffer />);
    expect(container).toBeEmptyDOMElement();
  });

  it('is capped to one full card per browser session; the next mount is a one-line link that still starts checkout', async () => {
    const first = render(<ClassCreatedProOffer />);
    expect(screen.getByTestId('class-created-pro-offer')).toBeInTheDocument();
    first.unmount();
    render(<ClassCreatedProOffer />);
    expect(screen.queryByTestId('class-created-pro-offer')).not.toBeInTheDocument();
    fireEvent.click(screen.getByText(resultsTrialCopy('en').trialCta));
    await vi.waitFor(() => expect(postTeacherProCheckout).toHaveBeenCalledTimes(1));
  });

  it.each([
    ['en', undefined],
    ['he', 'rtl'],
    ['es', undefined],
    ['sv', undefined],
    ['ja', undefined],
    ['ru', undefined],
  ])('speaks %s with the class-created title and the localized trial button', (locale, dir) => {
    language.current = locale;
    render(<ClassCreatedProOffer />);
    const card = screen.getByTestId('class-created-pro-offer');
    if (dir) expect(card).toHaveAttribute('dir', dir);
    else expect(card).not.toHaveAttribute('dir');
    expect(screen.getByTestId('class-created-pro-offer-cta')).toHaveTextContent(resultsTrialCopy(locale).trialCta);
    expect(screen.getByTestId('class-created-pro-offer-dismiss')).toHaveAttribute('aria-label', classCreatedTrialCopy(locale).dismiss);
    expect(card.textContent).not.toMatch(/teacher\.(subscription|assignment)\./);
  });
});
