import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';

vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({
    t: (k: string, p?: Record<string, unknown>) => (p ? `${k}|${Object.values(p).join('|')}` : k),
    language: 'en',
  }),
}));

import { TrialTimeline } from '../TrialTimeline';

describe('TrialTimeline', () => {
  it('shows free today, the email the day before, and the first charge on the last day', () => {
    render(<TrialTimeline />);
    const steps = screen.getAllByRole('listitem').map((el) => el.textContent);
    expect(steps[0]).toContain('eg2Pro.timeline.today');
    expect(steps[1]).toContain('eg2Pro.sample.inDays|13');
    expect(steps[2]).toContain('eg2Pro.sample.inDays|14');
    expect(steps[2]).toContain('$9');
  });

  it('says how to opt out without paying', () => {
    render(<TrialTimeline />);
    expect(screen.getByTestId('trial-opt-out')).toHaveTextContent('eg2Pro.timeline.optOut|14');
  });
});
