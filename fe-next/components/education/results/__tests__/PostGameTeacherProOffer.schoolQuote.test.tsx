import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { PostGameTeacherProOffer } from '../PostGameTeacherProOffer';
import { resetProOfferSession } from '@/lib/education/pro/proOfferSession';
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
  status: 'active' as string,
  accessTrialExpires: null as string | null,
  accessTrialEnded: false,
}));
vi.mock('@/hooks/useTeacherPro', () => ({ useTeacherPro: () => pro }));
vi.mock('@/contexts/AuthContext', () => ({ useAuth: () => ({ user: { id: 'teacher-1' } }) }));
vi.mock('@/contexts/LanguageContext', () => ({ useLanguage: () => ({ t: (k: string) => k, language: 'en' }) }));
vi.mock('@/lib/education/postTeacherProCheckout', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  postTeacherProCheckout: vi.fn(),
  goToPolarCheckout: vi.fn(),
}));
vi.mock('react-hot-toast', () => ({ default: { error: vi.fn(), success: vi.fn() } }));
const growth = vi.hoisted(() => ({ trackGrowthEvent: vi.fn() }));
vi.mock('@/utils/growthTracking', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  trackGrowthEvent: (...a: unknown[]) => growth.trackGrowthEvent(...a),
}));

beforeEach(() => {
  Object.assign(pro, { hasPro: false, loading: false, known: true, status: 'active' });
  resetProOfferSession();
  resetFreeTierUsageCache();
  window.sessionStorage.clear();
  growth.trackGrowthEvent.mockClear();
  globalThis.fetch = vi.fn(async () => new Response(null, { status: 204 })) as unknown as typeof fetch;
});

describe('PostGameTeacherProOffer: school quote on the host post-game offer', () => {
  it('a free teacher sees Get a school quote under the existing Teacher Pro CTA', async () => {
    render(<PostGameTeacherProOffer language="en" usage={{ classes: 1, students: 5 } as never} />);
    const card = await screen.findByTestId('post-game-pro-offer');
    expect(screen.getByTestId('post-game-pro-offer-cta')).toBeInTheDocument();
    const link = screen.getByTestId('post_game_school_quote-school-quote-link');
    expect(card).toContainElement(link);
    expect(link).toHaveTextContent('Get a school quote');
    expect(link).toHaveAttribute('href', '/en/education/for-schools?source=post_game_school_quote');
    expect(link).toHaveAttribute('target', '_blank');
    link.addEventListener('click', (e) => e.preventDefault());
    fireEvent.click(link);
    expect(growth.trackGrowthEvent).toHaveBeenCalledWith('landing_cta_clicked', {
      cta: 'district_upsell',
      source: 'post_game_school_quote',
      locale: 'en',
    });
  });

  it('a Pro teacher sees neither the offer nor the school quote', () => {
    pro.hasPro = true;
    render(<PostGameTeacherProOffer language="en" usage={{ classes: 1, students: 5 } as never} />);
    expect(screen.queryByTestId('post-game-pro-offer')).toBeNull();
    expect(screen.queryByTestId('post_game_school_quote-school-quote-link')).toBeNull();
  });
});
