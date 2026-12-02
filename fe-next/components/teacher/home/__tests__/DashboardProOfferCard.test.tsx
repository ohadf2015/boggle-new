import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { DashboardProOfferCard } from '../DashboardProOfferCard';
import { resetProOfferSession } from '@/lib/education/pro/proOfferSession';
import { EARLY_OFFER_DISMISS_KEY } from '@/lib/education/pro/earlyOfferDismiss';

vi.mock('next/image', () => ({
  default: ({ alt, src }: { alt?: string; src: string }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img alt={alt ?? ''} src={typeof src === 'string' ? src : ''} />
  ),
}));

vi.mock('next/link', () => ({
  default: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => (
    <a href={href} {...rest}>{children}</a>
  ),
}));
const pro = vi.hoisted(() => ({
  hasPro: false,
  loading: false,
  known: true,
  trialUsed: false,
  accessTrialExpires: null as string | null,
  accessTrialEnded: false,
}));
vi.mock('@/hooks/useTeacherPro', () => ({ useTeacherPro: () => pro }));
vi.mock('@/contexts/AuthContext', () => ({ useAuth: () => ({ user: { id: 'teacher-1' } }) }));
const start = vi.hoisted(() => vi.fn());
vi.mock('@/hooks/useStartTeacherProTrial', () => ({
  useStartTeacherProTrial: () => ({ pending: false, start }),
}));

const t = (key: string) => key;
const posts = () =>
  (globalThis.fetch as unknown as ReturnType<typeof vi.fn>).mock.calls
    .filter(([u]) => u === '/api/education/pro-offer-impression')
    .map(([, init]) => JSON.parse((init as RequestInit).body as string));

beforeEach(() => {
  resetProOfferSession();
  sessionStorage.removeItem(EARLY_OFFER_DISMISS_KEY);
  start.mockClear();
  Object.assign(pro, { hasPro: false, loading: false, known: true, trialUsed: false, accessTrialExpires: null, accessTrialEnded: false });
  globalThis.fetch = vi.fn(async () => new Response(null, { status: 204 })) as unknown as typeof fetch;
  Object.defineProperty(navigator, 'sendBeacon', { configurable: true, writable: true, value: vi.fn(() => true) });
});
afterEach(() => {
  resetProOfferSession();
});

