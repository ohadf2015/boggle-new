import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';

const auth = vi.hoisted(() => ({
  user: null as { id: string; is_anonymous?: boolean } | null,
  loading: false,
}));
vi.mock('@/contexts/AuthContext', () => ({
  useAuth: () => ({ user: auth.user, loading: auth.loading }),
}));
vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({ t: (key: string) => key, language: 'en' }),
}));
vi.mock('@/components/auth/GoogleSignInButton', () => ({
  default: ({ analyticsSource }: { analyticsSource?: string }) => (
    <button type="button" data-testid="google-btn" data-source={analyticsSource} />
  ),
}));
const tracking = vi.hoisted(() => ({ trackGrowthEvent: vi.fn() }));
vi.mock('@/utils/growthTracking', () => tracking);

import { ClassroomGuestSave } from '../ClassroomGuestSave';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

describe('ClassroomGuestSave', () => {
  beforeEach(() => {
    auth.user = null;
    auth.loading = false;
    tracking.trackGrowthEvent.mockClear();
  });

  it('shows a Google save to an anonymous classroom guest', () => {
    auth.user = { id: 'guest', is_anonymous: true };
    render(<ClassroomGuestSave />);
    expect(screen.getByTestId('classroom-guest-save')).toBeInTheDocument();
    expect(screen.getByTestId('google-btn')).toHaveAttribute('data-source', 'classroom_results');
    expect(tracking.trackGrowthEvent).toHaveBeenCalledWith(
      'signup_prompt_shown',
      expect.objectContaining({ source: 'classroom_results' }),
    );
  });

  it('stays hidden for a real account and for a signed-out visitor', () => {
    auth.user = { id: 'u1', is_anonymous: false };
    const { rerender } = render(<ClassroomGuestSave />);
    expect(screen.queryByTestId('classroom-guest-save')).not.toBeInTheDocument();
    auth.user = null;
    rerender(<ClassroomGuestSave />);
    expect(screen.queryByTestId('classroom-guest-save')).not.toBeInTheDocument();
  });

  it('is mounted on the student results screen, above the closed More fold', () => {
    const src = readFileSync(join(__dirname, '../EduStudentResults.tsx'), 'utf8');
    const save = src.indexOf('<ClassroomGuestSave');
    const more = src.indexOf('<EduStudentResultsMore');
    expect(save).toBeGreaterThan(-1);
    expect(more).toBeGreaterThan(save);
  });
});
