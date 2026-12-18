import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { TeacherProTrialEndedBanner } from '../TeacherProTrialEndedBanner';

vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({ t: (k: string) => k, language: 'en' }),
}));
vi.mock('@/lib/education/proFunnelTelemetry', () => ({
  trackTrialExpiredShown: vi.fn(),
  trackEduProUpgradeClicked: vi.fn(),
}));
const growth = vi.hoisted(() => ({ trackGrowthEvent: vi.fn() }));
vi.mock('@/utils/growthTracking', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  trackGrowthEvent: (...a: unknown[]) => growth.trackGrowthEvent(...a),
}));

describe('TeacherProTrialEndedBanner: school quote', () => {
  it('offers Get a school quote beside the existing $9/mo reactivation checkout', () => {
    render(<TeacherProTrialEndedBanner />);
    expect(screen.getByTestId('teacher-pro-trial-ended-cta')).toBeInTheDocument();
    expect(screen.getByTestId('teacher-pro-trial-ended-keep-classes')).toHaveTextContent('Two ways to keep your classes and lists');
    const link = screen.getByTestId('dashboard_trial_ended_school_quote-school-quote-link');
    expect(link).toHaveTextContent('Get a school quote');
    expect(link).toHaveAttribute('href', '/en/education/for-schools?source=dashboard_trial_ended_school_quote');
    expect(link).toHaveAttribute('target', '_blank');
  });

  it('tracks the school quote click', () => {
    growth.trackGrowthEvent.mockClear();
    render(<TeacherProTrialEndedBanner />);
    const link = screen.getByTestId('dashboard_trial_ended_school_quote-school-quote-link');
    link.addEventListener('click', (e) => e.preventDefault());
    fireEvent.click(link);
    expect(growth.trackGrowthEvent).toHaveBeenCalledWith('landing_cta_clicked', {
      cta: 'district_upsell',
      source: 'dashboard_trial_ended_school_quote',
      locale: 'en',
    });
  });
});