describe('DashboardProOfferCard', () => {
  it('mounts the Teacher Pro offer and reports edu_pro_offer_rendered with placement dashboard', () => {
    render(<DashboardProOfferCard language="en" t={t} />);
    expect(screen.getByTestId('dashboard-pro-offer')).toBeInTheDocument();
    expect(posts()).toEqual([
      expect.objectContaining({ placement: 'dashboard', stage: 'rendered', locale: 'en' }),
    ]);
    expect(posts()[0].stage).toBe('rendered');
  });

  it('starts Polar checkout from the card CTA instead of leaving the teacher on an analytics link', () => {
    render(<DashboardProOfferCard language="en" t={t} />);
    fireEvent.click(screen.getByTestId('dashboard-pro-offer-cta'));
    expect(start).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('link', { name: /analytics/i })).not.toBeInTheDocument();
  });

  it('makes no card ask at all while the free access window has days to spare (measured 0% conversion)', () => {
    pro.accessTrialExpires = new Date(Date.now() + 30 * 24 * 3600 * 1000).toISOString();
    const { container } = render(<DashboardProOfferCard language="en" t={t} />);
    expect(screen.queryByTestId('dashboard-pro-offer')).not.toBeInTheDocument();
    expect(container).toBeEmptyDOMElement();
    expect(posts()).toEqual([]);
    expect(screen.queryByTestId('dashboard-pro-compact')).not.toBeInTheDocument();
  });

  it('shows the card again in the last days of the free window', () => {
    pro.accessTrialExpires = new Date(Date.now() + 2 * 24 * 3600 * 1000).toISOString();
    render(<DashboardProOfferCard language="en" t={t} />);
    expect(screen.getByTestId('dashboard-pro-offer')).toBeInTheDocument();
  });

  describe('class insight', () => {
    const tp = (key: string, params?: Record<string, string | number>) => (params ? `${key}:${JSON.stringify(params)}` : key);

    it('Given games this week in the class, Then the title is the specific line with that count', () => {
      render(<DashboardProOfferCard language="en" t={tp} insight={{ classroomId: 'c1', className: '5B', weekGames: 3 }} />);
      const title = screen.getByRole('heading');
      expect(title).toHaveTextContent('teacher.weekInsight.homeTitleGames');
      expect(title).toHaveTextContent('"count":3');
    });

    it.each([0, undefined])('Given no games this week (%s), Then the title stays the generic offer title', (weekGames) => {
      render(<DashboardProOfferCard language="en" t={tp} insight={{ classroomId: 'c1', className: '5B', weekGames }} />);
      expect(screen.getByRole('heading').textContent).not.toContain('homeTitleGames');
    });

    it('Given a class that has played, Then a secondary link opens its insight page, below the checkout button', () => {
      render(<DashboardProOfferCard language="he" t={tp} insight={{ classroomId: 'c1', className: '5B', weekGames: 2 }} />);
      const link = screen.getByTestId('dashboard-class-insight-link');
      expect(link).toHaveAttribute('href', '/he/teacher/reports?classroomId=c1');
      expect(link).toHaveTextContent('teacher.weekInsight.homeCta');
      expect(screen.getByTestId('dashboard-pro-offer-cta').compareDocumentPosition(link) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    });

    it('Given no played class, Then there is no insight link', () => {
      render(<DashboardProOfferCard language="en" t={tp} />);
      expect(screen.queryByTestId('dashboard-class-insight-link')).not.toBeInTheDocument();
    });

    it('Given a played class, Then the checkout button still starts the trial and the link does not', () => {
      render(<DashboardProOfferCard language="en" t={tp} insight={{ classroomId: 'c1', className: '5B', weekGames: 2 }} />);
      fireEvent.click(screen.getByTestId('dashboard-class-insight-link'));
      expect(start).not.toHaveBeenCalled();
      fireEvent.click(screen.getByTestId('dashboard-pro-offer-cta'));
      expect(start).toHaveBeenCalledTimes(1);
    });

    it('Given the link is tapped, Then the home_class_insight click is reported', () => {
      render(<DashboardProOfferCard language="en" t={tp} insight={{ classroomId: 'c1', className: '5B', weekGames: 2 }} />);
      fireEvent.click(screen.getByTestId('dashboard-class-insight-link'));
      expect(navigator.sendBeacon).toHaveBeenCalledWith('/api/education/pro-offer-click', expect.anything());
    });
  });
it('uses the light Education hero and is dismissible for the rest of the session', () => {
    const { unmount } = render(<DashboardProOfferCard language="en" t={t} />);
    expect(screen.getByRole('img')).toHaveAttribute('src', '/images/education/teacher-pro-upsell-hero.webp');
    expect(screen.getByTestId('dashboard-pro-offer')).toHaveClass('bg-edu-surface');
    fireEvent.click(screen.getByTestId('dashboard-pro-offer-dismiss'));
    expect(screen.queryByTestId('dashboard-pro-offer')).not.toBeInTheDocument();
    unmount();
    render(<DashboardProOfferCard language="en" t={t} />);
    expect(screen.queryByTestId('dashboard-pro-offer')).not.toBeInTheDocument();
  });

  it('keeps the offer on screen near a class cap, even after a session dismiss', () => {
    sessionStorage.setItem(EARLY_OFFER_DISMISS_KEY, '1');
    render(<DashboardProOfferCard language="en" t={t} usage={{ classroomCount: 2 }} />);
    expect(screen.getByTestId('dashboard-pro-offer')).toBeInTheDocument();
    expect(screen.queryByTestId('dashboard-pro-offer-dismiss')).not.toBeInTheDocument();
  });
});
