import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';

vi.mock('@/components/education/landing/LandingHeader', () => ({ LandingHeader: () => <header /> }));
vi.mock('next/navigation', () => ({
  useSearchParams: () => ({ get: () => null }),
  useRouter: () => ({ replace: vi.fn(), push: vi.fn() }),
  usePathname: () => '/en/education/access',
}));
vi.mock('@/contexts/LanguageContext', () => ({ useLanguage: () => ({ t: (k: string) => k, language: 'en' }) }));
vi.mock('@/lib/animation/useGsapReveal', () => ({ useGsapReveal: () => ({ current: null }) }));
vi.mock('@/components/education/AccessRequestGate', () => ({ AccessRequestGate: () => null }));
vi.mock('@/components/education/AccessRedirectNotice', () => ({ AccessRedirectNotice: () => null }));
vi.mock('@/components/education/DistrictUpsellStrip', () => ({ DistrictUpsellStrip: () => null }));
vi.mock('@/hooks/useTeacherPro', () => ({ useTeacherPro: () => ({ hasPro: false, loading: false }) }));
vi.mock('@/lib/education/useTeacherAccess', () => ({
  useTeacherAccess: () => ({ status: 'none', hasAccess: false, isLoading: true, latestRequest: null, trial: null }),
}));

import { PageClient } from '../PageClient';

describe('access PageClient — LCP mascot', () => {
  it('Given the pitch, Then the mascot (the LCP image on phones) loads eagerly at high priority', () => {
    render(<PageClient />);
    const img = screen.getByTestId('access-mascot');
    expect(img).not.toHaveAttribute('loading', 'lazy');
    expect(img).toHaveAttribute('fetchpriority', 'high');
  });
});
