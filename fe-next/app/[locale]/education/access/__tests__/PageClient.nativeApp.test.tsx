import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const app = vi.hoisted(() => ({ native: false }));
vi.mock('@/hooks/useIsNativeApp', () => ({ useIsNativeApp: () => app.native }));
vi.mock('@/components/education/landing/LandingHeader', () => ({ LandingHeader: () => <header /> }));
vi.mock('next/navigation', () => ({
  useSearchParams: () => ({ get: () => null }),
  useRouter: () => ({ replace: vi.fn(), push: vi.fn() }),
  usePathname: () => '/en/education/access',
}));
vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({ t: (k: string, p?: Record<string, unknown>) => (p ? `${k} ${Object.values(p).join('/')}` : k), language: 'en' }),
}));
vi.mock('@/contexts/AuthContext', () => ({ useAuth: () => ({ user: null, profile: null, loading: false }) }));
vi.mock('@/lib/supabase', () => ({ resendEmailVerification: vi.fn() }));
vi.mock('@/utils/growthTracking', () => ({ trackGrowthEvent: vi.fn(), trackSignupFunnel: vi.fn(), latchSignupSource: vi.fn() }));
vi.mock('@/components/education/AccessRequestForm', () => ({ AccessRequestForm: () => null }));
vi.mock('@/components/education/AccessRequestGoogleButton', () => ({ AccessRequestGoogleButton: () => null }));
vi.mock('@/components/auth/AuthModal', () => ({ default: () => null }));
vi.mock('@/lib/animation/useGsapReveal', () => ({ useGsapReveal: () => ({ current: null }) }));
vi.mock('@/components/education/AccessRedirectNotice', () => ({ AccessRedirectNotice: () => null }));
vi.mock('@/components/education/DistrictUpsellStrip', () => ({ DistrictUpsellStrip: () => null }));
vi.mock('@/hooks/useTeacherPro', () => ({ useTeacherPro: () => ({ hasPro: false, loading: false }) }));
vi.mock('@/lib/education/useTeacherAccess', () => ({
  useTeacherAccess: () => ({ status: 'none', hasAccess: false, isLoading: false, latestRequest: null, trial: null }),
}));
vi.mock('next/image', () => ({
  // eslint-disable-next-line @next/next/no-img-element -- test stub
  default: (p: Record<string, unknown>) => <img alt={String(p.alt ?? '')} src={String(p.src ?? '')} />,
}));

import { PageClient } from '../PageClient';

describe('teacher sign-up page: the terms it states', () => {
  beforeEach(() => {
    app.native = false;
  });

  it('in the app: the free plan, no card line and no paid plan', () => {
    app.native = true;
    render(<PageClient />);
    expect(screen.getByText('education.access.trust_free_app 3/15')).toBeInTheDocument();
    expect(screen.getByText('education.access.cta_micro_app')).toBeInTheDocument();
    expect(screen.queryByText('education.access.trust_free')).toBeNull();
    expect(screen.queryByText('education.access.cta_micro')).toBeNull();
    expect(screen.queryByTestId('access-teacher-pro-link')).toBeNull();
  });

  it('on the website: the card trial, as before', () => {
    render(<PageClient />);
    expect(screen.getByText('education.access.trust_free')).toBeInTheDocument();
    expect(screen.getByText('education.access.cta_micro')).toBeInTheDocument();
    expect(screen.getByTestId('access-teacher-pro-link')).toBeInTheDocument();
    expect(screen.queryByText('education.access.cta_micro_app')).toBeNull();
  });
});
