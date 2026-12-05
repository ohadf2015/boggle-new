import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('@/components/education/landing/LandingHeader', () => ({
  LandingHeader: () => <header data-testid="landing-header" />,
}));
vi.mock('next/navigation', () => ({
  useSearchParams: () => ({ get: () => null }),
  useRouter: () => ({ replace: vi.fn(), push: vi.fn() }),
  usePathname: () => '/en/education/access',
}));
vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({ t: (k: string) => k, language: 'he' }),
}));
vi.mock('@/lib/animation/useGsapReveal', () => ({ useGsapReveal: () => ({ current: null }) }));
vi.mock('@/components/education/AccessRequestGate', () => ({
  AccessRequestGate: () => <div data-testid="access-request-gate">Gate</div>,
}));
vi.mock('@/components/education/AccessRedirectNotice', () => ({
  AccessRedirectNotice: () => null,
}));
vi.mock('@/components/education/DistrictUpsellStrip', () => ({
  DistrictUpsellStrip: () => <div data-testid="district-upsell" />,
}));
vi.mock('@/hooks/useTeacherPro', () => ({
  useTeacherPro: () => ({ hasPro: false, loading: false }),
}));
vi.mock('next/image', () => ({
  // eslint-disable-next-line @next/next/no-img-element -- test stub
  default: (p: Record<string, unknown>) => <img alt={String(p.alt ?? '')} src={String(p.src ?? '')} />,
}));

const mockUseTeacherAccess = vi.fn();
vi.mock('@/lib/education/useTeacherAccess', () => ({
  useTeacherAccess: () => mockUseTeacherAccess(),
}));

import { PageClient } from '../PageClient';

const NEEDS_ACCESS = { status: 'none', hasAccess: false, isLoading: false, latestRequest: null, trial: null };

describe('access PageClient — Teacher Pro secondary link', () => {
  beforeEach(() => {
    mockUseTeacherAccess.mockReturnValue(NEEDS_ACCESS);
  });

  it('points signed-out visitors at the locale-aware Teacher Pro upgrade page', () => {
    render(<PageClient />);
    expect(screen.getByTestId('access-request-gate')).toBeInTheDocument();
    const link = screen.getByTestId('access-teacher-pro-upgrade');
    expect(link).toHaveAttribute('href', '/he/teacher/upgrade');
    expect(link).toHaveTextContent('education.access.pro_cta');
    expect(screen.getByTestId('access-teacher-pro-link')).toHaveTextContent('education.access.pro_title');
    expect(screen.getByTestId('access-teacher-pro-link')).toHaveTextContent('education.access.pro_body');
  });

  it('does not offer Teacher Pro on the approved-teacher card', () => {
    mockUseTeacherAccess.mockReturnValue({
      status: 'approved',
      hasAccess: true,
      isLoading: false,
      latestRequest: null,
      trial: null,
    });
    render(<PageClient />);
    expect(screen.queryByTestId('access-teacher-pro-link')).toBeNull();
    expect(screen.queryByTestId('access-request-gate')).toBeNull();
  });
});
